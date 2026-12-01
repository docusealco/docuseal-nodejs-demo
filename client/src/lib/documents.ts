import { type LoaderFunctionArgs, data } from 'react-router'
import { api, unwrap } from '../api/client'
import { idParam } from './forms'

export function loadDocument({ params }: LoaderFunctionArgs) {
	return unwrap(api.GET('/api/documents/{id}', { params: { path: { id: idParam(params.id) } } }))
}

export async function loadDraft(args: LoaderFunctionArgs) {
	const document = await loadDocument(args)

	if (document.status !== 'draft' || !document.builderToken) throw data(null, { status: 404 })

	return { ...document, builderToken: document.builderToken }
}
