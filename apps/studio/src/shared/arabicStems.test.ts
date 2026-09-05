import { describe, expect, it } from 'vitest'
import { arabicSpellingSuggestion, decodeFrontCodedStems, stemLexicon } from '@katib/core'
import { ARABIC_STEMS_FRONT_CODED } from './arabicStems.data'

/**
 * ADR 0173 — the shipped artefact, not a stand-in. `arabicSpelling.test.ts` in core
 * proves the algorithm against a hand-written lexicon; this proves the 50,563-stem list
 * the app actually downloads behaves the way the measurement said it would, on the words
 * that decided the design.
 */

const STEMS = decodeFrontCodedStems(ARABIC_STEMS_FRONT_CODED)
const LEXICON = stemLexicon(STEMS)

describe('the shipped Arabic stem list', () => {
  it('decodes to the number of stems the builder wrote', () => {
    expect(STEMS.length).toBe(50563)
  })

  it('decodes to sorted, plain Arabic words with no front-coding left in them', () => {
    for (const stem of [STEMS[0], STEMS[25_000], STEMS[STEMS.length - 1]]) {
      expect(stem).toMatch(/^[ء-يٱ]+$/u)
    }
    expect([...STEMS].sort()).toEqual(STEMS)
  })

  it('holds the correct spelling of each pair and not the wrong one', () => {
    for (const right of ['مدرسة', 'إدارة', 'التي', 'مستشفى']) expect(LEXICON.has(right)).toBe(true)
    for (const wrong of ['ادارة', 'التى']) expect(LEXICON.has(wrong)).toBe(false)
    // مستشفي IS in the list — it is a real word (an active participle), not a misspelling
    // of مستشفى. That pair is one of the 373 the check refuses as ambiguous.
    expect(LEXICON.has('مستشفي')).toBe(true)
    expect(arabicSpellingSuggestion('مستشفي', LEXICON)).toBeNull()
  })
})

describe('what the shipped list says, on the words that decided the design', () => {
  it('names both slips it exists for, in both directions', () => {
    expect(arabicSpellingSuggestion('التى', LEXICON)).toBe('التي')
    expect(arabicSpellingSuggestion('إحدي', LEXICON)).toBe('إحدى')
    expect(arabicSpellingSuggestion('أربعمئه', LEXICON)).toBe('أربعمئة')
    expect(arabicSpellingSuggestion('أحجيه', LEXICON)).toBe('أحجية')
  })

  it('will not touch مدرسه, and that is the clearest thing about its reach', () => {
    // مدرسه for مدرسة is the commonest ة/ه slip there is, and the check refuses it,
    // because مدرس + ه is "his teacher" and correct. Every refusal costs recall; this
    // one is the price of never being wrong about someone's correct Arabic.
    expect(LEXICON.has('مدرس')).toBe(true)
    expect(arabicSpellingSuggestion('مدرسه', LEXICON)).toBeNull()
  })

  it('stays quiet on the affixed forms the wider check got wrong', () => {
    // Every one of these is correct Arabic that a stem index alone would "correct":
    // قوله alone was 585,013 tokens of the Tashkeela corpus.
    for (const good of ['كتابه', 'قوله', 'عمله', 'بلاده', 'قدره']) {
      expect(arabicSpellingSuggestion(good, LEXICON)).toBeNull()
    }
  })

  it('stays quiet on the definite article and on accusative tanwin', () => {
    // العامة is ال + عامة, not the rare stem ألعامة; يوما and تماما end in a grammatical
    // alef, not a hamza. These three collisions are why the hamza class was dropped.
    for (const good of ['العامة', 'البعض', 'يوما', 'تماما']) {
      expect(arabicSpellingSuggestion(good, LEXICON)).toBeNull()
    }
  })

  it('does not answer hamza, even where it plainly could', () => {
    // ادارة for إدارة is a real and common error. It is refused because the same
    // mechanism, applied across the corpus, is wrong far more often than it is right.
    expect(arabicSpellingSuggestion('ادارة', LEXICON)).toBeNull()
    expect(arabicSpellingSuggestion('اسلام', LEXICON)).toBeNull()
  })

  it('says nothing about a page of ordinary correct Arabic', () => {
    const prose =
      'المدينة كبيرة، وتحتاج إلى خطة واضحة. كتب الباحث تقريره في المكتبة، ثم عاد إلى بيته ' +
      'مساء وقرأ ما كتبه زملاؤه عن التعليم في المدارس الحكومية.'
    const flagged = prose
      .split(/[^ء-ي]+/u)
      .filter(Boolean)
      .filter((word) => arabicSpellingSuggestion(word, LEXICON) !== null)
    expect(flagged).toEqual([])
  })
})
