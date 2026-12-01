import {
	type ActionFunctionArgs,
	Link,
	type LoaderFunctionArgs,
	redirect,
	useActionData,
	useLoaderData,
} from 'react-router'
import { api, unwrap, upload } from '../api/client'
import { Errors } from '../components/errors'
import { PageForm, SubmitButton } from '../components/form'
import { Pagination } from '../components/pagination'
import { Spinner } from '../components/spinner'
import { UploadForm } from '../components/upload-form'
import { getActiveEvent } from '../lib/events'
import { formatShortDate } from '../lib/format'
import { formErrors, idParam, pageParam } from '../lib/forms'

export async function loader({ request, params }: LoaderFunctionArgs) {
	const [event, templates] = await Promise.all([
		getActiveEvent(params.id),
		unwrap(api.GET('/api/templates', { params: { query: { page: pageParam(request) } } })),
	])

	return { event, templates, setup: new URL(request.url).searchParams.has('setup') }
}

export async function action({ request, params }: ActionFunctionArgs) {
	const id = idParam(params.id)
	const setup = new URL(request.url).searchParams.has('setup')
	const formData = await request.formData()
	const intent = String(formData.get('intent'))

	try {
		if (intent === 'upload') {
			await unwrap(api.POST('/api/events/{id}/template', { params: { path: { id } }, ...upload(formData) }))

			return redirect(`/events/${id}/fields${setup ? '?setup=true' : ''}`)
		}

		await unwrap(
			api.PUT('/api/events/{id}/template', {
				params: { path: { id } },
				body: { templateId: idParam(formData.get('templateId')) },
			}),
		)

		return redirect(setup ? `/events/${id}/share` : `/events/${id}`)
	} catch (error) {
		return formErrors(error, { intent })
	}
}

export function Component() {
	const { event, templates, setup } = useLoaderData<typeof loader>()
	const state = useActionData<typeof action>()
	const errors = (intent: string) => (state?.intent === intent ? state.errors : [])

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Waivers and agreements</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">
				Attendees of <span className="text-neutral-950">{event.name}</span> sign these when they register.
			</p>
			{event.template && event.attendeesCount > 0 && (
				<p className="mb-8 rounded-md border border-neutral-500 px-4 py-3 text-sm">
					{event.attendeesCount} {event.attendeesCount === 1 ? 'attendee' : 'attendees'} already registered with{' '}
					<span className="font-medium">{event.template.name}</span> and keep that document. A new document applies to
					people who register from now on.
				</p>
			)}
			<UploadForm
				errors={errors('upload')}
				description="Upload one or more PDFs. Next you mark where attendees fill in and sign."
				withName
			/>
			{templates.data.length > 0 && (
				<>
					<div className="my-6 flex items-center gap-4 text-sm text-neutral-500">
						<span className="h-px flex-1 bg-neutral-200"></span>OR<span className="h-px flex-1 bg-neutral-200"></span>
					</div>
					<PageForm intent="attach" className="space-y-4 rounded-xl border border-neutral-200 p-4 sm:p-6">
						<div>
							<h2 className="text-lg font-semibold tracking-tight">Use one of your templates</h2>
							<p className="text-base text-neutral-500">
								Documents you uploaded before, with fields already in place. Events that use the same document share its
								fields.
							</p>
						</div>
						<Errors messages={errors('attach')} />
						<div className="space-y-2">
							{templates.data.map((template) => (
								<label
									key={template.id}
									className="flex h-11 cursor-pointer items-center gap-3 rounded-md border border-neutral-500 px-3.5 text-base hover:bg-neutral-50 has-checked:border-black has-checked:ring-1 has-checked:ring-black"
								>
									<input
										required
										className="accent-black"
										type="radio"
										name="templateId"
										value={template.id}
										defaultChecked={template.id === event.template?.id}
									/>
									<span className="flex-1">{template.name}</span>
									<span className="text-sm text-neutral-500">{formatShortDate(template.createdAt)}</span>
								</label>
							))}
						</div>
						<Pagination page={templates.page} hasNextPage={templates.hasNextPage} />
						<div className="flex justify-end">
							<SubmitButton className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60 sm:w-auto">
								<Spinner />
								Use template
							</SubmitButton>
						</div>
					</PageForm>
				</>
			)}
			<p className="mt-4 text-center text-base">
				<Link
					to={`/events/${event.id}`}
					className="inline-flex h-11 items-center text-neutral-500 underline-offset-4 hover:underline"
				>
					{setup ? 'Skip for now' : 'Cancel'}
				</Link>
			</p>
		</div>
	)
}
