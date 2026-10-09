import { describe, expect, it } from 'vitest'
import { captionsFromSections, type CaptionRules } from './captions'
import { ARABIC_CAPTION_NORMS } from './captionNormsArabic'
import { countGraphemes } from './textRange'

/** The production's own rules, with no Arabic rules handed over. */
const plain: CaptionRules = { charactersPerLine: 42, linesPerCaption: 2 }

/** The same, with Arabic's rules from the data, as the packs hand them over. */
const withArabic: CaptionRules = {
  ...plain,
  arabic: {
    charactersPerLine: ARABIC_CAPTION_NORMS.charactersPerLine.value,
    linesPerCaption: ARABIC_CAPTION_NORMS.linesPerCaption.value,
    lineTreatment: ARABIC_CAPTION_NORMS.lineTreatment.value,
  },
}

const lines = (body: string, rules: CaptionRules) =>
  captionsFromSections([{ id: 's1', body }], rules).map((cue) => cue.lines)

describe('the Arabic caption norms (ADR 0255)', () => {
  it('holds the numbers Netflix’s Arabic Timed Text Style Guide states', () => {
    expect(ARABIC_CAPTION_NORMS.charactersPerLine.value).toBe(42)
    expect(ARABIC_CAPTION_NORMS.linesPerCaption.value).toBe(2)
    expect(ARABIC_CAPTION_NORMS.charactersPerSecond.adult.value).toBe(20)
    expect(ARABIC_CAPTION_NORMS.charactersPerSecond.children.value).toBe(17)
    expect(ARABIC_CAPTION_NORMS.charactersPerSecond.sdhAdult.value).toBe(23)
    expect(ARABIC_CAPTION_NORMS.charactersPerSecond.sdhChildren.value).toBe(20)
    expect(ARABIC_CAPTION_NORMS.lineTreatment.value).toBe('bottom-heavy')
  })

  it('names the guide and the section beside every value', () => {
    const sourced = [
      ARABIC_CAPTION_NORMS.charactersPerLine,
      ARABIC_CAPTION_NORMS.linesPerCaption,
      ...Object.values(ARABIC_CAPTION_NORMS.charactersPerSecond),
      ARABIC_CAPTION_NORMS.lineTreatment,
    ]
    for (const entry of sourced) {
      expect(entry.source).toMatch(/^Netflix, Arabic Timed Text Style Guide §\d+ /)
      expect(entry.source).toMatch(/“.+”/)
    }
  })
})

describe('an Arabic caption puts its longer line at the bottom', () => {
  const plainSentence = 'ذهب الأطفال إلى المدرسة في الصباح الباكر مع أصدقائهم.'

  it('fills the top line first when no Arabic rules are handed over', () => {
    expect(lines(plainSentence, plain)).toEqual([['ذهب الأطفال إلى المدرسة في الصباح الباكر', 'مع أصدقائهم.']])
  })

  it('divides the same words so the bottom line is at least as long', () => {
    expect(lines(plainSentence, withArabic)).toEqual([
      ['ذهب الأطفال إلى المدرسة في', 'الصباح الباكر مع أصدقائهم.'],
    ])
  })

  it('divides the same sentence at the same word when it carries tashkeel', () => {
    const marked = 'ذَهَبَ الأَطْفَالُ إِلَى المَدْرَسَةِ فِي الصَّبَاحِ البَاكِرِ مَعَ أَصْدِقَائِهِمْ.'
    expect(lines(marked, withArabic)).toEqual([
      ['ذَهَبَ الأَطْفَالُ إِلَى المَدْرَسَةِ فِي', 'الصَّبَاحِ البَاكِرِ مَعَ أَصْدِقَائِهِمْ.'],
    ])
    // A letter and its marks are one character to a reader, so both lines count 26.
    expect(countGraphemes('ذَهَبَ الأَطْفَالُ إِلَى المَدْرَسَةِ فِي')).toBe(26)
    expect(countGraphemes('الصَّبَاحِ البَاكِرِ مَعَ أَصْدِقَائِهِمْ.')).toBe(26)
  })

  it('never leaves one word alone on the second line', () => {
    expect(lines('وصلت الرسالة أخيرًا بعد انتظار طويل استمر سنوات.', withArabic)).toEqual([
      ['وصلت الرسالة أخيرًا بعد', 'انتظار طويل استمر سنوات.'],
    ])
  })

  it('keeps a short sentence on one line', () => {
    expect(lines('هذه جملة قصيرة.', withArabic)).toEqual([['هذه جملة قصيرة.']])
  })

  it('keeps every line inside the guide’s 42 characters and every caption inside two lines', () => {
    const long =
      'يعتقد الباحثون أن التغيرات المناخية ستؤثر في إنتاج الغذاء في المنطقة العربية خلال العقود القادمة تأثيرًا كبيرًا لا يمكن تجاهله.'
    const cues = lines(long, withArabic)
    expect(cues).toEqual([
      ['يعتقد الباحثون أن التغيرات المناخية ستؤثر', 'في إنتاج الغذاء في المنطقة العربية خلال'],
      ['العقود القادمة تأثيرًا', 'كبيرًا لا يمكن تجاهله.'],
    ])
    for (const cue of cues) {
      expect(cue.length).toBeLessThanOrEqual(2)
      for (const line of cue) expect(countGraphemes(line)).toBeLessThanOrEqual(42)
    }
    // No word is lost or reordered.
    expect(cues.flat().join(' ')).toBe(long)
  })

  it('keeps a break the writer’s own punctuation made', () => {
    expect(
      lines('كانت المدينة هادئة في تلك الليلة، ولم يكن أحد يتوقع ما سيحدث.', withArabic),
    ).toEqual([['كانت المدينة هادئة في تلك الليلة،', 'ولم يكن أحد يتوقع ما سيحدث.']])
    // Top-heavy, and still kept: the comma is where the line ends.
    expect(lines('انتهى الاجتماع الطويل في المساء أخيرًا، وغادر الجميع.', withArabic)).toEqual([
      ['انتهى الاجتماع الطويل في المساء أخيرًا،', 'وغادر الجميع.'],
    ])
  })
})

describe('a script in two languages', () => {
  it('reads a mostly Arabic line with English in it by Arabic’s rules', () => {
    const mixed = 'سجلنا الحلقة على Zoom يوم الخميس الماضي مع الضيف.'
    expect(lines(mixed, plain)).toEqual([['سجلنا الحلقة على Zoom يوم الخميس الماضي', 'مع الضيف.']])
    expect(lines(mixed, withArabic)).toEqual([['سجلنا الحلقة على Zoom', 'يوم الخميس الماضي مع الضيف.']])
  })

  it('leaves a mostly English line with an Arabic word in it as it was', () => {
    const mixed = 'We recorded the episode in القاهرة and then we flew home.'
    expect(lines(mixed, withArabic)).toEqual(lines(mixed, plain))
    expect(lines(mixed, withArabic)).toEqual([['We recorded the episode in القاهرة and', 'then we flew home.']])
  })

  it('asks the language of each sentence, not of the section', () => {
    const body = 'The crew arrived early and set up the lights before sunrise. وصل الفريق مبكرًا وجهّز الإضاءة قبل شروق الشمس بقليل.'
    expect(lines(body, withArabic)).toEqual([
      ['The crew arrived early and set up the', 'lights before sunrise.'],
      ['وصل الفريق مبكرًا وجهّز', 'الإضاءة قبل شروق الشمس بقليل.'],
    ])
  })

  it('splits Arabic by its own line length where the production’s differs', () => {
    const narrow: CaptionRules = { ...withArabic, charactersPerLine: 20 }
    expect(lines('ذهب الأطفال إلى المدرسة في الصباح.', narrow)).toEqual([['ذهب الأطفال إلى المدرسة في الصباح.']])
    expect(lines('The children went to school today.', narrow)).toEqual([['The children went to', 'school today.']])
  })
})

describe('what the Arabic rules do not know', () => {
  it('LIMIT: a break can still fall between a preposition and its noun', () => {
    // «في الصباح» is one of the eight pairs the guide says a break may not separate. The
    // guide names them as grammar and lists no words, so the split reads characters only.
    expect(lines('ذهب الأطفال إلى المدرسة في الصباح الباكر مع أصدقائهم.', withArabic)[0]?.[0]).toMatch(/ في$/)
  })
})
