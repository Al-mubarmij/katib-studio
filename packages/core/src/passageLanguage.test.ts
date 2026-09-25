import { describe, expect, it } from 'vitest'
import { autoDirAttrs } from './deliverableExports'
import { languageOfText, primaryLanguage } from './passageLanguage'

/**
 * The rule ADR 0164 wrote for the hand-off page, lifted so every surface shares it
 * (ADR 0240 §5). The cases are ADR 0164's own, asked of the lifted function directly;
 * `deliverableExports.test.ts` keeps asking them of the page.
 */
describe('languageOfText — the language of a passage by its script (ADR 0164, ADR 0240 §5)', () => {
  const ARABIC_BODY = 'كان المفاعل غير مستقر بالفعل، والاختبار قد تأجل مرارًا.'
  const ENGLISH_BODY = 'The reactor was already unstable.'

  it('marks an Arabic passage inside English', () => {
    expect(languageOfText(ARABIC_BODY, 'en')).toBe('ar')
    expect(languageOfText('المقدمة', 'en')).toBe('ar')
  })

  it('marks an English passage inside Arabic', () => {
    expect(languageOfText(ENGLISH_BODY, 'ar')).toBe('en')
  })

  it('says nothing when the passage agrees with what it inherits', () => {
    expect(languageOfText(ENGLISH_BODY, 'en')).toBeNull()
    expect(languageOfText(ARABIC_BODY, 'ar')).toBeNull()
  })

  it('leaves a passage with no letters alone: digits and timecodes have no language', () => {
    expect(languageOfText('00:12', 'en')).toBeNull()
    expect(languageOfText('1 2 3', 'ar')).toBeNull()
    expect(languageOfText('', 'en')).toBeNull()
  })

  it('calls a mixed passage by the majority of its letters, in both directions', () => {
    expect(languageOfText(`${ARABIC_BODY} RBMK`, 'en')).toBe('ar')
    expect(languageOfText(`${ENGLISH_BODY} مفاعل`, 'en')).toBeNull()
    expect(languageOfText(`${ENGLISH_BODY} مفاعل`, 'ar')).toBe('en')
  })

  it('never calls Latin script English on a page in a third language', () => {
    expect(languageOfText('Le réacteur était instable.', 'fr')).toBeNull()
    expect(languageOfText(ARABIC_BODY, 'fr')).toBe('ar')
  })

  it('marks an Arabic passage under no declared language at all', () => {
    expect(languageOfText(ARABIC_BODY, '')).toBe('ar')
    expect(languageOfText(ENGLISH_BODY, '')).toBeNull()
  })

  it('reads the inherited language by its primary subtag', () => {
    expect(languageOfText(ARABIC_BODY, 'ar-EG')).toBeNull()
    expect(languageOfText(ENGLISH_BODY, 'AR')).toBe('en')
    expect(languageOfText(ARABIC_BODY, 'en-GB')).toBe('ar')
  })

  it('is the rule the hand-off page writes', () => {
    const english = { code: 'en', dir: 'ltr' as const }
    const arabic = { code: 'ar', dir: 'rtl' as const }
    expect(autoDirAttrs(ARABIC_BODY, english)).toBe(' dir="auto" lang="ar"')
    expect(autoDirAttrs(ENGLISH_BODY, arabic)).toBe(' dir="auto" lang="en"')
    expect(autoDirAttrs(ENGLISH_BODY, english)).toBe(' dir="auto"')
  })
})

describe('primaryLanguage', () => {
  it('keeps the part before the first hyphen, lower-cased', () => {
    expect(primaryLanguage('ar-EG')).toBe('ar')
    expect(primaryLanguage('EN')).toBe('en')
    expect(primaryLanguage('zh-Hant-TW')).toBe('zh')
    expect(primaryLanguage('')).toBe('')
  })
})
