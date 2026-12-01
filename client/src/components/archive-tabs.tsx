import { Link } from 'react-router'
import type { Schemas } from '../api/client'

type Props = { pathname: string; archived: boolean; counts: Schemas['ArchiveCounts'] }

export function ArchiveTabs({ pathname, archived, counts }: Props) {
	if (counts.archived === 0 && !archived) return <div className="mt-5"></div>

	const tabs = [
		{ label: 'Active', to: pathname, current: !archived, count: counts.active },
		{ label: 'Archived', to: `${pathname}?archived=true`, current: archived, count: counts.archived },
	]

	return (
		<nav className="mt-8 flex flex-wrap items-center gap-1 text-base font-medium">
			{tabs.map(({ label, to, current, count }) => (
				<Link
					key={label}
					to={to}
					aria-current={current ? 'page' : undefined}
					className={`inline-flex h-9 items-center gap-1.5 rounded-md px-3 ${current ? 'bg-neutral-100 text-neutral-950' : 'text-neutral-500 hover:text-neutral-950'}`}
				>
					{label} <span className="font-normal text-neutral-500">{count}</span>
				</Link>
			))}
		</nav>
	)
}
