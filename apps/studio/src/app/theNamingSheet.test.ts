import { describe, expect, it } from 'vitest'
import { CAMPAIGN_PAGES } from '@katib/packs/posts'
import {
  createDocument,
  formatTickerReadout,
  isSpokenSurface,
  repurposeTargetsFor,
  runChecks,
  type StudioDocument,
} from '@katib/core'
import { LONG_VIDEO_PROJECT_TYPE, findFormat, listFormats, standaloneFormatsFor } from '@katib/packs'
import { CAMPAIGN_PROJECT_TYPE, MESSAGE_FORMAT, NAMING_FORMAT } from '@katib/packs/campaign'

/**
 * THE NAMING SHEET (roadmap M14, ADR 0207) — the campaign's names and taglines.
 *
 * ADR 0201 backed out a copywriting surface that took its formats off the single
 * continuous ProseMirror canvas ADR 0014 makes law, and what left with the canvas was the
 * point: Findings, the craft instruments, Names and terms and the Arabic checks all read
 * prose, so an ad written in the studio received none of the studio's craft. This file is
 * the proof that the naming sheet does not repeat it, written as four questions:
 *
 *  1. Is the whole deliverable DATA — a Format in a pack, with no code that knows the
 *     word "naming"?
 *  2. Does it stay on the prose canvas, so the studio's checks and craft read it like any
 *     other writing — including in Arabic?
 *  3. Does its length read as a count of candidates rather than as a clock nobody runs?
 *  4. Is its availability declared per project type, so a campaign's document cannot
 *     appear in a video's job or the other way round?
 */

const naming = () => findFormat('format.naming')!

/** A sheet with two candidates in it, made the way the studio makes one. */
function sheet(bodies: string[]): StudioDocument {
  const doc = createDocument(NAMING_FORMAT, { now: '2026-09-05T00:00:00.000Z' })
  return {
    ...doc,
    sections: doc.sections.map((section, i) => ({ ...section, body: bodies[i] ?? section.body })),
  }
}

describe('the naming sheet is a Format, not a feature', () => {
  it('is registered and resolvable like every other Format', () => {
    expect(naming()).toBeDefined()
    expect(listFormats().map((format) => format.id)).toContain('format.naming')
    expect(naming().label).toBe('Naming sheet')
  })

  it('starts a writer with the two deliverables the trade separates', () => {
    expect(NAMING_FORMAT.structureTemplate.map((slot) => slot.role)).toEqual(['name', 'tagline'])
    // Both repeatable: the instrument is divergent, so a sheet holds as many candidates
    // as the writer writes. Neither slot caps anything.
    expect(NAMING_FORMAT.structureTemplate.every((slot) => slot.max === undefined)).toBe(true)
    // Every slot carries the trade's own hint. No hint states a rule or a score.
    expect(NAMING_FORMAT.structureTemplate.every((slot) => (slot.hint ?? '').length > 0)).toBe(true)
  })

  it('belongs to a campaign hand off and to no video job', () => {
    expect(NAMING_FORMAT.deliverableSetIds).toEqual(['publish.campaign'])
  })
})

describe('it stays on the canvas, so the studio reads it', () => {
  it('mounts the prose canvas — never a surface of its own (ADR 0014, ADR 0201)', () => {
    expect(NAMING_FORMAT.editorSurface).toBe('prose')
    // And nothing spoken follows from it: no teleprompter, no captions, no clock. Each of
    // those gates itself on the format's own surface rather than on a rule about naming.
    expect(isSpokenSurface(NAMING_FORMAT)).toBe(false)
    expect(NAMING_FORMAT.previewLenses).not.toContain('preview.teleprompter')
  })

  it('reads every check the studio runs, in English and in Arabic', () => {
    // The whole point of staying on the canvas. A candidate written in Arabic gets the
    // Arabic hygiene checks; one written in English gets the prose checks. Neither needed
    // a line of code that knows this Format exists — and both run through the Format's
    // own declaration (ADR 0191), the way the editor runs them, not over an undeclared
    // engine that would prove less than the shipped path does.
    const arabic = runChecks(sheet(['اسم ـ مطوّل', '']), { format: NAMING_FORMAT })
    expect(arabic.some((finding) => finding.check === 'arabic')).toBe(true)
    const english = runChecks(sheet(['', 'Just really simply the best']), {
      format: NAMING_FORMAT,
    })
    expect(english.some((finding) => finding.check === 'filler')).toBe(true)
    // The check a tagline most needs, and the one this unit recorded as arriving later
    // when it was written against a main without the seam (ADR 0207's addendum).
    expect(english.some((finding) => finding.check === 'superlative')).toBe(true)
  })

  it('declares the Message’s checks, and leaves Coverage out for its own reason', () => {
    // Coverage compares a section against the average section length, which says nothing
    // over slots that are one line each by construction. The Message omits it because its
    // slots are deliberately unequal; this Format omits it because they are deliberately
    // equal (ADR 0191, ADR 0207's addendum).
    expect(NAMING_FORMAT.checkIds).toEqual(MESSAGE_FORMAT.checkIds)
    expect(NAMING_FORMAT.checkIds).not.toContain('coverage')
    const findings = runChecks(sheet(['Aria', 'The best there is']), { format: NAMING_FORMAT })
    expect(findings.filter((finding) => finding.check === 'coverage')).toEqual([])
  })

  it('reads its candidates side by side through the shipped Outline, not a new board', () => {
    // The Outline (ADR 0250) already sets every section in a row with its role label, its
    // opening line and an honest word count, which over one-line sections IS the comparison
    // board M14 asks for. A second gallery would be a hand-rolled copy of a shipped pattern
    // (ADR 0046).
    expect(NAMING_FORMAT.previewLenses).toEqual(['preview.outline'])
  })
})

describe('its length is a count of candidates, not a clock', () => {
  it('spends the `lines` unit the type reserved, and declares no tempo', () => {
    expect(NAMING_FORMAT.lengthUnit).toBe('lines')
    // The `Format` type's own words for `tempoWpm` are "omitted where tempo is
    // meaningless (a tagline)". This is the first Format to be that case.
    expect(NAMING_FORMAT.tempoWpm).toBeUndefined()
    expect(NAMING_FORMAT.tempoSource).toBeUndefined()
  })

  it('says how many candidates are on the table, with no minutes in the readout', () => {
    const readout = formatTickerReadout(9, 3, NAMING_FORMAT.lengthUnit, 6)
    expect(readout).toBe('9 words · 6 lines')
    expect(readout).not.toContain('min')
  })
})

describe('availability is declared per project type (ADR 0207)', () => {
  it('is offered by the campaign and by nothing else', () => {
    // The campaign's own from-scratch documents; the strings sheet joined it in ADR 0212
    // and the second Message in ADR 0231, which is why this reads a list, not one id. A count is offered in every project (ADR 0261).
    expect(standaloneFormatsFor(CAMPAIGN_PROJECT_TYPE, listFormats())).toEqual([
      'format.message',
      'format.naming',
      'format.microcopy',
      ...CAMPAIGN_PAGES.map(({ id }) => id),
      'format.count',
    ])
    expect(standaloneFormatsFor(LONG_VIDEO_PROJECT_TYPE, listFormats())).not.toContain(
      'format.naming',
    )
  })

  it('is written FOR the message, not cut FROM it', () => {
    // A naming sheet shares no role id with a Message, so `deriveDocumentFromSource`
    // would place every one of the Message's sections in this Format's first repeatable
    // slot: a campaign's Boilerplate paragraph would arrive as a name candidate. Nobody
    // derives a brand name by copying a paragraph, so the sheet is born blank instead —
    // the Short's relation to an episode, one medium over (ADR 0135).
    expect(repurposeTargetsFor(MESSAGE_FORMAT, listFormats()).map((f) => f.id)).not.toContain(
      'format.naming',
    )
    expect(NAMING_FORMAT.standaloneCreation).toBe(true)
    expect(NAMING_FORMAT.repurposeTargets).toEqual([])
  })
})
