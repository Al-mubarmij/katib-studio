/**
 * WHAT FINDINGS HOLDS, AND WHAT IT CALLS EACH KIND: the one model behind the desk's Findings
 * (`FindingsPanel.tsx`, the Shelf) and a phone's (`pages/phone/reviewSheet.tsx`, the phone
 * design's §6.13), so the two never word a kind, count a list or say the readout apart.
 *
 * It holds no React: the desk's panel and the phone's sheet each draw it their own way (the
 * desk's filter chips and flat list; the phone's rows of kinds, each pushing its findings).
 */
import { type CheckFinding, type CheckId, type FindingDismissal, type MaterialPassageLink, type ScreenNote, type ShotListRow } from '@katib/core'

/** One promise still waiting for its payoff — a row in the Promises category. */
export interface OpenPromiseRow {
  id: string
  /** The setup in the writer's own words, as it was when they marked it. */
  text: string
  /** Where the setup was marked — the row jumps here. */
  sectionId: string
  /** That section's heading, as it reads now. */
  sectionTitle: string
}

/** The Promises category id — a sibling of the check ids, never one of them. */
export const PROMISES = 'promises' as const
export const SOURCE_LINKS = 'source-links' as const
export const SCREEN_NOTES = 'screen-notes' as const
export const SHOT_ROWS = 'shot-rows' as const
/**
 * The findings this writer has already set aside (ADR 0177). A category of its own, and
 * LAST, because it is the only one whose rows are not asking for anything — it is the
 * visitable, auditable, reversible list every product that lets a dismissal be trusted
 * also ships (GitHub's closed alerts and their Reopen, Snyk's `.snyk` file, Google's
 * personal dictionary with a Delete beside each word), and the one product surveyed
 * WITHOUT such a list is the one whose support forum carries people unable to say what
 * they had ignored (`research/dismissed-findings-after-the-dismissal.md`).
 */
export const IGNORED = 'ignored' as const

/** What the filter chips select: one check, the promises, or everything. */
export type FindingCategory =
  | CheckId | typeof PROMISES | typeof SOURCE_LINKS | typeof SCREEN_NOTES | typeof SHOT_ROWS | typeof IGNORED

/** Short, plain names for the kinds. The internal check ids never render. */
export const CHECK_LABELS: Record<CheckId, string> = {
  filler: 'Filler',
  echo: 'Echoes',
  cliche: 'Clichés',
  'filter-word': 'Filter words',
  number: 'Numbers',
  'weak-opening': 'Weak openings',
  coverage: 'Coverage',
  bidi: 'Direction',
  arabic: 'Arabic',
  // The one category the writer themselves declared (ADR 0187). It is empty until they
  // pull a constraint on in Craft ▸ Method ▸ Constraints, so the chip appears only when
  // there is something under it — the same way every other chip does.
  constraint: 'Constraints',
  // The copy checks (ADR 0191). They read the job's brief rather than a word list, so
  // they are named for what the brief calls them and not for the trade's word.
  'must-say': 'Must say',
  'must-not-say': 'Must not say',
  superlative: 'Superlatives',
  // A name on the project's list written in more than one form (ADR 0257 VD-4), under the list's
  // own name.
  consistency: 'Names and terms',
  // A passage quoted from a material whose words are no longer its source's (VD-5).
  quote: 'Exact quotes',
  // Words the writer marked (VD-15); the row on the page says the same.
  'source-need': 'Needs a source',
  // A use of a motif that breaks the writer's own rule for it (VD-16).
  motif: 'Motifs',
  // A word on the job's own list (VD-17); the rack's row says the same.
  'review-list': 'Words to check',
  // A number no fact holds, and old words of a fact that stand on purpose (ADR 0259 point 5), which no check finds.
  fact: 'Facts',
  // The three the JOB makes (ADR 0193). These are FALLBACKS: two of the three are named
  // by the pack — a Campaign's lane slot is a Pillar and its proof slot is Proof — and
  // the finding carries that word on its own `label`, so `categoryLabel` prefers it and
  // a second project type's own words appear on the chip without a line changing here.
  pillar: 'Lanes',
  payoff: 'Payoff',
  proof: 'Proof',
  // What one language's version carries and the other lacks (ADR 0203). Named for the
  // fact, not for the mechanism: a writer reads "Both languages", never "pair check".
  translation: 'Both languages',
}

/** The three whose chip word comes from the pack, through the findings themselves. */
export const PACK_NAMED_CHECKS: readonly CheckId[] = ['pillar', 'proof']

/** A condition of a fact that is asked of the whole page, whose one Ignore is for good (ADR 0259 point 6): the
 *  price it was asked for may change, and somebody who has ordered still needs no order-by. */
export const isIgnoredForGood = ({ check, ignoredAs }: CheckFinding): boolean => check === 'must-say' && ignoredAs !== undefined

/** A check finding's kind, as its row stamps it: the pack's word where the pack names it. */
export const checkLabel = (finding: CheckFinding): string =>
  PACK_NAMED_CHECKS.includes(finding.check) ? finding.label : CHECK_LABELS[finding.check]

/**
 * The checks that are still English word and phrase lists, named in the standing line so
 * an Arabic writer is never shown their silence as a clean pass. Filler, Echoes and Weak
 * openings read Arabic as of ADR 0171; Clichés and Filter words stay English because no
 * Arabic authority publishes the list — the reason is written into `ARABIC_CLICHES` and
 * `ARABIC_FILTER_WORDS` in `checks.ts`. Superlatives joins them for the same reason and
 * on the same evidence: the pass behind it searched the Gulf and Egyptian regulators in
 * Arabic and found the principle stated and no enumeration anywhere (ADR 0191). Must say
 * and Must not say are NOT here — they read the writer's own terms, in whichever script
 * those are written, through the matcher that reads both. Built from the labels above
 * rather than retyped, so a rename cannot leave this sentence behind.
 */
const ENGLISH_ONLY_CHECKS: readonly CheckId[] = ['cliche', 'filter-word', 'superlative']

/** "A and B" for two, "A, B and C" for three — the sentence has to read like a sentence. */
const andList = (parts: readonly string[]): string =>
  parts.length < 2 ? (parts[0] ?? '') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`

/** The honest absence for an Arabic manuscript (ADR 0163): what the English-only checks cannot read. */
export const ENGLISH_ONLY_NOTE = `${andList(ENGLISH_ONLY_CHECKS.map((id) => CHECK_LABELS[id]))} read English word lists, so they find nothing in Arabic. Every other check reads both.`

/** The chip order — declaration order of the labels above, promises first. */
const CHECK_ORDER = Object.keys(CHECK_LABELS) as CheckId[]
export const CATEGORY_ORDER: FindingCategory[] = [SCREEN_NOTES, SHOT_ROWS, SOURCE_LINKS, PROMISES, ...CHECK_ORDER, IGNORED]

export const categoryLabel = (category: FindingCategory, findings?: readonly CheckFinding[]): string =>
  PACK_NAMED_CHECKS.includes(category as CheckId)
    ? (findings?.find((f) => f.check === category)?.label ?? CHECK_LABELS[category as CheckId])
    : category === IGNORED
    ? 'Ignored'
    : category === PROMISES
    ? 'Promises'
    : category === SCREEN_NOTES
        ? 'Screen notes'
        : category === SHOT_ROWS
          ? 'Shot list'
          : category === SOURCE_LINKS
            ? 'Source links'
            : CHECK_LABELS[category]

/** The writer's own word for a screen note kind — "quote card" never renders as "lower-third". */
export const screenNoteKindLabel = (kind: ScreenNote['kind']): string =>
  kind === 'quote-card' ? 'Quote card' : 'On-screen text'

/** What one stored judgement says, in the writer's own terms. Chrome is English (FR-U216). */
export const dismissalScope = (dismissal: FindingDismissal): string =>
  dismissal.grain === 'class' ? `Ignored everywhere in this ${dismissal.fact === undefined ? 'document' : 'project'}` : 'Ignored here'

/** Which ends of a source link lost their words: "source", "manuscript", or both. */
export const detachedEnds = (link: MaterialPassageLink): string =>
  [link.material.state === 'detached' ? 'source' : '', link.manuscript.state === 'detached' ? 'manuscript' : '']
    .filter(Boolean)
    .join(' and ')

/** Everything Findings lists: the checks' findings and the writer's own loose ends. */
export interface FindingsLists {
  findings: CheckFinding[] | null
  promises: readonly OpenPromiseRow[]
  sourceLinks: readonly MaterialPassageLink[]
  screenNotes: readonly ScreenNote[]
  shotRows: readonly ShotListRow[]
  dismissals: readonly FindingDismissal[]
}

/** How many of each kind there are, the kinds that have any in the chip order, and the total asking to be looked at. */
export function tallyFindings(lists: FindingsLists): { counts: Map<FindingCategory, number>; kinds: FindingCategory[]; total: number } {
  const { findings, promises, sourceLinks, screenNotes, shotRows, dismissals } = lists
  const tally = new Map<FindingCategory, number>()
  if (promises.length > 0) tally.set(PROMISES, promises.length)
  if (sourceLinks.length > 0) tally.set(SOURCE_LINKS, sourceLinks.length)
  if (screenNotes.length > 0) tally.set(SCREEN_NOTES, screenNotes.length)
  if (shotRows.length > 0) tally.set(SHOT_ROWS, shotRows.length)
  for (const f of findings ?? []) tally.set(f.check, (tally.get(f.check) ?? 0) + 1)
  if (dismissals.length > 0) tally.set(IGNORED, dismissals.length)
  const total = (findings?.length ?? 0) + promises.length + sourceLinks.length + screenNotes.length + shotRows.length
  return { counts: tally, kinds: CATEGORY_ORDER.filter((k) => tally.has(k)), total }
}

/** The readout at the head of the list: "Not run yet", "Nothing flagged", "12 to look at". */
export function findingsReadout(lists: FindingsLists, total: number): string {
  const { findings, promises, sourceLinks, screenNotes, shotRows } = lists
  if (findings === null && promises.length === 0 && sourceLinks.length === 0 && screenNotes.length === 0 && shotRows.length === 0) {
    return 'Not run yet'
  }
  return total === 0 ? 'Nothing flagged' : `${total} to look at`
}

/**
 * A round of findings on a phone (the phone design's §6.13): which list it walks, and where in
 * it the writer stands. The list is the kind's check findings as they stand after the last run,
 * so an act that clears the one in view brings the next into its place.
 */
export interface PhoneReviewRound {
  category: FindingCategory | 'all'
  index: number
  /** Set where the round is over the places of one name and not over findings: the form kept. */
  kept?: string
}

/** The check findings a list shows: every one for All, a kind's own, none for the writer's own marks or the ignored. */
export function checksIn(findings: readonly CheckFinding[] | null, category: FindingCategory | 'all'): CheckFinding[] {
  if (!findings) return []
  if (category === 'all') return [...findings]
  return findings.filter((finding) => finding.check === category)
}

/** The finding a round stands on: the one at its place, else the list's first, else none. */
export function roundFinding(findings: readonly CheckFinding[] | null, round: PhoneReviewRound): CheckFinding | null {
  const list = checksIn(findings, round.category)
  return list[round.index] ?? list[0] ?? null
}

/** The condition half of structural search's query (ADR 0079, IDE-007). */
export type StructuralCondition = '' | 'no-material' | 'no-translation'

export const CONDITION_LABEL: Record<Exclude<StructuralCondition, ''>, string> = {
  'no-material': 'No linked Material',
  'no-translation': 'No translation',
}
