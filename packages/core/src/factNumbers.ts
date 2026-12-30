/**
 * Katib core: A NUMBER NO FACT HOLDS (ADR 0259 point 5). The project decided a price, 109 riyals, and a page
 * says 119: no fact says that, so no list of places shows it. It is named among the page's findings, with the
 * fact's own words to put there.
 *
 * ONLY WHERE A NUMBER OF THAT KIND IS DECIDED: a fact, not overruled, that is said now as an amount of the same
 * currency. Of anything but money only the same thing in the same words is one: "20 days to change your mind"
 * where the fact says 30, and never "delivered in 2 days", since days are a good many things.
 *
 * WHAT A FACT HOLDS is every number it says or said, in a wording or a condition: an old price is a place of its
 * fact (`factPlaces.ts`) and never named here.
 *
 * ANOTHER THING WITH ITS OWN PRICE is no mistake. The writer says so once and it is never named again on any
 * page: the number is kept on the fact it was compared with (`other:<number>`), a property to each, so two
 * people who keep two numbers both do.
 *
 * Pure. Fetched with the checks, and only where the project has facts (ADR 0129).
 */
import type { CheckFinding } from './checks'
import { nameInQuotes } from './deliveredWords'
import type { StudioDocument } from './document'
import { exactQuotesIn, isQuoted } from './editsInPlace'
import { fold, isMoney, numbersIn, putHere, quantityOf, type Counted, type FactPlace, type Unit } from './factPlaces'
import { languageOfWords } from './passageLanguage'
import { nameOfFact, numbersBeside, wordingOf, wordingsOf, FACT_LANGUAGES, type Fact } from './projectFacts'

/** A kind of number the project has decided: an amount in one currency, or a thing counted with the same words after it. */
interface Decided {
  fact: Fact
  value: number
  unit: Unit
  tail: string
}
const decidedIn = (facts: readonly Fact[]): Decided[] =>
  facts.flatMap((fact) => {
    if (fact.state === 'overruled') return []
    const said = FACT_LANGUAGES.flatMap((language) => quantityOf(wordingOf(fact, language)) ?? [])
    // «109» beside "109 riyals" is of riyals too.
    const unit = said.find((one) => one.unit !== null)?.unit ?? null
    return unit === null ? [] : said.map(({ value, tail }) => ({ fact, value, unit, tail: fold(tail) }))
  })

/** Every number the facts say or said, by what it counts. */
function heldIn(facts: readonly Fact[]): ReadonlySet<string> {
  const held = new Set<string>()
  for (const fact of facts) {
    const said = [...wordingsOf(fact).map(({ words }) => words), ...(fact.condition ?? '').split('\n')].flatMap(numbersIn)
    const unit = said.find((one) => one.unit !== null)?.unit ?? null
    for (const one of said) held.add(`${one.value} ${one.unit ?? unit}`)
    for (const { words } of numbersBeside(fact)) for (const one of numbersIn(words)) held.add(`${one.value} ${one.unit ?? unit}`)
  }
  return held
}

/** How many digits of one are others in the other: 119 is a slip for 109 sooner than for 89. */
const apart = (a: number, b: number): number => {
  const [one, other] = [String(a), String(b)]
  return Math.abs(one.length - other.length) * 2 + [...one].filter((digit, at) => digit !== other[at]).length
}

/** The numbers of a page that no fact holds, each where it stands. */
export function numbersNoFactHolds(doc: StudioDocument, facts: readonly Fact[]): CheckFinding[] {
  const decided = decidedIn(facts)
  if (decided.length === 0) return []
  const held = heldIn(facts)
  return doc.sections.flatMap((section): CheckFinding[] => {
    const quotes = exactQuotesIn(doc, section.id)
    let from = 0
    return section.body.split('\n').flatMap((line): CheckFinding[] => {
      const start = from
      from += line.length + 1
      return numbersIn(line).flatMap((one): CheckFinding[] => {
        if (one.unit === null || held.has(`${one.value} ${one.unit}`)) return []
        const after = fold(line.slice(one.end)).trimStart()
        const kind = decided.filter(({ unit, tail }) => unit === one.unit && (isMoney(unit) || (tail !== '' && after.startsWith(tail))))
        const [near] = kind.sort((a, b) => apart(a.value, one.value) - apart(b.value, one.value))
        if (!near || isQuoted(quotes, start + one.from, start + one.end)) return []
        return [named(section, line, start, one, near.fact)]
      })
    })
  })
}

function named(section: StudioDocument['sections'][number], line: string, start: number, one: Counted, fact: Fact): CheckFinding {
  const words = line.slice(one.from, one.end)
  const language = languageOfWords(words) ?? languageOfWords(line) ?? 'en'
  // As a place that says the fact the way it was: what goes in keeps the digits, the noun's form and the currency there.
  const place: FactPlace = {
    id: '', pageId: '', line, fact, old: true, whole: false, language,
    text: { kind: 'words', path: ['sections', { id: section.id }, 'body'], text: section.body, sectionId: section.id },
    wording: { id: '', language, words, at: '', now: false },
    start: start + one.start, end: start + (one.noun ? one.end : one.start + one.found.length), found: one.found, at: one.start,
    ...(one.noun && { noun: one.noun }),
    shown: { at: one.from, end: one.end },
  }
  const put = putHere(place)
  // All that is shown is replaced, so the button says the whole of what will stand there.
  const now = put && line.slice(one.from, put.at) + put.words + line.slice(put.end, one.end)
  const said = wordingOf(fact, language) || FACT_LANGUAGES.map((other) => wordingOf(fact, other)).find(Boolean)!
  const name = nameOfFact(fact)
  return {
    check: 'fact',
    label: 'Facts',
    message: name === said ? `No fact says ${nameInQuotes(words)}. One says ${nameInQuotes(said)}.` : `No fact says ${nameInQuotes(words)}. ${nameInQuotes(name)} is ${nameInQuotes(said)}.`,
    sectionId: section.id,
    sectionTitle: section.title,
    snippet: line.trim(),
    at: { start: start + one.from, end: start + one.end },
    fact: { id: fact.id, words },
    ...(now && now !== words && { fix: { was: words, replacement: now, preview: now } }),
  }
}

/** A number a finding names, by which it is kept: ١١٩ and 119 are one. */
export const numberNamed = (words: string): string => String(numbersIn(words)[0]?.value ?? '')
