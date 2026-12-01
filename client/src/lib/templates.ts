import type { LoaderFunctionArgs } from 'react-router'
import { api, unwrap } from '../api/client'
import { idParam } from './forms'

export function loadTemplate({ params }: LoaderFunctionArgs) {
	return unwrap(api.GET('/api/templates/{id}', { params: { path: { id: idParam(params.id) } } }))
}
