import { type MouseEvent, type ReactNode, createContext, useContext, useRef, useState } from 'react'
import { useNavigate, useRevalidator } from 'react-router'
import { DocusealBuilder, type DocusealBuilderLoadData } from '@docuseal/react'
import { ApiError, api, unwrap } from '../api/client'
import { EmbedLoading } from './embed-loading'

const FIELD_TYPES = [
	'text',
	'signature',
	'initials',
	'date',
	'number',
	'image',
	'checkbox',
	'multiple',
	'file',
	'radio',
	'select',
	'cells',
]

const FieldsContext = createContext<{ hasFields: boolean; setHasFields: (hasFields: boolean) => void }>({
	hasFields: false,
	setHasFields: () => {},
})

type Props = {
	token: string
	host: string
	customCss: string
	templateId: number
	roles?: string[]
	preview?: boolean
	title?: boolean
	revisions?: boolean
	autosave?: boolean
	redirectUrl?: string
	customButton?: { title: string; url: string }
	fieldTypes?: string[]
}

export function BuilderFields({ children }: { children: ReactNode }) {
	const [hasFields, setHasFields] = useState(false)

	return <FieldsContext value={{ hasFields, setHasFields }}>{children}</FieldsContext>
}

export function FieldsRequired({ className, children }: { className: string; children: ReactNode }) {
	const { hasFields } = useContext(FieldsContext)

	return (
		<div className={className} inert={!hasFields}>
			{children}
		</div>
	)
}

export function Builder({
	token,
	host,
	customCss,
	templateId,
	roles,
	preview = false,
	title = false,
	revisions = false,
	autosave = true,
	redirectUrl,
	customButton,
	fieldTypes = FIELD_TYPES,
}: Props) {
	const navigate = useNavigate()
	const revalidator = useRevalidator()
	// Revalidation brings a fresh token; the builder keeps the one it was loaded with so it does not start over.
	const [loadedToken] = useState(token)
	const { setHasFields } = useContext(FieldsContext)
	const [loading, setLoading] = useState(true)
	const container = useRef<HTMLDivElement>(null)
	const redirectTo = useRef<string | null>(null)
	const savedData = useRef<string | null>(null)
	const saving = useRef(Promise.resolve())

	// The builder has no callback for its Save and custom buttons, so clicks on them are picked up here to decide
	// where to go once the template has been saved.
	function onClick(e: MouseEvent) {
		if (preview) return

		const path = e.nativeEvent.composedPath() as HTMLElement[]
		const customButtonLink = path.find((element) => element.id === 'custom_button') as HTMLAnchorElement | undefined

		if (customButtonLink) {
			e.preventDefault()

			const url = new URL(customButtonLink.href)

			redirectTo.current = `${url.pathname}${url.search}`

			container.current!.querySelector<HTMLElement & { save: () => void }>('docuseal-builder')!.save()
		} else if (path.some((element) => element.id === 'save_button')) {
			redirectTo.current = redirectUrl ?? null
		} else {
			redirectTo.current = null
		}
	}

	// Autosaves can follow each other closely; each waits for the one before it, so the last one is stored last.
	function onSave(template: DocusealBuilderLoadData) {
		if (preview) return

		saving.current = saving.current.then(() => save(template))
	}

	async function save(template: DocusealBuilderLoadData) {
		const body = { name: template.name, roles: template.submitters.map((submitter) => submitter.name) }

		if (JSON.stringify(body) !== savedData.current) {
			try {
				await unwrap(api.PATCH('/api/templates/{id}', { params: { path: { id: templateId } }, body }))
			} catch (error) {
				// A missing session or record is handled by the loaders once they run again.
				if (error instanceof ApiError || error instanceof TypeError) {
					alert('The changes could not be saved. Please try again.')
				} else {
					revalidator.revalidate()
				}

				return
			}

			savedData.current = JSON.stringify(body)
			revalidator.revalidate()
		}

		if (redirectTo.current && template.fields.length) navigate(redirectTo.current)
	}

	return (
		<div
			ref={container}
			className="relative flex min-h-0 flex-1 flex-col overflow-y-auto md:overflow-visible"
			onClick={onClick}
		>
			{loading && <EmbedLoading />}
			<DocusealBuilder
				className="block min-h-0 flex-1"
				host={host}
				token={loadedToken}
				roles={roles}
				preview={preview}
				language="en"
				autosave={autosave}
				customButton={customButton}
				inputMode={false}
				onlyDefinedFields={false}
				drawFieldType="text"
				fields={[]}
				submitters={[]}
				requiredFields={[]}
				fieldTypes={fieldTypes}
				dateFormats={['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD', 'D MMMM YYYY']}
				i18n={{}}
				withTitle={title}
				withUploadButton={true}
				withSendButton={false}
				withSignYourselfButton={false}
				withDocumentsList={true}
				withDynamicDocuments={true}
				withFieldsList={true}
				withFieldsDetection={true}
				withPrefillable={false}
				withCustomFieldsTab={false}
				withFieldPlaceholder={false}
				withRevisions={revisions}
				backgroundColor="#ffffff"
				customCss={customCss}
				onLoad={(template) => {
					setLoading(false)
					setHasFields(template.fields.length > 0)
				}}
				onError={() => setLoading(false)}
				onChange={(template) => setHasFields(template.fields.length > 0)}
				onSave={onSave}
			/>
		</div>
	)
}
