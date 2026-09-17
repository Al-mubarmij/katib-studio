import { describe, expect, it } from 'vitest'
import { Fragment, Slice, type Node as PMNode } from 'prosemirror-model'
import { ReplaceStep, Transform } from 'prosemirror-transform'
import { CoWritingAuthority } from './authority'
import { testDoc } from './testing/testSchema'
import type { StepsFrame } from './protocol'

/** `Transform` (unlike `Transaction`) has no `insertText` shorthand — this is its own
 *  `replaceWith`, the base method `insertText` itself is built on. */
function insertText(transform: Transform, pos: number, text: string): Transform {
  return transform.replaceWith(pos, pos, transform.doc.type.schema.text(text))
}

/** `Node.toJSON()` is typed `any` in `prosemirror-model`; every call site here narrows it. */
function toJSON(doc: PMNode): unknown {
  return doc.toJSON()
}

describe('CoWritingAuthority', () => {
  it('docFrame reflects the version and the held document', () => {
    const authority = new CoWritingAuthority(testDoc(['hello']), 1)
    const frame = authority.docFrame()
    expect(frame).toEqual({ t: 'doc', epoch: 1, version: 0, doc: toJSON(testDoc(['hello'])) })
  })

  it('docFrame carries `to` only when asked', () => {
    const authority = new CoWritingAuthority(testDoc(['hello']), 1)
    expect(authority.docFrame('peer-1').to).toBe('peer-1')
    expect(authority.docFrame().to).toBeUndefined()
  })

  it('accepts steps at the current version, advances the version, and returns a confirmed frame whose version is the version BEFORE them', () => {
    const doc = testDoc(['hello'])
    const authority = new CoWritingAuthority(doc, 1)
    const transform = insertText(new Transform(doc), 6, '!')
    const stepsJSON = transform.steps.map((step): unknown => step.toJSON())

    const frame: StepsFrame = { t: 'steps', epoch: 1, version: 0, clientID: 7, steps: stepsJSON }
    const confirmed = authority.receive(frame)

    expect(confirmed).not.toBeNull()
    expect(confirmed?.version).toBe(0)
    expect(confirmed?.epoch).toBe(1)
    expect(confirmed?.clientIDs).toEqual([7])
    expect(authority.currentVersion()).toBe(1)
    expect(authority.currentDoc().toJSON()).toEqual(transform.doc.toJSON())
  })

  it('refuses a frame from the wrong epoch', () => {
    const authority = new CoWritingAuthority(testDoc(['hello']), 1)
    expect(authority.receive({ t: 'steps', epoch: 2, version: 0, clientID: 1, steps: [] })).toBeNull()
  })

  it('refuses a stale version once another peer’s steps have already landed', () => {
    const doc = testDoc(['hello'])
    const authority = new CoWritingAuthority(doc, 1)
    const stepsJSON = insertText(new Transform(doc), 6, '!').steps.map((step): unknown => step.toJSON())
    expect(authority.receive({ t: 'steps', epoch: 1, version: 0, clientID: 1, steps: stepsJSON })).not.toBeNull()
    // The same version submitted again — the authority has already moved to version 1.
    expect(authority.receive({ t: 'steps', epoch: 1, version: 0, clientID: 2, steps: stepsJSON })).toBeNull()
    expect(authority.currentVersion()).toBe(1)
  })

  it('refuses an empty steps array', () => {
    const authority = new CoWritingAuthority(testDoc(['hello']), 1)
    expect(authority.receive({ t: 'steps', epoch: 1, version: 0, clientID: 1, steps: [] })).toBeNull()
  })

  it('fails closed on a step that cannot be decoded — the document is untouched', () => {
    const doc = testDoc(['hello'])
    const authority = new CoWritingAuthority(doc, 1)
    const before = toJSON(authority.currentDoc())
    expect(
      authority.receive({ t: 'steps', epoch: 1, version: 0, clientID: 1, steps: [{ stepType: 'not-a-real-step' }] }),
    ).toBeNull()
    expect(authority.currentVersion()).toBe(0)
    expect(authority.currentDoc().toJSON()).toEqual(before)
  })

  it('fails closed on a step whose target no longer exists — a position past the end of the doc', () => {
    const doc = testDoc(['hi'])
    const authority = new CoWritingAuthority(doc, 1)
    // `doc` is `<doc><p>hi</p></doc>`, size 6; position 999 is nowhere in it.
    const slice = new Slice(Fragment.from(doc.type.schema.text('x')), 0, 0)
    const badStep = new ReplaceStep(999, 999, slice)
    expect(
      authority.receive({ t: 'steps', epoch: 1, version: 0, clientID: 1, steps: [badStep.toJSON() as unknown] }),
    ).toBeNull()
    expect(authority.currentVersion()).toBe(0)
  })

  it('accepts a batch of several steps in one frame, advancing the version by the batch size', () => {
    const doc = testDoc(['hello'])
    const authority = new CoWritingAuthority(doc, 1)
    let transform = new Transform(doc)
    transform = insertText(transform, 6, 'A')
    transform = insertText(transform, 7, 'B')
    transform = insertText(transform, 8, 'C')
    expect(transform.steps.length).toBe(3)
    const confirmed = authority.receive({
      t: 'steps',
      epoch: 1,
      version: 0,
      clientID: 9,
      steps: transform.steps.map((step): unknown => step.toJSON()),
    })
    expect(confirmed?.clientIDs).toEqual([9, 9, 9])
    expect(authority.currentVersion()).toBe(3)
    expect(authority.currentDoc().toJSON()).toEqual(transform.doc.toJSON())
  })
})
