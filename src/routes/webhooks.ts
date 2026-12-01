import express, { Router } from 'express'
import * as z from 'zod'
import { prisma } from '../db.js'
import { isValidWebhook } from '../lib/docuseal.js'
import { idSchema } from '../lib/schemas.js'

export const webhooksRouter = Router()

const TIMESTAMPS = {
	'form.viewed': { field: 'openedAt', key: 'opened_at' },
	'form.started': { field: 'startedAt', key: 'started_at' },
	'form.declined': { field: 'declinedAt', key: 'declined_at' },
	'form.completed': { field: 'completedAt', key: 'completed_at' },
} as const

const timeSchema = z.preprocess((value) => value ?? undefined, z.coerce.date()).catch(() => new Date())

const formEventSchema = z.object({
	event_type: z.enum(['form.viewed', 'form.started', 'form.declined', 'form.completed']),
	data: z.looseObject({ id: idSchema, external_id: z.string().min(1) }),
})

const submissionExpiredSchema = z.object({
	event_type: z.literal('submission.expired'),
	data: z.looseObject({
		id: idSchema,
		expire_at: timeSchema,
		submitters: z.array(z.looseObject({ external_id: z.string().nullish() })),
	}),
})

const eventSchema = z.discriminatedUnion('event_type', [formEventSchema, submissionExpiredSchema])

async function updateSubmitter({ event_type, data }: z.output<typeof formEventSchema>) {
	const { field, key } = TIMESTAMPS[event_type]
	const submitter = await prisma.submitter.findUnique({ where: { externalId: data.external_id, docusealId: data.id } })

	if (!submitter || submitter[field]) return

	// Signers can complete at the same moment; the lock makes the second one see the first as completed.
	await prisma.$transaction(async (tx) => {
		await tx.$queryRaw`SELECT id FROM "Submission" WHERE id = ${submitter.submissionId} FOR UPDATE`

		const time = timeSchema.parse(data[key])

		await tx.submitter.update({ where: { id: submitter.id }, data: { [field]: time } })

		if (event_type !== 'form.completed') return

		const pending = await tx.submitter.count({ where: { submissionId: submitter.submissionId, completedAt: null } })

		if (pending === 0) {
			await tx.submission.update({ where: { id: submitter.submissionId }, data: { completedAt: time } })
		}
	})
}

async function expireSubmission({ data }: z.output<typeof submissionExpiredSchema>) {
	const externalIds = data.submitters.map(({ external_id }) => external_id).filter((id) => typeof id === 'string')

	await prisma.submission.updateMany({
		where: { docusealId: data.id, submitters: { some: { externalId: { in: externalIds } } } },
		data: { expiredAt: data.expire_at },
	})
}

// The signature covers the exact bytes DocuSeal sent, so this route reads the raw body instead of parsed JSON.
webhooksRouter.post('/docuseal', express.raw({ type: '*/*', limit: '1mb' }), async (req, res) => {
	const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0)
	const headers = { secret: req.get('X-Webhook-Secret'), signature: req.get('X-Docuseal-Signature') }

	if (!isValidWebhook(headers, rawBody)) return res.status(401).end()

	let payload: unknown

	try {
		payload = JSON.parse(rawBody.toString())
	} catch {
		return res.status(400).end()
	}

	const { data: event } = eventSchema.safeParse(payload)

	if (event?.event_type === 'submission.expired') await expireSubmission(event)
	else if (event) await updateSubmitter(event)

	res.status(200).end()
})
