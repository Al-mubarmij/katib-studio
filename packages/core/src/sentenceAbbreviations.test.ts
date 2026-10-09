import { describe, expect, it } from 'vitest'
import { captionsFromSections } from './captions'
import { splitSentences } from './sentences'
import {
  ARABIC_SENTENCE_ABBREVIATIONS,
  splitSentencesKeeping,
  type SentenceAbbreviation,
} from './sentenceAbbreviations'

const keep = (text: string) => splitSentencesKeeping(text, ARABIC_SENTENCE_ABBREVIATIONS)

describe('the Arabic sentence abbreviation list (ADR 0251)', () => {
  it('holds exactly the six forms two published Arabic editing guides prescribe', () => {
    expect(ARABIC_SENTENCE_ABBREVIATIONS.map((entry) => entry.written)).toEqual([
      'د.',
      'أ. د.',
      'ر. س.',
      'د. م.',
      'د. ن.',
      'د. ت.',
    ])
  })

  it('names a published source and an expansion for every form', () => {
    for (const entry of ARABIC_SENTENCE_ABBREVIATIONS) {
      expect(entry.stands.trim(), entry.written).not.toBe('')
      expect(entry.source, entry.written).toMatch(/aramco\.com|dohainstitute\.org/)
    }
  })

  it('writes every form with its full stop, since a form without one breaks nothing', () => {
    for (const entry of ARABIC_SENTENCE_ABBREVIATIONS) expect(entry.written).toMatch(/\.$/)
  })
})

describe('a sentence does not end at an abbreviation', () => {
  it('keeps a title with the name it belongs to', () => {
    expect(splitSentences('قال د. أحمد إن النتائج واضحة. ثم غادر.')).toEqual([
      'قال د.',
      'أحمد إن النتائج واضحة.',
      'ثم غادر.',
    ])
    expect(keep('قال د. أحمد إن النتائج واضحة. ثم غادر.')).toEqual([
      'قال د. أحمد إن النتائج واضحة.',
      'ثم غادر.',
    ])
  })

  it('reads the same sentence written with tashkeel', () => {
    expect(keep('قالَ د. أحمدُ إنَّ النتائجَ واضحةٌ. ثمَّ غادرَ.')).toEqual([
      'قالَ د. أحمدُ إنَّ النتائجَ واضحةٌ.',
      'ثمَّ غادرَ.',
    ])
  })

  it('keeps an abbreviation written in two parts whole, spaced or not', () => {
    expect(keep('حاضر أ. د. محمد العلي في الجامعة. وحضر الطلاب.')).toEqual([
      'حاضر أ. د. محمد العلي في الجامعة.',
      'وحضر الطلاب.',
    ])
    expect(keep('حاضر أ.د. محمد العلي في الجامعة. وحضر الطلاب.')).toEqual([
      'حاضر أ.د. محمد العلي في الجامعة.',
      'وحضر الطلاب.',
    ])
  })

  it('keeps the riyal with its sum', () => {
    expect(keep('بلغت التكلفة 500 ر. س. للشهر الواحد. وهذا كثير.')).toEqual([
      'بلغت التكلفة 500 ر. س. للشهر الواحد.',
      'وهذا كثير.',
    ])
  })

  it('keeps a citation that has no place, no publisher or no date', () => {
    expect(keep('نُشر الكتاب في [د. م.] سنة 1950. ثم أعيد طبعه.')).toEqual([
      'نُشر الكتاب في [د. م.] سنة 1950.',
      'ثم أعيد طبعه.',
    ])
    expect(keep('الناشر د. ن. والتاريخ د. ت. كما في الفهرس. انتهى.')).toEqual([
      'الناشر د. ن. والتاريخ د. ت. كما في الفهرس.',
      'انتهى.',
    ])
  })

  it('still ends a sentence at a word that only ends in the same letter', () => {
    expect(keep('الرجل عاد. ثم جلس.')).toEqual(['الرجل عاد.', 'ثم جلس.'])
    expect(keep('عادَ. ثمَّ جلسَ.')).toEqual(['عادَ.', 'ثمَّ جلسَ.'])
    expect(keep('هذا جيد. نعم.')).toEqual(['هذا جيد.', 'نعم.'])
  })

  it('does not take the first part of a two-part form for the whole of it', () => {
    // «أ.» alone is in no guide read; only «أ. د.» is. So «أ.» before another word breaks.
    expect(keep('الخيار أ. ثم الخيار ب.')).toEqual(['الخيار أ.', 'ثم الخيار ب.'])
    expect(keep('السعر بالريال ر. ثم')).toEqual(['السعر بالريال ر.', 'ثم'])
  })

  it('reads a line that mixes Arabic and English', () => {
    expect(keep('قدّم د. أحمد عرض Q3 results. ثم سأل: any questions? لا أحد.')).toEqual([
      'قدّم د. أحمد عرض Q3 results.',
      'ثم سأل: any questions?',
      'لا أحد.',
    ])
    expect(keep('We met د. سارة at the lab. She agreed.')).toEqual([
      'We met د. سارة at the lab.',
      'She agreed.',
    ])
  })

  it('leaves every case the plain splitter already gets right as it was', () => {
    for (const text of [
      'One thing. Then another! And a third?',
      'It ran 3.5 seconds. See youtube.com/watch now.',
      'Really?! Yes.',
      'First line\nSecond line',
      'ماذا حدث؟ لا أحد يعرف۔ ثم انفجر.',
      'Wait… what',
      '',
    ]) {
      expect(keep(text), text).toEqual(splitSentences(text))
    }
  })

  it('returns the writer’s own characters, the gap after the abbreviation included', () => {
    expect(keep('قال د.  أحمد شيئًا.')).toEqual(['قال د.  أحمد شيئًا.'])
  })

  it('treats a line the writer broke as a boundary even after an abbreviation', () => {
    expect(keep('قال د.\nأحمد')).toEqual(['قال د.', 'أحمد'])
  })

  it('reads whatever list it is handed, and nothing when handed none', () => {
    const english: readonly SentenceAbbreviation[] = [{ written: 'Dr.', stands: 'Doctor', source: 'test' }]
    expect(splitSentencesKeeping('Dr. Ali spoke. Then left.', english)).toEqual(['Dr. Ali spoke.', 'Then left.'])
    expect(splitSentencesKeeping('قال د. أحمد.', [])).toEqual(['قال د.', 'أحمد.'])
  })

  /* ---- the limits, recorded ----------------------------------------------- */

  it('LIMIT: an abbreviation that really ends a sentence joins it to the next', () => {
    expect(keep('السعر 500 ر. س. ثم ارتفع.')).toEqual(['السعر 500 ر. س. ثم ارتفع.'])
  })

  it('LIMIT: an attached prefix hides the abbreviation', () => {
    expect(keep('حضر المدير ود. أحمد.')).toEqual(['حضر المدير ود.', 'أحمد.'])
  })

  it('LIMIT: forms no guide prescribes still break', () => {
    expect(keep('قال م. خالد ذلك.')).toEqual(['قال م.', 'خالد ذلك.'])
    expect(keep('قال ا. د. خالد ذلك.')).toEqual(['قال ا.', 'د. خالد ذلك.'])
  })
})

describe('the surfaces that are handed the list', () => {
  const rules = { charactersPerLine: 42, linesPerCaption: 2 }

  it('makes one caption of a sentence with a title in it', () => {
    const sections = [{ id: 's1', body: 'قال د. أحمد إن النتائج واضحة. ثم غادر.' }]
    expect(captionsFromSections(sections, rules).map((cue) => cue.lines)).toEqual([
      ['قال د.'],
      ['أحمد إن النتائج واضحة.'],
      ['ثم غادر.'],
    ])
    expect(
      captionsFromSections(sections, { ...rules, sentenceAbbreviations: ARABIC_SENTENCE_ABBREVIATIONS }).map(
        (cue) => cue.lines,
      ),
    ).toEqual([['قال د. أحمد إن النتائج واضحة.'], ['ثم غادر.']])
  })
})
