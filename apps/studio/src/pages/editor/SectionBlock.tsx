import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ClipboardEvent as ReactClipboardEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { linkedMaterialsFor, toggleSectionThread, type Section } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { useAutoGrow } from '@/shared/autoGrow'
import { roleLabel } from './InspectorTab'
import './takes.css'
import './clips.css'
import './coverage.css'

/**
 * One section of the continuous page: an editable heading and an auto-growing
 * body. The body textarea always grows to fit its content (no inner scrollbar), so
 * every section stacks into one vertical scroll (ADR 0003). `dir="auto"` makes
 * both fields flip to right-to-left for Arabic content — the studio's sharp edge.
 *
 * Each section also carries a quiet, hover/focus-revealed tool row: the count of the
 * other versions kept for this section when there are any ("3 takes" — surface brief
 * 001), then add a blank section right after this one, or remove this one (reversibly
 * — the toast lives in the shell). All are real buttons with labels, so they work by
 * keyboard too.
 */
interface SectionBlockProps {
  section: Section
  index: number
  onEditTitle: (id: string, title: string) => void
  onEditBody: (id: string, body: string) => void
  onAddAfter: (id: string) => void
  onRemove: (section: Section, index: number) => void
  register: (id: string, el: HTMLElement | null) => void
  /** Set this section's threads (the named lanes it belongs to). */
  onSetThreads: (id: string, threads: string[]) => void
  /** Every thread that already exists in the document — the "+ thread" picker's options. */
  threadSuggestions: string[]
  /** True when a lane is soloed and this section isn't in it — dim it out of the way. */
  offLane: boolean
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 6v12M6 12h12" strokeLinecap="round" />
    </svg>
  )
}

function RemoveIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M7 7l10 10M17 7L7 17" strokeLinecap="round" />
    </svg>
  )
}

export function SectionBlock({
  section,
  index,
  onEditTitle,
  onEditBody,
  onAddAfter,
  onRemove,
  register,
  onSetThreads,
  threadSuggestions,
  offLane,
}: SectionBlockProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null)
  const { activeDocument, activeFormat, takesForSection, capturePaste } = useStudio()

  // Auto-grow to fit content — mount, content change, width change, window resize,
  // and late font load all refit through the ONE shared observer/listener (not a
  // per-section one; see shared/autoGrow.ts).
  useAutoGrow(bodyRef, [section.body])

  // A stable ref callback so the section registers ONCE, not detach+reattach on
  // every keystroke (which an inline arrow would cause — N6).
  const registerRef = useCallback(
    (el: HTMLElement | null) => register(section.id, el),
    [register, section.id],
  )

  // ---- threads (named lanes this section belongs to) ---------------------
  // The familiar label/tag pattern (Notion / Linear): the current threads as small
  // removable chips, plus a quiet "+ thread" that opens an inline field to type a new
  // name OR pick an existing one from the datalist. Tagging is section-level only.
  const threads = section.threads ?? []
  const [adding, setAdding] = useState(false)
  const [draft, setDraft] = useState('')
  const addRef = useRef<HTMLInputElement>(null)
  const listId = `ed-threads-${section.id}`

  // Focus the field the moment it appears, so the writer can type straight away.
  useEffect(() => {
    if (adding) addRef.current?.focus()
  }, [adding])

  const removeThread = useCallback(
    (thread: string) => {
      onSetThreads(section.id, toggleSectionThread(section, thread).threads ?? [])
    },
    [onSetThreads, section],
  )

  const commitDraft = useCallback(() => {
    const value = draft.trim()
    setDraft('')
    setAdding(false)
    if (!value) return
    // Already on this section → adding again is a no-op; otherwise append it.
    if ((section.threads ?? []).includes(value)) return
    onSetThreads(section.id, toggleSectionThread(section, value).threads ?? [])
  }, [draft, onSetThreads, section])

  const onDraftKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        e.preventDefault()
        commitDraft()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        setDraft('')
        setAdding(false)
      }
    },
    [commitDraft],
  )

  const label = section.title || 'Untitled section'

  // ---- takes (the other versions of this section) -------------------------
  // A count marker, the way Final Cut badges a clip that holds an audition. It shows
  // only when there IS something to flip between — one version is just the section.
  // The count includes the live version, because that is what a writer counts.
  const alternates = takesForSection(section.id)
  const takeCount = alternates.length > 0 ? alternates.length + 1 : 0
  // The Inspector already follows the caret, so the marker just puts the writer in
  // this section and the Takes group is looking at it by the time they get there.
  const focusThisSection = useCallback(() => bodyRef.current?.focus(), [])

  // ---- sources (the material this section rests on) -----------------------
  // The same count-marker grammar as the takes chip beside it: present only when there
  // IS something to say. Most of these links author themselves — see the paste handler
  // on the body below.
  const sources = activeDocument ? linkedMaterialsFor(activeDocument, section.id) : []

  /**
   * PASTE WITH PROVENANCE. The paste itself is left completely alone (no
   * `preventDefault`, no rewriting of what lands) — this only reads the text on its way
   * past and asks the studio whether it came from one of this document's own materials.
   * If it did, the link is made; if not, nothing happens at all.
   */
  const onPasteBody = useCallback(
    (e: ReactClipboardEvent<HTMLTextAreaElement>) => {
      const text = e.clipboardData.getData('text/plain')
      if (text) capturePaste(section.id, text)
    },
    [capturePaste, section.id],
  )

  // ---- what the heading shows (canvas calm, ADR 0013) ---------------------
  // The role marker (HOOK, COLD OPEN) earns its place only when the writer's own
  // title says something different. An untouched section titled "Hook" would
  // otherwise read "— HOOK Hook", twice over, down the whole page.
  const role = section.role ? roleLabel(section.role, activeFormat) : null
  const showRole =
    role !== null && role.trim().toLowerCase() !== section.title.trim().toLowerCase()

  // One "Write…" prompt per page, not one per empty section: the invitation belongs
  // to the FIRST place there is nothing, and a page of empty sections should read as
  // a quiet page, not a column of the same nudge repeated.
  const firstEmptyIndex =
    activeDocument?.sections.findIndex((s) => s.body.trim().length === 0) ?? -1

  return (
    <section
      className={offLane ? 'ed-section is-off-lane' : 'ed-section'}
      data-section-id={section.id}
      aria-label={label}
      ref={registerRef}
    >
      <div className="ed-section-tools">
        {/* Marked for a reel (surface brief 002) — the small "Reel" mark a clip carries
            in a marker panel. Only present when the section IS marked, so an unmarked
            page stays exactly as quiet as it was. Clicking it puts the writer in this
            section, where the Inspector's Reel row can take the mark off again. */}
        {section.reel === true && (
          <button
            type="button"
            className="ed-reel-chip"
            aria-label={`${label} is marked for reel — show it in the Inspector`}
            onClick={focusThisSection}
          >
            Reel
          </button>
        )}
        {/* What this section rests on (lineage.ts) — presence, never a verdict: the
            mark appears when there IS a source, and a section with none says nothing
            at all here. Clicking it puts the writer in this section; the Materials tab
            names the sources and can take a link off again. */}
        {sources.length > 0 && (
          <button
            type="button"
            className="ed-source-chip"
            aria-label={`${label} is linked to ${sources.length} ${
              sources.length === 1 ? 'source' : 'sources'
            }: ${sources.map((m) => m.title.trim() || 'Untitled material').join(', ')}`}
            onClick={focusThisSection}
          >
            {sources.length} {sources.length === 1 ? 'source' : 'sources'}
          </button>
        )}
        {takeCount > 0 && (
          <button
            type="button"
            className="ed-takes-chip"
            aria-label={`${takeCount} takes in ${label} — show them in the Inspector`}
            onClick={focusThisSection}
          >
            {takeCount} takes
          </button>
        )}
        <button
          type="button"
          className="ed-section-tool"
          aria-label={`Add section after ${label}`}
          onClick={() => onAddAfter(section.id)}
        >
          <PlusIcon />
        </button>
        <button
          type="button"
          className="ed-section-tool ed-section-tool--remove"
          aria-label={`Remove ${label}`}
          onClick={() => onRemove(section, index)}
        >
          <RemoveIcon />
        </button>
      </div>

      {/* The heading reads as a manuscript scene marker, not a labelled form field:
          the section role (Hook / Beat / CTA) is folded INTO the heading line as a
          small-caps, letter-spaced accent marker with a short leading rule, and the
          editable title sits on the same line in the display serif. */}
      <div className="ed-section-heading">
        {showRole ? <span className="ed-section-marker">{role}</span> : null}
        <input
          className="ed-section-title"
          aria-label="Section title"
          value={section.title}
          dir="auto"
          placeholder="Untitled section"
          onChange={(e) => onEditTitle(section.id, e.target.value)}
        />
      </div>

      {/* Threads: the section's lanes as small removable chips + a quiet "+ thread"
          affordance. Flat labels, no colour-coded meaning (ADR 0004); keyboard-operable. */}
      <div className="ed-threads">
        {threads.map((thread) => (
          <span key={thread} className="ed-thread">
            <span className="ed-thread-label" dir="auto">
              {thread}
            </span>
            <button
              type="button"
              className="ed-thread-remove"
              aria-label={`Remove thread ${thread} from ${label}`}
              onClick={() => removeThread(thread)}
            >
              <span aria-hidden="true">×</span>
            </button>
          </span>
        ))}
        {adding ? (
          <span className="ed-thread-add">
            <input
              ref={addRef}
              className="ed-thread-input"
              list={listId}
              value={draft}
              dir="auto"
              placeholder="Thread…"
              aria-label={`Add a thread to ${label}`}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={onDraftKeyDown}
              onBlur={commitDraft}
            />
            <datalist id={listId}>
              {threadSuggestions.map((thread) => (
                <option key={thread} value={thread} />
              ))}
            </datalist>
          </span>
        ) : (
          <button
            type="button"
            className="ed-thread-plus"
            aria-label={`Add a thread to ${label}`}
            onClick={() => setAdding(true)}
          >
            + thread
          </button>
        )}
      </div>

      <textarea
        ref={bodyRef}
        className="ed-section-body"
        aria-label={`${section.title || 'Section'} body`}
        value={section.body}
        dir="auto"
        rows={1}
        placeholder={index === firstEmptyIndex ? 'Write…' : undefined}
        onChange={(e) => onEditBody(section.id, e.target.value)}
        onPaste={onPasteBody}
      />
    </section>
  )
}
