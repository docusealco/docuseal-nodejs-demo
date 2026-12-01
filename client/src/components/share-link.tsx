import { Link } from 'react-router'
import { CopyButton } from './copy-button'
import { CheckIcon, CopyIcon, ExternalLinkIcon } from './icons'

export function ShareLink({ slug }: { slug: string }) {
	const joinUrl = `${window.location.origin}/join/${slug}`

	return (
		<div className="grid grid-cols-2 gap-2 sm:flex">
			<input
				type="text"
				readOnly
				value={joinUrl}
				className="col-span-2 block h-11 w-full min-w-0 rounded-md border border-neutral-500 px-3.5 font-mono text-sm placeholder:text-neutral-500 focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
			/>
			<CopyButton
				className="block"
				text={joinUrl}
				buttonClassName="group inline-grid h-11 w-full cursor-pointer items-center justify-items-center rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
			>
				<span className="col-start-1 row-start-1 inline-flex items-center gap-2 group-data-copied:invisible">
					<CopyIcon className="size-4 shrink-0" />
					Copy
				</span>
				<span className="invisible col-start-1 row-start-1 inline-flex items-center gap-2 group-data-copied:visible">
					<CheckIcon className="size-4 shrink-0" />
					Copied
				</span>
			</CopyButton>
			<Link
				to={`/join/${slug}`}
				target="_blank"
				rel="noopener"
				className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
			>
				Open
				<ExternalLinkIcon className="size-4 shrink-0" />
			</Link>
		</div>
	)
}
