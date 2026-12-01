import { promisify } from 'node:util'
import type { Request } from 'express'

// Signing in starts a new session id but keeps the registrations this browser has made.
export async function signIn(req: Request, accountId: number) {
	const { registrations } = req.session

	await promisify(req.session.regenerate.bind(req.session))()

	req.session.accountId = accountId
	req.session.registrations = registrations
}

export async function signOut(req: Request) {
	await promisify(req.session.destroy.bind(req.session))()
}
