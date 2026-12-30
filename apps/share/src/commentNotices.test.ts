/**
 * Comment emails (S-9, S-15): who is emailed about a comment or a reply, under each of the three
 * choices; never the person who wrote it; everything for one reader in one email, whoever wrote
 * it; the email in Google's form for one comment and Figma's for more, in English and in Arabic;
 * and the mailer over the real SQL of `projectsStore.ts` on
 * `node:sqlite`, sending through a recording sender. The object's side (a notice kept, sent once
 * after the wait) is in `projectNotices.test.ts`.
 */

import { describe, expect, it, vi } from 'vitest'
import type { ProjectRole, RecordOp, RecordState } from '@katib/core/sharedProject'
import { canvasSchema } from '@katib/core/canvasSchema'
import { suggestionValue } from '@katib/core/sharedProject/suggestions'
import { commentNoticesFor, emailsFor, readCommentNotice, recipientsOf, suggestionNoticesFor, type CommentNotice, type NoticeAudience } from './commentNotices'
import { commentLink, CommentNoticeMailer, notificationsLink } from './commentNoticeMailer'
import { RecordingEmailSender } from './email'
import { DEFAULT_NOTICE_SETTING, readNoticeSetting, type NoticeChoice, type NoticeSetting } from './noticeSettings'
import { D1NoticeStore } from './projectsStore'
import { buildCommentEmail } from './sharingEmails'
import { loggedText } from './testSupport/loggedText'
import { insertMember, insertProject, insertUser } from './testSupport/projectFixtures'
import { d1OverSqlite, loadDatabaseSync, migratedSqlite } from './testSupport/sqliteD1'

const DatabaseSync = await loadDatabaseSync()
const AT = 1_790_000_000_000
const STUDIO = 'https://app.katibstudio.com'
const ana = { id: 'ana', name: 'Ana' }
const ben = { id: 'ben', name: 'Ben' }

const live = (properties: Record<string, unknown>): RecordState => ({ deleted: false, properties })

function comment(extra: Record<string, unknown> = {}): Record<string, unknown> {
  return { id: 'c1', documentId: 'd1', body: 'Check this', anchor: { quote: 'the opening line' }, author: ana, state: 'open', ...extra }
}

function notice(extra: Partial<CommentNotice> = {}): CommentNotice {
  return {
    kind: 'comment',
    commentId: 'c1',
    replyId: null,
    page: 'd1',
    authorId: 'ana',
    authorName: 'Ana',
    quote: 'the opening line',
    text: 'Check this',
    mentions: [],
    asked: null,
    by: null,
    participants: [],
    thread: null,
    at: AT,
    ...extra,
  }
}

/** A project's people and what each chose (anyone not listed made no choice). */
function audience(members: Record<string, ProjectRole>, choices: Record<string, NoticeChoice> = {}, generalAccess: NoticeAudience['generalAccess'] = 'off'): NoticeAudience {
  return {
    members: new Map(Object.entries(members)),
    generalAccess,
    now: AT,
    sees: (only) => only === null,
    settingOf: (userId) => (choices[userId] ? { choice: choices[userId]!, lang: 'en' } : DEFAULT_NOTICE_SETTING),
  }
}

describe('what a change adds (S-9)', () => {
  const create = (properties: Record<string, unknown>): RecordOp => ({ op: 'create', collection: 'comments', id: 'd1:c1', properties })
  const set = (properties: Record<string, unknown>): RecordOp => ({ op: 'set', collection: 'comments', id: 'd1:c1', properties })

  it('a comment created in its sender\'s own name, with whom it mentions', () => {
    const [found, ...rest] = commentNoticesFor(create(comment({ mentions: [ben, ben] })), undefined, { userId: 'ana', name: 'Ana' }, AT)
    expect(rest).toEqual([])
    expect(found).toEqual(notice({ mentions: ['ben'] }))
  })

  it('a question, with whom it is for and its day (C9-7), and no email about one changed later', () => {
    const asked = comment({ for: ben, by: '2026-12-20' })
    expect(commentNoticesFor(create(asked), undefined, { userId: 'ana', name: 'Ana' }, AT)).toEqual([notice({ asked: 'ben', by: '2026-12-20' })])
    // Somebody outside the project is a name alone, and a day that is no day is none.
    expect(commentNoticesFor(create(comment({ for: { name: 'Yusuf' }, by: 'Thursday' })), undefined, { userId: 'ana', name: 'Ana' }, AT)).toEqual([notice()])
    expect(commentNoticesFor(set({ for: ben }), live(comment()), { userId: 'ana', name: 'Ana' }, AT)).toEqual([])
  })

  it('not a comment that comes back in someone else\'s name or nobody\'s, or one deleted before', () => {
    expect(commentNoticesFor(create(comment()), undefined, { userId: 'ben', name: 'Ben' }, AT)).toEqual([])
    expect(commentNoticesFor(create(comment({ author: undefined })), undefined, { userId: 'ana', name: 'Ana' }, AT)).toEqual([])
    expect(commentNoticesFor(create(comment()), { deleted: true }, { userId: 'ana', name: 'Ana' }, AT)).toEqual([])
    expect(commentNoticesFor({ op: 'create', collection: 'takes', id: 't', properties: comment() }, undefined, { userId: 'ana', name: 'Ana' }, AT)).toEqual([])
  })

  it('a new reply, with the comment\'s author and everyone who replied before', () => {
    const cam = { id: 'cam', name: 'Cam' }
    const before = live(comment({ 'reply:r0': { id: 'r0', body: 'First', author: cam }, 'reply:gone': null }))
    const reply = { id: 'r1', body: 'Agreed', author: ben, mentions: [cam] }
    expect(commentNoticesFor(set({ 'reply:r1': reply }), before, { userId: 'ben', name: 'Ben' }, AT)).toEqual([
      notice({ kind: 'reply', replyId: 'r1', authorId: 'ben', authorName: 'Ben', text: 'Agreed', mentions: ['cam'], participants: ['ana', 'cam'], thread: { authorName: 'Ana', text: 'Check this' } }),
    ])
  })

  it('not a reply changed or removed, or one in someone else\'s name, or any other change', () => {
    const before = live(comment({ 'reply:r1': { id: 'r1', body: 'Agreed', author: ben } }))
    expect(commentNoticesFor(set({ 'reply:r1': { id: 'r1', body: 'Agreed!', author: ben } }), before, { userId: 'ben', name: 'Ben' }, AT)).toEqual([])
    expect(commentNoticesFor(set({ 'reply:r1': null }), before, { userId: 'ben', name: 'Ben' }, AT)).toEqual([])
    expect(commentNoticesFor(set({ 'reply:r2': { id: 'r2', body: 'Hi', author: ana } }), before, { userId: 'ben', name: 'Ben' }, AT)).toEqual([])
    expect(commentNoticesFor(set({ state: 'resolved' }), before, { userId: 'ana', name: 'Ana' }, AT)).toEqual([])
  })

  it('reads back only a notice kept whole, and one kept before S-15 with no thread', () => {
    expect(readCommentNotice(JSON.parse(JSON.stringify(notice())))).toEqual(notice())
    const replying = notice({ kind: 'reply', replyId: 'r1', thread: { authorName: 'Ana', text: 'Check this' } })
    expect(readCommentNotice(JSON.parse(JSON.stringify(replying)))).toEqual(replying)
    const { thread: _thread, asked: _asked, by: _by, ...older } = replying
    expect(readCommentNotice(older)).toEqual({ ...replying, thread: null })
    expect(readCommentNotice({ ...notice(), mentions: [1] })).toBeNull()
    expect(readCommentNotice('x')).toBeNull()
  })
})

describe('who is emailed (S-9)', () => {
  const people = { own: 'owner', ed: 'editor', com: 'commenter', view: 'viewer', ana: 'editor', ben: 'commenter' } as const

  it('a new comment: everyone in the project who chose "All comments", whatever their role, never its author (S-15)', () => {
    const everyoneAll = audience(people, { own: 'all', ed: 'all', com: 'all', view: 'all', ana: 'all' })
    expect([...recipientsOf(notice(), everyoneAll)]).toEqual([['own', 'comment'], ['ed', 'comment'], ['com', 'comment'], ['view', 'comment']])
    // Someone in only by the link is not "in the project": they are reached by a mention alone.
    expect([...recipientsOf(notice(), audience({ own: 'owner' }, { own: 'all', stranger: 'all' }, 'commenter'))]).toEqual([['own', 'comment']])
    // The default, "Replies and mentions", and "None": nothing for a comment that is neither.
    expect(recipientsOf(notice(), audience(people)).size).toBe(0)
    expect(recipientsOf(notice(), audience(people, { own: 'none', ed: 'replies' })).size).toBe(0)
  })

  it('a question: the person it is for, as one mentioned, and the question is the reason (C9-7)', () => {
    expect([...recipientsOf(notice({ asked: 'ben', mentions: ['ben'] }), audience(people))]).toEqual([['ben', 'question']])
    expect(recipientsOf(notice({ asked: 'ben' }), audience(people, { ben: 'none' })).size).toBe(0)
  })

  it('a mention: the person mentioned, unless they chose "None" or have no access', () => {
    const mentioning = notice({ mentions: ['ben', 'view', 'stranger', 'ana'] })
    expect([...recipientsOf(mentioning, audience(people))]).toEqual([['ben', 'mention'], ['view', 'mention']])
    expect([...recipientsOf(mentioning, audience(people, { ben: 'none' }))]).toEqual([['view', 'mention']])
    // Someone in only by the link has access, and hears of it.
    expect([...recipientsOf(notice({ mentions: ['stranger'] }), audience(people, {}, 'commenter'))]).toEqual([['stranger', 'mention']])
  })

  it('a reply: whoever wrote the comment and replied before, and the strongest reason for each', () => {
    const reply = notice({ kind: 'reply', replyId: 'r2', authorId: 'ben', authorName: 'Ben', participants: ['ana', 'ben', 'com'], mentions: ['com'] })
    const found = recipientsOf(reply, audience(people, { own: 'all' }))
    expect([...found]).toEqual([['com', 'mention'], ['ana', 'reply']])
    expect(found.has('ben')).toBe(false) // never the person who wrote it
    expect(found.has('own')).toBe(false) // "All comments" is new comments; this is a reply
    expect([...recipientsOf(reply, audience(people, { ana: 'none', com: 'none' }))]).toEqual([])
  })

  it('puts everything for one reader in one email, whoever wrote it, in order (S-15)', () => {
    const first = notice({ commentId: 'c1', mentions: ['ben'], at: AT })
    const second = notice({ commentId: 'c2', text: 'And this', at: AT + 60_000 })
    const byBen = notice({ commentId: 'c3', authorId: 'ben', authorName: 'Ben', at: AT + 1000 })
    const planned = emailsFor([second, byBen, first], audience(people, { ed: 'all', ben: 'all' }))
    expect(planned.map((email) => [email.to, email.items.map((item) => [item.notice.commentId, item.reason])])).toEqual([
      ['ben', [['c1', 'mention'], ['c2', 'comment']]],
      ['ed', [['c1', 'comment'], ['c3', 'comment'], ['c2', 'comment']]],
    ])
    // Ben's own comment never comes back to him.
    expect(planned.find((email) => email.to === 'ben')!.items.some((item) => item.notice.authorId === 'ben')).toBe(false)
  })
})

describe('the comment email (S-9, S-15)', () => {
  const item = (
    reason: 'question' | 'mention' | 'reply' | 'comment',
    text = 'Check this',
    extra: Partial<{ by: string; authorName: string; thread: { authorName: string; text: string } | null }> = {},
  ) => ({
    reason,
    authorName: 'Ana',
    quote: 'the opening line',
    text,
    thread: null,
    openLink: commentLink(STUDIO, 'p 1', 'c1'),
    replyLink: commentLink(STUDIO, 'p 1', 'c1', true),
    ...extra,
  })
  const email = (lang: 'en' | 'ar', items: ReturnType<typeof item>[], projectName = 'Episode 12') =>
    buildCommentEmail({
      to: 'ben@example.com',
      lang,
      projectName,
      projectLink: `${STUDIO}/?project=p%201`,
      items,
      notificationsLink: notificationsLink(STUDIO),
      fromAddress: 'no-reply@katibstudio.com',
    })

  it('names the comment in the project\'s link, and the Notifications window at the foot', () => {
    expect(commentLink(STUDIO, 'p 1', 'c/1')).toBe(`${STUDIO}/?project=p%201&comment=c%2F1`)
    expect(commentLink(STUDIO, 'p1', 'c1', true)).toBe(`${STUDIO}/?project=p1&comment=c1&reply=1`)
    expect(notificationsLink(`${STUDIO}/`)).toBe(`${STUDIO}/?notifications`)
  })

  it('one comment, in Google\'s form: from the person, "[project] - [comment]", "added a comment to"', () => {
    const one = email('en', [item('comment', 'And <this>')])
    expect(one.from).toEqual({ name: 'Ana (Katib Studio)', email: 'no-reply@katibstudio.com' })
    expect(one.subject).toBe('Episode 12 - And <this>')
    expect(one.text).toContain('Ana added a comment to Episode 12\n\nEpisode 12: https://app.katibstudio.com/?project=p%201')
    expect(one.text).toContain(
      '“the opening line”\nAna · New\nAnd <this>\nReply: https://app.katibstudio.com/?project=p%201&comment=c1&reply=1\nOpen: https://app.katibstudio.com/?project=p%201&comment=c1',
    )
    expect(one.text).toContain('Notification settings: https://app.katibstudio.com/?notifications')
    expect(one.html).toContain('<html lang="en" dir="ltr">')
    expect(one.html).toContain('And &lt;this&gt;')
    expect(one.html).toContain('>New</span>')
    expect(one.html).toContain('>Reply</a>')
    expect(one.html).toContain('href="https://app.katibstudio.com/?project=p%201&amp;comment=c1"')
    expect(one.html).toContain('>Notification settings</a>')
    // A mention: Microsoft's "[name] mentioned you", under the project's name.
    const mention = email('en', [item('mention')])
    expect(mention.subject).toBe('Episode 12 - Check this')
    expect(mention.text.startsWith('Ana mentioned you\n')).toBe(true)
    expect(mention.html.indexOf('>Episode 12</a>')).toBeLessThan(mention.html.indexOf('Ana mentioned you'))
  })

  it('a question: "[name] asked you" with its day, and Remind\'s "is waiting for your answer" (C9-7)', () => {
    const asked = email('en', [item('question', 'Is it true?', { by: '2026-12-20' })])
    expect(asked.text).toMatch(/^Ana asked you\n/)
    expect(asked.text).toContain('Is it true?\nBy Sunday, December 20\nReply: ')
    expect(email('ar', [item('question', 'هل هذا صحيح؟', { by: '2026-12-20' })]).text).toContain('سؤال لك من \u2068Ana\u2069')
  })

  it('a subject is one line, each part shortened with "..." when long', () => {
    const long = email('en', [item('comment', 'This line\nruns on and on well past the fifty characters a subject keeps of it')], 'A project whose name is also rather long, longer than fifty')
    expect(long.subject).toBe('A project whose name is also rather long, longer... - This line runs on and on well past the fifty...')
  })

  it('more than one comment, or a reply, in Figma\'s grouped form, each reply under its comment', () => {
    const two = email('en', [item('comment'), item('reply', 'Agreed', { thread: { authorName: 'Ben', text: 'Why here?' } })])
    expect(two.from.name).toBe('Katib Studio')
    expect(two.subject).toBe('2 new comments in Episode 12')
    expect(two.text.startsWith('2 new comments from Ana\n')).toBe(true)
    expect(two.text).toContain('“the opening line”\nBen\nWhy here?\nAna · New\nAgreed\n')
    const byTwo = email('en', [item('comment'), item('comment', 'Mine', { authorName: 'Ben' })])
    expect(byTwo.text.startsWith('2 new comments in Episode 12\n')).toBe(true)
    expect(email('en', [item('reply', 'Agreed', { thread: { authorName: 'Ben', text: 'Why here?' } })]).subject).toBe('1 new comment in Episode 12')
  })

  it('in Arabic, right to left, with the number\'s own plural', () => {
    const one = email('ar', [item('comment')], 'الحلقة ١٢')
    expect(one.from.name).toBe('Ana (استديو الكاتب)')
    expect(one.subject).toBe('الحلقة ١٢ - \u2068Check this\u2069')
    expect(one.text.startsWith('تعليق جديد من \u2068Ana\u2069 في الحلقة ١٢\n')).toBe(true)
    expect(one.text).toContain('“the opening line”\n\u2068Ana\u2069 · جديد\n')
    expect(one.html).toContain('<html lang="ar" dir="rtl">')
    expect(one.html).toContain('>جديد</span>')
    expect(one.html).toContain('>رد</a>')
    expect(one.html).toContain('>فتح</a>')
    expect(one.html).toContain('>إعدادات الإشعارات</a>')
    expect(email('ar', [item('mention')], 'P').text.startsWith('إشارة إليك من \u2068Ana\u2069\n')).toBe(true)
    const subjects = [1, 2, 3, 10, 11, 99, 100].map((count) => email('ar', Array.from({ length: count }, () => item('reply', 'Agreed', { thread: { authorName: 'Ben', text: 'Why?' } })), 'P').subject)
    expect(subjects).toEqual([
      'تعليق جديد في \u2068P\u2069',
      'تعليقان جديدان في \u2068P\u2069',
      '٣ تعليقات جديدة في \u2068P\u2069',
      '١٠ تعليقات جديدة في \u2068P\u2069',
      '١١ تعليقًا جديدًا في \u2068P\u2069',
      '٩٩ تعليقًا جديدًا في \u2068P\u2069',
      '١٠٠ تعليق جديد في \u2068P\u2069',
    ])
    expect(email('ar', [item('comment'), item('comment')], 'P').text.startsWith('تعليقان جديدان من \u2068Ana\u2069\n')).toBe(true)
  })
})

describe('a suggestion (S-17)', () => {
  const { nodes } = canvasSchema
  const doc = nodes.doc.create(null, [
    nodes.title.create(null, canvasSchema.text('Episode')),
    nodes.section.create({ id: 's1' }, [nodes.heading.create(null, canvasSchema.text('Open')), nodes.paragraph.create(null, canvasSchema.text('The cat sat.'))]),
  ])
  const value = suggestionValue({ id: 'ana:s1', by: 'ana', name: 'Ana', at: '2026-10-16T09:00:00.000Z' })
  const replaced = { doc: nodes.doc.create(null, [
    nodes.title.create(null, canvasSchema.text('Episode')),
    nodes.section.create({ id: 's1' }, [nodes.heading.create(null, canvasSchema.text('Open')), nodes.paragraph.create(null, [
      canvasSchema.text('The '),
      canvasSchema.text('cat', [canvasSchema.marks.deletion.create({ value })]),
      canvasSchema.text('dog', [canvasSchema.marks.insertion.create({ value })]),
      canvasSchema.text(' sat.'),
    ])]),
  ]) }

  it('is told once, when it first appears in its sender\'s name, with what it takes away and adds', () => {
    expect(suggestionNoticesFor(doc, replaced.doc, { userId: 'ana', name: 'Ana' }, AT, 'd1')).toEqual([
      expect.objectContaining({ kind: 'suggestion', commentId: 'ana:s1', authorId: 'ana', quote: 'cat', text: 'dog' }),
    ])
    expect(suggestionNoticesFor(replaced.doc, replaced.doc, { userId: 'ana', name: 'Ana' }, AT, 'd1')).toEqual([])
    expect(suggestionNoticesFor(doc, replaced.doc, { userId: 'ben', name: 'Ben' }, AT, 'd1')).toEqual([])
    expect(readCommentNotice(JSON.parse(JSON.stringify(suggestionNoticesFor(doc, replaced.doc, { userId: 'ana', name: 'Ana' }, AT, 'd1')[0])))).not.toBeNull()
  })

  it('goes to the owner unless they chose None, and to everyone who chose all comments', () => {
    const one = notice({ kind: 'suggestion', authorId: 'cam', quote: 'cat', text: 'dog' })
    expect([...recipientsOf(one, audience({ ana: 'owner', ben: 'editor', cam: 'commenter' })).entries()]).toEqual([['ana', 'suggestion']])
    expect([...recipientsOf(one, audience({ ana: 'owner', ben: 'editor', cam: 'commenter' }, { ben: 'all' })).entries()]).toEqual([['ana', 'suggestion'], ['ben', 'suggestion']])
    expect(recipientsOf(one, audience({ ana: 'owner', cam: 'commenter', dee: 'viewer' }, { dee: 'all' })).has('dee')).toBe(true)
    expect(recipientsOf(one, audience({ ana: 'owner', cam: 'commenter' }, { ana: 'none' })).size).toBe(0)
  })

  it('says the card\'s line, in English and in Arabic', () => {
    const items = [{ reason: 'suggestion' as const, authorName: 'Cam', quote: 'cat', text: 'dog', thread: null, openLink: 'o', replyLink: 'r' }]
    const input = { to: 'x', projectLink: 'p', notificationsLink: '', fromAddress: 'a' }
    const en = buildCommentEmail({ ...input, lang: 'en', projectName: 'Episode 12', items })
    expect(en.subject).toBe('Episode 12 - Replace: “cat” with “dog”')
    expect(en.text).toContain('Cam suggested edits in Episode 12')
    expect(en.text).not.toContain('“cat”\n')
    const ar = buildCommentEmail({ ...input, lang: 'ar', projectName: 'الحلقة ١٢', items: [{ ...items[0]!, quote: '' }] })
    expect(ar.text).toContain('تعديلات مقترحة من \u2068Cam\u2069 في الحلقة ١٢')
    expect(ar.text).toContain('إضافة: “\u2068dog\u2069”')
    // The words quoted without the spaces at their ends, which stay on the page.
    const spaced = [{ ...items[0]!, quote: '', text: ' Farmers sold less. ' }]
    expect(buildCommentEmail({ ...input, lang: 'en', projectName: 'Episode 12', items: spaced }).subject).toBe('Episode 12 - Add: “Farmers sold less.”')
    expect(buildCommentEmail({ ...input, lang: 'ar', projectName: 'الحلقة ١٢', items: [{ ...spaced[0]!, text: ' باع المزارعون أقل. ' }] }).text).toContain('إضافة: «باع المزارعون أقل.»')
  })
})

describe('the Notifications window\'s body (S-9)', () => {
  it('is one of the three choices, in English or Arabic', () => {
    expect(readNoticeSetting({ comments: 'all', lang: 'ar' })).toEqual<NoticeSetting>({ choice: 'all', lang: 'ar' })
    expect(readNoticeSetting({ comments: 'none' })).toEqual<NoticeSetting>({ choice: 'none', lang: 'en' })
    expect(readNoticeSetting({ comments: 'some' })).toBeNull()
    expect(readNoticeSetting({ comments: 'all', lang: 'fr' })).toBeNull()
    expect(readNoticeSetting({ comments: 'all', extra: 1 })).toBeNull()
    expect(readNoticeSetting(null)).toBeNull()
  })
})

describe.skipIf(!DatabaseSync)('the mailer, over the real tables (S-9)', () => {
  function build() {
    const sqlite = migratedSqlite(DatabaseSync!)
    const db = d1OverSqlite(sqlite)
    for (const id of ['own', 'ed', 'ben', 'stranger']) insertUser(sqlite, id)
    insertProject(sqlite, 'p1', 'own')
    insertMember(sqlite, 'p1', 'ed', 'editor')
    insertMember(sqlite, 'p1', 'ben', 'commenter')
    const store = new D1NoticeStore(db)
    const sender = new RecordingEmailSender()
    const mailer = new CommentNoticeMailer({ directory: store, emailSender: sender, emailFrom: 'no-reply@katibstudio.com', studioUrl: STUDIO })
    return { store, sender, mailer }
  }

  it('reads each person\'s choice, "Replies and mentions" in English for anyone who made none', async () => {
    const { store } = build()
    expect(await store.noticeSetting('ed')).toEqual(DEFAULT_NOTICE_SETTING)
    await store.setNoticeSetting('ed', { choice: 'all', lang: 'ar' }, AT)
    expect(await store.noticeSetting('ed')).toEqual({ choice: 'all', lang: 'ar' })
    await store.setNoticeSetting('ed', { choice: 'none', lang: 'en' }, AT + 1)
    expect(await store.noticeSetting('ed')).toEqual({ choice: 'none', lang: 'en' })
  })

  it('sends each reader their email, in the language they chose, and nothing to the author', async () => {
    const { store, sender, mailer } = build()
    await store.setNoticeSetting('own', { choice: 'all', lang: 'ar' }, AT)
    await store.setNoticeSetting('ed', { choice: 'all', lang: 'en' }, AT)
    await mailer.send('p1', [
      notice({ authorId: 'ben', authorName: 'ben', mentions: ['stranger'] }),
      notice({ commentId: 'c2', authorId: 'ben', authorName: 'ben', text: 'Second', at: AT + 1000 }),
    ], (only) => only === null)
    const sent = sender.sent.map((email) => [email.to, email.subject])
    expect(sent).toEqual([
      ['own@example.com', 'تعليقان جديدان في \u2068Project p1\u2069'],
      ['ed@example.com', '2 new comments in Project p1'],
    ])
    // The two comments in one email, each with its link.
    expect(sender.sent[1]!.text).toContain(`${STUDIO}/?project=p1&comment=c1`)
    expect(sender.sent[1]!.text).toContain(`${STUDIO}/?project=p1&comment=c2`)
  })

  it('sends nothing for a project that has left the server', async () => {
    const { sender, mailer } = build()
    await mailer.send('gone', [notice({ mentions: ['ben'] })], () => true)
    expect(sender.sent).toEqual([])
  })

  // G-3 (ADR 0240 §2): an email that does not go is one line in Workers Logs, with the project's
  // id, and never the address, the comment or the error's own message.
  it('logs each email that does not go, with the project and the error\'s code only', async () => {
    const { store, sender, mailer } = build()
    await store.setNoticeSetting('ed', { choice: 'all', lang: 'en' }, AT)
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const send = vi.spyOn(sender, 'send').mockRejectedValue(Object.assign(new Error('refused ed@example.com'), { code: 'E_SENDER_NOT_VERIFIED' }))
    try {
      await mailer.send('p1', [notice({ authorId: 'ben', authorName: 'ben', text: 'A private comment' })], () => true)
      expect(log).toHaveBeenCalledWith({ failure: 'comment-email', projectId: 'p1', name: 'Error', code: 'E_SENDER_NOT_VERIFIED' })
      const logged = loggedText(log.mock.calls)
      expect(logged).not.toContain('@')
      expect(logged).not.toContain('A private comment')
    } finally {
      send.mockRestore()
      log.mockRestore()
    }
  })
})
