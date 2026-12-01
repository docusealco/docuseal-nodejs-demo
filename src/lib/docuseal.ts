import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { DocusealApi } from '@docuseal/api'
import { SignJWT } from 'jose'
import { config } from '../config.js'
import type { Account, Submission, Submitter, Template } from '../generated/prisma/client.js'
import { addMonths } from './dates.js'

const { apiKey, apiUrl, userEmail, webhookSecret, webhookHmacSecret } = config.docuseal
const WEBHOOK_TOLERANCE = 5 * 60

export const isConfigured = apiKey !== '' && userEmail !== ''

export type Signer = {
	name: string
	email?: string
	role?: string
	values?: Record<string, string>
	metadata?: Record<string, string | number>
}

export type Message = { subject?: string; body?: string }

export class DocusealError extends Error {
	readonly status?: number
	readonly body?: string

	constructor(message: string, options?: ErrorOptions & { status?: number; body?: string }) {
		super(message, options)

		this.status = options?.status
		this.body = options?.body
	}
}

export class TemplateWithoutFieldsError extends DocusealError {}

const docuseal = new DocusealApi({ key: apiKey, url: apiUrl })

// The SDK throws DocusealApiError for HTTP errors and timeouts but plain errors for network failures, and puts
// the status and the response body of an HTTP error into the message only.
async function request<T>(call: () => Promise<T>) {
	try {
		return await call()
	} catch (error) {
		const message = error instanceof Error ? error.message : String(error)
		const [, status, body] = /^HTTP Error: (\d{3}) - (.*)$/s.exec(message) ?? []

		throw new DocusealError(message, { cause: error, status: status ? Number(status) : undefined, body })
	}
}

function signToken(payload: Record<string, unknown>) {
	if (!isConfigured) throw new DocusealError('DocuSeal is not configured')

	return new SignJWT(payload)
		.setProtectedHeader({ alg: 'HS256' })
		.setExpirationTime('5h')
		.sign(new TextEncoder().encode(apiKey))
}

function safeEqual(a: string, b: string) {
	const [bufferA, bufferB] = [Buffer.from(a), Buffer.from(b)]

	return bufferA.length === bufferB.length && timingSafeEqual(bufferA, bufferB)
}

export function builderToken(account: Account, template: Template) {
	return signToken({ user_email: userEmail, integration_email: account.email, template_id: template.docusealId })
}

export function documentPreviewToken(submitter: Submitter) {
	return signToken({ slug: submitter.slug, preview: true })
}

export function templatePreviewToken(template: Template, role: string) {
	return signToken({ slug: template.slug, role, dry_run: true })
}

// Each secret that is configured must match; with none configured every request is accepted.
export function isValidWebhook(headers: { secret?: string; signature?: string }, rawBody: Buffer) {
	if (webhookSecret && !safeEqual(headers.secret ?? '', webhookSecret)) return false

	if (webhookHmacSecret) {
		const [timestamp = '', signature = ''] = (headers.signature ?? '').split('.')

		if (!signature || !/^\d+$/.test(timestamp)) return false
		if (Math.abs(Date.now() / 1000 - Number(timestamp)) > WEBHOOK_TOLERANCE) return false

		const expected = createHmac('sha256', webhookHmacSecret).update(`${timestamp}.`).update(rawBody).digest('hex')

		if (!safeEqual(signature, expected)) return false
	}

	return true
}

export async function getSignedDocumentUrl(submission: Submission) {
	const { documents } = await request(() => docuseal.getSubmissionDocuments(submission.docusealId, { merge: true }))

	return documents?.[0]?.url ?? null
}

export async function getAuditLogUrl(submission: Submission) {
	return (await request(() => docuseal.getSubmission(submission.docusealId))).audit_log_url
}

export async function getTemplateRoles(template: Template) {
	if (template.roles.length) return template.roles

	const { submitters } = await request(() => docuseal.getTemplate(template.docusealId))

	return submitters.map((submitter) => submitter.name)
}

// Resolves to the columns of the local template row.
export async function createTemplateFromFiles(account: Account, files: Express.Multer.File[], name?: string) {
	const templateName = name || path.parse(files[0]!.originalname).name
	const externalId = randomUUID()
	// The API takes the files as base64 inside one JSON body, so each is read from the upload directory as base64.
	const documents = await Promise.all(
		files.map(async (file) => ({ name: file.originalname, file: await readFile(file.path, 'base64') })),
	)

	const template = await request(() =>
		docuseal.createTemplateFromPdf({
			name: templateName,
			folder_name: account.name,
			external_id: externalId,
			shared_link: false,
			documents,
		}),
	)

	return {
		name: templateName,
		externalId,
		docusealId: template.id,
		slug: template.slug,
		roles: template.submitters.map((submitter) => submitter.name),
	}
}

export async function archiveTemplate(template: Pick<Template, 'docusealId'>) {
	await request(() => docuseal.archiveTemplate(template.docusealId))
}

export async function archiveSubmission(submission: Pick<Submission, 'docusealId'>) {
	await request(() => docuseal.archiveSubmission(submission.docusealId))
}

// A template or submission is created in DocuSeal before it is stored locally. When storing it fails, these
// archive what was created, so nothing stays in DocuSeal that the app does not know about.
export async function discardTemplate(template: Pick<Template, 'docusealId'>) {
	await archiveTemplate(template).catch((error: DocusealError) => {
		console.error(`Could not archive the unused DocuSeal template ${template.docusealId}: ${error.message}`)
	})
}

export async function discardSubmission(submission: Pick<Submission, 'docusealId'>) {
	await archiveSubmission(submission).catch((error: DocusealError) => {
		console.error(`Could not archive the unused DocuSeal submission ${submission.docusealId}: ${error.message}`)
	})
}

// Resolves to the columns of the local submission row and of its submitters, in the order of the signers.
export async function createSubmission(
	template: Template,
	signers: Signer[],
	{ sendEmail = false, message }: { sendEmail?: boolean; message?: Message } = {},
) {
	const submitters = signers.map((signer) => ({ ...signer, external_id: randomUUID() }))

	const submission = await request(() =>
		docuseal.createSubmission({
			template_id: template.docusealId,
			send_email: sendEmail,
			...(message ? { message } : {}),
			submitters,
			expire_at: `${addMonths(new Date(), 1).toISOString().slice(0, 19).replace('T', ' ')} UTC`,
		}),
	).catch((error: DocusealError) => {
		if (error.status === 422 && error.body?.includes('does not contain fields')) {
			throw new TemplateWithoutFieldsError(error.message, error)
		}

		throw error
	})

	return {
		docusealId: submission.id,
		submitters: submitters.map((signer) => {
			const submitter = submission.submitters.find((item) => item.external_id === signer.external_id)!

			return {
				name: signer.name,
				email: signer.email,
				role: signer.role,
				externalId: signer.external_id,
				docusealId: submitter.id,
				slug: submitter.slug,
			}
		}),
	}
}
