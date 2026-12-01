import { Router } from 'express'
import { config } from '../config.js'
import { prisma } from '../db.js'
import { today } from '../lib/dates.js'
import { DEMO_ACCOUNTS } from '../lib/demo.js'
import { isConfigured } from '../lib/docuseal.js'

export const configRouter = Router()

configRouter.get('/', async (_req, res) => {
	const demoEmails = DEMO_ACCOUNTS.map(({ email }) => email)
	const [accountsCount, demoAccounts, demoEvent] = await Promise.all([
		prisma.account.count(),
		prisma.account.findMany({ where: { email: { in: demoEmails } }, select: { email: true } }),
		prisma.event.findFirst({
			where: {
				account: { email: { in: demoEmails } },
				templateId: { not: null },
				archivedAt: null,
				startsOn: { gte: today() },
			},
			orderBy: { startsOn: 'asc' },
		}),
	])
	const { embedHost, formUrl, templateFormUrl } = config.docuseal

	res.json({
		docuseal: { configured: isConfigured, embedHost, formUrl, templateFormUrl },
		hasAccounts: accountsCount > 0,
		demoAccounts: DEMO_ACCOUNTS.filter(({ email }) => demoAccounts.some((account) => account.email === email)),
		demoEventSlug: demoEvent?.slug ?? null,
	})
})
