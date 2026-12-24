/**
 * A PHRASE PLANTED ON PURPOSE (ADR 0257 VD-16), what the desk and a phone share of it: the reading of
 * the document's motifs on the page's own clock, the act that marks one, the two rules' fields, and
 * what Review writing is told. What a use is, and what breaks a rule, is core's (`motifs.ts`); the
 * desk's list and lane are `motifsGroup.tsx`, a phone's rows `pages/phone/phoneMotifs.tsx`.
 *
 * Precedent: `reference/patterns/a-phrase-planted-on-purpose.md` (Final Cut Pro's timeline index,
 * ProWritingAid's Echoes).
 *
 * Fetched with a document's first motif, or the act; never at the start (ADR 0129).
 */
import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import {
  documentHasArabic,
  findBrokenMotifRules,
  formatSeconds,
  markMotif,
  motifOf,
  phraseOf,
  readMotifRule,
  readMotifs,
  setMotifRule,
  spokenWpm,
  withoutMotifEchoes,
  type ArabicStemLexicon,
  type Format,
  type MotifReading,
  type MotifRule,
  type PaceDefaults,
  type StoryMotif,
  type StudioDocument,
} from '@katib/core'
import type { CheckFinding } from '@katib/core/checks'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import type { Notice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { loadArabicStemLexicon } from '@/shared/arabicStems'
import type { CanvasBodySelection } from './canvas/useProseCanvas'

export { removeMotif, type MotifUse, type MotifUses } from '@katib/core'

/** The Arabic word list where the writing has Arabic, and nothing where it has none or it could not
 *  be fetched: an article is still read then, and no other joined letter. */
const stemsFor = async (doc: StudioDocument): Promise<ArabicStemLexicon | undefined> =>
  documentHasArabic(doc) ? loadArabicStemLexicon().catch(() => undefined) : undefined

/** The open document's motifs and their uses, as it is written; null until they can be read. */
export function useMotifReading(): MotifReading | null {
  const { activeDocument, activeFormat } = useStudio()
  const { pace } = usePreferences()
  const [stems, setStems] = useState<{ list?: ArabicStemLexicon } | null>(null)
  const arabic = activeDocument !== null && documentHasArabic(activeDocument)
  useEffect(() => {
    if (arabic) void loadArabicStemLexicon().then((list) => setStems({ list }), () => setStems({}))
  }, [arabic])
  return useMemo(
    () => (!activeDocument?.motifs?.length || (arabic && !stems) ? null : readMotifs(activeDocument, activeFormat, spokenWpm(activeDocument, activeFormat, pace), stems?.list)),
    [activeDocument, activeFormat, pace, arabic, stems],
  )
}

export const usesInWords = (count: number): string => (count === 0 ? 'no uses' : count === 1 ? '1 use' : `${count} uses`)

/** Mark the selected words, in one step of Undo, and say how often they are used; words that are a
 *  motif already show the one they are. */
export async function markWords(
  { sectionId, start, end }: CanvasBodySelection,
  seam: {
    document: StudioDocument
    format: Format | null
    pace: PaceDefaults
    apply: (run: (doc: StudioDocument) => StudioDocument) => void
    say: (notice: Notice) => void
    reveal: (id: string) => void
  },
): Promise<void> {
  const { document, format, pace } = seam
  const phrase = phraseOf(document.sections.find((section) => section.id === sectionId)?.body ?? '', start, end)
  if (!phrase) return
  const stems = await stemsFor(document)
  const already = motifOf(document, phrase, stems)
  if (already) return seam.reveal(already.id)
  const stamp = { id: crypto.randomUUID(), now: new Date().toISOString() }
  seam.apply((doc) => markMotif(doc, phrase, stamp))
  const alone = markMotif({ ...document, motifs: [] }, phrase, stamp)
  const { uses } = readMotifs(alone, format, spokenWpm(document, format, pace), stems).motifs[0]!
  seam.say({ kind: 'info', text: `Marked as a motif, with ${usesInWords(uses.length)}.`, action: { label: 'Show uses', run: () => seam.reveal(stamp.id) } })
}

/** What Review writing found, with the uses that break a rule and without Echo's on a motif. */
export function withMotifs(doc: StudioDocument, format: Format | null, pace: PaceDefaults, stems: ArabicStemLexicon | undefined, found: readonly CheckFinding[]): CheckFinding[] {
  const reading = readMotifs(doc, format, spokenWpm(doc, format, pace), stems)
  return [...withoutMotifEchoes(found, reading), ...findBrokenMotifRules(reading)]
}

const written = (rule: MotifRule, value: number | undefined): string => (value === undefined ? '' : rule === 'most' ? String(value) : formatSeconds(value))

/** The words round a rule's field, and what it shows while it is empty. */
export const RULES = [
  { rule: 'restSeconds', before: 'At least', after: 'apart', placeholder: '0:00' },
  { rule: 'most', before: 'At most', after: 'times', placeholder: '—' },
] as const

/** A rule in words, for someone who may not change it. */
export const ruleSays = ({ rule, before, after }: (typeof RULES)[number], motif: StoryMotif): string | null =>
  motif[rule] === undefined ? null : `${before} ${written(rule, motif[rule])} ${rule === 'most' && motif.most === 1 ? 'time' : after}`

/** A rule's field: kept on Return and on leaving it, and as it was where what is typed is no such
 *  number. Its caller gives it `key={ruleKey(…)}`, so a rule changed elsewhere shows. */
export function useRuleField(motif: StoryMotif, rule: MotifRule) {
  const { applyDocumentOperation } = useStudio()
  const [typed, setTyped] = useState(written(rule, motif[rule]))
  return {
    value: typed,
    onBlur: () => {
      const value = readMotifRule(rule, typed)
      if (value === undefined || value === (motif[rule] ?? null)) setTyped(written(rule, motif[rule]))
      else applyDocumentOperation((doc) => setMotifRule(doc, motif.id, rule, value))
    },
    onChange: (event: { target: { value: string } }) => setTyped(event.target.value),
    onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.nativeEvent.isComposing) return
      if (event.key === 'Escape') setTyped(written(rule, motif[rule]))
      if (event.key === 'Enter') event.currentTarget.blur()
    },
  }
}
export const ruleKey = (motif: StoryMotif, rule: MotifRule): string => `${rule}${motif[rule] ?? ''}`
