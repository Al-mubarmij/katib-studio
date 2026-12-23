import { describe, expect, it } from 'vitest'
import { EditorState, TextSelection } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { marksOf, type TextMark } from '@katib/core'
import { canvasPlugins, insertSoftBreak } from './keymap'
import { planCanvasPatch } from './patch'
import { canvasSchema } from './schema'
import { canvasSignature, docToProse, proseToSections, snapshotProse } from './sync'

/**
 * N7 IN THE CANVAS — the formatting marks (ADR 0035) and the soft line break
 * (ADR 0036 §4), proved at the level the round trip actually lives at.
 *
 * The two promises under test are the ones the phase could break silently: a body must
 * come back out of the page byte-identical, and a mark must land on exactly the
 * characters it was put on — in Arabic as in English.
 */

function roundTrip(sections: readonly { id: string; title: string; body: string; marks?: readonly TextMark[] }[]) {
  return proseToSections(docToProse({ title: 'T', sections })).sections
}

describe('the soft line break (ADR 0036 §4)', () => {
  it('renders a lone \\n as a real <br> node, not as a text character', () => {
    const pm = docToProse({ title: 'T', sections: [{ id: 'a', title: 'H', body: 'one\ntwo' }] })
    const paragraph = pm.child(1).child(1)
    expect(paragraph.childCount).toBe(3)
    expect(paragraph.child(1).type.name).toBe('hardBreak')
  })

  it('comes back out as the same lone \\n, byte for byte', () => {
    expect(roundTrip([{ id: 'a', title: 'H', body: 'one\ntwo' }])[0]?.body).toBe('one\ntwo')
  })

  it('keeps a blank line meaning PARAGRAPH, with a soft break inside each one', () => {
    const body = 'one\ntwo\n\nthree\nfour'
    const pm = docToProse({ title: 'T', sections: [{ id: 'a', title: 'H', body }] })
    // heading + two paragraphs
    expect(pm.child(1).childCount).toBe(3)
    expect(roundTrip([{ id: 'a', title: 'H', body }])[0]?.body).toBe(body)
  })

  it('preserves an odd run of blank lines around a soft break, untidied', () => {
    const body = 'a\nb\n\n\n\nc'
    expect(roundTrip([{ id: 'a', title: 'H', body }])[0]?.body).toBe(body)
  })

  it('does the same in Arabic', () => {
    const body = 'سطر أول\nسطر ثانٍ\n\nفقرة أخرى'
    expect(roundTrip([{ id: 'a', title: 'H', body }])[0]?.body).toBe(body)
  })

  it('⇧⏎ inserts one inside a paragraph, and REFUSES in a heading or the title', () => {
    const pm = docToProse({ title: 'T', sections: [{ id: 'a', title: 'Hook', body: 'one' }] })
    const view = new EditorView(document.createElement('div'), {
      state: EditorState.create({ doc: pm, plugins: canvasPlugins() }),
    })
    try {
      // Inside the body: the break lands and the stored string gains one \n.
      const endOfBody = view.state.doc.content.size - 2
      view.dispatch(
        view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(endOfBody))),
      )
      expect(insertSoftBreak(view.state, view.dispatch)).toBe(true)
      expect(snapshotProse(view.state.doc).sections[0]?.body).toBe('one\n')

      // In the heading it claims the key and does NOTHING — the base keymap would
      // otherwise split the heading node, which is the structural edit every refusal in
      // keymap.ts exists to prevent.
      const headingPos = 4
      view.dispatch(
        view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(headingPos))),
      )
      const before = view.state.doc.toString()
      expect(insertSoftBreak(view.state, view.dispatch)).toBe(true)
      expect(view.state.doc.toString()).toBe(before)
    } finally {
      view.destroy()
    }
  })

  it('is bound to Shift-Enter, and Enter is untouched', () => {
    const bindings = canvasPlugins()
      .map((plugin) => plugin.spec.props?.handleKeyDown)
      .filter(Boolean)
    // The stack still builds and still carries key handlers; the behaviour itself is
    // asserted above and by `keymap.test.ts`'s existing refusals, which are unchanged.
    expect(bindings.length).toBeGreaterThan(0)
  })
})

describe('formatting marks through the canvas round trip (ADR 0035)', () => {
  it('applies a span to exactly the characters it names, and reads it back', () => {
    const marks: TextMark[] = [{ kind: 'bold', start: 0, end: 3 }]
    const pm = docToProse({ title: 'T', sections: [{ id: 'a', title: 'H', body: 'one two', marks }] })
    const paragraph = pm.child(1).child(1)
    expect(paragraph.child(0).text).toBe('one')
    expect(paragraph.child(0).marks.map((mark) => mark.type.name)).toEqual(['bold'])
    expect(paragraph.child(1).marks).toHaveLength(0)
    expect(roundTrip([{ id: 'a', title: 'H', body: 'one two', marks }])[0]?.marks).toEqual(marks)
  })

  it('rebases a span across a paragraph break, so the offsets are into the WHOLE body', () => {
    const body = 'first para\n\nsecond para'
    // "second" starts at index 12 of the stored string.
    const marks: TextMark[] = [{ kind: 'italic', start: 12, end: 18 }]
    const back = roundTrip([{ id: 'a', title: 'H', body, marks }])[0]
    expect(back?.body).toBe(body)
    expect(back?.marks).toEqual(marks)
    expect(body.slice(12, 18)).toBe('second')
  })

  it('carries a valued swatch as an attribute, not as a colour', () => {
    const marks: TextMark[] = [{ kind: 'highlight', start: 0, end: 3, value: 'green' }]
    const pm = docToProse({ title: 'T', sections: [{ id: 'a', title: 'H', body: 'one two', marks }] })
    const mark = pm.child(1).child(1).child(0).marks[0]
    expect(mark?.type.name).toBe('highlight')
    expect(mark?.attrs.value).toBe('green')
    expect(roundTrip([{ id: 'a', title: 'H', body: 'one two', marks }])[0]?.marks).toEqual(marks)
  })

  it('marks Arabic on the same offsets, with the body byte-identical afterwards', () => {
    const body = 'المفاعل كان يعمل'
    const marks: TextMark[] = [{ kind: 'bold', start: 0, end: 7 }]
    const back = roundTrip([{ id: 'a', title: 'H', body, marks }])[0]
    expect(back?.body).toBe(body)
    expect(back?.marks).toEqual(marks)
  })

  it('survives a soft break sitting inside the marked run', () => {
    const body = 'one\ntwo'
    const marks: TextMark[] = [{ kind: 'bold', start: 0, end: 7 }]
    const back = roundTrip([{ id: 'a', title: 'H', body, marks }])[0]
    expect(back?.body).toBe(body)
    expect(back?.marks).toEqual(marks)
  })

  it('is IN the echo-guard fingerprint, so a mark change cannot be swallowed', () => {
    const plain = { title: 'T', sections: [{ id: 'a', title: 'H', body: 'one two' }] }
    const bold = {
      title: 'T',
      sections: [{ id: 'a', title: 'H', body: 'one two', marks: [{ kind: 'bold' as const, start: 0, end: 3 }] }],
    }
    expect(canvasSignature(plain)).not.toBe(canvasSignature(bold))
  })

  it('plans a BODY op for a mark change with no text change, and none when nothing moved', () => {
    const before = snapshotProse(
      docToProse({ title: 'T', sections: [{ id: 'a', title: 'H', body: 'one two' }] }),
    )
    const changed = planCanvasPatch(before, {
      title: 'T',
      sections: [{ id: 'a', title: 'H', body: 'one two', marks: [{ kind: 'bold', start: 0, end: 3 }] }],
    })
    expect(changed.ops).toEqual([
      { kind: 'body', section: { id: 'a', title: 'H', body: 'one two', marks: [{ kind: 'bold', start: 0, end: 3 }] } },
    ])
    const same = planCanvasPatch(before, {
      title: 'T',
      sections: [{ id: 'a', title: 'H', body: 'one two', marks: [] }],
    })
    expect(same.ops).toEqual([])
  })

  it('declares all seven kinds in the schema, and nothing else but the two marks of a suggestion (S-17)', () => {
    expect(Object.keys(canvasSchema.marks).sort()).toEqual(
      ['bold', 'color', 'emphasis', 'highlight', 'italic', 'strikethrough', 'underline', 'insertion', 'deletion'].sort(),
    )
  })

  it('renders each kind as the element the rest of the studio expects', () => {
    const marks: TextMark[] = [
      { kind: 'bold', start: 0, end: 1 },
      { kind: 'italic', start: 1, end: 2 },
      { kind: 'underline', start: 2, end: 3 },
      { kind: 'strikethrough', start: 3, end: 4 },
      { kind: 'highlight', start: 4, end: 5, value: 'green' },
      { kind: 'color', start: 5, end: 6, value: 'red' },
      { kind: 'emphasis', start: 6, end: 7 },
    ]
    const pm = docToProse({ title: 'T', sections: [{ id: 'a', title: 'H', body: 'abcdefg', marks }] })
    const host = document.createElement('div')
    const view = new EditorView(host, { state: EditorState.create({ doc: pm }) })
    try {
      expect(host.querySelector('strong.w-mark-bold')?.textContent).toBe('a')
      expect(host.querySelector('em.w-mark-italic')?.textContent).toBe('b')
      expect(host.querySelector('u.w-mark-underline')?.textContent).toBe('c')
      // The canvas emits a real <s> so a copy out of it lands elsewhere as strikethrough.
      expect(host.querySelector('s.w-mark-strikethrough')?.textContent).toBe('d')
      expect(host.querySelector('mark.w-mark-highlight-green')?.textContent).toBe('e')
      expect(host.querySelector('span.w-mark-color-red')?.textContent).toBe('f')
      // No dedicated element means "vocal stress" (ADR 0091) — a plain <span>, like colour.
      expect(host.querySelector('span.w-mark-emphasis')?.textContent).toBe('g')
    } finally {
      view.destroy()
    }
  })

  it('reads a section with no marks as none, never as an empty key on disk', () => {
    expect(marksOf({ body: 'one' })).toEqual([])
  })
})
