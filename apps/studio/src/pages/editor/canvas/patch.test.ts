/**
 * The incremental sync, checked (ADR 0014 stage 3).
 *
 * Two promises live here, and a writer notices the moment either breaks:
 *
 *  1. THE WORDS ARE RIGHT. Whatever arrives from outside — a take swapped in, a version
 *     restored, a section added, removed or dragged — the page ends up holding exactly
 *     that document, ids and blank lines included. Every case below is checked by
 *     reading the page back out and comparing it to what went in.
 *
 *  2. THE CURSOR STAYS PUT. If the writer's own section came through the change
 *     untouched, the caret does not move — not even when the section was dragged
 *     somewhere else in the binder. That is the whole reason this file exists instead of
 *     the stage-1 "rebuild the page" line it replaced.
 */
import { describe, expect, it } from 'vitest'
import { closeHistory, redo, undo, undoDepth } from 'prosemirror-history'
import { EditorState, TextSelection } from 'prosemirror-state'
import { canvasPlugins } from './keymap'
import {
  buildCanvasPatch,
  caretStaysInSection,
  caretSurvives,
  planCanvasPatch,
  stableRun,
  type CanvasPatchOp,
  type PatchSource,
} from './patch'
import { SYNC_META } from './syncMeta'
import { attrString } from './schema'
import { docToProse, proseToSections, snapshotProse, type CanvasSectionInput } from './sync'

const PAGE: PatchSource = {
  title: 'Essay',
  sections: [
    { id: 'a', title: 'Hook', body: 'the hook\n\nsecond beat' },
    { id: 'b', title: 'Turn', body: 'the turn' },
    { id: 'c', title: 'Landing', body: 'the landing' },
  ],
}

/** The page as it would stand on screen, built from a document. */
const pageOf = (source: PatchSource, marker?: (s: { role?: string; title: string }) => string) =>
  snapshotProse(docToProse(source, { marker }))

const sectionsOf = (source: PatchSource): CanvasSectionInput[] => source.sections.map((s) => ({ ...s }))

/** Everything but one section, or with one changed — the shorthand the cases below use. */
function withSections(sections: CanvasSectionInput[], title = PAGE.title): PatchSource {
  return { title, sections }
}

const kinds = (ops: readonly CanvasPatchOp[]): string[] => ops.map((op) => op.kind)

// ---- the plan --------------------------------------------------------------

describe('planning a change', () => {
  it('has nothing to do when nothing changed', () => {
    const patch = planCanvasPatch(pageOf(PAGE), PAGE)
    expect(patch.rebuild).toBe(false)
    expect(patch.ops).toHaveLength(0)
  })

  it('touches only the title when only the title changed', () => {
    const patch = planCanvasPatch(pageOf(PAGE), { ...PAGE, title: 'Renamed' })
    expect(patch.ops).toEqual([{ kind: 'title', text: 'Renamed' }])
    expect(patch.touched.size).toBe(0)
  })

  it('replaces just the section whose body changed', () => {
    const next = sectionsOf(PAGE)
    next[1] = { ...next[1]!, body: 'a different turn' }
    const patch = planCanvasPatch(pageOf(PAGE), withSections(next))
    expect(patch.ops).toEqual([{ kind: 'body', section: next[1] }])
    expect([...patch.touched]).toEqual(['b'])
  })

  it('replaces just the heading when a section was renamed', () => {
    const next = sectionsOf(PAGE)
    next[0] = { ...next[0]!, title: 'The opening' }
    const patch = planCanvasPatch(pageOf(PAGE), withSections(next))
    expect(patch.ops).toEqual([
      { kind: 'heading', id: 'a', text: 'The opening', marker: '', role: '' },
    ])
  })

  it('notices a scene marker that changed even though the words did not', () => {
    const roled: PatchSource = {
      title: 'T',
      sections: [{ id: 'a', role: 'hook', title: 'Open', body: 'x' }],
    }
    const before = pageOf(roled, () => 'HOOK')
    const patch = planCanvasPatch(before, roled, { marker: () => 'COLD OPEN' })
    expect(patch.ops).toEqual([
      { kind: 'heading', id: 'a', text: 'Open', marker: 'COLD OPEN', role: 'hook' },
    ])
  })

  it('notices a role that changed', () => {
    const before = pageOf({ title: 'T', sections: [{ id: 'a', role: 'hook', title: 'O', body: '' }] })
    const patch = planCanvasPatch(before, {
      title: 'T',
      sections: [{ id: 'a', role: 'turn', title: 'O', body: '' }],
    })
    expect(patch.ops).toEqual([{ kind: 'heading', id: 'a', text: 'O', marker: '', role: 'turn' }])
  })

  it('inserts a new section after the one it follows', () => {
    const next = sectionsOf(PAGE)
    next.splice(1, 0, { id: 'new', title: 'Bridge', body: '' })
    const patch = planCanvasPatch(pageOf(PAGE), withSections(next))
    expect(kinds(patch.ops)).toEqual(['insert'])
    expect(patch.ops[0]).toMatchObject({ kind: 'insert', after: 'a' })
    // Nothing else moved: the sections below simply come after it.
    expect(patch.touched.size).toBe(0)
  })

  it('inserts a new FIRST section under the title', () => {
    const next = sectionsOf(PAGE)
    next.unshift({ id: 'new', title: 'Cold open', body: '' })
    const patch = planCanvasPatch(pageOf(PAGE), withSections(next))
    expect(patch.ops[0]).toMatchObject({ kind: 'insert', after: null })
  })

  it('removes a section that is gone, and nothing else', () => {
    const next = sectionsOf(PAGE).filter((s) => s.id !== 'b')
    const patch = planCanvasPatch(pageOf(PAGE), withSections(next))
    expect(patch.ops).toEqual([{ kind: 'remove', id: 'b' }])
    expect([...patch.touched]).toEqual(['b'])
  })

  it('moves ONE section when one row was dragged, not everything below it', () => {
    const [a, b, c] = sectionsOf(PAGE)
    const patch = planCanvasPatch(pageOf(PAGE), withSections([c!, a!, b!]))
    expect(patch.ops).toEqual([{ kind: 'move', id: 'c', after: null }])
    // A move is not a rewrite: the caret in the moved section is still trustworthy.
    expect(patch.touched.size).toBe(0)
    expect(caretSurvives(patch, 'c')).toBe(true)
  })

  it('moves the one section that travelled, wherever it landed', () => {
    const [a, b, c] = sectionsOf(PAGE)
    const patch = planCanvasPatch(pageOf(PAGE), withSections([b!, c!, a!]))
    expect(patch.ops).toEqual([{ kind: 'move', id: 'a', after: 'c' }])
  })

  it('handles an edit, an add and a removal in one arrival', () => {
    const next = sectionsOf(PAGE).filter((s) => s.id !== 'c')
    next[0] = { ...next[0]!, body: 'rewritten hook' }
    next.push({ id: 'd', title: 'New end', body: 'ending' })
    const patch = planCanvasPatch(pageOf(PAGE), withSections(next, 'Essay II'))
    expect(kinds(patch.ops)).toEqual(['title', 'body', 'remove', 'insert'])
    expect([...patch.touched].sort()).toEqual(['a', 'c'])
  })

  it('keeps every id it was given — nothing is re-minted on the way through', () => {
    const next = sectionsOf(PAGE)
    next[2] = { ...next[2]!, title: 'Renamed', body: 'rewritten' }
    const patch = planCanvasPatch(pageOf(PAGE), withSections(next))
    for (const op of patch.ops) {
      if (op.kind === 'insert') expect(op.section.id).toBeTruthy()
      else if (op.kind !== 'title') expect(op.kind === 'body' ? op.section.id : op.id).toBe('c')
    }
  })
})

describe('when a patch is not worth it', () => {
  const rebuilds = (next: PatchSource, prev = pageOf(PAGE)) =>
    planCanvasPatch(prev, next).rebuild

  it('re-parses a document with no sections at all', () => {
    expect(rebuilds({ title: 'T', sections: [] })).toBe(true)
  })

  it('re-parses when an id is blank — the diff could move the wrong words', () => {
    expect(rebuilds(withSections([{ id: '', title: 'X', body: '' }, ...sectionsOf(PAGE)]))).toBe(true)
  })

  it('re-parses when an id appears twice', () => {
    const next = sectionsOf(PAGE)
    next.push({ id: 'a', title: 'Copy', body: '' })
    expect(rebuilds(withSections(next))).toBe(true)
  })

  it('re-parses when nothing on the page survives (a wholly different draft)', () => {
    expect(rebuilds(withSections([{ id: 'x', title: 'Other', body: 'other' }]))).toBe(true)
  })

  it('re-parses when almost the whole page is being replaced anyway', () => {
    const wide: PatchSource = {
      title: 'W',
      sections: ['a', 'b', 'c', 'd', 'e', 'f'].map((id) => ({ id, title: id, body: id })),
    }
    const next = withSections(
      [
        { id: 'a', title: 'a', body: 'a' },
        ...['n1', 'n2', 'n3', 'n4', 'n5', 'n6'].map((id) => ({ id, title: id, body: id })),
      ],
      'W',
    )
    expect(planCanvasPatch(pageOf(wide), next).rebuild).toBe(true)
  })

  it('still patches an ordinary add-and-reorder on a small page', () => {
    const [a, b, c] = sectionsOf(PAGE)
    const next = withSections([c!, a!, { id: 'd', title: 'D', body: '' }, b!])
    expect(planCanvasPatch(pageOf(PAGE), next).rebuild).toBe(false)
  })
})

describe('the caret rule', () => {
  const patchFor = (next: PatchSource) => planCanvasPatch(pageOf(PAGE), next)

  it('keeps the caret in a section the change did not touch', () => {
    const next = sectionsOf(PAGE)
    next[0] = { ...next[0]!, body: 'rewritten' }
    expect(caretSurvives(patchFor(withSections(next)), 'b')).toBe(true)
  })

  it('gives it up in a section whose words were rewritten', () => {
    const next = sectionsOf(PAGE)
    next[0] = { ...next[0]!, body: 'rewritten' }
    expect(caretSurvives(patchFor(withSections(next)), 'a')).toBe(false)
  })

  it('gives it up in a section that is gone', () => {
    const next = sectionsOf(PAGE).filter((s) => s.id !== 'b')
    expect(caretSurvives(patchFor(withSections(next)), 'b')).toBe(false)
  })

  it('gives it up on a full re-parse, and when there is no caret at all', () => {
    expect(caretSurvives(patchFor({ title: 'T', sections: [] }), 'a')).toBe(false)
    expect(caretSurvives(patchFor(PAGE), null)).toBe(false)
  })

  // The weaker promise the exact offset gives way to (ADR 0140): the words changed, the
  // section did not, so the caret stays in the section it was already in.
  it('still keeps the SECTION when only its words were rewritten', () => {
    const next = sectionsOf(PAGE)
    next[0] = { ...next[0]!, body: 'rewritten' }
    expect(caretStaysInSection(patchFor(withSections(next)), 'a')).toBe(true)
  })

  it('claims nothing for an untouched section, a gone section, or a re-parse', () => {
    const next = sectionsOf(PAGE)
    next[0] = { ...next[0]!, body: 'rewritten' }
    // 'b' came through untouched, so the exact offset is kept — this weaker rule is
    // not what answers for it, and saying otherwise would park a caret that never moved.
    expect(caretStaysInSection(patchFor(withSections(next)), 'b')).toBe(false)
    expect(
      caretStaysInSection(patchFor(withSections(sectionsOf(PAGE).filter((s) => s.id !== 'b'))), 'b'),
    ).toBe(false)
    expect(caretStaysInSection(patchFor({ title: 'T', sections: [] }), 'a')).toBe(false)
    expect(caretStaysInSection(patchFor(PAGE), null)).toBe(false)
  })
})

describe('the stable run (what did NOT move)', () => {
  it('keeps everything when nothing moved', () => {
    expect([...stableRun(['a', 'b', 'c'], ['a', 'b', 'c'])]).toEqual(['a', 'b', 'c'])
  })

  it('leaves out only the row that travelled', () => {
    expect([...stableRun(['a', 'b', 'c'], ['c', 'a', 'b'])]).toEqual(['a', 'b'])
  })

  it('copes with a reversal', () => {
    expect(stableRun(['a', 'b', 'c'], ['c', 'b', 'a']).size).toBe(1)
  })
})

// ---- the transaction -------------------------------------------------------

function stateOf(source: PatchSource): EditorState {
  return EditorState.create({ doc: docToProse(source), plugins: canvasPlugins() })
}

/** Apply a plan and hand back the state it produced. */
function applied(state: EditorState, next: PatchSource): EditorState {
  const patch = planCanvasPatch(snapshotProse(state.doc), next)
  const tr = buildCanvasPatch(state, patch)
  return tr ? state.apply(tr) : state
}

/** Which section the caret is in, and how far into it. */
function caretAt(state: EditorState): { id: string; offset: number } | null {
  const $from = state.selection.$from
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth)
    if (node.type.name === 'section') {
      return { id: attrString(node, 'id'), offset: state.selection.from - $from.before(depth) }
    }
  }
  return null
}

/** Put the caret at the end of a section's first paragraph. */
function caretInto(state: EditorState, id: string): EditorState {
  let at = -1
  state.doc.forEach((node, offset) => {
    if (at < 0 && node.type.name === 'section' && attrString(node, 'id') === id) {
      at = offset + 1 + node.child(0).nodeSize + 1 + node.child(1).content.size
    }
  })
  if (at < 0) throw new Error(`no section ${id}`)
  return state.apply(state.tr.setSelection(TextSelection.create(state.doc, at)))
}

const asDocument = (state: EditorState) => proseToSections(state.doc)

describe('applying a change to the page', () => {
  it.each([
    ['a body rewritten', () => {
      const next = sectionsOf(PAGE)
      next[1] = { ...next[1]!, body: 'brand new turn\n\nwith two paragraphs' }
      return withSections(next)
    }],
    ['a heading renamed', () => {
      const next = sectionsOf(PAGE)
      next[0] = { ...next[0]!, title: 'Opening' }
      return withSections(next)
    }],
    ['the document renamed', () => ({ ...PAGE, title: 'A new name' })],
    ['a section added in the middle', () => {
      const next = sectionsOf(PAGE)
      next.splice(2, 0, { id: 'd', title: 'Bridge', body: 'bridging' })
      return withSections(next)
    }],
    ['a section added at the front', () => {
      const next = sectionsOf(PAGE)
      next.unshift({ id: 'd', title: 'Cold open', body: 'before everything' })
      return withSections(next)
    }],
    ['a section removed', () => withSections(sectionsOf(PAGE).filter((s) => s.id !== 'b'))],
    ['two sections removed', () => withSections(sectionsOf(PAGE).filter((s) => s.id === 'a'))],
    ['a row dragged to the top', () => {
      const [a, b, c] = sectionsOf(PAGE)
      return withSections([c!, a!, b!])
    }],
    ['a row dragged to the bottom', () => {
      const [a, b, c] = sectionsOf(PAGE)
      return withSections([b!, c!, a!])
    }],
    ['everything at once', () => {
      const [a, , c] = sectionsOf(PAGE)
      return withSections(
        [{ ...c!, body: 'landed differently' }, { id: 'd', title: 'New', body: 'new words' }, a!],
        'All change',
      )
    }],
    ['a whole different draft (the re-parse fallback)', () => ({
      title: 'Other',
      sections: [{ id: 'x', title: 'X', body: 'x words' }],
    })],
  ])('ends up holding exactly the document that arrived: %s', (_name, build) => {
    const next = build()
    const after = applied(stateOf(PAGE), next)
    expect(asDocument(after)).toEqual({
      title: next.title,
      sections: next.sections.map((s) => ({
        id: s.id,
        title: s.title,
        body: s.body,
        marks: 'marks' in s ? (s.marks ?? []) : [],
        // Always present on the way out of the canvas, exactly like `marks` above and
        // for the same reason (ADR 0175). Empty here because no fixture sets one; the
        // stored `Section` drops an empty list rather than carrying residue.
        paragraphDirections:
          'paragraphDirections' in s ? ((s as { paragraphDirections?: unknown[] }).paragraphDirections ?? []) : [],
      })),
    })
  })

  it('leaves the caret exactly where it was when its section was untouched', () => {
    const start = caretInto(stateOf(PAGE), 'c')
    const before = caretAt(start)
    const next = sectionsOf(PAGE)
    next[0] = { ...next[0]!, body: 'somebody else rewrote the hook' }
    expect(caretAt(applied(start, withSections(next)))).toEqual(before)
  })

  /**
   * THE TAKE-SWAP CASE (ADR 0140). Choosing a take rewrites ONE section's words from
   * outside the canvas, so the caret's own offsets inside those words are not worth
   * keeping — but the SECTION is. Before this, ProseMirror's ordinary mapping put the
   * caret at the very end of the replaced range, which is not a text position, and
   * `Selection.near` then searched FORWARD and landed it in the NEXT section's heading:
   * the Inspector's selection followed the caret and the writer's card jumped to a
   * section they had not asked for. Now the caret is parked at the start of the words
   * that arrived, in the section it was already in.
   */
  it('keeps the caret in its own section when that section’s words are replaced', () => {
    const start = caretInto(stateOf(PAGE), 'b')
    const next = sectionsOf(PAGE)
    next[1] = { ...next[1]!, body: 'a take swapped in' }
    const after = applied(start, withSections(next))
    expect(caretAt(after)?.id).toBe('b')
    expect(after.selection.empty).toBe(true)
    expect(after.selection.$from.parent.textContent).toBe('a take swapped in')
  })

  it('carries the caret along when its section is merely dragged elsewhere', () => {
    const start = caretInto(stateOf(PAGE), 'c')
    const before = caretAt(start)
    const [a, b, c] = sectionsOf(PAGE)
    const after = applied(start, withSections([c!, a!, b!]))
    expect(caretAt(after)).toEqual(before)
    // …and it really is at the end of that section's first line, not just nominally.
    expect(after.selection.$from.parent.textContent).toBe('the landing')
  })

  it('keeps the caret when a section is added somewhere else on the page', () => {
    const start = caretInto(stateOf(PAGE), 'a')
    const before = caretAt(start)
    const next = sectionsOf(PAGE)
    next.push({ id: 'd', title: 'Added', body: 'added' })
    expect(caretAt(applied(start, withSections(next)))).toEqual(before)
  })

  it('keeps the caret when another section is removed', () => {
    const start = caretInto(stateOf(PAGE), 'a')
    const before = caretAt(start)
    const next = sectionsOf(PAGE).filter((s) => s.id !== 'c')
    expect(caretAt(applied(start, withSections(next)))).toEqual(before)
  })

  it('does nothing at all when nothing changed', () => {
    const state = stateOf(PAGE)
    expect(buildCanvasPatch(state, planCanvasPatch(snapshotProse(state.doc), PAGE))).toBeNull()
  })

  it('marks the change as arriving from outside, and keeps it out of the canvas history', () => {
    const state = stateOf(PAGE)
    const next = sectionsOf(PAGE)
    next[1] = { ...next[1]!, body: 'changed elsewhere' }
    const tr = buildCanvasPatch(state, planCanvasPatch(snapshotProse(state.doc), withSections(next)))
    expect(tr).not.toBeNull()
    expect(tr?.getMeta(SYNC_META)).toBe(true)
    expect(tr?.getMeta('addToHistory')).toBe(false)
    // The writer typed none of this, so there is nothing here for their ⌘Z to find.
    expect(undoDepth(state.apply(tr!))).toBe(0)
  })

  it('leaves a section that did not change as the very same node', () => {
    const state = stateOf(PAGE)
    const untouched = state.doc.child(3) // title · a · b · c
    const next = sectionsOf(PAGE)
    next[0] = { ...next[0]!, body: 'only the hook moved on' }
    const after = applied(state, withSections(next))
    expect(after.doc.child(3)).toBe(untouched)
  })

  it('keeps a section node whole through a drag, words and all', () => {
    const state = stateOf(PAGE)
    const moved = state.doc.child(3)
    const [a, b, c] = sectionsOf(PAGE)
    const after = applied(state, withSections([c!, a!, b!]))
    expect(after.doc.child(1)).toBe(moved)
  })
})

/**
 * The step in the editor's own history (`act`), and the size of it. What an act kept OUT of the
 * history does to the typing under it is the fault this exists for: the first case shows it.
 */
describe('an act the writer can take back', () => {
  const land = (state: EditorState, next: PatchSource, act = false): EditorState => {
    const tr = buildCanvasPatch(state, planCanvasPatch(snapshotProse(state.doc), next), {}, act)
    return tr ? state.apply(tr) : state
  }
  const typed = (state: EditorState, text: string, at = 100_000): EditorState => state.apply(state.tr.insertText(text, state.doc.child(0).nodeSize + 8).setTime(at))
  const step = (state: EditorState, run: typeof undo): EditorState => {
    let next = state
    run(state, (tr) => (next = state.apply(tr)))
    return next
  }
  const read = (state: EditorState) => proseToSections(state.doc)
  const rewritten = () => withSections(sectionsOf(PAGE).map((section) => (section.id === 'a' ? { ...section, body: 'nothing of what stood here' } : section)))

  it('leaves the typing under it whole, where a change kept out of the history loses it', () => {
    const start = stateOf(PAGE)
    const words = typed(start, 'X')
    const lost = land(words, rewritten())
    expect(step(lost, undo).doc.eq(lost.doc)).toBe(true)

    const acted = land(words.apply(closeHistory(words.tr)), rewritten(), true)
    expect(undoDepth(acted)).toBe(2)
    const back = step(acted, undo)
    expect(read(back)).toEqual(read(words))
    expect(read(step(back, undo))).toEqual(read(start))
    expect(read(step(step(step(back, undo), redo), redo))).toEqual(read(acted))
  })

  it('is a step apart from typing straight after it, and the rest of the same act is not', () => {
    const start = stateOf(PAGE)
    const acted = land(start.apply(closeHistory(start.tr)), rewritten(), true)
    expect(undoDepth(typed(acted, 'X', Date.now()))).toBe(2)
    expect(undoDepth(land(acted, { ...rewritten(), title: 'Essays' }, true))).toBe(1)
  })

  it('replaces only the words that differ', () => {
    const body = 'The tide came in early, and the tide went out late in the day. Nobody asked about it again.\n\nA second paragraph.'
    const start = stateOf({ ...PAGE, sections: [{ id: 'a', title: 'Hook', body }] })
    const next = { ...PAGE, sections: [{ id: 'a', title: 'Hook', body: body.replaceAll('tide', 'water') }] }
    const tr = buildCanvasPatch(start, planCanvasPatch(snapshotProse(start.doc), next))!
    // The first place, the words before the second being too few to stand between two places.
    const replaced = tr.steps.map((one) => one.toJSON() as { from: number; to: number })
    expect(replaced.reduce((size, { from, to }) => size + to - from, 0)).toBeLessThan(40)
    expect(tr.doc.child(1).child(2)).toBe(start.doc.child(1).child(2))
    expect(read(start.apply(tr)).sections[0]!.body).toBe(next.sections[0]!.body)
  })

  it('replaces a line whole when another take of it is told (ADR 0262)', () => {
    const of = (told: string) => withSections([{ id: 'a', title: '', body: `So I called him.\n\n${told}\n\nThe end.`, 'line:l': { start: 18, end: 18 + told.length } } as CanvasSectionInput])
    const [one, two, empty] = [of('He said my mother is the wifi.'), of('He said\n\nyour mother is the password.'), of('')]
    const start = stateOf(one)
    const swap = buildCanvasPatch(start, planCanvasPatch(pageOf(one), two))!
    expect(swap.steps).toHaveLength(1)
    expect(swap.doc).toEqual(docToProse(two))
    for (const [from, to] of [[two, one], [one, empty], [empty, two]] as const) expect(land(stateOf(from), to).doc).toEqual(docToProse(to))
    // Two people each choose one at once: the later is told, whole.
    const [mine, theirs] = [of('He said my son is the wifi.'), of('She said my mother is the router.')].map((next) => buildCanvasPatch(start, planCanvasPatch(pageOf(one), next))!)
    const after = theirs!.steps[0]!.map(mine!.mapping)!.apply(mine!.doc).doc!
    expect(proseToSections(after).sections[0]!.body).toBe('So I called him.\n\nShe said my mother is the router.\n\nThe end.')
  })

  it('brings a direction set on a paragraph, and keeps one through another change of the body', () => {
    const start = stateOf(PAGE)
    const at = (body: string) => [{ start: body.indexOf('second'), end: body.length, dir: 'rtl' as const }]
    const directed = withSections(sectionsOf(PAGE).map((section) => (section.id === 'a' ? { ...section, paragraphDirections: at(section.body) } : section)))
    const set = land(start, directed)
    expect(set.doc).toEqual(docToProse(directed))
    expect(set.doc.child(1).child(2).attrs.dir).toBe('rtl')
    const body = 'the hook, changed\n\nsecond beat'
    const both = withSections(sectionsOf(PAGE).map((section) => (section.id === 'a' ? { ...section, body, paragraphDirections: at(body) } : section)))
    expect(land(set, both).doc).toEqual(docToProse(both))
  })

  it('brings any page to any other, and back, whatever moved, came, went or was formatted', () => {
    // A small repeatable run of chance: the same pages every time.
    let seed = 7
    const upTo = (n: number) => (seed = (seed * 48271) % 2147483647) % n
    const words = ['tide', 'the', 'boat', 'المد', 'كل', 'in,', 'يـــوم', 'sea.']
    const page = (): PatchSource => ({
      title: words[upTo(8)]!,
      sections: ['a', 'b', 'c', 'd']
        .filter(() => upTo(4) > 0)
        .sort(() => upTo(3) - 1)
        .map((id) => {
          const body = Array.from({ length: 1 + upTo(3) }, () => Array.from({ length: upTo(30) }, () => words[upTo(8)]).join(' ')).join(['\n', '\n\n'][upTo(2)])
          const start = upTo(Math.max(1, body.length))
          return { id, title: words[upTo(8)]!, body, marks: body.length > 9 && upTo(2) ? [{ kind: 'bold' as const, start, end: Math.min(body.length, start + 9) }] : [] }
        }),
    })
    for (let run = 0; run < 300; run += 1) {
      const from = page()
      const to = page()
      if (from.sections.length === 0 || to.sections.length === 0) continue
      const start = stateOf(from)
      const acted = land(start, to, true)
      expect(snapshotProse(acted.doc)).toEqual(snapshotProse(docToProse(to)))
      expect(step(acted, undo).doc.eq(start.doc)).toBe(true)
      expect(step(step(acted, undo), redo).doc.eq(acted.doc)).toBe(true)
    }
  })
})
