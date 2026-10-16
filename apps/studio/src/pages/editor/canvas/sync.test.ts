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
import { EditorState, type Transaction } from 'prosemirror-state'
import { suggestTransaction } from '@katib/core/sharedProject/suggestions'
import { attrString, canvasSchema } from './schema'
import {
  canvasSignature,
  canvasSnapshotsMatch,
  docToProse,
  joinBody,
  proseToSections,
  snapshotProse,
  splitBody,
  type CanvasSectionInput,
  type CanvasSnapshot,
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

const SUGGESTER = { id: 'cam', name: 'Cam' }
let suggestionIds = 0

/** The page after this change, made as Cam's suggestion, as Suggesting makes it (S-17). */
function suggested(state: EditorState, change: (tr: Transaction) => void): EditorState {
  const tr = state.tr
  change(tr)
  const made = suggestTransaction(state, tr, SUGGESTER, '2026-10-16T10:00:00.000Z', () => `s${(suggestionIds += 1)}`)
  if (!made) throw new Error('not suggested')
  return state.apply(made)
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
  return {
    ...doc,
    sections: doc.sections.map((section) => ({ ...section, marks: [], paragraphDirections: [] })),
  }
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
    expect(roundTrip(doc).sections).toEqual([
      { id: 'a', title: 'H', body: '', marks: [], paragraphDirections: [] },
    ])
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
      { id: 'new-1', title: 'Untitled', body: 'Body', marks: [], paragraphDirections: [] },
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
      { id: 'a', title: 'One', body: 'alpha more', marks: [], paragraphDirections: [] },
      { id: 'b', title: 'Two', body: 'beta', marks: [], paragraphDirections: [] },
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

/**
 * ADR 0153, Unit 3 — the patch effect's identity fast path. `canvasSnapshotsMatch` is
 * only allowed to exist because it can NEVER disagree with `canvasSignature`: every
 * case below asserts the two functions give the same verdict on the same pair, not
 * merely a hand-picked expected value — so a field ever added to one and not the
 * other fails here the moment a fixture differs in it.
 */
describe('canvasSnapshotsMatch — provably the signature check, without the serialization', () => {
  const snap = (
    sections: {
      id: string
      title: string
      body: string
      role?: string
      marks?: { kind: 'bold'; start: number; end: number }[]
    }[],
    title = 'T',
  ): CanvasSnapshot => ({
    title,
    sections: sections.map((s) => ({
      id: s.id,
      title: s.title,
      body: s.body,
      role: s.role ?? '',
      marker: '',
      marks: s.marks ?? [],
      paragraphDirections: [],
    })),
  })

  const agree = (a: CanvasSnapshot, b: Parameters<typeof canvasSnapshotsMatch>[1]) => {
    expect(canvasSnapshotsMatch(a, b)).toBe(canvasSignature(a) === canvasSignature(b))
    return canvasSnapshotsMatch(a, b)
  }

  it('a body change: both say "changed"', () => {
    const a = snap([{ id: 'a', title: 'H', body: 'x' }])
    expect(agree(a, { title: 'T', sections: [{ id: 'a', title: 'H', body: 'xy' }] })).toBe(false)
  })

  it('an unrendered field (threads) changing: both say "unchanged"', () => {
    const a = snap([{ id: 'a', title: 'H', body: 'x' }])
    const b = {
      title: 'T',
      sections: [{ id: 'a', title: 'H', body: 'x', threads: ['plot'] } as CanvasSectionInput],
    }
    expect(agree(a, b)).toBe(true)
  })

  it('a full round trip through the editor document: both say "unchanged"', () => {
    const doc = { title: 'T', sections: [{ id: 'a', title: 'H', body: 'one\n\ntwo' }] }
    const snapshot = snapshotProse(docToProse(doc))
    expect(agree(snapshot, proseToSections(docToProse(doc)))).toBe(true)
    expect(agree(snapshot, doc)).toBe(true)
  })

  it('the ADR 0026 role regression: a role-only change mismatches, so the patch still lands', () => {
    // The trap the grounding pass caught: proseToSections' stripped shape carries no
    // role at all, so a fast path over IT could never see this change. The snapshot
    // shape does — and both verdicts must agree with the signature's.
    const before = snap([{ id: 'a', title: 'Context', body: 'x', role: 'context' }])
    const after = { title: 'T', sections: [{ id: 'a', title: 'Context', body: 'x', role: 'sponsor' }] }
    expect(agree(before, after)).toBe(false)
  })

  it('a blank role and an absent one read the same, exactly as the signature reads them', () => {
    const a = snap([{ id: 'a', title: 'H', body: 'x', role: '' }])
    expect(agree(a, { title: 'T', sections: [{ id: 'a', title: 'H', body: 'x' }] })).toBe(true)
  })

  it('marks that are DIFFERENT ARRAYS but the same value still match — updateSection re-normalises them every round trip', () => {
    const a = snap([{ id: 'a', title: 'H', body: 'four words here now', marks: [{ kind: 'bold', start: 0, end: 4 }] }])
    const b = {
      title: 'T',
      sections: [
        { id: 'a', title: 'H', body: 'four words here now', marks: [{ kind: 'bold' as const, start: 0, end: 4 }] },
      ],
    }
    expect(a.sections[0]!.marks).not.toBe(b.sections[0]!.marks)
    expect(agree(a, b)).toBe(true)
  })

  it('a changed mark value mismatches, both ways of asking', () => {
    const a = snap([{ id: 'a', title: 'H', body: 'four words here now', marks: [{ kind: 'bold', start: 0, end: 4 }] }])
    const b = {
      title: 'T',
      sections: [
        { id: 'a', title: 'H', body: 'four words here now', marks: [{ kind: 'bold' as const, start: 0, end: 9 }] },
      ],
    }
    expect(agree(a, b)).toBe(false)
  })

  it('a section added, removed, or reordered mismatches (the wholesale-change paths fall through)', () => {
    const one = snap([{ id: 'a', title: 'H', body: 'x' }])
    expect(
      agree(one, { title: 'T', sections: [{ id: 'a', title: 'H', body: 'x' }, { id: 'b', title: 'I', body: 'y' }] }),
    ).toBe(false)
    const two = snap([
      { id: 'a', title: 'H', body: 'x' },
      { id: 'b', title: 'I', body: 'y' },
    ])
    expect(
      agree(two, { title: 'T', sections: [{ id: 'b', title: 'I', body: 'y' }, { id: 'a', title: 'H', body: 'x' }] }),
    ).toBe(false)
  })

  it('a title change mismatches', () => {
    const a = snap([{ id: 'a', title: 'H', body: 'x' }], 'Old title')
    expect(agree(a, { title: 'New title', sections: [{ id: 'a', title: 'H', body: 'x' }] })).toBe(false)
  })
})

/**
 * PER-PARAGRAPH DIRECTION THROUGH THE CANVAS (ADR 0175).
 *
 * The override lives on the paragraph NODE, so it has to survive the same round trip the
 * marks do, and it has to be part of the echo fingerprint — a direction press changes no
 * words at all, so a signature that ignored it would make the guard swallow the press.
 */
describe('paragraph direction on the canvas', () => {
  const withDirections = (paragraphDirections: CanvasSectionInput['paragraphDirections']) => ({
    title: 'D',
    sections: [
      { id: 'a', title: 'One', body: 'first\n\nsecond', marks: [], paragraphDirections },
    ],
  })

  it('rides the paragraph node out and back, on the paragraph the writer set', () => {
    const pm = docToProse(withDirections([{ start: 7, end: 13, dir: 'rtl' }]))
    const back = proseToSections(pm).sections[0]!
    expect(back.body).toBe('first\n\nsecond')
    expect(back.paragraphDirections).toEqual([{ start: 7, end: 13, dir: 'rtl' }])
  })

  it('renders dir on the paragraph itself, and auto where nobody set one', () => {
    const pm = docToProse(withDirections([{ start: 0, end: 5, dir: 'ltr' }]))
    const paragraphs: PMNode[] = []
    pm.descendants((node) => {
      if (node.type.name === 'paragraph') paragraphs.push(node)
    })
    expect(paragraphs.map((node) => attrString(node, 'dir'))).toEqual(['ltr', ''])
    // What the browser is actually handed: the writer's own direction on the paragraph
    // they set, and `dir="auto"` — the first-strong inference — on the one they did not.
    const toDOM = canvasSchema.nodes.paragraph.spec.toDOM
    expect(toDOM?.(paragraphs[0]!)).toEqual(['p', { class: 'pc-para', dir: 'ltr' }, 0])
    expect(toDOM?.(paragraphs[1]!)).toEqual(['p', { class: 'pc-para', dir: 'auto' }, 0])
  })

  it('comes back as no override when nothing was set — residue-free, like the marks', () => {
    const pm = docToProse(withDirections([]))
    expect(proseToSections(pm).sections[0]!.paragraphDirections).toEqual([])
  })

  it('is part of the echo fingerprint, so a direction press is never mistaken for no change', () => {
    const plain = snapshotProse(docToProse(withDirections([])))
    const set = snapshotProse(docToProse(withDirections([{ start: 0, end: 5, dir: 'rtl' }])))
    expect(canvasSignature(plain)).not.toBe(canvasSignature(set))
    expect(canvasSnapshotsMatch(plain, set)).toBe(false)
    expect(canvasSnapshotsMatch(set, set)).toBe(true)
  })
})

describe('suggested edits on the page (S-17)', () => {
  const page = () => docToProse({ title: 'Essay', sections: [{ id: 'a', title: 'Hook', body: 'one two\n\nthree' }] })

  it('keeps suggested words out of the writing until they are accepted', () => {
    const state = EditorState.create({ doc: page() })
    const after = suggested(state, (tr) => tr.insertText(' and a half', endOfFirstParagraph(state.doc)))
    expect(after.doc.textContent).toContain('one two and a half')
    expect(snapshotProse(after.doc).sections[0]!.body).toBe('one two\n\nthree')
  })

  it('keeps words suggested for removal in the writing, with no mark of their own', () => {
    const state = EditorState.create({ doc: page() })
    const end = endOfFirstParagraph(state.doc)
    const after = suggested(state, (tr) => tr.delete(end - 3, end))
    expect(after.doc.rangeHasMark(end - 3, end, canvasSchema.marks.deletion)).toBe(true)
    const section = snapshotProse(after.doc).sections[0]!
    expect(section.body).toBe('one two\n\nthree')
    expect(JSON.stringify(section)).not.toContain('deletion')
  })

  it('keeps a suggested new paragraph as one paragraph in the writing', () => {
    const state = EditorState.create({ doc: page() })
    const after = suggested(state, (tr) => tr.split(endOfFirstParagraph(state.doc) - 4))
    expect(after.doc.child(1).childCount).toBe(state.doc.child(1).childCount + 1)
    expect(snapshotProse(after.doc).sections[0]!.body).toBe('one two\n\nthree')
  })
})
