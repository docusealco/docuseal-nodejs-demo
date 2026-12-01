import { redirect } from 'react-router'
import { api, unwrap } from '../api/client'
import { runAndReturn } from '../lib/actions'
import { resetSession } from '../lib/session'

export function loader() {
	return redirect('/')
}

export function action() {
	return runAndReturn(
		async () => {
			await unwrap(api.DELETE('/api/session'))
			resetSession()
		},
		null,
		'/login',
		'/',
	)
}
