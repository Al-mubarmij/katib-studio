/**
 * The manuscript, drawn by the new editor engine (ADR 0014 — behind View ▸ "New editor
 * (preview)", off by default).
 *
 * Same page, same reading column, same type: the writer should not be able to tell by
 * looking. What changed is underneath — the whole piece is now ONE editable document
 * instead of a stack of separate text boxes, which is what makes cross-section
 * selection, inline find highlights and a caret-driven Focus lens possible at all.
 *
 * It plugs into the studio through the SAME actions the standard canvas uses, so save,
 * dirty, the crash backup, version history, the Cuts tray, the binder and the Inspector
 * all keep working with nothing changed on their side.
 *
 * STAGE 2 closed the gaps that made the preview a demo rather than a canvas:
 *  · find and replace paints every hit on the page, and Replace goes out through the
 *    ordinary `editSection` — see `onChange` and the note on the find box below;
 *  · every section carries its tool row again (add after · remove · Reel · N takes);
 *  · Focus dims to the PARAGRAPH holding the caret, not the whole section;
 *  · Skim and Reels replace the preview exactly as they replace the standard page, and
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
import { type Section } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLabel } from '../InspectorTab'
import { ManuscriptMasthead } from '../ManuscriptMasthead'
import { ReelsLens } from '../ReelsLens'
import { SkimView } from '../SkimView'
import { useProseCanvas } from './useProseCanvas'
import { type CanvasChrome, type CanvasFind } from './chrome'
import { type SectionToolsHandlers, type SectionToolsInfo } from './sectionTools'
import { type CanvasDoc } from './sync'
import '../takes.css'
import '../clips.css'
import './canvas.css'

interface ProseCanvasProps {
  /** The scrolling element, shared with the binder's jump-to and the scroll-spy. */
  scrollRef: RefObject<HTMLDivElement | null>
  /** Hand each section's element to the page (same contract the standard canvas uses). */
  registerSection: (id: string, el: HTMLElement | null) => void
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
  findBar,
}: ProseCanvasProps) {
  const { activeDocument, activeFormat, addSection, editSection, renameActive, takesForSection } =
    useStudio()

  // Nothing to mount an editor over until there is at least one section. The page then
  // shows the same calm empty state the standard canvas does.
  const source = activeDocument && activeDocument.sections.length > 0 ? activeDocument : null
  const sections = useMemo(() => activeDocument?.sections ?? [], [activeDocument])

  // Solo a lane — the same local read lens the standard page has. It is held here (not
  // in the masthead) because each canvas does something different with the answer: the
  // standard page dims section components, this one dims section NODES.
  const [solo, setSolo] = useState<string | null>(null)
  const activeSolo = solo !== null && threads.includes(solo) ? solo : null

  // Skim and Reels both REPLACE the page with a read view, so "am I reading?" is one
  // question with one answer.
  const lensOn = skim || reels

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
  // is sent, and it goes through the ordinary actions — so a run of typing coalesces
  // into one undo step and the crash backup arms itself exactly as it does today.
  //
  // Replace and Replace all take this SAME road from the other end: the find bar edits
  // the document through `editSection`, the document comes back down, and the canvas
  // repaints from it. The echo guard cannot swallow that repaint, because the echo is a
  // fingerprint of the WRITING — and a replace, by definition, changed the writing.
  const onChange = useCallback(
    (next: CanvasDoc) => {
      const doc = activeDocument
      if (!doc) return
      if (next.title !== doc.title) renameActive(next.title)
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
        if (patch.title !== undefined || patch.body !== undefined) editSection(section.id, patch)
      }
    },
    [activeDocument, editSection, renameActive],
  )

  // What each section's tool row is showing. Read straight off the provider, exactly as
  // the standard canvas's SectionBlock reads it, so the two can never disagree.
  const sectionInfo = useMemo(() => {
    const map = new Map<string, SectionToolsInfo>()
    for (const section of sections) {
      const alternates = takesForSection(section.id)
      map.set(section.id, {
        label: section.title || 'Untitled section',
        reel: section.reel === true,
        // The count includes the live version, because that is what a writer counts.
        takes: alternates.length > 0 ? alternates.length + 1 : 0,
        offLane: activeSolo !== null && !(section.threads ?? []).includes(activeSolo),
      })
    }
    return map
  }, [sections, takesForSection, activeSolo])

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
    }),
    [find, focus, lensOn, sectionInfo, handlers],
  )

  const { mountRef, focusSection } = useProseCanvas({
    doc: source,
    marker,
    onChange,
    onSelectSection,
    registerSection,
    chrome,
  })
  useEffect(() => {
    focusSectionRef.current = focusSection
  }, [focusSection])

  // Picking a row out of a read lens means: leave the lens and take me to that section.
  // The editor is still mounted underneath (the lens only hides it), so the caret can be
  // placed straight away — no waiting for a re-render, and the undo history survives.
  const pickSection = useCallback(
    (id: string) => {
      onSkimChange(false)
      onReelsChange(false)
      requestAnimationFrame(() => focusSection(id))
    },
    [onSkimChange, onReelsChange, focusSection],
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

          {skim && <SkimView sections={sections} onPick={pickSection} />}
          {reels && <ReelsLens onPick={pickSection} />}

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
    </main>
  )
}
