import { describe, expect, it } from 'vitest'
import { CloudflareEmailSender, RecordingEmailSender, type SendEmailBinding } from './email'
import { buildSignInCodeEmail, parseEmailLang, SIGN_IN_CODE_MINUTES } from './signInCodeEmail'

const FROM = 'no-reply@katibstudio.com'

describe('the sign-in code email', () => {
  it('says the code, what it is for and how long it lasts, in English', () => {
    const email = buildSignInCodeEmail({ to: 'writer@example.com', code: '482913', lang: 'en', fromAddress: FROM })
    expect(email.to).toBe('writer@example.com')
    expect(email.from).toEqual({ name: 'Katib Studio', email: FROM })
    expect(email.subject).toBe('Your Katib Studio sign-in code is 482913')
    expect(email.text).toBe('Your Katib Studio sign-in code is 482913.\n\nIt expires in 5 minutes.\n')
    expect(email.html).toContain('<html lang="en" dir="ltr">')
    expect(email.html).toContain('direction:ltr;text-align:left;')
    expect(email.html).toContain('>482913</p>')
    expect(email.html).toContain('It expires in 5 minutes.')
  })

  it('renders right to left in Arabic, with dir and lang on the page and inline on the text', () => {
    const email = buildSignInCodeEmail({ to: 'writer@example.com', code: '482913', lang: 'ar', fromAddress: FROM })
    expect(email.from).toEqual({ name: 'استديو الكاتب', email: FROM })
    expect(email.subject).toBe('رمز الدخول إلى استديو الكاتب هو 482913')
    expect(email.text).toBe('رمز الدخول إلى استديو الكاتب هو 482913.\n\nتنتهي صلاحيته بعد 5 دقائق.\n')
    expect(email.html).toContain('<html lang="ar" dir="rtl">')
    expect(email.html).toContain('<div lang="ar" dir="rtl" style="direction:rtl;text-align:right;')
    // The code stays a left-to-right run of Western digits inside the Arabic text.
    expect(email.html).toContain('<p dir="ltr" style="margin:0 0 16px 0;direction:ltr;text-align:right;')
    expect(email.html).toContain('>482913</p>')
  })

  it('says nothing but the code, its purpose and its lifetime: three lines of text, no links', () => {
    for (const lang of ['en', 'ar'] as const) {
      const email = buildSignInCodeEmail({ to: 'writer@example.com', code: '000111', lang, fromAddress: FROM })
      expect(email.text.trim().split('\n').filter((line) => line !== '')).toHaveLength(2)
      expect(email.html).not.toContain('<a ')
      expect(email.html).not.toContain('<style')
      expect(email.text).toContain(String(SIGN_IN_CODE_MINUTES))
    }
  })

  it('reads the studio\'s lang strictly: "ar" is Arabic, anything else English', () => {
    expect(parseEmailLang('ar')).toBe('ar')
    for (const value of ['en', 'AR', 'ar-SA', '', null, undefined]) expect(parseEmailLang(value)).toBe('en')
  })
})

describe('the email senders', () => {
  it('the fake records what it would send', async () => {
    const seen: string[] = []
    const sender = new RecordingEmailSender((email) => seen.push(email.to))
    const email = buildSignInCodeEmail({ to: 'writer@example.com', code: '123456', lang: 'ar', fromAddress: FROM })
    await sender.send(email)
    expect(sender.sent).toEqual([email])
    expect(seen).toEqual(['writer@example.com'])
  })

  it('the Cloudflare sender hands the binding exactly from, to, subject, text and html', async () => {
    const calls: unknown[] = []
    const binding: SendEmailBinding = {
      async send(message) {
        calls.push(message)
        return { messageId: 'm-1' }
      },
    }
    const email = buildSignInCodeEmail({ to: 'writer@example.com', code: '123456', lang: 'en', fromAddress: FROM })
    await new CloudflareEmailSender(binding).send(email)
    expect(calls).toEqual([{ from: email.from, to: email.to, subject: email.subject, text: email.text, html: email.html }])
  })

  it('the Cloudflare sender lets the binding\'s own error through', async () => {
    const binding: SendEmailBinding = {
      async send() {
        throw Object.assign(new Error('sender not verified'), { code: 'E_SENDER_NOT_VERIFIED' })
      },
    }
    const email = buildSignInCodeEmail({ to: 'writer@example.com', code: '123456', lang: 'en', fromAddress: FROM })
    await expect(new CloudflareEmailSender(binding).send(email)).rejects.toMatchObject({ code: 'E_SENDER_NOT_VERIFIED' })
  })
})
