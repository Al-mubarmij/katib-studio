/**
 * The manuscript, drawn by the document editor engine (ADR 0014).
 *
 * Same page, same reading column, same type: the writer should not be able to tell by
 * looking. What changed is underneath — the whole piece is now ONE editable document
 * instead of a stack of separate text boxes, which is what makes cross-section
 * selection, inline find highlights and a caret-driven Focus lens possible at all.
 *
 * It plugs into the studio through the existing provider actions, so save,
 * dirty, the crash backup, version history, the Cuts tray, the binder and the Inspector
 * all keep working with nothing changed on their side.
 *
 * Its parity paths remain ordinary studio behavior:
 *  · find and replace paints every hit on the page, and Replace goes out through the
 *    ordinary `editSection` — see `onChange` and the note on the find box below;
 *  · every section carries its tool row again (add after · remove · Reel · N takes);
 *  · Focus dims to the PARAGRAPH holding the caret, not the whole section;
 *  · Skim and Reels replace the writing page, and
 *    the lens chips above the canvas are literally the same component (ManuscriptMasthead).
 */
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type ReactNode,
  type RefObject,
} from 'react'
import {
  deliverablesOf,
  linkedMaterialsFor,
  marksOf,
  sameTextMarks,
  type Section,
  type TextMark,
  type TextMarkKind,
} from '@katib/core'
import { cn } from '@katib/ui'
import { useStudio, type EditOptions } from '@/features/session/StudioProvider'
import { roleLabel } from '../InspectorTab'
import { CoverageView } from '../CoverageView'
import { ManuscriptMasthead } from '../ManuscriptMasthead'
import { ReelsLens } from '../ReelsLens'
import { SkimView } from '../SkimView'
import { TeleprompterLens } from '../TeleprompterLens'
import {
  useProseCanvas,
  type CanvasBodySelection,
  type CanvasChangeMeta,
  type CanvasSelectionSpan,
} from './useProseCanvas'
import { SelectionCommentBar } from './SelectionCommentBar'
import { ALL_MARKS_SHOWN, type CanvasChrome, type CanvasFind, type CanvasMarkVisibility } from './chrome'
import { type SectionToolsHandlers, type SectionToolsInfo } from './sectionTools'
import { type CanvasDoc } from './sync'
import '../takes.css'
import '../clips.css'
import '../coverage.css'
import './canvas.css'
import './marks.css'

interface ProseCanvasProps {
  /** The scrolling element, shared with the binder's jump-to and the scroll-spy. */
  scrollRef: RefObject<HTMLDivElement | null>
  /** Hand each section's element to the page for navigation and scroll tracking. */
  registerSection: (id: string, el: HTMLElement | null) => void
  /**
   * Hand up the way to put the writer in the document title (File ▸ Rename…), and null
   * on the way out. The title is part of the document, so the page asks the canvas to
   * select it.
   */
  registerTitleFocus?: (focus: (() => void) | null) => void
  registerRangeActions?: (actions: { read: () => CanvasBodySelection | null; focus: (sectionId: string, start: number, end: number) => void; focusSection: (sectionId: string) => void } | null) => void
  /**
   * Hand the FORMATTING toggle up while this canvas is on screen, so ⌘B and the Edit
   * menu reach the same engine call the contextual bar makes (ADR 0035 §7). Same shape
   * and same lifetime as `registerTitleFocus` above: only the canvas can mark a range.
   */
  registerFormatting?: (toggle: ((kind: TextMarkKind) => void) | null) => void
  /**
   * Whether there is anything to format right now — ANY real selection, which is a
   * looser test than the anchored kinds' `onBodySelectionChange`. Reported separately so
   * the Edit menu greys exactly when the bar's own row would be useless.
   */
  onCanFormatChange?: (can: boolean) => void
  onBodySelectionChange?: (selection: CanvasBodySelection | null) => void
  /**
   * Start a comment on the current body selection — the contextual button raised over the
   * selection routes here, the exact same path as Edit ▸ Add comment (ADR 0019).
   */
  onAddComment?: () => void
  /** Start an on-screen-text note over the selection (ADR 0025). */
  onAddOnScreenText?: () => void
  /** Start a quote card over the selection (ADR 0025). */
  onAddQuoteCard?: () => void
  /** The pack's own words for those two, so no label is invented in the canvas. */
  screenNoteLabels?: { onScreenText: string; quoteCard: string }
  /**
   * True while a project view fills the middle and the manuscript is hidden.
   *
   * The canvas stays MOUNTED when that happens (ADR 0023), which is the whole point —
   * the caret and the undo history survive. But the selection bar renders through a
   * PORTAL onto `document.body`, so hiding the manuscript does not hide it, and it
   * would float over Packaging or a Deliverable pointing at writing nobody can see.
   * Found in the fresh-browser walkthrough for ADR 0025.
   */
  manuscriptHidden?: boolean
  /** The caret moved into a section — what the section commands and the Inspector act on. */
  onSelectSection?: (id: string) => void
  /**
   * Add a section and REVEAL it (N1). Optional: without it the canvas adds one through
   * the provider exactly as it always did, and the page simply does not move.
   */
  onAddSection?: (afterId?: string) => void
  /** Take the writer to a section's role, from the marker that prints it (N1). */
  onEditRole?: (id: string) => void
  /**
   * This section's DELIVERY mark as writer-facing words, or '' (`FR-U264`, ADR 0036 §2).
   * Resolved above the canvas because the vocabulary is pack DATA and the value lives in
   * the deliverables record — the canvas is told the word, never how to find it.
   */
  deliveryLabels?: (sectionId: string) => string
  /** Take the writer to that section's row in the shot list — the mark's one home. */
  onOpenDelivery?: (sectionId: string) => void
  /** Which anchored kinds are drawn (View ▸ Marks). All of them by default. */
  marks?: CanvasMarkVisibility
  /** Remove a section reversibly — the shell's Cuts-tray + undo-toast path. */
  onRemove: (section: Section, index: number) => void
  /** The lanes that exist in this document (the Lanes chip's options). */
  threads: string[]
  /** What the find bar is asking to be painted, or `null` while it is closed. */
  find: CanvasFind | null
  /** The lenses. Owned by the page above — the chips here are one handle on them. */
  focus: boolean
  onFocusChange: (on: boolean) => void
  skim: boolean
  onSkimChange: (on: boolean) => void
  reels: boolean
  onReelsChange: (on: boolean) => void
  /** Coverage — which parts rest on a source. The third read lens; same mounting. */
  coverage: boolean
  onCoverageChange: (on: boolean) => void
  /** A temporary read-only History comparison that replaces, but never unmounts, the canvas. */
  /** The teleprompter lens (ADR 0036 §1) — the fourth member of the exclusive family. */
  prompter: boolean
  onPrompterChange: (on: boolean) => void
  /** Is the Centre's materials pane open (ADR 0040)? Drives the masthead's Materials chip. */
  materialsBesideOpen: boolean
  /** Toggle that pane wholesale — the chip's own click. */
  onToggleMaterialsBeside: () => void
  comparisonLens?: ReactNode
  /** Optional bar pinned to the top of the page (the find-bar slot). */
  findBar?: ReactNode
  /**
   * The line a DERIVED document draws at the top of its page — where it came from, and
   * whether that source has been saved since (ADR 0038). A node rather than a flag,
   * because the canvas has no business knowing what lineage is; absent for every ordinary
   * document, which is the whole library today.
   */
  lineage?: ReactNode
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 6v12M6 12h12" strokeLinecap="round" />
    </svg>
  )
}

export function ProseCanvas({
  scrollRef,
  registerSection,
  registerTitleFocus,
  registerFormatting,
  onCanFormatChange,
  registerRangeActions,
  onBodySelectionChange,
  onAddComment,
  onAddOnScreenText,
  onAddQuoteCard,
  screenNoteLabels,
  manuscriptHidden,
  onSelectSection,
  onAddSection,
  onEditRole,
  deliveryLabels,
  onOpenDelivery,
  marks,
  onRemove,
  threads,
  find,
  focus,
  onFocusChange,
  skim,
  onSkimChange,
  reels,
  onReelsChange,
  coverage,
  onCoverageChange,
  prompter,
  onPrompterChange,
  materialsBesideOpen,
  onToggleMaterialsBeside,
  comparisonLens,
  findBar,
  lineage,
}: ProseCanvasProps) {
  const {
    activeDocument,
    activeFormat,
    addSection,
    editSection,
    renameActive,
    capturePaste,
    registerCanvasHistory,
    undo,
    redo,
    takesForSection,
  } = useStudio()

  // Nothing to mount an editor over until there is at least one section. The page then
  // shows the calm empty state instead.
  const source = activeDocument && activeDocument.sections.length > 0 ? activeDocument : null
  const sections = useMemo(() => activeDocument?.sections ?? [], [activeDocument])

  // Solo a lane — the same local read lens the standard page has. It is held here (not
  // in the masthead) because each canvas does something different with the answer: the
  // standard page dims section components, this one dims section NODES.
  const [solo, setSolo] = useState<string | null>(null)
  const activeSolo = solo !== null && threads.includes(solo) ? solo : null

  // Skim, Reels and Coverage all REPLACE the page with a read view, so "am I reading?"
  // is one question with one answer.
  const lensOn = skim || reels || coverage || prompter || comparisonLens != null

  // The scene marker (HOOK, COLD OPEN) beside a heading. It earns its place only when
  // the writer's own title says something different — otherwise the line would read
  // "— HOOK Hook", twice over, down the whole page.
  const marker = useCallback(
    (section: { role?: string; title: string }) => {
      if (!section.role) return ''
      const label = roleLabel(section.role, activeFormat)
      return label.trim().toLowerCase() === section.title.trim().toLowerCase() ? '' : label
    },
    [activeFormat],
  )

  // What the writer typed, on its way back into the studio. Only what actually changed
  // is sent, and it goes through the ordinary actions — so the document goes dirty and
  // the crash backup arms itself through the same provider path.
  //
  // `record: false` is the one difference, and it is the whole of stage 3's undo story:
  // the canvas's own history ALREADY holds this keystroke, at text grain and with the
  // caret. Recording it in the studio's stack as well would mean two stacks holding the
  // same edit — and a ⌘Z that took it back twice (ADR 0014 stage 3).
  //
  // Replace and Replace all take this SAME road from the other end: the find bar edits
  // the document through `editSection` (recorded, because nothing in the canvas made
  // it), the document comes back down, and the canvas patches it in. The echo guard
  // cannot swallow that, because the echo is a fingerprint of the WRITING — and a
  // replace, by definition, changed the writing.
  const onChange = useCallback(
    (next: CanvasDoc, meta: CanvasChangeMeta) => {
      const doc = activeDocument
      if (!doc) return
      const options: EditOptions = {
        record: false,
        historyNavigation: meta.historyNavigation,
      }
      if (next.title !== doc.title) renameActive(next.title, options)
      const before = new Map(doc.sections.map((s) => [s.id, s]))
      for (const section of next.sections) {
        const old = before.get(section.id)
        // A section the document doesn't know about can only come from a structural
        // edit, which the canvas doesn't allow (see keymap.ts). Leave it alone rather
        // than inventing one.
        if (!old) continue
        const patch: { title?: string; body?: string; marks?: readonly TextMark[] } = {}
        if (old.title !== section.title) patch.title = section.title
        const marksChanged = !sameTextMarks(marksOf(old), section.marks, section.body)
        if (old.body !== section.body || marksChanged) {
          patch.body = section.body
          // The canvas ALWAYS supplies its marks with its body (ADR 0035 §5): it is the
          // one place that knows where every span landed after the keystroke, so the
          // provider never has to fall back to the conservative remap for an edit
          // nothing had to guess about.
          patch.marks = section.marks
        }
        if (patch.title !== undefined || patch.body !== undefined) {
          editSection(section.id, patch, options)
        }
      }
    },
    [activeDocument, editSection, renameActive],
  )

  // What each section's tool row is showing. Every fact comes from its existing owner:
  // takes from the provider and source lineage from the core document query.
  const sectionInfo = useMemo(() => {
    const map = new Map<string, SectionToolsInfo>()
    for (const section of sections) {
      const alternates = takesForSection(section.id)
      const delivery = deliveryLabels?.(section.id) ?? ''
      map.set(section.id, {
        label: section.title || 'Untitled section',
        reel: section.reel === true,
        ...(delivery ? { delivery } : {}),
        // The count includes the live version, because that is what a writer counts.
        takes: alternates.length > 0 ? alternates.length + 1 : 0,
        sources: activeDocument
          ? linkedMaterialsFor(activeDocument, section.id).map(
              (material) => material.title.trim() || 'Untitled material',
            )
          : [],
        offLane: activeSolo !== null && !(section.threads ?? []).includes(activeSolo),
      })
    }
    return map
  }, [activeDocument, sections, takesForSection, activeSolo, deliveryLabels])

  // The handle the canvas hands back, so a chip can put the writer in a section.
  // A ref, because the tool-row handlers below are built before the editor exists.
  const focusSectionRef = useRef<(id: string) => void>(() => {})

  // Adding a section goes through the page when it is there, because REVEALING the new
  // one (scroll · caret in its title · pulse) needs the jump machinery the page owns —
  // and because the "+" chip, the button at the foot of the page and the Edit-menu row
  // must all do the same thing (QA 11).
  const addSectionHere = useCallback(
    (afterId?: string) => (onAddSection ? onAddSection(afterId) : addSection(afterId)),
    [onAddSection, addSection],
  )

  const handlers = useMemo<SectionToolsHandlers>(
    () => ({
      onAddAfter: (id) => addSectionHere(id),
      onRemove: (id) => {
        const index = sections.findIndex((s) => s.id === id)
        const section = sections[index]
        if (section) onRemove(section, index)
      },
      // The Inspector already follows the caret, so a chip just puts the writer in this
      // section and the Takes / Reel rows are looking at it by the time they arrive.
      onPick: (id) => focusSectionRef.current(id),
      onEditRole,
      onOpenDelivery,
    }),
    [addSectionHere, onRemove, sections, onEditRole, onOpenDelivery],
  )

  const chrome = useMemo<CanvasChrome>(
    // A read lens replaces the page, so nothing is drawn over it while one is up.
    () => ({
      find: lensOn ? null : find,
      focus: focus && !lensOn,
      sections: sectionInfo,
      handlers,
      marks: marks ?? ALL_MARKS_SHOWN,
      // The third member of the anchored family finally draws (ADR 0025). The record
      // and its detachment rules are untouched — what changed is that the page now says
      // a range is spoken for.
      screenNotes: (activeDocument ? (deliverablesOf(activeDocument).screenNotes ?? []) : []).map((note) => ({
        id: note.id,
        sectionId: note.anchor.sectionId,
        start: note.anchor.start,
        end: note.anchor.end,
        attached: note.anchor.state === 'attached',
      })),
      comments: (activeDocument?.comments ?? []).map((comment) => ({
        sectionId: comment.anchor.sectionId,
        start: comment.anchor.start,
        end: comment.anchor.end,
        state: comment.state,
        attached: comment.anchor.state === 'attached',
      })),
      passageLinks: (activeDocument?.passageLinks ?? []).map((link) => ({
        id: link.id,
        sectionId: link.manuscript.sectionId,
        start: link.manuscript.start,
        end: link.manuscript.end,
        attached: link.manuscript.state === 'attached',
      })),
    }),
    [
      find,
      focus,
      lensOn,
      sectionInfo,
      handlers,
      marks,
      // The whole document, because the screen-note anchors are read through
      // `deliverablesOf` rather than off a field of their own. The repaint is still
      // guarded by `chromeSignature`, so an ordinary keystroke costs a memo and nothing
      // more (see useProseCanvas).
      activeDocument,
    ],
  )

  // The live body selection, kept here so the contextual "Add comment" button can be
  // raised over it. It rides alongside the page's own `onBodySelectionChange` — the same
  // signal, just also read locally — so the button appears on exactly the selections the
  // Edit-menu command is enabled for, and no others.
  // The selection the bar has already been used on. Acting on a selection must put the
  // bar away at once, or it hangs over the composer it just opened — but the selection
  // itself stays exactly as it is, because the composer is about to read it.
  const [usedToken, setUsedToken] = useState<string | null>(null)
  const handleBodySelectionChange = useCallback(
    (selection: CanvasBodySelection | null) => {
      onBodySelectionChange?.(selection)
    },
    [onBodySelectionChange],
  )
  // How far the selection reaches, which is not the same question as whether an action
  // can act on it — a cross-section selection is real and gets an answer (QA 4).
  const [selectionSpan, setSelectionSpan] = useState<{ span: CanvasSelectionSpan; token: string }>({
    span: 'none',
    token: '',
  })
  const handleSelectionSpanChange = useCallback(
    (span: CanvasSelectionSpan, token: string) => setSelectionSpan({ span, token }),
    [],
  )
  /*
   * Which formatting the bar draws as pressed. It is read from the ENGINE rather than
   * kept as state, because the engine is the only thing that knows what covers the whole
   * of a selection — the tick is just what says "ask again", after a selection change or
   * after the writer pressed one of the buttons.
   */
  const [markTick, setMarkTick] = useState(0)

  const {
    mountRef,
    focusSection,
    focusTitle,
    readBodySelection,
    selectionRect,
    focusBodyRange,
    placeCaretNear,
    toggleMark,
    activeMarks,
  } = useProseCanvas({
    doc: source,
    marker,
    onChange,
    onPaste: capturePaste,
    onSelectSection,
    onBodySelectionChange: handleBodySelectionChange,
    onSelectionSpanChange: handleSelectionSpanChange,
    // The caret lands in the writing when a document opens — unless the manuscript is
    // not what is on screen, in which case there is nothing to land in yet.
    autoFocus: !manuscriptHidden,
    registerSection,
    chrome,
    // ⌘Z reaches the canvas through the studio, not through a key bound in here, so
    // there is one visible undo and one honest Edit menu (ADR 0014 stage 3).
    onHistory: registerCanvasHistory,
    // Native Edit-menu and platform editing gestures arrive as beforeinput rather than
    // keydown. They still enter through the same two-ledger provider commands.
    onHistoryUndo: undo,
    onHistoryRedo: redo,
  })
  useEffect(() => {
    focusSectionRef.current = focusSection
  }, [focusSection])

  // File ▸ Rename… has to reach the title, and only the canvas can put a selection in
  // the document. Handed up while this canvas is on screen, taken back when it goes.
  useEffect(() => {
    if (!registerTitleFocus) return
    registerTitleFocus(focusTitle)
    return () => registerTitleFocus(null)
  }, [registerTitleFocus, focusTitle])
  useEffect(() => {
    onCanFormatChange?.(selectionSpan.span !== 'none' && !lensOn && !manuscriptHidden)
  }, [onCanFormatChange, selectionSpan.span, lensOn, manuscriptHidden])
  useEffect(() => {
    if (!registerFormatting) return
    registerFormatting(toggleMark)
    return () => registerFormatting(null)
  }, [registerFormatting, toggleMark])
  useEffect(() => {
    if (!registerRangeActions) return
    registerRangeActions({ read: readBodySelection, focus: focusBodyRange, focusSection })
    return () => registerRangeActions(null)
  }, [registerRangeActions, readBodySelection, focusBodyRange, focusSection])

  // Does the writing itself hold focus? The floating bar is anchored to a selection the
  // ENGINE still holds, and ProseMirror keeps that selection after focus has moved
  // somewhere else entirely — so the bar was seen hanging in its old place over a
  // selection the writer had plainly abandoned (QA 4, reproduced twice). Focus is the
  // honest test: the bar belongs to the writing, so it goes when the writing does. The
  // selection itself is untouched, which is what keeps Edit ▸ Add comment, the palette
  // and ⌥⌘M enabled on exactly the same selections as before (ADR 0019).
  const [writingHasFocus, setWritingHasFocus] = useState(false)
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const onIn = () => setWritingHasFocus(true)
    const onOut = () => setWritingHasFocus(false)
    mount.addEventListener('focusin', onIn)
    mount.addEventListener('focusout', onOut)
    setWritingHasFocus(mount.contains(document.activeElement))
    return () => {
      mount.removeEventListener('focusin', onIn)
      mount.removeEventListener('focusout', onOut)
    }
  }, [mountRef, source])

  /**
   * ONE CONTINUOUS PAGE TO CLICK AT (ADR 0003, QA 9).
   *
   * Clicking the gap between two sections, or the run of page under the last one, did
   * nothing at all: focus stayed on `<body>` and no caret appeared, so the sections read
   * as separate inert blocks rather than one document. Now the nearest place in the
   * writing takes the caret, which is what Word and Google Docs do with the same click.
   *
   * This half answers the clicks that never reach the editor at all: the scroller, the
   * reading column's own padding, the run of page under the last section. Clicks INSIDE
   * the editor — the gap between two sections is a section's margin, and still inside
   * it — are the drawing plugin's, because ProseMirror settles its own mouse selection
   * on mouse-UP and would otherwise overwrite anything decided out here (see chrome.ts).
   * A click on real text, a button, a chip or a field is left exactly as it was.
   */
  const handlePageMouseDown = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (event.button !== 0 || lensOn) return
      const target = event.target
      if (!(target instanceof Element)) return
      if (target.closest('.pc-editor')) return
      if (target.closest('button, a, input, textarea, select, [contenteditable="true"]')) return
      if (target.closest('.ed-ms-head')) return
      if (placeCaretNear(event.clientX, event.clientY)) event.preventDefault()
    },
    [lensOn, placeCaretNear],
  )

  const activeMarkList = useMemo(
    () => activeMarks(),
    // `markTick` and the selection token are the two reasons the answer can change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [activeMarks, markTick, selectionSpan.token],
  )

  // Picking a row out of a read lens means: leave the lens and take me to that section.
  // The editor is still mounted underneath (the lens only hides it), so the caret can be
  // placed straight away — no waiting for a re-render, and the undo history survives.
  const pickSection = useCallback(
    (id: string) => {
      onSkimChange(false)
      onReelsChange(false)
      onCoverageChange(false)
      onPrompterChange(false)
      requestAnimationFrame(() => focusSection(id))
    },
    [onSkimChange, onReelsChange, onCoverageChange, onPrompterChange, focusSection],
  )

  return (
    <main className="ed-manuscript">
      {findBar}
      {/* Not a control: this places the caret when the writer clicks the page's empty
          margin, resolved by ProseMirror itself (ADR 0028's smooth-page contract). The
          keyboard equivalent is the caret, already inside the editable region. */}
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions */}
      <div className="ed-ms-scroll" ref={scrollRef} onMouseDown={handlePageMouseDown}>
        <div className={cn('ed-column pc-column', prompter && 'is-prompter')}>
          <ManuscriptMasthead
            bare={!lensOn}
            threads={threads}
            solo={activeSolo}
            onSoloChange={setSolo}
            focus={focus}
            onFocusChange={onFocusChange}
            skim={skim}
            onSkimChange={onSkimChange}
            reels={reels}
            onReelsChange={onReelsChange}
            coverage={coverage}
            onCoverageChange={onCoverageChange}
            prompter={prompter}
            onPrompterChange={onPrompterChange}
            materialsBeside={materialsBesideOpen}
            onMaterialsBesideChange={onToggleMaterialsBeside}
          />

          {/* Above the writing and inside the column, so it is read on arrival and then
              left behind. It stays up under a read lens too: it is a fact about the whole
              document, not about the manuscript view. */}
          {lineage}

          {/* The editor is HIDDEN, not unmounted, while a read lens is up: it keeps the
              writer's cursor and its undo history, so coming back from Skim lands you
              where you left rather than at the top of a freshly built page. */}
          {source ? (
            <div className="pc-mount" ref={mountRef} hidden={lensOn} />
          ) : (
            !lensOn && (
              <p className="ed-empty">This page has no sections yet. Add one to start writing.</p>
            )
          )}

          {skim && <SkimView sections={sections} format={activeFormat} onPick={pickSection} />}
          {reels && <ReelsLens onPick={pickSection} />}
          {coverage && <CoverageView onPick={pickSection} />}
          {prompter && <TeleprompterLens onPick={pickSection} />}
          {comparisonLens}

          {!lensOn && (
            <button type="button" className="ed-add-section" onClick={() => addSectionHere()}>
              <span className="ed-add-section-icon" aria-hidden="true">
                <PlusIcon />
              </span>
              Add section
            </button>
          )}
        </div>
      </div>

      {/* The contextual entry point: shown over a real body selection while writing,
          hidden the instant it is acted on so it never lingers over the composer — and
          hidden when the writing loses focus, so it cannot hang over a selection the
          writer has left behind. Over a CROSS-SECTION selection it still shows, with its
          actions greyed and one sentence saying why: greyed, never hidden, is the
          registry's own rule for a command that does not apply. */}
      {onAddComment &&
        selectionSpan.span !== 'none' &&
        selectionSpan.token !== usedToken &&
        writingHasFocus &&
        !lensOn &&
        !manuscriptHidden && (
          <SelectionCommentBar
            token={selectionSpan.token}
            getRect={selectionRect}
            scrollRef={scrollRef}
            unavailableReason={
              selectionSpan.span === 'cross'
                ? 'These need words inside one section — this selection crosses a section break.'
                : undefined
            }
            onAddComment={() => {
              setUsedToken(selectionSpan.token)
              onAddComment()
            }}
            onAddOnScreenText={
              onAddOnScreenText &&
              (() => {
                setUsedToken(selectionSpan.token)
                onAddOnScreenText()
              })
            }
            onAddQuoteCard={
              onAddQuoteCard &&
              (() => {
                setUsedToken(selectionSpan.token)
                onAddQuoteCard()
              })
            }
            screenNoteLabels={screenNoteLabels}
            /* The formatting row does NOT clear `usedToken`: pressing Bold leaves the
               words selected and the bar up, so the writer can press Italic next. The
               three anchored actions do clear it, because each of them opens a composer
               that takes the selection with it. */
            onToggleMark={(kind, value) => {
              toggleMark(kind, value)
              setMarkTick((n) => n + 1)
            }}
            activeMarks={activeMarkList}
          />
        )}
    </main>
  )
}
