import { Link, useLoaderData } from 'react-router'
import builderCss from '../assets/builder.css?raw'
import { Builder, BuilderFields, FieldsRequired } from '../components/builder'
import { loadDraft } from '../lib/documents'
import { useRootData } from '../lib/root-data'

export const loader = loadDraft

export function Component() {
	const { id, template, builderToken } = useLoaderData<typeof loader>()
	const { docuseal } = useRootData().config

	return (
		<BuilderFields key={template.id}>
			<title>{template.name}</title>
			<div className="mb-0.5 border-b border-neutral-200">
				<div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-4 py-2 sm:flex-row sm:items-center sm:justify-between">
					<p className="hidden max-w-4xl text-base text-neutral-500 sm:block">
						Place the fields signers fill in and sign on <span className="text-neutral-950">{template.name}</span>. Add
						at least one field; changes are saved automatically. To add a second signing party, click the + icon next to
						the first party.
					</p>
					<FieldsRequired className="grid shrink-0 inert:opacity-40">
						<Link
							to={`/documents/${id}/signers`}
							className="inline-flex h-11 items-center justify-center rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
						>
							Next
						</Link>
					</FieldsRequired>
				</div>
			</div>
			<Builder token={builderToken} host={docuseal.embedHost} customCss={builderCss} templateId={template.id} />
		</BuilderFields>
	)
}
