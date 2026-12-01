import { useSyncExternalStore } from 'react'

export type Flash = { type: 'notice' | 'error'; message: string }

// A message set by an action is shown on the page the action leads to and is gone on the page after it.
let pending: Flash | null = null
let shown: Flash | null = null
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
	listeners.add(listener)

	return () => listeners.delete(listener)
}

export function setFlash(message: string, type: Flash['type'] = 'notice') {
	pending = { type, message }
}

let location: string | null = null

// Called with the key of the location once a navigation to it has finished.
export function advanceFlash(key: string) {
	if (key === location) return

	location = key

	if (!pending && !shown) return

	shown = pending
	pending = null
	listeners.forEach((listener) => listener())
}

export function useFlash() {
	return useSyncExternalStore(subscribe, () => shown)
}
