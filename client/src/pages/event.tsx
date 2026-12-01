import { type ActionFunctionArgs, Link, type LoaderFunctionArgs, useLoaderData } from 'react-router'
import { api, files, unwrap } from '../api/client'
import { CopyButton } from '../components/copy-button'
import { Description } from '../components/description'
import { DownloadButton } from '../components/download-button'
import { InlineForm, SubmitButton } from '../components/form'
import { ArchiveIcon, ArrowLeftIcon, CheckIcon, CopyIcon, EyeIcon, PencilIcon, UsersIcon } from '../components/icons'
import { Pagination } from '../components/pagination'
import { ShareLink } from '../components/share-link'
import { Spinner } from '../components/spinner'
import { StatusBadge } from '../components/status-badge'
import { EVENT_KINDS } from '../lib/constants'
import { runAndReturn } from '../lib/actions'
import { formatDate, formatShortDate } from '../lib/format'
import { idParam, pageParam } from '../lib/forms'

const BUTTON =
	'inline-flex h-11 items-center justify-center rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black'
const ROW_BUTTON =
	'inline-flex h-10 items-center gap-2 rounded-md border border-neutral-500 bg-white px-3 text-sm font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-9'

export async function loader({ request, params }: LoaderFunctionArgs) {
	const path = { id: idParam(params.id) }
	const [event, attendees] = await Promise.all([
		unwrap(api.GET('/api/events/{id}', { params: { path } })),
		unwrap(api.GET('/api/events/{id}/attendees', { params: { path, query: { page: pageParam(request) } } })),
	])

	return { event, attendees }
}

export function action({ params }: ActionFunctionArgs) {
	const id = idParam(params.id)

	return runAndReturn(
		() => unwrap(api.POST('/api/events/{id}/archive', { params: { path: { id } } })),
		'The event has been archived.',
		'/events',
		`/events/${id}`,
	)
}

export function Component() {
	const { event, attendees } = useLoaderData<typeof loader>()

	return (
		<>
			<title>{event.name}</title>
			<div className="flex flex-wrap items-start justify-between gap-4">
				<div>
					<Link
						to={event.archivedAt ? '/events?archived=true' : '/events'}
						className="-mt-3 inline-flex h-11 items-center gap-1.5 text-base text-neutral-500 hover:text-neutral-950"
					>
						<ArrowLeftIcon className="size-4 shrink-0" />
						Events
					</Link>
					<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{event.name}</h1>
					<p className="mt-2 text-base text-neutral-500">
						{EVENT_KINDS[event.kind]} &middot; {formatDate(event.startsOn)}
						{event.archivedAt && ` · Archived ${formatDate(event.archivedAt)}`}
					</p>
				</div>
				{!event.archivedAt && (
					<div className="flex gap-2">
						<Link to={`/events/${event.id}/edit`} className={BUTTON}>
							Edit
						</Link>
						<InlineForm confirm="Archive this event? Registration closes and the event leaves your list. Its documents stay in Documents.">
							<SubmitButton className="group inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
								<Spinner />
								<ArchiveIcon className="size-4 shrink-0 group-disabled:hidden" />
								Archive
							</SubmitButton>
						</InlineForm>
					</div>
				)}
			</div>
			{event.description && (
				<div className="mt-6 max-w-prose space-y-4 text-base/7 text-neutral-700">
					<Description text={event.description} />
				</div>
			)}
			<section className="mt-10 rounded-xl border border-neutral-200 p-4 sm:p-6">
				<div className="flex flex-wrap items-center justify-between gap-4">
					<div>
						<h2 className="text-lg font-semibold tracking-tight">Waivers and agreements</h2>
						<p className="text-base text-neutral-500">
							{event.template?.name ||
								(event.archivedAt ? 'No documents attached.' : 'Registration opens once documents are attached.')}
						</p>
					</div>
					{!event.archivedAt && (
						<div className="flex gap-2">
							{event.template ? (
								<>
									<Link to={`/events/${event.id}/fields`} className={`${BUTTON} gap-2`}>
										<PencilIcon className="size-4 shrink-0" />
										Edit fields
									</Link>
									<Link to={`/events/${event.id}/documents`} className={BUTTON}>
										Replace
									</Link>
								</>
							) : (
								<Link
									to={`/events/${event.id}/documents?setup=true`}
									className="inline-flex h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
								>
									Add documents
								</Link>
							)}
						</div>
					)}
				</div>
				{event.template && !event.archivedAt && (
					<div className="mt-5 border-t border-neutral-200 pt-5">
						<h2 className="mb-1.5 text-sm font-medium">Registration link</h2>
						{!event.registrationOpen && (
							<p className="mb-3 text-sm text-neutral-500">Registration is closed because the event date has passed.</p>
						)}
						<ShareLink slug={event.slug} />
					</div>
				)}
			</section>
			<section className="mt-10">
				<h2 className="text-lg font-semibold tracking-tight">
					Attendees <span className="font-normal text-neutral-500">{event.attendeesCount}</span>
				</h2>
				{attendees.data.length === 0 ? (
					<div className="mt-3 rounded-xl border border-dashed border-neutral-300 p-8 text-center text-base text-neutral-500">
						<UsersIcon className="mx-auto mb-3 size-8 text-neutral-500" />
						No registrations yet.
					</div>
				) : (
					<div className="mt-3 rounded-xl border border-neutral-200 md:overflow-x-auto">
						<table className="w-full text-left text-base">
							<thead className="hidden border-b border-neutral-200 bg-neutral-50 text-xs tracking-wide text-neutral-600 uppercase md:table-header-group">
								<tr>
									<th className="px-6 py-3 font-medium">Name</th>
									<th className="px-6 py-3 font-medium">Email</th>
									<th className="px-6 py-3 font-medium">Registered</th>
									<th className="px-6 py-3 font-medium">Status</th>
									<th className="px-6 py-3"></th>
								</tr>
							</thead>
							<tbody className="block divide-y divide-neutral-200 md:table-row-group">
								{attendees.data.map((attendee) => {
									const documentId = attendee.documentId
									const viewable = documentId !== null && (!attendee.documentArchived || Boolean(attendee.signedAt))

									return (
										<tr
											key={attendee.id}
											className="relative grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 p-4 hover:bg-neutral-50 md:table-row md:p-0"
										>
											<td className="block font-medium md:table-cell md:px-6 md:py-4">
												{viewable ? (
													<Link to={`/documents/${documentId}`} className="after:absolute after:inset-0">
														{attendee.name}
													</Link>
												) : (
													attendee.name
												)}
											</td>
											<td className="col-start-1 row-start-2 block truncate text-sm text-neutral-500 md:table-cell md:px-6 md:py-4 md:text-base">
												{attendee.email}
											</td>
											<td className="hidden text-neutral-500 md:table-cell md:px-6 md:py-4">
												{formatShortDate(attendee.createdAt)}
											</td>
											<td className="col-start-2 row-start-1 block justify-self-end md:table-cell md:px-6 md:py-4">
												<StatusBadge status={attendee.status} completedAt={attendee.signedAt} />
											</td>
											<td className="col-span-2 row-start-3 block md:table-cell md:px-6 md:py-4 md:text-right">
												<div className="relative z-10 flex gap-2 w-fit md:ml-auto">
													{viewable ? (
														<Link to={`/documents/${documentId}`} className={ROW_BUTTON}>
															<EyeIcon className="size-4 shrink-0" />
															View
														</Link>
													) : (
														<span className="text-sm whitespace-nowrap text-neutral-500">Document archived</span>
													)}
													{attendee.signedAt && documentId !== null ? (
														<DownloadButton file={() => files.document(documentId)} className={ROW_BUTTON} />
													) : (
														attendee.status !== 'expired' &&
														!attendee.documentArchived && (
															<CopyButton
																className="inline-block"
																text={`${window.location.origin}/sign/${attendee.signingSlug}`}
																title="Copy the signing link for this attendee"
																buttonClassName="group inline-grid h-10 cursor-pointer items-center justify-items-center rounded-md border border-neutral-500 bg-white px-3 text-sm font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-9"
															>
																<span className="col-start-1 row-start-1 inline-flex items-center gap-2 group-data-copied:invisible">
																	<CopyIcon className="size-4 shrink-0" />
																	Copy link
																</span>
																<span className="invisible col-start-1 row-start-1 inline-flex items-center gap-2 group-data-copied:visible">
																	<CheckIcon className="size-4 shrink-0" />
																	Copied
																</span>
															</CopyButton>
														)
													)}
												</div>
											</td>
										</tr>
									)
								})}
							</tbody>
						</table>
					</div>
				)}
				<Pagination page={attendees.page} hasNextPage={attendees.hasNextPage} />
			</section>
		</>
	)
}
