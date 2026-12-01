import {
	type ActionFunctionArgs,
	Link,
	type LoaderFunctionArgs,
	redirect,
	useActionData,
	useLoaderData,
} from 'react-router'
import { api, unwrap } from '../api/client'
import { Description } from '../components/description'
import { Errors } from '../components/errors'
import { PageForm, SubmitButton } from '../components/form'
import { Header } from '../components/header'
import { Input } from '../components/input'
import { Spinner } from '../components/spinner'
import { JoinSteps } from '../components/steps'
import { EVENT_KINDS } from '../lib/constants'
import { formatDate, today } from '../lib/format'
import { formErrors } from '../lib/forms'

export function loader({ params }: LoaderFunctionArgs) {
	return unwrap(api.GET('/api/public/events/{slug}', { params: { path: { slug: params.slug ?? '' } } }))
}

export async function action({ request, params }: ActionFunctionArgs) {
	const formData = await request.formData()
	const values = { name: String(formData.get('name') ?? ''), email: String(formData.get('email') ?? '') }

	try {
		const registration = await unwrap(
			api.POST('/api/public/events/{slug}/registrations', {
				params: { path: { slug: params.slug ?? '' } },
				body: values,
			}),
		)

		return redirect(`/sign/${registration.signingSlug}`)
	} catch (error) {
		return formErrors(error, { values })
	}
}

export function Component() {
	const event = useLoaderData<typeof loader>()
	const { errors, values } = useActionData<typeof action>() ?? { errors: [] }
	const registration = event.registration
	const registered = Boolean(registration)

	return (
		<>
			<title>{event.name}</title>
			<Header brandHref={`/join/${event.slug}`}>
				<JoinSteps current="Register" />
			</Header>
			<main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
				<div className="mx-auto max-w-xl">
					<p className="text-sm font-medium text-neutral-500">
						{EVENT_KINDS[event.kind]} &middot; {formatDate(event.startsOn)} &middot; {event.organizerName}
					</p>
					<h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">{event.name}</h1>
					<div className="mt-4 space-y-4 text-base/7 text-neutral-700">
						<Description text={event.description ?? ''} />
					</div>
					{registration && (
						<div className="mt-8 flex flex-col gap-3 rounded-xl border border-neutral-500 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
							<p className="text-base">
								You registered as <span className="font-medium">{registration.name}</span>.{' '}
								<span className="text-neutral-500">
									{registration.completed ? 'Your documents are signed.' : 'Your documents are not signed yet.'}
								</span>
							</p>
							<Link
								to={`/sign/${registration.signingSlug}`}
								className="inline-flex h-11 shrink-0 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
							>
								{registration.completed ? 'View confirmation' : 'Continue to signing'}
							</Link>
						</div>
					)}
					{event.documentName && event.registrationOpen ? (
						<PageForm className="mt-8 space-y-4 rounded-xl border border-neutral-200 p-4 sm:p-6">
							<div>
								<h2 className="text-lg font-semibold tracking-tight">
									{registered ? 'Register someone else' : 'Register'}
								</h2>
								<p className="text-base text-neutral-500">
									{registered ? 'Each person registers with their own email and signs' : 'You sign'}{' '}
									{event.documentName} in the next step.
								</p>
							</div>
							<Errors messages={errors} />
							<div>
								<label className="mb-1.5 block text-sm font-medium" htmlFor="name">
									Full name
								</label>
								<Input required autoComplete="name" type="text" name="name" id="name" defaultValue={values?.name} />
							</div>
							<div>
								<label className="mb-1.5 block text-sm font-medium" htmlFor="email">
									Email
								</label>
								<Input
									required
									autoComplete="email"
									type="email"
									name="email"
									id="email"
									defaultValue={values?.email}
								/>
							</div>
							<SubmitButton className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
								<Spinner />
								{registered ? 'Register and sign' : 'Continue to signing'}
							</SubmitButton>
						</PageForm>
					) : (
						<p className="mt-8 rounded-lg border border-dashed border-neutral-300 p-5 text-center text-base text-neutral-500">
							{event.startsOn < today()
								? 'Registration is closed for this event.'
								: 'Registration is not open yet. Please check back later.'}
						</p>
					)}
				</div>
			</main>
		</>
	)
}
