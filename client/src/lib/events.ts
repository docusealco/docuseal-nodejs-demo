import { data } from 'react-router'
import { api, unwrap } from '../api/client'
import { idParam } from './forms'

export async function getActiveEvent(idValue: string | undefined) {
	const event = await unwrap(api.GET('/api/events/{id}', { params: { path: { id: idParam(idValue) } } }))

	if (event.archivedAt) throw data(null, { status: 404 })

	return event
}
