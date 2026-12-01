import { Link, type LoaderFunctionArgs, useLoaderData } from 'react-router'
import { api, unwrap } from '../api/client'
import { ArchiveTabs } from '../components/archive-tabs'
import { CalendarEventIcon, ExternalLinkIcon, EyeIcon, PlusIcon } from '../components/icons'
import { Pagination } from '../components/pagination'
import { EVENT_KINDS } from '../lib/constants'
import { formatDate, formatShortDate } from '../lib/format'
import { pageParam } from '../lib/forms'

const BUTTON =
	'inline-flex h-10 items-center gap-2 rounded-md border border-neutral-500 bg-white px-3 text-sm font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-9'

export async function loader({ request }: LoaderFunctionArgs) {
	const archived = new URL(request.url).searchParams.has('archived')
	const events = await unwrap(api.GET('/api/events', { params: { query: { archived, page: pageParam(request) } } }))

	return { events, archived }
}

export function Component() {
	const { events, archived } = useLoaderData<typeof loader>()

	return (
		<>
			<div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
				<div>
					<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Events</h1>
					<p className="mt-1 text-base text-neutral-500">
						Create an event, attach waivers and agreements, and share the registration link.
					</p>
				</div>
				<Link
					to="/events/new"
					className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
				>
					<PlusIcon className="size-4 shrink-0" />
					New event
				</Link>
			</div>
			<ArchiveTabs pathname="/events" archived={archived} counts={events.counts} />
			{events.data.length === 0 && archived ? (
				<div className="mt-3 rounded-xl border border-dashed border-neutral-300 p-12 text-center text-base text-neutral-500">
					No archived events.
				</div>
			) : events.data.length === 0 ? (
				<div className="mt-3 rounded-xl border border-dashed border-neutral-300 p-12 text-center">
					<CalendarEventIcon className="mx-auto mb-3 size-8 text-neutral-500" />
					<p className="text-base text-neutral-500">No events yet.</p>
					<Link
						to="/events/new"
						className="mt-4 inline-flex h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
					>
						Create your first event
					</Link>
				</div>
			) : (
				<div className="mt-3 rounded-xl border border-neutral-200 md:overflow-x-auto">
					<table className="w-full text-left text-base">
						<thead className="hidden border-b border-neutral-200 bg-neutral-50 text-xs tracking-wide text-neutral-600 uppercase md:table-header-group">
							<tr>
								<th className="px-6 py-3 font-medium">Event</th>
								<th className="px-6 py-3 font-medium">Documents</th>
								<th className="px-6 py-3 text-right font-medium">Signed</th>
								<th className="px-6 py-3"></th>
							</tr>
						</thead>
						<tbody className="block divide-y divide-neutral-200 md:table-row-group">
							{events.data.map((event) => (
								<tr key={event.id} className="relative block p-4 hover:bg-neutral-50 md:table-row md:p-0">
									<td className="block md:table-cell md:min-w-56 md:px-6 md:py-4">
										<Link to={`/events/${event.id}`} className="font-medium after:absolute after:inset-0">
											{event.name}
										</Link>
										<p className="text-sm text-neutral-500">
											{EVENT_KINDS[event.kind]} &middot; {formatDate(event.startsOn)}
										</p>
									</td>
									<td className="mt-2 block text-sm text-neutral-500 md:mt-0 md:table-cell md:px-6 md:py-4 md:text-base">
										<span className="md:hidden">Documents:</span> {event.template?.name || 'None'}
									</td>
									<td className="block text-sm tabular-nums text-neutral-500 md:table-cell md:px-6 md:py-4 md:text-right md:text-base">
										<span className="md:hidden">Signed:</span> {event.signedCount} / {event.attendeesCount}
									</td>
									<td className="mt-3 block md:mt-0 md:table-cell md:px-6 md:py-4">
										<div className="relative z-10 flex flex-wrap gap-2 md:flex-nowrap w-fit md:ml-auto">
											{event.archivedAt ? (
												<>
													<span className="mr-3 inline-flex items-center text-sm whitespace-nowrap text-neutral-500">
														Archived {formatShortDate(event.archivedAt)}
													</span>
													<Link to={`/events/${event.id}`} className={BUTTON}>
														<EyeIcon className="size-4 shrink-0" />
														View
													</Link>
												</>
											) : (
												<>
													{event.template && (
														<Link to={`/join/${event.slug}`} target="_blank" rel="noopener" className={BUTTON}>
															Registration page
															<ExternalLinkIcon className="size-4 shrink-0" />
														</Link>
													)}
													<Link
														to={`/events/${event.id}`}
														className="inline-flex h-10 items-center rounded-md bg-black px-3 text-sm font-medium whitespace-nowrap text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black md:h-9"
													>
														Manage
													</Link>
												</>
											)}
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
			<Pagination page={events.page} hasNextPage={events.hasNextPage} />
			<section className="mt-10 rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-base text-neutral-700 sm:p-6">
				<h2 className="text-lg font-semibold tracking-tight text-neutral-950">About this demo</h2>
				<p className="mt-2">
					This is a demo app that shows e-signature workflows built with the{' '}
					<a
						href="https://www.docuseal.com"
						target="_blank"
						rel="noopener"
						className="text-neutral-950 underline underline-offset-4"
					>
						DocuSeal
					</a>{' '}
					API and embedding, using event registration and management software as the example. Organizers schedule their
					events and attach their own document, and attendees sign it to enroll.
				</p>
				<p className="mt-3">
					The same workflow is not limited to events. It can be built into software for any industry where customers
					need their own documents signed: finance and lending, insurance, healthcare, real estate, property management,
					HR and recruiting, legal, education, construction, logistics, automotive, travel and hospitality, and fitness
					and wellness.
				</p>
				<p className="mt-4 text-sm text-neutral-500">
					<a
						href="https://www.docuseal.com/docs"
						target="_blank"
						rel="noopener"
						className="text-neutral-950 underline underline-offset-4"
					>
						Read the docs
					</a>{' '}
					to see how the API and the embedded builder and signing form fit into your product.
				</p>
			</section>
		</>
	)
}
