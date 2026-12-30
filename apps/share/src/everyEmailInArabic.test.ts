/**
 * EVERY EMAIL, MADE FROM ARABIC WRITING AND READ BACK (ADR 0243, "What holds it"; the owner, 2026-12-30:
 * "not only fix the arabic but ensure they never happen again"). The census of files is the studio's
 * `everyFileInArabic.test.ts`; this is the same for what the server sends.
 *
 * Every function here that builds an email is asked for by its name, so a new one fails until it is made below,
 * and then is read as the rest are.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { isBare, latinIn, linesOfMarkup, linesOfText, waysRound } from '../../../packages/core/src/testSupport/readBack'
import type { OutgoingEmail } from './email'
import { buildAccessRequestEmail, buildCommentEmail, buildInvitationEmail, buildOwnershipEmail, type CommentEmailReason } from './sharingEmails'
import { buildSignInCodeEmail, type EmailLang } from './signInCodeEmail'

type Written = 'ar' | 'latin'
/** In Latin letters every word a person wrote begins with Q, so theirs are told from ours. */
const WORDS = {
  ar: { person: 'مها الطيب', other: 'سالم الأمين', project: 'مقياس النهر', quote: 'النهر ارتفع مقدار الثلث', lines: ['لم يخبر أحد أهل البلدة.', 'عادوا في مايو، وكان الباب مغلقًا.'] },
  latin: { person: 'Qasim Qadi', other: 'Qamar Qarib', project: 'Qalam Qasr', quote: 'Qasr Qahwa Qamar', lines: ['Qadim Qalam Qitar.', 'Qahwa Qarib, Qasr Qadim.'] },
} as const
const SENT = { to: 'sam@example.com', fromAddress: 'no-reply@katibstudio.com' } as const
const LINK = 'https://app.katibstudio.com/?project=abc'

const REASONS: Readonly<Record<CommentEmailReason, true>> = { question: true, mention: true, reply: true, suggestion: true, comment: true }

/** Every email by the function that builds it, in each of the forms it has. */
const MADE: Readonly<Record<string, (lang: EmailLang, written: Written) => OutgoingEmail[]>> = {
  buildSignInCodeEmail: (lang) => [buildSignInCodeEmail({ ...SENT, lang, code: '123456' })],
  buildInvitationEmail: (lang, written) => {
    const w = WORDS[written]
    return [buildInvitationEmail({ ...SENT, lang, link: LINK, sharerName: w.person, projectName: w.project, note: w.lines.join('\n'), until: '2027-03-14' })]
  },
  buildAccessRequestEmail: (lang, written) => {
    const w = WORDS[written]
    return (['edit', 'access'] as const).map((asking) => buildAccessRequestEmail({ ...SENT, lang, link: LINK, asking, requesterName: w.person, requesterEmail: 'q@example.com', projectName: w.project, note: w.lines.join('\n') }))
  },
  buildOwnershipEmail: (lang, written) => [buildOwnershipEmail({ ...SENT, lang, link: LINK, ownerName: WORDS[written].person, projectName: WORDS[written].project })],
  buildCommentEmail: (lang, written) => {
    const w = WORDS[written]
    const item = (reason: CommentEmailReason, authorName: string = w.person) => ({ reason, authorName, quote: w.quote, text: w.lines.join('\n'), thread: reason === 'reply' ? { authorName: w.other, text: w.lines[0] } : null, openLink: LINK, replyLink: LINK, by: '2027-03-14', page: w.project, holds: [w.quote, w.project] })
    const email = (items: ReturnType<typeof item>[], reminder?: string) => buildCommentEmail({ ...SENT, lang, projectName: w.project, projectLink: LINK, notificationsLink: LINK, items, ...(reminder && { reminder }) })
    const reasons = Object.keys(REASONS) as CommentEmailReason[]
    return [...reasons.map((reason) => email([item(reason)])), email([item('question')], w.person), email([item('question'), item('question', w.other), item('question')], w.person), email(reasons.map((reason) => item(reason))), email([item('comment'), item('reply', w.other)])]
  },
}

const linesOf = ({ subject, text, html }: OutgoingEmail): string[] => [subject, ...linesOfText(text), ...linesOfMarkup(html)]
const LANGUAGES: readonly (readonly [Written, EmailLang])[] = [['ar', 'ar'], ['ar', 'en'], ['latin', 'ar'], ['latin', 'en']]

it('knows every function that builds an email', () => {
  const built = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter((path) => path.endsWith('.ts') && !path.endsWith('.test.ts'))
    .flatMap((path) => [...readFileSync(`src/${path}`, 'utf8').matchAll(/^export (?:async )?(?:function|const) (\w+)[^\n]*: OutgoingEmail\b/gm)].map(([, name]) => name!))
  expect(built.sort(), 'make a new one in `MADE`').toEqual(Object.keys(MADE).sort())
})

describe.each(Object.entries(MADE).map(([name, make]) => ({ name, make })))('$name', ({ make }) => {
  it('has no English in it in Arabic but an address', () => {
    expect(make('ar', 'ar').flatMap(linesOf).filter((line) => latinIn(line, [/https?:\S+/g, /\S+@\S+/g]).length > 0)).toEqual([])
  })

  it('keeps what people wrote apart from the sentence round it', () => {
    expect(make('ar', 'latin').flatMap(linesOf).filter((line) => isBare(line, /\bQ\p{L}+(?:[^\p{L}]+Q\p{L}+)*/u, /\p{Script=Arabic}/u))).toEqual([])
    expect(make('en', 'ar').flatMap(linesOf).filter((line) => isBare(line, /\p{Script=Arabic}+/u, /\p{Script=Latin}{2,}/u))).toEqual([])
  })

  it('says a sentence of ours its own way in the subject, and closes what it sets apart', () => {
    for (const [written, lang] of LANGUAGES)
      for (const { subject } of make(lang, written)) {
        expect((subject.match(/[\u2066-\u2068]/g) ?? []).length, subject).toBe((subject.match(/\u2069/g) ?? []).length)
        // `\u2066` and `\u2067` set a way for somebody's words; one of ours inside runs as the email does.
        expect(subject.match(/[\u2066\u2067][^\u2069]*[\u2066-\u2068]/)).toBeNull()
      }
  })

  it.each(LANGUAGES)('gives each block of a person’s words its own way and its own edge: %s in %s', (written, lang) => {
    const way = written === 'ar' ? 'rtl' : 'ltr'
    for (const { html } of make(lang, written)) {
      for (const line of WORDS[written].lines) expect(waysRound(html.slice(html.indexOf('<body')), line).filter((dir) => dir !== way), line).toEqual([])
      expect(html).toContain(`<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">`)
    }
  })

  // A verb would have to know whether she is a woman: «شاركت مها» and «شارك سالم».
  it('says in Arabic what came and from whom, never what the person did', () => {
    const { person, other } = WORDS.ar
    const before = make('ar', 'ar').flatMap(linesOf).flatMap((line) => [person, other].flatMap((name) => (line.includes(name) ? [line.slice(0, line.indexOf(name)).replace(/[\u2066-\u2069]/g, '').trim()] : [])))
    expect(before.filter((words) => words !== '' && !/(^|\s)من$/.test(words))).toEqual([])
  })
})

it.each(['ar', 'en'] as const)('keeps the order of a line in the other language, in an email in %s', (lang) => {
  const { html } = buildInvitationEmail({ ...SENT, lang, link: LINK, sharerName: WORDS.ar.person, projectName: WORDS.ar.project, note: `${WORDS.ar.lines[0]}\nQadim is late!` })
  expect(waysRound(html, WORDS.ar.lines[0])).toEqual(['rtl'])
  expect(waysRound(html, 'Qadim is late!')).toEqual(['ltr'])
})
