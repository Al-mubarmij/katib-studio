import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from 'react'
import {
  anchorForSection,
  capCount,
  capSentence,
  clockTempos,
  countWords,
  cutTakesFor,
  documentThreads,
  findLaneCarriers,
  projectIdOf,
  projectTypeIdOf,
  sourceRoleLabelFor,
  type LaneCarrier,
  formatChapterStamp,
  formatFrontTime,
  formatMinutes,
  formatHeldSeconds,
  handoffNoteOf,
  hasHandoffNote,
  heldBeatIntegrity,
  heldBeatsForSection,
  formatTwoClocks,
  isSpokenSurface,
  statesAPace,
  readingClockMethod,
  lostTakes,
  orderedTakesFor,
  sectionFrontTimeSeconds,
  MAX_TARGET_MINUTES,
  MAX_TARGET_WPM,
  MIN_TARGET_WPM,
  openPromises,
  paceBasis,
  paidOffPromises,
  promisesSetUpIn,
  runtimeMinutesForText,
  runtimeTargetOf,
  sectionsWithThread,
  setTargetMinutes,
  setTargetWpm,
  speakingClockBasis,
  takePreview,
  targetMethod,
  targetReadout,
  toggleSectionThread,
  twoClocksMethod,
  type DocStatus,
  type Format,
  type HeldBeat,
  type MaterialPassageLink,
  type RangeComment,
  type Section,
  keptPromisesOf,
  type KeptPromise,
  type StoryPromise,
  type StudioDocument,
  type Take,
} from '@katib/core'
import { ladderFor, projectTypeFor } from '@katib/packs'
import { Bidi } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { useAutoGrow } from '@/shared/autoGrow'
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  PencilIcon,
  PlusIcon,
  TrashIcon,
} from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import { BoundedList } from './BoundedList'
import { ChipRadioGroup } from './ChipRadioGroup'
import { ContextMenu } from './ContextMenu'
import { type MenuBarAction, type MenuBarItem } from './MenuBar'
import { startPulse } from './pulse'
import { RUNTIME_TARGET_LABEL } from './RuntimeTargetPointer'
import { type CanvasBodySelection } from './canvas/useProseCanvas'
import './takes.css'
import './clips.css'
import './promises.css'
import { usePreferences } from '@/features/preferences/PreferencesProvider'

/**
 * The Inspector tab — the context-sensitive Properties body (the After Effects
 * "Properties" / Premiere "Effect Controls" convention). It reads the SELECTED
 * section (the writer's caret/last deliberate pick — not the scroll position) and
 * shows plain, labelled facts about it, then the whole-document overview beneath.
 * No scores, no colour verdicts (ADR 0004) — every value is an honest, labelled proxy.
 *
 * Precedent: research/inspector-and-properties-panels.md — After Effects' Properties
 * panel and Premiere's Effect Controls, the stacked collapsible selection-driven form
 * this tab transcribes. Extended by ADR 0140 to
 * research/alternate-versions-and-takes-across-tools.md, and by ADR 0194 to
 * research/copywriting-studio-features.md (its 2026-09-04 addendum), for the two fields
 * an option carries: Ditto's Variants ship a writer-authored `variant_name` beside a
 * `variant_description`, and no product in four tool families offers a closed list of
 * "kinds" to tag an alternate with — which is why there is a name here and no picker.
 * The earlier entry stands for two of this tab's forms:
 * the Takes card's "1 of 4" switcher (Final Draft's Alternate Dialogue indicator — an
 * "x of y" that opens a menu of every alternate, never a stack of visible rows) and the
 * timestamp-first version label (Scrivener's Snapshots, which label a version by WHEN,
 * with the writer's own words secondary and never the section's text repeated back).
 * Extended again (register row 49) to research/annotated-text-interaction.md's Held
 * Beat addendum, for the Held Beats card's own BoundedList adoption (the same "tucked
 * summary plus expand on demand" ADR 0140 already grounds), and to
 * research/icon-systems.md's Held Beats + Takes icon census section, for the card's
 * worded control buttons becoming icon buttons named on hover. Extended again (ADR 0140
 * addendum, register row 47) to research/alternate-versions-and-takes-across-tools.md's
 * Part 3: the Takes switcher's Previous/Next arrows, Final Draft's own anatomy
 * transcribed exactly (two first-party sources) rather than the earlier deliberate
 * omission. Extended once more by ADR 0224 for the "Carried in" card, and this one
 * extends the line with a checked ABSENCE rather than a form: reference/c0-grounding-2026-09-11.md
 * §6 found no corpus entry for a list of what an edit will touch, and the pass that went
 * looking, research/where-used-lists-before-an-edit.md, read JetBrains' Find Usages and
 * Sanity's references and found the PLACEMENT published and the row not. So the card takes
 * from them only what they state — docked beside the work, bounded, rows you go to — and
 * its row is built from the studio's own words (ADR 0193's keyword).
 */
interface InspectorTabProps {
  /** The selected section (caret/binder pick, scroll as fallback), or null. */
  section: Section | null
  format: Format | null
  status: DocStatus
  /** The document's status choices, in order — a labelled value, no colour (ADR 0004). */
  statuses: readonly DocStatus[]
  /** Set the document status (the same explicit action the toolbar used to hold). */
  onSetStatus: (status: DocStatus) => void
  /** The document-wide length readout (already Format-aware). */
  readout: string
  createdAt: string
  updatedAt: string
  /** Speaking/reading tempo for the per-section runtime proxy. */
  tempo: number
  heldBeatComposerOpen?: boolean
  onHeldBeatComposerOpenChange?: (open: boolean) => void
  onRequestAddHeldBeat?: () => void
  /**
   * The canvas's Held Beat badge was pressed (register row 49): light this section's
   * Held Beats card, opening it first if the writer had collapsed it. The card lights
   * itself (`HeldBeatsGroup` reads this as a prop and reports back through
   * `onHeldBeatsRevealed`), the same self-lighting shape `revealComment`/
   * `revealSourceLink` below already use.
   */
  revealHeldBeats?: { sectionId: string; token: number } | null
  onHeldBeatsRevealed?: () => void
  commentSelection?: CanvasBodySelection | null
  onCommentSelectionChange?: (selection: CanvasBodySelection | null) => void
  onJumpPassage?: (link: MaterialPassageLink) => void
  onJumpSourcePassage?: (link: MaterialPassageLink) => void
  /** Jump the manuscript to another section — the Keywords card's click-through to
   *  every section a keyword is on (ADR 0079, IDE-001/002), the studio's one jump
   *  mechanism (`locateSection`). */
  onJumpToSection?: (sectionId: string) => void
  onRepinManuscriptPassage?: (linkId: string, sectionId: string, start: number, end: number) => void
  passageSelection?: CanvasBodySelection | null
  /**
   * Light one comment card / source-link row (ADR 0054): the writer clicked its marked
   * range in the manuscript, so its card scrolls into view and takes the jump-pulse —
   * Word's anchor→card emphasis, in this studio's own pulse voice. The token makes a
   * repeat click light it again; `onRevealed` reports the card has lit.
   */
  revealComment?: { id: string; token: number } | null
  onCommentRevealed?: () => void
  revealSourceLink?: { id: string; token: number } | null
  onSourceLinkRevealed?: () => void
  /**
   * The per-section note this project's hand-off recipe declares (ADR 0195), or nothing
   * when it declares none — in which case the dock shows no such card at all. Threaded
   * down rather than read here, because the recipe is the project's, not the section's.
   */
  sectionNote?: { label: string; blurb: string; hint: string }
}

const capitalize = (s: string): string => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s)

/** Title-case a hyphenated internal id ('cold-open' -> 'Cold Open') — the fallback
    for a role that has no Format-defined label. */
const titleCase = (s: string): string =>
  s
    .split('-')
    .filter(Boolean)
    .map(capitalize)
    .join(' ')

/**
 * A section's `role` is the internal slot id from the Format's structure
 * template (e.g. 'hook', 'cold-open') — never fit to show a writer as-is. Look
 * up the Format's own human label for that slot; if the Format is missing or the
 * role isn't one of its slots, fall back to title-casing the id rather than ever
 * rendering the raw lowercase value.
 *
 * Exported because the manuscript's section marker needs the very same answer:
 * it only shows the role marker when the writer's title says something DIFFERENT
 * from it (see `ProseCanvas`), and "different" can only be judged against the
 * human label, never the raw id.
 */
export const roleLabel = (role: string, format: Format | null): string =>
  format?.structureTemplate.find((slot) => slot.role === role)?.label ?? titleCase(role)

/**
 * The selected section's lane assignment. This is the same familiar tag control the
 * writing page used before ADR 0014 made the manuscript one editor document: removable
 * chips plus a quiet input backed by the document's existing threads. Selection-owned
 * section facts belong in Properties (ADR 0013), and `setSectionThreads` keeps each
 * change on the ordinary provider undo stack.
 */
export interface ThreadsCardProps {
  section: Section
  suggestions: readonly string[]
  onSetThreads: (sectionId: string, threads: string[]) => void
  /**
   * Every section carrying a given keyword, for the click-through this card did not
   * have (ADR 0079, IDE-001/002): a `suggestions` prop already implies a document-wide
   * aggregation exists (it does — `documentThreads`), so this is the reverse of that
   * same fact, reused rather than a second index. Optional so a caller with no
   * document context (or a test) keeps the plain, non-interactive chip.
   */
  sectionsForThread?: (thread: string) => { id: string; title: string }[]
  /** Jump the manuscript to one of those sections — the studio's ONE jump mechanism
   *  (`locateSection`, ADR 0041 rule 5), threaded down like `onJumpPassage` above it. */
  onJumpToSection?: (sectionId: string) => void
}

export function ThreadsCard({
  section,
  suggestions,
  onSetThreads,
  sectionsForThread,
  onJumpToSection,
}: ThreadsCardProps) {
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const addRef = useRef<HTMLInputElement>(null)
  // Click a keyword's own name to see every section it's on — the shipped multi-record
  // chooser (`ContextMenu`, ADR 0054), reused directly rather than a second one built
  // for this one caller.
  const [threadMenu, setThreadMenu] = useState<{ thread: string; x: number; y: number } | null>(null)
  const canJump = sectionsForThread !== undefined && onJumpToSection !== undefined

  useEffect(() => {
    if (adding) addRef.current?.focus()
  }, [adding])

  const threads = section.threads ?? []
  const label = section.title || 'Untitled section'
  const listId = `ed-threads-${section.id}`

  const removeThread = (thread: string): void => {
    onSetThreads(section.id, toggleSectionThread(section, thread).threads ?? [])
  }

  const commitDraft = (): void => {
    const value = draft.trim()
    setDraft('')
    setAdding(false)
    if (!value || threads.includes(value)) return
    onSetThreads(section.id, toggleSectionThread(section, value).threads ?? [])
  }

  /**
   * THIS ONE KEEPS ITS OWN ENTER, AND THAT IS THE RESEARCHED ANSWER (F4).
   *
   * F4 set out to remove four hand-rolled "Enter commits this field" handlers. Three
   * of them were genuine copies and are gone — the version rename now uses
   * `useInlineRename`, the project bar uses the hook's own key handler, and "Lock
   * draft" is a real `<form>`, which is what HTML has always done for a field plus a
   * button. This one is NOT the same shape, and a first attempt that made it a form
   * too was wrong.
   *
   * A field with a suggestion list is a COMBOBOX, and in that pattern Enter belongs to
   * the list: WAI-ARIA's APG combobox pattern gives Enter the job of accepting the
   * highlighted suggestion, and every tag/chip input works the same way — Semrush's
   * `InputTags` spec, for one, states plainly that typed text becomes a tag on Enter,
   * Tab, Shift+Tab, blur or a punctuation separator. This field has a `<datalist>` of
   * the document's existing keywords, so it IS that control. Implicit form submission
   * would be competing with the suggestion popup for the same key.
   *
   * So Enter and Escape are handled here on purpose, and the reason is written down so
   * the next pass does not "tidy" it into a form again.
   */
  const onDraftKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitDraft()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      setDraft('')
      setAdding(false)
    }
  }

  return (
    <section className="ed-insp-card" aria-label="Keywords">
      <h3 className="w-card-title ed-insp-card-title">Keywords</h3>
      <div className="ed-threads">
        {threads.map((thread) =>
          canJump ? (
            <span key={thread} className="ed-chip ed-thread">
              <button
                type="button"
                className="ed-thread-label"
                dir="auto"
                aria-haspopup="menu"
                aria-expanded={threadMenu?.thread === thread}
                onClick={(event) => setThreadMenu({ thread, x: event.clientX, y: event.clientY })}
              >
                {thread}
              </button>
              <button
                type="button"
                className="ed-thread-remove"
                aria-label={`Remove keyword ${thread} from ${label}`}
                onClick={() => removeThread(thread)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </span>
          ) : (
            <span key={thread} className="ed-chip ed-thread">
              <span className="ed-thread-label" dir="auto">
                {thread}
              </span>
              <button
                type="button"
                className="ed-thread-remove"
                aria-label={`Remove keyword ${thread} from ${label}`}
                onClick={() => removeThread(thread)}
              >
                <span aria-hidden="true">×</span>
              </button>
            </span>
          ),
        )}
        {adding ? (
          <span className="ed-thread-add">
            <input
              ref={addRef}
              className="ed-chip ed-thread-input"
              list={listId}
              value={draft}
              dir="auto"
              placeholder="Keyword…"
              aria-label={`Add a keyword to ${label}`}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={onDraftKeyDown}
              onBlur={commitDraft}
            />
            <datalist id={listId}>
              {suggestions.map((thread) => (
                <option key={thread} value={thread} />
              ))}
            </datalist>
          </span>
        ) : (
          <button
            type="button"
            className="ed-chip ed-chip--ghost ed-thread-plus"
            aria-label={`Add a keyword to ${label}`}
            onClick={() => setAdding(true)}
          >
            + keyword
          </button>
        )}
      </div>
      {threadMenu && sectionsForThread && onJumpToSection ? (
        <ContextMenu
          label={`Sections tagged “${threadMenu.thread}”`}
          x={threadMenu.x}
          y={threadMenu.y}
          onClose={() => setThreadMenu(null)}
          items={sectionsForThread(threadMenu.thread).map(
            (target): MenuBarAction => ({
              kind: 'action',
              id: target.id,
              label: target.title,
              run: () => onJumpToSection(target.id),
            }),
          )}
        />
      ) : null}
    </section>
  )
}

export function ThreadsGroup({
  section,
  onJumpToSection,
}: {
  section: Section | null
  /** Threaded from `EditorPage`'s one jump mechanism (ADR 0079) — see `InspectorTabProps`. */
  onJumpToSection?: (sectionId: string) => void
}) {
  const { activeDocument, activeFormat, setSectionThreads } = useStudio()
  // Capability follows the format (ADR 0149 phase 2b): short-video omits the Threads
  // lane, so the group is hidden there rather than acting on a format without it.
  if (!section || !activeDocument || activeFormat?.timelineLanes.includes('threads') !== true) return null
  return (
    <ThreadsCard
      section={section}
      suggestions={documentThreads(activeDocument)}
      onSetThreads={setSectionThreads}
      sectionsForThread={(thread) =>
        sectionsWithThread(activeDocument, thread).map((s) => ({
          id: s.id,
          title: s.title || 'Untitled section',
        }))
      }
      onJumpToSection={onJumpToSection}
    />
  )
}

function shortCommentText(value: string, max = 48): string {
  const compact = value.replace(/\s+/g, ' ').trim()
  return compact.length > max ? `${compact.slice(0, max)}…` : compact
}

/**
 * How far a bounded list has to open so the row being REVEALED is actually rendered
 * (ADR 0140) — the one seam where the Inspector's list bound meets the manuscript's
 * click-the-mark route (ADR 0054).
 *
 * It LATCHES, and that is the whole point: the page clears `reveal` the instant the card
 * reports itself lit, so a floor read live would drop the row out of the list in the same
 * breath as its own pulse. It resets when the selected section changes, so the bound does
 * not stay wide open for a card nobody is looking at any more.
 *
 * It is a REF advanced during render rather than state advanced in an effect, and the
 * reason is exact: state would arrive one commit late, the reveal effect would run
 * against a list that does not hold the row yet, and re-running it after the floor moved
 * lit the card TWICE (found by the ADR 0054 reveal tests). Advancing a monotone cache
 * during render is idempotent — a re-render that is thrown away costs, at worst, two more
 * rows on screen.
 */
function useRevealFloor(sectionId: string | undefined, revealIndex: number): number {
  const floor = useRef(0)
  const forSection = useRef(sectionId)
  if (forSection.current !== sectionId) {
    forSection.current = sectionId
    floor.current = 0
  }
  if (revealIndex + 1 > floor.current) floor.current = revealIndex + 1
  return floor.current
}

function CommentCard({
  comment,
  index,
  onRemove,
}: {
  comment: RangeComment
  index: number
  onRemove: () => void
}) {
  const { editRangeComment, resolveRangeComment, reopenRangeComment } = useStudio()
  const [editBody, setEditBody] = useState(comment.body)
  const sourceBodyRef = useRef(comment.body)
  const fieldRef = useRef<HTMLTextAreaElement>(null)
  const quote = shortCommentText(comment.anchor.quote)
  const body = shortCommentText(comment.body)
  const accessibleSubject = `comment ${index + 1} on “${quote}”: ${body}`

  useEffect(() => {
    sourceBodyRef.current = comment.body
    setEditBody(comment.body)
  }, [comment.body, comment.updatedAt])

  // LEGIBLE, NOT CRAMPED (owner register row 38): this field used to hold a fixed
  // ~4rem well, so a long comment had to be manually dragged open (or scrolled inside
  // a tiny box) to read. `useAutoGrow` is the SAME shared mechanism
  // `MaterialReader.tsx`'s reading body already uses for the identical problem — the
  // field grows to its real content height instead, so a long comment reads at its
  // full length the moment its card is open, not a second growth mechanism invented
  // for this one field.
  useAutoGrow(fieldRef, [editBody])

  const commitBody = (): void => {
    const trimmed = editBody.trim()
    if (!trimmed) {
      setEditBody(sourceBodyRef.current)
      return
    }
    if (trimmed !== sourceBodyRef.current) editRangeComment(comment.id, trimmed)
  }

  return (
    <article
      className="ed-comment"
      data-comment-id={comment.id}
      aria-label={`${comment.state} ${accessibleSubject}`}
    >
      {/* Open/Resolved dropped (owner register row 39): the Resolve/Reopen button pair
          below already says which one this is, and the article's own aria-label
          carries `comment.state` for assistive tech. Attached/Detached stays — it is
          the only place on screen that fact appears at all (ADR 0004: an honest value,
          not an echo). */}
      <div className="w-meta ed-comment-status">
        {comment.anchor.state === 'attached' ? 'Attached' : 'Detached — the original words no longer have one clear place'}
      </div>
      <Bidi className="w-prose ed-comment-quote">“{comment.anchor.quote}”</Bidi>
      <textarea
        ref={fieldRef}
        className="ed-input"
        dir="auto"
        aria-label={`Edit ${accessibleSubject}`}
        value={editBody}
        onChange={(event) => setEditBody(event.target.value)}
        onBlur={commitBody}
      />
      <div className="ed-comment-actions">
        {comment.state === 'open' ? (
          <button type="button" aria-label={`Resolve ${accessibleSubject}`} onClick={() => resolveRangeComment(comment.id)}>Resolve</button>
        ) : (
          <button type="button" aria-label={`Reopen ${accessibleSubject}`} onClick={() => reopenRangeComment(comment.id)}>Reopen</button>
        )}
        <button type="button" aria-label={`Remove ${accessibleSubject}`} onClick={onRemove}>Remove</button>
      </div>
    </article>
  )
}

export function CommentsGroup({
  section,
  selection,
  onSelectionChange,
  reveal = null,
  onRevealed,
}: {
  section: Section | null
  selection: CanvasBodySelection | null
  onSelectionChange: (selection: CanvasBodySelection | null) => void
  /** Light this comment's card — the clicked mark's way in (ADR 0054). */
  reveal?: { id: string; token: number } | null
  onRevealed?: () => void
}) {
  const { activeDocument, addRangeComment, removeRangeComment } = useStudio()
  /**
   * THE DRAFT BELONGS TO THE WORDS, NOT TO THE PANEL (F4, C-038).
   *
   * It used to be one `useState('')` on this card. The composer only renders while a
   * selection is live, so anything typed and then interrupted — clicking into the
   * page, opening another section, any route out that is not Add or Cancel — simply
   * stopped being rendered. Worse, the text SURVIVED in this card's state and would
   * reappear over a different selection, so a comment typed about one line could be
   * posted against another.
   *
   * Keyed by the selection it was typed about, both problems go: the composer can only
   * ever show the text meant for the words in hand, and coming back to those same
   * words brings the typing back. This is the per-thread draft every messaging and
   * review tool keeps (Gmail, GitHub's review comments, Slack).
   *
   * Explicit Cancel still discards, and should: that is the writer saying so. Only the
   * accidental routes are protected. NOT COVERED, and named rather than implied: the
   * map lives in this component, so it does not survive closing the document — that
   * would need real storage and is a bigger question than this fix.
   */
  const [drafts, setDrafts] = useState<ReadonlyMap<string, string>>(() => new Map())
  const draftKey = selection ? `${selection.sectionId}:${selection.start}:${selection.end}` : null
  const draft = draftKey === null ? '' : (drafts.get(draftKey) ?? '')
  const setDraft = (text: string): void => {
    if (draftKey === null) return
    setDrafts((previous) => {
      const next = new Map(previous)
      if (text) next.set(draftKey, text)
      else next.delete(draftKey)
      return next
    })
  }
  const forgetDraft = (): void => {
    if (draftKey === null) return
    setDrafts((previous) => {
      if (!previous.has(draftKey)) return previous
      const next = new Map(previous)
      next.delete(draftKey)
      return next
    })
  }
  const groupRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const composeFormRef = useRef<HTMLFormElement>(null)
  const composeFieldRef = useRef<HTMLTextAreaElement>(null)
  const pendingRemovalFocusRef = useRef<string | null | undefined>(undefined)
  const comments = useMemo(
    () => (activeDocument?.comments ?? []).filter((comment) => comment.anchor.sectionId === section?.id),
    [activeDocument?.comments, section?.id],
  )
  // Same legibility fix as `CommentCard`'s own field (owner register row 38): a long
  // draft grows the well instead of hiding behind a scrollbar the writer has to find.
  useAutoGrow(composeFieldRef, [draft])
  const revealFloor = useRevealFloor(
    section?.id,
    reveal ? comments.findIndex((comment) => comment.id === reveal.id) : -1,
  )
  const commit = (event: FormEvent) => {
    event.preventDefault()
    if (!selection || !draft.trim()) return
    addRangeComment(selection.sectionId, selection.start, selection.end, draft)
    forgetDraft()
    onSelectionChange(null)
  }
  useEffect(() => {
    const targetId = pendingRemovalFocusRef.current
    if (targetId === undefined) return
    pendingRemovalFocusRef.current = undefined
    // The neighbour a removal hands focus to may be past the list's bound and therefore
    // not rendered (ADR 0140). The card's own heading is the honest fallback — never
    // `<body>`, which is where an un-found row would have stranded the keyboard.
    const next =
      targetId === null
        ? null
        : ([...(groupRef.current?.querySelectorAll<HTMLElement>('[data-comment-id]') ?? [])]
            .find((item) => item.dataset.commentId === targetId)
            ?.querySelector<HTMLTextAreaElement>('textarea') ?? null)
    if (next) next.focus()
    else headingRef.current?.focus()
  }, [comments])

  const removeAt = (comment: RangeComment, index: number): void => {
    pendingRemovalFocusRef.current = comments[index + 1]?.id ?? comments[index - 1]?.id ?? null
    removeRangeComment(comment.id)
  }

  /**
   * THE CARD LIGHTS UP when its marked range is clicked (ADR 0054 §5) — Word's
   * anchor→card emphasis, Scrivener's "the relevant comment is highlighted", drawn in
   * this studio's ONE jump-pulse voice (`pulse.ts`) rather than an animation of its
   * own. Scroll first, then pulse, then report — and NO focus move: the caret just
   * landed in the writing and must stay there (the click's other half).
   *
   * It waits without clearing while the card is not rendered yet (the section pick and
   * this render race by one commit), which is why `comments` is a dependency: the
   * effect re-runs when the list catches up.
   */
  useEffect(() => {
    if (!reveal) return
    const card = [...(groupRef.current?.querySelectorAll<HTMLElement>('[data-comment-id]') ?? [])]
      .find((item) => item.dataset.commentId === reveal.id)
    if (!card) return
    card.scrollIntoView({ block: 'nearest' })
    startPulse(card)
    onRevealed?.()
  }, [reveal, comments, onRevealed])

  /**
   * THE ADD FLOW ALREADY MATCHES THE REAL CONVENTION (research/comment-review-
   * surfaces-and-add-flow.md, G19): Google Docs itself has no way to start a comment
   * from its own sidebar either — selection-first (the toolbar button, the context
   * menu, or the shortcut) is the standard, and this studio already does that. What
   * can go missing is not the entry point but whether the writer notices the
   * Inspector's own compose form the moment their selection lands here — so it takes
   * the SAME scroll-then-pulse the effect above already gives an EXISTING card,
   * pointed at the compose form instead (owner register row 38). One voice
   * (`startPulse`, ADR 0054), reused for a second target, not a second mechanism
   * invented for the same idea.
   *
   * Keyed by `draftKey` rather than the selection object's identity, so re-selecting
   * the exact same words a second time (a fresh object, same range) does not pulse
   * again — only a GENUINELY new selection, or the same words picked again after the
   * form went away, does.
   */
  const revealedComposerKey = useRef<string | null>(null)
  const composerShowing = selection !== null && selection.sectionId === section?.id
  useEffect(() => {
    if (!composerShowing || draftKey === null) {
      revealedComposerKey.current = null
      return
    }
    if (revealedComposerKey.current === draftKey) return
    revealedComposerKey.current = draftKey
    const form = composeFormRef.current
    if (!form) return
    form.scrollIntoView({ block: 'nearest' })
    startPulse(form)
  }, [composerShowing, draftKey])

  return (
    <section ref={groupRef} className="ed-insp-card" aria-label="Comments">
      <h3 ref={headingRef} tabIndex={-1} className="w-card-title ed-insp-card-title">Comments</h3>
      {composerShowing && selection && (
        <form ref={composeFormRef} className="ed-comment-compose" onSubmit={commit}>
          <Bidi className="w-prose ed-comment-quote">“{selection.quote}”</Bidi>
          {/* The composer only mounts because the writer just asked for it, and the
              field IS what they asked for. Not focusing it drops a keyboard user onto
              <body> — the exact defect ADR 0044's finding 6 fixed in useInlineConfirm. */}
          {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
          <textarea ref={composeFieldRef} className="ed-input" autoFocus dir="auto" aria-label={`Comment on “${shortCommentText(selection.quote)}”`} value={draft} onChange={(event) => setDraft(event.target.value)} />
          <div className="ed-comment-actions">
            <button type="submit" disabled={!draft.trim()}>Add comment</button>
            {/* Cancel is the writer saying "throw this away", so it does. The routes
                that are NOT the writer saying so keep the typing (see `drafts`). */}
            <button
              type="button"
              onClick={() => {
                forgetDraft()
                onSelectionChange(null)
              }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
      {comments.length === 0 && !selection ? <p className="w-empty ed-insp-empty">No comments in this Section.</p> : null}
      {/* Bounded, like every accumulating list in this dock (ADR 0140): the newest few
          stand and the rest wait behind "Show N more". A card being REVEALED from the
          manuscript lifts the bound as far as it needs to, so a click on a marked range
          can never land on a row that is not there. */}
      <BoundedList
        as="div"
        className="ed-comments-list"
        what="comments"
        items={comments}
        showAtLeast={revealFloor}
        render={(comment: RangeComment, index) => (
          <CommentCard key={comment.id} comment={comment} index={index} onRemove={() => removeAt(comment, index)} />
        )}
      />
    </section>
  )
}

export function SourcesGroup({
  section,
  selection,
  onJump,
  onJumpSource,
  onRepin,
  reveal = null,
  onRevealed,
}: {
  section: Section | null
  selection: CanvasBodySelection | null
  onJump?: (link: MaterialPassageLink) => void
  onJumpSource?: (link: MaterialPassageLink) => void
  onRepin?: (linkId: string, sectionId: string, start: number, end: number) => void
  /** Light this source link's row — the clicked mark's way in (ADR 0054). */
  reveal?: { id: string; token: number } | null
  onRevealed?: () => void
}) {
  const { activeDocument, unlinkMaterialPassage } = useStudio()
  const links = (activeDocument?.passageLinks ?? []).filter((link) => link.manuscript.sectionId === section?.id)
  const groupRef = useRef<HTMLElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const pendingRemovalFocusRef = useRef<string | null | undefined>(undefined)
  /** The same latched bound the Comments card keeps, for the same reason (ADR 0140). */
  const revealFloor = useRevealFloor(
    section?.id,
    reveal ? links.findIndex((link) => link.id === reveal.id) : -1,
  )
  useEffect(() => {
    const target = pendingRemovalFocusRef.current
    if (target === undefined) return
    pendingRemovalFocusRef.current = undefined
    // As in Comments: a neighbour past the bound is not rendered, and the heading is the
    // honest fallback rather than stranding the keyboard on `<body>` (ADR 0140).
    const next =
      target === null
        ? null
        : ([...(groupRef.current?.querySelectorAll<HTMLElement>('[data-passage-link-id]') ?? [])]
            .find((item) => item.dataset.passageLinkId === target)
            ?.querySelector<HTMLButtonElement>('button') ?? null)
    if (next) next.focus()
    else headingRef.current?.focus()
  }, [links])
  // The row lights when its solid underline is clicked — the same scroll-then-pulse
  // the Comments card above takes, in the same one voice (ADR 0054 §5). No focus move.
  useEffect(() => {
    if (!reveal) return
    const row = [...(groupRef.current?.querySelectorAll<HTMLElement>('[data-passage-link-id]') ?? [])]
      .find((item) => item.dataset.passageLinkId === reveal.id)
    if (!row) return
    row.scrollIntoView({ block: 'nearest' })
    startPulse(row)
    onRevealed?.()
  }, [reveal, links, onRevealed])
  if (!section) return null
  return (
    <section ref={groupRef} className="ed-insp-card" aria-label="Sources">
      <h3 ref={headingRef} tabIndex={-1} className="w-card-title ed-insp-card-title">Sources</h3>
      {links.length === 0 ? <p className="w-empty ed-insp-empty">No source passages in this Section.</p> : null}
      <BoundedList
        as="div"
        className="ed-sources-list"
        what="source passages"
        items={links}
        showAtLeast={revealFloor}
        render={(link: MaterialPassageLink, index) => {
        const material = activeDocument?.materials?.find((item) => item.id === link.material.materialId)
        const materialLabel = material?.title.trim() || 'Untitled material'
        const subject = `source “${shortCommentText(link.material.quote)}” in ${materialLabel} and manuscript “${shortCommentText(link.manuscript.quote)}”, link ${index + 1}`
        return (
          <article key={link.id} className="ed-comment" data-passage-link-id={link.id}>
            {/* The Material's own NAME, made the click-through to its definition (ADR
                0079, IDE-001/002 — the reverse of `MaterialReader`'s existing jump FROM
                a Material TO its every use): it sat here as inert text beside a working
                "Go to source" button that already opens the same reader, so this reuses
                that exact route rather than adding a second one. */}
            <p>
              <button type="button" className="ed-link ed-insp-source-title" onClick={() => onJumpSource?.(link)}>
                {material?.title.trim() || 'Untitled material'}
              </button>{' '}
              · {link.material.state === 'attached' ? 'Source attached' : 'Source detached'} · {link.manuscript.state === 'attached' ? 'Manuscript attached' : 'Manuscript detached'}
            </p>
            <Bidi className="w-prose ed-comment-quote">Source: “{link.material.quote}”</Bidi>
            <Bidi className="w-prose ed-comment-quote">Manuscript: “{link.manuscript.quote}”</Bidi>
            <div className="ed-comment-actions">
              <button type="button" aria-label={`Go to ${subject}`} onClick={() => onJump?.(link)}>Go to passage</button>
              <button type="button" aria-label={`Go to source for ${subject}`} onClick={() => onJumpSource?.(link)}>Go to source</button>
              {link.manuscript.state === 'detached' ? (
                <button
                  type="button"
                  disabled={!selection || selection.sectionId !== section.id}
                  aria-label={`Reattach manuscript for ${subject}`}
                  onClick={() => selection && onRepin?.(link.id, section.id, selection.start, selection.end)}
                >Reattach manuscript</button>
              ) : null}
              <button type="button" aria-label={`Unlink ${subject}`} onClick={() => {
                pendingRemovalFocusRef.current = links[index + 1]?.id ?? links[index - 1]?.id ?? null
                unlinkMaterialPassage(link.id)
              }}>Unlink</button>
            </div>
          </article>
        )
      }}
      />
    </section>
  )
}

/**
 * "3 minutes ago" — a plain relative time, computed at render (no live ticking).
 * Mirrors the Cuts tray's readout, so every "when did this happen" line in the
 * docks reads the same way.
 */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const seconds = Math.round((Date.now() - then) / 1000)
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
  if (seconds < 60) return rtf.format(-seconds, 'second')
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return rtf.format(-minutes, 'minute')
  const hours = Math.round(minutes / 60)
  if (hours < 24) return rtf.format(-hours, 'hour')
  const days = Math.round(hours / 24)
  return rtf.format(-days, 'day')
}

const formatDate = (iso: string): string => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/**
 * One stacked version, as a row in the switcher's menu (ADR 0140). The TIME leads and
 * the words follow, which is Scrivener's own snapshot-row convention — a version is
 * recognised by WHEN you left it, and a label that is simply the section's own text
 * back again tells a writer nothing they cannot already read on the page.
 */
const takeRowLabel = (take: Take): string =>
  // The writer's own name for it wins when they gave one (ADR 0194) — that is what
  // Scrivener's optional snapshot title is for, and it is the whole point of naming a
  // version: to recognise it by something other than when you left it.
  take.name.length > 0
    ? take.name
    : `${relativeTime(take.createdAt)} · ${shortCommentText(take.preview, 40) || '—'}`

/**
 * One option's own two fields: the writer's name for it, and why it exists (ADR 0194).
 *
 * THE FORM IS DITTO'S VARIANTS, transcribed: a list of alternates where each row carries
 * a writer-authored NAME and a writer-authored DESCRIPTION, both free text
 * (`variant_name` and `variant_description` in Ditto's own developer docs;
 * research/copywriting-studio-features.md, addendum §1). Free text and not a closed list
 * of "kinds" because that addendum checked four tool families — ad and CRO
 * experimentation, UX copy, design, screenwriting — and found no product anywhere that
 * offers one; a kind picker would be a control with no precedent to stand on.
 *
 * Typed locally and committed on blur or Enter, so a half-typed reason is not thirty
 * undo steps. Escape puts back what was stored. Remounting on the stored value keeps the
 * field honest after an undo.
 */
function OptionField({
  value,
  label,
  placeholder,
  onCommit,
}: {
  value: string
  label: string
  placeholder: string
  onCommit: (next: string) => void
}) {
  const [draft, setDraft] = useState(value)
  return (
    <input
      type="text"
      className="ed-takes-field"
      aria-label={label}
      placeholder={placeholder}
      value={draft}
      dir="auto"
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => onCommit(draft)}
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.currentTarget.blur()
        } else if (e.key === 'Escape') {
          setDraft(value)
          e.currentTarget.blur()
        }
      }}
    />
  )
}

/**
 * The TAKES group — the studio's take folder (surface brief 001), living as a group
 * inside the Inspector rather than as a tab of its own (ADR 0013: new selection
 * capabilities arrive as groups here).
 *
 * What a writer sees: how many versions this section has, as one compact "x of y"
 * control, and one action — "Add take" — that keeps the current version and lets them
 * carry on writing over it. Clicking "x of y" opens the list: the version in the section
 * now (ticked), every other version under it, and a way to remove any of them. Choosing
 * one puts it in the section; whatever it replaced joins the stack, so trying an
 * alternative can never cost you the one you had.
 *
 * THE FORM IS FINAL DRAFT'S ALTERNATE DIALOGUE, transcribed in full (ADR 0140, its
 * register-row-47 addendum, and research/alternate-versions-and-takes-across-tools.md
 * Part 3): Previous/Next arrows either side of the "x of y" opener, which still opens a
 * menu of every alternate rather than the alternates sitting as stacked rows that grow
 * without limit. What made the arrows possible: `packages/core/src/takes.ts` now holds
 * a section's alternates as one ordered array of STABLE slots plus a `currentId`
 * pointer, so a step moves the pointer only — no id is minted and nothing reorders
 * (the "1 of N" indicator's own ordinal used to be hardcoded to 1 for exactly the
 * opposite reason: every choice re-filed the outgoing body as a brand-new take).
 *
 * Nothing here is ceremonial: every action is one ⌘Z step, removing a take keeps its
 * words, and a section with only one version shows nothing but the button.
 */
export function TakesGroup({ section }: { section: Section | null }) {
  const { takes, takesForSection, addTake, chooseTake, removeTake, restoreTake, labelTake } =
    useStudio()
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null)
  // Which version the writer is saying something about, if any (ADR 0194). Exactly one
  // at a time, and nothing at all by default — the stack stays tucked (ADR 0140).
  const [labelling, setLabelling] = useState<string | null>(null)
  const switchRef = useRef<HTMLButtonElement>(null)
  const suppressReopen = useRef(false)

  const anchor = section ? anchorForSection(takes, section.id) : undefined
  const alternates = section ? takesForSection(section.id) : []
  const removed = anchor ? cutTakesFor(takes, anchor.id) : []
  // Takes whose section is gone. They belong to no selection, so they are shown
  // whatever is selected — never quietly dropped (ADR 0008: never silent).
  const orphaned = lostTakes(takes)

  // Nothing to select and nothing adrift: the group leaves no residue at all.
  if (!section && orphaned.length === 0) return null

  const liveLabel = section ? takePreview(section.body) : ''
  const sectionLabel = section ? section.title.trim() || 'this section' : ''
  const chosen = section

  // Stable-slot position (ADR 0140 addendum): the every-slot order INCLUDING whichever
  // one is presently embedded, and WHERE in it that is. Nothing has ever been left from
  // this anchor yet (`currentId` null) reads as "position 1", the same "1 of N" the
  // control has always opened on — Previous/Next simply give it somewhere real to step.
  const order = anchor ? orderedTakesFor(takes, anchor.id) : []
  const currentIdx = anchor?.currentId ? order.findIndex((t) => t.id === anchor.currentId) : -1
  const versionCount = currentIdx === -1 ? order.length + 1 : order.length
  const position = currentIdx === -1 ? 1 : currentIdx + 1
  const canStepPrev = position > 1
  const canStepNext = position < versionCount
  const current = anchor?.currentId ? (order.find((t) => t.id === anchor.currentId) ?? null) : null
  const labelled = labelling ? (takes.takes.find((t) => t.id === labelling) ?? null) : null
  const stepPrev = () => {
    if (!chosen || currentIdx <= 0) return
    const target = order[currentIdx - 1]
    if (target) chooseTake(chosen.id, target.id)
  }
  const stepNext = () => {
    if (!chosen) return
    const target = currentIdx === -1 ? order[0] : order[currentIdx + 1]
    if (target) chooseTake(chosen.id, target.id)
  }
  /**
   * The menu behind "1 of N". Choosing comes first, with the live version ticked the way
   * any menu marks the option already in force; removing follows a separator, because it
   * is the same list answering a different question. Both halves live in ONE popover —
   * `ContextMenu`, the studio's single menu implementation (ADR 0046) — rather than a
   * second dropdown written for this card.
   */
  const versionMenu: MenuBarItem[] = chosen
    ? [
        {
          kind: 'action',
          id: 'take-live',
          label: `In the section now · ${shortCommentText(liveLabel, 40) || 'Empty'}`,
          checked: true,
          run: () => undefined,
        },
        ...alternates.map(
          (take): MenuBarAction => ({
            kind: 'action',
            id: take.id,
            label: takeRowLabel(take),
            checked: false,
            run: () => chooseTake(chosen.id, take.id),
          }),
        ),
        { kind: 'separator', id: 'take-menu-sep' },
        ...alternates.map(
          (take): MenuBarAction => ({
            kind: 'action',
            id: `remove-${take.id}`,
            label: `Remove: ${takeRowLabel(take)}`,
            run: () => removeTake(take.id),
          }),
        ),
        // The reasons (ADR 0194). The menu is where a writer already acts on ONE named
        // version without disturbing the page, so saying why joins Remove there rather
        // than becoming a row per version underneath — which is the shape ADR 0140
        // removed and the owner rejected by name.
        { kind: 'separator', id: 'take-why-sep' },
        ...(current
          ? [
              {
                kind: 'action' as const,
                id: `why-${current.id}`,
                label: 'Say why: the one in the section now',
                run: () => setLabelling(current.id),
              },
            ]
          : []),
        ...alternates.map(
          (take): MenuBarAction => ({
            kind: 'action',
            id: `why-${take.id}`,
            label: `Say why: ${takeRowLabel(take)}`,
            run: () => setLabelling(take.id),
          }),
        ),
      ]
    : []

  return (
    <section className="ed-insp-card" aria-label="Takes">
      <h3 className="w-card-title ed-insp-card-title">Takes</h3>

      {section ? (
        <>
          {alternates.length > 0 && (
            <>
              {/* Previous/Next — Final Draft's own Alternate Dialogue arrows either
                  side of the "x of y" counter (research/alternate-versions-and-
                  takes-across-tools.md Part 3), the studio's already-shipped
                  `FindReplaceBar` stepper pair transcribed for a horizontal, in-place
                  swap rather than a scroll position. RTL mirror obligation: see the
                  head comment above (OPEN-QUESTIONS §B15, ADR 0147). */}
              <Tooltip label="Previous version">
                <button
                  type="button"
                  className="ed-find-btn"
                  aria-label="Previous version"
                  disabled={!canStepPrev}
                  onClick={stepPrev}
                >
                  <ChevronLeftIcon />
                </button>
              </Tooltip>
              <Tooltip label="Choose a version">
                <button
                  type="button"
                  ref={switchRef}
                  className="ed-takes-switch"
                  aria-haspopup="menu"
                  aria-expanded={menuAt !== null}
                  aria-label={`Version ${position} of ${versionCount} of ${sectionLabel} — choose which one is in the section`}
                  // The same open/close gesture the library card's ⋯ takes: a second click
                  // on the trigger closes rather than closing-and-reopening in one press.
                  onMouseDown={() => {
                    if (menuAt !== null) suppressReopen.current = true
                  }}
                  onClick={() => {
                    if (suppressReopen.current) {
                      suppressReopen.current = false
                      return
                    }
                    const rect = switchRef.current?.getBoundingClientRect()
                    if (!rect) return
                    const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
                    setMenuAt({ x: rtl ? rect.right : rect.left, y: rect.bottom + 4 })
                  }}
                >
                  <span className="w-value ed-takes-of" dir="ltr">
                    {position} of {versionCount}
                  </span>
                  <ChevronDownIcon size={13} />
                </button>
              </Tooltip>
              <Tooltip label="Next version">
                <button
                  type="button"
                  className="ed-find-btn"
                  aria-label="Next version"
                  disabled={!canStepNext}
                  onClick={stepNext}
                >
                  <ChevronRightIcon />
                </button>
              </Tooltip>
            </>
          )}

          <button
            type="button"
            className="ed-control ed-takes-add"
            disabled={section.body.trim().length === 0}
            onClick={() => addTake(section.id)}
          >
            Add take
          </button>

          {/* WHY THIS VERSION (ADR 0194) — the writer's own name for it and the reason
              it exists, both free text, for whichever ONE version they asked about.
              Ditto's Variants ship exactly this pair (`variant_name` and
              `variant_description`, research/copywriting-studio-features.md addendum
              §1); no product in four tool families offers a closed list of "kinds", so
              there is no picker here to transcribe one from. */}
          {labelled && (
            <div className="ed-takes-why">
              <p className="w-sub ed-takes-sub">
                Why <Bidi>{shortCommentText(labelled.preview, 40) || 'this version'}</Bidi>
              </p>
              <OptionField
                key={`name:${labelled.id}:${labelled.name}`}
                value={labelled.name}
                label="Name for this version"
                placeholder="Name it"
                onCommit={(next) => labelTake(labelled.id, { name: next })}
              />
              <OptionField
                key={`note:${labelled.id}:${labelled.note}`}
                value={labelled.note}
                label="Why you wrote this version"
                placeholder="Why you wrote it"
                onCommit={(next) => labelTake(labelled.id, { note: next })}
              />
              <button
                type="button"
                className="ed-link ed-takes-drop"
                onClick={() => setLabelling(null)}
              >
                Done
              </button>
            </div>
          )}

          {removed.length > 0 && (
            <>
              <p className="w-sub ed-takes-sub">Removed</p>
              <BoundedList
                items={removed}
                what="removed takes"
                className="ed-takes-list"
                render={(take) => (
                  <li key={take.id} className="ed-takes-item">
                    <span className="w-meta ed-takes-when">{relativeTime(take.createdAt)}</span>
                    <span className="w-prose ed-takes-preview is-muted" dir="auto">
                      {take.name || take.preview || '—'}
                    </span>
                    {/* A killed line is exactly the one whose reason goes missing
                        (pain 6), so it can be named after it is gone (ADR 0194). */}
                    <button
                      type="button"
                      className="ed-link ed-takes-drop"
                      aria-label={`Say why you removed this take: ${take.preview}`}
                      onClick={() => setLabelling(take.id)}
                    >
                      Say why
                    </button>
                    <button
                      type="button"
                      className="ed-link ed-takes-drop"
                      aria-label={`Put back take: ${take.preview}`}
                      onClick={() => restoreTake(take.id)}
                    >
                      Put back
                    </button>
                  </li>
                )}
              />
            </>
          )}
        </>
      ) : (
        <p className="w-empty ed-insp-empty">No section selected.</p>
      )}

      {menuAt && chosen ? (
        <ContextMenu
          key={`takes-menu-${menuAt.x}-${menuAt.y}`}
          label="Takes"
          items={versionMenu}
          x={menuAt.x}
          y={menuAt.y}
          onClose={() => setMenuAt(null)}
        />
      ) : null}

      {orphaned.length > 0 && (
        <div className="ed-takes-adrift">
          <p className="w-sub ed-takes-sub">Lost their place</p>
          <p className="w-note ed-takes-note">
            The section these belonged to is gone. Their text is kept here. Select a
            section to put one back into the page.
          </p>
          <BoundedList
            items={orphaned}
            what="takes that lost their place"
            className="ed-takes-list"
            render={(take) => (
              <LostTakeRow
                key={take.id}
                take={take}
                sectionId={section?.id ?? null}
                onUse={chooseTake}
                onRemove={removeTake}
              />
            )}
          />
        </div>
      )}
    </section>
  )
}

/** One take that lost its section: readable, recoverable into whatever is selected. */
function LostTakeRow({
  take,
  sectionId,
  onUse,
  onRemove,
}: {
  take: Take
  sectionId: string | null
  onUse: (sectionId: string, takeId: string) => void
  onRemove: (takeId: string) => void
}) {
  return (
    <li className="ed-takes-item">
      <span className="w-prose ed-takes-preview" dir="auto">
        {take.preview || '—'}
      </span>
      <button
        type="button"
        className="ed-link ed-takes-drop"
        disabled={sectionId === null}
        aria-label={`Use this take in the selected section: ${take.preview}`}
        onClick={() => sectionId && onUse(sectionId, take.id)}
      >
        Use here
      </button>
      <button
        type="button"
        className="ed-link ed-takes-drop"
        aria-label={`Remove take: ${take.preview}`}
        onClick={() => onRemove(take.id)}
      >
        Remove
      </button>
    </li>
  )
}

/**
 * The SHORT row (surface brief 002) — "this moment could stand on its own". One plain
 * labelled value and one button, the way a marker panel works in Premiere: the row says
 * whether this section is marked, and the button does the one thing there is to do.
 *
 * It reads `toggleReel` straight off `useStudio()` (the same shortcut the Takes group
 * takes), so nothing new has to be threaded down through the Properties dock. The mark
 * is a labelled value, never a coloured dot (ADR 0004), and flipping it is one ⌘Z step.
 *
 * The word is "Short" and the symbols stay `reel` — this row was one of the four entry
 * points QA 13 found still saying the old word while the tree, the deliverable and the
 * export all said the new one (D5; ADR 0030, label-only).
 */
export function ReelRow({ section, tempo }: { section: Section; tempo: number }) {
  const { toggleReel, activeDocument, activeFormat } = useStudio()
  // Capability follows the format (ADR 0149 phase 2b): the Short row belongs only to a
  // reel-capable Format (the Video script). Hidden elsewhere, the same way the section
  // narrative groups hide on an undeclared lane.
  if (activeFormat?.reelCapable !== true) return null
  const marked = section.reel === true
  const name = section.title.trim() || 'this section'
  // WHERE this short appears in the video (ADR 0051): front time, shown at the moment the
  // writer marks it. Counted at the Inspector's own already-resolved `tempo`, never a pace
  // re-derived here (ADR 0042's rule), so it agrees with the Runtime row above it.
  const positionSeconds =
    marked && activeDocument
      ? sectionFrontTimeSeconds(activeDocument, section, tempo, activeFormat)
      : 0
  const positionStamp = formatChapterStamp(positionSeconds)
  return (
    <>
      <div className="ed-insp-row">
        <span className="w-label ed-insp-key">Short</span>
        <span className="w-value ed-insp-val ed-reel-val">
          {/* No separate "Marked"/"Not marked" readout (owner register row 39): the
              button's own label ("Mark as a Short"/"Remove mark") plus its
              `aria-pressed` already carry the state — a plain-text echo beside it told
              the reader nothing new. */}
          <button
            type="button"
            className="ed-control ed-reel-toggle"
            aria-pressed={marked}
            aria-label={marked ? `Remove the Short mark from ${name}` : `Mark ${name} as a Short`}
            onClick={() => toggleReel(section.id)}
          >
            {marked ? 'Remove mark' : 'Mark as a Short'}
          </button>
        </span>
      </div>
      {marked && activeDocument ? (
        <div className="ed-insp-row">
          <span className="w-label ed-insp-key">Appears at</span>
          <span
            className="w-value ed-insp-val"
            title={`Estimated position — about ${positionStamp} into the video. It adds up the estimated lengths of the sections before it, so the further down the script, the rougher.`}
            aria-label={`Appears at about ${positionStamp} into the video`}
          >
            {formatFrontTime(positionSeconds)}
          </span>
        </div>
      ) : null}
    </>
  )
}

/** A section's own name as a list row should say it. */
const sectionName = (doc: StudioDocument | null, id: string | undefined): string => {
  if (!id) return ''
  const found = doc?.sections.find((s) => s.id === id)
  if (!found) return 'a section that is gone'
  return found.title.trim() || 'Untitled section'
}

/**
 * The PROMISES group (ADR 0015) — "this part promises something; that part keeps it".
 * A plain marker pair, in exactly the shape the Takes group already established: one
 * button that does the one thing there is to do, and a list of what has been marked,
 * each row with its own action.
 *
 * What a writer sees: "Mark as setup" for the section they are in; every promise still
 * OPEN, with a "Payoff here" button that says this section is the one that keeps it;
 * and the ones already paid off, with the way back. Nothing is inferred and nothing is
 * scored — the app only ever counts what the writer marked (ADR 0004). The words are
 * the writer's own: Setup, Payoff, Open promise.
 */
/**
 * THE NOTE THAT GOES OUT WITH THIS SECTION (ADR 0195) — the copy deck's own notes
 * column, in the dock, beside the copy it belongs to.
 *
 * Precedent: `research/copywriting-deliverables-and-tools.md` §1 — every source
 * describes the deck's per-page entry as the copy plus a notes column read by the
 * designer and the developer, and none of them puts those notes in a document of their
 * own. The CONTROL is the studio's own already-shipped card field, the shape the craft
 * drawer's scene card uses (`CraftTab.tsx`), so the dock reads as one thing.
 *
 * The whole card is hidden when the project's hand-off recipe declares no note — the
 * same "another kind of production's surface is hidden, not greyed" rule `PromisesGroup`
 * below and `HeldBeatsGroup` already follow. Nothing here is ever required, and no
 * hand-off is refused for an empty one.
 */
export function HandoffNoteGroup({
  section,
  spec,
}: {
  section: Section | null
  spec?: { label: string; blurb: string; hint: string }
}) {
  const { activeDocument, setHandoffNote } = useStudio()
  if (!spec || !activeDocument) return null

  const written = activeDocument.sections.filter(hasHandoffNote).length

  return (
    <section className="ed-insp-card" aria-label={spec.label}>
      <h3 className="w-card-title ed-insp-card-title">{spec.label}</h3>
      <p className="w-note ed-insp-note-blurb">{spec.blurb}</p>
      {section ? (
        <>
          <textarea
            className="ed-input ed-insp-note-input"
            rows={3}
            dir="auto"
            aria-label={`${spec.label} for ${section.title.trim() || 'this section'}`}
            value={handoffNoteOf(section)}
            placeholder={spec.hint}
            onChange={(event) => setHandoffNote(section.id, event.target.value)}
          />
          {written > 0 ? (
            <p className="w-note ed-insp-note-blurb">
              {written} of {activeDocument.sections.length} sections have one.
            </p>
          ) : null}
        </>
      ) : (
        <p className="w-empty ed-insp-empty">No section selected.</p>
      )}
    </section>
  )
}

export function PromisesGroup({ section }: { section: Section | null }) {
  const {
    activeDocument,
    activeFormat,
    markPromiseSetup,
    markPromisePayoff,
    reopenPromise,
    removePromise,
    jobPromises,
    promisesKeptElsewhere,
    keepPromiseFromElsewhere,
    dropKeptPromise,
  } = useStudio()
  // Capability follows the format (ADR 0149 phase 2b): Promises are a section-narrative
  // marker only where the Format declares the lane. A Thread declares neither Promises
  // nor Held Beats — so the whole group is hidden there (a group that is another format's
  // surface is hidden, not greyed — design §8), exactly as HeldBeatsGroup hides itself.
  if (!activeDocument || activeFormat?.timelineLanes.includes('promises') !== true) return null

  // A promise another document of the job keeps is not open here either (ADR 0193): the
  // two ends must not contradict each other on screen.
  const keptElsewhere = new Map(promisesKeptElsewhere.map((row) => [row.promiseId, row.byTitle]))
  const open = openPromises(activeDocument).filter((p) => !keptElsewhere.has(p.id))
  const keptAway = openPromises(activeDocument).filter((p) => keptElsewhere.has(p.id))
  const paid = paidOffPromises(activeDocument)
  // The job's half (ADR 0193). `jobPromises` is what the OTHER documents left open; a
  // promise this document already keeps moves from the first list to the second the
  // moment it is marked, without waiting for the store to be read again.
  const keptHere = keptPromisesOf(activeDocument)
  const keptKeys = new Set(keptHere.map((row) => `${row.sourceDocumentId} ${row.promiseId}`))
  const elsewhere = jobPromises.filter(
    (row) => !keptKeys.has(`${row.sourceDocumentId} ${row.promiseId}`),
  )
  const here = section ? promisesSetUpIn(activeDocument, section.id) : []
  const selectedName = section ? section.title.trim() || 'this section' : ''

  return (
    <section className="ed-insp-card" aria-label="Promises">
      <h3 className="w-card-title ed-insp-card-title">Promises</h3>

      {section ? (
        <>
          <button
            type="button"
            className="ed-control ed-control--accent ed-promise-add"
            aria-label={`Mark ${selectedName} as a setup`}
            onClick={() => markPromiseSetup(section.id)}
          >
            Mark as setup
          </button>
          {here.length > 0 && (
            <p className="w-note ed-promise-note">
              {here.length === 1
                ? 'This section is marked as a setup.'
                : `This section is marked as ${here.length} setups.`}
            </p>
          )}
        </>
      ) : (
        <p className="w-empty ed-insp-empty">No section selected.</p>
      )}

      {open.length > 0 && (
        <>
          <p className="w-sub ed-promise-sub">Open</p>
          {/* Bounded like every other accumulating list in the dock (ADR 0140) — a
              script with thirty open promises must not bury the cards beneath it. */}
          <BoundedList
            items={open}
            what="open promises"
            className="ed-promise-list"
            render={(promise) => (
              <li key={promise.id} className="ed-promise-item">
                <span className="w-prose ed-promise-text" dir="auto">
                  {promise.setupText || 'Untitled setup'}
                </span>
                <span className="w-meta ed-promise-where">
                  Set up in {sectionName(activeDocument, promise.setupSectionId)}
                </span>
                <span className="ed-promise-actions">
                  <button
                    type="button"
                    className="ed-link ed-promise-btn"
                    disabled={section === null}
                    aria-label={`Mark ${selectedName || 'the selected section'} as the payoff for: ${promise.setupText}`}
                    onClick={() => section && markPromisePayoff(promise.id, section.id)}
                  >
                    Payoff here
                  </button>
                  <button
                    type="button"
                    className="ed-link ed-promise-btn"
                    aria-label={`Remove the promise: ${promise.setupText}`}
                    onClick={() => removePromise(promise.id)}
                  >
                    Remove
                  </button>
                </span>
              </li>
            )}
          />
        </>
      )}

      {keptAway.length > 0 && (
        <>
          <p className="w-sub ed-promise-sub">Kept elsewhere</p>
          <BoundedList
            items={keptAway}
            what="promises kept elsewhere"
            className="ed-promise-list"
            render={(promise: StoryPromise) => (
              <li key={promise.id} className="ed-promise-item">
                <span className="w-prose ed-promise-text is-muted" dir="auto">
                  {promise.setupText || 'Untitled setup'}
                </span>
                <span className="w-meta ed-promise-where">
                  Paid off in {keptElsewhere.get(promise.id)}
                </span>
                <span className="ed-promise-actions">
                  <button
                    type="button"
                    className="ed-link ed-promise-btn"
                    aria-label={`Remove the promise: ${promise.setupText}`}
                    onClick={() => removePromise(promise.id)}
                  >
                    Remove
                  </button>
                </span>
              </li>
            )}
          />
        </>
      )}

      {elsewhere.length > 0 && (
        <>
          <p className="w-sub ed-promise-sub">Open elsewhere</p>
          <BoundedList
            items={elsewhere}
            what="promises open elsewhere"
            className="ed-promise-list"
            render={(promise) => (
              <li key={`${promise.sourceDocumentId}:${promise.promiseId}`} className="ed-promise-item">
                <span className="w-prose ed-promise-text" dir="auto">
                  {promise.setupText || 'Untitled setup'}
                </span>
                <span className="w-meta ed-promise-where">Set up in {promise.sourceTitle}</span>
                <span className="ed-promise-actions">
                  <button
                    type="button"
                    className="ed-link ed-promise-btn"
                    disabled={section === null}
                    aria-label={`Mark ${selectedName || 'the selected section'} as the payoff for: ${promise.setupText}`}
                    onClick={() => section && keepPromiseFromElsewhere(promise, section.id)}
                  >
                    Payoff here
                  </button>
                </span>
              </li>
            )}
          />
        </>
      )}

      {keptHere.length > 0 && (
        <>
          <p className="w-sub ed-promise-sub">Kept here</p>
          <BoundedList
            items={keptHere}
            what="promises kept here"
            className="ed-promise-list"
            render={(row: KeptPromise) => (
              <li key={row.id} className="ed-promise-item">
                <span className="w-prose ed-promise-text is-muted" dir="auto">
                  {row.setupText || 'Untitled setup'}
                </span>
                <span className="w-meta ed-promise-where">
                  Set up in {row.sourceTitle}, paid off in {sectionName(activeDocument, row.payoffSectionId)}
                </span>
                <span className="ed-promise-actions">
                  <button
                    type="button"
                    className="ed-link ed-promise-btn"
                    aria-label={`Reopen the promise: ${row.setupText}`}
                    onClick={() => dropKeptPromise(row.id)}
                  >
                    Reopen
                  </button>
                </span>
              </li>
            )}
          />
        </>
      )}

      {paid.length > 0 && (
        <>
          <p className="w-sub ed-promise-sub">Paid off</p>
          <BoundedList
            items={paid}
            what="paid-off promises"
            className="ed-promise-list"
            render={(promise: StoryPromise) => (
              <li key={promise.id} className="ed-promise-item">
                <span className="w-prose ed-promise-text is-muted" dir="auto">
                  {promise.setupText || 'Untitled setup'}
                </span>
                <span className="w-meta ed-promise-where">
                  Paid off in {sectionName(activeDocument, promise.payoffSectionId)}
                </span>
                <span className="ed-promise-actions">
                  <button
                    type="button"
                    className="ed-link ed-promise-btn"
                    aria-label={`Reopen the promise: ${promise.setupText}`}
                    onClick={() => reopenPromise(promise.id)}
                  >
                    Reopen
                  </button>
                </span>
              </li>
            )}
          />
        </>
      )}

      {open.length === 0 &&
        paid.length === 0 &&
        elsewhere.length === 0 &&
        keptHere.length === 0 &&
        keptAway.length === 0 &&
        section !== null && (
        <p className="w-note ed-promise-note">
          Nothing marked yet. Mark a section as a setup, then mark the section that pays
          it off.
        </p>
      )}
    </section>
  )
}

interface HeldBeatFormProps {
  initial?: HeldBeat
  onSubmit: (durationSeconds: number, intention: string) => void
  onCancel: () => void
}

function HeldBeatForm({ initial, onSubmit, onCancel }: HeldBeatFormProps) {
  const [duration, setDuration] = useState(String(initial?.durationSeconds ?? 1))
  const [intention, setIntention] = useState(initial?.intention ?? '')
  const durationRef = useRef<HTMLInputElement>(null)
  const durationErrorId = useId()
  const parsed = Number(duration)
  const valid = Number.isFinite(parsed) && parsed > 0

  useEffect(() => durationRef.current?.focus(), [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (valid) onSubmit(parsed, intention)
  }

  return (
    // A form-wide Escape-to-cancel, not an activation. It belongs on the form because
    // it must fire from any field inside it; no single control could carry it.
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions
    <form className="ed-held-form" onSubmit={submit} onKeyDown={(event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onCancel()
      }
    }}>
      <label className="ed-held-field">
        <span className="w-label">Duration in seconds</span>
        <input
          className="ed-input"
          ref={durationRef}
          type="number"
          min="0.01"
          step="0.01"
          inputMode="decimal"
          dir="ltr"
          value={duration}
          onChange={(event) => setDuration(event.target.value)}
          aria-invalid={!valid}
          aria-describedby={!valid ? durationErrorId : undefined}
        />
      </label>
      <label className="ed-held-field">
        <span className="w-label">Playable intention (optional)</span>
        <textarea
          className="ed-input"
          dir="auto"
          rows={2}
          value={intention}
          onChange={(event) => setIntention(event.target.value)}
        />
      </label>
      {!valid ? <p id={durationErrorId} className="w-note w-note--loud ed-held-error" role="alert">Enter a duration greater than zero.</p> : null}
      <div className="ed-held-actions">
        <button type="submit" disabled={!valid}>{initial ? 'Save changes' : 'Add Held Beat'}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}

/** Selection-owned Held Beats: associated with this Section, never an inline claim. */
export function HeldBeatsGroup({
  section,
  format,
  composerOpen = false,
  onComposerOpenChange = () => undefined,
  onRequestAddHeldBeat = () => undefined,
  reveal = null,
  onRevealed,
}: {
  section: Section | null
  format: Format | null
  composerOpen?: boolean
  onComposerOpenChange?: (open: boolean) => void
  onRequestAddHeldBeat?: () => void
  /**
   * The canvas badge was pressed for THIS section (register row 49): open the card if
   * the writer had collapsed it, then scroll it into view and pulse it — the same
   * scroll-then-pulse voice `CommentsGroup`/`SourcesGroup` already use, extended with
   * the one extra step their always-visible cards never needed (opening a `<details>`).
   */
  reveal?: { sectionId: string; token: number } | null
  onRevealed?: () => void
}) {
  const {
    activeDocument,
    addHeldBeat,
    editHeldBeat,
    reorderHeldBeat,
    removeHeldBeat,
  } = useStudio()
  const [expanded, setExpanded] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [focusEditId, setFocusEditId] = useState<string | null>(null)
  const [focusAfterRemoval, setFocusAfterRemoval] = useState<
    { kind: 'beat'; id: string } | { kind: 'add' } | null
  >(null)
  // A token, not a boolean: two reveals of the same already-open card in a row must
  // still pulse a second time, the same reason `propertiesReveal` above carries one.
  const [pendingReveal, setPendingReveal] = useState<number | null>(null)
  const addRef = useRef<HTMLButtonElement>(null)
  const focusAddAfterClose = useRef(false)
  const editRefs = useRef(new Map<string, HTMLButtonElement>())
  const detailsRef = useRef<HTMLDetailsElement>(null)
  const declared = format?.timelineLanes.includes('held-beats') === true
  const beats = useMemo(
    () => (section && activeDocument ? heldBeatsForSection(activeDocument, section.id) : []),
    [activeDocument, section],
  )
  const issues = activeDocument ? heldBeatIntegrity(activeDocument) : []
  // The row being edited must stay visible even past the bound (ADR 0140's own seam):
  // a writer reordering an open beat past position 5 must not have its own edit form
  // vanish out from under it.
  const revealFloor = useRevealFloor(
    section?.id,
    editingId !== null ? beats.findIndex((beat) => beat.id === editingId) : -1,
  )

  const closeComposer = () => {
    focusAddAfterClose.current = true
    onComposerOpenChange(false)
  }
  const closeEditor = (beatId: string) => {
    setEditingId(null)
    setFocusEditId(beatId)
  }

  useEffect(() => {
    if (composerOpen || !focusAddAfterClose.current) return
    focusAddAfterClose.current = false
    requestAnimationFrame(() => addRef.current?.focus())
  }, [composerOpen])

  useEffect(() => {
    if (editingId !== null || focusEditId === null) return
    const targetId = focusEditId
    setFocusEditId(null)
    requestAnimationFrame(() => editRefs.current.get(targetId)?.focus())
  }, [editingId, focusEditId])

  useEffect(() => {
    if (focusAfterRemoval === null) return
    const target = focusAfterRemoval
    setFocusAfterRemoval(null)
    requestAnimationFrame(() => {
      if (target.kind === 'add') addRef.current?.focus()
      else editRefs.current.get(target.id)?.focus()
    })
  }, [beats, focusAfterRemoval])

  // THE BADGE LIGHTS THE CARD (register row 49): open it (a no-op if it is already
  // open) and queue the scroll-and-pulse for the render that follows. Both state
  // updates land in the SAME commit, so by the time the second effect below runs the
  // `<details>` is already open in the DOM — the queued step only needs the paint.
  useEffect(() => {
    if (!reveal || section === null || reveal.sectionId !== section.id) return
    setExpanded(true)
    setPendingReveal(reveal.token)
  }, [reveal, section])

  useEffect(() => {
    if (pendingReveal === null) return
    setPendingReveal(null)
    requestAnimationFrame(() => {
      const card = detailsRef.current
      if (card) {
        card.scrollIntoView({ block: 'nearest' })
        startPulse(card)
      }
      onRevealed?.()
    })
  }, [pendingReveal, onRevealed])

  if (!declared || !activeDocument) return null

  return (
    <details
      ref={detailsRef}
      className="ed-insp-card ed-held"
      open={expanded || composerOpen}
      onToggle={(event) => setExpanded(event.currentTarget.open)}
    >
      <summary className="w-card-title ed-insp-card-title">Held beats</summary>
      {section ? (
        <>
          {/* The explanatory sentence that stood here permanently ("Measured silence
              associated with this Section. It does not claim an inline position.") moved
              to Help in N6. NO empty-state line replaced it: this card already has one
              (`.ed-insp-empty`, "No Held Beats in this Section."), and a second saying
              the same thing is the density this phase exists to end. */}
          {issues.length > 0 ? (
            <p className="w-note w-note--loud ed-held-error" role="alert">Held Beats data has integrity issues. It is preserved but unavailable for editing.</p>
          ) : null}
          {beats.length > 0 ? (
            <BoundedList
              items={beats}
              what="Held Beats"
              as="ol"
              className="ed-held-list"
              showAtLeast={revealFloor}
              render={(beat, index) => (
                <li key={beat.id} className="ed-held-item">
                  {editingId === beat.id ? (
                    <HeldBeatForm
                      initial={beat}
                      onSubmit={(durationSeconds, intention) => {
                        editHeldBeat(beat.id, { durationSeconds, intention })
                        closeEditor(beat.id)
                      }}
                      onCancel={() => closeEditor(beat.id)}
                    />
                  ) : (
                    <>
                      <div className="w-value ed-held-fact">
                        <span dir="ltr">{formatHeldSeconds(beat.durationSeconds)}</span>
                        {beat.intention ? <Bidi>{beat.intention}</Bidi> : <span>No intention entered.</span>}
                      </div>
                      <div className="ed-held-actions">
                        <Tooltip label="Move earlier">
                          <button
                            type="button"
                            className="ed-held-icon-action"
                            disabled={index === 0 || issues.length > 0}
                            aria-label={`Move Held Beat ${index + 1} earlier in this Section`}
                            onClick={() => reorderHeldBeat(beat.id, beats[index - 1]!.id)}
                          >
                            <ChevronUpIcon />
                          </button>
                        </Tooltip>
                        <Tooltip label="Move later">
                          <button
                            type="button"
                            className="ed-held-icon-action"
                            disabled={index === beats.length - 1 || issues.length > 0}
                            aria-label={`Move Held Beat ${index + 1} later in this Section`}
                            onClick={() => reorderHeldBeat(beat.id, beats[index + 1]!.id)}
                          >
                            <ChevronDownIcon />
                          </button>
                        </Tooltip>
                        <Tooltip label="Edit">
                          <button
                            type="button"
                            className="ed-held-icon-action"
                            disabled={issues.length > 0}
                            ref={(node) => {
                              if (node) editRefs.current.set(beat.id, node)
                              else editRefs.current.delete(beat.id)
                            }}
                            onClick={() => {
                              setEditingId(beat.id)
                            }}
                            aria-label={`Edit Held Beat ${index + 1}, ${formatHeldSeconds(beat.durationSeconds)}, in ${section.title.trim() || 'Untitled Section'}`}
                          >
                            <PencilIcon />
                          </button>
                        </Tooltip>
                        <Tooltip label="Remove">
                          <button
                            type="button"
                            className="ed-held-icon-action"
                            disabled={issues.length > 0}
                            aria-label={`Remove Held Beat ${index + 1}, ${formatHeldSeconds(beat.durationSeconds)}, from ${section.title.trim() || 'Untitled Section'}`}
                            onClick={() => {
                              const returnId = beats[index + 1]?.id ?? beats[index - 1]?.id
                              removeHeldBeat(beat.id)
                              setFocusAfterRemoval(
                                returnId ? { kind: 'beat', id: returnId } : { kind: 'add' },
                              )
                            }}
                          >
                            <TrashIcon />
                          </button>
                        </Tooltip>
                      </div>
                    </>
                  )}
                </li>
              )}
            />
          ) : <p className="w-empty ed-insp-empty">No Held Beats in this Section.</p>}
          {composerOpen ? (
            <HeldBeatForm
              onSubmit={(durationSeconds, intention) => {
                addHeldBeat(section.id, durationSeconds, intention)
                closeComposer()
              }}
              onCancel={closeComposer}
            />
          ) : (
            <Tooltip label="Add Held Beat">
              <button
                ref={addRef}
                type="button"
                className="ed-held-icon-action ed-held-add"
                aria-label="Add Held Beat"
                disabled={issues.length > 0}
                onClick={onRequestAddHeldBeat}
              >
                <PlusIcon />
              </button>
            </Tooltip>
          )}
        </>
      ) : <p className="w-empty ed-insp-empty">Select a Section to add a Held Beat.</p>}
    </details>
  )
}

/**
 * TWO CLOCKS (ADR 0015) — the same piece measured at both paces, side by side, so
 * "reads short, plays long" is visible without doing arithmetic. Nothing new is
 * computed: these are the two runtime numbers the app already had, shown together
 * instead of apart. The line beneath says exactly what was counted (ADR 0004).
 */
function TwoClocksRow() {
  const { activeDocument, activeFormat, twoClocks } = useStudio()
  const { pace, requestPaceFocus } = usePreferences()
  if (!activeDocument) return null
  // TWO CLOCKS ONLY WHERE THERE ARE TWO (ADR 0169). A Newsletter, Thread or Article is
  // read silently: nobody speaks it, so the second figure was the studio quoting a pace
  // for a delivery that never happens — `clockTempos` falls back to the core speaking
  // rate for any Format that names no spoken clock of its own, and this row printed it.
  const spoken = isSpokenSurface(activeFormat)
  // NO CLOCK AT ALL WHERE THE FORMAT STATES NO PACE (ADR 0215). A naming sheet is a
  // shortlist and a search ad is met in a result list: neither is read at a pace, and
  // what each is really measured in the length ticker already shows. "Reading ≈ 0 min"
  // over a page of single lines is the studio quoting a figure for a delivery that never
  // happens, one layer up from the pace above — so the whole row is HIDDEN rather than
  // shown as zero, the same posture ADR 0169 took for the runtime target on a Format
  // nobody speaks.
  if (!statesAPace(activeFormat)) return null
  const basis = speakingClockBasis(activeDocument, activeFormat, pace)
  return (
    <>
      <div className="ed-insp-row">
        <span className="w-label ed-insp-key">Time</span>
        <span className="w-value ed-insp-val">
          {spoken
            ? formatTwoClocks(twoClocks)
            : `Reading ≈ ${formatMinutes(twoClocks.readingMinutes)}`}
        </span>
      </div>
      <p className="w-note ed-insp-note">
        {spoken
          ? twoClocksMethod(activeDocument, activeFormat, twoClocks, pace)
          : readingClockMethod(twoClocks, pace)}
        {spoken && basis.caution ? (
          <>
            {' '}
            <button type="button" className="ed-link" onClick={requestPaceFocus}>
              Set your own pace
            </button>
          </>
        ) : null}
      </p>
    </>
  )
}

/**
 * What this beat IS, chosen from the Format's own roles.
 *
 * It was a read-only fact until a Format declared a role a new script does NOT start
 * with (the sponsor read), which is a role only the writer can give. The control is a
 * plain `<select>` because that is what one-of-a-known-list is, and the list comes
 * straight from the pack — so a second Format brings its own vocabulary with no change
 * here (ADR 0002).
 *
 * A role a section already holds but its Format no longer declares is kept as its own
 * option rather than silently dropped: nothing is lost because a pack changed.
 */
const NO_ROLE = ''

function SectionRoleRow({ section, format }: { section: Section; format: Format | null }) {
  const { setSectionRole } = useStudio()
  const slots = format?.structureTemplate ?? []
  if (slots.length === 0 && !section.role) return null
  const known = slots.some((slot) => slot.role === section.role)
  const id = `ed-insp-role-${section.id}`
  return (
    <div className="ed-insp-row">
      <label className="w-label ed-insp-key" htmlFor={id}>
        Role
      </label>
      <select
        id={id}
        className="w-value ed-insp-select"
        value={section.role ?? NO_ROLE}
        onChange={(event) =>
          setSectionRole(section.id, event.target.value === NO_ROLE ? null : event.target.value)
        }
      >
        <option value={NO_ROLE}>No role</option>
        {slots.map((slot) => (
          <option key={slot.role} value={slot.role}>
            {slot.label}
          </option>
        ))}
        {section.role && !known ? (
          <option value={section.role}>{titleCase(section.role)}</option>
        ) : null}
      </select>
    </div>
  )
}

/**
 * WHICH READER THIS BLOCK IS WRITTEN FOR — one rung of the ladder the Format declares
 * (`Format.sectionLadderId`, ADR 0216).
 *
 * The control is the `<select>` the Role row above it already is, for the same reason:
 * this is one-of-a-known-list, the list comes straight from the pack, and a second
 * ladder brings its own rungs with no change here (ADR 0002, ADR 0046). The empty option
 * is first and stays reachable, because the mark is optional and a writer must be able
 * to take it back off.
 *
 * It renders for a Format that declares a ladder and for no other, which is what makes
 * this a capability rather than a control wired to appear everywhere: a video script's
 * beats have no reader-stage to be written for. A rung a section already carries but
 * this build cannot resolve is kept as its own option rather than silently dropped —
 * the Role row's rule, for the Role row's reason.
 *
 * Nothing here reads the writing. The rung is chosen, never detected, and no surface
 * counts which rungs a page covers or which it lacks (ADR 0004).
 */
const NO_STAGE = ''

export function SectionStageRow({ section, format }: { section: Section; format: Format | null }) {
  const { setSectionStage } = useStudio()
  const ladder = ladderFor(format?.sectionLadderId)
  if (!ladder) return null
  const known = ladder.rungs.some((rung) => rung.id === section.stage)
  const id = `ed-insp-stage-${section.id}`
  return (
    <div className="ed-insp-row">
      <label className="w-label ed-insp-key" htmlFor={id}>
        Awareness
      </label>
      <select
        id={id}
        className="w-value ed-insp-select"
        value={section.stage ?? NO_STAGE}
        onChange={(event) =>
          setSectionStage(section.id, event.target.value === NO_STAGE ? null : event.target.value)
        }
      >
        <option value={NO_STAGE}>Not marked</option>
        {ladder.rungs.map((rung) => (
          <option key={rung.id} value={rung.id}>
            {rung.label}
          </option>
        ))}
        {section.stage && !known ? (
          <option value={section.stage}>{titleCase(section.stage)}</option>
        ) : null}
      </select>
    </div>
  )
}

/**
 * The published cap on THIS beat, where its Format declares one (`SectionSlot.cap`,
 * ADR 0208).
 *
 * Precedent: the Inspector's own shipped `Row` — a label and a value, the same form
 * the Words and Runtime rows beside it already use — plus the packaging counter's
 * count-down sentence (GOV.UK, ADR 0024), which is the studio's one way of saying
 * "how much is left of somebody else's maximum".
 *
 * It exists because a Thread's posts have carried X's 280-character limit as PROSE
 * since ADR 0038 — "About 280 characters" inside the slot's hint — with nothing
 * counting it. The writer read the number and then counted by eye. A slot that
 * declares no cap renders nothing at all, which is every beat of a script.
 */
function SectionCapRow({ section, format }: { section: Section; format: Format | null }) {
  const cap = format?.structureTemplate.find((slot) => slot.role === section.role)?.cap
  if (!cap) return null
  const count = capCount(section.body, cap)
  return (
    <>
      {/* No colour and no is-over class: the SENTENCE changes ("6 characters too many
          of 280"), which is the studio's rule everywhere a count meets a cap and the
          only version a screen-magnifier user can read (WCAG 1.4.1). */}
      <Row label="Length">{capSentence(count, cap.unit)}</Row>
      {/* Whose limit it is, under the number, exactly as the packaging fields do it. */}
      <p className="w-note ed-insp-note">{cap.limitSource}</p>
    </>
  )
}

/**
 * The runtime GOAL and how far in the script is (`targets.ts`, ledger §4d).
 *
 * A goal is two numbers and it never gates anything: it is here to be glanced at, and
 * going past it is a fact rather than an error. Every writing tool that has targets —
 * Scrivener's Project Targets, Ulysses' Goals — behaves this way, and none of them
 * blocks a keystroke.
 *
 * The pace is the Format's own speaking clock unless the writer sets their own, which
 * every real timing tool lets them do; the readout always says which pace it counted
 * at, so the number can never read as a fact about their delivery. The word budget is
 * plain arithmetic and carries its own method line (ADR 0004) — 15% is taken off for
 * the pauses and breaths a read has and a page does not.
 */
function TargetGroup() {
  const { activeDocument, activeFormat, editTarget } = useStudio()
  // The writer's studio-wide pace (N6). It sits between the Format's clock and this
  // document's own override: an empty pace field here now reads as "my usual pace"
  // rather than as the Format's, which is what the setting means.
  const { pace } = usePreferences()
  const target = activeDocument ? runtimeTargetOf(activeDocument) : undefined
  const readout = activeDocument
    ? targetReadout(activeDocument, target, activeFormat, pace)
    : null
  // The honest clock (ADR 0042 §1) — the SAME sentence every other pace-bearing surface
  // renders, so this hint reads as "the ladder, explained here" rather than a fifth
  // sentence about the same number.
  const basis = activeDocument ? paceBasis(activeDocument, activeFormat, pace) : null
  const formatPace = clockTempos(activeFormat, pace).speakingWpm
  if (!activeDocument) return null
  // A runtime target is "I am aiming at an eight-minute video": it is stated in minutes
  // of SPEECH and counted on the speaking clock (`targets.ts`'s own rule 2). For a
  // Newsletter, Thread or Article there is no such number to aim at, so the whole group
  // is HIDDEN rather than greyed — the Inspector's rule for a surface that belongs to
  // another Format (ADR 0149 phase 2b's split, applied again here by ADR 0169). A target
  // stored before this stays on disk untouched; it is simply not shown or edited.
  if (!isSpokenSurface(activeFormat)) return null
  return (
    <>
      <div className="ed-insp-row">
        {/* "Runtime target", not the bare "Target" it said until F6 (C-051). A writer
            hunting for how long the video should be searched two other surfaces and
            gave up, on a page whose own word for the fact was one that could mean a
            word count, an audience or a deadline. The word is label-only — the field
            id, the record and every stored byte are untouched — and it now matches what
            Help, Preferences and both pointers already call this number. The Section
            card's "Runtime" above is the same word doing the same job one row down: what
            plays, measured there and aimed at here. */}
        <label className="w-label ed-insp-key" htmlFor="ed-insp-target-minutes">
          {RUNTIME_TARGET_LABEL}
        </label>
        <span className="w-value ed-insp-val ed-insp-target">
          <input
            id="ed-insp-target-minutes"
            className="w-value ed-insp-number"
            type="number"
            min={1}
            max={MAX_TARGET_MINUTES}
            step={1}
            inputMode="numeric"
            placeholder="—"
            value={target?.minutes ?? ''}
            onChange={(event) => {
              const value = event.target.value.trim()
              const minutes = value === '' ? null : Number(value)
              editTarget(
                (current) => setTargetMinutes(current, minutes),
                'target:minutes',
              )
            }}
          />
          <span className="w-meta ed-insp-unit">minutes</span>
        </span>
      </div>
      {readout ? (
        <>
          <div className="ed-insp-row">
            <label className="w-label ed-insp-key" htmlFor="ed-insp-target-wpm">
              Pace
            </label>
            <span className="w-value ed-insp-val ed-insp-target">
              <input
                id="ed-insp-target-wpm"
                className="w-value ed-insp-number"
                type="number"
                min={MIN_TARGET_WPM}
                max={MAX_TARGET_WPM}
                step={1}
                inputMode="numeric"
                placeholder={String(formatPace)}
                value={target?.wpm ?? ''}
                onChange={(event) => {
                  const value = event.target.value.trim()
                  editTarget(
                    (current) => setTargetWpm(current, value === '' ? null : Number(value)),
                    'target:wpm',
                  )
                }}
              />
              <span className="w-meta ed-insp-unit">words a minute</span>
            </span>
          </div>
          <div className="ed-insp-row">
            <span className="w-label ed-insp-key">Words</span>
            <span className="w-value ed-insp-val">
              {readout.words.toLocaleString('en-US')} of{' '}
              {readout.budgetWords.toLocaleString('en-US')}
              {readout.over
                ? ` — ${Math.abs(readout.remainingWords).toLocaleString('en-US')} over`
                : ` — ${readout.remainingWords.toLocaleString('en-US')} to go`}
            </span>
          </div>
          <div className="ed-insp-row">
            <span className="w-label ed-insp-key">Plays</span>
            <span className="w-value ed-insp-val">≈ {formatMinutes(readout.playsMinutes)}</span>
          </div>
          <p className="w-note ed-insp-note">{basis ? targetMethod(basis, readout) : null}</p>
        </>
      ) : (
        <p className="w-note ed-insp-note">
          No runtime target yet. Enter the runtime you are aiming at and this says how
          many words that is — a guide.
        </p>
      )}
    </>
  )
}

/**
 * CARRIED IN (ADR 0224) — every document of the job that carries the selected lane.
 *
 * The Keywords card above puts a keyword ON a section. This one reads the same mark from
 * the other end: standing on a lane section of the job's source, before rewriting it or
 * cutting it again, the writer sees which documents already carry it and goes to each.
 * The reading is `findLaneCarriers`, the inverse of the Findings panel's pillar
 * observation (ADR 0193); nothing here decides anything, and nothing it lists is changed
 * by a change to the lane — a derived document is the writer's own from the moment it
 * exists (ADR 0038).
 *
 * AVAILABILITY IS PACK DATA, with no condition written here that a second project type
 * would get wrong (ADR 0002, ADR 0222 §7). Three declarations have to line up, and all
 * three already ship: the project type names `'pillar'` among its `jobObservations`, the
 * open document's Format is the one the type caps at one (`singleDocumentFormatIds` — the
 * document the assets are cut from), and the selected section sits in that Format's own
 * `laneRole` slot. A video project satisfies none of them and gets no card at all.
 *
 * WHEN IT READS. The job's other documents live in the store, not in memory, so they are
 * fetched the way the Findings panel fetches them: once, when the writer lands on a lane
 * section, and again only if the project's membership changes. Typing never triggers a
 * read — the loaded documents are held and the list is filtered over them, so renaming the
 * Pillar re-answers the question with no second fetch. A document that will not load is
 * left out rather than failing the card, the same posture `jobObservationsFor` takes.
 */
export function PillarCarriersGroup({ section }: { section: Section | null }) {
  const { activeDocument, activeFormat, activeProject, documents, openDocument, readDocument } =
    useStudio()
  const [job, setJob] = useState<readonly { document: StudioDocument; title: string }[] | null>(null)
  // Collapsible, and open by default — the Held Beats card's own shape, and the reason is
  // the operation: the writer lands on a Pillar to see this, so a card they have to open
  // first would answer a question nobody asked twice.
  const [expanded, setExpanded] = useState(true)

  const projectType = activeProject ? projectTypeFor(projectTypeIdOf(activeProject)) : null
  const laneRole = activeFormat?.laneRole
  const isSource =
    activeDocument !== null &&
    (projectType?.singleDocumentFormatIds ?? []).includes(activeDocument.formatId)
  const declared = (projectType?.jobObservations ?? []).includes('pillar') && isSource
  const lane =
    declared && section && laneRole !== undefined && section.role === laneRole
      ? section.title.trim()
      : ''

  const activeDocumentId = activeDocument?.id ?? null
  const projectId = activeProject?.id ?? null
  /** The job's other documents, in the tree's own order. Stable across keystrokes. */
  const siblings = useMemo(
    () =>
      activeDocumentId === null || projectId === null
        ? []
        : documents
            .filter((row) => projectIdOf(row) === projectId && row.id !== activeDocumentId)
            .map((row) => ({ id: row.id, title: row.title })),
    [documents, activeDocumentId, projectId],
  )

  useEffect(() => {
    if (lane === '' || siblings.length === 0) {
      setJob(null)
      return
    }
    let alive = true
    void Promise.all(
      siblings.map((row) =>
        readDocument(row.id).then(
          (found) => (found ? { document: found, title: row.title } : null),
          () => null,
        ),
      ),
    ).then((loaded) => {
      if (alive) setJob(loaded.filter((row): row is { document: StudioDocument; title: string } => row !== null))
    })
    return () => {
      alive = false
    }
    // `lane` is in the deps because landing on a DIFFERENT lane section is the other
    // deliberate act that wants a fresh read; a rename of the same section re-runs it
    // too, which costs one fetch of documents the writer has just been reading.
  }, [lane, siblings, readDocument])

  /**
   * The pack's own words, resolved from the Format's slot labels exactly as the Findings
   * panel resolves them (`JobWords`), so no sentence in this card contains a word the
   * studio invented for it.
   */
  const words = useMemo(
    () => ({
      source: sourceRoleLabelFor(activeFormat) ?? activeFormat?.label ?? 'Source',
      lane: laneRole === undefined ? 'Lane' : roleLabel(laneRole, activeFormat),
      proof:
        activeFormat?.proofRole === undefined ? 'Proof' : roleLabel(activeFormat.proofRole, activeFormat),
    }),
    [activeFormat, laneRole],
  )

  /**
   * The answer, filtered over the documents already in hand. This runs on a keystroke and
   * costs a walk over sections the studio has loaded; the FETCH above is the expensive
   * half and it is the half that does not repeat.
   */
  const carriers = useMemo<readonly LaneCarrier[]>(() => {
    if (job === null || activeDocument === null || lane === '') return []
    return findLaneCarriers(
      {
        observations: projectType?.jobObservations ?? [],
        documents: [{ document: activeDocument, title: activeDocument.title }, ...job],
        sourceDocumentId: activeDocument.id,
        ...(laneRole === undefined ? {} : { laneRole }),
        ...(activeFormat?.proofRole === undefined ? {} : { proofRole: activeFormat.proofRole }),
        words,
        activeDocumentId: activeDocument.id,
      },
      lane,
    )
  }, [job, lane, laneRole, activeFormat, projectType, words, activeDocument])

  if (lane === '') return null

  return (
    <details
      className="ed-insp-card ed-carried"
      open={expanded}
      onToggle={(event) => setExpanded(event.currentTarget.open)}
    >
      <summary className="w-card-title ed-insp-card-title">Carried in</summary>
      {carriers.length === 0 ? (
        <p className="w-empty ed-insp-empty">
          No other document names this {words.lane.toLowerCase()} as a keyword.
        </p>
      ) : (
        <BoundedList
          items={carriers}
          what="documents"
          as="ul"
          className="ed-carried-list"
          render={(carrier) => (
            <li key={carrier.documentId}>
              <button
                type="button"
                className="ed-link"
                aria-label={`Open ${carrier.title.trim() || 'Untitled'}`}
                onClick={() => void openDocument(carrier.documentId)}
              >
                <Bidi>{carrier.title.trim() || 'Untitled'}</Bidi>
              </button>
            </li>
          )}
        />
      )}
    </details>
  )
}

function ImportFactRow() {
  const { activeDocument } = useStudio()
  const record = activeDocument?.importRecord
  if (!record) return null
  return <Row label="Imported"><><Bidi>{record.originalFilename}</Bidi> — source trail unknown</></Row>
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ed-insp-row">
      <span className="w-label ed-insp-key">{label}</span>
      <span className="w-value ed-insp-val">{children}</span>
    </div>
  )
}

export function InspectorTab({
  section,
  format,
  status,
  statuses,
  onSetStatus,
  readout,
  createdAt,
  updatedAt,
  tempo,
  heldBeatComposerOpen,
  onHeldBeatComposerOpenChange,
  onRequestAddHeldBeat,
  revealHeldBeats = null,
  onHeldBeatsRevealed,
  commentSelection = null,
  onCommentSelectionChange = () => undefined,
  onJumpPassage,
  onJumpSourcePassage,
  onJumpToSection,
  onRepinManuscriptPassage,
  passageSelection = null,
  revealComment = null,
  onCommentRevealed,
  revealSourceLink = null,
  onSourceLinkRevealed,
  sectionNote,
}: InspectorTabProps) {
  return (
    <div className="ed-insp">
      <section className="ed-insp-card" aria-label="Selected section">
        <h3 className="w-card-title ed-insp-card-title">Section</h3>
        {section ? (
          <>
            <div className="w-subject ed-insp-section-name">
              <Bidi>{section.title || 'Untitled section'}</Bidi>
            </div>
            <SectionRoleRow section={section} format={format} />
            <SectionStageRow section={section} format={format} />
            <Row label="Words">{countWords(section.body).toLocaleString('en-US')}</Row>
            <SectionCapRow section={section} format={format} />
            {/* "Runtime" is how long this beat PLAYS, counted at the speaking clock the
                `tempo` prop carries. For a Newsletter, Thread or Article there is nothing
                that plays, and `clockTempos` hands every Format a speaking clock anyway —
                so this row was reporting a prose section at the core's 150-wpm spoken
                constant, ignoring the 240 the Format itself declares (ADR 0169). Words
                above is the count those Formats are actually measured in, and the Document
                card's Time row gives the whole piece's reading estimate. */}
            {isSpokenSurface(format) ? (
              <Row label="Runtime">≈ {formatMinutes(runtimeMinutesForText(section.body, tempo))}</Row>
            ) : null}
            <ReelRow section={section} tempo={tempo} />
          </>
        ) : (
          <p className="w-empty ed-insp-empty">No section selected. Scroll to or click a section.</p>
        )}
      </section>

      <ThreadsGroup key={section?.id ?? 'no-section'} section={section} onJumpToSection={onJumpToSection} />

      {/* Beside Keywords, because it reads the very mark that card writes (ADR 0224). */}
      <PillarCarriersGroup section={section} />

      <CommentsGroup section={section} selection={commentSelection} onSelectionChange={onCommentSelectionChange} reveal={revealComment} onRevealed={onCommentRevealed} />

      <SourcesGroup section={section} selection={passageSelection} onJump={onJumpPassage} onJumpSource={onJumpSourcePassage} onRepin={onRepinManuscriptPassage} reveal={revealSourceLink} onRevealed={onSourceLinkRevealed} />

      <HandoffNoteGroup section={section} spec={sectionNote} />

      <TakesGroup section={section} />

      <PromisesGroup section={section} />

      <HeldBeatsGroup
        section={section}
        format={format}
        composerOpen={heldBeatComposerOpen}
        onComposerOpenChange={onHeldBeatComposerOpenChange}
        onRequestAddHeldBeat={onRequestAddHeldBeat}
        reveal={revealHeldBeats}
        onRevealed={onHeldBeatsRevealed}
      />

      <section className="ed-insp-card" aria-label="Document">
        <h3 className="w-card-title ed-insp-card-title">Document</h3>
        <Row label="Format">{format?.label ?? 'Document'}</Row>
        <div className="ed-insp-row">
          <span className="w-label ed-insp-key">Status</span>
          <ChipRadioGroup
            legend="Status"
            name="doc-status"
            options={statuses.map((s) => ({ id: s, label: capitalize(s) }))}
            value={status}
            onChange={onSetStatus}
          />
        </div>
        <Row label="Length">{readout}</Row>
        <ImportFactRow />
        <TwoClocksRow />
        <TargetGroup />
        <Row label="Created">{formatDate(createdAt)}</Row>
        <Row label="Updated">{formatDate(updatedAt)}</Row>
      </section>
    </div>
  )
}
