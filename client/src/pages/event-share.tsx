import { Link, type LoaderFunctionArgs, redirect, useLoaderData } from 'react-router'
import { ShareLink } from '../components/share-link'
import { getActiveEvent } from '../lib/events'

export async function loader({ params }: LoaderFunctionArgs) {
	const event = await getActiveEvent(params.id)

	if (!event.template) throw redirect(`/events/${event.id}/documents?setup=true`)

	return { event, template: event.template }
}

export function Component() {
	const { event, template } = useLoaderData<typeof loader>()
	const open = event.registrationOpen

	return (
		<div className="mx-auto max-w-xl text-center">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
				{event.name} {open ? 'is ready' : 'is closed'}
			</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">
				{open ? (
					<>
						Share the registration link. Attendees register and sign{' '}
						<span className="text-neutral-950">{template.name}</span> as the final step.
					</>
				) : (
					'The event date has passed, so the registration link no longer accepts attendees. Change the date to reopen it.'
				)}
			</p>
			<ShareLink slug={event.slug} />
			<Link
				to={`/events/${event.id}`}
				className="mt-8 inline-flex h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
			>
				Go to event
			</Link>
		</div>
	)
}
