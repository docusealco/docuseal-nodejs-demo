import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { Schemas } from '../api/client'
import { AccountMenu } from './account-menu'

const WIDTHS = {
	default: 'max-w-6xl px-4 sm:px-6 lg:px-8',
	wide: 'max-w-[1648px] px-4 sm:px-6 lg:px-8',
	builder: 'max-w-[1600px] px-4',
}

type Props = {
	account?: Schemas['Account'] | null
	demoAccounts?: Schemas['DemoAccount'][]
	width?: keyof typeof WIDTHS
	brandHref?: string
	children?: ReactNode
}

export function Header({ account, demoAccounts = [], width = 'default', brandHref, children }: Props) {
	return (
		<header className="sticky top-0 z-30 shrink-0 border-b border-neutral-200 bg-white">
			<div
				className={`mx-auto flex h-14 w-full items-center justify-between gap-2 md:grid md:gap-4 md:h-16 md:grid-cols-[1fr_auto_1fr] ${WIDTHS[width]}`}
			>
				<Link
					to={brandHref ?? (account ? '/events' : '/login')}
					className="inline-flex h-11 items-center gap-2.5 text-base font-semibold tracking-tight whitespace-nowrap"
				>
					<img src="/icon.svg" alt="Event Registrations" width={28} height={28} className="size-7" />
					<span className={children ? 'hidden md:inline' : ''}>Event Registrations</span>
				</Link>
				<div>{children}</div>
				<div className="flex items-center justify-end gap-5 text-sm">
					{account && <AccountMenu key={account.id} account={account} demoAccounts={demoAccounts} />}
				</div>
			</div>
		</header>
	)
}
