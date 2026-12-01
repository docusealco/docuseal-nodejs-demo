import type { Account, Prisma, Template } from '../generated/prisma/client.js'
import { type Message, type Signer, createSubmission, createTemplateFromFiles } from './docuseal.js'

// Creates the template in DocuSeal and resolves to the nested write that stores it, so the caller saves it
// together with the record it belongs to.
export async function templateCreate(
	account: Account,
	files: Express.Multer.File[],
	{ name, reusable = true }: { name?: string; reusable?: boolean } = {},
) {
	return {
		...(await createTemplateFromFiles(account, files, name)),
		accountId: account.id,
		reusable,
	} satisfies Prisma.TemplateUncheckedCreateInput
}

// The same for a submission and its submitters.
export async function submissionCreate(
	template: Template,
	signers: Signer[],
	options?: { sendEmail?: boolean; message?: Message },
) {
	const { docusealId, submitters } = await createSubmission(template, signers, options)

	return {
		accountId: template.accountId,
		templateId: template.id,
		docusealId,
		submitters: { create: submitters },
	} satisfies Prisma.SubmissionUncheckedCreateInput
}

// Runs the local write that follows a DocuSeal call; when it fails, `discard` archives what DocuSeal created.
export async function storeOrDiscard<T>(write: Promise<T>, discard: () => Promise<void>) {
	try {
		return await write
	} catch (error) {
		await discard()

		throw error
	}
}
