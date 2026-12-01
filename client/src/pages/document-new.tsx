import {
	type ActionFunctionArgs,
	Link,
	type LoaderFunctionArgs,
	redirect,
	useActionData,
	useLoaderData,
} from 'react-router'
import { api, unwrap, upload } from '../api/client'
import { ArrowRightIcon } from '../components/icons'
import { InviteForm } from '../components/invite-form'
import { Pagination } from '../components/pagination'
import { UploadForm } from '../components/upload-form'
import { formatShortDate } from '../lib/format'
import { formErrors, idParam, pageParam, submitInvitation } from '../lib/forms'
import { defaultInvitation } from '../lib/invitation'
import { useRootData } from '../lib/root-data'

function templateIdParam(request: Request) {
	return new URL(request.url).searchParams.get('templateId')
}

export async function loader({ request }: LoaderFunctionArgs) {
	const templateId = templateIdParam(request)

	if (templateId !== null) {
		const path = { id: idParam(templateId) }

		return { template: await unwrap(api.GET('/api/templates/{id}', { params: { path } })), templates: null }
	}

	const query = { page: pageParam(request) }

	return { template: null, templates: await unwrap(api.GET('/api/templates', { params: { query } })) }
}

export async function action({ request }: ActionFunctionArgs) {
	const formData = await request.formData()

	if (formData.get('intent') === 'send') {
		const templateId = idParam(templateIdParam(request) ?? undefined)

		return submitInvitation(formData, (invitation) =>
			unwrap(api.POST('/api/documents', { body: { ...invitation, templateId } })),
		)
	}

	try {
		const document = await unwrap(api.POST('/api/documents/upload', upload(formData)))

		return redirect(`/documents/${document.id}/edit`)
	} catch (error) {
		return formErrors(error, { intent: 'upload' as const })
	}
}

export function Component() {
	const { template, templates } = useLoaderData<typeof loader>()
	const state = useActionData<typeof action>()
	const { account } = useRootData()

	if (template) {
		const roles = template.roles

		return (
			<div className="mx-auto max-w-xl">
				<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">New document</h1>
				<p className="mt-1 mb-8 text-base text-neutral-500">
					Invite {roles.length === 1 ? 'the signer' : `the ${roles.length} signers`} of{' '}
					<span className="text-neutral-950">{template.name}</span>. DocuSeal can email the signing link to signers with
					an email; you can also copy each link and share it yourself.
				</p>
				<InviteForm
					state={state?.intent === 'send' ? state : undefined}
					roles={roles}
					message={defaultInvitation(template.name, account?.name ?? '')}
				/>
				<p className="mt-4 text-center text-base">
					<Link
						to="/documents/new"
						className="inline-flex h-11 items-center text-neutral-500 underline-offset-4 hover:underline"
					>
						Choose another template
					</Link>
				</p>
			</div>
		)
	}

	return (
		<div className="mx-auto max-w-xl">
			<h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">New document</h1>
			<p className="mt-1 mb-8 text-base text-neutral-500">
				Send a document for signing without an event. Choose one of your templates or upload a PDF; next you invite its
				signers.
			</p>
			{templates.data.length > 0 && (
				<>
					<div className="space-y-2">
						{templates.data.map((item) => (
							<Link
								key={item.id}
								to={`/documents/new?templateId=${item.id}`}
								className="flex h-11 w-full items-center gap-3 rounded-md border border-neutral-500 px-3.5 text-left text-base hover:border-black hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
							>
								<span className="flex-1 truncate">{item.name}</span>
								<span className="text-sm text-neutral-500">{formatShortDate(item.createdAt)}</span>
								<ArrowRightIcon className="size-4 shrink-0 text-neutral-500" />
							</Link>
						))}
					</div>
					<Pagination page={templates.page} hasNextPage={templates.hasNextPage} />
					<div className="my-6 flex items-center gap-4 text-sm text-neutral-500">
						<span className="h-px flex-1 bg-neutral-200"></span>OR
						<span className="h-px flex-1 bg-neutral-200"></span>
					</div>
				</>
			)}
			<UploadForm
				errors={state?.intent === 'upload' ? state.errors : []}
				description="Upload one or more PDFs. Next you place the fields for each signer."
			/>
			<p className="mt-4 text-center text-base">
				<Link
					to="/documents"
					className="inline-flex h-11 items-center text-neutral-500 underline-offset-4 hover:underline"
				>
					Cancel
				</Link>
			</p>
		</div>
	)
}
