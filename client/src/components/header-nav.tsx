import { NavLink, useMatches, useSearchParams } from 'react-router'
import type { RouteHandle } from '../routes'
import { DocumentSteps, EventSteps } from './steps'

const ITEMS = [
	{ label: 'Events', to: '/events' },
	{ label: 'Documents', to: '/documents' },
	{ label: 'Templates', to: '/templates' },
]

export function HeaderNav() {
	const handle = useMatches().at(-1)?.handle as RouteHandle | undefined
	const setup = useSearchParams()[0].has('setup')

	if (handle && (setup || !handle.setupOnly)) {
		return handle.steps === 'event' ? <EventSteps current={handle.step} /> : <DocumentSteps current={handle.step} />
	}

	return (
		<nav className="flex items-center gap-0.5 text-sm font-medium md:gap-1 md:text-base">
			{ITEMS.map(({ label, to }) => (
				<NavLink
					key={label}
					to={to}
					className={({ isActive }) =>
						`inline-flex h-9 items-center rounded-md px-2 md:px-3 ${isActive ? 'bg-neutral-100 text-neutral-950' : 'text-neutral-500 hover:text-neutral-950'}`
					}
				>
					{label}
				</NavLink>
			))}
		</nav>
	)
}
