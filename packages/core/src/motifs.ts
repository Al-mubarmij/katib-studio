/**
 * Katib core: a phrase planted on purpose (ADR 0257 VD-16). The writer marks a phrase as a motif;
 * where it comes back is found, and never placed. Each use has its time on the studio's one clock
 * and how long it comes after the last, and the writer may say how far apart the uses should be and
 * how many there may be. It counts and times; it never says that a motif works, is used too much or
 * is missing (ADR 0004).
 *
 * WHAT A USE IS. The phrase's words, whole and in order, in a section's body: the clock is the
 * spoken one, and a title is not said. Letter case, alef forms, diacritics and tatweel make no
 * other word of one (`joinedLetters.ts`). In Arabic a word may have its article or not, and the
 * first may have و ف ب ك ل joined to its front, told from a word that only looks so by the rule the
 * names have (VD-4): «البحر» is a use of «بحر», and «وسام» is none of «سام». Between two words
 * there may be a comma or a quotation mark, and no end of a sentence. A quote and a passage that is
 * not to be checked have uses like any other words: they are heard.
 *
 * Fetched when a document has a motif, never at the start (ADR 0129). Pure.
 */
import type { CheckFinding } from './checks'
import type { Section, StoryMotif, StudioDocument } from './document'
import { spanChapters, withinSectionSeconds } from './derivedSpans'
import { ATTACHED, foldedLetters, joinedSafely, lettersOf, type OwnWords } from './joinedLetters'
import { foldDigitsToWestern } from './numerals'
import { formatSeconds } from './runtime'
import { ARABIC_SCRIPT } from './searchNormalization'
import type { Format } from './types'

/** One use, its whole words as they stand. */
export interface MotifUse {
  sectionId: string
  sectionTitle: string
  start: number
  end: number
  words: string
  /** When it is said, in whole seconds from the start: an estimate, as every position is (ADR 0051). */
  at: number
  /** The seconds since the last use began; none on the first. */
  gap?: number
}

export interface MotifUses {
  motif: StoryMotif
  uses: MotifUse[]
}

/** The motifs of one document, and how long the whole of it takes. */
export interface MotifReading {
  motifs: MotifUses[]
  totalSeconds: number
}

const WORDS = /[\p{L}\p{M}\p{N}\u0640]+/gu
/** What may stand between two words of a phrase. */
const BETWEEN = /^[^\p{L}\p{N}\n.!?؟…:;؛–—]*$/u
/** Words that open with ال and have no article to lose. */
const NO_ARTICLE = /^(?:الله|اللهم|الذي|الذين|التي|اللذان|اللذين|اللتان|اللتين|اللاتي|اللواتي|اللائي|الآن)$/u
const ARTICLE = /(?:ال|لل)$/u

interface Word {
  start: number
  end: number
  letters: string
}

/** A section's words, read once: a section that has not changed is the same object. */
const read = new WeakMap<Section, Word[]>()
function wordsOf(section: Section): Word[] {
  let words = read.get(section)
  if (!words) read.set(section, (words = wordsIn(section.body)))
  return words
}
const wordsIn = (text: string): Word[] => Array.from(text.matchAll(WORDS), ({ 0: word, index }) => ({ start: index, end: index + word.length, letters: lettersOf(word) }))

/**
 * Every way a word may be read: as it stands, without its article, and, for a phrase's first word,
 * without what is joined to its front. Two words are one where they share a reading.
 */
function readingsOf(letters: string, first: boolean, alone: boolean, stems: OwnWords['stems']): string[] {
  const readings = [foldedLetters(letters)]
  if (!ARABIC_SCRIPT.test(letters)) return readings
  for (let cut = 1; cut <= 4 && cut < letters.length - 1; cut += 1) {
    const lead = letters.slice(0, cut)
    const rest = letters.slice(cut)
    if (!ATTACHED.test(lead)) continue
    // «للون» is ل and «اللون», whose article has lost its alef.
    const article = ARTICLE.test(lead) || (lead.endsWith('ل') && rest.startsWith('ل'))
    if (NO_ARTICLE.test(`ال${rest}`) || (!article && !first)) continue
    // One letter in front of a short word is another word too often («كريم»), and so is a joined
    // article («والدي»); in a phrase the words after it tell, so there «للباب» has its article and is
    // not ل before «لباب».
    const least = article ? (lead === 'ال' ? 2 : 3) : alone ? 4 : 2
    if (!(article && !alone && rest.length >= least) && (stems ? !joinedSafely(lead, rest, article, { stems }, least) : lead !== 'ال')) continue
    readings.push(foldedLetters(first ? rest : lead.replace(ARTICLE, (joined) => (joined === 'لل' ? 'ل' : '')) + rest))
  }
  return readings
}

/** Finds a phrase: its places among some words of a text, in order and never one over another. */
function finder(phrase: string, stems: OwnWords['stems']): (text: string, words: readonly Word[]) => { start: number; end: number }[] {
  const parts = wordsIn(phrase)
  const alone = parts.length === 1
  const wanted = parts.map(({ letters }, index) => new Set(readingsOf(letters, index === 0, alone, stems)))
  const between = parts.map(({ start }, index) => (index === 0 ? '' : phrase.slice(parts[index - 1]!.end, start)))
  const known = new Map<string, boolean>()
  const isPart = (letters: string, index: number): boolean => {
    const key = `${index}${letters}`
    let is = known.get(key)
    if (is === undefined) known.set(key, (is = readingsOf(letters, index === 0, alone, stems).some((reading) => wanted[index]!.has(reading))))
    return is
  }
  return (text, words) => {
    const found: { start: number; end: number }[] = []
    if (parts.length === 0) return found
    for (let at = 0; at + parts.length <= words.length; at += 1) {
      const holds = parts.every((_, index) => {
        if (index > 0) {
          const gap = text.slice(words[at + index - 1]!.end, words[at + index]!.start)
          if (gap !== between[index] && !BETWEEN.test(gap)) return false
        }
        return isPart(words[at + index]!.letters, index)
      })
      if (!holds) continue
      const last = at + parts.length - 1
      found.push({ start: words[at]!.start, end: words[last]!.end })
      at = last
    }
    return found
  }
}

/** The places of a phrase in any text, by the same rule: a prep sheet asks where a name was said
 *  before (ADR 0257 VD-20). */
export function phraseFinder(phrase: string, stems?: OwnWords['stems']): (text: string) => { start: number; end: number }[] {
  const find = finder(phrase, stems)
  return (text) => find(text, wordsIn(text))
}

/** Each of the document's motifs with every use of it, in the order they are said. */
export function readMotifs(doc: StudioDocument, format: Format | null | undefined, wpm: number, stems?: OwnWords['stems']): MotifReading {
  const chapters = new Map(spanChapters(doc, format, wpm).map((chapter) => [chapter.sectionId, chapter]))
  const last = [...chapters.values()].at(-1)
  return {
    totalSeconds: last ? last.startSeconds + last.durationSeconds : 0,
    motifs: (doc.motifs ?? []).map((motif) => {
      const find = finder(motif.phrase, stems)
      const uses: MotifUse[] = []
      for (const section of doc.sections) {
        const chapter = chapters.get(section.id)
        if (!chapter) continue
        for (const { start, end } of find(section.body, wordsOf(section))) {
          const before = uses.at(-1)
          // The clock reads the words before a use, and reads a paragraph faster once it has a quotation
          // in it (`inferBlockKind`), so a later use could come out earlier: it is never before the last.
          const at = Math.max(before?.at ?? 0, Math.round(chapter.startSeconds + withinSectionSeconds(section.body, start, wpm, chapter.durationSeconds)))
          uses.push({ sectionId: section.id, sectionTitle: section.title, start, end, words: section.body.slice(start, end), at, ...(before && { gap: at - before.at }) })
        }
      }
      return { motif, uses }
    }),
  }
}

/**
 * The phrase some selected words are: a word they cut into is taken whole, unless the part left out
 * is only what Arabic joins to its front, and what stands around the words is left off.
 */
export function phraseOf(body: string, start: number, end: number): string {
  const [first, ...more] = wordsIn(body).filter((word) => word.start < end && word.end > start)
  if (!first) return ''
  const left = lettersOf(body.slice(first.start, start))
  return body.slice(start > first.start && ARABIC_SCRIPT.test(left) && ATTACHED.test(left) ? start : first.start, (more.at(-1) ?? first).end)
}

/** The motif these words already are, if they are one. */
export function motifOf(doc: StudioDocument, phrase: string, stems?: OwnWords['stems']): StoryMotif | undefined {
  const words = wordsIn(phrase)
  return doc.motifs?.find((motif) => {
    const [found] = finder(motif.phrase, stems)(phrase, words)
    return found?.start === words[0]?.start && found?.end === words.at(-1)?.end
  })
}

export const markMotif = (doc: StudioDocument, phrase: string, stamp: { id: string; now: string }): StudioDocument =>
  phrase === '' ? doc : { ...doc, motifs: [...(doc.motifs ?? []), { id: stamp.id, phrase, createdAt: stamp.now }] }

/** The phrase is an ordinary one again. The last to go leaves nothing behind it. */
export function removeMotif(doc: StudioDocument, id: string): StudioDocument {
  const { motifs = [], ...rest } = doc
  const kept = motifs.filter((motif) => motif.id !== id)
  return kept.length === motifs.length ? doc : kept.length > 0 ? { ...doc, motifs: kept } : rest
}

export type MotifRule = 'restSeconds' | 'most'

/** One of a motif's two rules, or no such rule. */
export const setMotifRule = (doc: StudioDocument, id: string, rule: MotifRule, value: number | null): StudioDocument => ({
  ...doc,
  motifs: (doc.motifs ?? []).map((motif) => {
    if (motif.id !== id) return motif
    const { [rule]: _was, ...rest } = motif
    return value === null ? rest : { ...rest, [rule]: value }
  }),
})

/** What a writer typed for a rule: null for none, and undefined for what is not one. A time is
 *  minutes and seconds, or seconds alone. */
export function readMotifRule(rule: MotifRule, typed: string): number | null | undefined {
  const text = foldDigitsToWestern(typed).trim()
  const parts = (rule === 'most' ? /^(\d{1,4})$/ : /^(?:(\d{1,3}):(?=[0-5]?\d$))?(\d{1,4})$/).exec(text)
  if (!parts) return text === '' ? null : undefined
  return (rule === 'most' ? Number(parts[1]) : Number(parts[1] ?? 0) * 60 + Number(parts[2])) || null
}

/** Each use that breaks a rule of the writer's own, once, with the fact and the rule. */
export const findBrokenMotifRules = ({ motifs }: MotifReading): CheckFinding[] =>
  motifs.flatMap(({ motif: { phrase, restSeconds, most }, uses }) =>
    uses.flatMap((use, index): CheckFinding[] => {
      const says = [
        ...(restSeconds !== undefined && use.gap !== undefined && use.gap < restSeconds
          ? [`Comes back about ${formatSeconds(use.gap)} after its last use. Your rule is at least ${formatSeconds(restSeconds)} apart.`]
          : []),
        ...(most !== undefined && index >= most ? [`This is use ${index + 1}. Your rule is at most ${most} ${most === 1 ? 'time' : 'times'}.`] : []),
      ]
      if (says.length === 0) return []
      const { sectionId, sectionTitle, start, end, words } = use
      return [{ check: 'motif', label: 'Motifs', message: says.join(' '), sectionId, sectionTitle, snippet: words, at: { start, end }, ignoredAs: phrase }]
    }),
  )

/** The findings without Echo's on the words of a motif: they come back on purpose. A word that is
 *  no part of a use is still an echo. */
export const withoutMotifEchoes = (findings: readonly CheckFinding[], { motifs }: MotifReading): CheckFinding[] =>
  findings.filter(
    ({ check, sectionId, at }) =>
      check !== 'echo' || !at || !motifs.some(({ uses }) => uses.some((use) => use.sectionId === sectionId && use.start <= at.start && use.end >= at.end)),
  )
