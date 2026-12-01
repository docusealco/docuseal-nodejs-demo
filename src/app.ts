import { existsSync } from 'node:fs'
import path from 'node:path'
import express from 'express'
import helmet from 'helmet'
import { config } from './config.js'
import { requireAccount } from './middleware/auth.js'
import { errorHandler, notFound } from './middleware/errors.js'
import { rejectCrossSite } from './middleware/same-origin.js'
import { sessionMiddleware } from './middleware/session.js'
import { accountsRouter } from './routes/accounts.js'
import { configRouter } from './routes/config.js'
import { documentsRouter } from './routes/documents.js'
import { eventsRouter } from './routes/events.js'
import { healthRouter } from './routes/health.js'
import { publicRouter } from './routes/public.js'
import { sessionRouter } from './routes/session.js'
import { templatesRouter } from './routes/templates.js'
import { webhooksRouter } from './routes/webhooks.js'

const clientDir = path.join(import.meta.dirname, '../client/dist')

export const app = express()

if (config.isProduction) app.set('trust proxy', 1)

// What the embedded DocuSeal builder and signing form need on top of helmet's default policy: their script from
// the embed host, API calls and documents from the DocuSeal host and its storage, and blob: for PDF rendering.
// The app is also served over plain HTTP (development, Docker on localhost), so it does not tell browsers to
// insist on HTTPS; that belongs to the proxy that terminates TLS.
const { host, embedHost, apiUrl } = config.docuseal

app.use(
	helmet({
		contentSecurityPolicy: {
			directives: {
				'script-src': ["'self'", `https://${embedHost}`],
				'connect-src': ["'self'", `https://${host}`, `https://*.${host}`, new URL(apiUrl).origin],
				'img-src': ["'self'", 'data:', 'blob:', 'https:'],
				'worker-src': ["'self'", 'blob:'],
				'upgrade-insecure-requests': null,
			},
		},
		strictTransportSecurity: false,
	}),
)

app.use('/api', rejectCrossSite)
app.use('/api/health', healthRouter)
app.use('/api/webhooks', webhooksRouter)

app.use('/api', express.json(), sessionMiddleware)
app.use('/api/config', configRouter)
app.use('/api/session', sessionRouter)
app.use('/api/accounts', accountsRouter)
app.use('/api/public', publicRouter)
app.use('/api/events', requireAccount, eventsRouter)
app.use('/api/templates', requireAccount, templatesRouter)
app.use('/api/documents', requireAccount, documentsRouter)
app.use('/api', notFound)

if (existsSync(clientDir)) {
	app.use(
		'/assets',
		express.static(path.join(clientDir, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }),
	)
	app.use(express.static(clientDir, { index: false }))
	app.get('/{*path}', (req, res, next) => {
		if (!req.accepts('html')) return next()

		res.sendFile(path.join(clientDir, 'index.html'))
	})
} else {
	console.warn(`${clientDir} is missing, so only the API is served. Run \`npm run build:client\` to build the app.`)
}

app.use(errorHandler)
