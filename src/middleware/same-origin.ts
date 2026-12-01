import type { NextFunction, Request, Response } from 'express'
import createHttpError from 'http-errors'

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS']

// The session cookie is the only credential, so a request that changes something must come from our own pages.
// Browsers say where a request comes from in Sec-Fetch-Site, older ones only in Origin; a request with neither,
// such as a webhook, is not from a browser.
export function rejectCrossSite(req: Request, _res: Response, next: NextFunction) {
	if (SAFE_METHODS.includes(req.method)) return next()

	const site = req.get('Sec-Fetch-Site')
	const origin = req.get('Origin')
	const sameOrigin = site ? ['same-origin', 'none'].includes(site) : !origin || URL.parse(origin)?.host === req.host

	if (!sameOrigin) throw createHttpError(403, 'Cross-site requests are not allowed.')

	next()
}
