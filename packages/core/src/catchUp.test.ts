import { describe, expect, it } from 'vitest'
import { withAnswer } from './answers'
import { catchUp, changedSince, daysBetween, openQuestions, saidBack, withQuestion, type PageRead, type QuestionChange, type Reader } from './catchUp'
import { addCommentReply, addRangeComment, duplicateDocument, resolveRangeComment, type CommentAuthor, type StudioDocument } from './document'
import type { PageSuggestion } from './sharedProject/suggestions'

const REEM = { id: 'reem', name: 'Reem' }
const LINA = { id: 'lina', name: 'Lina' }
const HALA = { id: 'hala', name: 'Hala' }
const at = (day: number, hour = 9) => `2026-03-0${day}T0${hour}:00:00.000Z`

const page = (id = 'page', title = 'Page, Arabic'): StudioDocument => ({
  id,
  formatId: 'landing',
  status: 'draft',
  title,
  notes: '',
  createdAt: at(1),
  updatedAt: at(1),
  sections: [
    { id: 'head', title: 'Headline', body: 'ما نحمّصها إلا إذا طلبتها' },
    { id: 'price', title: 'Price', body: '89 ريالًا في الشهر' },
  ],
})

const ask = (doc: StudioDocument, id: string, change: QuestionChange, by: CommentAuthor | undefined = REEM, now = at(4), body = 'Has Maha agreed in writing?') =>
  withQuestion(addRangeComment(doc, 'price', 0, 2, body, { commentId: id, anchorId: `${id}-a`, now, ...(by ? { author: by } : {}) }), id, change)
const reply = (doc: StudioDocument, id: string, by: CommentAuthor, now: string, body = 'نعم') => addCommentReply(doc, id, body, { replyId: `${id}-${now}`, now, author: by })
const read = (...pages: StudioDocument[]): PageRead[] => pages.map((one) => ({ page: one, suggestions: [] }))
const EVERYBODY = new Set(['reem', 'lina', 'hala'])
const list = (reader: Reader, pages: PageRead[], members: ReadonlySet<string> | null = EVERYBODY) => {
  const { forYou, fromOthers } = catchUp(pages, reader, members)
  return { forYou: forYou.map(({ key }) => key), fromOthers: fromOthers.map(({ key }) => key) }
}
const asReem: Reader = { id: 'reem', edits: true }
const asLina: Reader = { id: 'lina', edits: false }
const alone: Reader = { id: null, edits: true }

describe('a question', () => {
  it('waits for whom it is for, comes back with a reply, and goes again with another', () => {
    const asked = ask(page(), 'q', { for: LINA, by: '2026-03-08' })
    expect(list(asLina, read(asked))).toEqual({ forYou: ['q'], fromOthers: [] })
    expect(list(asReem, read(asked))).toEqual({ forYou: [], fromOthers: ['q'] })
    const said = reply(asked, 'q', LINA, at(5))
    expect(list(asLina, read(said))).toEqual({ forYou: [], fromOthers: [] })
    expect(list(asReem, read(said))).toEqual({ forYou: ['q'], fromOthers: [] })
    expect(saidBack(said, said.comments![0]!)).toMatchObject({ name: 'Lina', text: 'نعم' })
    const again = reply(said, 'q', REEM, at(6))
    expect(list(asLina, read(again))).toEqual({ forYou: ['q'], fromOthers: [] })
    expect(list(asReem, read(resolveRangeComment(again, 'q', at(6))))).toEqual({ forYou: [], fromOthers: [] })
  })

  it('is answered by an approval of its page, and not by one given before it or by somebody else', () => {
    const yes = (doc: StudioDocument, by: CommentAuthor, now: string) => withAnswer(doc, { said: 'approved', on: { page: true } }, { commentId: `yes-${now}`, anchorId: `yes-a-${now}`, now, author: by })
    const asked = ask(yes(page(), LINA, at(3)), 'q', { for: LINA })
    expect(list(asReem, read(asked)).fromOthers).toEqual(['q'])
    expect(list(asReem, read(yes(asked, HALA, at(5)))).fromOthers).toEqual(['q'])
    // A yes to another part is not one to the part asked about.
    const elsewhere = withAnswer(asked, { said: 'approved', on: { sectionIds: ['head'] } }, { commentId: 'head', anchorId: 'head-a', now: at(5), author: LINA })
    expect(list(asReem, read(elsewhere)).fromOthers).toEqual(['q'])
    const answered = yes(asked, LINA, at(5))
    expect(list(asReem, read(answered)).forYou).toEqual(['q'])
    expect(saidBack(answered, answered.comments!.find(({ id }) => id === 'q')!)).toMatchObject({ verdict: 'approved' })
  })

  it('for somebody outside the project waits until it is resolved', () => {
    const asked = ask(page(), 'q', { for: { name: 'Tareq' }, by: '2026-03-04' })
    const written = reply(asked, 'q', REEM, at(5), 'He said yes on the phone.')
    expect(list(asReem, read(written)).fromOthers).toEqual(['q'])
    expect(list(asLina, read(written))).toEqual({ forYou: [], fromOthers: [] })
  })

  it('still names somebody who was removed, and one they left behind is for whoever may change the page', () => {
    const without = new Set(['reem', 'hala'])
    expect(list(asReem, read(ask(page(), 'q', { for: LINA })), without).fromOthers).toEqual(['q'])
    const left = ask(page(), 'q', { for: HALA }, LINA)
    expect(list(asReem, read(left), without).fromOthers).toEqual(['q'])
    expect(list(asReem, read(left), null).fromOthers).toEqual([])
    expect(list({ id: 'hala', edits: false }, read(left), without).forYou).toEqual(['q'])
  })

  it('of one who writes alone is theirs, with a day and nobody asked', () => {
    const mine = ask(page(), 'q', { by: '2026-03-08' }, undefined)
    expect(list(alone, read(mine), null)).toEqual({ forYou: ['q'], fromOthers: [] })
    const plain = addRangeComment(page(), 'price', 0, 2, 'Check this', { commentId: 'c', anchorId: 'a', now: at(4) })
    expect(list(alone, read(plain), null)).toEqual({ forYou: [], fromOthers: [] })
  })

  it('stands by its day, the late ones first, and those with none by when they came', () => {
    const doc = [
      ['none-old', {}, at(2)],
      ['late', { by: '2026-03-01' }, at(4)],
      ['none-new', {}, at(5)],
      ['today', { by: '2026-03-04' }, at(1)],
    ].reduce((held, [id, change, now]) => ask(held as StudioDocument, id as string, { for: LINA, ...(change as object) }, REEM, now as string), page())
    expect(list(asLina, read(doc)).forYou).toEqual(['late', 'today', 'none-new', 'none-old'])
    expect(openQuestions(doc).map(({ id }) => id)).toEqual(['late', 'today', 'none-old', 'none-new'])
    expect(daysBetween('2026-03-01', '2026-03-04')).toBe(3)
    // The night a clock goes forward is a day like any other.
    expect(daysBetween('2026-03-28', '2026-03-30')).toBe(2)
  })

  it('keeps only what is whole, and changes one part at a time', () => {
    const asked = ask(page(), 'q', { for: { name: '  Tareq ' }, by: '2026-02-31', holds: ['strings', 'strings', ''] })
    expect(asked.comments![0]).toMatchObject({ for: { name: 'Tareq' }, holds: ['strings'] })
    expect(asked.comments![0]).not.toHaveProperty('by')
    const dated = withQuestion(asked, 'q', { by: '2026-03-09' })
    expect(dated.comments![0]).toMatchObject({ for: { name: 'Tareq' }, by: '2026-03-09', holds: ['strings'] })
    const bare = withQuestion(dated, 'q', { for: null, by: null, holds: [] })
    for (const field of ['for', 'by', 'holds']) expect(bare.comments![0]).not.toHaveProperty(field)
    expect(withQuestion(dated, 'q', { by: '2026-03-09' })).toBe(dated)
    expect(withQuestion(dated, 'gone', { by: '2026-03-10' })).toBe(dated)
  })

  it('goes with a copy of its page', () => {
    let made = 0
    const copy = duplicateDocument(ask(page(), 'q', { for: LINA, by: '2026-03-08', holds: ['strings'] }), { id: 'copy', now: at(5), sectionId: () => `n${(made += 1)}` } as never)
    expect(copy.comments![0]).toMatchObject({ for: LINA, by: '2026-03-08', holds: ['strings'] })
  })
})

describe('what else waits', () => {
  const comment = (doc: StudioDocument, id: string, by: CommentAuthor, mentions: CommentAuthor[] = [], now = at(4)) =>
    addRangeComment(doc, 'price', 0, 2, 'Is this right?', { commentId: id, anchorId: `${id}-a`, now, author: by, mentions })

  it('a mention, until the person replies; never a comment that names nobody', () => {
    const doc = comment(comment(page(), 'plain', LINA), 'call', LINA, [REEM])
    expect(list(asReem, read(doc)).forYou).toEqual(['call'])
    expect(list(asReem, read(reply(doc, 'call', REEM, at(5)))).forYou).toEqual([])
    // Somebody else's question that names a third person is a call to that one.
    const asked = withQuestion(comment(page(), 'q', LINA, [REEM]), 'q', { for: HALA })
    expect(list(asReem, read(asked)).forYou).toEqual(['q'])
    expect(catchUp(read(asked), asReem, EVERYBODY).forYou[0]!.kind).toBe('mention')
  })

  it('a request for a change, for whoever may make it, until its asker answers again', () => {
    const answer = (doc: StudioDocument, said: 'approved' | 'change', now: string) => withAnswer(doc, { said, on: { sectionIds: ['price'] }, note: 'Say the day' }, { commentId: `${said}-${now}`, anchorId: now, now, author: LINA })
    const asked = answer(page(), 'change', at(4))
    expect(list(asReem, read(asked)).forYou).toEqual([`change-${at(4)}`])
    expect(list(asLina, read(asked)).forYou).toEqual([])
    expect(list({ id: 'hala', edits: false }, read(asked)).forYou).toEqual([])
    expect(list(alone, read(asked), null).forYou).toEqual([`change-${at(4)}`])
    expect(list(asReem, read(answer(asked, 'approved', at(5)))).forYou).toEqual([])
  })

  it('a suggestion of somebody else, for whoever may accept it', () => {
    const suggestion: PageSuggestion = { id: 's', by: 'hala', name: 'Hala', at: at(4), sectionId: 'price', added: 'كولومبيا', removed: 'اليمن', from: 1, to: 9 }
    const held: PageRead[] = [{ page: page(), suggestions: [suggestion, { ...suggestion, id: 'mine', by: 'reem' }] }]
    expect(list(asReem, held).forYou).toEqual(['s'])
    expect(list(asLina, held).forYou).toEqual([])
  })
})

describe('what changed since', () => {
  const opened = (time: string | null) => () => (time === null ? null : Date.parse(time))
  const wrote = (userId: string, name: string, time: string, pageId = 'page') => ({ pageId, userId, name, at: Date.parse(time) })

  it('is what the others did after the page was last opened', () => {
    const doc = reply(ask(page(), 'q', {}, LINA, at(5)), 'q', HALA, at(6))
    const rows = changedSince([doc], 'reem', opened(at(4)), [wrote('hala', 'Hala', at(5)), wrote('sami', 'Sami', at(3)), wrote('reem', 'Reem', at(7))])
    expect(rows).toEqual([{ pageId: 'page', at: Date.parse(at(6)), wrote: ['Hala'], comments: [{ name: 'Lina', count: 1 }, { name: 'Hala', count: 1 }], answers: [] }])
    expect(changedSince([doc], 'reem', opened(at(6)), [])).toEqual([])
    expect(changedSince([doc], 'reem', opened(null), [wrote('hala', 'Hala', at(5))])).toEqual([])
  })

  it('says a yes once, and not the note that came with it as a comment', () => {
    const yes = withAnswer(page(), { said: 'approved', on: { page: true }, note: 'Good' }, { commentId: 'y', anchorId: 'ya', now: at(5), author: LINA })
    expect(changedSince([yes], 'reem', opened(at(4)), [])).toMatchObject([{ comments: [], answers: [{ name: 'Lina', said: 'approved' }] }])
  })

  it('has the last changed first', () => {
    const rows = changedSince([page('a'), page('b')], 'reem', opened(at(1)), [wrote('hala', 'Hala', at(3), 'a'), wrote('hala', 'Hala', at(4), 'b')])
    expect(rows.map(({ pageId }) => pageId)).toEqual(['b', 'a'])
  })
})
