import { Link, type LoaderFunctionArgs, redirect, useLoaderData } from 'react-router'
import { files } from '../api/client'
import formCss from '../assets/form.css?raw'
import { DownloadButton } from '../components/download-button'
import { ArrowLeftIcon } from '../components/icons'
import { SigningForm } from '../components/signing-form'
import { loadDocument } from '../lib/documents'
import { formatDate, formatList } from '../lib/format'
import { useRootData } from '../lib/root-data'

export async function loader(args: LoaderFunctionArgs) {
	const document = await loadDocument(args)
	const signer = document.signers[0]

	if (!signer || !document.previewToken) throw redirect(`/documents/${document.id}/edit`)

	return { document, signer, previewToken: document.previewToken }
}

export function Component() {
	const { document, signer, previewToken } = useLoaderData<typeof loader>()
	const { docuseal } = useRootData().config
	const event = document.event

	return (
		<>
			<title>{document.template.name}</title>
			<div className="border-b border-neutral-200">
				<div className="mx-auto flex w-full max-w-[1648px] flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
					<div className="min-w-0">
						<Link
							to={event ? `/events/${event.id}` : '/documents'}
							className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-950"
						>
							<ArrowLeftIcon className="size-4 shrink-0" />
							{event ? event.name : 'Documents'}
						</Link>
						<p className="truncate text-base">
							<span className="font-medium">{formatList(document.signers.map(({ name }) => name))}</span>{' '}
							<span className="text-neutral-500">
								&middot; {document.template.name} &middot;{' '}
								{document.completedAt
									? `Signed ${formatDate(document.completedAt)}`
									: document.status === 'expired'
										? 'Expired'
										: 'Not signed yet'}
								{document.archivedAt && ' · Archived'}
							</span>
						</p>
					</div>
					{document.completedAt && (
						<div className="flex shrink-0 gap-2">
							<DownloadButton
								file={() => files.auditLog(document.id)}
								label="Audit log"
								className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md border border-neutral-500 bg-white px-5 text-base font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
							/>
							<DownloadButton
								file={() => files.document(document.id)}
								className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
							/>
						</div>
					)}
				</div>
			</div>
			<div className="relative flex min-h-0 flex-1 flex-col">
				<SigningForm
					src={`${docuseal.formUrl}/${signer.signingSlug}`}
					host={docuseal.embedHost}
					customCss={formCss}
					logo={`${window.location.origin}/icon.svg`}
					className="block min-h-0 flex-1 overflow-y-auto"
					token={previewToken}
					preview
				/>
			</div>
		</>
	)
}
