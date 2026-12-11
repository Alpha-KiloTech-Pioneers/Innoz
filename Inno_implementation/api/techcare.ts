import { ipAddress, waitUntil } from '@vercel/functions'
import { ensureDemoAccounts } from '../server/accounts.ts'
import { createApi } from '../server/api.ts'
import { blobStore, fileStore, type JsonStore } from '../server/storage.ts'

let store: JsonStore | undefined
let app: ReturnType<typeof createApi> | undefined
let nextMailCheck = 0

export default {
  async fetch(request: Request) {
    const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
    store ??= token ? blobStore(token) : fileStore('/tmp/kbu-techcare')
    app ??= createApi(store, true)
    await ensureDemoAccounts(store)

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
