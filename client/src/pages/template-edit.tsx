import { useLoaderData } from 'react-router'
import builderCss from '../assets/builder.css?raw'
import { Builder } from '../components/builder'
import { useRootData } from '../lib/root-data'
import { loadTemplate } from '../lib/templates'

export const loader = loadTemplate

export function Component() {
	const template = useLoaderData<typeof loader>()
	const { docuseal } = useRootData().config

	return (
		<>
			<title>{template.name}</title>
			<Builder
				key={template.id}
				token={template.builderToken}
				host={docuseal.embedHost}
				customCss={builderCss}
				templateId={template.id}
				title
				revisions
				autosave={false}
				redirectUrl="/templates"
				customButton={{ title: 'Preview', url: `/templates/${template.id}/preview` }}
			/>
		</>
	)
}
