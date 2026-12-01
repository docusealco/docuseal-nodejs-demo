import { type ActionFunctionArgs, redirect } from 'react-router'
import { api, unwrap } from '../api/client'
import { runAndReturn } from '../lib/actions'
import { resetSession } from '../lib/session'

export function loader() {
	return redirect('/')
}

export async function action({ request }: ActionFunctionArgs) {
	const email = String((await request.formData()).get('email') ?? '')

	return runAndReturn(
		async () => {
			await unwrap(api.POST('/api/session/demo', { body: { email } }))
			resetSession()
		},
		null,
		'/events',
		'/login',
	)
}
