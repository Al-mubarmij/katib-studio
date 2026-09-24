/**
 * The emails sharing sends (S-5 and S-8; ADR 0236 §1 points 9 and 10), in English and in
 * Arabic, chosen by the `lang` the studio sends with the request, as the sign-in code's email
 * is (`signInCodeEmail.ts`, whose shape, escaping and inline styles these copy):
 *
 *  - the invitation: "[Name] shared a project with you", the project's name, the sharer's note
 *    if they wrote one, and an Open button to the project's link. Google Docs' own share email
 *    carries the same four things (the checkpoint's screen 5). Sent to each address invited
 *    with "Notify people" on, and to a person whose request for access was approved.
 *  - the request for access: "[Name] asked for access", to the owner and every editor, with
 *    the project's link; the answer is given in the Share dialog (screen 6). When the person
 *    asking already has a role (a viewer's or a commenter's "Ask to edit", S-6b), it says
 *    "asked to edit" instead (S-8).
 *  - the ownership transfer (S-8): "[Name] wants to make you the owner of [Project]", with the
 *    project's link, where the answer is given; Google Docs asks a new owner to accept the same
 *    way (part A §2).
 *  - access ended (S-8): "[Name] removed you from [Project]", "[Name] stopped sharing
 *    [Project]" to each member when the owner stops sharing it, and "[Name] deleted
 *    [Project]" to each member when the owner deletes it; no button, as there is nothing left
 *    to open. Everyone who loses access is told (part A §8). Leaving sends nothing.
 *  - a comment (S-9): "[Name] commented on [Project]", "[Name] replied on [Project]" or "[Name]
 *    mentioned you in [Project]", with, for each comment or reply it holds, the passage the
 *    comment is on, what was written, and Reply and Open to the project's link naming the
 *    comment; a line at the foot says where to change these emails. Google Docs' comment email
 *    carries the same (part A §10). Several by one person in a few minutes come as one email;
 *    its subject is the one that concerns the reader most (a mention, then a reply). In the
 *    language the reader chose with their Notifications (`commentNotices.ts`).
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
    askedToEdit: (name: string, project: string) => `${name} asked to edit ${project}`,
    askedToEditLead: (name: string, email: string) => `${name} (${email}) asked to edit this project:`,
    answer: 'To answer, open the project and choose Share.',
    owner: (name: string, project: string) => `${name} wants to make you the owner of ${project}`,
    ownerLead: (name: string) => `${name} wants to make you the owner of this project:`,
    ownerAnswer: 'To accept or decline, open the project.',
    removed: (name: string, project: string) => `${name} removed you from ${project}`,
    removedLead: (name: string) => `${name} removed you from this project:`,
    stopped: (name: string, project: string) => `${name} stopped sharing ${project}`,
    stoppedLead: (name: string) => `${name} stopped sharing this project:`,
    deleted: (name: string, project: string) => `${name} deleted ${project}`,
    deletedLead: (name: string) => `${name} deleted this project:`,
    commented: (name: string, project: string) => `${name} commented on ${project}`,
    replied: (name: string, project: string) => `${name} replied on ${project}`,
    mentioned: (name: string, project: string) => `${name} mentioned you in ${project}`,
    reply: 'Reply',
    changeLead: 'To change which comment emails you get, open',
    notifications: 'Notifications',
    open: 'Open',
    dir: 'ltr',
    align: 'left',
  },
  ar: {
    senderName: 'استديو الكاتب',
    shared: (name: string) => `شارك ${name} مشروعًا معك`,
    asked: (name: string, project: string) => `طلب ${name} الوصول إلى ${project}`,
    askedLead: (name: string, email: string) => `طلب ${name} (${email}) الوصول إلى هذا المشروع:`,
    askedToEdit: (name: string, project: string) => `طلب ${name} تعديل ${project}`,
    askedToEditLead: (name: string, email: string) => `طلب ${name} (${email}) تعديل هذا المشروع:`,
    answer: 'للرد، افتح المشروع واختر «مشاركة».',
    owner: (name: string, project: string) => `يريد ${name} أن يجعلك مالك ${project}`,
    ownerLead: (name: string) => `يريد ${name} أن يجعلك مالك هذا المشروع:`,
    ownerAnswer: 'للقبول أو الرفض، افتح المشروع.',
    removed: (name: string, project: string) => `أزالك ${name} من ${project}`,
    removedLead: (name: string) => `أزالك ${name} من هذا المشروع:`,
    stopped: (name: string, project: string) => `أوقف ${name} مشاركة ${project}`,
    stoppedLead: (name: string) => `أوقف ${name} مشاركة هذا المشروع:`,
    deleted: (name: string, project: string) => `حذف ${name} ${project}`,
    deletedLead: (name: string) => `حذف ${name} هذا المشروع:`,
    commented: (name: string, project: string) => `علّق ${name} على ${project}`,
    replied: (name: string, project: string) => `ردّ ${name} في ${project}`,
    mentioned: (name: string, project: string) => `أشار إليك ${name} في ${project}`,
    reply: 'رد',
    changeLead: 'لتغيير رسائل التعليقات التي تصلك، افتح',
    notifications: 'الإشعارات',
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

/** The dark button every email's main link is (Open, and a comment's Reply). */
const BUTTON_STYLE =
  `display:inline-block;padding:10px 20px;border-radius:4px;background-color:#1a1a1a;color:#ffffff;` +
  `font-family:Arial,Helvetica,sans-serif;font-size:16px;text-decoration:none;`

/** One email's HTML: a column of paragraphs in the email's language, then the Open button
 *  when there is a project to open (`null`: none). */
function page(lang: EmailLang, subject: string, paragraphs: readonly string[], link: string | null): string {
  const strings = CATALOGUE[lang]
  const textStyle = `direction:${strings.dir};text-align:${strings.align};font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.5;color:#1a1a1a;`
  const button = BUTTON_STYLE
  return (
    `<!doctype html>` +
    `<html lang="${lang}" dir="${strings.dir}">` +
    `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(subject)}</title></head>` +
    `<body style="margin:0;padding:24px;background-color:#ffffff;">` +
    `<div lang="${lang}" dir="${strings.dir}" style="${textStyle}">` +
    paragraphs.join('') +
    (link === null ? '' : `<p style="margin:24px 0 0 0;"><a href="${escapeHtml(link)}" style="${button}">${escapeHtml(strings.open)}</a></p>`) +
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
  /** `edit`: the person already has a role and asks to edit (S-8's wording); `access` otherwise. */
  asking?: 'access' | 'edit'
}

export function buildAccessRequestEmail(input: AccessRequestEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  const toEdit = input.asking === 'edit'
  const subject = (toEdit ? strings.askedToEdit : strings.asked)(input.requesterName, input.projectName)
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const lead = (toEdit ? strings.askedToEditLead : strings.askedLead)(input.requesterName, input.requesterEmail)
  const text = [lead, input.projectName, strings.answer, `${strings.open}: ${input.link}`].join('\n\n') + '\n'
  const html = page(input.lang, subject, [
    plain(lead),
    ownText(input.projectName, 'font-size:20px;font-weight:bold;'),
    plain(strings.answer),
  ], input.link)
  return { from, to: input.to, subject, text, html }
}

export interface OwnershipEmailInput {
  to: string
  lang: EmailLang
  /** The owner's name as the others see it. */
  ownerName: string
  projectName: string
  link: string
  fromAddress: string
}

/** The request to become a project's owner (S-8), answered in the studio. */
export function buildOwnershipEmail(input: OwnershipEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  const subject = strings.owner(input.ownerName, input.projectName)
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const lead = strings.ownerLead(input.ownerName)
  const text = [lead, input.projectName, strings.ownerAnswer, `${strings.open}: ${input.link}`].join('\n\n') + '\n'
  const html = page(input.lang, subject, [
    plain(lead),
    ownText(input.projectName, 'font-size:20px;font-weight:bold;'),
    plain(strings.ownerAnswer),
  ], input.link)
  return { from, to: input.to, subject, text, html }
}

/** Why someone's access ended (S-8): they were removed, or the owner stopped sharing the
 *  project or deleted it. */
export type AccessEnded = 'removed' | 'stopped' | 'deleted'

export interface AccessEndedEmailInput {
  to: string
  lang: EmailLang
  why: AccessEnded
  /** Who ended it, as the others see that person. */
  byName: string
  projectName: string
  fromAddress: string
}

/** The notice that someone no longer has access to a project, and why (S-8). */
export function buildAccessEndedEmail(input: AccessEndedEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  const [said, lead] =
    input.why === 'removed'
      ? [strings.removed, strings.removedLead]
      : input.why === 'stopped'
        ? [strings.stopped, strings.stoppedLead]
        : [strings.deleted, strings.deletedLead]
  const subject = said(input.byName, input.projectName)
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const first = lead(input.byName)
  const text = [first, input.projectName].join('\n\n') + '\n'
  const html = page(input.lang, subject, [plain(first), ownText(input.projectName, 'font-size:20px;font-weight:bold;')], null)
  return { from, to: input.to, subject, text, html }
}

/** Why a comment's email came to its reader, the strongest first (S-9). */
export type CommentEmailReason = 'mention' | 'reply' | 'comment'

export interface CommentEmailItem {
  reason: CommentEmailReason
  /** The passage the comment is on. */
  quote: string
  /** What was written: the comment, or the reply. */
  text: string
  /** The project's link naming the comment, and the same with its Reply field open. */
  openLink: string
  replyLink: string
}

export interface CommentEmailInput {
  to: string
  lang: EmailLang
  /** Who wrote them, as the others see that person. */
  authorName: string
  projectName: string
  /** One or more comments and replies by that person, oldest first. */
  items: readonly CommentEmailItem[]
  /** The studio's Notifications (`?notifications`), for the line at the foot. */
  notificationsLink: string
  fromAddress: string
}

const REASON_ORDER: readonly CommentEmailReason[] = ['mention', 'reply', 'comment']

/** The email about comments and replies in a shared project (S-9; see the file head). */
export function buildCommentEmail(input: CommentEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  const strongest = REASON_ORDER.find((reason) => input.items.some((item) => item.reason === reason)) ?? 'comment'
  const said = strongest === 'mention' ? strings.mentioned : strongest === 'reply' ? strings.replied : strings.commented
  const subject = said(input.authorName, input.projectName)
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const side = input.lang === 'ar' ? 'right' : 'left'
  const quoteStyle = `border-${side}:3px solid #d0d0d0;padding-${side}:12px;color:#555555;`
  const linkStyle = 'color:#1a1a1a;font-family:Arial,Helvetica,sans-serif;font-size:16px;'
  const blocks = input.items.map(
    (item) =>
      ownText(`“${item.quote}”`, quoteStyle) +
      ownText(item.text) +
      `<p style="margin:0 0 24px 0;"><a href="${escapeHtml(item.replyLink)}" style="${BUTTON_STYLE}">${escapeHtml(strings.reply)}</a>` +
      `&nbsp;&nbsp;<a href="${escapeHtml(item.openLink)}" style="${linkStyle}">${escapeHtml(strings.open)}</a></p>`,
  )
  const foot =
    `<p style="margin:24px 0 0 0;font-size:13px;color:#555555;">${escapeHtml(strings.changeLead)} ` +
    `<a href="${escapeHtml(input.notificationsLink)}" style="color:#555555;">${escapeHtml(strings.notifications)}</a>.</p>`
  const html = page(input.lang, subject, [plain(`${subject}.`), ...blocks, foot], null)
  const text =
    [
      subject,
      ...input.items.map((item) => [`“${item.quote}”`, item.text, `${strings.reply}: ${item.replyLink}`, `${strings.open}: ${item.openLink}`].join('\n')),
      `${strings.changeLead} ${strings.notifications}: ${input.notificationsLink}`,
    ].join('\n\n') + '\n'
  return { from, to: input.to, subject, text, html }
}
