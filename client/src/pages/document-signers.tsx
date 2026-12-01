import { type ActionFunctionArgs, Link, useActionData, useLoaderData } from 'react-router'
import { api, unwrap } from '../api/client'
import { InviteForm } from '../components/invite-form'
import { loadDraft } from '../lib/documents'
import { idParam, submitInvitation } from '../lib/forms'
import { defaultInvitation } from '../lib/invitation'
import { useRootData } from '../lib/root-data'

export const loader = loadDraft

export async function action({ request, params }: ActionFunctionArgs) {
	const id = idParam(params.id)

	return submitInvitation(await request.formData(), (body) =>
		unwrap(api.POST('/api/documents/{id}/send', { params: { path: { id } }, body })),
	)
}

export function Component() {
	const { id, template } = useLoaderData<typeof loader>()
	const state = useActionData<typeof action>()
	const { account } = useRootData()
	const roles = template.roles

	return (
		<div className="mx-auto max-w-xl">
			<title>{template.name}</title>
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Invite signers</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">
				Invite {roles.length === 1 ? 'the signer' : `the ${roles.length} signers`} of{' '}
				<span className="text-neutral-950">{template.name}</span>. DocuSeal can email the signing link to signers with
				an email; you can also copy each link and share it yourself.
			</p>
			<InviteForm state={state} roles={roles} message={defaultInvitation(template.name, account?.name ?? '')} />
			<p className="mt-4 text-center text-base">
				<Link
					to={`/documents/${id}/edit`}
					className="inline-flex h-11 items-center text-neutral-500 underline-offset-4 hover:underline"
				>
					Back to fields
				</Link>
			</p>
		</div>
	)
}
