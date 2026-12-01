import { type ActionFunctionArgs, redirect, useActionData } from 'react-router'
import { api, unwrap } from '../api/client'
import { EventForm } from '../components/event-form'
import { monthFromToday, today } from '../lib/format'
import { submitEvent } from '../lib/forms'

export function action({ request }: ActionFunctionArgs) {
	return submitEvent(request, async (body) => {
		const event = await unwrap(api.POST('/api/events', { body }))

		return redirect(`/events/${event.id}/documents?setup=true`)
	})
}

export function Component() {
	const state = useActionData<typeof action>()

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">New event</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">Describe the event. Waivers and agreements come next.</p>
			<EventForm
				state={state}
				event={{ name: '', kind: 'conference', startsOn: monthFromToday(), description: '' }}
				minDate={today()}
				cancelHref="/events"
				submitLabel="Continue"
			/>
		</div>
	)
}
