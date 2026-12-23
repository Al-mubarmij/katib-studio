/**
 * Katib core: the forms a document writes one name in, and the change from one form to another
 * (ADR 0257 VD-4). It is consistency and never correctness: a name written in two forms is said
 * to be, with how often each is written, and the writer says which stays.
 *
 * A FORM IS THE LETTERS. Two places are the same name when they are equal under the search's own
 * fold (`searchNormalization.ts`: alef forms, letter case) or are spellings the writer listed for
 * it; they are the same FORM when their letters are equal. Nothing looks alike by a measure, so
 * ى/ي and ة/ه are different words here, as they are to the search.
 *
 * WHAT IS NOT A SECOND FORM, because the letters are the same:
 *  · diacritics: a name is given them once, for the reader who has to say it;
 *  · tatweel, bidi controls and the style of a digit, which the Arabic and Bidi checks report;
 *  · a capital its place asks for: a sentence's first letter, a title's, a line all in capitals.
 *
 * WHOLE WORDS ONLY. Arabic attaches و ف ب ك ل and ال to a name, and they are not part of it: they
 * stay when it is changed. A word that only looks like a name with a letter attached («كريم» for
 * ك and «ريم») is refused when the word list knows it, and so with no list no single letter is
 * read as attached. لل is ل with an article that has lost its alef.
 *
 * Loaded when the checks run and with a name's page, never at the start (ADR 0129). Pure.
 */
import { applyTextEdits, type TextEdit } from './arabicOperations'
import { isKnownArabicWord, type ArabicStemLexicon } from './arabicSpelling'
import { arabicTokenKey } from './arabicText'
import type { CheckFinding } from './checks'
import { updateSection, type StudioDocument } from './document'
import type { Match, MatchField } from './findReplace'
import type { LexiconEntry } from './lexicon'
import { foldDigitsToWestern } from './numerals'
import type { TermRenameInput, TermRenameResult } from './renameTerm'
import { ARABIC_SCRIPT, normalizeSearchText, rawSpanForNormalizedRange } from './searchNormalization'
import { termPlaceIn, type TermPlace } from './termPlaces'
import { marksOf, type TextMark } from './textMarks'

/** One place a form is written: the name alone, without what is attached to it. */
export interface FormPlace extends TermPlace {
  /** The characters there, so a change to words that have moved is refused. */
  was: string
  /** The capitals its place gave it, which a change of the name keeps. */
  capitals?: 'first' | 'all'
}

export interface WrittenForm {
  text: string
  /** In reading order. */
  places: FormPlace[]
}

/** What is known of the words around a name: the Arabic word list (ADR 0173), and every other name
 *  of the project, letters only. A name with a letter attached that is one of either is that word. */
export interface KnownWords {
  stems?: ArabicStemLexicon
  otherNames?: ReadonlySet<string>
}

const BIDI_CONTROLS = /\p{Bidi_Control}/gu
const WORD_CHARACTER = /[\p{L}\p{M}\p{N}\u0640]/u
/** What Arabic writes joined to the front of a name. The س of a verb is never one of them. */
const ATTACHED = /^[وف]?(?:لل|[بكل]?(?:ال)?)$/u

/** The letters of these words: no diacritics, no tatweel, no bidi controls. */
const lettersOf = (raw: string): string => arabicTokenKey(raw).replace(BIDI_CONTROLS, '')

/** Two texts with one key are one form. */
const formKey = (raw: string): string => foldDigitsToWestern(lettersOf(raw))

/** The word characters running up to `at`. */
function runBefore(text: string, at: number): string {
  let start = at
  while (start > 0 && WORD_CHARACTER.test(text.charAt(start - 1))) start -= 1
  return text.slice(start, at)
}

function runAfter(text: string, at: number): string {
  let end = at
  while (end < text.length && WORD_CHARACTER.test(text.charAt(end))) end += 1
  return text.slice(at, end)
}

const hasCase = (text: string): boolean => text.toLowerCase() !== text.toUpperCase()

/** Is `written` this spelling with capitals added and nothing else changed? */
function addsCapitals(written: string, spelling: string): boolean {
  if (written === spelling || written.length !== spelling.length) return false
  for (let i = 0; i < written.length; i += 1) {
    const has = written.charAt(i)
    const wants = spelling.charAt(i)
    if (has !== wants && has !== wants.toUpperCase()) return false
  }
  return true
}

const SENTENCE_START = /(?:^|[\n.!?…:;])[\s"'“”‘’«»()[\]–—-]*$/u

/** Which capitals this place asks for, whoever is named there. */
function capitalsAskedFor(text: string, field: MatchField, start: number, end: number): FormPlace['capitals'] {
  const written = text.slice(start, end)
  if (!hasCase(written)) return undefined
  const all = written === written.toUpperCase() && written.length > 1
  if (field === 'title') return all ? 'all' : 'first'
  const line = `${text.slice(0, start).split('\n').at(-1)}${written}${text.slice(end).split('\n')[0]}`
  if (all && line === line.toUpperCase() && hasCase(line.replace(written, ''))) return 'all'
  return SENTENCE_START.test(text.slice(Math.max(0, start - 12), start)) ? 'first' : undefined
}

/** A place before its paragraph is read for it: the letters there, and what they were. */
interface Found extends Match, Pick<FormPlace, 'was' | 'capitals'> {
  form: string
}

/**
 * The places put into their forms. A place whose capitals its position asks for is the form it
 * would have been without them, where the writing or the list has that form.
 */
function intoForms(document: StudioDocument, found: readonly Found[], listed: readonly string[]): WrittenForm[] {
  const forms = new Map<string, WrittenForm>()
  const formOf = (text: string): WrittenForm => {
    const key = formKey(text)
    let form = forms.get(key)
    if (!form) forms.set(key, (form = { text, places: [] }))
    return form
  }
  for (const spelling of listed) formOf(spelling)
  // What is written where nothing asks for a capital says which form is meant; then the list does.
  const plain = [found.filter((place) => !place.capitals).map((place) => place.form), listed.map(lettersOf)]
  for (const { form, capitals, was, ...place } of found) {
    const meant = (forms: readonly string[]) =>
      forms.includes(form)
        ? form
        : forms.find((other) => addsCapitals(form, other) && (capitals === 'all' || form.slice(1) === other.slice(1) || place.field === 'title'))
    const under = capitals && plain.map(meant).find((other) => other !== undefined)
    const section = document.sections.find(({ id }) => id === place.sectionId)
    if (section) formOf(under ?? form).places.push({ ...termPlaceIn(document, document.title, section, place), was, ...(capitals ? { capitals } : {}) })
  }
  return [...forms.values()]
}

/** What stands in one section, each of its two fields normalised once for every name asked of it. */
interface ReadField {
  sectionId: string
  field: MatchField
  text: string
  folded: ReturnType<typeof normalizeSearchText>
}

export interface ReadDocument {
  document: StudioDocument
  fields: readonly ReadField[]
}

/** A document's titles and bodies, in reading order, ready to be asked for names. */
export const readForNames = (document: StudioDocument): ReadDocument => ({
  document,
  fields: document.sections.flatMap((section) =>
    (['title', 'body'] as const).map((field) => ({ sectionId: section.id, field, text: section[field], folded: normalizeSearchText(section[field]) })),
  ),
})

/** Every place one of these spellings stands as a whole word, in reading order. */
function placesOf({ fields }: ReadDocument, spellings: readonly string[], known: KnownWords): Found[] {
  const needles = [...new Set(spellings.map((spelling) => normalizeSearchText(spelling).text))].filter(Boolean)
  return fields.flatMap(({ sectionId, field, text, folded }) => {
    const here: Found[] = []
    const add = (at: number, length: number, article: string) => {
      const span = rawSpanForNormalizedRange(folded, at, at + length)
      if (!span || !isWholeName(text, span.start, span.end, article !== '', known)) return
      const was = text.slice(span.start, span.end)
      const capitals = capitalsAskedFor(text, field, span.start, span.end)
      here.push({ sectionId, field, ...span, was, form: article + lettersOf(was), ...(capitals ? { capitals } : {}) })
    }
    for (const needle of needles) {
      for (let at = folded.text.indexOf(needle); at >= 0; at = folded.text.indexOf(needle, at + 1)) add(at, needle.length, '')
      // «للأنصار»: the ل before the article, whose alef is not written.
      if (!/^ال[^ل]./u.test(needle)) continue
      const joined = `ل${needle.slice(1)}`
      for (let at = folded.text.indexOf(joined); at >= 0; at = folded.text.indexOf(joined, at + 1)) add(at + 1, joined.length - 1, 'ا')
    }
    // Where two spellings meet at one spot the longer is the name written there.
    const kept: Found[] = []
    for (const place of here.sort((a, b) => b.end - b.start - (a.end - a.start))) {
      if (!kept.some((other) => other.start < place.end && place.start < other.end)) kept.push(place)
    }
    return kept.sort((a, b) => a.start - b.start)
  })
}

/**
 * The forms these spellings of one name are written in. The first spelling is first, written or
 * not; the other listed ones follow only when they are written, then the rest as they are met.
 */
export function formsOfName(read: ReadDocument, spellings: readonly string[], known: KnownWords = {}): WrittenForm[] {
  const listed = spellings.map((spelling) => spelling.trim()).filter((spelling) => spelling !== '')
  if (listed.length === 0) return []
  return intoForms(read.document, placesOf(read, listed, known), listed).filter((form, index) => index === 0 || form.places.length > 0)
}

/** Does the name stand here as a whole word, with nothing joined to it but what Arabic joins? */
function isWholeName(text: string, start: number, end: number, afterLam: boolean, { stems, otherNames }: KnownWords): boolean {
  if (runAfter(text, end) !== '') return false
  const before = lettersOf(runBefore(text, start))
  if (before === '') return !afterLam
  if (afterLam ? !/^[وف]?ل$/u.test(before) : !ATTACHED.test(before)) return false
  // The whole word as it is written, and whether it is one of its own.
  const word = before + lettersOf(runAfter(text, start))
  if (otherNames?.has(word)) return false
  return stems ? !stems.has(word) : afterLam || before.endsWith('ال')
}

/** The project's other names, letters only, as `KnownWords` asks for them. */
export const namesBeside = (entries: readonly LexiconEntry[], id: string): ReadonlySet<string> =>
  new Set(entries.flatMap((entry) => (entry.id === id ? [] : [entry.word, ...(entry.aliases ?? [])].map((spelling) => lettersOf(spelling.trim())))))

/**
 * A name's spellings, those of one script together, its own word's first. «نجيب محفوظ» and "Naguib
 * Mahfouz" are one name in two languages and not in two forms: an Arabic text gives the second
 * once in brackets, and no writer changes one into the other.
 */
export function spellingsByScript({ word, aliases = [] }: Pick<LexiconEntry, 'word' | 'aliases'>): string[][] {
  const spellings = [word, ...aliases].map((spelling) => spelling.trim()).filter(Boolean)
  const arabic = (spelling: string) => ARABIC_SCRIPT.test(spelling)
  const first = spellings[0] !== undefined && arabic(spellings[0])
  return [spellings.filter((spelling) => arabic(spelling) === first), spellings.filter((spelling) => arabic(spelling) !== first)]
}

const COUNTED = ['two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine']

/**
 * The project's names this document writes in more than one form, a finding each, in the list's
 * order (`Format.checkIds` declares `consistency`). Setting one aside is a judgement on exactly
 * these forms together (`ignoredAs`): a new form brings the finding back.
 */
export function findNamesInTwoForms(doc: StudioDocument, entries: readonly LexiconEntry[], stems?: ArabicStemLexicon): CheckFinding[] {
  const read = readForNames(doc)
  return entries.flatMap((entry) => {
    const known = { stems, otherNames: namesBeside(entries, entry.id) }
    const forms = spellingsByScript(entry)
      .map((spellings) => formsOfName(read, spellings, known))
      .find((found) => found.filter((form) => form.places.length > 0).length > 1)
    if (!forms) return []
    const written = forms.filter((form) => form.places.length > 0)
    const { sectionId = '', sectionTitle = '' } = written[0]?.places[0] ?? {}
    return [
      {
        check: 'consistency',
        label: 'Names and terms',
        message: inForms(forms),
        sectionId,
        sectionTitle,
        snippet: '',
        name: { entryId: entry.id, forms },
        ignoredAs: written.map((form) => form.text).sort().join(' · '),
      },
    ]
  })
}

/** What is said of a name or a word in these forms, in PerfectIt's words. */
export function inForms(forms: ReadonlyArray<{ text: string; places: unknown }>): string {
  const written = forms.filter(({ places }) => (Array.isArray(places) ? places.length : places) !== 0).length
  return `“${forms[0]?.text}” appears in ${COUNTED[written - 2] ?? written} different forms.`
}

/** One form a name has across the job. */
export interface JobForm {
  text: string
  places: number
  documents: number
}

/** The forms one name is written in across these documents, the first spelling's own first. */
export function formsInDocuments(inputs: readonly TermRenameInput[], spellings: readonly string[], known: KnownWords): JobForm[] {
  const forms = new Map<string, JobForm>()
  for (const { document } of inputs) {
    for (const { text, places } of formsOfName(readForNames(document), spellings, known)) {
      const key = formKey(text)
      const form = forms.get(key) ?? { text, places: 0, documents: 0 }
      forms.set(key, { ...form, places: form.places + places.length, documents: form.documents + (places.length > 0 ? 1 : 0) })
    }
  }
  return [...forms.values()]
}

/** One form changed to `kept` in every one of these documents, for the job-wide rename to save. */
export function changeFormInDocuments(inputs: readonly TermRenameInput[], spellings: readonly string[], from: string, kept: string, known: KnownWords): TermRenameResult[] {
  return inputs.flatMap(({ document, title }) => {
    const places = formsOfName(readForNames(document), spellings, known).find((form) => formKey(form.text) === formKey(from))?.places ?? []
    return places.length === 0 ? [] : [{ id: document.id, title, count: places.length, document: writeAsForm(document, places, kept) }]
  })
}

/**
 * The document with each of these places written as `kept`. What is attached to a name stays, and
 * with it the join of ل and the article; the capitals its place asked for stay too. One small edit
 * at a time through `updateSection`, so formatting, comments and links hold (`arabicOperations.ts`
 * does the same). When any place no longer holds its words, nothing is changed.
 */
export function writeAsForm(doc: StudioDocument, places: readonly FormPlace[], kept: string): StudioDocument {
  let next = doc
  for (const section of doc.sections) {
    for (const field of ['title', 'body'] as const) {
      const edits = places
        .filter((place) => place.sectionId === section.id && place.field === field)
        .sort((a, b) => a.start - b.start)
        .map((place): TextEdit => ({ start: place.start, end: place.end, replacement: keptAt(section[field], place, kept) }))
      if (edits.length === 0) continue
      if (field === 'title') next = updateSection(next, section.id, { title: applyTextEdits(section.title, edits) })
      else {
        let { body } = section
        let marks = marksOf(section)
        for (const edit of edits.reverse()) {
          marks = marksAfter(marks, edit)
          for (const step of keepingItsRecords(body, edit)) {
            body = applyTextEdits(body, [step])
            next = updateSection(next, section.id, { body, marks })
          }
        }
      }
    }
  }
  const holds = ({ sectionId, field, start, end, was }: FormPlace) => doc.sections.find((section) => section.id === sectionId)?.[field].slice(start, end) === was
  return places.every(holds) ? next : doc
}

/**
 * One replacement as the edits that leave a comment or a link on the name attached. A record lets
 * go when every letter it holds is replaced at once (`growOrRemapDurableTextRangeInterior`), which
 * is right for other words and wrong for the same name spelled otherwise: so the new spelling goes
 * in after the first letter, and then the old one goes.
 */
function keepingItsRecords(body: string, edit: TextEdit): TextEdit[] {
  const { start, end, replacement } = edit
  const inside = start + (/^.\p{M}*/su.exec(body.slice(start, end))?.[0].length ?? 0)
  const shares = body.charAt(start) === replacement.charAt(0) || body.charAt(end - 1) === replacement.at(-1)
  if (shares || inside >= end || replacement === '') return [edit]
  const after = start + replacement.length
  return [
    { start: inside, end: inside, replacement },
    { start, end: inside, replacement: '' },
    { start: after, end: after + end - inside, replacement: '' },
  ]
}

/** A name in bold is in bold after its change: formatting on its first letter holds all of it. */
function marksAfter(marks: readonly TextMark[], { start, end, replacement }: TextEdit): TextMark[] {
  const grown = start + replacement.length - end
  return marks.map((mark) => {
    if (mark.end <= start) return mark
    if (mark.start >= end) return { ...mark, start: mark.start + grown, end: mark.end + grown }
    return { ...mark, start: mark.start <= start ? mark.start : end + grown, end: Math.max(mark.end, end) + grown }
  })
}

/** `kept` as it is written at this place. */
function keptAt(text: string, { start, capitals }: FormPlace, kept: string): string {
  const before = lettersOf(runBefore(text, start))
  if (kept.startsWith('ال') && ARABIC_SCRIPT.test(before)) return kept.slice(/(?:ال|لل)$/u.test(before) ? 2 : before.endsWith('ل') ? 1 : 0)
  return withCapitals(kept, capitals)
}

function withCapitals(kept: string, capitals: FormPlace['capitals']): string {
  if (capitals === 'all') return kept.toUpperCase()
  return capitals && kept === kept.toLowerCase() ? kept.charAt(0).toUpperCase() + kept.slice(1) : kept
}

/** The places a change to `kept` would change, in reading order: a sentence that opens with the name
 *  has its capital whichever form is kept. */
export const placesToChange = (doc: StudioDocument, forms: readonly WrittenForm[], kept: string): FormPlace[] =>
  forms
    .flatMap((form) => (form.text === kept ? [] : form.places.filter(({ capitals, was }) => !capitals || withCapitals(kept, capitals) !== was)))
    .sort(inReadingOrder(doc))

/** A word on no list that the document writes in more than one form. */
export interface WordForms {
  key: string
  forms: WrittenForm[]
}

const WORDS = /[\p{L}\p{M}\u0640]+(?:['’]\p{L}+)?/gu
/** Two or more words in a row that open with a capital: what a name looks like in English. */
const CAPITALISED_PHRASE = /(?<![\p{L}\p{N}])\p{Lu}[\p{L}\p{M}'’-]*(?: \p{Lu}[\p{L}\p{M}'’-]*)+/gu
const ALEFS = /[آأإٱ]/gu
const fold = (raw: string): string => lettersOf(raw).replace(ALEFS, 'ا').toLowerCase()

/**
 * Every word and name the document writes in more than one form, the list's own left out: what
 * the writer asks for with Spelling variations.
 *
 * ARABIC WORD BY WORD, the letter it has joined to it aside where the word also stands without it.
 * The fold also joins words that are not one («أعلام» and «إعلام»): where the word list knows two
 * of the forms, they are two words and nothing is said.
 *
 * CAPITALS PHRASE BY PHRASE, as PerfectIt compares them. One word at a time they say nothing: over
 * three public English articles it was 376 words, "The" and "the" first (ADR 0257).
 */
export function wordsInTwoForms(doc: StudioDocument, entries: readonly LexiconEntry[], stems?: ArabicStemLexicon): WordForms[] {
  const own = entries.flatMap((entry) => [entry.word, ...(entry.aliases ?? [])].map(fold)).filter(Boolean)
  const isOwn = (key: string) => own.some((name) => key.endsWith(name) && ATTACHED.test(key.slice(0, key.length - name.length)))
  const words = new Map<string, Found[]>()
  const phrases = new Set<string>()
  for (const section of doc.sections) {
    for (const field of ['title', 'body'] as const) {
      const text = section[field]
      for (const { 0: was, index } of text.matchAll(WORDS)) {
        if (!ARABIC_SCRIPT.test(was)) continue
        const key = fold(was)
        const place: Found = { sectionId: section.id, field, start: index, end: index + was.length, was, form: lettersOf(was) }
        const met = words.get(key)
        if (met) met.push(place)
        else words.set(key, [place])
      }
      if (field === 'body') for (const [phrase] of text.matchAll(CAPITALISED_PHRASE)) phrases.add(phrase.toLowerCase().replace(/^the /, ''))
    }
  }
  for (const [key, found] of words) {
    const lead = /^(?:[وف][بكل]?|[بكل])(?=.{3})/u.exec(key)?.[0] ?? ''
    // Longest first: «وبالخرطوم» is «الخرطوم» with two letters, not «بالخرطوم» with one.
    const length = [lead.length, lead.length - 1].find((n) => n > 0 && words.has(key.slice(n)) && !found.some((place) => stems?.has(place.form)))
    if (!length) continue
    words.get(key.slice(length))?.push(...found.map((place) => withoutLead(place, length)))
    words.delete(key)
  }
  const arabic = [...words].flatMap(([key, found]) => {
    if (new Set(found.map((place) => place.form)).size < 2) return []
    const forms = intoForms(doc, found.sort(inReadingOrder(doc)), [])
    const twoWords = stems !== undefined && forms.filter((form) => isKnownArabicWord(form.text, stems)).length > 1
    return forms.length < 2 || twoWords || isOwn(key) ? [] : [{ key, forms }]
  })
  const read = readForNames(phrases.size > 0 ? doc : { ...doc, sections: [] })
  const latin = [...phrases].flatMap((key) => {
    if (isOwn(key) || !key.includes(' ')) return []
    const forms = intoForms(doc, placesOf(read, [key], {}), [])
    return forms.length < 2 ? [] : [{ key, forms }]
  })
  return [...arabic, ...latin]
}

function inReadingOrder(doc: StudioDocument): (a: Match, b: Match) => number {
  const order = new Map(doc.sections.map((section, index) => [section.id, index]))
  return (a, b) => (order.get(a.sectionId) ?? 0) - (order.get(b.sectionId) ?? 0) || (a.field === b.field ? a.start - b.start : a.field === 'title' ? -1 : 1)
}

/** The place without the first `letters` of it, and the marks on them. */
function withoutLead(place: Found, letters: number): Found {
  const lead = new RegExp(`^(?:\\p{L}[\\p{M}\\u0640]*){${letters}}`, 'u').exec(place.was)?.[0].length ?? 0
  return { ...place, start: place.start + lead, was: place.was.slice(lead), form: place.form.slice(letters) }
}
