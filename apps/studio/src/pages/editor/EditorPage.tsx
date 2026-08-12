import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import {
  DOC_STATUSES,
  documentThreads,
  findMatches,
  formatTickerReadout,
  replaceAll,
  runChecks,
  type CheckFinding,
  type Section,
} from '@katib/core'
import { cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { EditorToolbar } from './EditorToolbar'
import { Binder } from './Binder'
import { Manuscript } from './Manuscript'
import { FindReplaceBar } from './FindReplaceBar'
import { PropertiesPanel, type PropertiesTab } from './PropertiesPanel'
import './editor.css'

/** How long a removed section stays reversible before the removal simply stands. */
const UNDO_WINDOW_MS = 6000

/** How long a passing (non-sticky) status line stays on screen before it clears. */
const NOTICE_WINDOW_MS = 6000

/**
 * How many undo toasts are shown at once. Removing a run of sections must not bury
 * the page under a wall of toasts, so the newest few show and the rest collapse to
 * one "N more" line (they are all still in the Cuts tray either way).
 */
const MAX_VISIBLE_TOASTS = 3

/** Fallback tempo for the length proxy when a Format doesn't set one. */
const DEFAULT_WPM = 240

// Docked panel widths — sensible defaults, clamped, persisted in localStorage so the
// writer's chosen layout survives reloads. The dividers drag within these bounds.
const LEFT_DEFAULT = 232
const LEFT_MIN = 180
const LEFT_MAX = 360
const RIGHT_DEFAULT = 322
const RIGHT_MIN = 260
const RIGHT_MAX = 460
const LEFT_KEY = 'katib.editor.leftWidth'
const RIGHT_KEY = 'katib.editor.rightWidth'
// One saved workspace layout (the After Effects / Premiere "Workspaces" idea), stored
// as JSON so a single key holds the whole panel arrangement.
const SAVED_LAYOUT_KEY = 'katib.editor.savedLayout'

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n))

/** The saveable panel arrangement: which docks are open and how wide the side docks are. */
interface LayoutState {
  showBinder: boolean
  showProperties: boolean
  leftWidth: number
  rightWidth: number
}

/**
 * Read the one saved layout, widths CLAMPED to the current bounds. Returns null when
 * nothing is saved or the stored value is unusable — a bad/blocked store never throws.
 */
function readSavedLayout(): LayoutState | null {
  try {
    const raw = localStorage.getItem(SAVED_LAYOUT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<LayoutState>
    if (
      typeof parsed.showBinder !== 'boolean' ||
      typeof parsed.showProperties !== 'boolean' ||
      typeof parsed.leftWidth !== 'number' ||
      typeof parsed.rightWidth !== 'number'
    ) {
      return null
    }
    return {
      showBinder: parsed.showBinder,
      showProperties: parsed.showProperties,
      leftWidth: clamp(parsed.leftWidth, LEFT_MIN, LEFT_MAX),
      rightWidth: clamp(parsed.rightWidth, RIGHT_MIN, RIGHT_MAX),
    }
  } catch {
    return null
  }
}

function writeSavedLayout(layout: LayoutState): void {
  try {
    localStorage.setItem(SAVED_LAYOUT_KEY, JSON.stringify(layout))
  } catch {
    // A blocked/full localStorage must never break the editor — layout is best-effort.
  }
}

function readWidth(key: string, fallback: number, lo: number, hi: number): number {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const n = Number.parseInt(raw, 10)
    return Number.isFinite(n) ? clamp(n, lo, hi) : fallback
  } catch {
    return fallback
  }
}

function writeWidth(key: string, value: number): void {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    // A blocked/full localStorage must never break the editor — layout is best-effort.
  }
}

/** A short local clock time for the status bar's "Saved …" readout. */
function formatSavedAt(iso: string): string {
  const time = new Date(iso)
  if (Number.isNaN(time.getTime())) return ''
  return time.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

/** A section that was just removed and is still recoverable via the undo toast. */
interface PendingRemoval {
  key: string
  section: Section
  atIndex: number
}

function CollapseLeftIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * What the editor screen contributes to the app-wide command registry: the state and
 * the callbacks only THIS screen can know about (which docks are open, which lens is
 * on, which section the writer is working in). The shell folds it into the command
 * context, so a menu row, a keyboard shortcut and an on-screen chip are three handles
 * on the same switch. In the library it is simply absent, and every editor-only
 * command greys out.
 */
export interface EditorCommandBridge {
  /** The section the writer is working IN — what the section commands act on. */
  selectedSection: { id: string; title: string } | null
  showSections: boolean
  showProperties: boolean
  hasSavedLayout: boolean
  focusLens: boolean
  skimLens: boolean
  toggleSections: () => void
  toggleProperties: () => void
  toggleFocusLens: () => void
  toggleSkimLens: () => void
  defaultLayout: () => void
  hidePanels: () => void
  saveLayout: () => void
  restoreLayout: () => void
  /** Put the cursor in the document-title field (File ▸ Rename…). */
  rename: () => void
  /** Open the Properties dock on Review and run the writing checks. */
  review: () => void
  versionHistory: () => void
  lockDraft: () => void
  findReplace: () => void
}

interface EditorPageProps {
  /**
   * Hand this screen's commands up to the shell (and null on the way out). Optional so
   * the editor still stands on its own in a test.
   */
  onCommandBridge?: (bridge: EditorCommandBridge | null) => void
}

/**
 * The editor — the non-modal, one-continuous-page writing surface (ADR 0003), laid
 * out as the familiar creative-studio DOCKED WORKSPACE (After Effects / Premiere /
 * Final Cut / Scrivener): a toolbar under the app menu bar, then a three-pane body —
 * a left "Sections" dock (the binder), the centre "Manuscript" that is ALWAYS visible,
 * and a right tabbed "Properties" dock (Inspector · Review · Versions). The side docks
 * collapse and resize; the writing never moves out of reach.
 */
export function EditorPage({ onCommandBridge }: EditorPageProps) {
  const {
    activeDocument,
    activeFormat,
    closeDocument,
    save,
    dirty,
    saving,
    editSection,
    setSectionThreads,
    reorderSections,
    addSection,
    removeSection,
    restoreSection,
    setStatus,
    renameActive,
    addMaterial,
    editMaterial,
    removeMaterial,
    wordCount,
    runtimeMinutes,
    crashRestore,
    lastSavedAt,
    versions,
    restoreVersion,
    lockDraft,
    renameVersion,
    cuts,
    restoreCut,
    notice,
    dismissNotice,
  } = useStudio()

  // The manuscript scroll container + a live map of section-id → element, shared
  // by the binder (scroll-into-view) and the scroll-spy (highlight what's on screen).
  const scrollRef = useRef<HTMLDivElement>(null)
  const sectionEls = useRef(new Map<string, HTMLElement>())

  // "What am I looking at" and "what am I working on" are two different questions,
  // so they get two different answers. Scrolling alone must never re-aim a command
  // at a section the writer only happened to scroll past:
  //  · visibleSectionId — the scroll-spy's answer. Drives the binder highlight ONLY.
  //  · selectedSectionId — where the writer last put the cursor, or the binder row
  //    they clicked. EVERY command that acts on "a section" targets this one. Until
  //    anything has been focused it falls back to what's on screen, so the menus
  //    still do something sensible the moment a document opens.
  const [visibleSectionId, setVisibleSectionId] = useState<string | null>(null)
  const [pickedSectionId, setPickedSectionId] = useState<string | null>(null)
  const selectedSectionId = pickedSectionId ?? visibleSectionId

  // A different document is a different set of sections. File ▸ New, Duplicate and
  // Import all swap the document WITHOUT leaving the editor, so forget the old pick —
  // otherwise the commands would sit greyed out, aimed at a section that isn't here.
  const activeDocId = activeDocument?.id ?? null
  useEffect(() => {
    setVisibleSectionId(null)
    setPickedSectionId(null)
  }, [activeDocId])

  // The docks. Left = Sections (binder); right = Properties (tabbed). Both collapse;
  // the centre Manuscript never hides (ADR 0003). The Properties dock opens by default
  // so the studio reads as "all panels open · no modes" (the mockup's premise).
  const [showBinder, setShowBinder] = useState(true)
  const [showProperties, setShowProperties] = useState(true)
  const [activeTab, setActiveTab] = useState<PropertiesTab>('inspector')

  // The reading/writing LENSES over the manuscript — Focus (dim everything but the
  // paragraph being written) and Skim (collapse the piece to its shape). They live
  // here, not inside the manuscript, because three things drive them now: the header
  // chips, the View menu and a keyboard shortcut. One state, three handles.
  const [focusLens, setFocusLens] = useState(false)
  const [skimLens, setSkimLens] = useState(false)

  // Resizable dock widths (persisted). Applied to the grid as CSS custom properties.
  const [leftWidth, setLeftWidth] = useState(() => readWidth(LEFT_KEY, LEFT_DEFAULT, LEFT_MIN, LEFT_MAX))
  const [rightWidth, setRightWidth] = useState(() =>
    readWidth(RIGHT_KEY, RIGHT_DEFAULT, RIGHT_MIN, RIGHT_MAX),
  )
  useEffect(() => writeWidth(LEFT_KEY, leftWidth), [leftWidth])
  useEffect(() => writeWidth(RIGHT_KEY, rightWidth), [rightWidth])

  // Saveable workspace layouts (the familiar After Effects / Premiere "Workspaces",
  // exposed through the View menu). `hasSavedLayout` is read once and kept in sync when
  // the writer saves, so "Restore saved layout" only lights up once a layout exists.
  const [hasSavedLayout, setHasSavedLayout] = useState(() => readSavedLayout() !== null)

  // The strong default arrangement: both docks open at their default widths.
  const applyDefaultLayout = useCallback(() => {
    setShowBinder(true)
    setShowProperties(true)
    setLeftWidth(LEFT_DEFAULT)
    setRightWidth(RIGHT_DEFAULT)
  }, [])

  // Distraction-free writing: hide both side docks, leave the widths as they are so
  // returning to them keeps the writer's chosen sizes.
  const applyFocusLayout = useCallback(() => {
    setShowBinder(false)
    setShowProperties(false)
  }, [])

  const saveCurrentLayout = useCallback(() => {
    writeSavedLayout({ showBinder, showProperties, leftWidth, rightWidth })
    setHasSavedLayout(true)
  }, [showBinder, showProperties, leftWidth, rightWidth])

  const restoreSavedLayout = useCallback(() => {
    const layout = readSavedLayout()
    if (!layout) return
    setShowBinder(layout.showBinder)
    setShowProperties(layout.showProperties)
    setLeftWidth(layout.leftWidth)
    setRightWidth(layout.rightWidth)
  }, [])

  // Pointer-drag to resize a dock: capture the start point + width, then track moves
  // on the window until pointer-up. A ref holds the teardown so an unmount mid-drag
  // still detaches the listeners.
  const resizeCleanup = useRef<(() => void) | null>(null)
  const startResize = (which: 'left' | 'right') => (e: ReactPointerEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startLeft = leftWidth
    const startRight = rightWidth
    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX
      if (which === 'left') setLeftWidth(clamp(startLeft + dx, LEFT_MIN, LEFT_MAX))
      else setRightWidth(clamp(startRight - dx, RIGHT_MIN, RIGHT_MAX))
    }
    const stop = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', stop)
      document.body.classList.remove('ed-resizing')
      resizeCleanup.current = null
    }
    resizeCleanup.current = stop
    document.body.classList.add('ed-resizing')
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', stop)
  }
  useEffect(() => () => resizeCleanup.current?.(), [])

  // File ▸ Rename… drops the cursor into the manuscript title field — the one place
  // the title is edited (the toolbar shows it read-only).
  const titleInputRef = useRef<HTMLInputElement>(null)
  const focusTitle = useCallback(() => {
    const el = titleInputRef.current
    if (el) {
      el.focus()
      el.select()
    }
  }, [])

  const registerSection = useCallback((id: string, el: HTMLElement | null) => {
    if (el) sectionEls.current.set(id, el)
    else sectionEls.current.delete(id)
  }, [])

  // Jumping to a section (a binder row, a Review finding) is an EXPLICIT pick, so it
  // sets both: the highlight moves at once (before the scroll-spy catches up) and the
  // section commands re-aim at what was just chosen.
  const scrollToSection = useCallback((id: string) => {
    setVisibleSectionId(id)
    setPickedSectionId(id)
    sectionEls.current.get(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  // Selection follows the caret. Focusing any field inside a section block makes that
  // section the target for the section commands — the familiar "you act on what you
  // are typing in". A document-level listener (the same pattern the Lanes menu uses)
  // catches focus wherever it lands, and it only ever CHANGES the pick: focusing the
  // menu bar, the toolbar or a panel leaves the last picked section alone.
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      const target = e.target
      if (!(target instanceof Element)) return
      const id = target.closest('[data-section-id]')?.getAttribute('data-section-id')
      if (id) setPickedSectionId(id)
    }
    document.addEventListener('focusin', onFocusIn)
    return () => document.removeEventListener('focusin', onFocusIn)
  }, [])

  // Deterministic writing checks — the Review tab's data. `null` until run at least
  // once for this view; the tab shows a Run/Refresh affordance either way.
  const [checks, setChecks] = useState<CheckFinding[] | null>(null)
  const runChecksNow = useCallback(() => {
    if (activeDocument) setChecks(runChecks(activeDocument))
  }, [activeDocument])

  // Tools ▸ Review writing: open the dock on the Review tab and run the checks.
  const openReview = useCallback(() => {
    setShowProperties(true)
    setActiveTab('review')
    runChecksNow()
  }, [runChecksNow])

  // File ▸ Version history: open the dock on the Versions tab.
  const openVersions = useCallback(() => {
    setShowProperties(true)
    setActiveTab('versions')
  }, [])

  // File ▸ Lock draft… — the same Versions tab, but the menu item must actually START
  // the thing it names, so it also drops the cursor into the "Name this draft" field.
  // The field lives inside the Properties dock, so we reach it by its DOM marker once
  // the tab has rendered (the way the manuscript reaches a section by data-section-id).
  // A bump counter drives the effect, so repeating the command re-focuses the field.
  const [lockFocusBump, setLockFocusBump] = useState(0)
  const openLockDraft = useCallback(() => {
    setShowProperties(true)
    setActiveTab('versions')
    setLockFocusBump((n) => n + 1)
  }, [])
  useEffect(() => {
    if (lockFocusBump === 0) return
    const el = document.querySelector<HTMLInputElement>('.ed-versions-lock-input')
    if (!el) return
    el.focus()
    el.select()
  }, [lockFocusBump])

  // ---- Find and replace (Edit ▸ Find and replace / ⌘F) -------------------
  // The familiar find bar: a query over the whole document, walked match-by-match,
  // with case-insensitive default. `findIndex` is the current match; it is always
  // read back CLAMPED, so an edit or replace that shrinks the match list can never
  // point past the end.
  const [findOpen, setFindOpen] = useState(false)
  const [findQuery, setFindQuery] = useState('')
  const [findReplacement, setFindReplacement] = useState('')
  const [findCase, setFindCase] = useState(false)
  const [findIndex, setFindIndex] = useState(0)
  const findInputRef = useRef<HTMLInputElement>(null)

  const matches = useMemo(
    () =>
      activeDocument && findQuery
        ? findMatches(activeDocument, findQuery, { caseSensitive: findCase })
        : [],
    [activeDocument, findQuery, findCase],
  )

  // The lanes that exist across the whole document — drives the manuscript's Lanes
  // control and the "+ thread" picker's suggestions. Recomputed only when the doc changes.
  const threads = useMemo(
    () => (activeDocument ? documentThreads(activeDocument) : []),
    [activeDocument],
  )
  const clampedFindIndex = matches.length > 0 ? Math.min(findIndex, matches.length - 1) : -1

  const openFind = useCallback(() => {
    setFindOpen(true)
    setFindIndex(0)
    const el = findInputRef.current
    if (el) {
      el.focus()
      el.select()
    }
  }, [])
  const closeFind = useCallback(() => setFindOpen(false), [])

  // Focus AND select the query when the bar appears, so reopening on a previous
  // search lets the writer type straight over it — the familiar find behaviour.
  // (The ref is null until the bar has rendered, so `openFind`'s own focus/select
  // only fires when it is re-triggered while already open.)
  useEffect(() => {
    if (!findOpen) return
    const el = findInputRef.current
    if (el) {
      el.focus()
      el.select()
    }
  }, [findOpen])

  const gotoNextMatch = () => {
    const len = matches.length
    if (len > 0) setFindIndex((i) => (Math.min(i, len - 1) + 1) % len)
  }
  const gotoPrevMatch = () => {
    const len = matches.length
    if (len > 0) setFindIndex((i) => (Math.min(i, len - 1) - 1 + len) % len)
  }

  const replaceCurrent = () => {
    if (clampedFindIndex < 0 || !activeDocument) return
    const m = matches[clampedFindIndex]
    if (!m) return
    const section = activeDocument.sections.find((s) => s.id === m.sectionId)
    if (!section) return
    const field = m.field === 'title' ? section.title : section.body
    const next = field.slice(0, m.start) + findReplacement + field.slice(m.end)
    editSection(m.sectionId, m.field === 'title' ? { title: next } : { body: next })
    // Leave findIndex put: once this match is gone the following one shifts into
    // its place, so "Replace" naturally advances to the next hit.
  }

  const replaceEveryMatch = () => {
    if (!activeDocument || findQuery.length === 0) return
    const { doc: next, count } = replaceAll(activeDocument, findQuery, findReplacement, {
      caseSensitive: findCase,
    })
    if (count === 0) return
    const before = new Map(activeDocument.sections.map((s) => [s.id, s]))
    for (const s of next.sections) {
      const old = before.get(s.id)
      if (!old) continue
      const patch: { title?: string; body?: string } = {}
      if (old.title !== s.title) patch.title = s.title
      if (old.body !== s.body) patch.body = s.body
      if (patch.title !== undefined || patch.body !== undefined) editSection(s.id, patch)
    }
  }

  const toggleFindCase = () => {
    setFindCase((v) => !v)
    setFindIndex(0)
  }
  const onFindQueryChange = (value: string) => {
    setFindQuery(value)
    setFindIndex(0)
  }

  // Select + scroll the current match into view. Focus stays in the find field, so
  // the match shows as the field's (grey) selection — the browser-find feel. Keyed
  // on primitives only, so it fires once per match change, not on every render.
  const current = clampedFindIndex >= 0 ? matches[clampedFindIndex] : null
  const curSectionId = current?.sectionId ?? ''
  const curField = current?.field ?? ''
  const curStart = current?.start ?? -1
  const curEnd = current?.end ?? -1
  useEffect(() => {
    if (!findOpen || curStart < 0) return
    const sectionEl = sectionEls.current.get(curSectionId)
    const selector = curField === 'title' ? '.ed-section-title' : '.ed-section-body'
    const fieldEl = sectionEl?.querySelector<HTMLInputElement | HTMLTextAreaElement>(selector)
    if (!fieldEl) return
    fieldEl.setSelectionRange(curStart, curEnd)
    fieldEl.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [findOpen, curSectionId, curField, curStart, curEnd])

  // Reversible remove (nothing-lost, mirrors the library's undo-toast). Removing a
  // section takes effect at once, but we capture the whole Section object and its
  // index and keep a toast open for a few seconds; Undo re-inserts it exactly where
  // it was. If the toast expires, the removal simply stands.
  const [removals, setRemovals] = useState<PendingRemoval[]>([])
  const removalTimers = useRef(new Map<string, number>())
  // A live mirror of `removals`, so Undo reads the current list without a side
  // effect inside a state updater (which React StrictMode would double-run).
  const removalsRef = useRef<PendingRemoval[]>([])
  useEffect(() => {
    removalsRef.current = removals
  }, [removals])

  const handleRemoveSection = useCallback(
    (section: Section, atIndex: number) => {
      removeSection(section.id)
      const key = crypto.randomUUID()
      setRemovals((cur) => [...cur, { key, section, atIndex }])
      const timerId = window.setTimeout(() => {
        removalTimers.current.delete(key)
        setRemovals((cur) => cur.filter((r) => r.key !== key))
      }, UNDO_WINDOW_MS)
      removalTimers.current.set(key, timerId)
    },
    [removeSection],
  )

  const handleUndoRemoval = useCallback(
    (key: string) => {
      const timerId = removalTimers.current.get(key)
      if (timerId !== undefined) {
        window.clearTimeout(timerId)
        removalTimers.current.delete(key)
      }
      const target = removalsRef.current.find((r) => r.key === key)
      if (!target) return
      restoreSection(target.section, target.atIndex)
      setRemovals((cur) => cur.filter((r) => r.key !== key))
    },
    [restoreSection],
  )

  // The removal already stands the moment it happens, so on unmount we only need to
  // drop the pending toasts and their timers — no orphaned setState, nothing to undo.
  useEffect(() => {
    const timers = removalTimers.current
    return () => {
      for (const timerId of timers.values()) window.clearTimeout(timerId)
      timers.clear()
    }
  }, [])

  // A plain status line ("Imported 3 documents") is a passing remark — it clears
  // itself after a few seconds. Anything that went WRONG, or that offers a way back
  // (an Undo), stays put until the writer dismisses it: a message you might act on
  // must never vanish while you are reading it.
  const noticeIsSticky = notice ? notice.kind === 'error' || notice.sticky === true : false
  useEffect(() => {
    if (!notice || noticeIsSticky) return
    const t = window.setTimeout(() => dismissNotice(), NOTICE_WINDOW_MS)
    return () => window.clearTimeout(t)
  }, [notice, noticeIsSticky, dismissNotice])

  // Resolve the selection against the LIVE document, so an id left over from a section
  // that has since gone simply reads as "nothing selected" — the commands grey out
  // instead of quietly aiming at thin air.
  const selectedSection = useMemo(
    () =>
      selectedSectionId && activeDocument
        ? (activeDocument.sections.find((s) => s.id === selectedSectionId) ?? null)
        : null,
    [activeDocument, selectedSectionId],
  )

  // ---- what this screen contributes to the command registry ---------------
  // The keyboard lives in ONE place now: the shell dispatches every shortcut from the
  // registry, so ⌘S and ⌘F can never say something different from the File and Edit
  // rows they belong to. This screen just hands up its own state and callbacks.
  // Named down to plain values first, so the bridge is only rebuilt when something a
  // command can actually see has changed (not on every keystroke).
  const selectedId = selectedSection?.id ?? null
  const selectedTitle = selectedSection?.title ?? ''
  const commandBridge = useMemo<EditorCommandBridge>(
    () => ({
      selectedSection: selectedId ? { id: selectedId, title: selectedTitle } : null,
      showSections: showBinder,
      showProperties,
      hasSavedLayout,
      focusLens,
      skimLens,
      toggleSections: () => setShowBinder((v) => !v),
      toggleProperties: () => setShowProperties((v) => !v),
      toggleFocusLens: () => setFocusLens((v) => !v),
      toggleSkimLens: () => setSkimLens((v) => !v),
      defaultLayout: applyDefaultLayout,
      hidePanels: applyFocusLayout,
      saveLayout: saveCurrentLayout,
      restoreLayout: restoreSavedLayout,
      rename: focusTitle,
      review: openReview,
      versionHistory: openVersions,
      lockDraft: openLockDraft,
      findReplace: openFind,
    }),
    [
      selectedId,
      selectedTitle,
      showBinder,
      showProperties,
      hasSavedLayout,
      focusLens,
      skimLens,
      applyDefaultLayout,
      applyFocusLayout,
      saveCurrentLayout,
      restoreSavedLayout,
      focusTitle,
      openReview,
      openVersions,
      openLockDraft,
      openFind,
    ],
  )
  useEffect(() => {
    onCommandBridge?.(commandBridge)
  }, [commandBridge, onCommandBridge])
  // Leaving the editor takes these commands with it — in the library they grey out
  // rather than pointing at a screen that isn't there.
  useEffect(() => () => onCommandBridge?.(null), [onCommandBridge])

  // Scroll-spy: mark the section nearest the top of the manuscript as active, so
  // the binder and Inspector track where you are. Rebuilds when the list changes.
  const sectionKey = activeDocument?.sections.map((s) => s.id).join('|') ?? ''
  useEffect(() => {
    const root = scrollRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length === 0) return
        const topmost = visible.reduce((a, b) =>
          a.boundingClientRect.top <= b.boundingClientRect.top ? a : b,
        )
        const id = topmost.target.getAttribute('data-section-id')
        if (id) setVisibleSectionId(id)
      },
      { root, rootMargin: '0px 0px -68% 0px', threshold: 0 },
    )
    for (const el of sectionEls.current.values()) observer.observe(el)
    return () => observer.disconnect()
  }, [sectionKey])

  if (!activeDocument) return null

  const unit = activeFormat?.lengthUnit ?? 'read-min'
  const readout = formatTickerReadout(wordCount, runtimeMinutes, unit)
  const formatLabel = activeFormat?.label ?? 'Document'
  // The passive save-state readout for the status bar (the explicit-save model,
  // ADR 0011 — this only REPORTS state; the Save action stays in the toolbar).
  const savedAt = lastSavedAt ? formatSavedAt(lastSavedAt) : ''
  const saveState = saving
    ? 'Saving…'
    : dirty
      ? 'Unsaved changes'
      : savedAt
        ? `Saved ${savedAt}`
        : ''
  const backedUpAt = crashRestore.backedUpAt
  const tempo = activeFormat?.tempoWpm ?? DEFAULT_WPM

  // The removal toasts: show the newest few, collapse the rest into one line.
  const shownRemovals = removals.slice(-MAX_VISIBLE_TOASTS)
  const hiddenRemovals = removals.length - shownRemovals.length

  const bodyStyle = {
    '--ed-left-w': `${leftWidth}px`,
    '--ed-right-w': `${rightWidth}px`,
  } as CSSProperties

  return (
    <div className="ed-root">
      <EditorToolbar
        title={activeDocument.title}
        dirty={dirty}
        saving={saving}
        onSave={() => void save()}
        onBack={closeDocument}
      />

      {crashRestore.available && (
        <div className="ed-banner" role="status">
          <span>
            Unsaved changes from a previous session were found
            {backedUpAt ? ` (backed up ${new Date(backedUpAt).toLocaleString()})` : ''}.
          </span>
          <span className="ed-banner-spacer" />
          <button type="button" className="ed-banner-btn" onClick={crashRestore.onRestore}>
            Restore
          </button>
          <button type="button" className="ed-banner-btn ghost" onClick={crashRestore.onDismiss}>
            Dismiss
          </button>
        </div>
      )}

      <div
        className={cn('ed-body', !showBinder && 'no-binder', !showProperties && 'no-properties')}
        style={bodyStyle}
      >
        {showBinder && (
          <aside className="ed-dock ed-dock--left" aria-label="Sections">
            <header className="ed-dock-head">
              <span className="ed-dock-title">Sections</span>
              <button
                type="button"
                className="ed-dock-collapse"
                aria-label="Hide sections"
                onClick={() => setShowBinder(false)}
              >
                <CollapseLeftIcon />
              </button>
            </header>
            <Binder
              sections={activeDocument.sections}
              activeId={visibleSectionId}
              onNavigate={scrollToSection}
              onReorder={reorderSections}
            />
            <div
              className="ed-resizer ed-resizer--end"
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize sections"
              onPointerDown={startResize('left')}
            />
          </aside>
        )}

        <Manuscript
          scrollRef={scrollRef}
          title={activeDocument.title}
          titleInputRef={titleInputRef}
          onRename={renameActive}
          formatLabel={activeFormat?.label ?? 'Document'}
          readout={readout}
          sections={activeDocument.sections}
          onEditTitle={(id, title) => editSection(id, { title })}
          onEditBody={(id, body) => editSection(id, { body })}
          onAddAfter={(id) => addSection(id)}
          onAddAtEnd={() => addSection()}
          onRemove={handleRemoveSection}
          registerSection={registerSection}
          threads={threads}
          onSetSectionThreads={setSectionThreads}
          focus={focusLens}
          onFocusChange={setFocusLens}
          skim={skimLens}
          onSkimChange={setSkimLens}
          findBar={
            findOpen ? (
              <FindReplaceBar
                query={findQuery}
                onQueryChange={onFindQueryChange}
                replacement={findReplacement}
                onReplacementChange={setFindReplacement}
                caseSensitive={findCase}
                onToggleCase={toggleFindCase}
                matchCount={matches.length}
                currentIndex={clampedFindIndex}
                onNext={gotoNextMatch}
                onPrev={gotoPrevMatch}
                onReplace={replaceCurrent}
                onReplaceAll={replaceEveryMatch}
                onClose={closeFind}
                inputRef={findInputRef}
              />
            ) : null
          }
        />

        {showProperties && (
          <PropertiesPanel
            activeTab={activeTab}
            onTabChange={setActiveTab}
            onCollapse={() => setShowProperties(false)}
            onResizeStart={startResize('right')}
            section={selectedSection}
            format={activeFormat}
            status={activeDocument.status}
            statuses={DOC_STATUSES}
            onSetStatus={setStatus}
            readout={readout}
            createdAt={activeDocument.createdAt}
            updatedAt={activeDocument.updatedAt}
            tempo={tempo}
            materials={activeDocument.materials ?? []}
            onAddMaterial={addMaterial}
            onEditMaterial={editMaterial}
            onRemoveMaterial={removeMaterial}
            sections={activeDocument.sections}
            findings={checks}
            onRunChecks={runChecksNow}
            onJump={scrollToSection}
            versions={versions(activeDocument.id)}
            onRestore={(id) => {
              restoreVersion(id)
            }}
            onRenameVersion={renameVersion}
            onLockDraft={lockDraft}
            cuts={cuts(activeDocument.id)}
            onRestoreCut={restoreCut}
          />
        )}
      </div>

      {(notice || removals.length > 0) && (
        <div className="ed-toast-stack" role="status" aria-live="polite">
          {notice && (
            <div className={cn('ed-toast', notice.kind === 'error' && 'is-error')}>
              <span className="ed-toast-text">{notice.text}</span>
              {/* The way back out, when the message carries one (Undo, Retry). The
                  notice's owner decides what it does — and when it goes away. */}
              {notice.action && (
                <button type="button" className="ed-toast-undo" onClick={notice.action.run}>
                  {notice.action.label}
                </button>
              )}
              <button
                type="button"
                className="ed-toast-dismiss"
                aria-label="Dismiss"
                title="Dismiss"
                onClick={dismissNotice}
              >
                ✕
              </button>
            </div>
          )}
          {/* Remove a run of sections and the toasts must not become the page. The
              older ones collapse to one line; every one of them is still in the Cuts
              tray, so nothing is lost by not showing it here. */}
          {hiddenRemovals > 0 && (
            <div className="ed-toast ed-toast-more">
              {hiddenRemovals} more section{hiddenRemovals === 1 ? '' : 's'} removed
            </div>
          )}
          {shownRemovals.map((removal) => (
            <div key={removal.key} className="ed-toast">
              <span className="ed-toast-text">Section removed</span>
              <button
                type="button"
                className="ed-toast-undo"
                onClick={() => handleUndoRemoval(removal.key)}
              >
                Undo
              </button>
            </div>
          ))}
        </div>
      )}

      {/* The bottom status bar — passive readouts only (the mockup's `.statusbar`):
          format · save-state · length. No buttons; the Save action stays in the
          toolbar (explicit-save model, ADR 0011). */}
      <footer className="ed-statusbar">
        <span className="ed-statusbar-item">{formatLabel}</span>
        {saveState ? (
          <>
            <span className="ed-statusbar-sep" aria-hidden="true" />
            <span className="ed-statusbar-item ed-statusbar-saved">{saveState}</span>
          </>
        ) : null}
        <span className="ed-statusbar-item ed-statusbar-length">{readout}</span>
      </footer>
    </div>
  )
}
