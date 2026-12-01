import { Link, useLocation } from 'react-router'
import { ArrowLeftIcon, ArrowRightIcon } from './icons'

const LINK =
	'inline-flex h-10 items-center gap-2 rounded-md border border-neutral-500 bg-white px-3 text-sm font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black'
const DISABLED =
	'inline-flex h-10 items-center gap-2 rounded-md border border-neutral-200 px-3 text-sm font-medium text-neutral-400'

export function Pagination({ page, hasNextPage }: { page: number; hasNextPage: boolean }) {
	const { pathname, search } = useLocation()

	if (page <= 1 && !hasNextPage) return null

	function to(target: number) {
		const params = new URLSearchParams(search)

		params.set('page', String(target))

		return { pathname, search: params.toString() }
	}

	return (
		<nav className="mt-4 flex items-center justify-between gap-4" aria-label="Pagination">
			{page > 1 ? (
				<Link to={to(page - 1)} className={LINK} rel="prev">
					<ArrowLeftIcon className="size-4 shrink-0" />
					Previous
				</Link>
			) : (
				<span className={DISABLED}>
					<ArrowLeftIcon className="size-4 shrink-0" />
					Previous
				</span>
			)}
			<span className="text-sm text-neutral-500">Page {page}</span>
			{hasNextPage ? (
				<Link to={to(page + 1)} className={LINK} rel="next">
					Next
					<ArrowRightIcon className="size-4 shrink-0" />
				</Link>
			) : (
				<span className={DISABLED}>
					Next
					<ArrowRightIcon className="size-4 shrink-0" />
				</span>
			)}
		</nav>
	)
}
