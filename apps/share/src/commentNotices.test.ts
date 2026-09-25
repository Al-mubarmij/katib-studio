/**
 * Comment emails (S-9): who is emailed about a comment or a reply, under each of the three
 * choices; never the person who wrote it; one person's comments to one reader in one email; the
 * email in English and in Arabic; and the mailer over the real SQL of `projectsStore.ts` on
 * `node:sqlite`, sending through a recording sender. The object's side (a notice kept, sent once
 * after the wait) is in `projectNotices.test.ts`.
 */

import { describe, expect, it, vi } from 'vitest'
import type { ProjectRole, RecordOp, RecordState } from '@katib/core/sharedProject'
import { commentNoticesFor, emailsFor, readCommentNotice, recipientsOf, type CommentNotice, type NoticeAudience } from './commentNotices'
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
    authorId: 'ana',
    authorName: 'Ana',
    quote: 'the opening line',
    text: 'Check this',
    mentions: [],
    participants: [],
    at: AT,
    ...extra,
  }
}

/** A project's people and what each chose (anyone not listed made no choice). */
function audience(members: Record<string, ProjectRole>, choices: Record<string, NoticeChoice> = {}, generalAccess: NoticeAudience['generalAccess'] = 'off'): NoticeAudience {
  return {
    members: new Map(Object.entries(members)),
    generalAccess,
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
      notice({ kind: 'reply', replyId: 'r1', authorId: 'ben', authorName: 'Ben', text: 'Agreed', mentions: ['cam'], participants: ['ana', 'cam'] }),
    ])
  })

  it('not a reply changed or removed, or one in someone else\'s name, or any other change', () => {
    const before = live(comment({ 'reply:r1': { id: 'r1', body: 'Agreed', author: ben } }))
    expect(commentNoticesFor(set({ 'reply:r1': { id: 'r1', body: 'Agreed!', author: ben } }), before, { userId: 'ben', name: 'Ben' }, AT)).toEqual([])
    expect(commentNoticesFor(set({ 'reply:r1': null }), before, { userId: 'ben', name: 'Ben' }, AT)).toEqual([])
    expect(commentNoticesFor(set({ 'reply:r2': { id: 'r2', body: 'Hi', author: ana } }), before, { userId: 'ben', name: 'Ben' }, AT)).toEqual([])
    expect(commentNoticesFor(set({ state: 'resolved' }), before, { userId: 'ana', name: 'Ana' }, AT)).toEqual([])
  })

  it('reads back only a notice kept whole', () => {
    expect(readCommentNotice(JSON.parse(JSON.stringify(notice())))).toEqual(notice())
    expect(readCommentNotice({ ...notice(), mentions: [1] })).toBeNull()
    expect(readCommentNotice('x')).toBeNull()
  })
})

describe('who is emailed (S-9)', () => {
  const people = { own: 'owner', ed: 'editor', com: 'commenter', view: 'viewer', ana: 'editor', ben: 'commenter' } as const

  it('a new comment: the owner and editors who chose "All comments", never its author', () => {
    const everyoneAll = audience(people, { own: 'all', ed: 'all', com: 'all', view: 'all', ana: 'all' })
    expect([...recipientsOf(notice(), everyoneAll)]).toEqual([['own', 'comment'], ['ed', 'comment']])
    // The default, "Replies and mentions", and "None": nothing for a comment that is neither.
    expect(recipientsOf(notice(), audience(people)).size).toBe(0)
    expect(recipientsOf(notice(), audience(people, { own: 'none', ed: 'replies' })).size).toBe(0)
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

  it('puts one person\'s comments to one reader in one email, in order', () => {
    const first = notice({ commentId: 'c1', mentions: ['ben'], at: AT })
    const second = notice({ commentId: 'c2', text: 'And this', at: AT + 60_000 })
    const byBen = notice({ commentId: 'c3', authorId: 'ben', authorName: 'Ben', at: AT + 1000 })
    const planned = emailsFor([second, byBen, first], audience(people, { ed: 'all', ben: 'all' }))
    const toEd = planned.filter((email) => email.to === 'ed')
    expect(toEd.map((email) => [email.authorId, email.items.map((item) => item.notice.commentId)])).toEqual([
      ['ana', ['c1', 'c2']],
      ['ben', ['c3']],
    ])
    const toBen = planned.filter((email) => email.to === 'ben')
    // Ben's own comment never comes back to him; Ana's first mentions him, and her second, a
    // new comment, does not reach him: "All comments" is the owner's and the editors'.
    expect(toBen.map((email) => [email.authorId, email.items.map((item) => item.reason)])).toEqual([['ana', ['mention']]])
  })
})

describe('the comment email (S-9)', () => {
  const item = (reason: 'mention' | 'reply' | 'comment', text = 'Check this') => ({
    reason,
    quote: 'the opening line',
    text,
    openLink: commentLink(STUDIO, 'p 1', 'c1'),
    replyLink: commentLink(STUDIO, 'p 1', 'c1', true),
  })

  it('names the comment in the project\'s link, and the Notifications window at the foot', () => {
    expect(commentLink(STUDIO, 'p 1', 'c/1')).toBe(`${STUDIO}/?project=p%201&comment=c%2F1`)
    expect(commentLink(STUDIO, 'p1', 'c1', true)).toBe(`${STUDIO}/?project=p1&comment=c1&reply=1`)
    expect(notificationsLink(`${STUDIO}/`)).toBe(`${STUDIO}/?notifications`)
  })

  it('in English: who, what, the passage and the text, Reply and Open, and how to change these emails', () => {
    const email = buildCommentEmail({
      to: 'ben@example.com',
      lang: 'en',
      authorName: 'Ana',
      projectName: 'Episode 12',
      items: [item('comment'), item('reply', 'And <this>')],
      notificationsLink: notificationsLink(STUDIO),
      fromAddress: 'no-reply@katibstudio.com',
    })
    expect(email.subject).toBe('Ana replied on Episode 12')
    expect(email.from).toEqual({ name: 'Katib Studio', email: 'no-reply@katibstudio.com' })
    expect(email.text).toContain('“the opening line”\nCheck this\nReply: https://app.katibstudio.com/?project=p%201&comment=c1&reply=1\nOpen: https://app.katibstudio.com/?project=p%201&comment=c1')
    expect(email.text).toContain('To change which comment emails you get, open Notifications: https://app.katibstudio.com/?notifications')
    expect(email.html).toContain('<html lang="en" dir="ltr">')
    expect(email.html).toContain('And &lt;this&gt;')
    expect(email.html).toContain('>Reply</a>')
    expect(email.html).toContain('href="https://app.katibstudio.com/?project=p%201&amp;comment=c1"')
    expect(email.html).toContain('>Notifications</a>')
    const mention = buildCommentEmail({ to: 'x', lang: 'en', authorName: 'Ana', projectName: 'Episode 12', items: [item('comment'), item('mention')], notificationsLink: '', fromAddress: 'a' })
    expect(mention.subject).toBe('Ana mentioned you in Episode 12')
    expect(buildCommentEmail({ to: 'x', lang: 'en', authorName: 'Ana', projectName: 'Episode 12', items: [item('comment')], notificationsLink: '', fromAddress: 'a' }).subject).toBe(
      'Ana commented on Episode 12',
    )
  })

  it('in Arabic, right to left', () => {
    const email = buildCommentEmail({
      to: 'ben@example.com',
      lang: 'ar',
      authorName: 'Ana',
      projectName: 'الحلقة ١٢',
      items: [item('mention')],
      notificationsLink: notificationsLink(STUDIO),
      fromAddress: 'no-reply@katibstudio.com',
    })
    expect(email.subject).toBe('أشار إليك Ana في الحلقة ١٢')
    expect(email.from.name).toBe('استديو الكاتب')
    expect(email.html).toContain('<html lang="ar" dir="rtl">')
    expect(email.html).toContain('>رد</a>')
    expect(email.html).toContain('>فتح</a>')
    expect(email.html).toContain('>الإشعارات</a>')
    expect(buildCommentEmail({ to: 'x', lang: 'ar', authorName: 'Ana', projectName: 'P', items: [item('comment')], notificationsLink: '', fromAddress: 'a' }).subject).toBe('علّق Ana على P')
    expect(buildCommentEmail({ to: 'x', lang: 'ar', authorName: 'Ana', projectName: 'P', items: [item('reply')], notificationsLink: '', fromAddress: 'a' }).subject).toBe('ردّ Ana في P')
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
    ])
    const sent = sender.sent.map((email) => [email.to, email.subject])
    expect(sent).toEqual([
      ['own@example.com', 'علّق ben على Project p1'],
      ['ed@example.com', 'ben commented on Project p1'],
    ])
    // The two comments in one email, each with its link.
    expect(sender.sent[1]!.text).toContain(`${STUDIO}/?project=p1&comment=c1`)
    expect(sender.sent[1]!.text).toContain(`${STUDIO}/?project=p1&comment=c2`)
  })

  it('sends nothing for a project that has left the server', async () => {
    const { sender, mailer } = build()
    await mailer.send('gone', [notice({ mentions: ['ben'] })])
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
      await mailer.send('p1', [notice({ authorId: 'ben', authorName: 'ben', text: 'A private comment' })])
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
