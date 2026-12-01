import { useState } from 'react'
import type { FileRequest } from '../api/client'
import { DownloadIcon } from './icons'
import { Spinner } from './spinner'

type Props = { file: FileRequest; label?: string; className: string }

function decodeName(value: string) {
	try {
		return decodeURIComponent(value)
	} catch {
		return null
	}
}

async function save(file: FileRequest) {
	const { response } = await file()

	if (!response.ok) throw new Error('The file is not available')

	const disposition = response.headers.get('Content-Disposition') ?? ''
	const encodedName = /filename\*=UTF-8''([^;]+)/i.exec(disposition)?.[1]
	const plainName = /filename="?([^";]+)/i.exec(disposition)?.[1]
	const blobUrl = URL.createObjectURL(await response.blob())
	const link = document.createElement('a')

	link.href = blobUrl
	link.download = (encodedName && decodeName(encodedName)) ?? plainName ?? 'document.pdf'
	link.click()

	setTimeout(() => URL.revokeObjectURL(blobUrl))
}

export function DownloadButton({ file, label = 'Download', className }: Props) {
	const [pending, setPending] = useState(false)

	async function download() {
		setPending(true)

		try {
			await save(file)
		} catch {
			alert('Failed to download the file')
		} finally {
			setPending(false)
		}
	}

	return (
		<div className="inline-block">
			<button
				type="button"
				className={`group cursor-pointer ${className} disabled:cursor-wait disabled:opacity-60`}
				disabled={pending}
				onClick={download}
			>
				<Spinner />
				<DownloadIcon className="size-4 shrink-0 group-disabled:hidden" />
				{label}
			</button>
		</div>
	)
}
