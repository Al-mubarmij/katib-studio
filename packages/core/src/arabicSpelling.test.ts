import { describe, expect, it } from 'vitest'
import {
  arabicSpellingSuggestion,
  findArabicSpellingHits,
  foldFinalLetters,
  stemLexicon,
  decodeFrontCodedStems,
  type ArabicStemLexicon,
} from './arabicSpelling'

/**
 * ADR 0173. Every refusal in this check earns its place, so most of these tests are
 * about the cases it stays SILENT on — that is where the measured false-positive rate
 * went from one word in a hundred to one in three thousand.
 */

/** A small stand-in for the shipped list. Every entry is a real Arabic stem. */
const LEXICON = stemLexicon([
  'التي', 'مدرسة', 'كتاب', 'كتابة', 'قول', 'يوم', 'إسلام', 'قرية', 'كيمياء', 'في', 'على', 'علي',
])

describe('foldFinalLetters — the two decisions, and only those two', () => {
  it('folds ة onto ه and ى onto ي', () => {
    expect(foldFinalLetters('مدرسة')).toBe('مدرسه')
    expect(foldFinalLetters('التى')).toBe('التي')
  })

  it('leaves the hamza seats alone, because this check does not answer them', () => {
    expect(foldFinalLetters('إسلام')).toBe('إسلام')
    expect(foldFinalLetters('أحمد')).toBe('أحمد')
  })
})

describe('what it speaks about', () => {
  it('names the dictionary word when only the last letter differs', () => {
    expect(arabicSpellingSuggestion('التى', LEXICON)).toBe('التي')
    expect(arabicSpellingSuggestion('مدرسه', LEXICON)).toBe('مدرسة')
    expect(arabicSpellingSuggestion('قريه', LEXICON)).toBe('قرية')
  })
})

describe('what it stays silent about', () => {
  it('says nothing about a word that is in the list', () => {
    expect(arabicSpellingSuggestion('مدرسة', LEXICON)).toBeNull()
    expect(arabicSpellingSuggestion('التي', LEXICON)).toBeNull()
  })

  it('says nothing about a legitimately affixed form — كتابه is "his book"', () => {
    // This is the failure that killed the wider version of the check: a stem list holds
    // كتاب, not كتابه, so a naive fold would "correct" a perfectly good word to كتابة.
    expect(arabicSpellingSuggestion('كتابه', LEXICON)).toBeNull()
  })

  it('says nothing when the word is a proclitic away from a known one', () => {
    expect(arabicSpellingSuggestion('والكتاب', LEXICON)).toBeNull()
    expect(arabicSpellingSuggestion('بالمدرسة', LEXICON)).toBeNull()
  })

  it('says nothing when putting a hamza back makes the word known', () => {
    // اسلام is a hamza-seat question, and this check does not answer hamza.
    expect(arabicSpellingSuggestion('اسلام', LEXICON)).toBeNull()
  })

  it('says nothing about a word shorter than three letters, فى included', () => {
    // في written فى is the commonest slip of all, and it is refused on purpose: at two
    // letters the silence tests have almost nothing to work with.
    expect(arabicSpellingSuggestion('فى', LEXICON)).toBeNull()
  })

  it('says nothing when the difference is not the last letter', () => {
    expect(arabicSpellingSuggestion('كىمياء', LEXICON)).toBeNull()
  })

  it('says nothing when two list words fold onto the same key', () => {
    // Exercised through a lexicon written by hand, because the shipped list reaches this
    // branch 373 times in a 954,264-pair error corpus and none of them is a common word.
    const ambiguous: ArabicStemLexicon = {
      has: () => false,
      foldedTo: () => ['هدى', 'هدي'],
    }
    expect(arabicSpellingSuggestion('هده', ambiguous)).toBeNull()
  })

  it('says nothing about English', () => {
    expect(findArabicSpellingHits('The rain had not stopped for days.', LEXICON)).toEqual([])
  })
})

describe('findArabicSpellingHits — over real text', () => {
  it('finds the word, and points at where it sits in the writer’s own text', () => {
    const bare = findArabicSpellingHits('زرنا مدرسه أمس.', LEXICON)
    expect(bare.length).toBe(1)
    expect(bare[0]?.written).toBe('مدرسه')
    expect(bare[0]?.suggestion).toBe('مدرسة')
    expect('زرنا مدرسه أمس.'.slice(bare[0]?.start ?? 0, bare[0]?.end ?? 0)).toBe('مدرسه')
  })

  it('reads through diacritics the writer typed', () => {
    const hits = findArabicSpellingHits('زرنا مَدْرَسه أمس.', LEXICON)
    expect(hits.length).toBe(1)
    expect(hits[0]?.suggestion).toBe('مدرسة')
  })
})

describe('decodeFrontCodedStems — the shipped format', () => {
  it('reads a front-coded list back to the words it was made from', () => {
    // '0' is code 48, so a leading '0' means "share nothing with the line before".
    const blob = ['0كتاب', '4ة', '0مدرسة'].join('\n')
    expect(decodeFrontCodedStems(blob)).toEqual(['كتاب', 'كتابة', 'مدرسة'])
  })

  it('reads an empty list as no words', () => {
    expect(decodeFrontCodedStems('')).toEqual([])
  })
})
