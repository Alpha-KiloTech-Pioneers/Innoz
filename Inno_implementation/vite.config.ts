import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin, type PreviewServer, type ViteDevServer } from 'vite'
import { createApi } from './server/api.ts'

function techCareApi(): Plugin {
  const attach = (server: ViteDevServer | PreviewServer) => {
    const api = createApi()
    server.httpServer?.once('close', api.close)
    server.middlewares.use((req, res, next) => {
      if (req.url?.startsWith('/api/')) void api.handle(req, res)
      else next()
    })
  }
  return { name: 'techcare-api', configureServer: attach, configurePreviewServer: attach }
}

export default defineConfig({
  root: import.meta.dirname,
  plugins: [react(), tailwindcss(), techCareApi()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
  server: {
    host: '127.0.0.1',
    port: Number(process.env.PORT || 8443),
    strictPort: true,
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.techcare/**', '**/techcare-*.json*'],
    },
  },
})
