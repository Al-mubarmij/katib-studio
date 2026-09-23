/**
 * The sign-in code email (S-2), the one writer-facing text in this unit, in English and in
 * Arabic, chosen by the `lang` the studio sends with the request (English when absent).
 * It says the code, what it is for and how long it lasts, and nothing else, checked
 * against `docs/studio/reference/ai-writing-signs.md`.
 *
 * Plain text and simple HTML. Direction and alignment are inline `style` attributes on the
 * elements that carry text, as well as `dir`/`lang`, because Gmail drops `<style>` blocks
 * (part B §3 of `reference/shared-projects-grounding-2026-09-23.md`). The code itself is
 * always Western digits in a left-to-right run, so it reads and copies the same in both
 * languages.
 *
 * The Arabic is a first-pass Modern Standard translation and awaits the owner's native
 * check, as the studio's other Arabic catalogues do (ADR 0101, open-questions A12).
 */

import type { EmailSenderAddress, OutgoingEmail } from './email'

export type EmailLang = 'en' | 'ar'

/** How long a sign-in code lasts. Better Auth's own default, and the number both texts say. */
export const SIGN_IN_CODE_MINUTES = 5

/** The studio's `lang` value, strictly: `ar` is Arabic, anything else is English. */
export function parseEmailLang(value: string | null | undefined): EmailLang {
  return value === 'ar' ? 'ar' : 'en'
}

const CATALOGUE = {
  en: {
    senderName: 'Katib Studio',
    subject: (code: string) => `Your Katib Studio sign-in code is ${code}`,
    lead: 'Your Katib Studio sign-in code is',
    // SIGN_IN_CODE_MINUTES is 5; the Arabic plural below (دقائق) is right for 3 to 10.
    expiry: `It expires in ${SIGN_IN_CODE_MINUTES} minutes.`,
    dir: 'ltr',
    align: 'left',
  },
  ar: {
    senderName: 'استديو الكاتب',
    subject: (code: string) => `رمز الدخول إلى استديو الكاتب هو ${code}`,
    lead: 'رمز الدخول إلى استديو الكاتب هو',
    expiry: `تنتهي صلاحيته بعد ${SIGN_IN_CODE_MINUTES} دقائق.`,
    dir: 'rtl',
    align: 'right',
  },
} as const

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export interface SignInCodeEmailInput {
  to: string
  code: string
  lang: EmailLang
  fromAddress: string
}

export function buildSignInCodeEmail(input: SignInCodeEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  const code = escapeHtml(input.code)
  const subject = strings.subject(input.code)
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const textStyle = `direction:${strings.dir};text-align:${strings.align};font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1a1a1a;`

  const text = `${strings.lead} ${input.code}.\n\n${strings.expiry}\n`
  const html =
    `<!doctype html>` +
    `<html lang="${input.lang}" dir="${strings.dir}">` +
    `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(subject)}</title></head>` +
    `<body style="margin:0;padding:24px;background-color:#ffffff;">` +
    `<div lang="${input.lang}" dir="${strings.dir}" style="${textStyle}">` +
    `<p style="margin:0 0 16px 0;">${escapeHtml(strings.lead)}</p>` +
    `<p dir="ltr" style="margin:0 0 16px 0;direction:ltr;text-align:${strings.align};font-size:28px;font-weight:bold;letter-spacing:4px;">${code}</p>` +
    `<p style="margin:0;">${escapeHtml(strings.expiry)}</p>` +
    `</div>` +
    `</body>` +
    `</html>`

  return { from, to: input.to, subject, text, html }
}
