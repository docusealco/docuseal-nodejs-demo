import type { NextFunction, Request, Response } from 'express'
import createHttpError from 'http-errors'
import { prisma } from '../db.js'

export async function findSessionAccount(req: Request) {
	const { accountId } = req.session

	return accountId ? prisma.account.findUnique({ where: { id: accountId } }) : null
}

export async function requireAccount(req: Request, res: Response, next: NextFunction) {
	const account = await findSessionAccount(req)

	if (!account) throw createHttpError(401, 'Please sign in.')

	res.locals.account = account
	next()
}

export function currentAccount(res: Response) {
	const { account } = res.locals

	if (!account) throw createHttpError(401, 'Please sign in.')

	return account
}
