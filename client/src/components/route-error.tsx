import { useEffect } from 'react'
import { isRouteErrorResponse, useRevalidator, useRouteError } from 'react-router'
import { ApiError } from '../api/client'
import { NotFoundMessage } from '../pages/not-found'

// What an error boundary shows in place of the page: the not-found text for a missing record, otherwise the
// message the API sent, or a generic one.
export function RouteErrorMessage() {
	const error = useRouteError()
	const { revalidate } = useRevalidator()
	const notFound = isRouteErrorResponse(error) && error.status === 404

	useEffect(() => {
		if (!notFound) console.error(error)
	}, [error, notFound])

	if (notFound) return <NotFoundMessage />

	return (
		<div className="mx-auto max-w-xl text-center">
			{error instanceof ApiError && <p className="text-sm font-medium text-neutral-500">{error.status}</p>}
			<h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">Something went wrong</h1>
			<p className="mt-2 text-base text-neutral-500">
				{error instanceof ApiError ? error.message : 'The page could not be loaded. Please try again.'}
			</p>
			<button
				type="button"
				onClick={() => void revalidate()}
				className="mt-8 inline-flex h-11 cursor-pointer items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
			>
				Try again
			</button>
		</div>
	)
}

// Error boundary of the pages inside a layout that already has the padded <main>.
export function PageError() {
	return <RouteErrorMessage />
}

// Error boundary of the pages inside the full-height layouts, whose <main> has no padding of its own.
export function FullHeightPageError() {
	return (
		<div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
			<RouteErrorMessage />
		</div>
	)
}
