import { type ReactNode, useEffect, useRef, useState } from 'react'

type Props = { text: string; className: string; buttonClassName: string; title?: string; children: ReactNode }

export function CopyButton({ text, className, buttonClassName, title, children }: Props) {
	const [copied, setCopied] = useState(false)

	const timer = useRef<number>(undefined)

	useEffect(() => () => clearTimeout(timer.current), [])

	async function copy() {
		try {
			await navigator.clipboard.writeText(text)
		} catch {
			return
		}

		setCopied(true)
		clearTimeout(timer.current)
		timer.current = window.setTimeout(() => setCopied(false), 2000)
	}

	return (
		<div className={className}>
			<button
				type="button"
				title={title}
				data-copied={copied ? '' : undefined}
				className={buttonClassName}
				onClick={copy}
			>
				{children}
			</button>
		</div>
	)
}
