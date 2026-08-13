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
import { findHighlights, matchRanges, type CanvasMatch } from './find'
import { FOCUS_LIT_CLASS, FOCUS_ON_CLASS, litBlockAt } from './focus'
import { attrString } from './schema'
import {
  buildSectionTools,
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

export interface CanvasChrome {
  find: CanvasFind | null
  /** Is the Focus lens on? (Caret-driven, paragraph granularity — see focus.ts.) */
  focus: boolean
  /** What each section is showing in its tool row, keyed by section id. */
  sections: ReadonlyMap<string, SectionToolsInfo>
  handlers: SectionToolsHandlers
  comments?: readonly { sectionId: string; start: number; end: number; state: 'open' | 'resolved'; attached: boolean }[]
  passageLinks?: readonly { id: string; sectionId: string; start: number; end: number; attached: boolean }[]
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
        `${id}.${s.label}.${s.reel ? 1 : 0}.${s.takes}.${JSON.stringify(s.sources)}.${s.offLane ? 1 : 0}`,
    )
    .join(',')
  const comments = (chrome.comments ?? []).map((comment) => `${comment.sectionId}.${comment.start}.${comment.end}.${comment.state}.${comment.attached ? 1 : 0}`).join(',')
  const passageLinks = (chrome.passageLinks ?? []).map((link) => `${link.id}.${link.sectionId}.${link.start}.${link.end}.${link.attached ? 1 : 0}`).join(',')
  return `${chrome.focus ? 1 : 0}|${find}|${sections}|${comments}|${passageLinks}`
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
export function chromePlugin(box: ChromeBox): Plugin {
  return new Plugin({
    props: {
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
        for (const comment of chrome.comments ?? []) {
          if (!comment.attached) continue
          for (const range of matchRanges(doc, { sectionId: comment.sectionId, field: 'body', start: comment.start, end: comment.end })) {
            decorations.push(Decoration.inline(range.from, range.to, { class: `pc-comment pc-comment--${comment.state}` }, { comment: true }))
          }
        }
        for (const link of chrome.passageLinks ?? []) {
          if (!link.attached) continue
          for (const range of matchRanges(doc, { sectionId: link.sectionId, field: 'body', start: link.start, end: link.end })) {
            decorations.push(Decoration.inline(range.from, range.to, { class: 'pc-source-passage' }, { passageLink: link.id }))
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
