/**
 * Everything the canvas DRAWS that is not the writing (ADR 0014, stage 2).
 *
 * Find highlights, the Focus lens's lit paragraph, the per-section tool row, the lane
 * dim — four small things that all answer the same question: "what does the studio want
 * shown over the page right now?". They live together because they share one mechanism
 * (decorations) and one problem (they change for reasons the editor knows nothing
 * about).
 *
 * HOW THE STUDIO TALKS TO THE EDITOR HERE. React state — the find bar's matches, the
 * Focus switch, how many takes a section has — changes far more often, and for quite
 * different reasons, than the document does. Rebuilding the editor for any of it would
 * throw the writer's cursor away. So the studio keeps ONE small box (`CanvasChrome`)
 * that it updates in place, and the editor reads that box whenever it redraws. When the
 * box changes, the studio nudges the editor to redraw — nothing more.
 *
 * The arithmetic behind the drawing lives in `find.ts` and `focus.ts`, both pure and
 * both tested. This file only assembles.
 */
import { type Node as PMNode } from 'prosemirror-model'
import { Plugin } from 'prosemirror-state'
import { Decoration, DecorationSet } from 'prosemirror-view'
import { placeCaretNear } from './caret'
import { findHighlights, matchRanges, type CanvasMatch } from './find'
import { FOCUS_LIT_CLASS, FOCUS_ON_CLASS, litBlockAt } from './focus'
import { attrString } from './schema'
import {
  buildSectionTools,
  buildDeliveryMarker,
  deliveryMarkerKey,
  sectionToolsKey,
  type SectionToolsHandlers,
  type SectionToolsInfo,
} from './sectionTools'

/** What the find bar is asking for. `null` means the bar is closed — draw nothing. */
export interface CanvasFind {
  matches: readonly CanvasMatch[]
  /** Index of the hit the writer is standing on, or -1. */
  current: number
}

/**
 * Which anchored kinds are currently DRAWN (View ▸ Marks).
 *
 * Show/hide only. Hiding a kind never touches the record under it or the command that
 * made it: a comment that is not drawn is still open, still counted in Coverage, still
 * in Findings and the Inspector — which is Google Docs' own stated behaviour for the
 * same switch ("won't remove them from the document") and what the durable-range model
 * already promises (ADR 0019/0020/0025). Find highlights are not here: they are already
 * governed by whether the find bar is open.
 */
export interface CanvasMarkVisibility {
  comments: boolean
  sourceLinks: boolean
  screenNotes: boolean
}

/** Marks are shown by default — every tool surveyed that ships a toggle starts here. */
export const ALL_MARKS_SHOWN: CanvasMarkVisibility = {
  comments: true,
  sourceLinks: true,
  screenNotes: true,
}

export interface CanvasChrome {
  find: CanvasFind | null
  /** Is the Focus lens on? (Caret-driven, paragraph granularity — see focus.ts.) */
  focus: boolean
  /** What each section is showing in its tool row, keyed by section id. */
  sections: ReadonlyMap<string, SectionToolsInfo>
  handlers: SectionToolsHandlers
  /** Which anchored kinds to draw. Absent means all of them (the default). */
  marks?: CanvasMarkVisibility
  comments?: readonly { sectionId: string; start: number; end: number; state: 'open' | 'resolved'; attached: boolean }[]
  passageLinks?: readonly { id: string; sectionId: string; start: number; end: number; attached: boolean }[]
  /**
   * On-screen text and quote-card anchors (ADR 0025) — the third member of the one
   * anchored family. It reached N1 drawing NOTHING: `CanvasChrome` was never given
   * them, so a writer could spend a range on a lower third and the page never said so
   * (`reference/canvas-markup-conventions-2026-08-17.md`, item 10).
   */
  screenNotes?: readonly { id: string; sectionId: string; start: number; end: number; attached: boolean }[]
}

/** The box itself: one object the studio mutates and the editor reads. */
export interface ChromeBox {
  current: CanvasChrome
}

/** A section the chrome has nothing to say about yet — the calm default. */
const UNKNOWN_SECTION: SectionToolsInfo = {
  label: 'Untitled section',
  reel: false,
  takes: 0,
  sources: [],
  offLane: false,
}

/**
 * A short summary of what the chrome is currently asking for. The studio compares this
 * between renders and only nudges the editor when it actually changed — so a redraw
 * happens when a match moves or a take is recorded, and not on every React render.
 */
export function chromeSignature(chrome: CanvasChrome): string {
  const find = chrome.find
    ? `${chrome.find.current}/${chrome.find.matches
        .map((m) => `${m.sectionId}.${m.field}.${m.start}.${m.end}`)
        .join(',')}`
    : ''
  const sections = [...chrome.sections]
    .map(
      ([id, s]) =>
        `${id}.${s.label}.${s.reel ? 1 : 0}.${s.takes}.${JSON.stringify(s.sources)}.${s.offLane ? 1 : 0}.${s.delivery ?? ''}`,
    )
    .join(',')
  const comments = (chrome.comments ?? []).map((comment) => `${comment.sectionId}.${comment.start}.${comment.end}.${comment.state}.${comment.attached ? 1 : 0}`).join(',')
  const passageLinks = (chrome.passageLinks ?? []).map((link) => `${link.id}.${link.sectionId}.${link.start}.${link.end}.${link.attached ? 1 : 0}`).join(',')
  const screenNotes = (chrome.screenNotes ?? []).map((note) => `${note.id}.${note.sectionId}.${note.start}.${note.end}.${note.attached ? 1 : 0}`).join(',')
  // Turning a kind of mark off changes what is drawn, so it belongs in the fingerprint
  // — otherwise the editor would keep painting the marks the writer just hid.
  const marks = chrome.marks ?? ALL_MARKS_SHOWN
  const shown = `${marks.comments ? 1 : 0}${marks.sourceLinks ? 1 : 0}${marks.screenNotes ? 1 : 0}`
  return `${chrome.focus ? 1 : 0}|${find}|${sections}|${comments}|${passageLinks}|${screenNotes}|${shown}`
}

/** Which section the caret is standing in, as a document position (or -1). */
export function caretSectionPos(doc: PMNode, headPos: number): number {
  const $head = doc.resolve(Math.max(0, Math.min(headPos, doc.content.size)))
  for (let depth = $head.depth; depth > 0; depth -= 1) {
    if ($head.node(depth).type.name === 'section') return $head.before(depth)
  }
  return -1
}

/**
 * The plugin that draws all of it.
 *
 * One plugin rather than four, because all four read the same box and every one of them
 * has to be recomputed on the same events (the caret moved, the writing changed, the
 * studio nudged us). Splitting them would mean four walks of the document per redraw
 * for no gain in clarity.
 */
/**
 * The section a DOM node belongs to, read off the element the schema already stamps
 * (`data-section-id`). Exported so the marker's own handler can be tested without a
 * browser.
 */
export function sectionIdOfElement(target: EventTarget | null): string | null {
  if (!(target instanceof Element)) return null
  return target.closest('[data-section-id]')?.getAttribute('data-section-id') ?? null
}

export function chromePlugin(box: ChromeBox): Plugin {
  return new Plugin({
    props: {
      /**
       * TWO THINGS A PRESS ON THE PAGE MEANS, both claimed here because the editor's own
       * DOM is where they happen (N1).
       *
       * The ROLE MARKER is a way in, not just a label (QA 8 / GAP 18c). It is drawn by
       * the schema's `toDOM` rather than by a widget, so there is no React handler to
       * hang on it — the press is caught here and handed to the studio, which puts the
       * writer in the Inspector's existing Role select. Prevented, for the same reason
       * every tool-row button prevents its own: reaching for a tool must not throw the
       * caret out of the sentence.
       *
       * A press that MISSED THE WRITING — the gap between two sections, the editor's own
       * padding — puts the caret in the nearest body (ADR 0003, QA 9). It has to be
       * claimed here rather than left to a handler further out: ProseMirror settles its
       * own mouse selection on mouse-UP, so anything an ancestor did on mouse-down would
       * be quietly overwritten a moment later by the engine's answer, which for the gap
       * between two sections is the heading below it. Returning true is how a prop says
       * "handled" and stops that.
       */
      handleDOMEvents: {
        mousedown: (view, event) => {
          const target = event.target
          if (!(target instanceof Element)) return false
          if (target.closest('.pc-marker')) {
            const id = sectionIdOfElement(target)
            if (!id) return false
            event.preventDefault()
            box.current.handlers.onEditRole?.(id)
            return true
          }
          // Only a plain press. A modifier or a second button means something else
          // (extend the selection, the platform menu) and is the engine's to answer.
          if (event.button !== 0 || event.shiftKey || event.metaKey || event.ctrlKey || event.altKey) {
            return false
          }
          if (target.closest('.pc-para, .pc-heading-text, .pc-title, .ed-section-tools')) return false
          if (!placeCaretNear(view, event.clientX, event.clientY)) return false
          event.preventDefault()
          return true
        },
      },

      /**
       * While Focus is on, the editor as a whole is marked — the stylesheet dims the
       * page and the lit block wins it back. Marking the CONTAINER (rather than dimming
       * every other block one by one) is what keeps this to a single decoration and one
       * class, and it is what makes "never all-dim" easy to guarantee: no lit block, no
       * class, nothing dimmed.
       */
      attributes: (state): Record<string, string> => {
        const chrome = box.current
        if (!chrome.focus) return {}
        return litBlockAt(state.doc, state.selection.head) ? { class: FOCUS_ON_CLASS } : {}
      },

      decorations: (state) => {
        const chrome = box.current
        const { doc } = state
        const decorations: Decoration[] = []

        // ---- find: every hit quietly, the current one brightly ----------------
        if (chrome.find) {
          decorations.push(...findHighlights(doc, chrome.find.matches, chrome.find.current))
        }
        // ---- the anchored marks, each rung only while it is SHOWN --------------
        // Every one of the three obeys the same two gates: the writer is showing this
        // kind (View ▸ Marks), and this anchor still has a range to draw over. A
        // detached anchor draws nothing here — it has no place left on the page, which
        // is what "detached" means — and is answered in Findings instead.
        const marks = chrome.marks ?? ALL_MARKS_SHOWN
        if (marks.comments) {
          for (const comment of chrome.comments ?? []) {
            if (!comment.attached) continue
            for (const range of matchRanges(doc, { sectionId: comment.sectionId, field: 'body', start: comment.start, end: comment.end })) {
              decorations.push(Decoration.inline(range.from, range.to, { class: `pc-comment pc-comment--${comment.state}` }, { comment: true }))
            }
          }
        }
        if (marks.sourceLinks) {
          for (const link of chrome.passageLinks ?? []) {
            if (!link.attached) continue
            for (const range of matchRanges(doc, { sectionId: link.sectionId, field: 'body', start: link.start, end: link.end })) {
              decorations.push(Decoration.inline(range.from, range.to, { class: 'pc-source-passage' }, { passageLink: link.id }))
            }
          }
        }
        if (marks.screenNotes) {
          for (const note of chrome.screenNotes ?? []) {
            if (!note.attached) continue
            for (const range of matchRanges(doc, { sectionId: note.sectionId, field: 'body', start: note.start, end: note.end })) {
              decorations.push(Decoration.inline(range.from, range.to, { class: 'pc-screen-note' }, { screenNote: note.id }))
            }
          }
        }

        // ---- focus: the one paragraph that stays lit --------------------------
        if (chrome.focus) {
          const lit = litBlockAt(doc, state.selection.head)
          if (lit) {
            // The class is what the writer sees; the spec is what the code can ask
            // about afterwards (how "exactly one block is lit" is tested).
            decorations.push(
              Decoration.node(lit.from, lit.to, { class: FOCUS_LIT_CLASS }, { lens: 'focus' }),
            )
          }
        }

        // ---- per-section: the tool row, the lane dim, the caret's section -----
        const caretSection = caretSectionPos(doc, state.selection.head)
        doc.forEach((node, offset) => {
          if (node.type.name !== 'section') return
          const id = attrString(node, 'id')
          if (!id) return
          const info = chrome.sections.get(id) ?? UNKNOWN_SECTION

          const classes: string[] = []
          if (info.offLane) classes.push('is-off-lane')
          // The caret lives in the editor, not in the section box, so `:focus-within`
          // never fires on a section — the editor has to say which one holds it. This
          // is what reveals the tool row while you are typing in a section, exactly as
          // the section tools reveal while the writer is typing.
          if (offset === caretSection) classes.push('is-caret')
          if (classes.length > 0) {
            decorations.push(
              Decoration.node(
                offset,
                offset + node.nodeSize,
                { class: classes.join(' ') },
                { section: id },
              ),
            )
          }

          // The delivery marker is its OWN widget, standing, never revealed on hover:
          // "To camera 2" that you have to hover to read is not a cue (ADR 0036 §2).
          const delivery = info.delivery ?? ''
          if (delivery) {
            decorations.push(
              Decoration.widget(
                offset + 1,
                () => buildDeliveryMarker(id, delivery, chrome.handlers.onOpenDelivery),
                {
                  key: deliveryMarkerKey(id, delivery),
                  side: -1,
                  stopEvent: () => true,
                  ignoreSelection: true,
                },
              ),
            )
          }

          decorations.push(
            Decoration.widget(offset + 1, () => buildSectionTools(id, info, chrome.handlers), {
              key: sectionToolsKey(id, info),
              // Draw it before the heading, and keep the editor's hands off it: the row
              // is furniture, so it takes no part in selection and swallows its own
              // clicks rather than letting them move the caret.
              side: -1,
              stopEvent: () => true,
              ignoreSelection: true,
            }),
          )
        })

        if (decorations.length === 0) return null
        return DecorationSet.create(doc, decorations)
      },
    },
  })
}
