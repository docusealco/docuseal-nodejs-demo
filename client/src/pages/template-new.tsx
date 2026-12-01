import { type ActionFunctionArgs, Link, redirect, useActionData } from 'react-router'
import { api, unwrap, upload } from '../api/client'
import { UploadForm } from '../components/upload-form'
import { formErrors } from '../lib/forms'

export async function action({ request }: ActionFunctionArgs) {
	try {
		const template = await unwrap(api.POST('/api/templates', upload(await request.formData())))

		return redirect(`/templates/${template.id}/edit`)
	} catch (error) {
		return formErrors(error)
	}
}

export function Component() {
	const state = useActionData<typeof action>()

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">New template</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">
				Upload a waiver or agreement once and attach it to any of your events.
			</p>
			<UploadForm
				errors={state?.errors}
				description="Upload one or more PDFs. Next you mark where signers fill in and sign."
				withName
			/>
			<p className="mt-4 text-center text-base">
				<Link
					to="/templates"
					className="inline-flex h-11 items-center text-neutral-500 underline-offset-4 hover:underline"
				>
					Cancel
				</Link>
			</p>
		</div>
	)
}
