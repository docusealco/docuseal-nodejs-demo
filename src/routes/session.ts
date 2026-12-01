import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { prisma } from '../db.js'
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '../lib/demo.js'
import { validationError } from '../lib/errors.js'
import { demoLoginSchema, loginSchema, validate } from '../lib/schemas.js'
import { serializeAccount } from '../lib/serializers.js'
import { signIn, signOut } from '../lib/session.js'
import { findSessionAccount } from '../middleware/auth.js'
import { SESSION_COOKIE } from '../middleware/session.js'

export const sessionRouter = Router()

sessionRouter.get('/', async (req, res) => {
	const account = await findSessionAccount(req)

	res.json({ account: account && serializeAccount(account) })
})

sessionRouter.post('/', async (req, res) => {
	const credentials = loginSchema.safeParse(req.body)
	const account = credentials.success
		? await prisma.account.findUnique({ where: { email: credentials.data.email } })
		: null

	if (!credentials.success || !account || !(await bcrypt.compare(credentials.data.password, account.passwordHash))) {
		throw validationError('The email or password is incorrect.')
	}

	await signIn(req, account.id)

	res.json({ account: serializeAccount(account) })
})

sessionRouter.post('/demo', async (req, res) => {
	const { email } = validate(demoLoginSchema, req.body)
	const account = DEMO_ACCOUNTS.some((demo) => demo.email === email)
		? await prisma.account.findUnique({ where: { email } })
		: null

	if (!account || !(await bcrypt.compare(DEMO_PASSWORD, account.passwordHash))) {
		throw validationError('This demo account is not available.')
	}

	await signIn(req, account.id)

	res.json({ account: serializeAccount(account) })
})

sessionRouter.delete('/', async (req, res) => {
	await signOut(req)

	res.clearCookie(SESSION_COOKIE).status(204).end()
})
