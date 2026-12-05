import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ command, mode }) => {
  if (command === 'build') {
    const env = loadEnv(mode, process.cwd(), 'VITE_')
    const required = ['VITE_SUPABASE_URL', 'VITE_SUPABASE_PUBLISHABLE_KEY']
    const missing = required.filter((name) => !env[name]?.trim())

    if (missing.length) {
      throw new Error(
        `Missing frontend environment variables: ${missing.join(', ')}. ` +
        'Add them to the Vercel environment for this deployment and redeploy. ' +
        'Vite embeds these values at build time.'
      )
    }
  }

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      strictPort: true
    }
  }
})
