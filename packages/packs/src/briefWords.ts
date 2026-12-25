/**
 * What a brief's fields and their set answers are called in Arabic, by id (ADR 0243 §2): for the
 * brief a folder carries and for the prep sheet. The English is the profile's own
 * (`briefProfiles.ts`), and `app/briefWords.test.ts` holds the two together.
 *
 * The trade's own word where the profile has it as an alias, a literal one where it has none. A
 * first pass that waits for a native reader (`open-questions/A-waiting-on-the-owner.md` A12).
 */
import type { BriefProfile } from './briefProfiles'

const FIELDS_AR: Readonly<Record<string, string>> = {
  'key-message': 'الرسالة الرئيسية',
  audience: 'الجمهور المستهدف',
  'call-to-action': 'الدعوة لاتخاذ إجراء',
  angle: 'الزاوية',
  objective: 'الهدف',
  'tone-of-voice': 'نبرة الصوت',
  mandatories: 'ما يجب قوله',
  'must-not-say': 'ما لا يجوز قوله',
  'reader-awareness': 'ما يعرفه القارئ من قبل',
  'market-sophistication': 'كم سمع السوق هذا الوعد',
  'last-result': 'نتيجة العمل السابق',
  'read-back': 'الموجز كما فهمته',
  show: 'التعريف بالبرنامج',
  'listener-leaves-with': 'ما يخرج به المستمع',
  'never-does': 'ما لا نفعله أبدًا',
  people: 'فريق البرنامج',
  schedule: 'موعد الحلقات ومدتها',
}

const ANSWERS_AR: Readonly<Record<string, string>> = {
  acquire: 'كسب عملاء جدد',
  upsell: 'زيادة ما يشتريه العملاء الحاليون',
  'purchase-frequency': 'زيادة تكرار الشراء',
  unaware: 'لا يعرف شيئًا',
  'problem-aware': 'يعرف أن لديه مشكلة',
  'solution-aware': 'يعرف أن لمشكلته حلولًا',
  'product-aware': 'يعرف منتجك ولم يقتنع بعد',
  'most-aware': 'يعرف كل شيء ويريد المنتج',
  'plain-claim': 'لم يقله أحد هنا من قبل',
  'bigger-claim': 'صار غيرك يقوله',
  'new-mechanism': 'لم يعد أحد يتأثر به',
  'bigger-mechanism': 'لم يعد شرح طريقة العمل يؤثر أيضًا',
  identification: 'لا شيء يقال عن المنتج يقنع أحدًا',
}

const isArabic = (language?: string | null): boolean => language?.split('-')[0]?.toLowerCase() === 'ar'

/** A profile's field names in Arabic, by id. */
export const arabicFieldNames = (profile: BriefProfile): Readonly<Record<string, string>> =>
  Object.fromEntries(profile.fields.map(({ id, label }) => [id, FIELDS_AR[id] ?? label]))

/** A brief's fields as the hand-off reads them: `label` is the screen's, `written` and `answers`
 *  the words of the file, in its own language. */
export const briefFieldsIn = (profile: BriefProfile | null | undefined, language?: string | null) =>
  (profile?.fields ?? []).map(({ id, label, choices = [] }) => ({
    id,
    label,
    written: (isArabic(language) && FIELDS_AR[id]) || label,
    answers: Object.fromEntries(choices.map((choice) => [choice.id, (isArabic(language) && ANSWERS_AR[choice.id]) || choice.label])),
  }))
