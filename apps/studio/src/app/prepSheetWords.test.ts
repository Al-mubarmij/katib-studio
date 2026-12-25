/** The prep sheet is data (ADR 0257 VD-20): a brief profile that has one has its words, in both languages. */
import { describe, expect, it } from 'vitest'
import { LONG_VIDEO_BRIEF_PROFILE, prepSheetWordsFor } from '@katib/packs'
import { CAMPAIGN_BRIEF_PROFILE } from '@katib/packs/campaign'

describe('the words of a prep sheet', () => {
  it('are there for a profile that has a sheet, and for no other', () => {
    for (const profile of [LONG_VIDEO_BRIEF_PROFILE, CAMPAIGN_BRIEF_PROFILE]) {
      expect(prepSheetWordsFor(profile.id) !== null, profile.id).toBe(profile.prepSheet !== undefined)
    }
    expect(LONG_VIDEO_BRIEF_PROFILE.prepSheet).toEqual(['brief', 'materials', 'names', 'keywords', 'said'])
  })

  it('name every part the profile asks for, and in Arabic every field of the brief', () => {
    for (const language of ['en', 'ar']) {
      const words = prepSheetWordsFor(LONG_VIDEO_BRIEF_PROFILE.id, language)!
      for (const part of LONG_VIDEO_BRIEF_PROFILE.prepSheet!) expect(words.parts[part]).not.toBe('')
    }
    expect(Object.keys(prepSheetWordsFor(LONG_VIDEO_BRIEF_PROFILE.id, 'ar')!.fields!)).toEqual(LONG_VIDEO_BRIEF_PROFILE.fields.map(({ id }) => id))
    expect(prepSheetWordsFor(LONG_VIDEO_BRIEF_PROFILE.id, 'fr')).toBe(prepSheetWordsFor(LONG_VIDEO_BRIEF_PROFILE.id))
  })
})
