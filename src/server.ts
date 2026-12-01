import { app } from './app.js'
import { config } from './config.js'
import { pool, prisma } from './db.js'

const SHUTDOWN_TIMEOUT = 10_000

const server = app.listen(config.port, (error) => {
	if (error) throw error

	console.log(`Listening on http://localhost:${config.port}`)
})

function shutdown() {
	// Requests still open after the timeout do not keep the process alive.
	setTimeout(() => process.exit(1), SHUTDOWN_TIMEOUT).unref()

	server.close((error) => {
		if (error) console.error(error)

		prisma
			.$disconnect()
			.then(() => pool.end())
			.catch(console.error)
	})
}

process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
