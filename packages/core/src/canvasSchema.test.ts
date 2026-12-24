/**
 * The schema's version and the upgrade of what was stored under an older one (G-1; ADR 0240 §1,
 * D-1): at the current version the JSON is read as it is; a newer one is refused; an additive
 * change reads old JSON with its defaults and no upgrade at all; and a document and a step go
 * through the one upgrade, a step's slice and its mark included. Plain Node, no DOM.
 */
import { describe, expect, it } from 'vitest'
import { Schema, type NodeSpec } from 'prosemirror-model'
import { Step, Transform } from 'prosemirror-transform'
import {
  CANVAS_SCHEMA_VERSION,
  CANVAS_VERSIONING,
  canvasSchema,
  upgradeCanvasJSON,
  upgradeCanvasJSONThrough,
  type CanvasUpgrade,
} from './canvasSchema'

const s = canvasSchema

function makeDoc(text: string) {
  return s.node('doc', null, [
    s.node('title', null, [s.text('A title')]),
    s.node('section', { id: 's1' }, [s.node('heading', null, [s.text('Opening')]), s.node('paragraph', null, [s.text(text)])]),
  ])
}

/** The end of the section's paragraph. */
function paragraphEnd(doc: ReturnType<typeof makeDoc>): number {
  const section = doc.child(1)
  return doc.child(0).nodeSize + 1 + section.child(0).nodeSize + 1 + section.child(1).content.size
}

/** The canvas schema with one attribute added to a paragraph, as an additive change would. */
function schemaWithAlign(): Schema {
  const paragraph = s.spec.nodes.get('paragraph') as NodeSpec
  return new Schema({
    nodes: s.spec.nodes.update('paragraph', { ...paragraph, attrs: { ...paragraph.attrs, align: { default: 'start' } } }),
    marks: s.spec.marks,
  })
}

describe('upgradeCanvasJSON', () => {
  it('reads JSON written at the current version as it is', () => {
    const json = makeDoc('One').toJSON() as unknown
    expect(CANVAS_SCHEMA_VERSION).toBe(3)
    expect(upgradeCanvasJSON(json, CANVAS_SCHEMA_VERSION)).toBe(json)
    // Versions 2 (S-17) and 3 (VD-18) only added marks and attributes with defaults: older JSON reads as it is.
    expect(upgradeCanvasJSON(json, 1)).toEqual(json)
    expect(upgradeCanvasJSON(json, 2)).toEqual(json)
    expect(CANVAS_VERSIONING).toEqual({ version: CANVAS_SCHEMA_VERSION, upgrade: upgradeCanvasJSON })
  })

  it('refuses JSON a newer schema wrote, and a number that is not a version', () => {
    const json = makeDoc('One').toJSON() as unknown
    expect(() => upgradeCanvasJSON(json, CANVAS_SCHEMA_VERSION + 1)).toThrow(/newer/)
    expect(() => upgradeCanvasJSON(json, 0)).toThrow(/Not a canvas schema version/)
    expect(() => upgradeCanvasJSON(json, 1.5)).toThrow(/Not a canvas schema version/)
    expect(() => upgradeCanvasJSONThrough(json, 1, 3, { 2: {} })).toThrow(/No upgrade to canvas schema 3/)
  })

  it('an added attribute with a default reads version-1 JSON, a document and a step, with no upgrade', () => {
    const next = schemaWithAlign()
    const doc = makeDoc('One')
    const read = next.nodeFromJSON(doc.toJSON())
    read.check()
    expect(read.child(1).child(1).attrs).toEqual({ sep: '\n\n', dir: '', lang: '', unchecked: false, split: '', join: '', align: 'start' })

    // A step made under version 1 that carries a paragraph in its slice.
    const step = new Transform(doc).split(paragraphEnd(doc) - 1).steps[0]!.toJSON() as unknown
    const applied = Step.fromJSON(next, step).apply(read)
    expect(applied.doc).not.toBeNull()
    expect(applied.doc!.child(1).childCount).toBe(3)
    expect(applied.doc!.child(1).child(2).attrs.align).toBe('start')
  })

  it('takes a document and a step through the same upgrade, a slice\'s nodes and a mark included', () => {
    // A test chain: version 2 gives every paragraph an `align` and every highlight a colour.
    const upgrades: Record<number, CanvasUpgrade> = {
      2: {
        node: (json) => (json.type === 'paragraph' ? { ...json, attrs: { ...(json.attrs as object), align: 'end' } } : json),
        mark: (json) => (json.type === 'highlight' ? { ...json, attrs: { value: 'yellow' } } : json),
      },
    }
    const next = schemaWithAlign()
    const highlight = s.marks.highlight.create()
    const doc = s.node('doc', null, [
      s.node('title', null, [s.text('A title')]),
      s.node('section', { id: 's1' }, [s.node('heading', null, [s.text('Opening')]), s.node('paragraph', null, [s.text('One', [highlight])])]),
    ])

    const upgradedDoc = next.nodeFromJSON(upgradeCanvasJSONThrough(doc.toJSON(), 1, 2, upgrades))
    upgradedDoc.check()
    const paragraph = upgradedDoc.child(1).child(1)
    expect(paragraph.attrs.align).toBe('end')
    expect(paragraph.child(0).marks[0]!.attrs.value).toBe('yellow')

    const at = paragraphEnd(doc)
    const insert = new Transform(doc).insert(at, s.node('paragraph', null, [s.text('Two')]).content).steps[0]!.toJSON() as unknown
    const split = new Transform(doc).split(at - 1).steps[0]!.toJSON() as { slice: { content: { type: string; attrs?: Record<string, unknown> }[] } }
    // The title's first word highlighted: a step that carries a mark and no nodes.
    const mark = new Transform(doc).addMark(1, 2, highlight).steps[0]!.toJSON() as unknown

    const upgradedSplit = upgradeCanvasJSONThrough(split, 1, 2, upgrades) as typeof split
    expect(upgradedSplit.slice.content.map((node) => node.attrs?.align)).toEqual(['end', 'end'])
    expect(Step.fromJSON(next, upgradedSplit).apply(upgradedDoc).doc!.child(1).childCount).toBe(3)
    expect(upgradeCanvasJSONThrough(mark, 1, 2, upgrades)).toMatchObject({ stepType: 'addMark', mark: { type: 'highlight', attrs: { value: 'yellow' } } })
    // A step with no nodes or marks in it, and anything that is neither, pass through untouched.
    expect(upgradeCanvasJSONThrough(insert, 1, 2, upgrades)).toEqual(insert)
    expect(upgradeCanvasJSONThrough({ stepType: 'replace', from: 1, to: 2 }, 1, 2, upgrades)).toEqual({ stepType: 'replace', from: 1, to: 2 })
    expect(upgradeCanvasJSONThrough('text', 1, 2, upgrades)).toBe('text')
    // The JSON given is never changed in place.
    expect(split.slice.content.map((node) => node.attrs?.align)).toEqual([undefined, undefined])
  })
})
