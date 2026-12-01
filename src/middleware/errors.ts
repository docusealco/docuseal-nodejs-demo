import type { NextFunction, Request, Response } from 'express'
import createHttpError from 'http-errors'
import multer from 'multer'
import { DocusealError } from '../lib/docuseal.js'
import { SERVICE_ERROR } from '../lib/errors.js'
import { MAX_FILES, MAX_FILE_SIZE_MB } from './upload.js'

const UPLOAD_ERRORS: Record<string, string> = {
	LIMIT_FILE_SIZE: `Files can be up to ${MAX_FILE_SIZE_MB} MB.`,
	LIMIT_FILE_COUNT: `You can upload up to ${MAX_FILES} files at once.`,
}

export function notFound() {
	throw createHttpError(404)
}

export function errorHandler(error: unknown, _req: Request, res: Response, next: NextFunction) {
	if (res.headersSent) return next(error)

	if (error instanceof DocusealError) {
		console.error(`DocuSeal request failed: ${error.message}`)

		return res.status(502).json({ message: SERVICE_ERROR })
	}

	if (error instanceof multer.MulterError) {
		const message = UPLOAD_ERRORS[error.code] ?? 'The upload could not be read.'

		return res.status(422).json({ message, errors: { files: [message] } })
	}

	// Errors from http-errors, body-parser, the router and send carry a status. `expose` says whether the message
	// is meant for the client; it defaults to true below 500.
	const { status, message, errors, type, expose } = error as Partial<createHttpError.HttpError>

	if (typeof status === 'number' && status >= 400 && status < 600 && (expose ?? status < 500)) {
		return res.status(status).json({
			message: type === 'entity.parse.failed' ? 'The request body is not valid JSON.' : message,
			errors: errors as unknown,
		})
	}

	console.error(error)

	res.status(500).json({ message: 'Something went wrong. Please try again.' })
}
