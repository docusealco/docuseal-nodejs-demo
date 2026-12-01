import { Link, type LoaderFunctionArgs, useLoaderData } from 'react-router'
import { api, unwrap } from '../api/client'
import formCss from '../assets/form.css?raw'
import { SigningForm } from '../components/signing-form'
import { idParam } from '../lib/forms'
import { useRootData } from '../lib/root-data'

export function loader({ request, params }: LoaderFunctionArgs) {
	const role = new URL(request.url).searchParams.get('role') ?? undefined

	return unwrap(
		api.GET('/api/templates/{id}/preview', { params: { path: { id: idParam(params.id) }, query: { role } } }),
	)
}

export function Component() {
	const { template, role, token } = useLoaderData<typeof loader>()
	const { docuseal } = useRootData().config

	return (
		<>
			<title>{template.name}</title>
			<div className="border-b border-neutral-200">
				<div className="mx-auto flex w-full max-w-[1648px] items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
					<div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
						<p className="truncate text-base text-neutral-500">
							Signing preview of <span className="text-neutral-950">{template.name}</span>
						</p>
						{template.roles.length > 1 && (
							<nav className="flex items-center gap-1 text-sm font-medium">
								{template.roles.map((item) => (
									<Link
										key={item}
										to={{ search: new URLSearchParams({ role: item }).toString() }}
										aria-current={item === role ? 'page' : undefined}
										className={`inline-flex h-9 items-center rounded-md px-3 whitespace-nowrap ${item === role ? 'bg-neutral-100 text-neutral-950' : 'text-neutral-500 hover:text-neutral-950'}`}
									>
										{item}
									</Link>
								))}
							</nav>
						)}
					</div>
					<Link
						to={`/templates/${template.id}`}
						className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-neutral-500 bg-white px-5 text-base font-medium whitespace-nowrap hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black shrink-0"
					>
						Exit preview
					</Link>
				</div>
			</div>
			<div className="relative flex min-h-0 flex-1 flex-col">
				<SigningForm
					key={role}
					src={`${docuseal.templateFormUrl}/${template.slug}`}
					host={docuseal.embedHost}
					customCss={formCss}
					logo={`${window.location.origin}/icon.svg`}
					className="block min-h-0 flex-1 overflow-y-auto"
					token={token}
					dryRun
					role={role}
				/>
			</div>
		</>
	)
}
