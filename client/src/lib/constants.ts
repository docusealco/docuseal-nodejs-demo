import type { Schemas } from '../api/client'

export const DEMO_PASSWORD = 'password'

export const EVENT_KINDS: Record<Schemas['EventKind'], string> = {
	meeting: 'Meeting',
	conference: 'Conference',
	sport: 'Sports event',
}
