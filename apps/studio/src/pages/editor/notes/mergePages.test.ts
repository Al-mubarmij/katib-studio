import { describe, expect, it } from 'vitest'
import { addRangeComment, type StudioDocument } from '@katib/core'
import { mergePages, pageAsPart } from '@katib/core/mergePages'
import { formatFor } from '@katib/packs'
import { POST_FORMATS } from '@katib/packs/posts'
import { NOTE_FORMAT } from '@katib/packs/notebook'
import { JOKES_FORMAT } from '@katib/packs/standUp'

const X_THREAD_FORMAT = POST_FORMATS.find(({ plainWords }) => plainWords?.first)!
const now = '2026-12-28T10:00:00.000Z'
let minted = 0
const mintId = () => `m${(minted += 1)}`
const page = (id: string, bodies: string[], rest: Partial<StudioDocument> = {}): StudioDocument => ({
  id, title: bodies[0]!, formatId: NOTE_FORMAT.id, status: 'draft', createdAt: now, updatedAt: now,
  sections: bodies.map((body, at) => ({ id: `${id}-${at}`, title: '', body, ...(rest.formatId === X_THREAD_FORMAT.id && { role: at === 0 ? X_THREAD_FORMAT.plainWords!.first! : X_THREAD_FORMAT.plainWords!.role }) })),
  ...rest,
})
const formatOf = (id: string) => ({ [NOTE_FORMAT.id]: NOTE_FORMAT, [X_THREAD_FORMAT.id]: X_THREAD_FORMAT })[id] ?? formatFor(id)
const merge = (pages: StudioDocument[]) => mergePages(page('new', ['']), pages, NOTE_FORMAT, { mintId, formatOf })

describe('several pages made one', () => {
  it('has every word in the order handed in, a paragraph between them, on one page', () => {
    const made = merge([page('b', ['المطبخ أولا']), page('a', ['The key', 'The door'], { formatId: X_THREAD_FORMAT.id }), page('c', ['One\n\nTwo'])])
    expect(made.sections.map(({ body }) => body)).toEqual(['المطبخ أولا\n\nThe key\n\nThe door\n\nOne\n\nTwo'])
    expect(made).toMatchObject({ id: 'new', formatId: NOTE_FORMAT.id })
  })

  it('keeps marks and comments on their words, and every picture', () => {
    const marked = page('a', ['The key is hers'])
    marked.sections[0]!.marks = [{ kind: 'bold', start: 4, end: 7 }]
    const said = addRangeComment(page('b', ['Keep the door shut']), 'b-0', 9, 13, 'Which door?', { commentId: 'c1', anchorId: 'r1', now })
    const withPicture = page('c', ['A photograph'], { materials: [{ id: 'p1', kind: 'image', title: 'Door' }] as never, picture: 'p1' })
    const made = merge([marked, said, withPicture])
    const [{ body, marks }] = made.sections as [StudioDocument['sections'][number]]
    expect(marks!.map(({ start, end }) => body.slice(start, end))).toEqual(['key'])
    expect(made.comments!.map(({ anchor }) => [anchor.state, body.slice(anchor.start, anchor.end), anchor.sectionId === made.sections[0]!.id])).toEqual([['attached', 'door', true]])
    // It is the project's, and named, not copied (ADR 0259 point 4).
    expect(made.picture).toBe('p1')
    expect(made.materials ?? []).toEqual([])
  })

  it('shares no id with the pages it was made from, and leaves an empty one out', () => {
    const made = merge([page('a', ['']), page('b', ['The key'])])
    expect(made.sections).toHaveLength(1)
    expect(made.sections[0]!.body).toBe('The key')
    expect(['a-0', 'b-0']).not.toContain(made.sections[0]!.id)
  })
})

describe('a page as a part of another', () => {
  const jokes = (sections: { id: string; title: string; body: string }[]) => page('jokes', [''], { formatId: JOKES_FORMAT.id, title: 'Jokes', sections })
  const put = (into: StudioDocument, from: StudioDocument) => pageAsPart(into, from, JOKES_FORMAT, { mintId, formatOf })

  it('is one more part after the last, with its comments and pictures, and no day', () => {
    const said = addRangeComment(page('b', ['Keep the door shut', 'And the window'], { day: '2026-12-30', materials: [{ id: 'p1', kind: 'image', title: 'Door' }] as never }), 'b-0', 9, 13, 'Which door?', { commentId: 'c1', anchorId: 'r1', now })
    const { doc, part } = put(jokes([{ id: 'one', title: 'The key', body: 'It fits.' }]), said)
    expect(doc.sections.map(({ title, body }) => [title, body])).toEqual([['The key', 'It fits.'], ['', 'Keep the door shut\n\nAnd the window']])
    expect(doc.sections[1]!.id).toBe(part)
    expect(doc.comments!.map(({ anchor }) => [anchor.sectionId, anchor.state])).toEqual([[part, 'attached']])
    // Its materials are the project's, and the act brings them (`broughtMaterials.ts`).
    expect(doc.materials ?? []).toEqual([])
    expect(doc).toMatchObject({ id: 'jokes', title: 'Jokes', formatId: JOKES_FORMAT.id })
    expect(doc.day).toBeUndefined()
  })

  it('takes the place of the empty part the page ends with, and is the only one of a page with nothing in it', () => {
    const empty = { id: 'empty', title: '', body: '' }
    expect(put(jokes([{ id: 'one', title: '', body: 'It fits.' }, empty]), page('b', ['The door'])).doc.sections.map(({ body }) => body)).toEqual(['It fits.', 'The door'])
    expect(put(jokes([empty]), page('b', ['The door'])).doc.sections.map(({ body }) => body)).toEqual(['The door'])
  })
})
