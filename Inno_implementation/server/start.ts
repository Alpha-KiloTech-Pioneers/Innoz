import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { createServer } from 'node:http'
import { extname, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { createApi } from './api.ts'

const dist = join(import.meta.dirname, '..', 'dist')
await stat(join(dist, 'index.html')).catch(() => {
  throw new Error('Run npm run build before starting KBU TechCare.')
})

const api = createApi()
const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
}

const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url ?? '/', 'http://techcare.local').pathname
    res.setHeader('X-Content-Type-Options', 'nosniff')
    res.setHeader('X-Frame-Options', 'DENY')
    res.setHeader('Referrer-Policy', 'same-origin')
    if (path.startsWith('/api/')) {
      await api.handle(req, res)
      return
    }
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { Allow: 'GET, HEAD' }).end()
      return
    }
    const asset = /^\/assets\/[A-Za-z0-9_-]+\.(?:js|css|png|svg)$/.test(path)
    const name = path === '/' ? '/index.html' : path
    if (!asset && !['/index.html', '/favicon.png', '/robots.txt'].includes(name)) {
      res.writeHead(404).end()
      return
    }
    const file = join(dist, name)
    const info = await stat(file).catch(() => null)
    if (!info?.isFile()) {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, {
      'Content-Type': types[extname(file)],
      'Content-Length': info.size,
      'Cache-Control': asset ? 'public, max-age=31536000, immutable' : 'no-cache',
    })
    if (req.method === 'HEAD') res.end()
    else await pipeline(createReadStream(file), res)
  } catch (error) {
    if (res.headersSent) res.destroy()
    else res.writeHead(500).end()
    if (!req.destroyed) console.error(error)
  }
})
server.once('close', api.close)

const host = process.env.TECHCARE_HOST || '127.0.0.1'
const port = Number(process.env.PORT || 8443)
server.listen(port, host, () => console.log('KBU TechCare listening on ' + host + ':' + port))
