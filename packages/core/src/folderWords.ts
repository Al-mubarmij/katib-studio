/**
 * THE STUDIO'S OWN WORDS IN THE FOLDER (ADR 0259 point 9): the heads of its tables and what its start page
 * says, in the two languages a folder is made in. Everything else in it is the writer's. Fetched with Hand off
 * (ADR 0129).
 */
import { deliveryDate, inCalendar, localizeDigits, type PublishLanguage } from './publishChrome'

export const OUT_WORDS = {
  en: {
    for: (who: string) => `for ${who}`,
    since: (when: string) => `What changed since ${when}`,
    nothing: 'Nothing changed.',
    new: 'New',
    gone: 'Gone',
    moved: 'Moved',
    same: 'Same as before',
    inFolder: 'In this folder',
    left: 'Not in this folder',
    unkept: 'The words from then are no longer kept',
    letGo: 'The words from then were deleted for good',
    was: (what: string) => `was ${what}`,
    picture: 'Another picture',
    approved: (who: string, when: string) => `Approved by ${who}, ${when}`,
    page: 'Page',
    pages: 'Pages',
    section: 'Section',
    key: 'Key',
    room: 'Room',
    over: 'Over',
    comma: ', ',
    notes: 'Notes',
    checks: 'SHA-256 of each file',
    status: 'Status',
    /** A page that has gone to its readers, by its stage (`goneOut.ts`). */
    out: { sent: { word: 'Sent', since: 'Changed since it was sent' }, published: { word: 'Published', since: 'Changed since it was published' } },
    facts: { '@out': 'Status', '@day': 'Day', '@hour': 'Hour', '@goesTo': 'Goes to', '@leadsTo': 'Leads to', '@picture': 'Picture' },
    email: { name: 'Email', day: 'Day', hour: 'Hour', to: 'Goes to', from: 'From', language: 'Language', subject: 'Subject', second: 'Second line', body: 'Body', missing: 'If a field is empty' },
    message: { name: 'Message', body: 'Words' },
  },
  ar: {
    for: (who: string) => `إلى ${who}`,
    since: (when: string) => `ما تغيّر منذ ${when}`,
    nothing: 'لم يتغيّر شيء.',
    new: 'جديد',
    gone: 'حُذف',
    moved: 'تغيّر مكانه',
    same: 'كما كان',
    inFolder: 'في هذا المجلد',
    left: 'ليس في هذا المجلد',
    unkept: 'لم نعد نحفظ كلمات ذلك اليوم',
    letGo: 'حُذفت كلمات ذلك اليوم نهائيًا',
    was: (what: string) => `كان ${what}`,
    picture: 'صورة أخرى',
    approved: (who: string, when: string) => `بموافقة ${who}، ${when}`,
    page: 'الصفحة',
    pages: 'الصفحات',
    section: 'القسم',
    key: 'المفتاح',
    room: 'المساحة',
    over: 'الزيادة',
    comma: '، ',
    notes: 'ملاحظات',
    checks: 'بصمة SHA-256 لكل ملف',
    status: 'الحالة',
    out: { sent: { word: 'أُرسلت', since: 'تغيّرت بعد إرسالها' }, published: { word: 'نُشر', since: 'تغيّر بعد نشره' } },
    facts: { '@out': 'الحالة', '@day': 'اليوم', '@hour': 'الساعة', '@goesTo': 'يصل إلى', '@leadsTo': 'الرابط', '@picture': 'الصورة' },
    email: { name: 'الرسالة', day: 'اليوم', hour: 'الساعة', to: 'تصل إلى', from: 'من', language: 'اللغة', subject: 'سطر الموضوع', second: 'السطر الثاني', body: 'النص', missing: 'إذا كان الحقل فارغًا' },
    message: { name: 'الرسالة', body: 'النص' },
  },
}
export type OutWords = (typeof OUT_WORDS)['en']
/** What is said of a page that has gone out, by its stage. */
export const goneOutWords = (stage: string, { out }: OutWords) => (stage === 'sent' ? out.sent : out.published)
export const outWordsFor = ({ code }: Pick<PublishLanguage, 'code'>): OutWords => (code.startsWith('ar') ? OUT_WORDS.ar : OUT_WORDS.en)

/** A language by its name in another: "Arabic", «العربية». */
export function languageNameIn(code: string, inside: string): string {
  try {
    return new Intl.DisplayNames([inside], { type: 'language' }).of(code) ?? code
  } catch {
    return code
  }
}

const isArabic = ({ code }: PublishLanguage) => code.startsWith('ar')
/** "Friday 12 March, 21:40", «الجمعة ١٢ مارس، ٢١:٤٠». */
export function momentIn(iso: string, language: PublishLanguage): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  const time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
  return `${dayIn(iso, language)}${isArabic(language) ? '،' : ','} ${localizeDigits(time, language)}`
}
/** "Friday 12 March", in the calendar the dates of the folder are in. */
export function dayIn(iso: string, language: PublishLanguage): string {
  const date = new Date(iso.length === 10 ? `${iso}T12:00:00` : iso)
  if (Number.isNaN(date.getTime())) return iso
  if (language.calendar) return deliveryDate(date.toISOString(), language)
  const said = date.toLocaleDateString(isArabic(language) ? 'ar' : 'en-GB', { calendar: 'gregory', numberingSystem: 'latn', weekday: 'long', day: 'numeric', month: 'long' })
  // One browser puts a comma after the weekday and another does not.
  return inCalendar(localizeDigits(said.replace(/[,،]/g, ''), language), date, language)
}
