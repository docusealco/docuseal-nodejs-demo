import { type Response, Router } from 'express'
import createHttpError from 'http-errors'
import type * as z from 'zod'
import { prisma } from '../db.js'
import type { Template } from '../generated/prisma/client.js'
import {
	TemplateWithoutFieldsError,
	archiveSubmission,
	builderToken,
	discardSubmission,
	discardTemplate,
	documentPreviewToken,
	getAuditLogUrl,
	getSignedDocumentUrl,
	getTemplateRoles,
} from '../lib/docuseal.js'
import { sendRemoteFile } from '../lib/download.js'
import { validationError } from '../lib/errors.js'
import { paginate } from '../lib/pagination.js'
import { documentSchema, documentsQuerySchema, idSchema, invitationSchema, validate } from '../lib/schemas.js'
import { documentInclude, serializeDocument } from '../lib/serializers.js'
import { storeOrDiscard, submissionCreate, templateCreate } from '../lib/signing.js'
import { currentAccount } from '../middleware/auth.js'
import { uploadFiles, uploadedFiles } from '../middleware/upload.js'

export const documentsRouter = Router()

function currentDocument(res: Response) {
	const { document } = res.locals

	if (!document) throw createHttpError(404)

	return document
}

async function inviteSigners(template: Template, { signers, sendEmail, message }: z.output<typeof invitationSchema>) {
	const subject = message?.subject || undefined
	const body = message?.body || undefined

	try {
		return await submissionCreate(
			template,
			signers.map(({ role, name, email }) => ({ name, ...(email && { email }), ...(role && { role }) })),
			{ sendEmail, ...((subject || body) && { message: { subject, body } }) },
		)
	} catch (error) {
		if (error instanceof TemplateWithoutFieldsError) {
			throw validationError('Please add at least one field before inviting signers.')
		}

		throw error
	}
}

documentsRouter.param('id', async (_req, res, next, value) => {
	const id = idSchema.safeParse(value)
	const document = id.success
		? await prisma.document.findUnique({
				where: { id: id.data, accountId: currentAccount(res).id },
				include: documentInclude,
			})
		: null

	if (!document) throw createHttpError(404)

	res.locals.document = document
	next()
})

documentsRouter.get('/', async (req, res) => {
	const accountId = currentAccount(res).id
	const query = validate(documentsQuerySchema, req.query)
	const filters = {
		all: { accountId, archivedAt: null },
		registrations: { accountId, archivedAt: null, attendeeId: { not: null } },
		'one-off': { accountId, archivedAt: null, attendeeId: null },
		archived: { accountId, archivedAt: { not: null } },
	}
	const [all, registrations, oneOff, archived, { rows, page, hasNextPage }] = await Promise.all([
		prisma.document.count({ where: filters.all }),
		prisma.document.count({ where: filters.registrations }),
		prisma.document.count({ where: filters['one-off'] }),
		prisma.document.count({ where: filters.archived }),
		paginate(query.page, (range) =>
			prisma.document.findMany({
				where: filters[query.tab],
				include: documentInclude,
				orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
				...range,
			}),
		),
	])

	res.json({
		data: rows.map((document) => serializeDocument(document)),
		page,
		hasNextPage,
		counts: { all, registrations, oneOff, archived },
	})
})

documentsRouter.post('/', async (req, res) => {
	const account = currentAccount(res)
	const { templateId, ...invitation } = validate(documentSchema, req.body)
	const template = await prisma.template.findUnique({
		where: { id: templateId, accountId: account.id, archivedAt: null },
	})

	if (!template) throw validationError('Please choose one of your templates.', 'templateId')

	const submission = await inviteSigners(template, invitation)
	const document = await storeOrDiscard(
		prisma.document.create({
			data: {
				account: { connect: { id: account.id } },
				template: { connect: { id: template.id } },
				submission: { create: submission },
			},
			include: documentInclude,
		}),
		() => discardSubmission(submission),
	)

	res.status(201).json(serializeDocument(document))
})

documentsRouter.post('/upload', uploadFiles, async (req, res) => {
	const account = currentAccount(res)
	const template = await templateCreate(account, uploadedFiles(req), { reusable: false })
	const document = await storeOrDiscard(
		prisma.document.create({
			data: { account: { connect: { id: account.id } }, template: { create: template } },
			include: documentInclude,
		}),
		() => discardTemplate(template),
	)

	res.status(201).json(serializeDocument(document))
})

documentsRouter.get('/:id', async (_req, res) => {
	const account = currentAccount(res)
	const document = currentDocument(res)
	const submitter = document.submission?.submitters[0]
	const isDraft = !document.submission && !document.archivedAt

	res.json({
		...serializeDocument(document, isDraft ? await getTemplateRoles(document.template) : undefined),
		builderToken: isDraft ? await builderToken(account, document.template) : null,
		previewToken: submitter ? await documentPreviewToken(submitter) : null,
	})
})

documentsRouter.post('/:id/send', async (req, res) => {
	const document = currentDocument(res)

	if (document.submission || document.archivedAt) throw createHttpError(404)

	const submission = await inviteSigners(document.template, validate(invitationSchema, req.body))
	const sent = await storeOrDiscard(
		prisma.$transaction(async (tx) => {
			const { id: submissionId } = await tx.submission.create({ data: submission })
			const { count } = await tx.document.updateMany({
				where: { id: document.id, submissionId: null, archivedAt: null },
				data: { submissionId },
			})

			// Another request sent or archived this draft in the meantime.
			if (!count) throw createHttpError(404)

			return tx.document.findUniqueOrThrow({ where: { id: document.id }, include: documentInclude })
		}),
		() => discardSubmission(submission),
	)

	res.json(serializeDocument(sent))
})

documentsRouter.post('/:id/archive', async (_req, res) => {
	const document = currentDocument(res)

	if (document.archivedAt) return res.json(serializeDocument(document))
	if (document.submission) await archiveSubmission(document.submission)

	// Archives the document only as it was loaded: a draft that was sent in the meantime has a submission that
	// must be archived in DocuSeal first.
	const { count } = await prisma.document.updateMany({
		where: { id: document.id, archivedAt: null, submissionId: document.submissionId },
		data: { archivedAt: new Date() },
	})
	const archived = await prisma.document.findUniqueOrThrow({ where: { id: document.id }, include: documentInclude })

	if (!count && !archived.archivedAt) {
		throw createHttpError(409, 'This document was changed in the meantime. Please try again.')
	}

	res.json(serializeDocument(archived))
})

documentsRouter.get('/:id/download', async (_req, res) => {
	const { submission } = currentDocument(res)

	if (!submission) throw createHttpError(404)

	await sendRemoteFile(res, await getSignedDocumentUrl(submission))
})

documentsRouter.get('/:id/audit-log', async (_req, res) => {
	const { submission } = currentDocument(res)

	if (!submission) throw createHttpError(404)

	await sendRemoteFile(res, await getAuditLogUrl(submission))
})
