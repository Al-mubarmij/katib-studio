import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react'
import { toggleSectionThread, type Section } from '@katib/core'

/**
 * One section of the continuous page: an editable heading and an auto-growing
 * body. The body textarea always grows to fit its content (no inner scrollbar), so
 * every section stacks into one vertical scroll (ADR 0003). `dir="auto"` makes
 * both fields flip to right-to-left for Arabic content — the studio's sharp edge.
 *
 * Each section also carries a quiet, hover/focus-revealed tool pair: add a blank
 * section right after this one, or remove this one (reversibly — the toast lives in
 * the shell). Both are real buttons with labels, so they work by keyboard too.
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

  // Measure the content's natural height and lock the textarea to it — no inner
  // scrollbar, no clipping. Stable so the effects below can depend on it safely.
  const fitBody = useCallback(() => {
    const el = bodyRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [])

  // Grow to fit on mount and on every content change.
  useLayoutEffect(() => {
    fitBody()
  }, [section.body, fitBody])

  // Refit on things that change the WRAPPED height without a content change:
  // the viewport resizing, the textarea's own box changing width, and webfonts
  // loading late (they reflow the text taller). Without this the frozen height
  // clips text. The ResizeObserver refits on width change only, so setting the
  // height back doesn't feed itself an endless resize loop.
  useEffect(() => {
    const el = bodyRef.current
    if (!el) return
    fitBody()

    let lastWidth = el.clientWidth
    const observer = new ResizeObserver((entries) => {
      const width = entries[0]?.contentRect.width ?? lastWidth
      if (width !== lastWidth) {
        lastWidth = width
        fitBody()
      }
    })
    observer.observe(el)

    window.addEventListener('resize', fitBody)

    let cancelled = false
    void document.fonts.ready.then(() => {
      if (!cancelled) fitBody()
    })

    return () => {
      cancelled = true
      observer.disconnect()
      window.removeEventListener('resize', fitBody)
    }
  }, [fitBody])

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

  return (
    <section
      className={offLane ? 'ed-section is-off-lane' : 'ed-section'}
      data-section-id={section.id}
      aria-label={label}
      ref={registerRef}
    >
      <div className="ed-section-tools">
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
        {section.role ? <span className="ed-section-marker">{section.role}</span> : null}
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
        placeholder="Write…"
        onChange={(e) => onEditBody(section.id, e.target.value)}
      />
    </section>
  )
}
