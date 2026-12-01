import { useEffect } from 'react'
import { type LoaderFunctionArgs, Outlet, useLocation } from 'react-router'
import { Header } from '../components/header'
import { RouteErrorMessage } from '../components/route-error'
import { advanceFlash } from '../lib/flash'
import { useOptionalRootData } from '../lib/root-data'
import { getSession } from '../lib/session'

export function loader(args: LoaderFunctionArgs) {
	return getSession(args)
}

function useFlashNavigation() {
	const { key } = useLocation()

	useEffect(() => advanceFlash(key), [key])
}

export default function Root() {
	useFlashNavigation()

	return <Outlet />
}

export function HydrateFallback() {
	return null
}

export function ErrorBoundary() {
	const root = useOptionalRootData()

	useFlashNavigation()

	return (
		<>
			<Header account={root?.account} demoAccounts={root?.config.demoAccounts} />
			<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
				<RouteErrorMessage />
			</main>
		</>
	)
}
