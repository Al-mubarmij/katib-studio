/**
 * The living editor: one ProseMirror view over the whole manuscript (ADR 0014, stage 1).
 *
 * This is the only file that knows an editor engine exists. Everything above it still
 * talks to the studio the way it always did — `editSection`, `renameActive`, save, the
 * crash backup — which is the whole point: the canvas changed, the studio did not.
 *
 * TWO DIRECTIONS, AND THE GUARD BETWEEN THEM
 *
 *  · OUT (the writer typed). Every change the editor makes is read straight back into
 *    plain `{id, title, body}` sections and handed to the provider, exactly as the
 *    textareas do on each keystroke today. So dirty/save/crash-backup/version history
 *    all keep working with no provider changes at all.
 *
 *  · IN (something else changed the document — undo, a take swap, a restored version, a
 *    section moved in the binder). The page is rebuilt from the document.
 *
 *  · THE GUARD. Pushing OUT makes the provider hand the document straight back, which
 *    would trigger IN, which would rebuild the page under the writer's cursor on every
 *    keystroke. So the canvas remembers a fingerprint of what it last wrote out; when
 *    the document comes back matching that fingerprint it is our own echo and nothing
 *    happens. Anything else is a real outside change and is rebuilt.
 *
 * WHAT IS DELIBERATELY NOT HERE (stage 1 is the foundation only — ADR 0014):
 *  - no structural edits: no adding, removing, merging or splitting SECTIONS in the
 *    canvas. `keymap.ts` quietly refuses the moves that would do it.
 *  - undo inside the canvas is prosemirror-history's own, bound LOCALLY. Stage 3
 *    unifies it with the provider's undo stack; until then the two are separate, and
 *    the app-wide ⌘Z still drives the provider whenever focus is outside the canvas.
 */
import { useCallback, useEffect, useRef, type RefObject } from 'react'
import { EditorState, type Transaction } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { canvasPlugins } from './keymap'
import { attrString } from './schema'
import {
  canvasSignature,
  docToProse,
  proseToSections,
  type CanvasDoc,
  type CanvasSectionInput,
} from './sync'

/** What the canvas needs of a document. `StudioDocument` satisfies it as-is. */
export interface CanvasSource {
  id: string
  title: string
  sections: readonly CanvasSectionInput[]
}

export interface ProseCanvasWiring {
  /**
   * The live document. Pass `null` when there is nothing to edit (no document open, or
   * a page with no sections yet) — the editor is then simply not mounted.
   */
  doc: CanvasSource | null
  /** The scene marker to print beside a section heading. Display only. */
  marker: (section: { role?: string; title: string }) => string
  /** Push what the writer typed back into the studio. */
  onChange: (next: CanvasDoc) => void
  /** Follow the caret, so the Inspector still knows which section is being worked in. */
  onSelectSection?: (id: string) => void
  /** Hand each section's element up, for the binder's jump-to and the scroll-spy. */
  registerSection?: (id: string, el: HTMLElement | null) => void
}

/** Is this the undo/redo chord? Used only to stop it reaching the app-wide handler. */
function isHistoryChord(event: KeyboardEvent): boolean {
  if (!event.metaKey && !event.ctrlKey) return false
  const key = event.key.toLowerCase()
  return key === 'z' || key === 'y'
}

/** Which section the caret is in, so the Inspector can follow it. */
function sectionIdAt(state: EditorState): string | null {
  const $from = state.selection.$from
  for (let depth = $from.depth; depth > 0; depth -= 1) {
    const node = $from.node(depth)
    if (node.type.name === 'section') return attrString(node, 'id') || null
  }
  return null
}

/**
 * Mount the canvas and keep it in step with the studio. Returns the ref to put on the
 * element the editor should live in.
 */
export function useProseCanvas(wiring: ProseCanvasWiring): RefObject<HTMLDivElement | null> {
  const mountRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)

  // The latest wiring, reachable from the editor's own callbacks. Held in a ref so the
  // view is built ONCE per document instead of on every render — rebuilding it would
  // throw the writer's cursor away several times a second.
  const wiringRef = useRef(wiring)
  useEffect(() => {
    wiringRef.current = wiring
  })

  // The fingerprint of what the canvas last wrote out — the feedback-loop guard.
  const echoRef = useRef('')
  // Which section elements the page currently has a handle on, so they can be handed
  // back when they go away.
  const registeredRef = useRef<Set<string>>(new Set())
  const selectedRef = useRef<string | null>(null)

  const publishSectionElements = useCallback(() => {
    const view = viewRef.current
    const register = wiringRef.current.registerSection
    if (!view || !register) return
    const seen = new Set<string>()
    for (const el of view.dom.querySelectorAll<HTMLElement>('[data-section-id]')) {
      const id = el.getAttribute('data-section-id')
      if (!id) continue
      seen.add(id)
      register(id, el)
    }
    for (const id of registeredRef.current) if (!seen.has(id)) register(id, null)
    registeredRef.current = seen
  }, [])

  // One view per open document. Keyed on the document id (empty when there is nothing
  // to edit), so opening another document builds a fresh page and a fresh history.
  const mountKey = wiring.doc?.id ?? ''
  useEffect(() => {
    const mount = mountRef.current
    const source = wiringRef.current.doc
    if (!mount || !source) return

    const view = new EditorView(mount, {
      state: EditorState.create({
        doc: docToProse(source, { marker: wiringRef.current.marker }),
        plugins: canvasPlugins(),
      }),
      attributes: { class: 'pc-editor', 'aria-label': 'Manuscript' },
      handleKeyDown: (_view, event) => {
        // Inside the canvas ⌘Z is the canvas's own undo (bound in `keymap.ts`).
        // Stopping the event here keeps the app-wide ⌘Z from firing on the SAME
        // keypress and undoing twice. Outside the canvas nothing changes.
        if (isHistoryChord(event)) event.stopPropagation()
        return false
      },
      dispatchTransaction: (tr: Transaction) => {
        const live = viewRef.current
        if (!live) return
        const next = live.state.apply(tr)
        live.updateState(next)

        if (tr.docChanged) {
          const out = proseToSections(next.doc)
          echoRef.current = canvasSignature(out)
          wiringRef.current.onChange(out)
          publishSectionElements()
        }

        const sectionId = sectionIdAt(next)
        if (sectionId && sectionId !== selectedRef.current) {
          selectedRef.current = sectionId
          wiringRef.current.onSelectSection?.(sectionId)
        }
      },
    })

    viewRef.current = view
    echoRef.current = canvasSignature(source)
    selectedRef.current = null
    publishSectionElements()

    return () => {
      const register = wiringRef.current.registerSection
      if (register) for (const id of registeredRef.current) register(id, null)
      registeredRef.current = new Set()
      viewRef.current = null
      view.destroy()
    }
  }, [mountKey, publishSectionElements])

  // Something OUTSIDE the canvas changed the document (undo, a take swap, a restored
  // version, a section moved or restored). Rebuild the page from the document.
  //
  // Stage 1 does the simple, always-correct thing: a full re-parse. That resets the
  // caret, which is why the echo guard above matters so much — ordinary typing must
  // never come through here.
  const source = wiring.doc
  const marker = wiring.marker
  useEffect(() => {
    const view = viewRef.current
    if (!view || !source) return
    const signature = canvasSignature(source)
    if (signature === echoRef.current) return
    view.updateState(
      EditorState.create({ doc: docToProse(source, { marker }), plugins: canvasPlugins() }),
    )
    echoRef.current = signature
    publishSectionElements()
  }, [source, marker, publishSectionElements])

  return mountRef
}
