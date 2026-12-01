import createClient from 'openapi-fetch'
import { data, redirect } from 'react-router'
import type { components, paths } from './schema'

export type Schemas = components['schemas']

export const api = createClient<paths>()

export class ApiError extends Error {
	readonly status: number
	readonly messages: string[]

	constructor(status: number, messages: string[]) {
		super(messages[0])

		this.status = status
		this.messages = messages
	}
}

function errorMessages(error: unknown) {
	const { message, errors } = (error ?? {}) as Partial<Schemas['Error']>
	const fieldMessages = [...new Set(Object.values(errors ?? {}).flat())]

	if (fieldMessages.length > 0) return fieldMessages

	return [message ?? 'Something went wrong. Please try again.']
}

// Resolves to the response body. A missing session sends the visitor to the login page and a missing record
// to the not-found page; anything else is thrown as an ApiError for the caller to show.
export async function unwrap<T>(request: Promise<{ data?: T; error?: unknown; response: Response }>) {
	const { data: body, error, response } = await request

	if (response.ok) return body as T
	if (response.status === 401) throw redirect('/login')
	if (response.status === 404) throw data(null, { status: 404 })

	throw new ApiError(response.status, errorMessages(error))
}

// The body of an upload form, sent as multipart/form-data.
export function upload(formData: FormData) {
	const name = String(formData.get('name') ?? '').trim()

	return {
		// The generated type of a binary property is string; the files go out as they are.
		body: { files: formData.getAll('files') as unknown as string[], ...(name && { name }) },
		bodySerializer(body: Record<string, string | string[]>) {
			const data = new FormData()

			for (const [field, value] of Object.entries(body)) {
				for (const item of [value].flat()) data.append(field, item)
			}

			return data
		},
	}
}

export const files = {
	document: (id: number) => api.GET('/api/documents/{id}/download', { params: { path: { id } }, parseAs: 'stream' }),
	auditLog: (id: number) => api.GET('/api/documents/{id}/audit-log', { params: { path: { id } }, parseAs: 'stream' }),
	signedCopy: (slug: string) =>
		api.GET('/api/public/submitters/{slug}/download', { params: { path: { slug } }, parseAs: 'stream' }),
}

export type FileRequest = () => Promise<{ response: Response }>
