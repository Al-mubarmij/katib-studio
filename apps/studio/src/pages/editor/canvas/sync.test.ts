/**
 * The round trip, checked (ADR 0014 stage 1).
 *
 * The one promise this file exists to prove: a document that goes into the new canvas
 * and comes back out again is the SAME document — same ids, same titles, same bodies,
 * down to the blank lines. If that ever stops being true, a writer loses words, so it is
 * tested before anything is built on top of it.
 */
import { describe, expect, it } from 'vitest'
import { type Node as PMNode } from 'prosemirror-model'
import { EditorState } from 'prosemirror-state'
import { attrString, canvasSchema } from './schema'
import {
  canvasSignature,
  docToProse,
  joinBody,
  proseToSections,
  splitBody,
  type CanvasSectionInput,
} from './sync'

/** A counter-based id source, so a test never depends on a random value. */
function mintIds(prefix = 'new'): () => string {
  let n = 0
  return () => `${prefix}-${(n += 1)}`
}

/** The caret position at the very end of the first section's first paragraph. */
function endOfFirstParagraph(pm: PMNode): number {
  const section = pm.child(1)
  const sectionStart = pm.child(0).nodeSize
  const paragraphStart = sectionStart + 1 + section.child(0).nodeSize
  return paragraphStart + 1 + section.child(1).content.size
}

const roundTrip = (doc: { title: string; sections: CanvasSectionInput[] }) =>
  proseToSections(docToProse(doc))

describe('splitBody / joinBody', () => {
  it('treats an empty body as one empty paragraph', () => {
    expect(splitBody('')).toEqual([{ text: '', sep: '\n\n' }])
  })

  it('splits on a blank line', () => {
    expect(splitBody('one\n\ntwo').map((c) => c.text)).toEqual(['one', 'two'])
  })

  it('keeps a single line break inside its paragraph', () => {
    expect(splitBody('one\ntwo').map((c) => c.text)).toEqual(['one\ntwo'])
  })

  it.each([
    '',
    'one paragraph',
    'one\n\ntwo',
    'one\n\n\n\ntwo',
    'one\n\ntwo\n\n\nthree',
    '\n\nleading blank',
    'trailing blank\n\n',
    'line one\nline two\n\nnext',
  ])('puts %j back together exactly as it was', (body) => {
    expect(joinBody(splitBody(body))).toBe(body)
  })
})

describe('docToProse', () => {
  it('builds title + one section per section, in order', () => {
    const pm = docToProse({
      title: 'My essay',
      sections: [
        { id: 'a', title: 'Hook', body: 'First.\n\nSecond.' },
        { id: 'b', title: 'Turn', body: '' },
      ],
    })
    expect(pm.childCount).toBe(3)
    expect(pm.child(0).type.name).toBe('title')
    expect(pm.child(0).textContent).toBe('My essay')
    expect(attrString(pm.child(1), 'id')).toBe('a')
    expect(attrString(pm.child(2), 'id')).toBe('b')
    // heading + two paragraphs
    expect(pm.child(1).childCount).toBe(3)
    // heading + one (empty) paragraph — a blank section still has a line to type on
    expect(pm.child(2).childCount).toBe(2)
  })

  it('asks the caller what scene marker to print', () => {
    const pm = docToProse(
      { title: '', sections: [{ id: 'a', role: 'hook', title: 'The turn', body: '' }] },
      { marker: (s) => (s.role === 'hook' ? 'HOOK' : '') },
    )
    expect(attrString(pm.child(1).child(0), 'marker')).toBe('HOOK')
    expect(attrString(pm.child(1), 'role')).toBe('hook')
  })

  it('still gives an empty document something to type in', () => {
    const pm = docToProse({ title: 'Blank', sections: [] }, { mintId: mintIds() })
    expect(pm.childCount).toBe(2)
    expect(attrString(pm.child(1), 'id')).toBe('new-1')
  })
})

/**
 * The round trip now also carries the writer's formatting (ADR 0035), so an unformatted
 * document comes back with an empty span list on every section. Held here rather than
 * written out in each case, so these tests keep saying what they were written to say:
 * the WORDS come back exactly as they went in.
 */
function withEmptyMarks(doc: {
  title: string
  sections: readonly { id: string; title: string; body: string }[]
}) {
  return { ...doc, sections: doc.sections.map((section) => ({ ...section, marks: [] })) }
}

describe('proseToSections', () => {
  it('gives back exactly what went in', () => {
    const doc = {
      title: 'My essay',
      sections: [
        { id: 'a', title: 'Hook', body: 'First line.\n\nSecond line.' },
        { id: 'b', title: '', body: '' },
        { id: 'c', title: 'End', body: 'Just one.' },
      ],
    }
    expect(roundTrip(doc)).toEqual(withEmptyMarks(doc))
  })

  it('keeps Arabic and mixed-direction text unchanged', () => {
    const doc = {
      title: 'مسودة',
      sections: [
        { id: 'ar', title: 'المشهد الأول', body: 'نص عربي هنا.\n\nفقرة ثانية.' },
        { id: 'mix', title: 'Scene ٢', body: 'He said "مرحبا" and left.' },
      ],
    }
    expect(roundTrip(doc)).toEqual(withEmptyMarks(doc))
  })

  it('preserves an odd run of blank lines rather than tidying it away', () => {
    const doc = { title: '', sections: [{ id: 'a', title: 'T', body: 'a\n\n\n\nb\n\nc' }] }
    expect(roundTrip(doc).sections[0]?.body).toBe('a\n\n\n\nb\n\nc')
  })

  it('does not carry the display-only role out into the saved model', () => {
    const doc = { title: '', sections: [{ id: 'a', role: 'hook', title: 'H', body: '' }] }
    expect(roundTrip(doc).sections).toEqual([{ id: 'a', title: 'H', body: '', marks: [] }])
  })

  it('mints an id for a section the editor produced without one', () => {
    const { nodes } = canvasSchema
    const pm = nodes.doc.create(null, [
      nodes.title.create(null, canvasSchema.text('T')),
      nodes.section.create(null, [
        nodes.heading.create(null, canvasSchema.text('Untitled')),
        nodes.paragraph.create(null, canvasSchema.text('Body')),
      ]),
    ])
    expect(proseToSections(pm, { mintId: mintIds() }).sections).toEqual([
      { id: 'new-1', title: 'Untitled', body: 'Body', marks: [] },
    ])
  })

  it('survives real typing in the editor — the edited section keeps its id', () => {
    const pm = docToProse({
      title: 'T',
      sections: [
        { id: 'a', title: 'One', body: 'alpha' },
        { id: 'b', title: 'Two', body: 'beta' },
      ],
    })
    const state = EditorState.create({ doc: pm })
    const next = state.apply(state.tr.insertText(' more', endOfFirstParagraph(pm)))
    expect(proseToSections(next.doc).sections).toEqual([
      { id: 'a', title: 'One', body: 'alpha more', marks: [] },
      { id: 'b', title: 'Two', body: 'beta', marks: [] },
    ])
  })

  it('turns a paragraph split in the editor into a blank line in the stored body', () => {
    const pm = docToProse({ title: 'T', sections: [{ id: 'a', title: 'One', body: 'alpha' }] })
    const state = EditorState.create({ doc: pm })
    // Split the only paragraph after "al" — what pressing Enter mid-paragraph does.
    const next = state.apply(state.tr.split(endOfFirstParagraph(pm) - 3))
    expect(proseToSections(next.doc).sections[0]?.body).toBe('al\n\npha')
  })
})

describe('canvasSignature', () => {
  it('changes when the writing changes', () => {
    const base = { title: 'T', sections: [{ id: 'a', title: 'H', body: 'x' }] }
    const typed = { title: 'T', sections: [{ id: 'a', title: 'H', body: 'xy' }] }
    expect(canvasSignature(base)).not.toBe(canvasSignature(typed))
  })

  it('ignores everything the canvas does not render, so tagging never rebuilds the page', () => {
    const a = { title: 'T', sections: [{ id: 'a', title: 'H', body: 'x', threads: [] }] }
    const b = { title: 'T', sections: [{ id: 'a', title: 'H', body: 'x', threads: ['plot'] }] }
    expect(canvasSignature(a)).toBe(canvasSignature(b))
  })

  it('matches the document it was built from after a full round trip', () => {
    const doc = { title: 'T', sections: [{ id: 'a', title: 'H', body: 'one\n\ntwo' }] }
    expect(canvasSignature(proseToSections(docToProse(doc)))).toBe(canvasSignature(doc))
  })

  // Found in the fresh-browser walkthrough of ADR 0026: giving a section the "Sponsor
  // read" role left the same fingerprint, so the echo guard swallowed the change and the
  // page kept the old marker beside the heading. The role IS rendered, so it belongs in
  // the fingerprint.
  it('changes when a section’s ROLE changes, because the role is drawn beside the heading', () => {
    const before = { title: 'T', sections: [{ id: 'a', title: 'Context', body: 'x', role: 'context' }] }
    const after = { title: 'T', sections: [{ id: 'a', title: 'Context', body: 'x', role: 'sponsor' }] }
    expect(canvasSignature(before)).not.toBe(canvasSignature(after))
  })

  it('reads a section with no role exactly as one written before roles existed', () => {
    const none = { title: 'T', sections: [{ id: 'a', title: 'H', body: 'x' }] }
    const blank = { title: 'T', sections: [{ id: 'a', title: 'H', body: 'x', role: '' }] }
    expect(canvasSignature(none)).toBe(canvasSignature(blank))
  })
})
