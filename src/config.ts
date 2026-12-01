import * as z from 'zod'

const envSchema = z.object({
	NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
	PORT: z.coerce.number().int().positive().default(3000),
	DATABASE_URL: z.string({ error: 'DATABASE_URL is required' }),
	SESSION_SECRET: z
		.string({ error: 'SESSION_SECRET is required' })
		.min(32, 'SESSION_SECRET must be at least 32 characters long'),
	DOCUSEAL_API_KEY: z.string().default(''),
	DOCUSEAL_USER_EMAIL: z.string().default(''),
	DOCUSEAL_HOST: z.string().default('docuseal.com'),
	DOCUSEAL_WEBHOOK_SECRET: z.string().default(''),
	DOCUSEAL_WEBHOOK_HMAC_SECRET: z.string().default(''),
})

// A variable left empty in .env counts as not set.
const result = envSchema.safeParse(Object.fromEntries(Object.entries(process.env).filter(([, value]) => value !== '')))

if (!result.success) {
	console.error(`Invalid environment:\n${z.prettifyError(result.error)}`)
	process.exit(1)
}

const env = result.data
const isCloud = ['docuseal.com', 'docuseal.eu'].includes(env.DOCUSEAL_HOST)

export const config = {
	port: env.PORT,
	isProduction: env.NODE_ENV === 'production',
	databaseUrl: env.DATABASE_URL,
	sessionSecret: env.SESSION_SECRET,
	docuseal: {
		apiKey: env.DOCUSEAL_API_KEY,
		userEmail: env.DOCUSEAL_USER_EMAIL,
		webhookSecret: env.DOCUSEAL_WEBHOOK_SECRET,
		webhookHmacSecret: env.DOCUSEAL_WEBHOOK_HMAC_SECRET,
		host: env.DOCUSEAL_HOST,
		embedHost: isCloud ? `cdn.${env.DOCUSEAL_HOST}` : env.DOCUSEAL_HOST,
		apiUrl: isCloud ? `https://api.${env.DOCUSEAL_HOST}` : `https://${env.DOCUSEAL_HOST}/api`,
		formUrl: `https://${env.DOCUSEAL_HOST}/s`,
		templateFormUrl: `https://${env.DOCUSEAL_HOST}/d`,
	},
}
