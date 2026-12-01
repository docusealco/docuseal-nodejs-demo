import { type ActionFunctionArgs, Link, type LoaderFunctionArgs, redirect, useActionData } from 'react-router'
import { api, unwrap } from '../api/client'
import { Errors } from '../components/errors'
import { InlineForm, PageForm, SubmitButton } from '../components/form'
import { ArrowRightIcon } from '../components/icons'
import { Input } from '../components/input'
import { Spinner } from '../components/spinner'
import { DEMO_PASSWORD } from '../lib/constants'
import { formErrors } from '../lib/forms'
import { useRootData } from '../lib/root-data'
import { getSession, resetSession } from '../lib/session'

export function loader(args: LoaderFunctionArgs) {
	if (!getSession(args).config.hasAccounts) throw redirect('/signup')

	return null
}

export async function action({ request }: ActionFunctionArgs) {
	const formData = await request.formData()
	const email = String(formData.get('email') ?? '')

	try {
		await unwrap(api.POST('/api/session', { body: { email, password: String(formData.get('password') ?? '') } }))
	} catch (error) {
		return formErrors(error, { values: { email } })
	}

	resetSession()

	return redirect('/events')
}

export function Component() {
	const { demoAccounts, demoEventSlug } = useRootData().config
	const { errors, values } = useActionData<typeof action>() ?? { errors: [] }

	return (
		<>
			<div
				className={`mx-auto ${demoAccounts.length > 0 ? 'grid max-w-4xl gap-12 md:grid-cols-2 md:gap-16' : 'max-w-sm'}`}
			>
				<section className="min-w-0">
					<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Sign in</h1>
					<p className="mt-1 text-base text-neutral-500">Manage your events and the documents attendees sign.</p>
					<PageForm className="mt-8 space-y-4">
						<Errors messages={errors} />
						<div>
							<label className="mb-1.5 block text-sm font-medium" htmlFor="email">
								Email
							</label>
							<Input
								required
								autoFocus
								autoComplete="email"
								type="email"
								name="email"
								id="email"
								defaultValue={values?.email}
							/>
						</div>
						<div>
							<label className="mb-1.5 block text-sm font-medium" htmlFor="password">
								Password
							</label>
							<Input required autoComplete="current-password" type="password" name="password" id="password" />
						</div>
						<SubmitButton className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
							<Spinner />
							Sign in
						</SubmitButton>
					</PageForm>
					<p className="mt-6 text-base text-neutral-500">
						New here?{' '}
						<Link to="/signup" className="text-neutral-950 underline underline-offset-4">
							Create an account
						</Link>
					</p>
				</section>
				{demoAccounts.length > 0 && (
					<section className="min-w-0">
						<h2 className="text-lg font-semibold tracking-tight">Demo accounts</h2>
						<p className="mt-1 text-base text-neutral-500">
							Each account has its own events and documents. Click one to sign in.
						</p>
						<div className="mt-4 space-y-2">
							{demoAccounts.map(({ name, email }) => (
								<InlineForm key={email} action="/login/demo" fields={{ email }}>
									<SubmitButton className="group flex w-full cursor-pointer items-center gap-3 rounded-xl border border-neutral-500 p-4 text-left hover:border-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
										<span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-black text-base font-medium text-white">
											{name.charAt(0)}
										</span>
										<span className="min-w-0 flex-1">
											<span className="block text-base font-medium">{name}</span>
											<span className="block truncate font-mono text-sm text-neutral-500">
												{email} / {DEMO_PASSWORD}
											</span>
										</span>
										<Spinner />
										<ArrowRightIcon className="size-5 shrink-0 text-neutral-500 group-disabled:hidden" />
									</SubmitButton>
								</InlineForm>
							))}
						</div>
						{demoEventSlug && (
							<p className="mt-4 text-base text-neutral-500">
								Or{' '}
								<Link to={`/join/${demoEventSlug}`} className="text-neutral-950 underline underline-offset-4">
									try signing a document
								</Link>{' '}
								as an attendee.
							</p>
						)}
					</section>
				)}
			</div>
			<p className="mx-auto mt-12 max-w-4xl border-t border-neutral-200 pt-6 text-sm text-neutral-500">
				Event Registrations is a demo of embedding{' '}
				<a
					href="https://www.docuseal.com"
					target="_blank"
					rel="noopener"
					className="text-neutral-950 underline underline-offset-4"
				>
					DocuSeal
				</a>{' '}
				document signing into a product with its own customers: organizers prepare documents in the embedded form
				builder, attendees sign in the embedded signing form.{' '}
				<a
					href="https://www.docuseal.com/docs"
					target="_blank"
					rel="noopener"
					className="text-neutral-950 underline underline-offset-4"
				>
					Read the docs
				</a>
			</p>
		</>
	)
}
