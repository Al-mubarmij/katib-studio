/**
 * WHOSE ENGLISH A DATE IS WRITTEN IN (ADR 0243 §4). The studio's interface is English, and so is a
 * file that goes out in English, whatever the browser's language: with none named, an Arabic
 * browser writes «٢٥ ديسمبر» into an English sentence, and a Saudi one its Hijri year. A reader
 * whose browser is in English keeps their own country's order and clock; everybody else gets the
 * American one the studio's counts are in.
 */
export function englishLocale(): string {
  const own = new Intl.DateTimeFormat().resolvedOptions().locale
  return /^en\b/i.test(own) ? own : 'en-US'
}
