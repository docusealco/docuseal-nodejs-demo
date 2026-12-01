import { rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import type { NextFunction, Request, Response } from 'express'
import multer from 'multer'
import { validationError } from '../lib/errors.js'

export const MAX_FILES = 10
export const MAX_FILE_SIZE_MB = 50

// Files of this size go to disk instead of memory. Multer removes them itself when the upload fails.
const upload = multer({
	dest: tmpdir(),
	limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024, files: MAX_FILES },
	fileFilter(_req, file, callback) {
		if (file.mimetype === 'application/pdf') return callback(null, true)

		callback(validationError('Please upload PDF files only.', 'files'))
	},
})

const parseFiles = upload.array('files')

export function uploadFiles(req: Request, res: Response, next: NextFunction) {
	res.once('close', () => {
		for (const file of uploadedFiles(req)) void rm(file.path, { force: true })
	})

	void parseFiles(req, res, (error) => {
		if (error) return next(error)
		if (!Array.isArray(req.files) || req.files.length === 0) {
			return next(validationError('Please upload at least one PDF.', 'files'))
		}

		next()
	})
}

export function uploadedFiles(req: Request) {
	return Array.isArray(req.files) ? req.files : []
}
