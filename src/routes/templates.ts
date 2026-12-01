import { type Response, Router } from 'express'
import createHttpError from 'http-errors'
import { prisma } from '../db.js'
import {
	archiveTemplate,
	builderToken,
	discardTemplate,
	getTemplateRoles,
	templatePreviewToken,
} from '../lib/docuseal.js'
import { paginate } from '../lib/pagination.js'
import {
	idSchema,
	listQuerySchema,
	previewQuerySchema,
	templateSchema,
	uploadSchema,
	validate,
} from '../lib/schemas.js'
import { serializeTemplate } from '../lib/serializers.js'
import { storeOrDiscard, templateCreate } from '../lib/signing.js'
import { currentAccount } from '../middleware/auth.js'
import { uploadFiles, uploadedFiles } from '../middleware/upload.js'

export const templatesRouter = Router()

function currentTemplate(res: Response) {
	const { template } = res.locals

	if (!template) throw createHttpError(404)

	return template
}

function activeTemplate(res: Response) {
	const template = currentTemplate(res)

	if (template.archivedAt) throw createHttpError(404)

	return template
}

templatesRouter.param('id', async (_req, res, next, value) => {
	const id = idSchema.safeParse(value)
	const template = id.success
		? await prisma.template.findUnique({ where: { id: id.data, accountId: currentAccount(res).id } })
		: null

	if (!template) throw createHttpError(404)

	res.locals.template = template
	next()
})

templatesRouter.get('/', async (req, res) => {
	const where = { accountId: currentAccount(res).id, reusable: true }
	const query = validate(listQuerySchema, req.query)
	const [active, archivedCount, { rows, page, hasNextPage }] = await Promise.all([
		prisma.template.count({ where: { ...where, archivedAt: null } }),
		prisma.template.count({ where: { ...where, archivedAt: { not: null } } }),
		paginate(query.page, (range) =>
			prisma.template.findMany({
				where: { ...where, archivedAt: query.archived ? { not: null } : null },
				orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
				...range,
			}),
		),
	])

	res.json({
		data: rows.map((template) => serializeTemplate(template)),
		page,
		hasNextPage,
		counts: { active, archived: archivedCount },
	})
})

templatesRouter.post('/', uploadFiles, async (req, res) => {
	const { name } = validate(uploadSchema, req.body)
	const data = await templateCreate(currentAccount(res), uploadedFiles(req), { name })
	const template = await storeOrDiscard(prisma.template.create({ data }), () => discardTemplate(data))

	res.status(201).json(serializeTemplate(template))
})

templatesRouter.get('/:id', async (_req, res) => {
	const template = activeTemplate(res)

	res.json({
		...serializeTemplate(template, await getTemplateRoles(template)),
		builderToken: await builderToken(currentAccount(res), template),
	})
})

templatesRouter.patch('/:id', async (req, res) => {
	const updated = await prisma.template.update({
		where: { id: activeTemplate(res).id },
		data: validate(templateSchema, req.body),
	})

	res.json(serializeTemplate(updated))
})

templatesRouter.get('/:id/preview', async (req, res) => {
	const template = activeTemplate(res)
	const query = validate(previewQuerySchema, req.query)
	const roles = await getTemplateRoles(template)
	const role = roles.find((item) => item === query.role) ?? roles[0] ?? ''

	res.json({
		template: serializeTemplate(template, roles),
		role,
		token: await templatePreviewToken(template, role),
	})
})

templatesRouter.post('/:id/archive', async (_req, res) => {
	const template = currentTemplate(res)

	if (template.archivedAt) return res.json(serializeTemplate(template))

	await archiveTemplate(template)

	// The template is updated first: that waits for an event that is being attached to it, which is then detached.
	await prisma.$transaction([
		prisma.template.updateMany({ where: { id: template.id, archivedAt: null }, data: { archivedAt: new Date() } }),
		prisma.event.updateMany({ where: { templateId: template.id }, data: { templateId: null } }),
	])

	const archived = await prisma.template.findUniqueOrThrow({ where: { id: template.id } })

	res.json(serializeTemplate(archived))
})
