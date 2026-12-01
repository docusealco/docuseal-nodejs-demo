import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ command, mode, isPreview }) => {
	// API_URL is where the API server listens, e.g. API_URL=http://localhost:3000 in the shell or in .env.local.
	const { API_URL } = loadEnv(mode, process.cwd(), 'API_')

	if (command === 'serve' && !isPreview && !API_URL) {
		throw new Error('Set API_URL to the address of the API server, for example API_URL=http://localhost:3000')
	}

	return {
		plugins: [react(), tailwindcss()],
		server: {
			proxy: API_URL ? { '/api': API_URL } : undefined,
		},
	}
})
