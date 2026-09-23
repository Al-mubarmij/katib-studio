/**
 * The two emails sharing sends (S-5; ADR 0236 §1 point 10), in English and in Arabic, chosen by
 * the `lang` the studio sends with the request, as the sign-in code's email is
 * (`signInCodeEmail.ts`, whose shape, escaping and inline styles these copy):
 *
 *  - the invitation: "[Name] shared a project with you", the project's name, the sharer's note
 *    if they wrote one, and an Open button to the project's link. Google Docs' own share email
 *    carries the same four things (the checkpoint's screen 5). Sent to each address invited
 *    with "Notify people" on, and to a person whose request for access was approved.
 *  - the request for access: "[Name] asked for access", to the owner and every editor, with
 *    the project's link; the answer is given in the Share dialog (screen 6).
 *
 * Every name, note and project name is the writer's own text and is escaped; each keeps its
 * own direction (`dir="auto"`), so an Arabic name reads right inside an English email and the
 * other way round. The link is the only address in either email.
 *
 * The Arabic is a first-pass Modern Standard translation and awaits the owner's native check,
 * as the studio's other Arabic catalogues do (ADR 0101, open-questions A12).
 */

import type { EmailSenderAddress, OutgoingEmail } from './email'
import type { EmailLang } from './signInCodeEmail'

const CATALOGUE = {
  en: {
    senderName: 'Katib Studio',
    shared: (name: string) => `${name} shared a project with you`,
    asked: (name: string, project: string) => `${name} asked for access to ${project}`,
    askedLead: (name: string, email: string) => `${name} (${email}) asked for access to this project:`,
    answer: 'To answer, open the project and choose Share.',
    open: 'Open',
    dir: 'ltr',
    align: 'left',
  },
  ar: {
    senderName: 'استديو الكاتب',
    shared: (name: string) => `شارك ${name} مشروعًا معك`,
    asked: (name: string, project: string) => `طلب ${name} الوصول إلى ${project}`,
    askedLead: (name: string, email: string) => `طلب ${name} (${email}) الوصول إلى هذا المشروع:`,
    answer: 'للرد، افتح المشروع واختر «مشاركة».',
    open: 'فتح',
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

/** One email's HTML: a column of paragraphs in the email's language, then the Open button. */
function page(lang: EmailLang, subject: string, paragraphs: readonly string[], link: string): string {
  const strings = CATALOGUE[lang]
  const textStyle = `direction:${strings.dir};text-align:${strings.align};font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1a1a1a;`
  const button =
    `display:inline-block;padding:10px 20px;border-radius:4px;background-color:#1a1a1a;color:#ffffff;` +
    `font-family:Arial,Helvetica,sans-serif;font-size:16px;text-decoration:none;`
  return (
    `<!doctype html>` +
    `<html lang="${lang}" dir="${strings.dir}">` +
    `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(subject)}</title></head>` +
    `<body style="margin:0;padding:24px;background-color:#ffffff;">` +
    `<div lang="${lang}" dir="${strings.dir}" style="${textStyle}">` +
    paragraphs.join('') +
    `<p style="margin:24px 0 0 0;"><a href="${escapeHtml(link)}" style="${button}">${escapeHtml(strings.open)}</a></p>` +
    `</div>` +
    `</body>` +
    `</html>`
  )
}

/** A paragraph of the writer's own text, keeping its own direction. */
function ownText(text: string, extraStyle = ''): string {
  return `<p dir="auto" style="margin:0 0 16px 0;unicode-bidi:plaintext;${extraStyle}">${escapeHtml(text)}</p>`
}

function plain(text: string): string {
  return `<p style="margin:0 0 16px 0;">${escapeHtml(text)}</p>`
}

export interface InvitationEmailInput {
  to: string
  lang: EmailLang
  /** The sharer's name as the others see it (their address, when they gave no name). */
  sharerName: string
  projectName: string
  /** What the sharer wrote to go with it; empty for none. */
  note: string
  /** The project's link: `https://app.katibstudio.com/?project=<id>`. */
  link: string
  fromAddress: string
}

export function buildInvitationEmail(input: InvitationEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  const subject = strings.shared(input.sharerName)
  const note = input.note.trim()
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const text = [subject, input.projectName, ...(note ? [note] : []), `${strings.open}: ${input.link}`].join('\n\n') + '\n'
  const html = page(input.lang, subject, [
    plain(`${subject}.`),
    ownText(input.projectName, 'font-size:20px;font-weight:bold;'),
    ...(note ? [ownText(note, `border-${input.lang === 'ar' ? 'right' : 'left'}:3px solid #d0d0d0;padding-${input.lang === 'ar' ? 'right' : 'left'}:12px;`)] : []),
  ], input.link)
  return { from, to: input.to, subject, text, html }
}

export interface AccessRequestEmailInput {
  to: string
  lang: EmailLang
  requesterName: string
  requesterEmail: string
  projectName: string
  link: string
  fromAddress: string
}

export function buildAccessRequestEmail(input: AccessRequestEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  const subject = strings.asked(input.requesterName, input.projectName)
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const lead = strings.askedLead(input.requesterName, input.requesterEmail)
  const text = [lead, input.projectName, strings.answer, `${strings.open}: ${input.link}`].join('\n\n') + '\n'
  const html = page(input.lang, subject, [
    plain(lead),
    ownText(input.projectName, 'font-size:20px;font-weight:bold;'),
    plain(strings.answer),
  ], input.link)
  return { from, to: input.to, subject, text, html }
}
