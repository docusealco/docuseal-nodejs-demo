import { Link } from 'react-router'
import { EVENT_KINDS } from '../lib/constants'
import type { EventFormState, EventFormValues } from '../lib/forms'
import { Errors } from './errors'
import { PageForm, SubmitButton } from './form'
import { Input } from './input'
import { Spinner } from './spinner'

type Props = {
	state?: EventFormState
	event: EventFormValues
	minDate: string
	cancelHref: string
	submitLabel: string
}

export function EventForm({ state, event, minDate, cancelHref, submitLabel }: Props) {
	const { errors, values = event } = state ?? { errors: [] }

	return (
		<PageForm className="space-y-6">
			<Errors messages={errors} />
			<div>
				<label className="mb-1.5 block text-sm font-medium" htmlFor="name">
					Name
				</label>
				<Input required autoFocus autoComplete="off" type="text" name="name" id="name" defaultValue={values.name} />
			</div>
			<div>
				<span className="mb-1.5 block text-sm font-medium">Event type</span>
				<div className="grid grid-cols-3 gap-2">
					{Object.entries(EVENT_KINDS).map(([kind, label]) => (
						<label
							key={kind}
							className="flex h-11 cursor-pointer items-center justify-center rounded-md border border-neutral-500 px-3 text-base font-medium hover:bg-neutral-50 has-checked:border-black has-checked:bg-black has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-black"
						>
							<input className="sr-only" type="radio" name="kind" value={kind} defaultChecked={values.kind === kind} />
							{label}
						</label>
					))}
				</div>
			</div>
			<div>
				<label className="mb-1.5 block text-sm font-medium" htmlFor="startsOn">
					Date
				</label>
				<Input required min={minDate} type="date" name="startsOn" id="startsOn" defaultValue={values.startsOn} />
			</div>
			<div>
				<label className="mb-1.5 block text-sm font-medium" htmlFor="description">
					Description
				</label>
				<textarea
					rows={4}
					className="block w-full rounded-md border border-neutral-500 px-3.5 py-2.5 text-base placeholder:text-neutral-500 focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
					name="description"
					id="description"
					defaultValue={values.description}
				/>
			</div>
			<div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
				<Link
					to={cancelHref}
					className="inline-flex h-11 items-center justify-center rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
				>
					Cancel
				</Link>
				<SubmitButton className="group inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
					<Spinner />
					{submitLabel}
				</SubmitButton>
			</div>
		</PageForm>
	)
}
