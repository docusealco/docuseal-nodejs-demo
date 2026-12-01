import connectPgSimple from 'connect-pg-simple'
import session from 'express-session'
import { config } from '../config.js'
import { pool } from '../db.js'

const PgStore = connectPgSimple(session)

export const SESSION_COOKIE = 'connect.sid'

export const sessionMiddleware = session({
	name: SESSION_COOKIE,
	store: new PgStore({ pool }),
	secret: config.sessionSecret,
	resave: false,
	saveUninitialized: false,
	cookie: {
		httpOnly: true,
		sameSite: 'lax',
		secure: 'auto',
		maxAge: 7 * 24 * 60 * 60 * 1000,
	},
})
