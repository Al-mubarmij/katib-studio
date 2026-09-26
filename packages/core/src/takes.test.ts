import { describe, expect, it } from 'vitest'
import { type Section } from './document'
import {
  addTakeForSection,
  anchorForSection,
  chooseTakeForSection,
  cutTake,
  cutTakesFor,
  emptyTakes,
  isLabelledTake,
  labelTake,
  ensureAnchor,
  keptTakesFor,
  lostTakes,
  migrateDocTakes,
  orderedTakesFor,
  reanchorTakes,
  refileJoinedTakes,
  restoreTake,
  sectionAnchorText,
  sectionOptions,
  takePreview,
  type DocTakes,
} from './takes'

/** A deterministic id source: m1, m2, m3, … in call order. */
function counter(prefix = 'm'): () => string {
  let n = 0
  return () => `${prefix}${(n += 1)}`
}

function section(id: string, title: string, body = ''): Section {
  return { id, title, body }
}

/** A stamp with a fixed clock and a fresh deterministic id source. */
function stamp(now = '2026-08-12T10:00:00.000Z', prefix = 'm') {
  return { now, mint: counter(prefix) }
}

describe('takePreview', () => {
  it('keeps the first non-blank line, whitespace collapsed', () => {
    expect(takePreview('\n\n  The   hook   line \nsecond line')).toBe('The hook line')
  })

  it('caps a long line', () => {
    const preview = takePreview('x'.repeat(200))
    expect(preview.endsWith('…')).toBe(true)
    expect(preview.length).toBe(91)
  })

  it('is empty for blank text', () => {
    expect(takePreview('   \n\n ')).toBe('')
  })
})

describe('sectionAnchorText', () => {
  it('joins the heading and the prose', () => {
    expect(sectionAnchorText({ title: 'Hook', body: 'Once upon a time.' })).toBe(
      'Hook\n\nOnce upon a time.',
    )
  })

  it('still has something to match on when the body is empty', () => {
    expect(sectionAnchorText({ title: 'Hook', body: '' })).toBe('Hook')
    expect(sectionAnchorText({ title: '', body: 'text' })).toBe('text')
  })
})

describe('ensureAnchor', () => {
  it('mints one anchor for a section and reuses it after that', () => {
    const s = section('s1', 'Hook', 'body')
    const mint = counter()
    const first = ensureAnchor(emptyTakes(), s, mint)
    expect(first.anchorId).toBe('m1')
    const second = ensureAnchor(first.next, s, mint)
    expect(second.anchorId).toBe('m1')
    // Nothing changed, so the same object comes back (no hollow undo step, no write).
    expect(second.next).toBe(first.next)
    expect(second.next.anchors).toHaveLength(1)
  })

  it('refreshes the needle when the section text has moved on', () => {
    const mint = counter()
    const before = ensureAnchor(emptyTakes(), section('s1', 'Hook', 'old'), mint)
    const after = ensureAnchor(before.next, section('s1', 'Hook', 'new'), mint)
    expect(after.next).not.toBe(before.next)
    expect(after.next.anchors[0]?.text).toBe('Hook\n\nnew')
  })
})

describe('addTakeForSection ("Add take")', () => {
  it('files the current body as an alternate and leaves the live body alone', () => {
    const s = section('s1', 'Hook', 'the first attempt')
    const next = addTakeForSection(emptyTakes(), s, stamp())

    const anchorId = anchorForSection(next, 's1')?.id
    expect(anchorId).toBeDefined()
    const list = keptTakesFor(next, anchorId ?? '')
    expect(list).toHaveLength(1)
    expect(list[0]?.text).toBe('the first attempt')
    expect(list[0]?.preview).toBe('the first attempt')
    expect(list[0]?.createdAt).toBe('2026-08-12T10:00:00.000Z')
    // The section itself is untouched — this file never edits the document.
    expect(s.body).toBe('the first attempt')
  })

  it('lists takes in stable creation order — a new one never renumbers an existing one (ADR 0140 addendum)', () => {
    let takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'one'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    takes = addTakeForSection(takes, section('s1', 'Hook', 'two'), {
      now: '2026-08-12T11:00:00.000Z',
      mint: counter('b'),
    })
    const anchorId = anchorForSection(takes, 's1')?.id ?? ''
    // Creation order, not recency: the FIRST slot filed stays "position 1" for as long
    // as it exists, so an ordinal a writer has stepped to never quietly means something
    // else after a later "Add take" (the stable-slot rebuild, ADR 0140 addendum).
    expect(keptTakesFor(takes, anchorId).map((t) => t.text)).toEqual(['one', 'two'])
  })

  it('does nothing for a blank body', () => {
    const takes = emptyTakes()
    expect(addTakeForSection(takes, section('s1', 'Hook', '   \n '), stamp())).toBe(takes)
  })

  it('does nothing when the same text is already filed here', () => {
    const once = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'same'), stamp())
    expect(addTakeForSection(once, section('s1', 'Hook', 'same'), stamp())).toBe(once)
  })
})

describe('chooseTakeForSection ("Use this take")', () => {
  it('swaps: the take becomes the body, the body becomes a take — nothing is lost', () => {
    const before = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'attempt one'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    const anchorId = anchorForSection(before, 's1')?.id ?? ''
    const takeId = keptTakesFor(before, anchorId)[0]?.id ?? ''

    // The writer has since rewritten the live body, and now wants attempt one back.
    const live = section('s1', 'Hook', 'attempt two')
    const swapped = chooseTakeForSection(before, takeId, live, {
      now: '2026-08-12T11:00:00.000Z',
      mint: counter('b'),
    })

    expect(swapped?.body).toBe('attempt one')
    const after = swapped?.next ?? emptyTakes()
    const list = keptTakesFor(after, anchorId)
    expect(list).toHaveLength(1)
    expect(list[0]?.text).toBe('attempt two')
  })

  it('re-points the anchor at the text that is now live', () => {
    const before = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'attempt one'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    const anchorId = anchorForSection(before, 's1')?.id ?? ''
    const takeId = keptTakesFor(before, anchorId)[0]?.id ?? ''
    const swapped = chooseTakeForSection(before, takeId, section('s1', 'Hook', 'attempt two'), {
      now: '2026-08-12T11:00:00.000Z',
      mint: counter('b'),
    })
    expect(swapped?.next.anchors[0]?.text).toBe('Hook\n\nattempt one')
  })

  it('files nothing when the outgoing body was blank', () => {
    const before = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'written'), stamp())
    const anchorId = anchorForSection(before, 's1')?.id ?? ''
    const takeId = keptTakesFor(before, anchorId)[0]?.id ?? ''
    const swapped = chooseTakeForSection(before, takeId, section('s1', 'Hook', ''), {
      now: '2026-08-12T11:00:00.000Z',
      mint: counter('b'),
    })
    expect(swapped?.body).toBe('written')
    expect(keptTakesFor(swapped?.next ?? emptyTakes(), anchorId)).toHaveLength(0)
  })

  it('returns null for an unknown take', () => {
    expect(chooseTakeForSection(emptyTakes(), 'nope', section('s1', 'Hook'), stamp())).toBeNull()
  })

  it('a take whose section is gone can be used in another one, and lands under it', () => {
    // A take filed against s1, which is then deleted: the take is lost.
    const filed = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'the orphaned line'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    const elsewhere = section('s2', 'Outro', 'nothing here resembles the hook at all')
    const orphaned = reanchorTakes(filed, [elsewhere], counter('z')).next
    const takeId = lostTakes(orphaned)[0]?.id ?? ''

    const used = chooseTakeForSection(orphaned, takeId, elsewhere, {
      now: '2026-08-12T11:00:00.000Z',
      mint: counter('b'),
    })

    expect(used?.body).toBe('the orphaned line')
    const after = used?.next ?? emptyTakes()
    // Nothing is orphaned any more, and the outgoing body is filed under s2's own anchor.
    expect(lostTakes(after)).toEqual([])
    const s2Anchor = anchorForSection(after, 's2')?.id ?? ''
    expect(keptTakesFor(after, s2Anchor).map((t) => t.text)).toEqual([
      'nothing here resembles the hook at all',
    ])
  })
})

describe('stepping stability (ADR 0140 addendum, register row 47) — RED-FIRST EVIDENCE', () => {
  it('stepping between existing alternates never mints a new id or drops one', () => {
    // Two alternates, both filed with the SAME mint counter so their ids are known.
    let takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'alpha'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('t'),
    })
    const anchorId = anchorForSection(takes, 's1')?.id ?? ''
    const altOne = keptTakesFor(takes, anchorId)[0]?.id ?? ''
    takes = addTakeForSection(takes, section('s1', 'Hook', 'beta'), {
      now: '2026-08-12T10:01:00.000Z',
      mint: counter('u'),
    })
    const altTwo = keptTakesFor(takes, anchorId).find((t) => t.id !== altOne)?.id ?? ''

    // Step to altOne, then to altTwo — a stable-slot model changes only WHICH slot is
    // live; today's model re-files the slot being left as a brand-new take every time.
    const first = chooseTakeForSection(takes, altOne, section('s1', 'Hook', 'live text'), {
      now: '2026-08-12T10:02:00.000Z',
      mint: counter('v'),
    })
    const second = chooseTakeForSection(first?.next ?? takes, altTwo, section('s1', 'Hook', 'alpha'), {
      now: '2026-08-12T10:03:00.000Z',
      mint: counter('w'),
    })

    // THE DEFECT: both original alternate ids should still be reachable somewhere in
    // the document's takes after two steps — nothing should have needed a fresh id.
    const allIds = (second?.next.takes ?? []).map((t) => t.id)
    expect(allIds).toEqual(expect.arrayContaining([altOne, altTwo]))
  })

  it('N steps among established slots change only currentId — the array itself never reorders', () => {
    let takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'one'), stamp('2026-08-12T10:00:00.000Z', 'a'))
    takes = addTakeForSection(takes, section('s1', 'Hook', 'two'), stamp('2026-08-12T10:01:00.000Z', 'b'))
    takes = addTakeForSection(takes, section('s1', 'Hook', 'three'), stamp('2026-08-12T10:02:00.000Z', 'c'))
    const anchorId = anchorForSection(takes, 's1')?.id ?? ''

    // Establish a real currentId first (the first-ever step, which mints exactly once —
    // the same thing the very first swap has always done).
    const established = chooseTakeForSection(
      takes,
      keptTakesFor(takes, anchorId)[0]?.id ?? '',
      section('s1', 'Hook', 'live'),
      stamp('2026-08-12T10:03:00.000Z', 'd'),
    )
    let cursor = established?.next ?? takes
    const order = orderedTakesFor(cursor, anchorId)
    const idsInOrder = order.map((t) => t.id)
    expect(idsInOrder).toHaveLength(4) // the 3 filed slots + the one just materialized

    // Step Previous/Next repeatedly among the now-established slots.
    const steps = [order[1]?.id ?? '', order[2]?.id ?? '', order[0]?.id ?? '', order[3]?.id ?? '']
    for (const targetId of steps) {
      const anchorNow = cursor.anchors.find((a) => a.id === anchorId)
      const liveText = anchorNow ? cursor.takes.find((t) => t.id === anchorNow.currentId)?.text ?? '' : ''
      const stepped = chooseTakeForSection(cursor, targetId, section('s1', 'Hook', liveText), stamp('2026-08-12T11:00:00.000Z', 'z'))
      expect(stepped).not.toBeNull()
      cursor = stepped?.next ?? cursor
      // THE ASSERTION: the array of ids, IN ORDER, is byte-for-byte the same after
      // every step — only `currentId` moved.
      expect(orderedTakesFor(cursor, anchorId).map((t) => t.id)).toEqual(idsInOrder)
      expect(cursor.anchors.find((a) => a.id === anchorId)?.currentId).toBe(targetId)
    }
  })
})

describe('the "nothing lost" round trip (ADR 0140 addendum)', () => {
  it('an edit made to the live body since it was chosen comes back when stepping back to it', () => {
    let takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'draft one'), stamp('2026-08-12T10:00:00.000Z', 'a'))
    takes = addTakeForSection(takes, section('s1', 'Hook', 'draft two'), stamp('2026-08-12T10:01:00.000Z', 'b'))
    const anchorId = anchorForSection(takes, 's1')?.id ?? ''
    const [slotX, slotY] = keptTakesFor(takes, anchorId)

    // Step to X for the first time (materializes the currently-live text as a slot too).
    const toX = chooseTakeForSection(takes, slotX?.id ?? '', section('s1', 'Hook', 'what was live before any step'), stamp('2026-08-12T10:02:00.000Z', 'c'))
    expect(toX?.body).toBe('draft one')

    // The writer keeps typing in X's slot — this new text is NOT filed anywhere yet.
    const editedBody = 'draft one, heavily rewritten by the writer'

    // Step away to Y. The edit above must be written back into X's own slot before the
    // pointer moves — nothing typed since X was chosen may be lost.
    const toY = chooseTakeForSection(toX?.next ?? takes, slotY?.id ?? '', section('s1', 'Hook', editedBody), stamp('2026-08-12T10:03:00.000Z', 'd'))
    expect(toY?.body).toBe('draft two')

    // Step BACK to X. The edited text — not the original pre-edit "draft one" — must
    // be what comes back.
    const backToX = chooseTakeForSection(toY?.next ?? takes, slotX?.id ?? '', section('s1', 'Hook', 'draft two'), stamp('2026-08-12T10:04:00.000Z', 'e'))
    expect(backToX?.body).toBe(editedBody)
  })
})

describe('cutTake never removes the currently embedded slot (ADR 0140 addendum)', () => {
  it('refuses to cut a take that is presently live, same no-op contract as an unknown id', () => {
    let takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'one'), stamp('2026-08-12T10:00:00.000Z', 'a'))
    takes = addTakeForSection(takes, section('s1', 'Hook', 'two'), stamp('2026-08-12T10:01:00.000Z', 'b'))
    const anchorId = anchorForSection(takes, 's1')?.id ?? ''
    const slot = keptTakesFor(takes, anchorId)[0]
    const stepped = chooseTakeForSection(takes, slot?.id ?? '', section('s1', 'Hook', 'live'), stamp('2026-08-12T10:02:00.000Z', 'c'))
    const after = stepped?.next ?? takes
    const currentId = after.anchors.find((a) => a.id === anchorId)?.currentId
    expect(currentId).toBe(slot?.id)

    expect(cutTake(after, currentId ?? '')).toBe(after)
  })
})

describe('migrateDocTakes — bringing pre-rebuild data forward (ADR 0140 addendum)', () => {
  it('mints a live slot from the CURRENT section body and points currentId at it', () => {
    // A shape from before the rebuild: an anchor with kept takes but no `currentId`
    // field at all, exactly what JSON.parse of an old save produces.
    const old = {
      anchors: [{ id: 'anc-1', sectionId: 's1', text: 'Hook\n\nthe live text' }],
      takes: [
        { id: 'take-old-1', anchorId: 'anc-1', text: 'older attempt', preview: 'older attempt', createdAt: '2026-08-01T00:00:00.000Z', state: 'kept' },
        { id: 'take-old-2', anchorId: 'anc-1', text: 'newer attempt', preview: 'newer attempt', createdAt: '2026-08-02T00:00:00.000Z', state: 'kept' },
      ],
    } as unknown as DocTakes

    const migrated = migrateDocTakes(old, [section('s1', 'Hook', 'the live text')], stamp('2026-08-27T00:00:00.000Z', 'mig'))

    const anchor = migrated.anchors.find((a) => a.id === 'anc-1')
    expect(anchor?.currentId).not.toBeNull()
    const liveSlot = migrated.takes.find((t) => t.id === anchor?.currentId)
    expect(liveSlot?.text).toBe('the live text')
    // Nothing already filed moved, was renumbered, or was duplicated.
    expect(migrated.takes.find((t) => t.id === 'take-old-1')?.text).toBe('older attempt')
    expect(migrated.takes.find((t) => t.id === 'take-old-2')?.text).toBe('newer attempt')
    expect(orderedTakesFor(migrated, 'anc-1').map((t) => t.id)).toEqual([
      anchor?.currentId,
      'take-old-1',
      'take-old-2',
    ])
  })

  it('falls back to the anchor\'s own first kept take when the section is already gone', () => {
    const old = {
      anchors: [{ id: 'anc-1', sectionId: null, text: 'Hook\n\norphaned' }],
      takes: [
        { id: 'take-old-1', anchorId: 'anc-1', text: 'orphaned text', preview: 'orphaned text', createdAt: '2026-08-01T00:00:00.000Z', state: 'kept' },
      ],
    } as unknown as DocTakes

    const migrated = migrateDocTakes(old, [], stamp('2026-08-27T00:00:00.000Z', 'mig'))
    expect(migrated.anchors.find((a) => a.id === 'anc-1')?.currentId).toBe('take-old-1')
    // No new take was minted — there was no live text to snapshot.
    expect(migrated.takes).toHaveLength(1)
  })

  it('is idempotent: an anchor whose invariant already holds is untouched', () => {
    const already = {
      anchors: [{ id: 'anc-1', sectionId: 's1', text: 'Hook\n\nx', currentId: 'take-1' }],
      takes: [{ id: 'take-1', anchorId: 'anc-1', text: 'x', preview: 'x', name: '', note: '', createdAt: '2026-08-01T00:00:00.000Z', state: 'kept' }],
    } as DocTakes
    const migrated = migrateDocTakes(already, [section('s1', 'Hook', 'x')], stamp())
    expect(migrated).toBe(already)
  })

  it('reads a pre-ADR-0194 take forward: no name and no note become empty strings', () => {
    const old = {
      anchors: [{ id: 'anc-1', sectionId: 's1', text: 'Hook\n\nx', currentId: 'take-1' }],
      takes: [{ id: 'take-1', anchorId: 'anc-1', text: 'x', preview: 'x', createdAt: '2026-08-01T00:00:00.000Z', state: 'kept' }],
    } as unknown as DocTakes
    const migrated = migrateDocTakes(old, [section('s1', 'Hook', 'x')], stamp())
    expect(migrated.takes[0]?.name).toBe('')
    expect(migrated.takes[0]?.note).toBe('')
    // And then it settles: a second pass has nothing left to do.
    expect(migrateDocTakes(migrated, [section('s1', 'Hook', 'x')], stamp())).toBe(migrated)
  })

  it('leaves an anchor with no kept takes at all untouched (nothing to point at)', () => {
    const empty = {
      anchors: [{ id: 'anc-1', sectionId: 's1', text: 'Hook\n\nx' }],
      takes: [],
    } as unknown as DocTakes
    expect(migrateDocTakes(empty, [section('s1', 'Hook', 'x')], stamp())).toBe(empty)
  })
})

describe('the cross-anchor recovery case does not leave a dangling currentId', () => {
  it('an anchor whose current slot is recovered elsewhere points at one of its own remaining slots', () => {
    // Two takes filed against s1; step to the first so its anchor has a real currentId.
    let takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'one'), stamp('2026-08-12T10:00:00.000Z', 'a'))
    takes = addTakeForSection(takes, section('s1', 'Hook', 'two'), stamp('2026-08-12T10:01:00.000Z', 'b'))
    const anchorId = anchorForSection(takes, 's1')?.id ?? ''
    const [slotOne] = keptTakesFor(takes, anchorId)
    const stepped = chooseTakeForSection(takes, slotOne?.id ?? '', section('s1', 'Hook', 'live'), stamp('2026-08-12T10:02:00.000Z', 'c'))
    const current = stepped?.next ?? takes
    const currentId = current.anchors.find((a) => a.id === anchorId)?.currentId ?? ''

    // s1 is deleted: reanchorTakes orphans the anchor, but its currentId survives
    // untouched (a mechanical spread, not a logic change).
    const orphaned = reanchorTakes(current, [section('s2', 'Outro', 'nothing like the hook at all')], (() => {
      let n = 0
      return () => `z${(n += 1)}`
    })()).next
    expect(orphaned.anchors.find((a) => a.id === anchorId)?.currentId).toBe(currentId)

    // The writer recovers the ORPHANED anchor's own currentId slot into a fresh
    // section elsewhere — the anchor it left behind must not keep pointing at it.
    const elsewhere = section('s2', 'Outro', 'nothing like the hook at all')
    const used = chooseTakeForSection(orphaned, currentId, elsewhere, stamp('2026-08-12T10:03:00.000Z', 'd'))
    expect(used?.body).toBe(current.takes.find((t) => t.id === currentId)?.text)

    // The anchor left behind must point at ONE of its own remaining slots (never the
    // one that just moved away, never a dangling id) — which one is an implementation
    // choice, not a promise; the second filed take and the slot materialized by the
    // first step are both legitimate answers, since both still belong to the old anchor.
    const leftBehind = used?.next.anchors.find((a) => a.id === anchorId)
    const stillOwned = (used?.next.takes ?? [])
      .filter((t) => t.anchorId === anchorId && t.state === 'kept')
      .map((t) => t.id)
    expect(leftBehind?.currentId).not.toBeNull()
    expect(leftBehind?.currentId).not.toBe(currentId)
    expect(leftBehind?.currentId).not.toBe(slotOne?.id) // slotOne moved away with the take
    expect(stillOwned).toContain(leftBehind?.currentId)
  })
})

describe('cutTake / restoreTake (removed takes are kept, never deleted)', () => {
  it('moves a take out of the list without losing its words', () => {
    const before = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'draft line'), stamp())
    const anchorId = anchorForSection(before, 's1')?.id ?? ''
    const takeId = keptTakesFor(before, anchorId)[0]?.id ?? ''

    const after = cutTake(before, takeId)
    expect(keptTakesFor(after, anchorId)).toHaveLength(0)
    expect(cutTakesFor(after, anchorId).map((t) => t.text)).toEqual(['draft line'])

    const back = restoreTake(after, takeId)
    expect(keptTakesFor(back, anchorId).map((t) => t.text)).toEqual(['draft line'])
    expect(cutTakesFor(back, anchorId)).toHaveLength(0)
  })

  it('does nothing for an unknown id', () => {
    const takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'x'), stamp())
    expect(cutTake(takes, 'nope')).toBe(takes)
    expect(restoreTake(takes, 'nope')).toBe(takes)
  })
})

describe('refileJoinedTakes — a joined section’s takes are filed under it (ADR 0242 §4)', () => {
  const joined = section('s1', 'Hook', 'first words\n\nsecond words')

  it('moves the second section’s takes, kept and cut, under the joined section’s own anchor', () => {
    const mint = stamp()
    let takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'first attempt'), mint)
    takes = addTakeForSection(takes, section('s2', 'Context', 'second attempt'), mint)
    takes = addTakeForSection(takes, section('s2', 'Context', 'second, again'), mint)
    const secondAnchor = anchorForSection(takes, 's2')!.id
    takes = cutTake(takes, keptTakesFor(takes, secondAnchor)[1]!.id)
    const firstAnchor = anchorForSection(takes, 's1')!.id

    const next = refileJoinedTakes(takes, joined, 's2')
    expect(anchorForSection(next, 's2')).toBeUndefined()
    expect(next.anchors.map((a) => a.id)).toEqual([firstAnchor])
    expect(keptTakesFor(next, firstAnchor).map((t) => t.text)).toEqual(['first attempt', 'second attempt'])
    expect(cutTakesFor(next, firstAnchor).map((t) => t.text)).toEqual(['second, again'])
    expect(anchorForSection(next, 's1')!.text).toBe(sectionAnchorText(joined))
    expect(lostTakes(next)).toHaveLength(0)
  })

  it('points the second’s anchor at the joined section when the first had none, with no slot claiming the joined body', () => {
    const mint = stamp()
    let takes = addTakeForSection(emptyTakes(), section('s2', 'Context', 'second attempt'), mint)
    const chosen = chooseTakeForSection(takes, takes.takes[0]!.id, section('s2', 'Context', 'live second'), mint)!
    takes = chosen.next
    expect(anchorForSection(takes, 's2')!.currentId).not.toBeNull()

    const next = refileJoinedTakes(takes, joined, 's2')
    const anchor = anchorForSection(next, 's1')!
    expect(anchor.currentId).toBeNull()
    expect(anchor.text).toBe(sectionAnchorText(joined))
    // Every version filed for the second part is offered on the joined section.
    expect(keptTakesFor(next, anchor.id).map((t) => t.text).sort()).toEqual(['live second', 'second attempt'])
  })

  it('changes nothing when nothing was filed under the second section', () => {
    const takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'first attempt'), stamp())
    expect(refileJoinedTakes(takes, joined, 's2')).toBe(takes)
  })
})

describe('reanchorTakes — the re-pinning pass (open + save)', () => {
  /** A document with one take filed against section `s1`. */
  function withOneTake(): { takes: DocTakes; anchorId: string; takeId: string } {
    const takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'the first attempt'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    const anchorId = anchorForSection(takes, 's1')?.id ?? ''
    const takeId = keptTakesFor(takes, anchorId)[0]?.id ?? ''
    return { takes, anchorId, takeId }
  }

  it('(1) identity: a section still here by id keeps its takes, however much it changed', () => {
    const { takes, anchorId } = withOneTake()
    // The whole point of takes: the writer rewrote the section from scratch.
    const result = reanchorTakes(
      takes,
      [section('s1', 'Hook', 'a completely different opening, nothing like the last one')],
      counter('z'),
    )
    expect(result.kept).toBe(1)
    expect(result.rebound).toBe(0)
    expect(result.lost).toEqual([])
    expect(result.lostTakeCount).toBe(0)
    const anchor = result.next.anchors.find((a) => a.id === anchorId)
    expect(anchor?.sectionId).toBe('s1')
    // The needle was refreshed to what is live now.
    expect(anchor?.text).toContain('a completely different opening')
  })

  it('(2) exact text: takes follow their words into a document with all-new ids', () => {
    const { takes, anchorId, takeId } = withOneTake()
    // A duplicated / imported document: same words, brand-new section ids.
    const result = reanchorTakes(takes, [section('fresh-1', 'Hook', 'the first attempt')], counter('z'))
    expect(result.kept).toBe(0)
    expect(result.rebound).toBe(1)
    expect(result.lost).toEqual([])
    expect(result.next.anchors.find((a) => a.id === anchorId)?.sectionId).toBe('fresh-1')
    expect(keptTakesFor(result.next, anchorId).map((t) => t.id)).toEqual([takeId])
  })

  it('(3) similarity: a light rewrite plus a new id still re-pins', () => {
    const { takes, anchorId } = withOneTake()
    const result = reanchorTakes(takes, [section('fresh-1', 'Hook', 'the first attempt!')], counter('z'))
    expect(result.rebound).toBe(1)
    expect(result.next.anchors.find((a) => a.id === anchorId)?.sectionId).toBe('fresh-1')
  })

  it('(4) mint: a brand-new section is counted, and no anchor is stored for it', () => {
    const { takes } = withOneTake()
    const result = reanchorTakes(
      takes,
      [
        section('s1', 'Hook', 'the first attempt'),
        section('s2', 'Context', 'a section that has never had a take'),
      ],
      counter('z'),
    )
    expect(result.minted).toBe(1)
    expect(result.next.anchors).toHaveLength(1)
  })

  it('LOST: a section that is gone is reported out loud, and its takes are kept', () => {
    const { takes, anchorId, takeId } = withOneTake()
    const result = reanchorTakes(
      takes,
      [section('s2', 'Outro', 'nothing here resembles the hook in the slightest')],
      counter('z'),
    )

    expect(result.lost.map((a) => a.id)).toEqual([anchorId])
    expect(result.newlyLost.map((a) => a.id)).toEqual([anchorId])
    expect(result.lostTakeCount).toBe(1)
    // Nothing is deleted: the take is still there, and still listed as lost.
    expect(result.next.takes.map((t) => t.id)).toEqual([takeId])
    expect(lostTakes(result.next).map((t) => t.id)).toEqual([takeId])
    // The needle is kept, so the section coming back can re-pin it.
    expect(result.next.anchors[0]?.text).toBe('Hook\n\nthe first attempt')
    expect(result.next.anchors[0]?.sectionId).toBeNull()
  })

  it('LOST is reported ONCE: a second pass on the same gap is not loud again', () => {
    const { takes } = withOneTake()
    const gone = [section('s2', 'Outro', 'nothing here resembles the hook in the slightest')]
    const first = reanchorTakes(takes, gone, counter('z'))
    const second = reanchorTakes(first.next, gone, counter('z'))

    expect(first.lostTakeCount).toBe(1)
    expect(second.lostTakeCount).toBe(0)
    expect(second.lost).toHaveLength(1) // still flagged in the list, just not shouted about
  })

  it('a lost anchor re-pins when its section comes back', () => {
    const { takes, anchorId } = withOneTake()
    const gone = reanchorTakes(
      takes,
      [section('s2', 'Outro', 'nothing here resembles the hook in the slightest')],
      counter('z'),
    )
    const back = reanchorTakes(
      gone.next,
      [
        section('s2', 'Outro', 'nothing here resembles the hook in the slightest'),
        section('s1', 'Hook', 'the first attempt'),
      ],
      counter('z'),
    )
    expect(back.rebound).toBe(1)
    expect(back.lost).toEqual([])
    expect(back.next.anchors.find((a) => a.id === anchorId)?.sectionId).toBe('s1')
  })

  it('a cut take on a lost anchor is not counted in the loud notice', () => {
    const { takes, takeId } = withOneTake()
    const parked = cutTake(takes, takeId)
    const result = reanchorTakes(
      parked,
      [section('s2', 'Outro', 'nothing here resembles the hook in the slightest')],
      counter('z'),
    )
    expect(result.lost).toHaveLength(1)
    expect(result.lostTakeCount).toBe(0)
  })

  it('two anchors never fight over the same section', () => {
    let takes = addTakeForSection(emptyTakes(), section('s1', 'Hook', 'alpha'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('a'),
    })
    takes = addTakeForSection(takes, section('s2', 'Hook', 'alpha'), {
      now: '2026-08-12T10:00:00.000Z',
      mint: counter('b'),
    })
    // Both anchors hold the identical needle "Hook\n\nalpha"; only one section is left.
    const result = reanchorTakes(takes, [section('s1', 'Hook', 'alpha')], counter('z'))
    const placed = result.next.anchors.filter((a) => a.sectionId !== null)
    expect(placed).toHaveLength(1)
    expect(placed[0]?.sectionId).toBe('s1')
    expect(result.lostTakeCount).toBe(1)
  })

  it('hands back the same object when the pass moves nothing', () => {
    const { takes } = withOneTake()
    const sections = [section('s1', 'Hook', 'the first attempt')]
    const result = reanchorTakes(takes, sections, counter('z'))
    expect(result.next).toBe(takes)
  })

  it('does nothing loud for a document with no takes at all', () => {
    const nothing = emptyTakes()
    const result = reanchorTakes(nothing, [section('s1', 'Hook', 'x')], counter('z'))
    expect(result.next).toBe(nothing)
    expect(result.lostTakeCount).toBe(0)
    expect(result.minted).toBe(1)
    expect(result.next.anchors).toEqual([])
  })
})

/* ========================================================================== */

describe('an option carries the writer’s own name and the reason it exists (ADR 0194)', () => {
  const filed = (): DocTakes => ({
    anchors: [{ id: 'anc-1', sectionId: 's1', text: 'Proposition\n\nlive', currentId: 'take-live' }],
    takes: [
      { id: 'take-live', anchorId: 'anc-1', text: 'live', preview: 'live', name: '', note: '', createdAt: '2026-09-01T00:00:00.000Z', state: 'kept' },
      { id: 'take-2', anchorId: 'anc-1', text: 'the other one', preview: 'the other one', name: '', note: '', createdAt: '2026-09-02T00:00:00.000Z', state: 'kept' },
      { id: 'take-3', anchorId: 'anc-1', text: 'the killed one', preview: 'the killed one', name: '', note: '', createdAt: '2026-09-03T00:00:00.000Z', state: 'cut' },
    ],
  })

  it('writes either half alone and leaves the other untouched', () => {
    const named = labelTake(filed(), 'take-2', { name: '  The plain one  ' })
    const take = named.takes.find((t) => t.id === 'take-2')
    expect(take?.name).toBe('The plain one')
    expect(take?.note).toBe('')

    const reasoned = labelTake(named, 'take-2', { note: 'Too close to theirs.' })
    expect(reasoned.takes.find((t) => t.id === 'take-2')?.name).toBe('The plain one')
    expect(reasoned.takes.find((t) => t.id === 'take-2')?.note).toBe('Too close to theirs.')
  })

  it('is the same object back when nothing changes, so nothing is committed or written', () => {
    const before = filed()
    expect(labelTake(before, 'take-2', { name: '' })).toBe(before)
    expect(labelTake(before, 'no-such-take', { note: 'x' })).toBe(before)
  })

  it('names a REMOVED version too — the killed line is the one whose reason goes missing', () => {
    const next = labelTake(filed(), 'take-3', { note: 'Said too much.' })
    const take = next.takes.find((t) => t.id === 'take-3')
    expect(take?.note).toBe('Said too much.')
    expect(take?.state).toBe('cut')
  })

  it('reports a section’s options: what is in it now, and the road not taken, cuts included', () => {
    const groups = sectionOptions(filed(), [section('s1', 'Proposition', 'live')])
    expect(groups).toHaveLength(1)
    expect(groups[0]?.slot).toBe('Proposition')
    expect(groups[0]?.current?.id).toBe('take-live')
    expect(groups[0]?.alsoConsidered.map((t) => t.id)).toEqual(['take-2', 'take-3'])
  })

  it('leaves a section nothing was ever filed against out of the list entirely', () => {
    expect(sectionOptions(emptyTakes(), [section('s1', 'Proposition', 'live')])).toEqual([])
  })

  it('counts a version as the writer’s to hand over only once they have said something', () => {
    const taken = filed().takes
    expect(taken.map(isLabelledTake)).toEqual([false, false, false])
    const named = labelTake(filed(), 'take-2', { name: 'The plain one' })
    expect(named.takes.filter(isLabelledTake).map((t) => t.id)).toEqual(['take-2'])
  })
})
