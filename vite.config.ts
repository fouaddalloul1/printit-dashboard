import path from 'path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

// The real backend lives on Render and sets a SameSite=Strict session cookie.
// Calling it cross-origin from the browser would drop that cookie, so we proxy
// both the API and the media routes through the dev server (same-origin).
const DEFAULT_BACKEND_HOST = 'print-it-g3bv.onrender.com'

const makeBackend = (target: string) => ({
  target,
  changeOrigin: true,
  secure: target.startsWith("https://"),
  cookieDomainRewrite: 'localhost',
  // Render free instances can take a while to wake up.
  timeout: 90_000,
  proxyTimeout: 90_000,
  headers: { Origin: 'http://localhost:3001' },
})

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  // Full URL enables a local HTTP backend; old host-only config remains supported.
  const target = env.VITE_PROXY_TARGET || `https://${env.VITE_BACKEND_HOST || DEFAULT_BACKEND_HOST}`
  const backend = makeBackend(target)

  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      port: 3001,
      strictPort: true,
      proxy: {
        ...(env.VITE_REALTIME_ENABLED === 'true' ? {
          // Preserve the actual browser Origin; never synthesize an allowed Origin for Socket.IO.
          '/socket.io': { target, changeOrigin: false, secure: target.startsWith('https://'), ws: true },
        } : {}),
        '/api': backend,
        '/media': backend,
      },
    },
  }
})
