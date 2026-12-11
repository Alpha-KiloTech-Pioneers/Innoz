import { ipAddress, waitUntil } from '@vercel/functions'
import { createApi } from '../server/api.ts'
import { blobStore } from '../server/storage.ts'

let app: ReturnType<typeof createApi> | undefined
let nextMailCheck = 0

export default {
  async fetch(request: Request) {
    const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
    if (!token) {
      return Response.json({ error: 'storageSetup' }, {
        status: 503,
        headers: { 'Cache-Control': 'private, no-store' },
      })
    }

    app ??= createApi(blobStore(token), true)
    const url = new URL(request.url)
    const route = url.pathname === '/api/techcare'
      ? '/api/' + (url.searchParams.get('route') ?? '')
      : url.pathname
    const response = await app.respond(request, ipAddress(request), route)
    if (response.ok && (route === '/api/requests'
      || (route === '/api/workspace' && Date.now() >= nextMailCheck))) {
      nextMailCheck = Date.now() + 30_000
      const delivery = app.deliverMail()
      if (delivery) waitUntil(delivery)
    }
    return response
  },
}
