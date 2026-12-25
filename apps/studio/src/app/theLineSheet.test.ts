import { describe, expect, it } from 'vitest'
import {
  createDocument,
  deriveDocumentFromSource,
  isSpokenSurface,
  repurposeTargetsFor,
  runChecks,
  type StudioDocument,
} from '@katib/core'
import { findFormat, listFormats } from '@katib/packs'
import { LINE_SHEET_FORMAT, MESSAGE_FORMAT } from '@katib/packs/campaign'

/**
 * THE LINE SHEET (roadmap C6, ADR 0214) — a campaign's load-bearing lines, and the first
 * home the studio gives the organic social caption.
 *
 * Four questions, the naming sheet's four (ADR 0207) with the third replaced, because
 * this Format's own claim is different: it says a line's LENGTHS are its takes, and that
 * it states no maximum it cannot attribute.
 *
 *  1. Is the whole deliverable DATA — a Format in a pack, with no code that knows the
 *     word "caption"?
 *  2. Does it stay on the prose canvas, so the studio's checks and craft read it like any
 *     other writing, including in Arabic?
 *  3. Is it CUT from the Message, with the birth record that says which sentence each
 *     line came from?
 *  4. Does every slot that states a maximum cite it — which here means stating none?
 */

const sheet = () => findFormat('format.lines')!

/** A line sheet with words in it, made the way the studio makes one. */
function written(bodies: string[]): StudioDocument {
  const doc = createDocument(LINE_SHEET_FORMAT, { now: '2026-09-05T00:00:00.000Z' })
  return {
    ...doc,
    sections: doc.sections.map((section, i) => ({ ...section, body: bodies[i] ?? section.body })),
  }
}

/** A Message with the four kinds of sentence a campaign declares (ADR 0158). */
function message(): StudioDocument {
  return {
    id: 'msg-1',
    title: 'Spring launch',
    formatId: MESSAGE_FORMAT.id,
    status: 'draft',
    createdAt: '2026-09-05T00:00:00.000Z',
    updatedAt: '2026-09-05T00:00:00.000Z',
    sections: [
      { id: 'm1', role: 'proposition', title: 'Proposition', body: 'Rent the tools, not the shed.' },
      { id: 'm2', role: 'pillar', title: 'Pillar', body: 'Nothing to store.' },
      { id: 'm3', role: 'proof', title: 'Proof', body: 'Nine thousand members in Riyadh.' },
    ],
  }
}

describe('the line sheet is a Format, not a feature', () => {
  it('is registered and resolvable like every other Format', () => {
    expect(sheet()).toBeDefined()
    expect(listFormats().map((format) => format.id)).toContain('format.lines')
    expect(sheet().label).toBe('Line sheet')
  })

  it('names the kinds of line that have no other home, and only those', () => {
    expect(LINE_SHEET_FORMAT.structureTemplate.map((slot) => slot.role)).toEqual([
      'line',
      'caption',
      'positioning',
      'bio',
    ])
    // The tagline is the naming sheet's (ADR 0207), the subject line is the Newsletter's
    // `subject` slot, the headline is the Article's, and the proposition and boilerplate
    // are the Message's. A second home for any of them is the collision ADR 0039 fails.
    const roles = LINE_SHEET_FORMAT.structureTemplate.map((slot) => slot.role)
    for (const taken of ['tagline', 'subject', 'headline', 'proposition', 'boilerplate']) {
      expect(roles, `“${taken}” already has a home`).not.toContain(taken)
    }
    // One positioning line per campaign; as many lines, captions and bios as are written.
    expect(
      LINE_SHEET_FORMAT.structureTemplate.find((slot) => slot.role === 'positioning')?.max,
    ).toBe(1)
    // Only the generic Line seeds, so a derived sheet opens on the words rather than on
    // three empty placeholders the writer did not ask for.
    expect(
      LINE_SHEET_FORMAT.structureTemplate.filter((slot) => slot.seed !== false).map((s) => s.role),
    ).toEqual(['line'])
    expect(LINE_SHEET_FORMAT.structureTemplate.every((slot) => (slot.hint ?? '').length > 0)).toBe(
      true,
    )
  })

  it('belongs to a campaign hand off and to no video job', () => {
    expect(LINE_SHEET_FORMAT.deliverableSetIds).toEqual(['publish.campaign'])
  })
})

describe('it stays on the canvas, so the studio reads it', () => {
  it('mounts the prose canvas — never a surface of its own (ADR 0014, ADR 0201)', () => {
    expect(LINE_SHEET_FORMAT.editorSurface).toBe('prose')
    expect(isSpokenSurface(LINE_SHEET_FORMAT)).toBe(false)
    expect(LINE_SHEET_FORMAT.previewLenses).toEqual(['preview.outline'])
  })

  it('reads every check the studio runs, in English and in Arabic', () => {
    const arabic = runChecks(written(['حملة ـ مطوّلة']))
    expect(arabic.some((finding) => finding.check === 'arabic')).toBe(true)
    const english = runChecks(written(['Just really simply the best']))
    expect(english.some((finding) => finding.check === 'filler')).toBe(true)
  })

  it('keeps a line’s lengths as takes rather than a mechanism of its own', () => {
    // §2A separates this surface from the naming sheet for its "canonical +
    // length-variants link", and the studio has shipped that link since N5. The lane is
    // the declaration; a Take's name and note carry which length and why (ADR 0194).
    expect(LINE_SHEET_FORMAT.timelineLanes).toContain('takes')
    expect(LINE_SHEET_FORMAT.lengthUnit).toBe('lines')
    // No clock: nobody performs a positioning line. The `Format` type's own words for
    // this field are "omitted where tempo is meaningless (a tagline)".
    expect(LINE_SHEET_FORMAT.tempoWpm).toBeUndefined()
    expect(LINE_SHEET_FORMAT.tempoSource).toBeUndefined()
  })
})

describe('it is cut from the Message, and says where each line came from', () => {
  it('is offered through the derive seam, not as a blank document', () => {
    expect(repurposeTargetsFor(MESSAGE_FORMAT, listFormats()).map((f) => f.id)).toContain(
      'format.lines',
    )
    // Undeclared, so no project type can offer it from scratch however its own
    // from-scratch list is written (ADR 0207 gives that list its home).
    expect(LINE_SHEET_FORMAT.standaloneCreation).toBeUndefined()
    // Nothing is cut FROM a line sheet: its lines are quoted by hand into other assets.
    expect(LINE_SHEET_FORMAT.repurposeTargets).toEqual([])
  })

  it('brings every sentence of the Message across as a Line, with its birth record', () => {
    let n = 0
    const made = deriveDocumentFromSource({
      source: message(),
      target: LINE_SHEET_FORMAT,
      now: '2026-09-05T00:00:00.000Z',
      mintId: () => `s${(n += 1)}`,
    })
    // The placement rule the naming sheet had to refuse is the right one here: a
    // proposition, a pillar and a proof ARE the sentences the campaign leans on.
    expect(made.sections.map((s) => [s.role, s.body])).toEqual([
      ['line', 'Rent the tools, not the shed.'],
      ['line', 'Nothing to store.'],
      ['line', 'Nine thousand members in Riyadh.'],
    ])
    // The provenance half of §2A's sentence, already built (ADR 0149 phases 1 and 2).
    const links = Object.values(made.sectionLinks ?? {})
    expect(links).toHaveLength(3)
    expect(links.map((link) => link.sourceTitle)).toEqual(['Proposition', 'Pillar', 'Proof'])
  })
})

describe('it states no maximum it cannot attribute (ADR 0208)', () => {
  it('ships the Caption without a cap, because nobody could cite one', () => {
    // `research/social-caption-published-limits.md`, checked 2026-09-05: of ten
    // platforms, three publish their own counting rule as inspectable source — X (280
    // weighted units), Bluesky (300 graphemes) and Mastodon (500) — and the figures for
    // Instagram, LinkedIn, Facebook and TikTok exist only in search summaries from this
    // studio's sessions. X's 280 is already the Thread's `cap`, and a single X post is a
    // thread of one. So the Caption carries the studio's own rule instead: a number it
    // cannot cite is not a cap (`caps.ts`).
    for (const slot of LINE_SHEET_FORMAT.structureTemplate) {
      expect(slot.cap, `“${slot.role}” states a maximum`).toBeUndefined()
    }
    expect(LINE_SHEET_FORMAT.hardCap).toBeUndefined()
    // And the hints say no number either, which is where a cap goes to die uncounted
    // (the Thread's "About 280 characters", ADR 0208's own example).
    for (const slot of LINE_SHEET_FORMAT.structureTemplate) {
      expect(slot.hint ?? '', `“${slot.role}” states a number in prose`).not.toMatch(/\d/)
    }
  })
})
