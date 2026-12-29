import { describe, expect, it } from 'vitest'
import { createDocument, isSpokenSurface, type SectionSlot } from '@katib/core'
import {
  READER_AWARENESS_LADDER,
  findFormat,
  formatFor,
  ladderFor,
  ladderRungFor,
  listFormats,
} from '@katib/packs'
import { MESSAGE_FORMAT, SALES_PAGE_FORMAT } from '@katib/packs/campaign'
import { ON_A_PAGE } from '@katib/packs/posts'

/**
 * THE LONG SALES PAGE (roadmap row C7, ADR 0216) — the campaign's stage-sequenced
 * argument, and the studio's first Format whose blocks carry a mark saying WHO they are
 * written for.
 *
 * What this file pins is what the ADR can be argued with: the parts come from the
 * research pass and no other, nothing carries an invented cap, the ladder is real and
 * declared here alone, and every video instrument stays away by its own rule. The one
 * thing it cannot pin is that the parts are the RIGHT ones — that is the research entry's
 * job (`research/long-form-sales-page-structure.md`) and the walkthrough's.
 */

const SLOTS = SALES_PAGE_FORMAT.structureTemplate
const roleIds = SLOTS.map((slot) => slot.role)
const seeded = (slot: SectionSlot) => slot.seed !== false

describe('the sales page is a Format, not a surface', () => {
  it('is registered, resolves by its stored id, and is written on the one canvas', () => {
    expect(findFormat('format.sales-page')).toBe(SALES_PAGE_FORMAT)
    expect(formatFor('format.sales-page')).toBe(SALES_PAGE_FORMAT)
    // ADR 0014, and the lesson ADR 0201 paid for: a Format that leaves the prose canvas
    // takes Findings, the craft instruments, Names and terms and the Arabic checks with it.
    expect(SALES_PAGE_FORMAT.editorSurface).toBe('prose')
  })

  it('is cut from the Message, and nothing is cut from it', () => {
    expect(MESSAGE_FORMAT.repurposeTargets).toContain('format.sales-page')
    expect(SALES_PAGE_FORMAT.repurposeTargets).toEqual([])
    // `deriveMenuSourceRole.test.ts`'s rule: a Format that derives nothing names no source
    // role, because nothing ever reads it.
    expect(SALES_PAGE_FORMAT.sourceRoleLabel).toBeUndefined()
  })

  it('is not something a writer starts from nothing', () => {
    // No `standaloneCreation`: a page that sells nothing in particular has nothing to say.
    expect(SALES_PAGE_FORMAT.standaloneCreation).toBeUndefined()
  })

  it('belongs to the campaign alone, and to no video job', () => {
    expect(SALES_PAGE_FORMAT.deliverableSetIds).toEqual(['publish.campaign'])
    expect(SALES_PAGE_FORMAT.packagingProfileIds).toBeUndefined()
  })
})

describe('the parts are the trade’s, and the order is a starting arrangement', () => {
  it('declares the trade’s converged blocks, plus the body they sit inside', () => {
    expect(roleIds).toEqual([
      'headline',
      'subhead',
      'lead',
      'section',
      'story',
      'proof',
      'offer',
      'benefits',
      'objection',
      'guarantee',
      'urgency',
      'cta',
      'ps',
      // What stands outside the page: in a search, on a shared link, and for who cannot see its pictures.
      ...ON_A_PAGE.map(({ role }) => role),
    ])
  })

  it('seeds only the four parts every account names, and offers the rest', () => {
    // ADR 0026's sponsor-read rule. The pass found the SET of jobs converges and the
    // ORDER does not, so a twelve-part skeleton is never put in front of a writer.
    expect(SLOTS.filter(seeded).map((slot) => slot.role)).toEqual([
      'headline',
      'lead',
      // The running argument, and the slot a derived Message's material lands in.
      'section',
      // Seeded so a Message's Proof sections land on the page's Proof by role.
      'proof',
      'offer',
      'cta',
    ])
  })

  it('lets the ask be made more than once, and every other part at most once or freely', () => {
    // "repeated multiple times down the page in most accounts, not only once at the end".
    expect(SLOTS.find((slot) => slot.role === 'cta')?.max).toBeUndefined()
    // Story, proof and the benefit bullets are the parts a page carries several of; the
    // rest are single blocks.
    for (const role of ['section', 'story', 'proof', 'benefits']) {
      expect(SLOTS.find((slot) => slot.role === role)?.max, role).toBeUndefined()
    }
    for (const role of ['headline', 'subhead', 'lead', 'offer', 'objection', 'guarantee', 'urgency', 'ps']) {
      expect(SLOTS.find((slot) => slot.role === role)?.max, role).toBe(1)
    }
  })

  it('reuses the studio’s own word wherever the part is the same thing (ADR 0039)', () => {
    // A sales page's Proof is the Message's Proof; its ask is every other Format's `cta`;
    // its P.S. is the Newsletter's `ps`. One word, one thing — and the same role id, so a
    // Message's Proof sections land in this slot by role when a page is cut from one.
    for (const shared of ['headline', 'subhead', 'proof', 'objection', 'cta', 'ps']) {
      expect(roleIds, shared).toContain(shared)
    }
  })

  it('carries NO cap on any slot, and that is the finding', () => {
    // ADR 0208 rule 1: a number whose source cannot be named is not a cap. The pass found
    // no published maximum for a sales page or any part of one — only reference word
    // counts that disagree with each other. Asserted rather than left to be filled in
    // later by somebody reading an empty field as an oversight.
    for (const slot of SLOTS) expect(slot.cap, slot.role).toBeUndefined()
    expect(SALES_PAGE_FORMAT.hardCap).toBeUndefined()
  })

  it('every slot says what it is for, in the writer’s own terms', () => {
    for (const slot of SLOTS) {
      expect(slot.label.trim().length, slot.role).toBeGreaterThan(0)
      expect(slot.hint?.trim().length, slot.role).toBeGreaterThan(0)
    }
  })
})

describe('the ladder, and the ribbon that reads it', () => {
  it('declares one ladder, and it resolves to Schwartz’s five rungs in order', () => {
    expect(SALES_PAGE_FORMAT.sectionLadderId).toBe('ladder.reader-awareness')
    const ladder = ladderFor(SALES_PAGE_FORMAT.sectionLadderId)
    expect(ladder).toBe(READER_AWARENESS_LADDER)
    expect(ladder?.rungs.map((rung) => rung.id)).toEqual([
      'unaware',
      'problem-aware',
      'solution-aware',
      'product-aware',
      'most-aware',
    ])
    for (const rung of ladder?.rungs ?? []) {
      expect(rung.label.trim().length, rung.id).toBeGreaterThan(0)
      expect(rung.help.trim().length, rung.id).toBeGreaterThan(0)
    }
  })

  it('is the ONLY Format that declares one — availability is data per kind of writing', () => {
    const declaring = listFormats().filter((format) => format.sectionLadderId !== undefined)
    expect(declaring.map((format) => format.id)).toEqual(['format.sales-page'])
  })

  it('is the ONLY Format that carries the ribbon lane, and it carries the campaign’s three too', () => {
    expect(SALES_PAGE_FORMAT.timelineLanes).toEqual(['threads', 'promises', 'takes', 'stages'])
    const withRibbon = listFormats().filter((format) => format.timelineLanes.includes('stages'))
    expect(withRibbon.map((format) => format.id)).toEqual(['format.sales-page'])
    // None of the script's own lanes: a sales page is not shot, timed or cut.
    for (const scriptOnly of ['held-beats', 'curves', 'exposure', 'reels', 'sections']) {
      expect(SALES_PAGE_FORMAT.timelineLanes).not.toContain(scriptOnly)
    }
  })

  it('resolves nothing for an unknown ladder or an unknown rung, and never throws', () => {
    expect(ladderFor(undefined)).toBeNull()
    expect(ladderFor('ladder.from-a-later-build')).toBeNull()
    expect(ladderRungFor(READER_AWARENESS_LADDER, 'a-rung-from-a-later-build')).toBeNull()
    expect(ladderRungFor(null, 'unaware')).toBeNull()
  })
})

describe('the read-length meter, and every video instrument that stays away', () => {
  it('is measured in words at a reading pace, with the pace’s own citation', () => {
    // §2A:82's "runtime/read-length meter" is the reading estimate the studio already
    // shows; `tempoWpm` is what turns the word count into it. No new instrument.
    expect(SALES_PAGE_FORMAT.lengthUnit).toBe('words')
    expect(SALES_PAGE_FORMAT.tempoWpm).toBe(240)
    expect(SALES_PAGE_FORMAT.tempoSource?.trim().length).toBeGreaterThan(0)
  })

  it('is not a spoken surface, cannot be marked as a Short, and draws no video frame', () => {
    expect(isSpokenSurface(SALES_PAGE_FORMAT)).toBe(false)
    expect(SALES_PAGE_FORMAT.reelCapable).toBeUndefined()
    expect(SALES_PAGE_FORMAT.aspectRatio).toBeUndefined()
    expect(SALES_PAGE_FORMAT.defaultFrameKind).toBeUndefined()
  })

  it('reads as the page a reader scrolls, and leaves as the deck the trade hands over', () => {
    expect(SALES_PAGE_FORMAT.previewLenses).toEqual(['preview.link', 'preview.outline'])
    expect(SALES_PAGE_FORMAT.shipPresets).toEqual(['export.docx', 'export.pdf'])
  })

  it('is checked as long prose AND as copy — the only campaign asset that takes coverage', () => {
    expect(SALES_PAGE_FORMAT.checkIds).toEqual([
      'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
      'coverage',
      'constraint',
      'must-say',
      'must-not-say',
      'superlative',
      'consistency', 'quote', 'source-need', 'review-list',
    ])
    // The Message declines coverage: its parts are short declared blocks, not a piece
    // with an average length. A page of several thousand words is what it is for.
    expect(MESSAGE_FORMAT.checkIds).not.toContain('coverage')
  })

  it('mints a real document from its own template', () => {
    const doc = createDocument(SALES_PAGE_FORMAT, { id: 'page', title: 'A page', now: '2026-09-05T00:00:00.000Z' })
    expect(doc.sections.map((section) => section.role)).toEqual([
      'headline',
      'lead',
      'section',
      'proof',
      'offer',
      'cta',
    ])
    // Nothing is marked until a writer marks it.
    for (const section of doc.sections) expect(section.stage).toBeUndefined()
  })
})
