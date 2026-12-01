import type { Schemas } from '../api/client'
import { formatDateTime } from '../lib/format'

type Status = Schemas['Status']

const BADGES: Record<Exclude<Status, 'completed'>, { label: string; className: string }> = {
	draft: { label: 'Draft', className: 'border border-dashed border-neutral-400 whitespace-nowrap text-neutral-600' },
	expired: {
		label: 'Expired',
		className: 'border border-neutral-300 bg-neutral-100 whitespace-nowrap text-neutral-600',
	},
	declined: { label: 'Declined', className: 'border border-red-200 bg-red-50 whitespace-nowrap text-red-700' },
	started: { label: 'Started', className: 'border border-neutral-950 whitespace-nowrap' },
	opened: { label: 'Opened', className: 'border border-neutral-950 whitespace-nowrap' },
	awaiting: { label: 'Awaiting signature', className: 'border border-neutral-300 whitespace-nowrap text-neutral-600' },
}

export function StatusBadge({ status, completedAt }: { status: Status; completedAt?: string | null }) {
	if (status === 'completed') {
		return (
			<>
				<span className="inline-flex items-center rounded-full bg-black px-2.5 py-1 text-xs font-medium text-white">
					Signed
				</span>
				{completedAt && (
					<span className="ml-1.5 hidden text-sm whitespace-nowrap text-neutral-500 lg:inline">
						{formatDateTime(completedAt)}
					</span>
				)}
			</>
		)
	}

	return (
		<span
			className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${BADGES[status].className}`}
		>
			{BADGES[status].label}
		</span>
	)
}
