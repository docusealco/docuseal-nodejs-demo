import bcrypt from 'bcryptjs'
import { Router } from 'express'
import { prisma } from '../db.js'
import { Prisma } from '../generated/prisma/client.js'
import { validationError } from '../lib/errors.js'
import { signupSchema, validate } from '../lib/schemas.js'
import { serializeAccount } from '../lib/serializers.js'
import { signIn } from '../lib/session.js'

export const accountsRouter = Router()

accountsRouter.post('/', async (req, res) => {
	const { name, email, password } = validate(signupSchema, req.body)
	let account

	try {
		account = await prisma.account.create({ data: { name, email, passwordHash: await bcrypt.hash(password, 10) } })
	} catch (error) {
		if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
			throw validationError('An account with this email already exists.', 'email')
		}

		throw error
	}

	await signIn(req, account.id)

	res.status(201).json({ account: serializeAccount(account) })
})
