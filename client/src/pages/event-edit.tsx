import { type ActionFunctionArgs, type LoaderFunctionArgs, redirect, useActionData, useLoaderData } from 'react-router'
import { api, unwrap } from '../api/client'
import { EventForm } from '../components/event-form'
import { getActiveEvent } from '../lib/events'
import { setFlash } from '../lib/flash'
import { today } from '../lib/format'
import { idParam, submitEvent } from '../lib/forms'

export function loader({ params }: LoaderFunctionArgs) {
	return getActiveEvent(params.id)
}

export function action({ request, params }: ActionFunctionArgs) {
	const id = idParam(params.id)

	return submitEvent(request, async (body) => {
		await unwrap(api.PATCH('/api/events/{id}', { params: { path: { id } }, body }))

		setFlash('The event has been updated.')

		return redirect(`/events/${id}`)
	})
}

export function Component() {
	const event = useLoaderData<typeof loader>()
	const state = useActionData<typeof action>()

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="mb-8 text-2xl font-semibold tracking-tight sm:text-3xl">Edit event</h1>
			<EventForm
				state={state}
				event={{
					name: event.name,
					kind: event.kind,
					startsOn: event.startsOn,
					description: event.description ?? '',
				}}
				minDate={event.startsOn < today() ? event.startsOn : today()}
				cancelHref={`/events/${event.id}`}
				submitLabel="Save"
			/>
		</div>
	)
}
