import type { LoaderFunctionArgs } from 'react-router'
import { api, unwrap } from '../api/client'

export function loadSubmitter({ params }: LoaderFunctionArgs) {
	return unwrap(api.GET('/api/public/submitters/{slug}', { params: { path: { slug: params.slug ?? '' } } }))
}
