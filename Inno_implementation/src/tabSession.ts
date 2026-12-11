const storageKey = 'techcare-tab-session'
let currentTabSession: string | undefined

export function tabSessionId() {
  if (currentTabSession) return currentTabSession

  const saved = sessionStorage.getItem(storageKey)
  if (saved && /^[a-f0-9]{64}$/.test(saved)) {
    currentTabSession = saved
    return saved
  }

  const id = Array.from(crypto.getRandomValues(new Uint8Array(32)), (byte) => byte.toString(16).padStart(2, '0')).join('')
  sessionStorage.setItem(storageKey, id)
  currentTabSession = id
  return id
}
