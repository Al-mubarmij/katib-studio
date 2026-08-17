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
  type ReactNode,
  type RefObject,
} from 'react'
import { linkedMaterialsFor, type Section } from '@katib/core'
import { useStudio, type EditOptions } from '@/features/session/StudioProvider'
import { roleLabel } from '../InspectorTab'
import { CoverageView } from '../CoverageView'
import { ManuscriptMasthead } from '../ManuscriptMasthead'
import { ReelsLens } from '../ReelsLens'
import { SkimView } from '../SkimView'
import { useProseCanvas, type CanvasBodySelection, type CanvasChangeMeta } from './useProseCanvas'
import { SelectionCommentBar } from './SelectionCommentBar'
import { type CanvasChrome, type CanvasFind } from './chrome'
import { type SectionToolsHandlers, type SectionToolsInfo } from './sectionTools'
import { type CanvasDoc } from './sync'
import '../takes.css'
import '../clips.css'
import '../coverage.css'
import './canvas.css'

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
  comparisonLens?: ReactNode
  /** Optional bar pinned to the top of the page (the find-bar slot). */
  findBar?: ReactNode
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
  registerRangeActions,
  onBodySelectionChange,
  onAddComment,
  onAddOnScreenText,
  onAddQuoteCard,
  screenNoteLabels,
  manuscriptHidden,
  onSelectSection,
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
  comparisonLens,
  findBar,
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
  const lensOn = skim || reels || coverage || comparisonLens != null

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
        const patch: { title?: string; body?: string } = {}
        if (old.title !== section.title) patch.title = section.title
        if (old.body !== section.body) patch.body = section.body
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
      map.set(section.id, {
        label: section.title || 'Untitled section',
        reel: section.reel === true,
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
  }, [activeDocument, sections, takesForSection, activeSolo])

  // The handle the canvas hands back, so a chip can put the writer in a section.
  // A ref, because the tool-row handlers below are built before the editor exists.
  const focusSectionRef = useRef<(id: string) => void>(() => {})

  const handlers = useMemo<SectionToolsHandlers>(
    () => ({
      onAddAfter: (id) => addSection(id),
      onRemove: (id) => {
        const index = sections.findIndex((s) => s.id === id)
        const section = sections[index]
        if (section) onRemove(section, index)
      },
      // The Inspector already follows the caret, so a chip just puts the writer in this
      // section and the Takes / Reel rows are looking at it by the time they arrive.
      onPick: (id) => focusSectionRef.current(id),
    }),
    [addSection, onRemove, sections],
  )

  const chrome = useMemo<CanvasChrome>(
    // A read lens replaces the page, so nothing is drawn over it while one is up.
    () => ({
      find: lensOn ? null : find,
      focus: focus && !lensOn,
      sections: sectionInfo,
      handlers,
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
    [find, focus, lensOn, sectionInfo, handlers, activeDocument?.comments, activeDocument?.passageLinks],
  )

  // The live body selection, kept here so the contextual "Add comment" button can be
  // raised over it. It rides alongside the page's own `onBodySelectionChange` — the same
  // signal, just also read locally — so the button appears on exactly the selections the
  // Edit-menu command is enabled for, and no others.
  const [commentTarget, setCommentTarget] = useState<CanvasBodySelection | null>(null)
  const handleBodySelectionChange = useCallback(
    (selection: CanvasBodySelection | null) => {
      setCommentTarget(selection)
      onBodySelectionChange?.(selection)
    },
    [onBodySelectionChange],
  )

  const { mountRef, focusSection, focusTitle, readBodySelection, selectionRect, focusBodyRange } = useProseCanvas({
    doc: source,
    marker,
    onChange,
    onPaste: capturePaste,
    onSelectSection,
    onBodySelectionChange: handleBodySelectionChange,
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
    if (!registerRangeActions) return
    registerRangeActions({ read: readBodySelection, focus: focusBodyRange, focusSection })
    return () => registerRangeActions(null)
  }, [registerRangeActions, readBodySelection, focusBodyRange, focusSection])

  // Picking a row out of a read lens means: leave the lens and take me to that section.
  // The editor is still mounted underneath (the lens only hides it), so the caret can be
  // placed straight away — no waiting for a re-render, and the undo history survives.
  const pickSection = useCallback(
    (id: string) => {
      onSkimChange(false)
      onReelsChange(false)
      onCoverageChange(false)
      requestAnimationFrame(() => focusSection(id))
    },
    [onSkimChange, onReelsChange, onCoverageChange, focusSection],
  )

  return (
    <main className="ed-manuscript">
      {findBar}
      <div className="ed-ms-scroll" ref={scrollRef}>
        <div className="ed-column pc-column">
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
          />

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
          {comparisonLens}

          {!lensOn && (
            <button type="button" className="ed-add-section" onClick={() => addSection()}>
              <span className="ed-add-section-icon" aria-hidden="true">
                <PlusIcon />
              </span>
              Add section
            </button>
          )}
        </div>
      </div>

      {/* The contextual entry point: shown only for a valid body selection while writing,
          hidden the instant it is acted on so it never lingers over the composer. */}
      {onAddComment && commentTarget && !lensOn && !manuscriptHidden && (
        <SelectionCommentBar
          token={`${commentTarget.sectionId}:${commentTarget.start}:${commentTarget.end}`}
          getRect={selectionRect}
          scrollRef={scrollRef}
          onAddComment={() => {
            setCommentTarget(null)
            onAddComment()
          }}
          onAddOnScreenText={
            onAddOnScreenText &&
            (() => {
              setCommentTarget(null)
              onAddOnScreenText()
            })
          }
          onAddQuoteCard={
            onAddQuoteCard &&
            (() => {
              setCommentTarget(null)
              onAddQuoteCard()
            })
          }
          screenNoteLabels={screenNoteLabels}
        />
      )}
    </main>
  )
}
