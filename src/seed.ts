import bcrypt from 'bcryptjs'
import { pool, prisma } from './db.js'
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from './lib/demo.js'

const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10)

for (const { name, email } of DEMO_ACCOUNTS) {
	await prisma.account.upsert({ where: { email }, update: {}, create: { name, email, passwordHash } })
}

await prisma.$disconnect()
await pool.end()
