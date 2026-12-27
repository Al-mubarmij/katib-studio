/**
 * Katib core: A NUMBER IN THE WORDS AROUND IT (ADR 0258 point 13), for Find in project: another
 * number put in its place, with the noun it counts in the form that number asks for, and written in
 * words where it was written in words.
 *
 * AN ARABIC NOUN CHANGES WITH ITS NUMBER: 89 ريالًا and 109 ريالات. Which form a number asks for is
 * the plural rule every browser carries (`Intl.PluralRules`, Unicode CLDR's): 3 to 10 and each number
 * ending in one of them take the plural, 11 to 99 the singular with its تنوين, a round hundred the plain
 * singular. The forms themselves are a short list of what a price, an offer or a schedule counts. A noun
 * that is not in it stands as it was written, for the writer to change: nothing is guessed.
 *
 * ONE AND TWO ARE LEFT TO THE WRITER, since the noun says them by itself (ريالان) and no number is
 * written.
 *
 * Pure, and fetched with Find in project.
 */
import { stripArabicDiacritics } from './arabicText'

/** A noun by the three forms a number asks for, and whether it is feminine. */
interface Counted {
  /** After a round hundred: ريال. */
  one: string
  /** After 11 to 99: ريالًا. */
  many: string
  /** After 3 to 10: ريالات. */
  few: string
  fem: boolean
}

// `one` and `few`, a space between; one that ends in ة is feminine and is the same after 11 to 99.
const NOUNS = `ريال ريالات|درهم دراهم|دينار دنانير|جنيه جنيهات|دولار دولارات|قرش قروش|فلس فلوس|ليرة ليرات|هللة هللات|يوم أيام|أسبوع أسابيع|شهر أشهر|شهر شهور|عام أعوام|سنة سنوات|ساعة ساعات|دقيقة دقائق|ثانية ثوانٍ|ليلة ليالٍ|مرة مرات|كوب أكواب|فنجان فناجين|كيس أكياس|علبة علب|قطعة قطع|حبة حبات|صندوق صناديق|غرام غرامات|جرام جرامات|كيلوغرام كيلوغرامات|كيلومتر كيلومترات|متر أمتار|شخص أشخاص|ضيف ضيوف|مقعد مقاعد|عميل عملاء|مشترك مشتركين|موظف موظفين|طالب طلاب|فرع فروع|مدينة مدن|دولة دول|نسخة نسخ|صفحة صفحات|كتاب كتب|درس دروس|حلقة حلقات|منتج منتجات|طلب طلبات|خطوة خطوات|سؤال أسئلة|سبب أسباب|نوع أنواع|موسم مواسم|جزء أجزاء`
  .split('|')
  .map((pair): Counted => {
    const [one, few] = pair.split(' ') as [string, string]
    const fem = one.endsWith('ة')
    return { one, few, many: fem ? one : `${one}ًا`, fem }
  })

const bare = (word: string): string => stripArabicDiacritics(word)
/** Two spellings of one word: with its marks or without, أيام or ايام. */
const same = (a: string, b: string): boolean => plain(a) === plain(b)
const plain = (word: string): string => bare(word).replace(/[أإآ]/g, 'ا')
/** The noun a word is a form of. A تنوين left off is still the same word. */
export const nounOf = (word: string): Counted | undefined => NOUNS.find((noun) => [noun.one, noun.many, noun.few].some((form) => same(form, word)))

type Form = 'one' | 'many' | 'few'
const RULES = new Intl.PluralRules('ar')
/** The form the noun takes after this number, or null after 1 and 2 and what is no whole number. */
export function formAfter(number: number): Form | null {
  const rule = RULES.select(number)
  return rule === 'few' || rule === 'many' ? rule : rule === 'other' && Number.isInteger(number) ? 'one' : null
}

/** سعودي after its noun: سعوديًا with the تنوين, and سعودية beside a plural or a feminine one. */
const PLACE_NAMED = /^(سعودي|[إا]ماراتي|قطري|كويتي|بحريني|عُ?ماني|مصري|أردني|أمريكي|سوداني|سوري|لبناني|عراقي|مغربي|تونسي)(ة|ًا|اً|ا)?$/u
const adjectiveAs = (word: string, { fem }: Counted, form: Form): string => {
  const stem = PLACE_NAMED.exec(word)?.[1]
  return stem === undefined ? word : form === 'few' || fem ? `${stem}ة` : form === 'many' ? `${stem}ًا` : stem
}

/* ---- Numbers written in words ------------------------------------------------------------ */

const UNITS = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة']
const TENS = ['', '', 'عشر', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثمان', 'تسع']
const HUNDREDS = ['', '', '', 'ثلاث', 'أربع', 'خمس', 'ست', 'سبع', 'ثمان', 'تسع']

interface Spelling {
  /** What it counts is feminine: تسع ليرات. */
  fem: boolean
  /** ثمانون, and not ثمانين. */
  subject: boolean
  /** مائة, and not مئة. */
  alef: boolean
}

/** 3 to 9,999 as a script says it, or null for one that is not here. */
export function inArabicWords(number: number, { fem, subject, alef }: Spelling): string | null {
  if (!Number.isInteger(number) || number < 3 || number > 9999) return null
  const hundred = alef ? 'مائة' : 'مئة'
  const two = (word: string) => `${word.replace(/ة$/u, 'ت')}${subject ? 'ان' : 'ين'}`
  // A number takes the other gender from what it counts: تسعة ريالات, تسع ليرات.
  const unit = (n: number) => (n === 1 ? (fem ? 'واحدة' : 'واحد') : n === 2 ? (fem ? two('اثنة') : two('اثن')) : fem ? UNITS[n]!.replace(/ة$/u, '') : UNITS[n]!)
  const under100 = (n: number): string => {
    if (n <= 10) return n === 8 && fem ? 'ثماني' : unit(n)
    if (n === 11) return fem ? 'إحدى عشرة' : 'أحد عشر'
    if (n === 12) return `${unit(2).slice(0, -1)} ${fem ? 'عشرة' : 'عشر'}`
    if (n < 20) return `${n === 18 && fem ? 'ثماني' : unit(n - 10)} ${fem ? 'عشرة' : 'عشر'}`
    const tens = `${TENS[Math.floor(n / 10)]!}${subject ? 'ون' : 'ين'}`
    return n % 10 === 0 ? tens : `${n % 10 === 8 && fem ? 'ثمانٍ' : unit(n % 10)} و${tens}`
  }
  const thousands = Math.floor(number / 1000)
  const hundreds = Math.floor((number % 1000) / 100)
  const rest = number % 100
  return [
    thousands === 0 ? '' : thousands === 1 ? 'ألف' : thousands === 2 ? two('ألف') : `${UNITS[thousands]!} آلاف`,
    hundreds === 0 ? '' : hundreds === 1 ? hundred : hundreds === 2 ? two(hundred) : `${HUNDREDS[hundreds]!}${hundred}`,
    rest === 0 ? '' : under100(rest),
  ]
    .filter(Boolean)
    .join(' و')
}

const ONES_EN = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const TENS_EN = '  twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')

/** The same in English: "one hundred and nine", or "one hundred nine" where `and` is false. */
export function inEnglishWords(number: number, { and, hyphen }: { and: boolean; hyphen: boolean }): string | null {
  if (!Number.isInteger(number) || number < 3 || number > 9999) return null
  const under100 = (n: number) => (n < 20 ? ONES_EN[n]! : n % 10 === 0 ? TENS_EN[Math.floor(n / 10)]! : `${TENS_EN[Math.floor(n / 10)]!}${hyphen ? '-' : ' '}${ONES_EN[n % 10]!}`)
  const thousands = Math.floor(number / 1000)
  const hundreds = Math.floor((number % 1000) / 100)
  const rest = number % 100
  const large = [thousands && `${ONES_EN[thousands]!} thousand`, hundreds && `${ONES_EN[hundreds]!} hundred`].filter(Boolean).join(' ')
  return [large, rest && under100(rest)].filter(Boolean).join(and ? ' and ' : ' ')
}

/** One way a number is written in words, and another number written in that same way. */
export interface Spelled {
  words: string
  as: (number: number, noun: Counted | undefined) => string | null
}

const YES_NO = [false, true]
/** Every way this number is written in words, the longest first, so none is found inside another. */
export function spelledOut(number: number): Spelled[] {
  const arabic = YES_NO.flatMap((fem) =>
    YES_NO.flatMap((subject) =>
      YES_NO.map((alef): Spelled => ({ words: inArabicWords(number, { fem, subject, alef }) ?? '', as: (other, noun) => inArabicWords(other, { fem: noun?.fem ?? fem, subject, alef }) })),
    ),
  )
  const english = YES_NO.flatMap((and) => YES_NO.map((hyphen): Spelled => ({ words: inEnglishWords(number, { and, hyphen }) ?? '', as: (other) => inEnglishWords(other, { and: and || number < 100, hyphen: hyphen || number % 10 === 0 || number < 21 }) })))
  const seen = new Set<string>([''])
  return [...arabic, ...english].filter(({ words }) => !seen.has(words) && seen.add(words)).sort((a, b) => b.words.length - a.words.length)
}

/* ---- With the noun ------------------------------------------------------------------------ */

const ARABIC_WORD = String.raw`[\p{Script=Arabic}\p{M}ـ]+`
const AFTER = new RegExp(String.raw`^([\s\u00a0\u202f]*)(${ARABIC_WORD})(?:([\s\u00a0\u202f]+)(${ARABIC_WORD}))?`, 'u')
// What follows a number and is not counted by it.
const NOT_COUNTED = /^(?:و?(?:في|من|حتى|إلى|الى|على|عن|مع|أو|او|فقط|بعد|قبل|بدل|بدلا|لكل|للكل|كل|هو|هي|ثم|لأن|عند|منذ|شامل|شاملة|يشمل|تشمل)|(?:و?ال|لل|بال|كال).{2,}|و.{2,})$/u

/** How the words after a number read: what it counts, and what stands between them. */
export interface NounAfter {
  gap: string
  noun: string
  between: string
  adjective: string
  /** How many characters of the text they take. */
  length: number
}

/** The noun these words begin with, right after its number; null where they begin with none. */
export function nounAfter(text: string): NounAfter | null {
  const [, gap = '', noun = '', between = '', second = ''] = AFTER.exec(text) ?? []
  if (!noun || NOT_COUNTED.test(bare(noun))) return null
  const adjective = PLACE_NAMED.test(second) ? second : ''
  return { gap, noun, between: adjective && between, adjective, length: gap.length + noun.length + (adjective ? between.length + adjective.length : 0) }
}

/** Is this another form of the noun that stands there? One the list does not have is known by how it begins. */
export const isSameNoun = ({ noun }: NounAfter, word: string): boolean => {
  const known = nounOf(noun)
  return known ? nounOf(word) === known : bare(word).length > 2 && same(bare(word).slice(0, 3), bare(noun).slice(0, 3))
}

/** The noun and what is said of it as they read after `number`. One the list does not have stays as it was written. */
export function nounFor(after: NounAfter, number: number): Pick<NounAfter, 'noun' | 'adjective'> {
  const form = formAfter(number)
  const noun = nounOf(after.noun)
  if (!noun || !form) return after
  // «ريالا» without its تنوين keeps the writer's way.
  const word = form === 'many' && after.noun.endsWith('ا') ? bare(noun.many) : noun[form]
  return { noun: formOf(noun, after.noun) === form ? after.noun : word, adjective: adjectiveAs(after.adjective, noun, form) }
}

const formOf = (noun: Counted, word: string): Form | undefined => (['one', 'many', 'few'] as const).find((form) => same(noun[form], word))

/** The digits of `text` in the family `like` is written in: ٨٩ is replaced by ١٠٩. */
export function inTheDigitsOf(like: string, text: string): string {
  const zero = /[\u0660-\u0669]/.test(like) ? 0x660 : /[\u06f0-\u06f9]/.test(like) ? 0x6f0 : 0x30
  if (/[0-9]/.test(like) || !/[\u0660-\u0669\u06f0-\u06f9]/.test(like)) return text
  return text.replace(/[0-9]/g, (digit) => String.fromCharCode(zero + Number(digit)))
}

/** The whole number `text` begins with, and what comes after it; null where it begins with none. */
export function numberIn(text: string): { number: number; rest: string } | null {
  const plain = text
    .trim()
    .replace(/[\u0660-\u0669]/g, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[\u06f0-\u06f9]/g, (digit) => String(digit.charCodeAt(0) - 0x6f0))
  const found = /^(\d{1,3}(?:[,٬]\d{3})+|\d{1,9})(?![\d.,٫٬])\s*(.*)$/su.exec(plain)
  return found ? { number: Number(found[1]!.replace(/[,٬]/g, '')), rest: found[2]! } : null
}
