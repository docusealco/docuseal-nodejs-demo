import createHttpError from 'http-errors'
import * as z from 'zod'
import { EventKind } from '../generated/prisma/enums.js'

const email = z
	.string({ error: 'Please enter a valid email address.' })
	.trim()
	.toLowerCase()
	.pipe(z.email({ error: 'Please enter a valid email address.' }))

export const signupSchema = z.object({
	name: z.string({ error: 'Please enter the organization name.' }).trim().min(1, 'Please enter the organization name.'),
	email,
	password: z
		.string({ error: 'The password must be at least 6 characters long.' })
		.min(6, 'The password must be at least 6 characters long.'),
})

export const loginSchema = z.object({
	email: z.string().trim().toLowerCase(),
	password: z.string(),
})

export const demoLoginSchema = z.object({ email: z.string() })

export const eventSchema = z.object({
	name: z.string({ error: 'Please enter the event name.' }).trim().min(1, 'Please enter the event name.'),
	kind: z.enum(EventKind, { error: 'Please choose the event type.' }),
	startsOn: z.iso.date({ error: 'Please enter the event date.' }).transform((value) => new Date(value)),
	description: z
		.string()
		.trim()
		.nullish()
		.transform((value) => value || null),
})

export const registrationSchema = z.object({
	name: z.string({ error: 'Please enter your full name.' }).trim().min(1, 'Please enter your full name.'),
	email,
})

const signerNameError = 'Please enter a name for every signer.'

export const invitationSchema = z.object({
	signers: z
		.array(
			z.object({
				role: z.string().trim().nullish(),
				name: z.string({ error: signerNameError }).trim().min(1, signerNameError),
				email: z.union([z.literal(''), email]).nullish(),
			}),
			{ error: signerNameError },
		)
		.min(1, signerNameError),
	sendEmail: z.boolean().default(false),
	message: z.object({ subject: z.string().trim().nullish(), body: z.string().trim().nullish() }).nullish(),
})

export const documentSchema = invitationSchema.extend({
	templateId: z.int({ error: 'Please choose a template.' }).positive(),
})

export const eventTemplateSchema = z.object({ templateId: z.int().positive() })

export const templateSchema = z.object({
	name: z.string().trim().min(1, 'Please enter the template name.'),
	roles: z.array(z.string()),
})

export const uploadSchema = z.object({ name: z.string().trim().optional() })

export const idSchema = z.coerce.number().int().positive().max(2147483647)

const page = z.coerce.number().int().positive().default(1)

export const pageQuerySchema = z.object({ page })

export const listQuerySchema = z.object({ page, archived: z.stringbool().default(false) })

const DOCUMENT_TABS = ['all', 'registrations', 'one-off', 'archived'] as const

export const documentsQuerySchema = z.object({ page, tab: z.enum(DOCUMENT_TABS).default('all') })

export const previewQuerySchema = z.object({ role: z.string().optional() })

export function validate<Schema extends z.ZodType>(schema: Schema, data: unknown): z.output<Schema> {
	const result = schema.safeParse(data ?? {})

	if (result.success) return result.data

	const { formErrors, fieldErrors } = z.flattenError(result.error)
	const errors = Object.fromEntries(
		Object.entries({ ...fieldErrors, ...(formErrors.length > 0 && { base: formErrors }) }).map(([field, messages]) => [
			field,
			[...new Set(messages)],
		]),
	)

	throw createHttpError(422, result.error.issues[0]!.message, { errors })
}
