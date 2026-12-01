import { PrismaPg } from '@prisma/adapter-pg'
import pg from 'pg'
import { config } from './config.js'
import { PrismaClient } from './generated/prisma/client.js'

export const pool = new pg.Pool({ connectionString: config.databaseUrl })

export const prisma = new PrismaClient({ adapter: new PrismaPg(pool) })
