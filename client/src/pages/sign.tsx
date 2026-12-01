import { type LoaderFunctionArgs, redirect, useLoaderData } from 'react-router'
import formCss from '../assets/form.css?raw'
import { Header } from '../components/header'
import { SigningForm } from '../components/signing-form'
import { JoinSteps } from '../components/steps'
import { useRootData } from '../lib/root-data'
import { loadSubmitter } from '../lib/submitters'

export async function loader(args: LoaderFunctionArgs) {
	const submitter = await loadSubmitter(args)

	if (submitter.completedAt) throw redirect(`/sign/${submitter.slug}/done`)

	return submitter
}

export function Component() {
	const submitter = useLoaderData<typeof loader>()
	const { docuseal } = useRootData().config
	const event = submitter.event
	const title = event?.name ?? submitter.documentName
	const origin = window.location.origin

	return (
		<div className="flex h-dvh flex-col overflow-hidden">
			<title>{title}</title>
			<Header width="wide" brandHref={event ? `/join/${event.slug}` : `/sign/${submitter.slug}`}>
				{event && <JoinSteps current="Sign" />}
			</Header>
			<main className="flex min-h-0 flex-1 flex-col">
				<p className="border-b border-neutral-200 px-4 py-2 text-center text-sm text-neutral-500">
					<span className="font-medium text-neutral-950">{title}</span> &middot; Signing as {submitter.name}
				</p>
				<div className="relative flex min-h-0 flex-1 flex-col">
					<SigningForm
						src={`${docuseal.formUrl}/${submitter.slug}`}
						host={docuseal.embedHost}
						customCss={formCss}
						logo={`${origin}/icon.svg`}
						className="block min-h-0 flex-1 overflow-y-auto"
						email={submitter.email ?? undefined}
						completedRedirectUrl={`${origin}/sign/${submitter.slug}/done`}
					/>
				</div>
			</main>
		</div>
	)
}
