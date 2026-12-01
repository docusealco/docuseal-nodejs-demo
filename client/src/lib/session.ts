import { type LoaderFunctionArgs, type MiddlewareFunction, createContext, redirect } from 'react-router'
import { type Schemas, api, unwrap } from '../api/client'

type Session = { config: Schemas['Config']; account: Schemas['Account'] | null }

const sessionContext = createContext<Session>()

// Loaded once and kept for the following navigations; signing in or out, or a 401 from the API, drops it.
let session: Promise<Session> | null = null

async function fetchSession() {
	const [config, { account }] = await Promise.all([unwrap(api.GET('/api/config')), unwrap(api.GET('/api/session'))])

	return { config, account }
}

export function resetSession() {
	session = null
}

api.use({
	onResponse({ response }) {
		if (response.status === 401) resetSession()
	},
})

export function getSession({ context }: Pick<LoaderFunctionArgs, 'context'>) {
	return context.get(sessionContext)
}

export const loadSession: MiddlewareFunction = async ({ context }) => {
	session ??= fetchSession()

	try {
		context.set(sessionContext, await session)
	} catch (error) {
		resetSession()

		throw error
	}
}

export const requireAccount: MiddlewareFunction = async (args) => {
	if (!getSession(args).account) throw redirect('/login')
}

export const redirectSignedIn: MiddlewareFunction = async (args) => {
	if (getSession(args).account) throw redirect('/events')
}
