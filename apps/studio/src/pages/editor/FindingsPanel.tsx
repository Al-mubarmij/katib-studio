import { useMemo, useState } from 'react'
import {
  dismissalKey,
  type CheckFinding,
  type CheckId,
  type FindingDismissal,
  type FindingDismissalGrain,
  type Format,
  type MaterialPassageLink,
  type RangeComment,
  type ScreenNote,
  type ShotListRow,
} from '@katib/core'
import { Bidi, cn } from '@katib/ui'
import { ADD_TO_TERMS_LABEL, findingFixLabel } from '@/shared/commandFacts'
import { roleLabel } from './InspectorTab'

/**
 * Findings — every writing check in ONE flat, filterable list, each row jumping to the
 * place it was found (ADR 0013, the bottom shelf). This is the VS Code "Problems"
 * grammar, and it is why Review stopped being a tab: twelve future checks share this
 * one home instead of asking for twelve tabs.
 *
 * An OPEN PROMISE (ADR 0015) is a row here too, for exactly that reason: "you promised
 * this here, and nothing has been marked as paying it off" is a jumpable observation
 * about a place in the piece — the same shape as every other row — so it arrives as
 * one more category rather than as a tab of its own. It differs in one honest way: it
 * is the writer's own mark, not a check, so it is listed whether or not the checks
 * have been run.
 *
 * A finding is an honest observation, never a grade (ADR 0004): a plain kind, a plain
 * sentence, the offending words, and where they are. No scores, no colour verdicts —
 * the chips count, they do not judge.
 *
 * Precedent: research/bottom-panels-across-studios.md — a jumpable, filterable Problems
 * list is the VS Code / JetBrains / Visual Studio convention this panel transcribes. The
 * standing line about what the checks can read in Arabic follows
 * research/empty-states-and-honest-absence.md: an absence a surface can explain is stated,
 * never left to look like a clean pass (ADR 0163). The row's answers cell and the Ignored
 * list are research/fix-from-a-findings-list.md and
 * research/dismissed-findings-after-the-dismissal.md (ADR 0177), and the third answer in
 * that cell — adding the flagged word to the project's own names and terms — is
 * research/writers-own-words-dictionaries-and-glossaries.md §1 (ADR 0186).
 */

/**
 * THE CONTROL THAT APPLIES A FINDING'S ONE CORRECTION (ADR 0176).
 *
 * Its FORM is Google Docs' and Word's, transcribed: the proposed result is shown, and a
 * control beside the finding commits it — "choose a suggestion to incorporate it into
 * your document" (Word's Editor pane), an **Accept** button on the card (Docs, and
 * Grammarly). Those three, plus ProWritingAid, are the whole convention for a finding
 * whose correction is not in doubt, and the corpus pass found the reason they agree:
 * where exactly one fix is obviously correct every product ships a plain accept, and only
 * where several are plausible does one ship a menu instead
 * (`research/fix-from-a-findings-list.md`, boundary 1). This studio only ever puts a fix
 * on a finding of the first kind, so the plain form is the right one.
 *
 * WHAT IT SAYS is `findingFixLabel`'s decision, in `commandFacts.ts` with the studio's
 * other writer-facing strings — the result for a fix that changes words, and "Remove" for
 * one that only takes characters out. Its own doc carries the reasoning.
 *
 * THE ANSWERS CELL BESIDE IT arrived with ADR 0177, which built the place a judgement
 * lives (`findingDismissals.ts` in core). ADR 0176 had left it out for one honest reason:
 * a dismissal has to be REMEMBERED, and findings here are recomputed from nothing every
 * time Run is pressed, so there was nowhere to put one. ADR 0186 added the third answer
 * to the same cell: a word the project owns.
 */
/**
 * "This word is mine" — the answer a spelling row can be given that outlives the document
 * (ADR 0186).
 *
 * It sits in the answers cell with Ignore and Ignore all, not beside the fix. The line
 * between the two cells is what the answer does to the manuscript: the fix rewrites
 * words, and every control in the cell after it leaves the words exactly as they are.
 * Word draws the same grouping — one right-click menu on a flagged word carries the
 * corrections, Ignore, and "Add to Dictionary" together
 * (research/writers-own-words-dictionaries-and-glossaries.md §1,
 * research/fix-from-a-findings-list.md). Within the cell it is last, and it is the one
 * control given the whole width: the corpus does not record Word's own menu ORDER, so the
 * order here is the scope each answer has — this one finding, then this document, then
 * the project's standing list.
 */
function AddOwnWordButton({ word, onAdd }: { word: string; onAdd: (word: string) => void }) {
  return (
    <button
      type="button"
      className="ed-control ed-findings-own-word"
      aria-label={`${ADD_TO_TERMS_LABEL}: ${word}`}
      onClick={() => onAdd(word)}
    >
      {ADD_TO_TERMS_LABEL}
    </button>
  )
}

function FixButton({
  finding,
  onFix,
}: {
  finding: CheckFinding
  onFix: (finding: CheckFinding) => void
}) {
  const fix = finding.fix
  if (!fix) return <span className="ed-findings-fix-slot" />
  const { text, accessibleName } = findingFixLabel(fix)
  return (
    <button
      type="button"
      className="ed-control ed-findings-fix"
      aria-label={accessibleName}
      onClick={() => onFix(finding)}
    >
      <Bidi>{text}</Bidi>
    </button>
  )
}

/**
 * EVERY ANSWER THAT CHANGES NO WORDS — the two scopes a writer can set a finding aside at
 * (ADR 0177), and, on a spelling flag, adding the word to the project's own names and
 * terms (ADR 0186). One cell, because Word holds them in one menu, and because the cell
 * beside it holds the only answer that rewrites the manuscript.
 *
 * The FORK is transcribed, not composed. Word's spelling dialog has shipped **Ignore
 * Once** beside **Ignore All** — "this word everywhere in this document" — for decades,
 * its Editor pane ships the same fork as "Ignore once" / "Stop checking for this", and
 * Google Docs pairs Ignore with Ignore all in the row's own overflow. That is one
 * shipping product family treating "leave this one alone" and "stop finding this thing"
 * as two separately-labelled commands rather than one button with a submenu
 * (`research/fix-from-a-findings-list.md`), and the pass on what happens AFTER a
 * dismissal found the reason to keep the scope on the label rather than in the behaviour:
 * where a product leaves the scope implicit, its own support forum fills with people
 * unable to say which one they got (`research/dismissed-findings-after-the-dismissal.md`).
 *
 * THE WORD is "Ignore", which is Google Docs' and ProWritingAid's own word and half of
 * Word's pair. Grammarly's "Dismiss" is the other real candidate and this studio cannot
 * use it: "Dismiss" already means closing a notice here (`NoticeToast`), and one word
 * means one thing (ADR 0039).
 *
 * "Ignore all" is drawn only where the finding names WORDS. A Coverage finding is about a
 * whole section and has no class to speak of, so offering "all" of it would be offering
 * something that does not exist — the same rule the Fix control follows one cell over.
 *
 * Each accessible name CONTAINS its own visible label — "Ignore all of these words in this
 * document", not "Ignore these words everywhere in this document" — because WCAG 2.5.3
 * Label in Name is what lets someone driving the studio by voice say the words they can
 * see and have the right control answer.
 */
function FindingAnswers({
  finding,
  onIgnore,
  onAddOwnWord,
}: {
  finding: CheckFinding
  onIgnore?: (finding: CheckFinding, grain: FindingDismissalGrain) => void
  onAddOwnWord?: (word: string) => void
}) {
  return (
    <span className="ed-findings-actions">
      {onIgnore ? (
        <button
          type="button"
          className="ed-control ed-findings-ignore-btn"
          aria-label="Ignore this finding"
          onClick={() => onIgnore(finding, 'instance')}
        >
          Ignore
        </button>
      ) : null}
      {onIgnore && finding.at ? (
        <button
          type="button"
          className="ed-control ed-findings-ignore-btn"
          aria-label="Ignore all of these words in this document"
          onClick={() => onIgnore(finding, 'class')}
        >
          Ignore all
        </button>
      ) : null}
      {onAddOwnWord && finding.unknownWord ? (
        <AddOwnWordButton word={finding.unknownWord} onAdd={onAddOwnWord} />
      ) : null}
    </span>
  )
}

/** What one stored judgement says, in the writer's own terms. Chrome is English (FR-U216). */
const dismissalScope = (dismissal: FindingDismissal): string =>
  dismissal.grain === 'class' ? 'Ignored everywhere in this document' : 'Ignored here'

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
const PROMISES = 'promises' as const
const COMMENTS = 'comments' as const
const SOURCE_LINKS = 'source-links' as const
const SCREEN_NOTES = 'screen-notes' as const
const SHOT_ROWS = 'shot-rows' as const
/**
 * The findings this writer has already set aside (ADR 0177). A category of its own, and
 * LAST, because it is the only one whose rows are not asking for anything — it is the
 * visitable, auditable, reversible list every product that lets a dismissal be trusted
 * also ships (GitHub's closed alerts and their Reopen, Snyk's `.snyk` file, Google's
 * personal dictionary with a Delete beside each word), and the one product surveyed
 * WITHOUT such a list is the one whose support forum carries people unable to say what
 * they had ignored (`research/dismissed-findings-after-the-dismissal.md`).
 */
const IGNORED = 'ignored' as const

/** What the filter chips select: one check, the promises, or everything. */
type FindingCategory =
  | CheckId | typeof PROMISES | typeof COMMENTS | typeof SOURCE_LINKS | typeof SCREEN_NOTES | typeof SHOT_ROWS | typeof IGNORED

/** Short, plain names for the kinds. The internal check ids never render. */
const CHECK_LABELS: Record<CheckId, string> = {
  filler: 'Filler',
  echo: 'Echoes',
  cliche: 'Clichés',
  'filter-word': 'Filter words',
  number: 'Numbers',
  'weak-opening': 'Weak openings',
  coverage: 'Coverage',
  bidi: 'Bidi',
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
const PACK_NAMED_CHECKS: readonly CheckId[] = ['pillar', 'proof']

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

const ENGLISH_ONLY_NOTE = `${andList(ENGLISH_ONLY_CHECKS.map((id) => CHECK_LABELS[id]))} read English word lists, so they find nothing in Arabic. Every other check reads both.`

/** The chip order — declaration order of the labels above, promises first. */
const CHECK_ORDER = Object.keys(CHECK_LABELS) as CheckId[]
const CATEGORY_ORDER: FindingCategory[] = [COMMENTS, SCREEN_NOTES, SHOT_ROWS, SOURCE_LINKS, PROMISES, ...CHECK_ORDER, IGNORED]

const categoryLabel = (category: FindingCategory, findings?: readonly CheckFinding[]): string =>
  PACK_NAMED_CHECKS.includes(category as CheckId)
    ? (findings?.find((f) => f.check === category)?.label ?? CHECK_LABELS[category as CheckId])
    : category === IGNORED
    ? 'Ignored'
    : category === PROMISES
    ? 'Promises'
    : category === COMMENTS
      ? 'Comments'
      : category === SCREEN_NOTES
        ? 'Screen notes'
        : category === SHOT_ROWS
          ? 'Shot list'
          : category === SOURCE_LINKS
            ? 'Source links'
            : CHECK_LABELS[category]

/** The writer's own word for a screen note kind — "quote card" never renders as "lower-third". */
const screenNoteKindLabel = (kind: ScreenNote['kind']): string =>
  kind === 'quote-card' ? 'Quote card' : 'On-screen text'

/*
 * The canvas's click chooser used to import a row-label helper from here that worded a
 * record by its CATEGORY — and the owner found the failure on day one (2026-08-21): an
 * on-screen text and a quote card are both "Screen notes", so two stacked records read
 * as two identical rows. The chooser now words rows by the record's OWN kind, with the
 * pack's labels, in `anchoredRecords.ts` — Findings keeps its category stamps because
 * a GROUP heading over grouped rows is a different job from telling one row from its
 * twin (ADR 0054).
 */

interface FindingsPanelProps {
  /** null until the checks have been run at least once for this view. */
  findings: CheckFinding[] | null
  /** What this kind of project calls its main document, for the rows that name it (pack data). */
  documentWord: string
  /**
   * The open promises. Not a check — the writer's own marks — so they are always
   * listed, even before the checks have ever been run. Defaults to none.
   */
  promises?: OpenPromiseRow[]
  comments?: RangeComment[]
  onRun: () => void
  onJump: (sectionId: string) => void
  /**
   * Apply the ONE correction a finding knows (ADR 0176). Given only for findings that
   * carry a `fix`, which is the small minority: most findings have no single correct
   * answer, and a button offering one would be inventing it. Absent — a bare mount with
   * no shell — no row shows the control, the same rule every other action here follows.
   */
  onFix?: (finding: CheckFinding) => void
  /**
   * Add the word a finding could not find in any list to the project's own names and
   * terms (ADR 0186). Given only for findings that carry `unknownWord`, which is the
   * spelling check and nothing else: every product that ships this route puts it on a
   * spelling flag and on no other kind, because a style flag is not answered by teaching
   * a checker a word (research/writers-own-words-dictionaries-and-glossaries.md §1).
   */
  onAddOwnWord?: (word: string) => void
  /**
   * Set a finding aside at one of its two scopes (ADR 0177). Given only where the shell
   * can store the judgement; absent — a bare mount with no document behind it — no row
   * offers it, the same rule `onFix` follows.
   */
  onIgnore?: (finding: CheckFinding, grain: FindingDismissalGrain) => void
  /**
   * The judgements already stored on the open document, newest last, exactly as core
   * holds them. Read straight from the document rather than derived from `findings`, so
   * the Ignored list is never a stale snapshot of a run: a judgement is visible the
   * moment it exists, and stays visible after the words it covered have gone.
   */
  dismissals?: readonly FindingDismissal[]
  /** Take one judgement back, named by `dismissalKey`. The finding returns at the next run. */
  onRestoreDismissal?: (key: string) => void
  onJumpComment?: (comment: RangeComment) => void
  sourceLinks?: MaterialPassageLink[]
  onJumpSourceLink?: (link: MaterialPassageLink) => void
  /**
   * Detached quote cards and on-screen text (ADR 0019) — the caller filters to
   * detached-only, the same convention `sourceLinks` already uses, so a card still
   * showing where it was marked never crowds this list (C-018).
   */
  screenNotes?: ScreenNote[]
  onJumpScreenNote?: (note: ScreenNote) => void
  /** Detached shot-list rows (ADR 0025 addendum) — the caller filters to detached-only,
   *  the same convention `screenNotes` uses, so an attached row never crowds this list. */
  shotRows?: ShotListRow[]
  onJumpShotRow?: (row: ShotListRow) => void
  /**
   * Structural search (ADR 0079, IDE-007) — "Hook sections with no linked Material",
   * a compound ROLE + CONDITION query over the manuscript's own sections, extending
   * this panel's own filter-chip shape rather than a second query surface. Every fact
   * it reads already exists (`Section.role`, a Material link, translation coverage);
   * the caller computes the two condition sets so this file stays a plain renderer,
   * the same layering every other Findings prop already follows. Optional — absent
   * when no document is open.
   */
  structuralSearch?: StructuralSearchData
  /**
   * Whether the manuscript is predominantly Arabic (`documentIsPredominantlyArabic`,
   * computed by the caller like every other fact here). It changes nothing about the
   * rows — it only turns on the standing line below the chips, because a writer working
   * in Arabic would otherwise read five checks finding nothing as five checks passing.
   */
  arabicManuscript?: boolean
  /**
   * Whether this project type's Findings read the whole job (ADR 0193) — resolved by the
   * caller from pack data, like every other fact here. It changes nothing about the rows;
   * it turns on the standing line saying the other documents are read as last saved,
   * which is the one thing a writer needs to know to read those three checks correctly.
   */
  readsWholeJob?: boolean
}

/** One section, as structural search needs it: its own name and its Format role. */
export interface StructuralSearchSection {
  id: string
  title: string
  role?: string
}

export interface StructuralSearchData {
  sections: readonly StructuralSearchSection[]
  format: Format | null
  /** Section ids with no linked Material passage anywhere in the manuscript. */
  noMaterialSectionIds: ReadonlySet<string>
  /** Section ids with prose but no translation in any added language (LANG-009). */
  noTranslationSectionIds: ReadonlySet<string>
}

/** The condition half of the query — a thin wrapper over data structural search's
 *  caller already computed, not a new "which sections lack X" computation each. */
type StructuralCondition = '' | 'no-material' | 'no-translation'

const CONDITION_LABEL: Record<Exclude<StructuralCondition, ''>, string> = {
  'no-material': 'No linked Material',
  'no-translation': 'No translation',
}

/**
 * Precedent: Notion's compound database filters (PROPERTY + CONDITION) and GitHub
 * code search's qualifier syntax — two independently documented shapes for narrowing
 * a plain search with named, typed qualifiers
 * (`docs/studio/research/derived-value-disclosure-and-command-effects.md` §5). Real
 * `<select>` elements rather than a hand-rolled combobox — the studio's own
 * `patterns.test.ts` rule of reaching for the platform control before describing one
 * with ARIA.
 */
function StructuralSearch({ data, onJump }: { data: StructuralSearchData; onJump: (sectionId: string) => void }) {
  const [role, setRole] = useState('')
  const [condition, setCondition] = useState<StructuralCondition>('')

  const roles = useMemo(() => {
    const seen = new Set<string>()
    for (const section of data.sections) if (section.role) seen.add(section.role)
    return [...seen]
  }, [data.sections])

  const active = role !== '' || condition !== ''
  const matches = useMemo(() => {
    if (!active) return []
    return data.sections.filter((section) => {
      if (role && section.role !== role) return false
      if (condition === 'no-material' && !data.noMaterialSectionIds.has(section.id)) return false
      if (condition === 'no-translation' && !data.noTranslationSectionIds.has(section.id)) return false
      return true
    })
  }, [data, role, condition, active])

  return (
    <div className="ed-findings-structural">
      <div className="ed-findings-structural-query" role="group" aria-label="Find sections by role and condition">
        <label className="w-label ed-findings-structural-field">
          Role
          <select
            className="ed-input ed-findings-structural-select"
            value={role}
            onChange={(event) => setRole(event.target.value)}
          >
            <option value="">Any role</option>
            {roles.map((r) => (
              <option key={r} value={r}>
                {roleLabel(r, data.format)}
              </option>
            ))}
          </select>
        </label>
        <label className="w-label ed-findings-structural-field">
          Condition
          <select
            className="ed-input ed-findings-structural-select"
            value={condition}
            onChange={(event) => setCondition(event.target.value as StructuralCondition)}
          >
            <option value="">Any condition</option>
            {(Object.keys(CONDITION_LABEL) as (keyof typeof CONDITION_LABEL)[]).map((id) => (
              <option key={id} value={id}>
                {CONDITION_LABEL[id]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {active &&
        (matches.length === 0 ? (
          <p className="w-empty ed-findings-empty">No sections match.</p>
        ) : (
          <ul className="ed-findings-list ed-findings-structural-list">
            {matches.map((section) => (
              <li key={section.id}>
                <button type="button" className="ed-findings-row" onClick={() => onJump(section.id)}>
                  <span className="w-stamp w-stamp--accent ed-findings-kind">
                    {section.role ? roleLabel(section.role, data.format) : 'Section'}
                  </span>
                  <Bidi className="w-value ed-findings-msg">{section.title || 'Untitled section'}</Bidi>
                </button>
              </li>
            ))}
          </ul>
        ))}
    </div>
  )
}

export function FindingsPanel({ findings, documentWord, promises = [], comments = [], sourceLinks = [], screenNotes = [], shotRows = [], dismissals = [], onRun, onJump, onFix, onAddOwnWord, onIgnore, onRestoreDismissal, onJumpComment, onJumpSourceLink, onJumpScreenNote, onJumpShotRow, structuralSearch, arabicManuscript = false, readsWholeJob = false }: FindingsPanelProps) {
  const [filter, setFilter] = useState<FindingCategory | 'all'>('all')

  const { counts, kinds } = useMemo(() => {
    const tally = new Map<FindingCategory, number>()
    if (promises.length > 0) tally.set(PROMISES, promises.length)
    if (comments.length > 0) tally.set(COMMENTS, comments.length)
    if (sourceLinks.length > 0) tally.set(SOURCE_LINKS, sourceLinks.length)
    if (screenNotes.length > 0) tally.set(SCREEN_NOTES, screenNotes.length)
    if (shotRows.length > 0) tally.set(SHOT_ROWS, shotRows.length)
    for (const f of findings ?? []) tally.set(f.check, (tally.get(f.check) ?? 0) + 1)
    if (dismissals.length > 0) tally.set(IGNORED, dismissals.length)
    return { counts: tally, kinds: CATEGORY_ORDER.filter((k) => tally.has(k)) }
  }, [findings, promises, comments, sourceLinks, screenNotes, shotRows, dismissals])

  // A filter whose kind has since gone (the writer fixed every one of them, then
  // re-ran) falls back to "all" — never an empty list with no way to read it.
  const active = filter !== 'all' && counts.has(filter) ? filter : 'all'
  const shownChecks = useMemo(
    () =>
      active === 'all'
        ? (findings ?? [])
        : active === PROMISES
          ? []
          : active === COMMENTS
            ? []
          : active === SOURCE_LINKS
            ? []
          : active === SCREEN_NOTES
            ? []
          : active === SHOT_ROWS
            ? []
          : active === IGNORED
            ? []
          : (findings ?? []).filter((f) => f.check === active),
    [findings, active],
  )
  const shownPromises = active === 'all' || active === PROMISES ? promises : []
  const shownComments = active === 'all' || active === COMMENTS ? comments : []
  const shownSourceLinks = active === 'all' || active === SOURCE_LINKS ? sourceLinks : []
  const shownScreenNotes = active === 'all' || active === SCREEN_NOTES ? screenNotes : []
  const shownShotRows = active === 'all' || active === SHOT_ROWS ? shotRows : []
  /*
   * The one list that is NOT also shown under "All", and the only asymmetry in this
   * panel's filter. A finding a writer has set aside is by definition not one of the
   * things asking to be looked at, so folding it back into the default view would undo
   * the judgement it records. It has its own chip, and that chip is where it lives.
   */
  const shownDismissals = active === IGNORED ? dismissals : []

  const total = (findings?.length ?? 0) + promises.length + comments.length + sourceLinks.length + screenNotes.length + shotRows.length
  const shownCount = shownChecks.length + shownPromises.length + shownComments.length + shownSourceLinks.length + shownScreenNotes.length + shownShotRows.length + shownDismissals.length

  return (
    <div className="ed-findings">
      <div className="ed-findings-bar">
        <span className="w-meta ed-findings-count">
          {findings === null && promises.length === 0 && comments.length === 0 && sourceLinks.length === 0 && screenNotes.length === 0 && shotRows.length === 0
            ? 'Not run yet'
            : total === 0
              ? 'Nothing flagged'
              : `${total} to look at`}
        </span>
        <button type="button" className="ed-control ed-control--accent ed-findings-run" onClick={onRun}>
          {findings === null ? 'Run' : 'Run again'}
        </button>
      </div>

      {structuralSearch && <StructuralSearch data={structuralSearch} onJump={onJump} />}

      {kinds.length > 0 && (
        <div className="ed-findings-filters" role="group" aria-label="Filter findings">
          <button
            type="button"
            className={cn('ed-chip', 'ed-findings-chip', active === 'all' && 'is-active')}
            aria-pressed={active === 'all'}
            onClick={() => setFilter('all')}
          >
            All
            <span className="w-meta ed-findings-chip-count">{total}</span>
          </button>
          {kinds.map((kind) => (
            <button
              key={kind}
              type="button"
              className={cn('ed-chip', 'ed-findings-chip', active === kind && 'is-active')}
              aria-pressed={active === kind}
              onClick={() => setFilter(kind)}
            >
              {categoryLabel(kind, findings ?? [])}
              <span className="w-meta ed-findings-chip-count">{counts.get(kind)}</span>
            </button>
          ))}
        </div>
      )}

      {/* The honest absence (ADR 0163). Three of the checks read English only, and they
          are the three whose subject is a published word list that only English has
          (`ENGLISH_ONLY_CHECKS` above names each one's evidence). Saying so is the
          difference between an empty list that means "clean" and an empty list that
          means "not looked at". */}
      {arabicManuscript ? (
        <p className="w-note ed-findings-note">
          {ENGLISH_ONLY_NOTE}
        </p>
      ) : null}

      {/* The second honest absence, the same shape and for the same reason (ADR 0193).
          Three of the checks read the WHOLE job, and the studio holds one document in
          memory at a time: the open one is read as it stands, and every other is read as
          it was last saved. A writer who renames a Pillar and reviews before saving would
          otherwise be told, flatly and wrongly, that nothing carries it. */}
      {readsWholeJob ? (
        <p className="w-note ed-findings-note">
          The other documents in this project are read as they were last saved.
        </p>
      ) : null}

      {findings === null && shownCount === 0 ? (
        <p className="w-empty ed-findings-empty">Run the writing checks to see what to look at.</p>
      ) : shownCount === 0 ? (
        <p className="w-empty ed-findings-empty">Nothing flagged. Clean pass.</p>
      ) : (
        <ul className="ed-findings-list">
          {/* The writer's own open promises come first: they are the only rows here
              that are not the app's observation but the writer's own note to self. */}
          {shownComments.map((comment) => (
            <li key={`comment-${comment.id}`}>
              <button type="button" className="ed-findings-row" onClick={() => onJumpComment?.(comment)}>
                <span className="w-stamp w-stamp--accent ed-findings-kind">{categoryLabel(COMMENTS)}</span>
                <Bidi className="w-value ed-findings-msg">{comment.body}</Bidi>
                <Bidi className="w-meta ed-findings-snippet">“{comment.anchor.quote}”</Bidi>
                <span className="w-meta ed-findings-where">{comment.anchor.state === 'attached' ? 'Open comment' : 'Detached comment'}</span>
              </button>
            </li>
          ))}
          {shownSourceLinks.map((link) => {
            const detached = [
              link.material.state === 'detached' ? 'source' : '',
              link.manuscript.state === 'detached' ? 'manuscript' : '',
            ].filter(Boolean).join(' and ')
            return (
              <li key={`source-link-${link.id}`}>
                <button type="button" className="ed-findings-row" onClick={() => onJumpSourceLink?.(link)}>
                  <span className="w-stamp w-stamp--accent ed-findings-kind">{categoryLabel(SOURCE_LINKS)}</span>
                  <Bidi className="w-value ed-findings-msg">{detached} endpoint detached</Bidi>
                  <Bidi className="w-meta ed-findings-snippet">“{link.material.quote}” ↔ “{link.manuscript.quote}”</Bidi>
                  <span className="w-meta ed-findings-where">Link recorded; source not checked</span>
                </button>
              </li>
            )
          })}
          {shownScreenNotes.map((note) => (
            <li key={`screen-note-${note.id}`}>
              <button type="button" className="ed-findings-row" onClick={() => onJumpScreenNote?.(note)}>
                <span className="w-stamp w-stamp--accent ed-findings-kind">{categoryLabel(SCREEN_NOTES)}</span>
                <Bidi className="w-value ed-findings-msg">{screenNoteKindLabel(note.kind)} detached</Bidi>
                <Bidi className="w-meta ed-findings-snippet">“{note.anchor.quote}”</Bidi>
                <span className="w-meta ed-findings-where">These words are no longer in the {documentWord}</span>
              </button>
            </li>
          ))}
          {shownShotRows.map((row) => (
            <li key={`shot-row-${row.id}`}>
              <button type="button" className="ed-findings-row" onClick={() => onJumpShotRow?.(row)}>
                <span className="w-stamp w-stamp--accent ed-findings-kind">{categoryLabel(SHOT_ROWS)}</span>
                <Bidi className="w-value ed-findings-msg">Shot-list row detached</Bidi>
                <Bidi className="w-meta ed-findings-snippet">“{row.passage}”</Bidi>
                <span className="w-meta ed-findings-where">These words are no longer in the {documentWord}</span>
              </button>
            </li>
          ))}
          {shownPromises.map((promise) => (
            <li key={`promise-${promise.id}`}>
              <button
                type="button"
                className="ed-findings-row"
                onClick={() => onJump(promise.sectionId)}
              >
                <span className="w-stamp w-stamp--accent ed-findings-kind">Promises</span>
                <Bidi className="w-value ed-findings-msg">
                  Open promise — nothing is marked as its payoff yet.
                </Bidi>
                <Bidi className="w-meta ed-findings-snippet">
                  {promise.text ? `“${promise.text}”` : ''}
                </Bidi>
                <Bidi className="w-meta ed-findings-where">
                  {promise.sectionTitle || 'Untitled section'}
                </Bidi>
              </button>
            </li>
          ))}
          {shownChecks.map((f, i) => (
            <li key={`${f.check}-${f.sectionId}-${i}`} className="ed-findings-item">
              <button
                type="button"
                className="ed-findings-row"
                onClick={() => onJump(f.sectionId)}
              >
                <span className="w-stamp w-stamp--accent ed-findings-kind">
                  {PACK_NAMED_CHECKS.includes(f.check) ? f.label : CHECK_LABELS[f.check]}
                </span>
                <Bidi className="w-value ed-findings-msg">{f.message}</Bidi>
                {f.snippet ? (
                  <Bidi className="w-meta ed-findings-snippet">“{f.snippet}”</Bidi>
                ) : (
                  <span className="w-meta ed-findings-snippet" />
                )}
                <Bidi className="w-meta ed-findings-where">
                  {f.sectionTitle || 'Untitled section'}
                </Bidi>
              </button>
              {/* THE ONE CORRECTION, WHERE THERE IS ONE (ADR 0176). A cell of its own on
                  EVERY check row, empty where the finding knows no fix — so the control
                  holds one place down the list the way the four columns beside it do,
                  and a row without one is visibly a row without one. That distinction is
                  Word's Accessibility Checker, which draws its Recommended Actions
                  control only where an action really exists; VS Code's Problems panel is
                  the negative precedent, on record as showing nothing at all about which
                  rows have a Quick Fix (research/fix-from-a-findings-list.md). */}
              {onFix && f.fix ? (
                <FixButton finding={f} onFix={onFix} />
              ) : (
                <span className="ed-findings-fix-slot" />
              )}
              {/* AND EVERY ANSWER THAT CHANGES NO WORDS (ADR 0177, ADR 0186). One cell of
                  its own beside the fix, on every check row, because unlike a correction
                  there is no finding a person cannot judge — a fix is only offered where
                  one is a fact, and setting a finding aside is always the writer's to do. */}
              <FindingAnswers finding={f} onIgnore={onIgnore} onAddOwnWord={onAddOwnWord} />
            </li>
          ))}
          {/* WHAT WAS SET ASIDE, AND THE WAY BACK (ADR 0177). These rows are the stored
              judgements themselves, not findings — so one whose words have since been
              rewritten is still listed and still removable, rather than becoming a record
              nobody can see or reach. The row does not jump: the words it names may no
              longer be anywhere in the piece. */}
          {shownDismissals.map((dismissal) => {
            const key = dismissalKey(dismissal)
            return (
              <li key={`dismissal-${key}`} className="ed-findings-item">
                <span className="ed-findings-row ed-findings-row--static">
                  <span className="w-stamp w-stamp--accent ed-findings-kind">{CHECK_LABELS[dismissal.check]}</span>
                  <Bidi className="w-value ed-findings-msg">{dismissalScope(dismissal)}</Bidi>
                  {dismissal.text ? (
                    <Bidi className="w-meta ed-findings-snippet">“{dismissal.text}”</Bidi>
                  ) : (
                    <span className="w-meta ed-findings-snippet" />
                  )}
                  <span className="w-meta ed-findings-where" />
                </span>
                <span className="ed-findings-fix-slot" />
                <span className="ed-findings-actions">
                  {onRestoreDismissal ? (
                    <button
                      type="button"
                      className="ed-control ed-findings-ignore-btn"
                      aria-label={`Restore this ignored ${CHECK_LABELS[dismissal.check]} finding`}
                      onClick={() => onRestoreDismissal(key)}
                    >
                      Restore
                    </button>
                  ) : null}
                </span>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
