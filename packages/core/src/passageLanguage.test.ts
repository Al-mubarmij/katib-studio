import { describe, expect, it } from 'vitest'
import { autoDirAttrs } from './deliveredWords'
import { directionOfText, dirOfText, languageOfText, primaryLanguage } from './passageLanguage'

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

  it('calls a mixed passage by the majority of its words, in both directions', () => {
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

describe('the way a text in both scripts runs (ADR 0243 point 6)', () => {
  const rows: [text: string, way: 'ltr' | 'rtl', what: string][] = [
    ['«طازة كل يوم» is wrong twice. We never say fresh.', 'ltr', 'an English remark that opens with the Arabic it is about'],
    ['«طازة كل يوم من المحمصة إلى بابك» is wrong.', 'ltr', 'the quotation is longer than the remark'],
    ['"طازة كل يوم" is wrong', 'ltr', 'in straight quotation marks'],
    ['Instagram ما يحتاج هذا كله', 'rtl', 'an Arabic sentence that opens with a Latin name'],
    ['Instagram ما يحتاج', 'rtl', 'the name has more letters than the rest'],
    ['كتبنا “Fresh every single day” هنا', 'rtl', 'Arabic about English'],
    ['Rawa تشتري من مزرعتين: rawa.sa/farms', 'rtl', 'a name first and an address last'],
    ['https://www.example.com/a/long/address شوف هذا', 'rtl', 'an address says nothing'],
    ['@hala_roasts شكراً', 'rtl', 'nor does a handle'],
    ['في Katib Studio يوم 12', 'rtl', 'numbers are not words'],
    ['وInstagram أيضاً', 'rtl', 'a word is on the side of its first letter'],
    ['Tell سارة and هالة to wait', 'ltr', 'Arabic names in English'],
    ['Cover غلاف', 'ltr', 'one word each: the first settles it'],
    ['غلاف Cover', 'rtl', 'one word each, the other way'],
    ['غلاف: Cover A', 'ltr', 'one word more'],
    ['“كل يوم” “every day now”', 'ltr', 'nothing but quotations: they are read then'],
    ['“\u2068الرسالة الرئيسية الجديدة\u2069” was moved', 'ltr', 'a name set apart in a sentence of the studio’s'],
    ['3 pages: \u2067سارة من فريق التسويق\u2069', 'ltr', 'the same, with no quotation marks'],
  ]

  it.each(rows)('%s → %s (%s)', (text, way) => {
    expect(dirOfText(text)).toBe(way)
    expect(directionOfText(text)).toBe(way)
    // The language is never the other one.
    expect(languageOfText(text, 'en')).toBe(way === 'rtl' ? 'ar' : null)
    expect(languageOfText(text, 'ar')).toBe(way === 'rtl' ? null : 'en')
  })

  it('goes by a direction mark in front of the text', () => {
    expect(dirOfText('\u200FNew from Rawa شكراً')).toBe('auto')
    expect(directionOfText('\u200FNew from Rawa شكراً')).toBe('rtl')
    expect(directionOfText('\u200Eشكراً لكم Rawa')).toBe('ltr')
  })

  it('leaves a text in one script, or in none, to dir="auto"', () => {
    for (const text of ['The reactor.', 'المفاعل، ١٩٨٦', '00:12', '', 'שלום']) expect(dirOfText(text)).toBe('auto')
    expect(['The reactor.', '١٩٨٦: المفاعل', '00:12', '', 'שלום'].map(directionOfText)).toEqual(['ltr', 'rtl', null, null, 'rtl'])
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
