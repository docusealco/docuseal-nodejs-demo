import { Outlet } from 'react-router'
import { useRootData } from '../lib/root-data'
import { Header } from './header'
import { HeaderNav } from './header-nav'
import { Notices } from './notices'

const MAIN = 'mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8'

export function AuthLayout() {
	const { config } = useRootData()

	return (
		<>
			<Header />
			<Notices configured={config.docuseal.configured} />
			<main className={MAIN}>
				<Outlet />
			</main>
		</>
	)
}

export function DashboardLayout() {
	const { config, account } = useRootData()

	return (
		<>
			<Header account={account} demoAccounts={config.demoAccounts}>
				<HeaderNav />
			</Header>
			<Notices configured={config.docuseal.configured} />
			<main className={MAIN}>
				<Outlet />
			</main>
		</>
	)
}

function FullHeightLayout({ width }: { width: 'builder' | 'wide' }) {
	const { config, account } = useRootData()

	return (
		<div className="flex h-dvh flex-col overflow-hidden">
			<Header account={account} demoAccounts={config.demoAccounts} width={width}>
				<HeaderNav />
			</Header>
			<Notices configured={config.docuseal.configured} />
			<main className="flex min-h-0 flex-1 flex-col">
				<Outlet />
			</main>
		</div>
	)
}

export function BuilderLayout() {
	return <FullHeightLayout width="builder" />
}

export function ViewerLayout() {
	return <FullHeightLayout width="wide" />
}
