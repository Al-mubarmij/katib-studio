/**
 * THE CAPTION RULES THE PACKS HAND TO CORE (ADR 0251, ADR 0255).
 *
 * Core's caption splitter holds no number and no list of its own: `captionRulesOf` reads
 * a production's declared norms, and puts beside them the studio's sentence abbreviations
 * and Arabic's own rules from the Arabic specification's data. This pins that seam, and
 * that every surface showing the caption draft reads its rules from it.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { ARABIC_CAPTION_NORMS, ARABIC_SENTENCE_ABBREVIATIONS, captionsFromSections } from '@katib/core'
import {
  LONG_VIDEO_DELIVERABLES_PROFILE,
  NO_CAPTION_NORMS,
  SENTENCE_ABBREVIATIONS,
  captionRulesOf,
} from '@katib/packs'

const SRC = resolve(__dirname, '..')

describe('the caption rules a production hands to core', () => {
  const rules = captionRulesOf(LONG_VIDEO_DELIVERABLES_PROFILE.captions)

  it('carries the production’s own two numbers', () => {
    expect(rules.charactersPerLine).toBe(LONG_VIDEO_DELIVERABLES_PROFILE.captions.charactersPerLine.value)
    expect(rules.linesPerCaption).toBe(LONG_VIDEO_DELIVERABLES_PROFILE.captions.linesPerCaption.value)
  })

  it('carries the studio’s sentence abbreviations, which are Arabic’s list', () => {
    expect(rules.sentenceAbbreviations).toBe(SENTENCE_ABBREVIATIONS)
    expect(SENTENCE_ABBREVIATIONS).toBe(ARABIC_SENTENCE_ABBREVIATIONS)
  })

  it('carries Arabic’s rules from the Arabic specification’s data', () => {
    expect(rules.arabic).toEqual({
      charactersPerLine: ARABIC_CAPTION_NORMS.charactersPerLine.value,
      linesPerCaption: ARABIC_CAPTION_NORMS.linesPerCaption.value,
      lineTreatment: ARABIC_CAPTION_NORMS.lineTreatment.value,
    })
  })

  it('hands over no Arabic rules for a production that declares no caption norms', () => {
    expect(captionRulesOf(NO_CAPTION_NORMS).arabic).toBeUndefined()
  })

  it('says of reading speed what the Arabic guide says', () => {
    // The Deliverables view states the production's figure. It is the Arabic guide's
    // adult figure too, so the line a writer reads is true of an Arabic script.
    expect(LONG_VIDEO_DELIVERABLES_PROFILE.captions.charactersPerSecond.value).toBe(
      ARABIC_CAPTION_NORMS.charactersPerSecond.adult.value,
    )
  })

  it('splits a real Arabic passage as the two ADRs say', () => {
    const body = 'قال د. أحمد إن الأطفال ذهبوا إلى المدرسة في الصباح الباكر مع أصدقائهم. ثم عادوا.'
    expect(captionsFromSections([{ id: 's1', body }], rules).map((cue) => cue.lines)).toEqual([
      ['قال د. أحمد إن الأطفال ذهبوا إلى', 'المدرسة في الصباح الباكر مع أصدقائهم.'],
      ['ثم عادوا.'],
    ])
  })
})

describe('every surface that shows the caption draft', () => {
  it.each([
    'pages/editor/deliverables/DeliverablesView.tsx',
    'pages/editor/deliverables/HandoffView.tsx',
    'pages/editor/deliverables/PhoneDeliverables.tsx',
    'pages/editor/deliverables/exportLabels.ts',
    'pages/editor/PreviewLens.tsx',
  ])('%s reads its rules from the packs', (file) => {
    expect(readFileSync(resolve(SRC, file), 'utf8')).toContain('captionRulesOf(')
  })
})
