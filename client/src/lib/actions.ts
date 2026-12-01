import { redirect } from 'react-router'
import { ApiError } from '../api/client'
import { setFlash } from './flash'

// Runs an action's API call and goes to `to` with a notice, or to `failedTo` with the reason it failed.
export async function runAndReturn(run: () => Promise<unknown>, notice: string | null, to: string, failedTo = to) {
	try {
		await run()

		if (notice) setFlash(notice)
	} catch (error) {
		if (!(error instanceof ApiError)) throw error

		setFlash(error.message, 'error')

		return redirect(failedTo)
	}

	return redirect(to)
}

// The address of the list an action was submitted from, with its tab, filter and page.
export function listUrl(request: Request) {
	const { pathname, search } = new URL(request.url)

	return `${pathname}${search}`
}
