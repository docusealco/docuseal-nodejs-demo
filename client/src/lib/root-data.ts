import { useRouteLoaderData } from 'react-router'
import type { loader } from '../pages/root'

export function useRootData() {
	return useRouteLoaderData<typeof loader>('root')!
}

// For error boundaries, which also render when the root loader itself has failed.
export function useOptionalRootData() {
	return useRouteLoaderData<typeof loader>('root')
}
