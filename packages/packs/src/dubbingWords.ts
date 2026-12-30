/**
 * What a production calls the parts of its dubbing script (ADR 0257 VD-14), in English and in Arabic.
 * A deliverables profile that has the node has its words here, and one without them has no dubbing
 * script anywhere (`deliverablesProfileData.test.ts` holds the two together). The words the shot list
 * already has, Section, Speaker and Notes among them, are the profile's `shotColumns`.
 *
 * A file of its own, so that it comes with the hand-off surfaces and not with the start (ADR 0129).
 *
 * The Arabic is a first pass and waits for a native reader (`open-questions/A-waiting-on-the-owner.md`).
 */
import { listComma } from '@katib/core/listComma'
import type { DubbingWords } from '@katib/core'

/** The words the shot list does not have. */
export type OwnDubbingWords = Omit<DubbingWords, 'ordinal' | 'section' | 'speaker' | 'notes'>

const EN: OwnDubbingWords = {
  name: 'Dubbing script',
  start: 'Start (estimate)',
  end: 'End (estimate)',
  original: 'Original',
  estimate: { other: 'Every time is an estimate, counted from the words at {count} words a minute.' },
  englishPace: 'That is an English pace, and the script is mostly Arabic.',
  read: 'A section that was read aloud with a timer keeps the length of that read.',
  untimed: 'Written before the recording, so no event has a timecode.',
  span: 'Estimate: {start} to {end}',
  counts: {
    events: 'Events: {n}',
    noSpeaker: 'Without a speaker: {n}',
    several: 'With more than one speaker: {n}',
    part: 'Speaker named on part of the words: {n}',
    without: 'Without {language}: {n}',
    quotes: 'Quotes without an attested translation, {language}: {n}',
    sections: 'Whole sections, where the paragraphs do not line up: {n}',
  },
  row: {
    several: 'More than one speaker: {names}',
    comma: ', ',
    part: '{name} is named on part of these words',
    noTranslation: 'No attested translation of the quote, {language}',
    attested: 'Attested translation of the quote, {language}: {words}',
    wholeSection: 'The whole section is one event',
  },
}

const AR: OwnDubbingWords = {
  name: 'نص الدبلجة',
  start: 'البداية (تقدير)',
  end: 'النهاية (تقدير)',
  original: 'النص الأصلي',
  estimate: {
    few: 'كل وقت هنا تقدير، محسوب من عدد الكلمات بسرعة {count} كلمات في الدقيقة.',
    other: 'كل وقت هنا تقدير، محسوب من عدد الكلمات بسرعة {count} كلمة في الدقيقة.',
  },
  englishPace: 'هذه سرعة قراءة الإنجليزية، ومعظم النص عربي.',
  read: 'القسم الذي قُرئ بصوت عالٍ مع قياس الوقت يأخذ طول تلك القراءة.',
  untimed: 'كُتب هذا النص قبل التسجيل، فلا رمز زمنيًا لأي حدث فيه.',
  span: 'تقدير: من {start} إلى {end}',
  counts: {
    events: 'الأحداث: {n}',
    noSpeaker: 'بلا متحدث: {n}',
    several: 'بأكثر من متحدث: {n}',
    part: 'المتحدث مذكور لجزء من الكلام: {n}',
    without: 'بلا {language}: {n}',
    quotes: 'اقتباسات بلا ترجمة معتمدة، {language}: {n}',
    sections: 'أقسام كاملة لا تتقابل فقراتها مع الترجمة: {n}',
  },
  row: {
    several: 'أكثر من متحدث: {names}',
    comma: /* @__PURE__ */ listComma('ar'),
    part: '{name} مذكور لجزء من هذا الكلام',
    noTranslation: 'لا ترجمة معتمدة للاقتباس، {language}',
    attested: 'الترجمة المعتمدة للاقتباس، {language}: {words}',
    wholeSection: 'القسم كله حدث واحد',
  },
}

const WORDS: Readonly<Record<string, { en: OwnDubbingWords; [language: string]: OwnDubbingWords }>> = {
  'deliverables.long-video': { en: EN, ar: AR },
}

/** A profile's words for its dubbing script in a language, English where it has none; null for a
 *  profile that has no dubbing script. */
export const dubbingWordsFor = (profileId: string, language?: string | null): OwnDubbingWords | null => {
  const own = WORDS[profileId]
  return own ? (own[language ?? 'en'] ?? own.en) : null
}
