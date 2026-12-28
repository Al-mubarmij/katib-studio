import { describe, expect, it } from 'vitest'
import { addRangeComment, type StudioDocument } from '@katib/core'
import { mergePages } from '@katib/core/mergePages'
import { formatFor } from '@katib/packs'
import { POST_FORMATS } from '@katib/packs/posts'
import { NOTE_FORMAT } from '@katib/packs/notebook'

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
