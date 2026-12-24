/**
 * What a production calls the parts of its prep sheet (ADR 0257 VD-20), in English and in Arabic. A
 * brief profile that declares `prepSheet` has its words here (`prepSheetWords.test.ts` holds the two
 * together). The Arabic of the brief's fields is the trade's own where the profile has it as an alias.
 *
 * A file of its own, so that it comes with the sheet and not with the start (ADR 0129).
 *
 * The Arabic is a first pass and waits for a native reader (`open-questions/A-waiting-on-the-owner.md`).
 */
import type { PrepWords } from '@katib/core'

const EN: PrepWords = {
  language: { code: 'en', dir: 'ltr' },
  name: 'Prep sheet',
  parts: { brief: 'Brief', materials: 'Materials', names: 'Names and terms', keywords: 'Keywords', said: 'In your other projects' },
  untitled: 'Untitled',
  untitledSection: 'Untitled section',
  untitledMaterial: 'Untitled material',
  comma: ', ',
}

const AR: PrepWords = {
  language: { code: 'ar', dir: 'rtl' },
  name: 'ورقة التحضير',
  parts: { brief: 'الموجز', materials: 'المواد', names: 'الأسماء والمصطلحات', keywords: 'الكلمات المفتاحية', said: 'في مشاريعك الأخرى' },
  fields: { 'key-message': 'الرسالة الرئيسية', audience: 'الجمهور المستهدف', 'call-to-action': 'الدعوة لاتخاذ إجراء', angle: 'الزاوية' },
  untitled: 'بلا عنوان',
  untitledSection: 'قسم بلا عنوان',
  untitledMaterial: 'مادة بلا عنوان',
  comma: '، ',
}

const WORDS: Readonly<Record<string, { en: PrepWords; [language: string]: PrepWords }>> = {
  'brief.long-video': { en: EN, ar: AR },
}

/** A brief profile's words for its prep sheet in a language, English where it has none; null for a
 *  profile that has no sheet. */
export const prepSheetWordsFor = (profileId: string, language?: string | null): PrepWords | null => {
  const own = WORDS[profileId]
  return own ? (own[language?.split('-')[0]?.toLowerCase() ?? 'en'] ?? own.en) : null
}
