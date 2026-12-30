/**
 * A LIST AND A COUNT IN THE LANGUAGE THEY ARE READ IN (ADR 0243): the comma between names, and the form
 * a noun takes after its number. Arabic has six (Unicode CLDR, Language Plural Rules, `ar`): one, two,
 * three to ten, eleven to ninety-nine, a hundred; `Intl.PluralRules` says which.
 */
import { toNumerals } from './numerals'

const isArabic = (code: string) => code.startsWith('ar')

export { listComma, listSemicolon } from './listComma'

/** What is said for each kind of number, `{count}` where the number stands: «مستندان» has none. */
export type CountedForms = Readonly<Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }>

/** A count with its noun: "3 documents", «٣ مستندات», «مستندان». `shown` is the number as it is written,
 *  where that is not its digits alone. */
export function counted(count: number, code: string, forms: CountedForms, shown = String(count)): string {
  const form = forms[new Intl.PluralRules(isArabic(code) ? 'ar' : code).select(count)] ?? forms.other
  return form.replace('{count}', isArabic(code) ? toNumerals(shown.replace(',', '٬').replace('.', '٫'), 'arab') : shown)
}

/** A language by its name in another: "Arabic", «العربية». */
export function languageNameIn(code: string, inside: string): string {
  try {
    return new Intl.DisplayNames([inside], { type: 'language' }).of(code) ?? code
  } catch {
    return code
  }
}

/** A translation's language as a file says it. The name kept beside the code is English (LANG-011). */
export const nameOfLanguage = ({ name, code }: { name: string; code?: string }, inside: string): string =>
  code && isArabic(inside) ? languageNameIn(code, 'ar') : name
