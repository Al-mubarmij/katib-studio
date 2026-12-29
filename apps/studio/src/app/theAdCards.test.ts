import { describe, expect, it } from 'vitest'
import {
  findFormat,
  listFormats,
  previewFrameFor,
  type PreviewFrame,
} from '@katib/packs'
import { CAMPAIGN_FRAMES, ON_A_PAGE, POST_FORMAT_IDS } from '@katib/packs/posts'

const AD_FRAMES = CAMPAIGN_FRAMES.filter(({ kind }) => kind !== 'post' && kind !== 'phone' && kind !== 'link')

/**
 * THE TWO AD FRAMES, AS DATA (ADR 0233).
 *
 * The whole availability rule for the cards is the pack seam (ADR 0222 §7): a Format
 * names its destination's frame in `previewLenses`, `previewFrameFor` resolves it, and
 * no component names a Format. So the only honest proof is against the shipped records
 * — every ad Format reaches a frame, nothing else does, and every sentence a writer
 * reads under a card is a real sentence with a real source.
 */

const AD_FORMAT_IDS = [
  'format.google-search-ad',
  'format.microsoft-search-ad',
  'format.meta-ad',
] as const

describe('the ad Formats declare their frame, and only they and the posts do (ADR 0233, ADR 0258)', () => {
  it('every ad Format names a frame that resolves', () => {
    for (const id of AD_FORMAT_IDS) {
      const format = findFormat(id)
      expect(format, id).toBeDefined()
      const frame = previewFrameFor(format!)
      expect(frame, `${id} declares no frame`).not.toBeNull()
      // The card is the FIRST entry, which is what `previewLenses` means by "the
      // Format's native default" — Preview draws the card, and the list still says the
      // assets can be read as a list too.
      expect(format!.previewLenses[0]).toBe(frame!.id)
      expect(format!.previewLenses).toContain('preview.outline')
    }
  })

  it('no other shipped Format resolves one', () => {
    const ads = new Set<string>(AD_FORMAT_IDS)
    for (const format of listFormats()) {
      if (ads.has(format.id)) continue
      const frame = previewFrameFor(format)
      // An email's inbox and a message's phone (ADR 0259 point 11) are drawn by what the Format is sent as.
      if (format.sentAs) expect(frame?.kind, format.id).toBe(format.sentAs === 'email' ? 'inbox' : 'phone')
      else if (POST_FORMAT_IDS.includes(format.id)) expect(frame?.kind ?? 'post', format.id).toBe('post')
      // A page of a site is seen in a search and as a shared link (ADR 0259 point 11), wherever it has those parts.
      else if (format.structureTemplate.some(({ role }) => role === 'seo-title')) {
        expect(frame?.kind, format.id).toBe('link')
        const roles = format.structureTemplate.map(({ role }) => role)
        for (const { role } of ON_A_PAGE) expect(roles, format.id).toContain(role)
      } else expect(frame, `${format.id} reached a card`).toBeNull()
    }
    // And nothing at all for a document with no Format open.
    expect(previewFrameFor(null)).toBeNull()
  })
})

describe('every frame is a record', () => {
  it('every kind is one of the two this unit built', () => {
    for (const frame of AD_FRAMES) {
      expect(['search-result-card', 'feed-card']).toContain(frame.kind)
    }
  })

  it('a search frame declares how much shows and what joins it; the feed card declares neither', () => {
    for (const frame of AD_FRAMES) {
      if (frame.kind === 'search-result-card') {
        expect(frame.headlinesShown, `${frame.id} headlinesShown`).toBeGreaterThan(0)
        expect(frame.descriptionsShown, `${frame.id} descriptionsShown`).toBeGreaterThan(0)
        expect(frame.headlineSeparator, `${frame.id} headlineSeparator`).toBeTruthy()
      } else {
        // Meta publishes no count and no fold, so the record states none. An absent
        // number is a fact this studio does not have, never a default to assume.
        expect(frame.headlinesShown).toBeUndefined()
        expect(frame.descriptionsShown).toBeUndefined()
      }
    }
  })

  it('only Microsoft declares the underscore, because only Microsoft publishes it', () => {
    const withUnderscore = AD_FRAMES.filter(
      (frame: PreviewFrame) => frame.pathSpaces !== undefined,
    )
    expect(withUnderscore.map((frame) => frame.id)).toEqual(['preview.microsoft-search-result'])
    expect(withUnderscore[0]!.pathSpaces).toBe('underscore')
  })
})
