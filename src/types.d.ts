import type { Account, Template } from './generated/prisma/client.js'
import type { DocumentRow, EventRow } from './lib/serializers.js'

declare module 'express-session' {
	interface SessionData {
		accountId: number
		registrations: Record<string, string>
	}
}

declare global {
	namespace Express {
		// `account` is set by requireAccount, the records by the `id` param callback of their router.
		interface Locals {
			account?: Account
			event?: EventRow
			template?: Template
			document?: DocumentRow
		}
	}
}
