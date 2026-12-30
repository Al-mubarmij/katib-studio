/**
 * The emails sharing sends (S-5 and S-8; ADR 0236 §1 points 9 and 10), in English and in
 * Arabic, chosen by the `lang` the studio sends with the request, as the sign-in code's email
 * is (`signInCodeEmail.ts`, whose shape, escaping and inline styles these copy):
 *
 *  - the invitation: "[Name] shared a project with you", the project's name, the sharer's note
 *    if they wrote one, and an Open button. Its record is
 *    `docs/studio/reference/patterns/the-invitation-email.md`, on the journey
 *    `patterns/journeys/invited-by-email.md` (S-18): the Open is the link that signs the invitee
 *    in and opens the project (`sharingRoutes.ts`, `invitationOpen`). Sent to each address
 *    invited with "Notify people" on, and to a person whose request for access was approved.
 *  - the request for access: "[Name] asked for access", to the owner and every editor, with
 *    the project's link; the answer is given in the Share dialog (screen 6). When the person
 *    asking already has a role (a viewer's or a commenter's "Ask to edit", S-6b), it says
 *    "asked to edit" instead (S-8). The note the person added goes with it, as the invitation's
 *    note does (S-12: Google Docs' "add a note to the owner of the file").
 *  - the ownership transfer (S-8): "[Name] wants to make you the owner of [Project]", with the
 *    project's link, where the answer is given; Google Docs asks a new owner to accept the same
 *    way (part A §2).
 *  - No email when access ends (ADR 0236 §1 point 10, S-18): removing someone, deleting a
 *    project forever and leaving send nothing, as none of the precedents sends one.
 *  - comments (S-9, S-15), from `reference/patterns/comment-notification-emails.md`. One new
 *    comment comes in Google Docs' form: from "[Name] (Katib Studio)", the subject "[Project] -
 *    [comment]", the heading "[Name] added a comment to [Project]" (Microsoft's "[Name] mentioned
 *    you" for a mention, under the project's name), the project's name as its link, the passage,
 *    the name marked New, the comment, Reply and Open. Anything more from one wait (a reply, or
 *    several) comes in Figma's grouped form: "[N] new comments in [Project]", the heading "[N] new
 *    comments from [Name]" (or "in [Project]" when several people wrote them), then each in
 *    Google's form, a reply under the comment it answers. "Notification settings" at the foot
 *    opens the studio's Notifications. A suggestion (S-17) comes in the same form, its heading
 *    "[Name] suggested edits in [Project]" and in place of the passage and the comment the line
 *    its card shows. In the language the reader chose there (`commentNotices.ts`).
 *
 *    A question (C9-7) comes in the mention's form, "[Name] asked you", with the day it is wanted
 *    by, and Remind sends it once more as "[Name] is waiting for your answer".
 *
 * Every name, note and project name is the writer's own text and is escaped; each keeps its
 * own direction (`dirOfText`), so an Arabic name reads right inside an English email and the
 * other way round. The link is the only address in either email.
 *
 * The Arabic is a first-pass Modern Standard translation and awaits the owner's native check,
 * as the studio's other Arabic catalogues do (ADR 0101, open-questions A12).
 */

import { dirOfText } from '@katib/core/passageLanguage'
import { dayWordsIn } from '@katib/core/posts'
import type { EmailSenderAddress, OutgoingEmail } from './email'
import type { EmailLang } from './signInCodeEmail'

const ARABIC_PLURAL = new Intl.PluralRules('ar')

/** "[N] new comments" in Arabic, by the number's plural form: تعليق جديد, تعليقان جديدان, 3 to 10
 *  تعليقات جديدة, 11 to 99 تعليقًا جديدًا, and تعليق جديد again from 100. */
function arabicNewComments(count: number): string {
  switch (ARABIC_PLURAL.select(count)) {
    case 'one':
      return 'تعليق جديد'
    case 'two':
      return 'تعليقان جديدان'
    case 'few':
      return `${count} تعليقات جديدة`
    case 'many':
      return `${count} تعليقًا جديدًا`
    default:
      return `${count} تعليق جديد`
  }
}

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
    added: (name: string, project: string) => `${name} added a comment to ${project}`,
    mentioned: (name: string) => `${name} mentioned you`,
    askedYou: (name: string) => `${name} asked you`,
    waiting: (name: string) => `${name} is waiting for your answer`,
    by: (day: string) => `By ${day}`,
    until: (day: string) => `Until ${day}`,
    newFrom: (count: number, name: string) => `${count} new ${count === 1 ? 'comment' : 'comments'} from ${name}`,
    newIn: (count: number, project: string) => `${count} new ${count === 1 ? 'comment' : 'comments'} in ${project}`,
    isNew: 'New',
    quoted: (text: string) => `“${text}”`,
    suggested: (name: string, project: string) => `${name} suggested edits in ${project}`,
    // The card's own words (`reference/patterns/suggesting-edits.md` rows 20 to 22).
    suggestion: (removed: string, added: string) =>
      removed && added ? `Replace: “${removed}” with “${added}”` : added ? `Add: “${added}”` : `Delete: “${removed}”`,
    reply: 'Reply',
    notificationSettings: 'Notification settings',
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
    added: (name: string, project: string) => `أضاف ${name} تعليقًا إلى ${project}`,
    mentioned: (name: string) => `أشار إليك ${name}`,
    askedYou: (name: string) => `سألك ${name}`,
    waiting: (name: string) => `ينتظر ${name} ردّك`,
    by: (day: string) => `آخر موعد: ${day}`,
    until: (day: string) => `حتى ${day}`,
    newFrom: (count: number, name: string) => `${arabicNewComments(count)} من ${name}`,
    newIn: (count: number, project: string) => `${arabicNewComments(count)} في ${project}`,
    isNew: 'جديد',
    // Arabic quotes with «», as the studio's Arabic does.
    quoted: (text: string) => `«${text}»`,
    suggested: (name: string, project: string) => `اقترح ${name} تعديلات في ${project}`,
    suggestion: (removed: string, added: string) =>
      removed && added ? `استبدال: «${removed}» بـ «${added}»` : added ? `إضافة: «${added}»` : `حذف: «${removed}»`,
    reply: 'رد',
    notificationSettings: 'إعدادات الإشعارات',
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
  return `<p dir="${dirOfText(text)}" style="margin:0 0 16px 0;unicode-bidi:isolate;${extraStyle}">${escapeHtml(text)}</p>`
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
  /** The last day they have it (C9-12), `null` or absent for no end. */
  until?: string | null
  /** The project's link: `https://app.katibstudio.com/?project=<id>`. */
  link: string
  fromAddress: string
}

export function buildInvitationEmail(input: InvitationEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  const subject = strings.shared(input.sharerName)
  const note = input.note.trim()
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const until = input.until ? strings.until(dayWordsIn(input.lang, null).day(input.until)) : null
  const text = [subject, input.projectName, ...(until ? [until] : []), ...(note ? [note] : []), `${strings.open}: ${input.link}`].join('\n\n') + '\n'
  const html = page(input.lang, subject, [
    plain(`${subject}.`),
    ownText(input.projectName, 'font-size:20px;font-weight:bold;'),
    ...(until ? [plain(until)] : []),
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
  /** What the person wrote to go with the request (S-12); empty or absent for none. */
  note?: string
}

export function buildAccessRequestEmail(input: AccessRequestEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  const toEdit = input.asking === 'edit'
  const subject = (toEdit ? strings.askedToEdit : strings.asked)(input.requesterName, input.projectName)
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const lead = (toEdit ? strings.askedToEditLead : strings.askedLead)(input.requesterName, input.requesterEmail)
  const note = (input.note ?? '').trim()
  const text = [lead, input.projectName, ...(note ? [note] : []), strings.answer, `${strings.open}: ${input.link}`].join('\n\n') + '\n'
  const html = page(input.lang, subject, [
    plain(lead),
    ownText(input.projectName, 'font-size:20px;font-weight:bold;'),
    ...(note ? [ownText(note, `border-${input.lang === 'ar' ? 'right' : 'left'}:3px solid #d0d0d0;padding-${input.lang === 'ar' ? 'right' : 'left'}:12px;`)] : []),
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

/** Why a comment's email came to its reader, the strongest first (S-9). */
export type CommentEmailReason = 'question' | 'mention' | 'reply' | 'suggestion' | 'comment'

export interface CommentEmailItem {
  reason: CommentEmailReason
  /** Who wrote it, as the others see that person. */
  authorName: string
  /** The passage the comment is on. */
  quote: string
  /** What was written: the comment, or the reply. */
  text: string
  /** For a question (C9-7): the day it is wanted by. */
  by?: string | null
  /** For a reply: the comment it answers; `null` for a new comment. */
  thread: { authorName: string; text: string } | null
  /** The project's link naming the comment, and the same with its Reply field open. */
  openLink: string
  replyLink: string
}

export interface CommentEmailInput {
  to: string
  lang: EmailLang
  projectName: string
  /** The project's link, for its name (Google's chip, row 5). */
  projectLink: string
  /** One or more comments and replies from one wait, oldest first. */
  items: readonly CommentEmailItem[]
  /** Remind (C9-7): who pressed it, about the one question in `items`. */
  reminder?: string
  /** The studio's Notifications (`?notifications`), for "Notification settings" at the foot. */
  notificationsLink: string
  fromAddress: string
}

/** Google's subject shortens the file's name and the comment "..." when long; 50 characters is
 *  the studio's measure (the record gives none). Line breaks become spaces: a subject is one line. */
const SUBJECT_PART_MAX = 50

function oneLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function clipped(text: string): string {
  const line = oneLine(text)
  if (line.length <= SUBJECT_PART_MAX) return line
  const cut = line.slice(0, SUBJECT_PART_MAX)
  const space = cut.lastIndexOf(' ')
  return `${(space > SUBJECT_PART_MAX / 2 ? cut.slice(0, space) : cut).trimEnd()}...`
}

/** The email about comments and replies in a shared project (S-9, S-15; see the file head). */
export function buildCommentEmail(input: CommentEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  // A suggestion's item holds what it takes away and what it adds, said as its card says them,
  // without the spaces at either end (`SuggestionLine`).
  const quoted = (words: string): string => words.trim() || words
  const items = input.items.map((item) => (item.reason === 'suggestion' ? { ...item, quote: '', text: strings.suggestion(quoted(item.quote), quoted(item.text)) } : item))
  const first = items[0]!
  const authors = [...new Set(items.map((item) => oneLine(item.authorName)))]
  // One new comment: Google's own email. Anything more: Figma's grouped one.
  const alone = items.length === 1 && first.thread === null
  const project = oneLine(input.projectName)
  const subject = alone ? `${clipped(project)} - ${clipped(first.text)}` : strings.newIn(items.length, project)
  const heading = alone
    ? input.reminder !== undefined
      ? strings.waiting(oneLine(input.reminder))
      : first.reason === 'question'
        ? strings.askedYou(authors[0]!)
        : first.reason === 'mention'
          ? strings.mentioned(authors[0]!)
          : first.reason === 'suggestion'
            ? strings.suggested(authors[0]!, project)
        : strings.added(authors[0]!, project)
    : authors.length === 1
      ? strings.newFrom(items.length, authors[0]!)
      : strings.newIn(items.length, project)
  const from: EmailSenderAddress = { name: alone ? `${oneLine(input.reminder ?? authors[0]!)} (${strings.senderName})` : strings.senderName, email: input.fromAddress }
  const side = input.lang === 'ar' ? 'right' : 'left'
  const quoteStyle = `border-${side}:3px solid #d0d0d0;padding-${side}:12px;color:#555555;`
  const linkStyle = 'color:#1a1a1a;font-family:Arial,Helvetica,sans-serif;font-size:16px;'
  const nameLine = (name: string, isNew: boolean) =>
    `<p style="margin:0 0 4px 0;"><span dir="auto" style="unicode-bidi:isolate;font-weight:bold;">${escapeHtml(name)}</span>` +
    (isNew ? `&nbsp;&nbsp;<span style="font-size:13px;color:#555555;">${escapeHtml(strings.isNew)}</span>` : '') +
    `</p>`
  const chip = `<p style="margin:0 0 16px 0;"><a href="${escapeHtml(input.projectLink)}" dir="${dirOfText(project)}" style="unicode-bidi:isolate;color:#1a1a1a;font-size:20px;font-weight:bold;">${escapeHtml(project)}</a></p>`
  // The day as the calendar writes it in the reader's language (`posts.ts`).
  const dayLine = (item: CommentEmailItem) => (item.by ? strings.by(dayWordsIn(input.lang, null).day(item.by)) : null)
  // Microsoft's mention email opens with the file's name, then "[Name] mentioned you".
  const top = alone && (first.reason === 'mention' || first.reason === 'question') ? [chip, plain(heading)] : [plain(heading), chip]
  const blocks = items.map(
    (item) =>
      (item.quote ? ownText(strings.quoted(item.quote), quoteStyle) : '') +
      (item.thread ? nameLine(item.thread.authorName, false) + ownText(item.thread.text) : '') +
      nameLine(item.authorName, input.reminder === undefined) +
      ownText(item.text) +
      (dayLine(item) === null ? '' : plain(dayLine(item)!)) +
      `<p style="margin:0 0 24px 0;"><a href="${escapeHtml(item.replyLink)}" style="${BUTTON_STYLE}">${escapeHtml(strings.reply)}</a>` +
      `&nbsp;&nbsp;<a href="${escapeHtml(item.openLink)}" style="${linkStyle}">${escapeHtml(strings.open)}</a></p>`,
  )
  const foot =
    `<p style="margin:24px 0 0 0;font-size:13px;">` +
    `<a href="${escapeHtml(input.notificationsLink)}" style="color:#555555;">${escapeHtml(strings.notificationSettings)}</a></p>`
  const html = page(input.lang, subject, [...top, ...blocks, foot], null)
  const text =
    [
      heading,
      `${project}: ${input.projectLink}`,
      ...items.map((item) =>
        [
          ...(item.quote ? [strings.quoted(item.quote)] : []),
          ...(item.thread ? [item.thread.authorName, item.thread.text] : []),
          input.reminder === undefined ? `${item.authorName} · ${strings.isNew}` : item.authorName,
          item.text,
          ...(dayLine(item) === null ? [] : [dayLine(item)!]),
          `${strings.reply}: ${item.replyLink}`,
          `${strings.open}: ${item.openLink}`,
        ].join('\n'),
      ),
      `${strings.notificationSettings}: ${input.notificationsLink}`,
    ].join('\n\n') + '\n'
  return { from, to: input.to, subject, text, html }
}
