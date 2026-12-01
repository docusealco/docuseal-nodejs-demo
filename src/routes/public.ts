import { Router } from 'express'
import createHttpError from 'http-errors'
import { prisma } from '../db.js'
import { Prisma } from '../generated/prisma/client.js'
import { today } from '../lib/dates.js'
import { DocusealError, discardSubmission, getSignedDocumentUrl } from '../lib/docuseal.js'
import { sendRemoteFile } from '../lib/download.js'
import { serviceError, validationError } from '../lib/errors.js'
import { registrationSchema, validate } from '../lib/schemas.js'
import { serializePublicSubmitter, submitterInclude } from '../lib/serializers.js'
import { submissionCreate } from '../lib/signing.js'
import { isRegistrationOpen } from '../lib/status.js'

export const publicRouter = Router()

const ALREADY_REGISTERED = 'This email is already registered for this event.'

async function findEvent(slug: string) {
	const event = await prisma.event.findUnique({
		where: { slug, archivedAt: null },
		include: { account: true, template: true },
	})

	if (!event) throw createHttpError(404)

	return event
}

async function findSubmitter(slug: string) {
	const submitter = await prisma.submitter.findUnique({ where: { slug }, include: submitterInclude })

	if (!submitter) throw createHttpError(404)

	return submitter
}

publicRouter.get('/events/:slug', async (req, res) => {
	const event = await findEvent(req.params.slug)
	const registeredSlug = req.session.registrations?.[event.id]
	const attendee = registeredSlug
		? await prisma.attendee.findFirst({
				where: { eventId: event.id, submitter: { slug: registeredSlug } },
				include: { submitter: true },
			})
		: null

	res.json({
		slug: event.slug,
		name: event.name,
		kind: event.kind,
		startsOn: event.startsOn.toISOString().slice(0, 10),
		description: event.description,
		organizerName: event.account.name,
		documentName: event.template?.name ?? null,
		registrationOpen: isRegistrationOpen(event),
		registration: attendee && {
			name: attendee.name,
			signingSlug: attendee.submitter.slug,
			completed: Boolean(attendee.submitter.completedAt),
		},
	})
})

publicRouter.post('/events/:slug/registrations', async (req, res) => {
	const event = await findEvent(req.params.slug)

	if (!event.template || !isRegistrationOpen(event)) {
		throw validationError(
			event.startsOn < today()
				? 'Registration is closed for this event.'
				: 'Registration is not open yet. Please check back later.',
		)
	}

	const { name, email } = validate(registrationSchema, req.body)
	if (await prisma.attendee.findUnique({ where: { eventId_email: { eventId: event.id, email } } })) {
		throw validationError(ALREADY_REGISTERED, 'email')
	}

	const { accountId, template } = event
	const submission = await submissionCreate(template, [
		{ name, email, values: { 'Full Name': name }, metadata: { event_id: event.id } },
	]).catch((error: unknown) => {
		if (!(error instanceof DocusealError)) throw error

		console.error(`DocuSeal request failed: ${error.message}`)

		throw serviceError('Registration is unavailable right now. Please contact the organizer.')
	})
	let signingSlug

	try {
		signingSlug = await prisma.$transaction(async (tx) => {
			const { id: submissionId, submitters } = await tx.submission.create({
				data: submission,
				include: { submitters: true },
			})
			const submitter = submitters[0]!
			const attendee = await tx.attendee.create({
				data: { accountId, eventId: event.id, submitterId: submitter.id, name, email },
			})

			await tx.document.create({
				data: { accountId, templateId: template.id, submissionId, attendeeId: attendee.id },
			})

			return submitter.slug
		})
	} catch (error) {
		await discardSubmission(submission)

		if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
			throw validationError(ALREADY_REGISTERED, 'email')
		}

		throw error
	}

	req.session.registrations = { ...req.session.registrations, [event.id]: signingSlug }

	res.status(201).json({ name, signingSlug, completed: false })
})

publicRouter.get('/submitters/:slug', async (req, res) => {
	res.json(serializePublicSubmitter(await findSubmitter(req.params.slug)))
})

publicRouter.get('/submitters/:slug/download', async (req, res) => {
	const submitter = await findSubmitter(req.params.slug)

	await sendRemoteFile(res, await getSignedDocumentUrl(submitter.submission))
})
