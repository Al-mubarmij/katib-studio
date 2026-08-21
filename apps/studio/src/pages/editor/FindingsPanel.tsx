import { useMemo, useState } from 'react'
import { type CheckFinding, type CheckId, type MaterialPassageLink, type RangeComment, type ScreenNote, type ShotListRow } from '@katib/core'
import { Bidi, cn } from '@katib/ui'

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
 */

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

/** What the filter chips select: one check, the promises, or everything. */
type FindingCategory =
  | CheckId | typeof PROMISES | typeof COMMENTS | typeof SOURCE_LINKS | typeof SCREEN_NOTES | typeof SHOT_ROWS

/** Short, plain names for the kinds. The internal check ids never render. */
const CHECK_LABELS: Record<CheckId, string> = {
  filler: 'Filler',
  echo: 'Echoes',
  cliche: 'Clichés',
  'filter-word': 'Filter words',
  number: 'Numbers',
  'weak-opening': 'Weak openings',
  coverage: 'Coverage',
}

/** The chip order — declaration order of the labels above, promises first. */
const CHECK_ORDER = Object.keys(CHECK_LABELS) as CheckId[]
const CATEGORY_ORDER: FindingCategory[] = [COMMENTS, SCREEN_NOTES, SHOT_ROWS, SOURCE_LINKS, PROMISES, ...CHECK_ORDER]

const categoryLabel = (category: FindingCategory): string =>
  category === PROMISES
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

/**
 * How one anchored record is worded as a single row line — the canvas's click chooser
 * reads THIS (ADR 0054), so a record can never be worded one way in Findings and
 * another way in the menu over the page. Nothing here is new: the kind words are
 * `categoryLabel`'s own (the chips and the row stamps below), the quote wears the same
 * `“…”` the snippet line wears, and the joiner is the studio's standing em-dash voice
 * ("Imported — source trail unknown", "Detached — the original words…").
 */
export function anchoredRecordRowLabel(
  kind: 'comment' | 'sourceLink' | 'screenNote' | 'shotRow',
  quote: string,
): string {
  const category =
    kind === 'comment'
      ? COMMENTS
      : kind === 'sourceLink'
        ? SOURCE_LINKS
        : kind === 'screenNote'
          ? SCREEN_NOTES
          : SHOT_ROWS
  return `${categoryLabel(category)} — “${quote}”`
}

interface FindingsPanelProps {
  /** null until the checks have been run at least once for this view. */
  findings: CheckFinding[] | null
  /**
   * The open promises. Not a check — the writer's own marks — so they are always
   * listed, even before the checks have ever been run. Defaults to none.
   */
  promises?: OpenPromiseRow[]
  comments?: RangeComment[]
  onRun: () => void
  onJump: (sectionId: string) => void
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
}

export function FindingsPanel({ findings, promises = [], comments = [], sourceLinks = [], screenNotes = [], shotRows = [], onRun, onJump, onJumpComment, onJumpSourceLink, onJumpScreenNote, onJumpShotRow }: FindingsPanelProps) {
  const [filter, setFilter] = useState<FindingCategory | 'all'>('all')

  const { counts, kinds } = useMemo(() => {
    const tally = new Map<FindingCategory, number>()
    if (promises.length > 0) tally.set(PROMISES, promises.length)
    if (comments.length > 0) tally.set(COMMENTS, comments.length)
    if (sourceLinks.length > 0) tally.set(SOURCE_LINKS, sourceLinks.length)
    if (screenNotes.length > 0) tally.set(SCREEN_NOTES, screenNotes.length)
    if (shotRows.length > 0) tally.set(SHOT_ROWS, shotRows.length)
    for (const f of findings ?? []) tally.set(f.check, (tally.get(f.check) ?? 0) + 1)
    return { counts: tally, kinds: CATEGORY_ORDER.filter((k) => tally.has(k)) }
  }, [findings, promises, comments, sourceLinks, screenNotes, shotRows])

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
          : (findings ?? []).filter((f) => f.check === active),
    [findings, active],
  )
  const shownPromises = active === 'all' || active === PROMISES ? promises : []
  const shownComments = active === 'all' || active === COMMENTS ? comments : []
  const shownSourceLinks = active === 'all' || active === SOURCE_LINKS ? sourceLinks : []
  const shownScreenNotes = active === 'all' || active === SCREEN_NOTES ? screenNotes : []
  const shownShotRows = active === 'all' || active === SHOT_ROWS ? shotRows : []

  const total = (findings?.length ?? 0) + promises.length + comments.length + sourceLinks.length + screenNotes.length + shotRows.length
  const shownCount = shownChecks.length + shownPromises.length + shownComments.length + shownSourceLinks.length + shownScreenNotes.length + shownShotRows.length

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
              {categoryLabel(kind)}
              <span className="w-meta ed-findings-chip-count">{counts.get(kind)}</span>
            </button>
          ))}
        </div>
      )}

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
                <span className="w-meta ed-findings-where">These words are no longer in the script</span>
              </button>
            </li>
          ))}
          {shownShotRows.map((row) => (
            <li key={`shot-row-${row.id}`}>
              <button type="button" className="ed-findings-row" onClick={() => onJumpShotRow?.(row)}>
                <span className="w-stamp w-stamp--accent ed-findings-kind">{categoryLabel(SHOT_ROWS)}</span>
                <Bidi className="w-value ed-findings-msg">Shot-list row detached</Bidi>
                <Bidi className="w-meta ed-findings-snippet">“{row.passage}”</Bidi>
                <span className="w-meta ed-findings-where">These words are no longer in the script</span>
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
            <li key={`${f.check}-${f.sectionId}-${i}`}>
              <button
                type="button"
                className="ed-findings-row"
                onClick={() => onJump(f.sectionId)}
              >
                <span className="w-stamp w-stamp--accent ed-findings-kind">{CHECK_LABELS[f.check]}</span>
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
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
