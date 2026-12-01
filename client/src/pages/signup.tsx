import { type ActionFunctionArgs, Link, redirect, useActionData } from 'react-router'
import { api, unwrap } from '../api/client'
import { Errors } from '../components/errors'
import { PageForm, SubmitButton } from '../components/form'
import { Input } from '../components/input'
import { Spinner } from '../components/spinner'
import { setFlash } from '../lib/flash'
import { formErrors } from '../lib/forms'
import { useRootData } from '../lib/root-data'
import { resetSession } from '../lib/session'

export async function action({ request }: ActionFunctionArgs) {
	const formData = await request.formData()
	const values = { name: String(formData.get('name') ?? ''), email: String(formData.get('email') ?? '') }

	try {
		const { account } = await unwrap(
			api.POST('/api/accounts', { body: { ...values, password: String(formData.get('password') ?? '') } }),
		)

		resetSession()
		setFlash(`Welcome, ${account.name}! Your account is ready.`)
	} catch (error) {
		return formErrors(error, { values })
	}

	return redirect('/events')
}

export function Component() {
	const { hasAccounts } = useRootData().config
	const { errors, values } = useActionData<typeof action>() ?? { errors: [] }

	return (
		<div className="mx-auto max-w-sm">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Create an account</h1>
			<p className="mt-1 text-base text-neutral-500">Start with an empty workspace for your own events.</p>
			<PageForm className="mt-8 space-y-4">
				<Errors messages={errors} />
				<div>
					<label className="mb-1.5 block text-sm font-medium" htmlFor="name">
						Organization name
					</label>
					<Input
						required
						autoFocus
						autoComplete="organization"
						type="text"
						name="name"
						id="name"
						defaultValue={values?.name}
					/>
				</div>
				<div>
					<label className="mb-1.5 block text-sm font-medium" htmlFor="email">
						Email
					</label>
					<Input required autoComplete="email" type="email" name="email" id="email" defaultValue={values?.email} />
				</div>
				<div>
					<label className="mb-1.5 block text-sm font-medium" htmlFor="password">
						Password
					</label>
					<Input required minLength={6} autoComplete="new-password" type="password" name="password" id="password" />
				</div>
				<SubmitButton className="group inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
					<Spinner />
					Create account
				</SubmitButton>
			</PageForm>
			{hasAccounts && (
				<p className="mt-6 text-base text-neutral-500">
					Already have one?{' '}
					<Link to="/login" className="text-neutral-950 underline underline-offset-4">
						Sign in
					</Link>
				</p>
			)}
		</div>
	)
}
