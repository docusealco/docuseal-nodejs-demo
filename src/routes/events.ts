import { type Response, Router } from 'express'
import createHttpError from 'http-errors'
import { prisma } from '../db.js'
import { today } from '../lib/dates.js'
import { builderToken, discardTemplate } from '../lib/docuseal.js'
import { validationError } from '../lib/errors.js'
import { paginate } from '../lib/pagination.js'
import {
	eventSchema,
	eventTemplateSchema,
	idSchema,
	listQuerySchema,
	pageQuerySchema,
	uploadSchema,
	validate,
} from '../lib/schemas.js'
import {
	attendeeInclude,
	eventInclude,
	serializeAttendee,
	serializeEvent,
	serializeTemplate,
} from '../lib/serializers.js'
import { storeOrDiscard, templateCreate } from '../lib/signing.js'
import { currentAccount } from '../middleware/auth.js'
import { uploadFiles, uploadedFiles } from '../middleware/upload.js'

export const eventsRouter = Router()

const PAST_DATE_ERROR = 'The event date cannot be in the past.'

function currentEvent(res: Response) {
	const { event } = res.locals

	if (!event) throw createHttpError(404)

	return event
}

function activeEvent(res: Response) {
	const event = currentEvent(res)

	if (event.archivedAt) throw createHttpError(404)

	return event
}

eventsRouter.param('id', async (_req, res, next, value) => {
	const id = idSchema.safeParse(value)
	const event = id.success
		? await prisma.event.findUnique({
				where: { id: id.data, accountId: currentAccount(res).id },
				include: eventInclude,
			})
		: null

	if (!event) throw createHttpError(404)

	res.locals.event = event
	next()
})

eventsRouter.get('/', async (req, res) => {
	const accountId = currentAccount(res).id
	const query = validate(listQuerySchema, req.query)
	const [active, archivedCount, { rows, page, hasNextPage }] = await Promise.all([
		prisma.event.count({ where: { accountId, archivedAt: null } }),
		prisma.event.count({ where: { accountId, archivedAt: { not: null } } }),
		paginate(query.page, (range) =>
			prisma.event.findMany({
				where: { accountId, archivedAt: query.archived ? { not: null } : null },
				include: eventInclude,
				orderBy: [{ startsOn: 'asc' }, { id: 'asc' }],
				...range,
			}),
		),
	])

	res.json({ data: rows.map(serializeEvent), page, hasNextPage, counts: { active, archived: archivedCount } })
})

eventsRouter.post('/', async (req, res) => {
	const data = validate(eventSchema, req.body)

	if (data.startsOn < today()) throw validationError(PAST_DATE_ERROR, 'startsOn')

	const event = await prisma.event.create({
		data: { ...data, accountId: currentAccount(res).id },
		include: eventInclude,
	})

	res.status(201).json(serializeEvent(event))
})

eventsRouter.get('/:id', (_req, res) => {
	res.json(serializeEvent(currentEvent(res)))
})

eventsRouter.patch('/:id', async (req, res) => {
	const event = activeEvent(res)
	const data = validate(eventSchema.partial(), req.body)
	const { startsOn } = data

	if (startsOn && startsOn.getTime() !== event.startsOn.getTime() && startsOn < today()) {
		throw validationError(PAST_DATE_ERROR, 'startsOn')
	}

	const updated = await prisma.event.update({ where: { id: event.id }, data, include: eventInclude })

	res.json(serializeEvent(updated))
})

eventsRouter.post('/:id/archive', async (_req, res) => {
	const event = currentEvent(res)

	if (event.archivedAt) return res.json(serializeEvent(event))

	await prisma.event.updateMany({ where: { id: event.id, archivedAt: null }, data: { archivedAt: new Date() } })

	const archived = await prisma.event.findUniqueOrThrow({ where: { id: event.id }, include: eventInclude })

	res.json(serializeEvent(archived))
})

eventsRouter.get('/:id/attendees', async (req, res) => {
	const event = currentEvent(res)
	const { rows, page, hasNextPage } = await paginate(validate(pageQuerySchema, req.query).page, (range) =>
		prisma.attendee.findMany({
			where: { eventId: event.id },
			include: attendeeInclude,
			orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
			...range,
		}),
	)

	res.json({ data: rows.map(serializeAttendee), page, hasNextPage })
})

eventsRouter.get('/:id/template', async (_req, res) => {
	const account = currentAccount(res)
	const event = activeEvent(res)

	if (!event.template) throw createHttpError(404)

	const otherEvents = await prisma.event.findMany({
		where: { accountId: account.id, templateId: event.template.id, archivedAt: null, id: { not: event.id } },
		orderBy: { startsOn: 'asc' },
		select: { id: true, name: true },
	})

	res.json({
		template: serializeTemplate(event.template),
		builderToken: await builderToken(account, event.template),
		otherEvents,
	})
})

eventsRouter.put('/:id/template', async (req, res) => {
	const event = activeEvent(res)
	const { templateId } = validate(eventTemplateSchema, req.body)
	const accountId = currentAccount(res).id
	const updated = await prisma.$transaction(async (tx) => {
		// Archiving a template detaches it from its events. The lock makes that wait for this update, or this
		// request see the template as archived.
		const templates = await tx.$queryRaw<unknown[]>`
			SELECT id FROM "Template"
			WHERE id = ${templateId} AND "accountId" = ${accountId} AND "archivedAt" IS NULL AND reusable
			FOR SHARE`

		if (templates.length === 0) throw validationError('Please choose one of your templates.', 'templateId')

		return tx.event.update({ where: { id: event.id }, data: { templateId }, include: eventInclude })
	})

	res.json(serializeEvent(updated))
})

eventsRouter.post('/:id/template', uploadFiles, async (req, res) => {
	const event = activeEvent(res)
	const { name } = validate(uploadSchema, req.body)
	const template = await templateCreate(currentAccount(res), uploadedFiles(req), { name })
	const updated = await storeOrDiscard(
		prisma.event.update({ where: { id: event.id }, data: { template: { create: template } }, include: eventInclude }),
		() => discardTemplate(template),
	)

	res.status(201).json(serializeEvent(updated))
})
