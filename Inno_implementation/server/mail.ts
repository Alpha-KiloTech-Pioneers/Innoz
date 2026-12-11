import { createHash } from 'node:crypto'

type MailConfig = { apiKey: string; from: string; url: string }
export type PendingEmail = { to: string; attempts: number; nextAttemptAt: number; lease?: string }
export type RequestMail = { from: string; url: string; expiresAt: number; pending: PendingEmail[] }

export function mailConfiguration(): MailConfig | undefined {
  const apiKey = process.env.RESEND_API_KEY?.trim()
  const from = process.env.TECHCARE_EMAIL_FROM?.trim()
  if (!apiKey && !from) return
  const url = URL.parse(process.env.TECHCARE_PUBLIC_URL ?? '')
  if (!apiKey || !from || url?.protocol !== 'https:' || url.username || url.password) {
    console.warn('Innoz email needs RESEND_API_KEY, TECHCARE_EMAIL_FROM, and an HTTPS TECHCARE_PUBLIC_URL.')
    return
  }
  return { apiKey, from, url: url.href }
}

export async function sendRequestEmail(
  apiKey: string, requestId: string, mail: RequestMail, recipient: string,
): Promise<'sent' | 'retry' | 'failed'> {
  const recipientKey = createHash('sha256').update(recipient).digest('hex')
  const key = 'innoz-new-request/' + requestId + '/' + recipientKey
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + apiKey,
        'Content-Type': 'application/json',
        'Idempotency-Key': key,
      },
      body: JSON.stringify({
        from: mail.from,
        to: [recipient],
        subject: 'New campus request on Innoz',
        text: 'A new campus request is available. Sign in to KBU TechCare to view open requests.\n'
          + 'มีคำขอใหม่ในมหาวิทยาลัย เข้าสู่ระบบ KBU TechCare เพื่อดูคำขอที่เปิดอยู่\n\n' + mail.url,
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(8_000),
    })
    await response.body?.cancel().catch(() => undefined)
    if (response.ok) return 'sent'
    return response.status >= 500 || [408, 409, 429].includes(response.status) ? 'retry' : 'failed'
  } catch {
    return 'retry'
  }
}
