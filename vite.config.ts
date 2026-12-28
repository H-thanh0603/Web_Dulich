import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

import { makeApi } from './server/api.ts'
import { claudeFromEnv } from './server/chat.ts'
import { SECURITY_HEADERS } from './server/headers.ts'

function bookingApi() {
  const install = (server: Pick<import('vite').ViteDevServer, 'httpServer' | 'middlewares'>) => {
    const api = makeApi({ file: process.env.BANMAY_DB ?? '.data/banmay.sqlite',
      origin: process.env.BANMAY_ORIGIN, adminHash: process.env.BANMAY_ADMIN_KEY_SHA256,
      jevKey: process.env.TYPESAFE_API_KEY, claude: claudeFromEnv() })
    server.middlewares.use((request, response, next) => {
      if (request.url?.startsWith('/api/')) void api.handle(request, response)
      else next()
    })
    server.httpServer?.once('close', api.close)
  }
  return { name: 'banmay-booking-api', configureServer: install, configurePreviewServer: install }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), bookingApi()],
  server: {
    host: '127.0.0.1',
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.data/**', '**/*.sqlite*', '**/server/**'] },
    headers: { ...SECURITY_HEADERS, 'Content-Security-Policy': SECURITY_HEADERS['Content-Security-Policy'].replace(
      "script-src 'self'", "script-src 'self' 'unsafe-inline'").replace("connect-src 'self'", "connect-src 'self' ws:") },
  },
  preview: {
    headers: SECURITY_HEADERS,
  },
  build: {
    target: 'esnext',
    rollupOptions: {
      input: {
        travel: fileURLToPath(new URL('./index.html', import.meta.url)),
        pottery: fileURLToPath(new URL('./dat-va-lua/index.html', import.meta.url)),
      },
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react'
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'vendor-icons'
          }
        },
      },
    },
  },
})
