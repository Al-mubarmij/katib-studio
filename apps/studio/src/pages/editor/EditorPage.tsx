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
  formatTwoClocks,
  openPromises,
  replaceAll,
  runChecks,
  twoClocksMethod,
  type CheckFinding,
  type Section,
} from '@katib/core'
import { cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { EditorToolbar } from './EditorToolbar'
import { NavigatorDock, isNavigatorTab, type NavigatorTab } from './NavigatorDock'
import { Manuscript } from './Manuscript'
import { ProseCanvas } from './canvas/ProseCanvas'
import { FindReplaceBar } from './FindReplaceBar'
import { PropertiesPanel, isPropertiesTab, type PropertiesTab } from './PropertiesPanel'
import { Shelf, isShelfTab, type ShelfTab } from './Shelf'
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

// Docked panel sizes — sensible defaults, clamped, persisted in localStorage so the
// writer's chosen layout survives reloads. The dividers drag within these bounds.
const LEFT_DEFAULT = 232
const LEFT_MIN = 180
const LEFT_MAX = 360
const RIGHT_DEFAULT = 322
const RIGHT_MIN = 260
const RIGHT_MAX = 460
const SHELF_DEFAULT = 200
const SHELF_MIN = 120
const SHELF_MAX = 420
const LEFT_KEY = 'katib.editor.leftWidth'
const RIGHT_KEY = 'katib.editor.rightWidth'
const SHELF_KEY = 'katib.editor.shelfHeight'
// The model-backed writing canvas, still a PREVIEW (ADR 0014 stage 1): off unless the
// writer turns it on, and remembered once they have.
const PREVIEW_CANVAS_KEY = 'katib.editor.previewCanvas'
// One saved workspace layout (the After Effects / Premiere "Workspaces" idea), stored
// as JSON so a single key holds the whole panel arrangement.
const SAVED_LAYOUT_KEY = 'katib.editor.savedLayout'

const clamp = (n: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, n))

/**
 * The saveable panel arrangement: which containers are open, how big they are, and
 * which tab each tabbed container is showing (ADR 0013 — a workspace is the whole
 * arrangement, not just the widths).
 */
interface LayoutState {
  showNavigator: boolean
  showProperties: boolean
  showShelf: boolean
  leftWidth: number
  rightWidth: number
  shelfHeight: number
  navigatorTab: NavigatorTab
  propertiesTab: PropertiesTab
  shelfTab: ShelfTab
  /** Is the centre showing the new model-backed canvas (ADR 0014 preview)? */
  previewCanvas: boolean
}

const readBool = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback

const readNum = (value: unknown, fallback: number, lo: number, hi: number): number =>
  typeof value === 'number' && Number.isFinite(value) ? clamp(value, lo, hi) : fallback

/**
 * Read the one saved layout, sizes CLAMPED to the current bounds. Returns null when
 * nothing is saved or the stored value is unusable — a bad/blocked store never throws.
 *
 * The shape GREW when the workspace did (the shelf, the tabs). A layout saved by an
 * older build simply has no shelf in it, so those fields read as today's defaults
 * rather than the writer's saved arrangement being thrown away.
 */
function readSavedLayout(): LayoutState | null {
  try {
    const raw = localStorage.getItem(SAVED_LAYOUT_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Record<string, unknown>
    if (
      typeof parsed.showProperties !== 'boolean' ||
      typeof parsed.leftWidth !== 'number' ||
      typeof parsed.rightWidth !== 'number'
    ) {
      return null
    }
    return {
      // `showBinder` is what the left dock was called before it became the Navigator.
      showNavigator: readBool(parsed.showNavigator ?? parsed.showBinder, true),
      showProperties: parsed.showProperties,
      showShelf: readBool(parsed.showShelf, false),
      leftWidth: clamp(parsed.leftWidth, LEFT_MIN, LEFT_MAX),
      rightWidth: clamp(parsed.rightWidth, RIGHT_MIN, RIGHT_MAX),
      shelfHeight: readNum(parsed.shelfHeight, SHELF_DEFAULT, SHELF_MIN, SHELF_MAX),
      navigatorTab: isNavigatorTab(parsed.navigatorTab) ? parsed.navigatorTab : 'sections',
      propertiesTab: isPropertiesTab(parsed.propertiesTab) ? parsed.propertiesTab : 'inspector',
      shelfTab: isShelfTab(parsed.shelfTab) ? parsed.shelfTab : 'findings',
      previewCanvas: readBool(parsed.previewCanvas, false),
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

function readSize(key: string, fallback: number, lo: number, hi: number): number {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const n = Number.parseInt(raw, 10)
    return Number.isFinite(n) ? clamp(n, lo, hi) : fallback
  } catch {
    return fallback
  }
}

function writeSize(key: string, value: number): void {
  try {
    localStorage.setItem(key, String(value))
  } catch {
    // A blocked/full localStorage must never break the editor — layout is best-effort.
  }
}

/** The same pair for an on/off switch the writer flipped (e.g. the canvas preview). */
function readFlag(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : raw === 'true'
  } catch {
    return fallback
  }
}

function writeFlag(key: string, value: boolean): void {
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

/**
 * What the editor screen contributes to the app-wide command registry: the state and
 * the callbacks only THIS screen can know about (which docks are open, which lens is
 * on, which section the writer is working in). The shell folds it into the command
 * context, so a menu row, a keyboard shortcut and an on-screen chip are three handles
 * on the same switch. In the library it is simply absent, and every editor-only
 * command greys out.
 */
export interface EditorCommandBridge {
  /**
   * The section the writer is working IN — what the section commands act on. `reel`
   * rides along because Edit ▸ Mark for reel has to say which way it will flip.
   */
  selectedSection: { id: string; title: string; body: string; reel: boolean } | null
  /** Is the left Navigator dock open (Sections · Materials · Cuts)? */
  showSections: boolean
  showProperties: boolean
  /** Is the bottom shelf open (Findings · Rhythm)? */
  showShelf: boolean
  hasSavedLayout: boolean
  focusLens: boolean
  skimLens: boolean
  /** The Reels lens — read only what is marked for a reel (surface brief 002). */
  reelsLens: boolean
  /** The Coverage lens — which parts of the piece rest on a source, and which don't. */
  coverageLens: boolean
  /** Is the centre showing the new model-backed canvas (ADR 0014 preview, off by default)? */
  previewCanvas: boolean
  toggleSections: () => void
  toggleProperties: () => void
  toggleShelf: () => void
  togglePreviewCanvas: () => void
  toggleFocusLens: () => void
  /** Turning Skim on turns Reels off — they both replace the page. */
  toggleSkimLens: () => void
  /** …and the mirror image: turning Reels on turns Skim off. */
  toggleReelsLens: () => void
  /** Same rule again: turning Coverage on puts whichever other read lens was up away. */
  toggleCoverageLens: () => void
  defaultLayout: () => void
  hidePanels: () => void
  saveLayout: () => void
  restoreLayout: () => void
  /** Put the cursor in the document-title field (File ▸ Rename…). */
  rename: () => void
  /** Open the shelf on Findings and run the writing checks (Tools ▸ Review writing). */
  review: () => void
  /** Open the Properties dock on History (File ▸ Version history). */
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
 * The editor — the non-modal, one-continuous-page writing surface (ADR 0003), laid out
 * as the familiar creative-studio DOCKED WORKSPACE and, since ADR 0013, in exactly four
 * containers with hard budgets, so nothing new ever has to become "another tab":
 *
 *  · left    — NAVIGATOR: the lists you jump to (Sections · Materials · Cuts).
 *  · centre  — MANUSCRIPT: the writing, always visible, carrying nothing but the page.
 *  · right   — PROPERTIES: what is selected, and time (Inspector · History).
 *  · bottom  — SHELF: what runs along the piece (Findings · Rhythm).
 *
 * Every container collapses and resizes, and the arrangement can be saved (View ▸ Save
 * current layout). The writing never moves out of reach.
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
    unlinkMaterial,
    wordCount,
    runtimeMinutes,
    twoClocks,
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

  // The containers. Left = Navigator, right = Properties, bottom = Shelf; all three
  // collapse, the centre Manuscript never hides (ADR 0003). The side docks open by
  // default so the studio reads as "all panels open · no modes" (the mockup's premise);
  // the shelf starts closed and comes up when it is asked for — the writing checks and
  // the rhythm strip are things you pull, never things that lead (Charter).
  const [showNavigator, setShowNavigator] = useState(true)
  const [showProperties, setShowProperties] = useState(true)
  const [showShelf, setShowShelf] = useState(false)
  const [navigatorTab, setNavigatorTab] = useState<NavigatorTab>('sections')
  const [propertiesTab, setPropertiesTab] = useState<PropertiesTab>('inspector')
  const [shelfTab, setShelfTab] = useState<ShelfTab>('findings')

  // The reading/writing LENSES over the manuscript — Focus (dim everything but the
  // paragraph being written) and Skim (collapse the piece to its shape). They live
  // here, not inside the manuscript, because three things drive them now: the header
  // chips, the View menu and a keyboard shortcut. One state, three handles.
  const [focusLens, setFocusLens] = useState(false)
  const [skimLens, setSkimLens] = useState(false)
  // Reels (surface brief 002) — read only the sections marked for a reel, in order.
  const [reelsLens, setReelsLens] = useState(false)
  // Coverage — which parts of the piece rest on a source, and which don't.
  const [coverageLens, setCoverageLens] = useState(false)

  // THE RULE, encoded once, where the lens state lives: Skim, Reels and Coverage all
  // REPLACE the page with a read view, so only ONE of them can be up at a time —
  // turning one on turns the others off. (Focus is a WRITE lens over the page itself,
  // so it is independent of all three and simply has no effect while any is on.) Every
  // handle on these switches — the header chips, the View menu, a shortcut — goes
  // through these setters, so no route can ever leave two lenses fighting over the canvas.
  const showSkim = useCallback((on: boolean) => {
    setSkimLens(on)
    if (on) {
      setReelsLens(false)
      setCoverageLens(false)
    }
  }, [])
  const showReels = useCallback((on: boolean) => {
    setReelsLens(on)
    if (on) {
      setSkimLens(false)
      setCoverageLens(false)
    }
  }, [])
  const showCoverage = useCallback((on: boolean) => {
    setCoverageLens(on)
    if (on) {
      setSkimLens(false)
      setReelsLens(false)
    }
  }, [])

  // Resizable container sizes (persisted). Applied to the grid as CSS custom properties.
  const [leftWidth, setLeftWidth] = useState(() => readSize(LEFT_KEY, LEFT_DEFAULT, LEFT_MIN, LEFT_MAX))
  const [rightWidth, setRightWidth] = useState(() =>
    readSize(RIGHT_KEY, RIGHT_DEFAULT, RIGHT_MIN, RIGHT_MAX),
  )
  const [shelfHeight, setShelfHeight] = useState(() =>
    readSize(SHELF_KEY, SHELF_DEFAULT, SHELF_MIN, SHELF_MAX),
  )
  useEffect(() => writeSize(LEFT_KEY, leftWidth), [leftWidth])
  useEffect(() => writeSize(RIGHT_KEY, rightWidth), [rightWidth])
  useEffect(() => writeSize(SHELF_KEY, shelfHeight), [shelfHeight])

  // Which canvas the centre is showing. The standard one is the default and the shipped
  // one; the new model-backed canvas is a PREVIEW the writer opts into (ADR 0014 stage
  // 1), remembered like every other piece of the layout.
  const [previewCanvas, setPreviewCanvas] = useState(() => readFlag(PREVIEW_CANVAS_KEY, false))
  useEffect(() => writeFlag(PREVIEW_CANVAS_KEY, previewCanvas), [previewCanvas])

  // Saveable workspace layouts (the familiar After Effects / Premiere "Workspaces",
  // exposed through the View menu). `hasSavedLayout` is read once and kept in sync when
  // the writer saves, so "Restore saved layout" only lights up once a layout exists.
  const [hasSavedLayout, setHasSavedLayout] = useState(() => readSavedLayout() !== null)

  // The strong default arrangement: both side docks open at their default sizes, the
  // shelf down — the arrangement a writer should land in.
  const applyDefaultLayout = useCallback(() => {
    setShowNavigator(true)
    setShowProperties(true)
    setShowShelf(false)
    setLeftWidth(LEFT_DEFAULT)
    setRightWidth(RIGHT_DEFAULT)
    setShelfHeight(SHELF_DEFAULT)
  }, [])

  // Distraction-free writing: hide everything around the page, leave the sizes as they
  // are so returning to them keeps the writer's chosen arrangement.
  const applyFocusLayout = useCallback(() => {
    setShowNavigator(false)
    setShowProperties(false)
    setShowShelf(false)
  }, [])

  const saveCurrentLayout = useCallback(() => {
    writeSavedLayout({
      showNavigator,
      showProperties,
      showShelf,
      leftWidth,
      rightWidth,
      shelfHeight,
      navigatorTab,
      propertiesTab,
      shelfTab,
      previewCanvas,
    })
    setHasSavedLayout(true)
  }, [
    showNavigator,
    showProperties,
    showShelf,
    leftWidth,
    rightWidth,
    shelfHeight,
    navigatorTab,
    propertiesTab,
    shelfTab,
    previewCanvas,
  ])

  const restoreSavedLayout = useCallback(() => {
    const layout = readSavedLayout()
    if (!layout) return
    setShowNavigator(layout.showNavigator)
    setShowProperties(layout.showProperties)
    setShowShelf(layout.showShelf)
    setLeftWidth(layout.leftWidth)
    setRightWidth(layout.rightWidth)
    setShelfHeight(layout.shelfHeight)
    setNavigatorTab(layout.navigatorTab)
    setPropertiesTab(layout.propertiesTab)
    setShelfTab(layout.shelfTab)
    setPreviewCanvas(layout.previewCanvas)
  }, [])

  // Pointer-drag to resize a container: capture the start point + size, then track
  // moves on the window until pointer-up. The side docks drag across (width), the
  // shelf drags up and down (height) from its top edge. A ref holds the teardown so
  // an unmount mid-drag still detaches the listeners.
  const resizeCleanup = useRef<(() => void) | null>(null)
  const startResize = (which: 'left' | 'right' | 'shelf') => (e: ReactPointerEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startY = e.clientY
    const startLeft = leftWidth
    const startRight = rightWidth
    const startShelf = shelfHeight
    const onMove = (ev: PointerEvent) => {
      if (which === 'left') {
        setLeftWidth(clamp(startLeft + (ev.clientX - startX), LEFT_MIN, LEFT_MAX))
      } else if (which === 'right') {
        setRightWidth(clamp(startRight - (ev.clientX - startX), RIGHT_MIN, RIGHT_MAX))
      } else {
        setShelfHeight(clamp(startShelf - (ev.clientY - startY), SHELF_MIN, SHELF_MAX))
      }
    }
    const cursorClass = which === 'shelf' ? 'ed-resizing-rows' : 'ed-resizing'
    const stop = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', stop)
      document.body.classList.remove(cursorClass)
      resizeCleanup.current = null
    }
    resizeCleanup.current = stop
    document.body.classList.add(cursorClass)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', stop)
  }
  useEffect(() => () => resizeCleanup.current?.(), [])

  // File ▸ Rename… drops the cursor into the manuscript title — the one place the title
  // is edited (the toolbar shows it read-only). Each canvas reaches its own title its
  // own way: the standard one focuses and selects a text field, the model-backed one
  // puts a selection across the title node and hands that way up here.
  const titleInputRef = useRef<HTMLInputElement>(null)
  const canvasTitleFocus = useRef<(() => void) | null>(null)
  const registerTitleFocus = useCallback((focus: (() => void) | null) => {
    canvasTitleFocus.current = focus
  }, [])
  const focusTitle = useCallback(() => {
    const inCanvas = canvasTitleFocus.current
    if (inCanvas) {
      inCanvas()
      return
    }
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

  // Tools ▸ Review writing: raise the shelf on Findings and run the checks.
  const openReview = useCallback(() => {
    setShowShelf(true)
    setShelfTab('findings')
    runChecksNow()
  }, [runChecksNow])

  // File ▸ Version history: open the Properties dock on History.
  const openVersions = useCallback(() => {
    setShowProperties(true)
    setPropertiesTab('history')
  }, [])

  // File ▸ Lock draft… — the same History tab, but the menu item must actually START
  // the thing it names, so it also drops the cursor into the "Name this draft" field.
  // The field lives inside the Properties dock, so we reach it by its DOM marker once
  // the tab has rendered (the way the manuscript reaches a section by data-section-id).
  // A bump counter drives the effect, so repeating the command re-focuses the field.
  const [lockFocusBump, setLockFocusBump] = useState(0)
  const openLockDraft = useCallback(() => {
    setShowProperties(true)
    setPropertiesTab('history')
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

  // The promises still waiting for a payoff (ADR 0015), resolved to the section each
  // one was set up in so the Findings row can name it and jump to it. A promise whose
  // setup section has since gone still shows — flagged, never quietly dropped.
  const promiseRows = useMemo(() => {
    if (!activeDocument) return []
    return openPromises(activeDocument).map((promise) => {
      const section = activeDocument.sections.find((s) => s.id === promise.setupSectionId)
      return {
        id: promise.id,
        text: promise.setupText,
        sectionId: promise.setupSectionId,
        sectionTitle: section
          ? section.title.trim() || 'Untitled section'
          : 'the section is gone',
      }
    })
  }, [activeDocument])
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
  const selectedBody = selectedSection?.body ?? ''
  const selectedReel = selectedSection?.reel === true
  const commandBridge = useMemo<EditorCommandBridge>(
    () => ({
      selectedSection: selectedId
        ? { id: selectedId, title: selectedTitle, body: selectedBody, reel: selectedReel }
        : null,
      showSections: showNavigator,
      showProperties,
      showShelf,
      hasSavedLayout,
      focusLens,
      skimLens,
      reelsLens,
      coverageLens,
      previewCanvas,
      toggleSections: () => setShowNavigator((v) => !v),
      toggleProperties: () => setShowProperties((v) => !v),
      toggleShelf: () => setShowShelf((v) => !v),
      togglePreviewCanvas: () => setPreviewCanvas((v) => !v),
      toggleFocusLens: () => setFocusLens((v) => !v),
      // Every lens toggle goes through the exclusive setters above, so a menu row and a
      // header chip can never disagree about which lens is up.
      toggleSkimLens: () => showSkim(!skimLens),
      toggleReelsLens: () => showReels(!reelsLens),
      toggleCoverageLens: () => showCoverage(!coverageLens),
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
      selectedBody,
      selectedReel,
      showNavigator,
      showProperties,
      showShelf,
      hasSavedLayout,
      focusLens,
      skimLens,
      reelsLens,
      coverageLens,
      showSkim,
      showReels,
      showCoverage,
      previewCanvas,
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
    // `previewCanvas` is in here because switching canvas replaces every section
    // element on the page while the list of section IDS stays the same — without it
    // the spy would go on watching elements that are no longer in the document.
  }, [sectionKey, previewCanvas])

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
    '--ed-shelf-h': `${shelfHeight}px`,
  } as CSSProperties

  // ONE find bar, shown above whichever canvas is on. Both canvases search the same
  // document through the same core functions, so the bar cannot say something different
  // depending on which one the writer opted into (ADR 0014 stage 2).
  const findBar = findOpen ? (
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

      {/* The shelf needs no class of its own: its grid row is `auto`, so when the
          shelf is down the row simply has nothing in it and takes no height. */}
      <div
        className={cn(
          'ed-body',
          !showNavigator && 'no-navigator',
          !showProperties && 'no-properties',
        )}
        style={bodyStyle}
      >
        {showNavigator && (
          <NavigatorDock
            activeTab={navigatorTab}
            onTabChange={setNavigatorTab}
            onCollapse={() => setShowNavigator(false)}
            onResizeStart={startResize('left')}
            sections={activeDocument.sections}
            visibleSectionId={visibleSectionId}
            onNavigate={scrollToSection}
            onReorder={reorderSections}
            materials={activeDocument.materials ?? []}
            onAddMaterial={addMaterial}
            onEditMaterial={editMaterial}
            onRemoveMaterial={removeMaterial}
            links={activeDocument.links ?? []}
            onUnlinkMaterial={unlinkMaterial}
            cuts={cuts(activeDocument.id)}
            onRestoreCut={restoreCut}
          />
        )}

        {/* One centre, two canvases. The standard one ships and is the default; the
            model-backed one is the ADR 0014 preview, opted into from View. Both read
            and write the SAME document through the same provider actions, so the
            binder, the Inspector, save, undo and the crash backup do not care which
            one is on screen. */}
        {previewCanvas ? (
          <ProseCanvas
            scrollRef={scrollRef}
            registerSection={registerSection}
            registerTitleFocus={registerTitleFocus}
            onSelectSection={setPickedSectionId}
            onRemove={handleRemoveSection}
            threads={threads}
            find={findOpen ? { matches, current: clampedFindIndex } : null}
            focus={focusLens}
            onFocusChange={setFocusLens}
            skim={skimLens}
            onSkimChange={showSkim}
            reels={reelsLens}
            onReelsChange={showReels}
            coverage={coverageLens}
            onCoverageChange={showCoverage}
            findBar={findBar}
          />
        ) : (
          <Manuscript
            scrollRef={scrollRef}
            title={activeDocument.title}
            titleInputRef={titleInputRef}
            onRename={renameActive}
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
            onSkimChange={showSkim}
            reels={reelsLens}
            onReelsChange={showReels}
            coverage={coverageLens}
            onCoverageChange={showCoverage}
            findBar={findBar}
          />
        )}

        {showProperties && (
          <PropertiesPanel
            activeTab={propertiesTab}
            onTabChange={setPropertiesTab}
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
            versions={versions(activeDocument.id)}
            onRestore={(id) => {
              restoreVersion(id)
            }}
            onRenameVersion={renameVersion}
            onLockDraft={lockDraft}
          />
        )}

        {showShelf && (
          <Shelf
            activeTab={shelfTab}
            onTabChange={setShelfTab}
            onCollapse={() => setShowShelf(false)}
            onResizeStart={startResize('shelf')}
            findings={checks}
            onRunChecks={runChecksNow}
            onJump={scrollToSection}
            promises={promiseRows}
            sections={activeDocument.sections}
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
          format · save-state · both clocks · length. No buttons; the Save action stays
          in the toolbar (explicit-save model, ADR 0011).

          TWO CLOCKS (ADR 0015): the reading time and the speaking time sit side by
          side, because apart they can't be compared and "reads short, plays long" is
          exactly what a writer needs to catch. Nothing new is computed — they are the
          two numbers the app already had. The tooltip carries the method, the way
          every proxy here must (ADR 0004). */}
      <footer className="ed-statusbar">
        <span className="ed-statusbar-item">{formatLabel}</span>
        {saveState ? (
          <>
            <span className="ed-statusbar-sep" aria-hidden="true" />
            <span className="ed-statusbar-item ed-statusbar-saved">{saveState}</span>
          </>
        ) : null}
        <span className="ed-statusbar-item ed-statusbar-clocks" title={twoClocksMethod(twoClocks)}>
          {formatTwoClocks(twoClocks)}
        </span>
        <span className="ed-statusbar-item ed-statusbar-length">{readout}</span>
      </footer>
    </div>
  )
}
