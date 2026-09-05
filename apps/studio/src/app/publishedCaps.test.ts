import { describe, expect, it } from 'vitest'
import { listFormats, listPackagingProfiles } from '@katib/packs'
import { type LengthCap } from '@katib/core'

/**
 * EVERY CAP IN SHIPPED DATA IS CITED (ADR 0208) — the executable half of the rule
 * `caps.ts` states in words: "a number we cannot cite is not a cap".
 *
 * The failure this closes is the one the studio already had twice. `Format.hardCap`
 * carried `{ unit: 'sec', value: 45 }` and nothing else, so nobody could tell whether
 * 45 was YouTube's rule or this studio's own working target — and because nobody could
 * tell, no surface ever dared show it, and the field sat declared and unread for a
 * year. A Thread's posts carried X's 280 as prose inside a `hint`, where nothing
 * counted it. Both are fixed above; this table is what stops the third one.
 *
 * The guard cannot tell a true citation from a plausible sentence — only a person
 * reading the source can. What it makes impossible is the SILENT one: a maximum shown
 * to a writer with no statement anywhere of whose maximum it is.
 */

/** Every `LengthCap` the packs ship, with a path saying where it was found. */
function shippedCaps(): { where: string; cap: LengthCap }[] {
  const found: { where: string; cap: LengthCap }[] = []
  const add = (where: string, cap: LengthCap | undefined) => {
    if (!cap) return
    found.push({ where, cap })
    for (const [index, also] of (cap.alsoCapped ?? []).entries()) {
      found.push({ where: `${where}.alsoCapped[${index}]`, cap: also })
    }
  }
  for (const profile of listPackagingProfiles()) {
    add(`${profile.id}.title`, profile.title)
    add(`${profile.id}.description`, profile.description)
    add(`${profile.id}.tags`, profile.tags)
  }
  for (const format of listFormats()) {
    add(`${format.id}.hardCap`, format.hardCap)
    for (const slot of format.structureTemplate) add(`${format.id}.${slot.role}.cap`, slot.cap)
  }
  return found
}

describe('a published cap carries its source', () => {
  it('finds caps to check at all — a guard over an empty list guards nothing', () => {
    // Six today: YouTube's title, description (twice, characters and bytes) and tags;
    // the Short's whole-document cap; the Thread's three post slots sharing one record.
    expect(shippedCaps().length).toBeGreaterThanOrEqual(6)
  })

  it('states where every maximum is written down', () => {
    const uncited = shippedCaps()
      .filter(({ cap }) => cap.limitSource.trim().length === 0)
      .map(({ where }) => where)
    expect(uncited).toEqual([])
  })

  it('never states a cap in a sentence too short to say whose it is', () => {
    // A placeholder like "YouTube" or "the API" is not a citation. The shipped ones run
    // to a full sentence naming the page or the record; the floor is deliberately low
    // enough that only a stub trips it.
    const stubs = shippedCaps()
      .filter(({ cap }) => cap.limitSource.trim().length < 24)
      .map(({ where }) => where)
    expect(stubs).toEqual([])
  })

  it('never declares what a destination does at the cap without citing that too', () => {
    // A posture is a second, separate claim about somebody else's product. Today
    // exactly one cap declares one — X's per-post limit, from a corpus entry that
    // checked it — and YouTube declares none, because no first-party statement of its
    // posture was reachable (`research/destination-caps-and-counting.md`).
    const unsourced = shippedCaps()
      .filter(({ cap }) => cap.posture !== undefined && !cap.postureSource)
      .map(({ where }) => where)
    expect(unsourced).toEqual([])
  })

  it('never states an estimate without saying it is one', () => {
    // The rule `packagingProfiles.ts` has always stated in words: a number that is not
    // a limit says so, or it reads as one (ADR 0004).
    const unlabelled = shippedCaps()
      .filter(({ cap }) => cap.visibleEstimate !== undefined && !cap.estimateSource)
      .map(({ where }) => where)
    expect(unlabelled).toEqual([])
  })
})

describe('the caps the studio ships today', () => {
  it('keeps YouTube’s description capped BOTH ways it is published', () => {
    const youtube = listPackagingProfiles().find((profile) => profile.id === 'packaging.youtube')
    const bytes = youtube?.description.alsoCapped?.[0]
    expect(youtube?.description.max).toBe(5000)
    expect(bytes?.max).toBe(5000)
    expect(bytes?.countedIn).toBe('bytes')
  })

  it('counts every post of a Thread against X’s own per-post limit', () => {
    const thread = listFormats().find((format) => format.id === 'format.thread')
    const caps = thread?.structureTemplate.map((slot) => slot.cap?.max)
    expect(caps).toEqual([280, 280, 280])
    // And the number is no longer prose in a hint, where nothing counted it.
    for (const slot of thread?.structureTemplate ?? []) {
      expect(slot.hint ?? '').not.toContain('280')
    }
  })

  it('says plainly that the Short’s 45 seconds is this studio’s number, not YouTube’s', () => {
    const short = listFormats().find((format) => format.id === 'format.short-video')
    expect(short?.hardCap?.max).toBe(45)
    expect(short?.hardCap?.limitSource).toContain('not a YouTube limit')
  })
})
