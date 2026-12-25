import { describe, expect, it } from 'vitest'
import {
  DECLARABLE_CHECKS,
  UNIVERSAL_CHECKS,
  briefTerms,
  findCoverage,
  runChecks,
  type CheckId,
  type StudioDocument,
} from '@katib/core'
import { briefProfiles, formatFor, listFormats } from '@katib/packs'
import { MESSAGE_FORMAT } from '@katib/packs/campaign'

/**
 * A FORMAT DECLARES WHICH CHECKS RUN OVER IT (ADR 0191).
 *
 * The engine ran one list over every document until this unit, which is the hardcoding
 * CLAUDE.md's feature-availability rule names: a capability that belongs to some kinds of
 * writing and not others has to be declared in the data that says which kinds carry it.
 * This file guards the four ways the list could quietly go back to being one:
 *
 *  1. Every Format the studio ships declares its own list, so a new Format cannot arrive
 *     unchecked by saying nothing.
 *  2. No Format declares a UNIVERSAL check. Bidi and Arabic gate themselves on
 *     has-Arabic-content, and naming them per Format would be gating them on the wrong
 *     thing.
 *  3. Every declarable check is declared by at least one Format, so a check cannot sit in
 *     the engine reaching nobody.
 *  4. A brief profile that declares a must-say field declares a field that exists.
 *
 * And it writes out the one case that proves the seam was worth building: Coverage,
 * running on a Message, calling the campaign's own proposition a stub.
 */

const FORMATS = listFormats()

describe('every Format declares its checks', () => {
  it('names a non-empty list', () => {
    for (const format of FORMATS) {
      expect(format.checkIds, `${format.id} declares no checks`).toBeTruthy()
      expect(format.checkIds?.length, `${format.id} declares an empty list`).toBeGreaterThan(0)
    }
  })

  it('names only checks a Format is allowed to declare', () => {
    for (const format of FORMATS) {
      for (const check of format.checkIds ?? []) {
        expect(
          (DECLARABLE_CHECKS as readonly string[]).includes(check),
          `${format.id} declares "${check}", which is not declarable`,
        ).toBe(true)
      }
    }
  })

  it('never declares a universal check — those gate themselves on the text', () => {
    for (const format of FORMATS) {
      for (const universal of UNIVERSAL_CHECKS) {
        expect(
          (format.checkIds ?? []).includes(universal),
          `${format.id} declares "${universal}", which no Format may`,
        ).toBe(false)
      }
    }
  })

  it('leaves no check in the engine that no Format reaches', () => {
    const declared = new Set<CheckId>(FORMATS.flatMap((format) => [...(format.checkIds ?? [])]))
    for (const check of DECLARABLE_CHECKS) {
      expect(declared.has(check), `no Format declares "${check}"`).toBe(true)
    }
  })
})

describe('a brief profile points its copy checks at fields it actually has', () => {
  it('declares field ids that exist in its own list', () => {
    for (const profile of briefProfiles()) {
      const ids = profile.fields.map((field) => field.id)
      for (const fieldId of [profile.mustSayFieldId, profile.mustNotSayFieldId]) {
        if (fieldId === undefined) continue
        expect(ids, `${profile.id} points at a field it does not have`).toContain(fieldId)
      }
    }
  })

  it('gives the campaign both halves, and the video neither', () => {
    const campaign = briefProfiles().find((profile) => profile.id === 'brief.campaign')
    expect(campaign?.mustSayFieldId).toBe('mandatories')
    expect(campaign?.mustNotSayFieldId).toBe('must-not-say')
    const video = briefProfiles().find((profile) => profile.id === 'brief.long-video')
    expect(video?.mustSayFieldId).toBeUndefined()
    expect(video?.mustNotSayFieldId).toBeUndefined()
  })
})

/**
 * The defect the seam removed, written out rather than asserted in prose.
 *
 * Coverage calls a section a stub when its body is under a quarter of the piece's average
 * section length. That comparison means something between comparable stretches of prose
 * and nothing between the slots of a message hierarchy, where a one-sentence proposition
 * is SUPPOSED to stand above paragraph-length pillars. Before this ADR the check ran on
 * everything, so it said the one line the whole job hangs on was too short.
 */
describe('Coverage on a Message — the case the declaration exists for', () => {
  const pillar = (id: string, title: string): StudioDocument['sections'][number] => ({
    id,
    title,
    body:
      'A pillar carries one of the ideas the work is built on, and it is written out at ' +
      'the length an idea needs: a claim, the reason it holds, and the shape it takes in ' +
      'front of a reader who has never heard of any of this before today. ' +
      'It runs to a paragraph because a paragraph is what it takes.',
    role: 'pillar',
  })

  const message: StudioDocument = {
    id: 'doc-message',
    title: 'The winter work',
    formatId: MESSAGE_FORMAT.id,
    status: 'draft',
    sections: [
      { id: 's1', title: 'Proposition', body: 'Warm rooms, one bill, no surprises.', role: 'proposition' },
      pillar('s2', 'Pillar'),
      pillar('s3', 'Pillar'),
      pillar('s4', 'Pillar'),
    ],
    createdAt: '2026-09-04T00:00:00.000Z',
    updatedAt: '2026-09-04T00:00:00.000Z',
  }

  it('would call the proposition a stub if it ran', () => {
    const stubs = findCoverage(message).filter((finding) => finding.sectionId === 's1')
    expect(stubs).toHaveLength(1)
    expect(stubs[0]?.message).toContain('very short')
  })

  it('does not run, because the Message does not declare it', () => {
    expect(MESSAGE_FORMAT.checkIds).not.toContain('coverage')
    const findings = runChecks(message, { format: formatFor(message.formatId) })
    expect(findings.filter((finding) => finding.check === 'coverage')).toEqual([])
  })

  it('still checks the Message against the job’s own terms', () => {
    const findings = runChecks(message, {
      format: formatFor(message.formatId),
      mustSay: briefTerms('Prices include VAT'),
      mustNotSay: briefTerms('- cheapest'),
    })
    expect(findings.map((finding) => finding.check)).toContain('must-say')
    expect(findings[0]?.sectionId).toBe('brief:must-say')
  })
})
