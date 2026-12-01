import { data, redirect } from 'react-router'
import { ApiError, type Schemas } from '../api/client'
import { setFlash } from './flash'

export type FormState<Values = undefined> = { errors: string[]; values?: Values }

export type EventFormValues = { name: string; kind: string; startsOn: string; description: string }
export type EventFormState = FormState<EventFormValues>

export type InviteFormValues = {
	signers: { role: string; name: string; email: string }[]
	subject: string
	body: string
	sendEmail: boolean
}
export type InviteFormState = FormState<InviteFormValues>

export function pageParam(request: Request) {
	const page = Number(new URL(request.url).searchParams.get('page'))

	return Number.isSafeInteger(page) && page > 0 ? page : 1
}

export function idParam(value: FormDataEntryValue | null | undefined) {
	if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) throw data(null, { status: 404 })

	return Number(value)
}

// Turns a rejected API call into the state a form shows; redirects and unexpected errors pass through. The
// error status keeps the loaders from running again after a submission that changed nothing.
export function formErrors<State extends object>(error: unknown, state?: State) {
	if (!(error instanceof ApiError)) throw error

	return data({ errors: error.messages, ...state } as { errors: string[] } & State, { status: error.status })
}

// Runs the API call of an event form action and answers with what the form shows when it is rejected.
export async function submitEvent(request: Request, save: (event: Schemas['EventInput']) => Promise<Response>) {
	const formData = await request.formData()
	const values = {
		name: String(formData.get('name') ?? ''),
		kind: String(formData.get('kind') ?? ''),
		startsOn: String(formData.get('startsOn') ?? ''),
		description: String(formData.get('description') ?? ''),
	}

	try {
		return await save({
			name: values.name,
			kind: values.kind as Schemas['EventKind'],
			startsOn: values.startsOn,
			description: values.description.trim() || null,
		})
	} catch (error) {
		return formErrors(error, { values })
	}
}

// Runs the API call of an invitation form action, then lists the documents with a notice.
export async function submitInvitation(
	formData: FormData,
	send: (invitation: Schemas['Invitation']) => Promise<unknown>,
) {
	const names = formData.getAll('name').map(String)
	const emails = formData.getAll('email').map(String)
	const values = {
		signers: formData.getAll('role').map((role, index) => ({
			role: String(role),
			name: names[index] ?? '',
			email: emails[index] ?? '',
		})),
		subject: String(formData.get('subject') ?? ''),
		body: String(formData.get('body') ?? ''),
		sendEmail: formData.get('sendEmail') === 'on',
	}

	try {
		await send({
			signers: values.signers,
			sendEmail: values.sendEmail,
			message: { subject: values.subject, body: values.body },
		})
	} catch (error) {
		return formErrors(error, { values, intent: 'send' as const })
	}

	setFlash(
		values.sendEmail
			? 'The document has been sent to its signers.'
			: 'The document has been created. Copy the signing links to share it.',
	)

	return redirect('/documents')
}
