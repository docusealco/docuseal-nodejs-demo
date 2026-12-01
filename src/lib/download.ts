import { Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import type { ReadableStream } from 'node:stream/web'
import type { Response } from 'express'
import createHttpError from 'http-errors'
import { serviceError } from './errors.js'

const TIMEOUT = 60_000

function fileName(url: string) {
	const name = new URL(url).pathname.split('/').pop() || 'document.pdf'

	try {
		return decodeURIComponent(name)
	} catch {
		return name
	}
}

export async function sendRemoteFile(res: Response, url: string | null | undefined) {
	if (!url) throw createHttpError(404)

	const file = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT) }).catch(() => null)

	if (!file?.ok || !file.body) throw serviceError()

	res.type(file.headers.get('Content-Type') ?? 'application/pdf')
	res.attachment(fileName(url))

	await pipeline(Readable.fromWeb(file.body as ReadableStream), res)
}
