/**
 * Katib core: WHAT EACH PIECE OWES (ADR 0259 point 6; ADR 0191 §2). A line under Must say is asked of
 * the kinds of piece that owe it, and of no other.
 *
 * WHICH KINDS THERE ARE, and which of them owe every line until the writer says otherwise, is the Brief's
 * data (`BriefProfile.mustSayKinds`), and which kind a page is, its Format's (`Format.piece`). A page of
 * no kind, the Message itself, owes nothing. A Brief that names no kinds asks every page, as it did.
 *
 * WHAT THE WRITER TICKED is kept by the line itself (`metadata.owed`), only for a line that is owed by
 * other kinds than it would be. In a shared project each line is a property of its own.
 *
 * BY LANGUAGE. A line is asked of a page with words in its language, by their letters (ADR 0175): one in
 * Arabic is never asked of an English page. A line with no letters is asked of both. A name in the other
 * script does not make a page of two languages: a quarter of its letters does.
 *
 * A FACT WITH A CONDITION. A page that says the fact owes the condition too, there and in the language it is said
 * in there, whatever kind it is: one line of English under an Arabic post that says the price in Arabic owes no
 * English. A page that need not say it, as what is read by somebody who has ordered, has it Ignored, for as long
 * as the page stands.
 *
 * Pure. Fetched with the checks and with the Brief (ADR 0129).
 */
import { arabicTokenKey } from './arabicText'
import { isolateAuto } from './bidiIsolate'
import { briefTerms, saysTerm, type CheckFinding } from './checks'
import type { StudioDocument } from './document'
import type { FactPlace } from './factPlaces'
import type { ProjectMetadata } from './project'
import { languageOfWords, nameOfFact, type FactLanguage } from './projectFacts'
import type { TextKind } from './projectPlaces'
import { arabicLetterCounts } from './searchNormalization'
import type { Format, PieceKind } from './types'

/** Lines by their own words, each with the kinds that owe it. */
export type Owed = Readonly<Record<string, readonly string[]>>
interface Holds {
  metadata?: ProjectMetadata
}
export function owedOf(project: Holds | null | undefined): Owed {
  const held = project?.metadata?.owed
  if (typeof held !== 'object' || held === null) return {}
  return Object.fromEntries(Object.entries(held as Record<string, unknown>).filter((entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].every((id) => typeof id === 'string')))
}
function withOwed<T extends Holds>(project: T, owed: Owed): T {
  const { owed: _before, ...metadata } = project.metadata ?? {}
  return { ...project, metadata: Object.keys(owed).length > 0 ? { ...metadata, owed } : metadata }
}

const byDefault = (kinds: readonly PieceKind[]) => kinds.filter(({ owes }) => owes).map(({ id }) => id)
/** The kinds that owe this line, in the Brief's order. */
export const kindsOwing = (line: string, kinds: readonly PieceKind[], owed: Owed): string[] => {
  const ids = Object.hasOwn(owed, line) ? owed[line]! : byDefault(kinds)
  return kinds.filter(({ id }) => ids.includes(id)).map(({ id }) => id)
}
/** A line owed by this kind, or not any more. The same project where nothing changed. */
export function setOwing<T extends Holds>(project: T, line: string, kind: string, owes: boolean, kinds: readonly PieceKind[]): T {
  const owed = owedOf(project)
  const now = kindsOwing(line, kinds, owed)
  if (now.includes(kind) === owes) return project
  const next = kinds.filter(({ id }) => (id === kind ? owes : now.includes(id))).map(({ id }) => id)
  const { [line]: _line, ...others } = owed
  return withOwed(project, next.join() === byDefault(kinds).join() ? others : { ...others, [line]: next })
}

/** The project after the lines were written again: one that was only reworded is owed by the same pieces,
 *  and one that is gone leaves nothing behind. */
export function owedFollows<T extends Holds>(project: T, before: string, after: string): T {
  const owed = owedOf(project)
  const [was, is] = [briefTerms(before), briefTerms(after)]
  const [gone, come] = [was.filter((line) => !is.includes(line)), is.filter((line) => !was.includes(line))]
  if (gone.every((line) => !Object.hasOwn(owed, line))) return project
  const next: Record<string, readonly string[]> = { ...owed }
  gone.forEach((line, index) => {
    const kinds = next[line]
    delete next[line]
    // As many went as came: each is the one in its place, reworded.
    if (kinds && gone.length === come.length) next[come[index]!] = kinds
  })
  return withOwed(project, next)
}

/** The languages a page has words in. */
export function languagesOf(doc: Pick<StudioDocument, 'sections'>): ReadonlySet<FactLanguage> {
  const { letters, arabicLetters } = arabicLetterCounts(doc.sections.map(({ body }) => body).join('\n'))
  const share = letters === 0 ? null : arabicLetters / letters
  return new Set<FactLanguage>(share === null ? [] : [...(share >= 0.25 ? (['ar'] as const) : []), ...(share <= 0.75 ? (['en'] as const) : [])])
}
const isAskedOf = (line: string, languages: ReadonlySet<FactLanguage>): boolean => {
  const language = languageOfWords(line)
  return language === null ? languages.size > 0 : languages.has(language)
}

/** The lines this page owes, of those the Brief has. */
export function linesOwedBy(doc: Pick<StudioDocument, 'sections'>, format: Pick<Format, 'piece'> | null | undefined, lines: readonly string[], kinds: readonly PieceKind[] | undefined, owed: Owed): string[] {
  if (!kinds) return [...lines]
  const piece = format?.piece
  if (piece === undefined) return []
  const languages = languagesOf(doc)
  return lines.filter((line) => kindsOwing(line, kinds, owed).includes(piece) && isAskedOf(line, languages))
}

const wordsOf = (doc: Pick<StudioDocument, 'sections'>) => arabicTokenKey(doc.sections.map(({ title, body }) => `${title}\n${body}`).join('\n\n'))
/** Does the page say this line? */
export const saysLine = (doc: Pick<StudioDocument, 'sections'>, line: string): boolean => saysTerm(wordsOf(doc), arabicTokenKey(line))

/** One piece, and whether it says a line it owes. */
export interface PieceSays {
  doc: StudioDocument
  says: boolean
}
/** Every page that owes this line, in the project's order. */
export const piecesOwing = (pages: readonly StudioDocument[], formatOf: (id: string) => Pick<Format, 'piece'> | null, line: string, kinds: readonly PieceKind[] | undefined, owed: Owed): PieceSays[] =>
  pages.flatMap((doc) => (linesOwedBy(doc, formatOf(doc.formatId), [line], kinds, owed).length > 0 ? [{ doc, says: saysLine(doc, line) }] : []))

/** The page's own words, which readers have in the language they stand in. */
const ITS_OWN: ReadonlySet<TextKind> = new Set<TextKind>(['words', 'heading'])
/** The conditions of the facts a page says that the page does not say, each once, where the fact is. */
export function conditionsMissing(doc: StudioDocument, places: readonly FactPlace[]): CheckFinding[] {
  const words = wordsOf(doc)
  const its = [...languagesOf(doc)]
  /** The language somebody reads a place in: its line's, or the nearest there is to a line of figures. */
  const readIn = ({ line, text }: FactPlace): readonly (FactLanguage | null)[] => {
    const one = languageOfWords(line) ?? languageOfWords(text.text)
    return one ? [one] : its
  }
  const asked = new Set<string>()
  return places.flatMap((place) => {
    const { fact, text, start, end } = place
    const section = ITS_OWN.has(text.kind) && doc.sections.find(({ id }) => id === text.sectionId)
    if (!fact.condition || fact.state === 'overruled' || !section || place.ignored) return []
    return briefTerms(fact.condition).flatMap((line): CheckFinding[] => {
      const language = languageOfWords(line)
      const key = JSON.stringify([fact.id, line])
      if (asked.has(key) || (language !== null && !readIn(place).includes(language))) return []
      asked.add(key)
      if (saysTerm(words, arabicTokenKey(line))) return []
      return [
        {
          check: 'must-say',
          label: 'Must say',
          message: `The condition of “${isolateAuto(nameOfFact(fact))}” does not appear in this document.`,
          sectionId: section.id,
          sectionTitle: section.title,
          snippet: line,
          ignoredAs: line,
          ...(text.kind === 'words' && { at: { start, end } }),
        },
      ]
    })
  })
}
