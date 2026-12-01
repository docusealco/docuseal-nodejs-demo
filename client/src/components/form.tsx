import { type ButtonHTMLAttributes, type FormEvent, type ReactNode, createContext, useContext } from 'react'
import { Form, type FormProps, useFetcher, useNavigation } from 'react-router'

const PendingContext = createContext(false)

type PageFormProps = Omit<FormProps, 'method'> & { intent?: string }

// A form that navigates: its route action answers with a redirect or with the errors to show.
export function PageForm({ intent, children, ...props }: PageFormProps) {
	const { formData } = useNavigation()
	const pending = formData != null && (!intent || formData.get('intent') === intent)

	return (
		<Form method="post" {...props}>
			<PendingContext value={pending}>
				{intent && <input type="hidden" name="intent" value={intent} />}
				{children}
			</PendingContext>
		</Form>
	)
}

type InlineFormProps = {
	action?: string
	fields?: Record<string, string | number>
	confirm?: string
	children: ReactNode
}

// A one-button form inside a list or a menu, with its own pending state.
export function InlineForm({ action, fields = {}, confirm, children }: InlineFormProps) {
	const fetcher = useFetcher()

	function onSubmit(e: FormEvent) {
		if (confirm && !window.confirm(confirm)) e.preventDefault()
	}

	return (
		<fetcher.Form method="post" action={action} onSubmit={onSubmit}>
			<PendingContext value={fetcher.state !== 'idle'}>
				{Object.entries(fields).map(([name, value]) => (
					<input key={name} type="hidden" name={name} value={value} />
				))}
				{children}
			</PendingContext>
		</fetcher.Form>
	)
}

export function SubmitButton(props: ButtonHTMLAttributes<HTMLButtonElement>) {
	const pending = useContext(PendingContext)

	return <button type="submit" disabled={pending} {...props} />
}
