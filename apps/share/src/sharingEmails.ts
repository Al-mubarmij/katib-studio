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
 * Every name, note and project name is the writer's own text and is escaped. A name inside one
 * of our sentences is set apart (`beside`), so it cannot turn the sentence round. What a person
 * wrote (a note, a passage, a comment) runs its own way from its own edge, in its own lines; a
 * project's name keeps the email's edge (ADR 0243 point 6). The link is the only address in
 * either email.
 *
 * An Arabic verb would have to know whether the person is a man or a woman, so the Arabic says
 * what came and from whom: «سؤال لك من مها».
 *
 * The Arabic is a first-pass Modern Standard translation and awaits the owner's native check,
 * as the studio's other Arabic catalogues do (ADR 0101, open-questions A12).
 */

import { beside, inQuotes } from '@katib/core/deliveredWords'
import { counted, listComma } from '@katib/core/listWords'
import { directionOfText } from '@katib/core/passageLanguage'
import { dayWordsIn } from '@katib/core/posts'
import type { EmailSenderAddress, OutgoingEmail } from './email'
import type { EmailLang } from './signInCodeEmail'

/** "[N] new comments" in Arabic, by the number's plural form. */
const arabicNewComments = (count: number): string =>
  counted(count, 'ar', { one: 'تعليق جديد', two: 'تعليقان جديدان', few: '{count} تعليقات جديدة', many: '{count} تعليقًا جديدًا', other: '{count} تعليق جديد' })

/** "[N] questions" in Arabic, the same way. */
const arabicQuestions = (count: number): string =>
  counted(count, 'ar', { one: 'سؤال', two: 'سؤالان', few: '{count} أسئلة', many: '{count} سؤالًا', other: '{count} سؤال' })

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
    allWaiting: (name: string, count: number) => `Reminder from ${name}: ${count} questions are waiting for your answer`,
    allWaitingIn: (count: number, project: string) => `${count} questions are waiting for your answer in ${project}`,
    by: (day: string) => `By ${day}`,
    holds: (pages: string) => `Holds up ${pages}`,
    until: (day: string) => `Until ${day}`,
    newFrom: (count: number, name: string) => `${count} new ${count === 1 ? 'comment' : 'comments'} from ${name}`,
    newIn: (count: number, project: string) => `${count} new ${count === 1 ? 'comment' : 'comments'} in ${project}`,
    isNew: 'New',
    suggested: (name: string, project: string) => `${name} suggested edits in ${project}`,
    // The card's own words (`reference/patterns/suggesting-edits.md` rows 20 to 22).
    suggestion: (removed: string, added: string) =>
      removed && added ? `Replace: ${removed} with ${added}` : added ? `Add: ${added}` : `Delete: ${removed}`,
    reply: 'Reply',
    notificationSettings: 'Notification settings',
    open: 'Open',
    dir: 'ltr',
    align: 'left',
  },
  ar: {
    senderName: 'استديو الكاتب',
    shared: (name: string) => `مشاركة جديدة من ${name}`,
    asked: (name: string, project: string) => `طلب من ${name} للوصول إلى ${project}`,
    askedLead: (name: string, email: string) => `طلب من ${name} (${email}) للوصول إلى هذا المشروع:`,
    askedToEdit: (name: string, project: string) => `طلب من ${name} لتعديل ${project}`,
    askedToEditLead: (name: string, email: string) => `طلب من ${name} (${email}) لتعديل هذا المشروع:`,
    answer: 'الرد من داخل المشروع، من «مشاركة».',
    owner: (name: string, project: string) => `طلب من ${name} لنقل ملكية ${project} إليك`,
    ownerLead: (name: string) => `طلب من ${name} لنقل ملكية هذا المشروع إليك:`,
    ownerAnswer: 'القبول أو الرفض من داخل المشروع.',
    added: (name: string, project: string) => `تعليق جديد من ${name} في ${project}`,
    mentioned: (name: string) => `إشارة إليك من ${name}`,
    askedYou: (name: string) => `سؤال لك من ${name}`,
    waiting: (name: string) => `سؤال من ${name} بانتظار ردّك`,
    allWaiting: (name: string, count: number) => `تذكير من ${name}: ${arabicQuestions(count)} بانتظار ردّك`,
    allWaitingIn: (count: number, project: string) => `${arabicQuestions(count)} بانتظار ردّك في ${project}`,
    by: (day: string) => `آخر موعد: ${day}`,
    holds: (pages: string) => `بانتظار ردّك أيضًا: ${pages}`,
    until: (day: string) => `حتى ${day}`,
    newFrom: (count: number, name: string) => `${arabicNewComments(count)} من ${name}`,
    newIn: (count: number, project: string) => `${arabicNewComments(count)} في ${project}`,
    isNew: 'جديد',
    suggested: (name: string, project: string) => `تعديلات مقترحة من ${name} في ${project}`,
    suggestion: (removed: string, added: string) =>
      removed && added ? `استبدال: ${removed} بـ ${added}` : added ? `إضافة: ${added}` : `حذف: ${removed}`,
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

const LINE_BREAK = /\r\n|[\n\r\u2028\u2029]/g

/** The way some words run, said outright: a mail program that does not know `auto` knows these. */
const wayOf = (text: string, lang: EmailLang) => directionOfText(text) ?? CATALOGUE[lang].dir

/** What a person wrote: its own way, from the edge it starts at, its lines as they were typed. `barred`
 *  puts the line of a quotation at that edge. */
function ownText(text: string, lang: EmailLang, barred = false, extraStyle = ''): string {
  const way = wayOf(text, lang)
  const side = way === 'rtl' ? 'right' : 'left'
  // A line in the other language keeps its own order, at the same edge.
  const lines = text.split(LINE_BREAK).map((line) => (wayOf(line, lang) === way || line.trim() === '' ? escapeHtml(line) : `<span dir="${wayOf(line, lang)}" style="unicode-bidi:isolate;">${escapeHtml(line)}</span>`))
  const bar = barred ? `border-${side}:3px solid #d0d0d0;padding-${side}:12px;` : ''
  return `<p dir="${way}" style="margin:0 0 16px 0;direction:${way};text-align:${side};${bar}${extraStyle}">${lines.join('<br>')}</p>`
}

/** The project's name, over the rest: it runs its own way and keeps the email's edge. */
const projectLine = (name: string, lang: EmailLang): string =>
  `<p dir="${wayOf(name, lang)}" style="margin:0 0 16px 0;text-align:${CATALOGUE[lang].align};unicode-bidi:isolate;font-size:20px;font-weight:bold;">${escapeHtml(name)}</p>`

/** A name in one of our sentences, set apart where it could turn it round (`plain` draws the marks as an element). */
const said = (name: string, lang: EmailLang): string => beside(oneLine(name), CATALOGUE[lang].dir)

function plain(text: string, lang: EmailLang): string {
  const apart = escapeHtml(text).replace(/\u2068([^\u2069]*)\u2069/g, (_whole, words: string) => `<span dir="${wayOf(words, lang)}" style="unicode-bidi:isolate;">${words}</span>`)
  return `<p style="margin:0 0 16px 0;">${apart}</p>`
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
  const subject = strings.shared(said(input.sharerName, input.lang))
  const note = input.note.trim()
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const until = input.until ? strings.until(dayWordsIn(input.lang, null).day(input.until)) : null
  const text = [subject, input.projectName, ...(until ? [until] : []), ...(note ? [note] : []), `${strings.open}: ${input.link}`].join('\n\n') + '\n'
  const html = page(input.lang, subject, [
    plain(`${subject}.`, input.lang),
    projectLine(input.projectName, input.lang),
    ...(until ? [plain(until, input.lang)] : []),
    ...(note ? [ownText(note, input.lang, true)] : []),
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
  const subject = (toEdit ? strings.askedToEdit : strings.asked)(said(input.requesterName, input.lang), said(input.projectName, input.lang))
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const lead = (toEdit ? strings.askedToEditLead : strings.askedLead)(said(input.requesterName, input.lang), said(input.requesterEmail, input.lang))
  const note = (input.note ?? '').trim()
  const text = [lead, input.projectName, ...(note ? [note] : []), strings.answer, `${strings.open}: ${input.link}`].join('\n\n') + '\n'
  const html = page(input.lang, subject, [
    plain(lead, input.lang),
    projectLine(input.projectName, input.lang),
    ...(note ? [ownText(note, input.lang, true)] : []),
    plain(strings.answer, input.lang),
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
  const subject = strings.owner(said(input.ownerName, input.lang), said(input.projectName, input.lang))
  const from: EmailSenderAddress = { name: strings.senderName, email: input.fromAddress }
  const lead = strings.ownerLead(said(input.ownerName, input.lang))
  const text = [lead, input.projectName, strings.ownerAnswer, `${strings.open}: ${input.link}`].join('\n\n') + '\n'
  const html = page(input.lang, subject, [
    plain(lead, input.lang),
    projectLine(input.projectName, input.lang),
    plain(strings.ownerAnswer, input.lang),
  ], input.link)
  return { from, to: input.to, subject, text, html }
}

/** Why a comment's email came to its reader, the strongest first (S-9). */
export type CommentEmailReason = 'question' | 'mention' | 'reply' | 'suggestion' | 'comment'

export interface CommentEmailItem {
  reason: CommentEmailReason
  /** Who wrote it, as the others see that person. */
  authorName: string
  /** For a reminder: the page it is on, by its title. */
  page?: string
  /** The passage the comment is on. */
  quote: string
  /** What was written: the comment, or the reply. */
  text: string
  /** For a question (C9-7): the day it is wanted by. */
  by?: string | null
  /** For a reminder: the pages that cannot be finished without the answer. */
  holds?: readonly string[]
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
  /** Remind (C9-7): who pressed it, about the questions in `items`. */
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
  const kept = `${(space > SUBJECT_PART_MAX / 2 ? cut.slice(0, space) : cut).trimEnd()}...`
  // Words set apart in our own sentence, a suggestion's, are closed again where it was cut.
  return kept + '\u2069'.repeat((kept.match(/\u2068/g)?.length ?? 0) - (kept.match(/\u2069/g)?.length ?? 0))
}

/** The email about comments and replies in a shared project (S-9, S-15; see the file head). */
export function buildCommentEmail(input: CommentEmailInput): OutgoingEmail {
  const strings = CATALOGUE[input.lang]
  // A suggestion's item holds what it takes away and what it adds, said as its card says them,
  // without the spaces at either end (`SuggestionLine`). That line is our sentence.
  const quoted = (words: string): string => words && inQuotes(words.trim() || words, (own) => beside(own, strings.dir))
  const inOwnWords = ({ reason, text }: CommentEmailItem) => (reason === 'suggestion' ? plain(text, input.lang) : ownText(text, input.lang))
  const items = input.items.map((item) => (item.reason === 'suggestion' ? { ...item, quote: '', text: strings.suggestion(quoted(item.quote), quoted(item.text)) } : item))
  const first = items[0]!
  const authors = [...new Set(items.map((item) => oneLine(item.authorName)))]
  const author = said(authors[0]!, input.lang)
  // One new comment: Google's own email. Anything more: Figma's grouped one.
  const alone = items.length === 1 && first.thread === null
  const project = oneLine(input.projectName)
  const subject = alone ? `${said(clipped(project), input.lang)} - ${first.reason === 'suggestion' ? clipped(first.text) : said(clipped(first.text), input.lang)}` : (input.reminder === undefined ? strings.newIn : strings.allWaitingIn)(items.length, said(project, input.lang))
  const heading = alone
    ? input.reminder !== undefined
      ? strings.waiting(said(input.reminder, input.lang))
      : first.reason === 'question'
        ? strings.askedYou(author)
        : first.reason === 'mention'
          ? strings.mentioned(author)
          : first.reason === 'suggestion'
            ? strings.suggested(author, said(project, input.lang))
        : strings.added(author, said(project, input.lang))
    : input.reminder !== undefined
      ? strings.allWaiting(said(input.reminder, input.lang), items.length)
      : authors.length === 1
      ? strings.newFrom(items.length, author)
      : strings.newIn(items.length, said(project, input.lang))
  const from: EmailSenderAddress = { name: alone || input.reminder !== undefined ? `${oneLine(input.reminder ?? authors[0]!)} (${strings.senderName})` : strings.senderName, email: input.fromAddress }
  const linkStyle = 'color:#1a1a1a;font-family:Arial,Helvetica,sans-serif;font-size:16px;'
  const nameLine = (name: string, isNew: boolean) =>
    `<p style="margin:0 0 4px 0;"><span dir="${wayOf(name, input.lang)}" style="unicode-bidi:isolate;font-weight:bold;">${escapeHtml(name)}</span>` +
    (isNew ? `&nbsp;&nbsp;<span style="font-size:13px;color:#555555;">${escapeHtml(strings.isNew)}</span>` : '') +
    `</p>`
  const chip = `<p style="margin:0 0 16px 0;"><a href="${escapeHtml(input.projectLink)}" dir="${wayOf(project, input.lang)}" style="unicode-bidi:isolate;color:#1a1a1a;font-size:20px;font-weight:bold;">${escapeHtml(project)}</a></p>`
  // The day as the calendar writes it in the reader's language (`posts.ts`).
  const holdsLine = ({ holds = [] }: CommentEmailItem) => (holds.length > 0 ? strings.holds(holds.map((title) => said(title, input.lang)).join(listComma(input.lang))) : null)
  const pageLine = (title: string) => `<p dir="${wayOf(title, input.lang)}" style="margin:0 0 8px 0;text-align:${strings.align};unicode-bidi:isolate;font-size:13px;color:#555555;">${escapeHtml(title)}</p>`
  const dayLine = (item: CommentEmailItem) => (item.by ? strings.by(dayWordsIn(input.lang, null).day(item.by)) : null)
  // Microsoft's mention email opens with the file's name, then "[Name] mentioned you".
  const top = input.reminder !== undefined || (alone && (first.reason === 'mention' || first.reason === 'question')) ? [chip, plain(heading, input.lang)] : [plain(heading, input.lang), chip]
  const blocks = items.map(
    (item) =>
      (item.page ? pageLine(oneLine(item.page)) : '') +
      (item.quote ? ownText(inQuotes(item.quote, (own) => own), input.lang, true, 'color:#555555;') : '') +
      (item.thread ? nameLine(item.thread.authorName, false) + ownText(item.thread.text, input.lang) : '') +
      nameLine(item.authorName, input.reminder === undefined) +
      inOwnWords(item) +
      (dayLine(item) === null ? '' : plain(dayLine(item)!, input.lang)) +
      (holdsLine(item) === null ? '' : plain(holdsLine(item)!, input.lang)) +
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
      `${said(project, input.lang)}: ${input.projectLink}`,
      ...items.map((item) =>
        [
          ...(item.page ? [oneLine(item.page)] : []),
          ...(item.quote ? [inQuotes(item.quote, (own) => own)] : []),
          ...(item.thread ? [item.thread.authorName, item.thread.text] : []),
          input.reminder === undefined ? `${said(item.authorName, input.lang)} · ${strings.isNew}` : item.authorName,
          item.text,
          ...(dayLine(item) === null ? [] : [dayLine(item)!]),
          ...(holdsLine(item) === null ? [] : [holdsLine(item)!]),
          `${strings.reply}: ${item.replyLink}`,
          `${strings.open}: ${item.openLink}`,
        ].join('\n'),
      ),
      `${strings.notificationSettings}: ${input.notificationsLink}`,
    ].join('\n\n') + '\n'
  return { from, to: input.to, subject, text, html }
}
