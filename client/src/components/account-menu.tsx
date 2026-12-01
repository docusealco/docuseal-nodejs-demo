import type { Schemas } from '../api/client'
import { InlineForm, SubmitButton } from './form'
import { ChevronDownIcon, LogoutIcon } from './icons'

type Props = { account: Schemas['Account']; demoAccounts: Schemas['DemoAccount'][] }

export function AccountMenu({ account, demoAccounts }: Props) {
	const otherAccounts = demoAccounts.filter(({ email }) => email !== account.email)

	return (
		<details className="group relative">
			<summary className="flex h-11 cursor-pointer list-none items-center gap-1.5 text-base font-medium whitespace-nowrap group-open:before:fixed group-open:before:inset-0 group-open:before:z-10 group-open:before:cursor-default [&::-webkit-details-marker]:hidden">
				<span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-black text-xs font-medium text-white">
					{account.name.charAt(0).toUpperCase()}
				</span>
				<span className="hidden max-w-64 truncate md:inline">{account.name}</span>
				<ChevronDownIcon className="size-4 shrink-0 text-neutral-500 group-open:rotate-180" />
			</summary>
			<div className="absolute right-0 z-20 mt-1 w-64 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-lg">
				{otherAccounts.length > 0 && (
					<p className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-neutral-500">Switch to a demo account</p>
				)}
				{otherAccounts.map(({ name, email }) => (
					<InlineForm key={email} action="/login/demo" fields={{ email }}>
						<SubmitButton className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left hover:bg-neutral-100 disabled:cursor-wait disabled:opacity-60">
							<span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-black text-xs font-medium text-white">
								{name.charAt(0)}
							</span>
							<span className="truncate font-medium">{name}</span>
						</SubmitButton>
					</InlineForm>
				))}
				<div className={otherAccounts.length > 0 ? 'mt-1.5 border-t border-neutral-200 pt-1.5' : ''}>
					<InlineForm action="/logout">
						<SubmitButton className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-left font-medium hover:bg-neutral-100 disabled:cursor-wait disabled:opacity-60">
							<LogoutIcon className="size-4 shrink-0" />
							Sign out
						</SubmitButton>
					</InlineForm>
				</div>
			</div>
		</details>
	)
}
