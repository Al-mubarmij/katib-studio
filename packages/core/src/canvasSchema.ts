/**
 * The manuscript SHAPE, described to the editor engine (ADR 0014, stage 1).
 *
 * Moved into `@katib/core` by S-3 (ADR 0236 §4): the project server runs ProseMirror in a
 * Worker with no DOM and must build, step and check a shared project's documents against
 * the very schema the studio's canvas uses, so the schema lives where both can import it,
 * as the subpath `@katib/core/canvasSchema`. It imports only `prosemirror-model` and
 * `textMarks.ts`, and nothing here runs a DOM call when the module loads: every `toDOM`
 * is a function inside a data object, called only when a view renders
 * (`reference/shared-projects-grounding-2026-09-23.md` part C §3). The studio's
 * `shared/canvas/schema.ts` re-exports this file, so no studio import changed.
 *
 * Before S-3 it lived in the studio: first at `pages/editor/canvas/schema.ts`, then at
 * `shared/canvas/schema.ts` (T1-3b, ADR 0235), so the guest's page could share it.
 *
 * Until the canvas the page was N separate `<textarea>`s — one per section — and the
 * browser had no idea they were one piece of writing. This file tells ProseMirror what a
 * Katib manuscript actually IS, so the whole page becomes one real document:
 *
 *     doc      → title, section+
 *     section  → heading, paragraph+          (attrs: id, role)
 *
 * The section's `id` rides along as a node attribute, which is the whole trick: the
 * binder, the anchors, the takes and the saved file all key off that id, so none of
 * them has to change when the canvas underneath them does (ADR 0014).
 *
 * Two deliberate choices worth knowing:
 *  - `isolating` on a section. Stage 1 is the FOUNDATION only: text edits, no structural
 *    ones. Isolating stops a Backspace from quietly merging two sections into one before
 *    the code that would keep the model in step exists (stage 2).
 *  - A paragraph remembers the blank line that FOLLOWED it (`sep`). A body is stored as
 *    one string; splitting it on blank lines and joining it back must give back the very
 *    same string, so nothing a writer typed is quietly reformatted (Charter: nothing is
 *    lost). See the studio's `sync.ts`.
 */
import { markClassName, TEXT_MARK_KINDS, type TextMarkKind } from './textMarks'
import {
  Schema,
  type DOMOutputSpec,
  type MarkSpec,
  type Node as PMNode,
  type NodeSpec,
} from 'prosemirror-model'

/** The blank line between two paragraphs of a stored section body. */
export const PARAGRAPH_BREAK = '\n\n'

export type CanvasNodeName =
  | 'doc'
  | 'title'
  | 'section'
  | 'heading'
  | 'paragraph'
  | 'text'
  | 'hardBreak'

/** The seven formatting/delivery marks (ADR 0035 + addendum; ADR 0091). The names are
 *  core's `TextMarkKind`, verbatim. */
export type CanvasMarkName = TextMarkKind

/**
 * Read a node attribute as a string. ProseMirror types attributes as `any`, so every
 * read goes through here and comes back as something the compiler can trust.
 */
export function attrString(node: PMNode, key: string): string {
  const value = (node.attrs as Record<string, unknown>)[key]
  return typeof value === 'string' ? value : ''
}

const nodes: Record<CanvasNodeName, NodeSpec> = {
  doc: { content: 'title section+' },

  /**
   * The document's own title — the editable first line of the manuscript (the same
   * Notion/Bear model the textarea canvas uses), in the display serif.
   */
  title: {
    content: 'inline*',
    defining: true,
    toDOM: (): DOMOutputSpec => ['h1', { class: 'pc-title', dir: 'auto' }, 0],
  },

  section: {
    content: 'heading paragraph+',
    attrs: { id: { default: '' }, role: { default: '' } },
    defining: true,
    // Stage 1 is text edits only — see the file comment.
    isolating: true,
    toDOM: (node): DOMOutputSpec => {
      const role = attrString(node, 'role')
      const attrs: Record<string, string> = {
        class: 'pc-section',
        'data-section-id': attrString(node, 'id'),
      }
      if (role) attrs['data-role'] = role
      return ['section', attrs, 0]
    },
  },

  /**
   * The writer's section title, rendered as the manuscript's scene-marker heading: the
   * role marker (HOOK, COLD OPEN) and the title share ONE line.
   *
   * The marker is non-editable ornament, so it sits OUTSIDE the content hole — the
   * editable text lives in `.pc-heading-text` and the engine never sees the marker as
   * part of the document. It is display-only as a VALUE: `role` is the real attribute
   * (on the section), `marker` is just the label resolved from it at build time.
   *
   * It is a `<button>` rather than a `<span>` since N1: the word that says what a beat
   * IS is exactly what a writer reaches for to change it, and before this it did
   * nothing at all (QA 8). Pressing it takes them to the Inspector's Role select — the
   * one home a role has (ADR 0013) — through the plugin's own mousedown handler in
   * `chrome.ts`, since a node's `toDOM` has nowhere to hang a listener. `tabindex="-1"`
   * keeps it off the Tab path THROUGH the manuscript, the same posture the section tool
   * row's chips take: it is furniture beside the writing, reachable by pointer, and its
   * keyboard route is the Inspector row it opens.
   */
  heading: {
    content: 'inline*',
    attrs: { marker: { default: '' } },
    defining: true,
    toDOM: (node): DOMOutputSpec => {
      const text: DOMOutputSpec = ['span', { class: 'pc-heading-text', dir: 'auto' }, 0]
      const marker = attrString(node, 'marker')
      if (!marker) return ['h2', { class: 'pc-heading' }, text]
      return [
        'h2',
        { class: 'pc-heading' },
        [
          'button',
          {
            type: 'button',
            class: 'pc-marker',
            contenteditable: 'false',
            tabindex: '-1',
            title: `${marker} — change this section's role`,
            'aria-label': `${marker} — change this section's role`,
          },
          marker,
        ],
        text,
      ]
    },
  },

  /**
   * One paragraph of body prose. `sep` is the exact blank run that followed it, and
   * `dir` is the writer's own text direction for it (ADR 0175) — `''` means they have
   * not said, which renders as `dir="auto"`, the browser's first-strong-character rule
   * and the default every surveyed product ships. Both ride as node attributes for the
   * same reason: ProseMirror carries an attribute through a split, a join and a paste
   * without anything here having to track it.
   */
  paragraph: {
    content: 'inline*',
    attrs: { sep: { default: PARAGRAPH_BREAK }, dir: { default: '' } },
    toDOM: (node): DOMOutputSpec => [
      'p',
      { class: 'pc-para', dir: typeof node.attrs.dir === 'string' && node.attrs.dir ? node.attrs.dir : 'auto' },
      0,
    ],
  },

  text: { group: 'inline' },

  /**
   * ⇧⏎ — a line break INSIDE a paragraph (ADR 0036 §4).
   *
   * The standard second key in Word, Google Docs, Scrivener and Ulysses, and the answer
   * to "every Enter starts a new piece": the canvas offered the paragraph break and
   * nothing else. Enter's own behaviour is untouched and every refusal in `keymap.ts`
   * still stands — this adds a key, not a change to one.
   *
   * It serializes to a single `\n` inside the paragraph's stored string, which needs no
   * change to the storage at all: `splitBody` has always cut on `\n{2,}`, so two or more
   * newlines are a paragraph boundary and a lone one has always been ordinary text. A
   * blank line still means paragraph, and the round trip is still byte-identical.
   */
  hardBreak: {
    inline: true,
    group: 'inline',
    selectable: false,
    // Nothing may be inferred about it from the DOM: `pc-break` exists so that a paste
    // of somebody else's <br> and a break the writer typed are the same node.
    parseDOM: [{ tag: 'br' }],
    toDOM: (): DOMOutputSpec => ['br', { class: 'pc-break' }],
  },
}

/**
 * THE FIVE MARKS (ADR 0035). Each renders as the semantic element where there is one,
 * so a copy out of the canvas lands in another application as what it was, and the two
 * valued kinds carry the same class name every other surface in the studio uses —
 * `marks.css`, the handed-off HTML page, the prompter lens — so "Yellow" means one
 * thing everywhere.
 *
 * ── `inclusive` IS LEFT AT ITS DEFAULT (true), AND THAT IS A CORRECTION ────────
 *
 * N7 shipped `inclusive: false` on all five with the justification that typing at the
 * very end of a bold run continues in plain text "exactly as it does in Docs and Word."
 * That claim is simply false — both continue the run, and so does Pages — and the
 * setting also broke the thing the owner reported in F5: with `inclusive: false` you can
 * press B at a caret and get exactly ONE bold character.
 *
 * The mechanism, verified against the pinned libraries rather than assumed, because it
 * is not obvious from either one's documentation:
 *
 *   · `Transaction.addStep` sets `storedMarks` back to null (prosemirror-state 1.4.4),
 *     so a pending mark survives exactly one insertion.
 *   · The character after that takes its marks from `ResolvedPos.marks()`, which with
 *     `inclusive: false` DROPS any mark not also carried by the node after the caret
 *     (prosemirror-model 1.25.11) — so character two arrives plain.
 *
 * `inclusive: false` is ProseMirror's setting for a LINK mark, where text typed after a
 * link must not join it. ADR 0035 excludes links, so nothing here wants it. Turning a
 * mark off at the caret still splits a run correctly — `removeStoredMark` writes an
 * EMPTY stored set, and the plain character it produces then carries the caret forward.
 */
function markSpec(kind: TextMarkKind, tag: string, valued: boolean): MarkSpec {
  return {
    attrs: valued ? { value: { default: '' } } : {},
    parseDOM: [{ tag }],
    toDOM: (mark): DOMOutputSpec => {
      const value = typeof mark.attrs.value === 'string' ? mark.attrs.value : ''
      const className = markClassName(
        value ? { kind, start: 0, end: 0, value } : { kind, start: 0, end: 0 },
      )
      return [tag, { class: className }, 0]
    },
  }
}

const marks: Record<CanvasMarkName, MarkSpec> = {
  bold: markSpec('bold', 'strong', false),
  italic: markSpec('italic', 'em', false),
  underline: markSpec('underline', 'u', false),
  strikethrough: markSpec('strikethrough', 's', false),
  // No dedicated HTML element means "vocal stress" (`markSemanticTag` returns `null` for
  // it too, core's own `textMarks.ts`), so it draws as a plain `<span>` — the same tag
  // `color` uses below for the same reason (ADR 0091).
  emphasis: markSpec('emphasis', 'span', false),
  highlight: markSpec('highlight', 'mark', true),
  color: markSpec('color', 'span', true),
}

/** The mark names in the one declared order — the bar's order and the Format menu's. */
export const CANVAS_MARK_NAMES: readonly CanvasMarkName[] = TEXT_MARK_KINDS

/**
 * The one schema the canvas uses.
 *
 * It carried `never` for marks from stage 1 until N7, with the reason written here: the
 * manuscript model stores plain strings, so bold and italic had nowhere to be saved, and
 * the Charter forbids offering something the file cannot keep. ADR 0035 gave them
 * somewhere — a parallel span array over an UNMODIFIED plain string, the substrate
 * comments and exact source links have used since ADR 0019 — so the refusal is closed by
 * a decision rather than relaxed. `Section.body` is still one plain string, and Find,
 * Replace, the concordance and every count still read exactly what they always read.
 */
export const canvasSchema = new Schema<CanvasNodeName, CanvasMarkName>({ nodes, marks })
