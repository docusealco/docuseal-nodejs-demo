import { Link, type LoaderFunctionArgs, redirect, useLoaderData } from 'react-router'
import { api, unwrap } from '../api/client'
import builderCss from '../assets/builder.css?raw'
import { Builder, BuilderFields, FieldsRequired } from '../components/builder'
import { getActiveEvent } from '../lib/events'
import { formatList } from '../lib/format'
import { useRootData } from '../lib/root-data'

const BUTTON =
	'inline-flex h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black'

export async function loader({ request, params }: LoaderFunctionArgs) {
	const setup = new URL(request.url).searchParams.has('setup')
	const event = await getActiveEvent(params.id)

	if (!event.template) throw redirect(`/events/${event.id}/documents${setup ? '?setup=true' : ''}`)

	const eventTemplate = await unwrap(api.GET('/api/events/{id}/template', { params: { path: { id: event.id } } }))

	return { event, setup, ...eventTemplate }
}

export function Component() {
	const { event, setup, template, builderToken, otherEvents } = useLoaderData<typeof loader>()
	const { docuseal } = useRootData().config

	return (
		<BuilderFields key={template.id}>
			<div className="mb-0.5 border-b border-neutral-200">
				<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
					<p className="hidden max-w-4xl text-base text-neutral-500 sm:block">
						Mark where attendees fill in and sign <span className="text-neutral-950">{template.name}</span>. Add at
						least one field; changes are saved automatically.
						{otherEvents.length > 0 && (
							<>
								{' '}
								<span className="text-neutral-950">
									This document is also used by {formatList(otherEvents.map(({ name }) => name))}, so changes apply
									there too.
								</span>
							</>
						)}
					</p>
					{setup ? (
						<div className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
							<Link
								to={`/events/${event.id}/documents?setup=true`}
								className="inline-flex h-11 items-center justify-center rounded-md border border-neutral-500 bg-white px-5 text-base font-medium hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
							>
								Back
							</Link>
							<FieldsRequired className="grid inert:opacity-40">
								<Link to={`/events/${event.id}/share`} className={BUTTON}>
									Continue
								</Link>
							</FieldsRequired>
						</div>
					) : (
						<FieldsRequired className="grid inert:opacity-40">
							<Link to={`/events/${event.id}`} className={`${BUTTON} shrink-0`}>
								Done
							</Link>
						</FieldsRequired>
					)}
				</div>
			</div>
			<Builder
				token={builderToken}
				host={docuseal.embedHost}
				customCss={builderCss}
				templateId={template.id}
				roles={['Attendee']}
				fieldTypes={[
					'text',
					'signature',
					'initials',
					'date',
					'number',
					'image',
					'checkbox',
					'multiple',
					'file',
					'radio',
					'select',
					'phone',
				]}
			/>
		</BuilderFields>
	)
}
