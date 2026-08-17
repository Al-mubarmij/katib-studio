/**
 * The manuscript SHAPE, described to the editor engine (ADR 0014, stage 1).
 *
 * Until now the page was N separate `<textarea>`s — one per section — and the browser
 * had no idea they were one piece of writing. This file tells ProseMirror what a Katib
 * manuscript actually IS, so the whole page becomes one real document:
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
 *    lost). See sync.ts.
 */
import { Schema, type DOMOutputSpec, type Node as PMNode, type NodeSpec } from 'prosemirror-model'

/** The blank line between two paragraphs of a stored section body. */
export const PARAGRAPH_BREAK = '\n\n'

export type CanvasNodeName = 'doc' | 'title' | 'section' | 'heading' | 'paragraph' | 'text'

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

  /** One paragraph of body prose. `sep` is the exact blank run that followed it. */
  paragraph: {
    content: 'inline*',
    attrs: { sep: { default: PARAGRAPH_BREAK } },
    toDOM: (): DOMOutputSpec => ['p', { class: 'pc-para', dir: 'auto' }, 0],
  },

  text: { group: 'inline' },
}

/**
 * The one schema the canvas uses. No marks at all in stage 1: the manuscript model
 * stores plain strings, so bold/italic would have nowhere to be saved (Charter — never
 * offer something the file cannot keep).
 */
export const canvasSchema = new Schema<CanvasNodeName, never>({ nodes })
