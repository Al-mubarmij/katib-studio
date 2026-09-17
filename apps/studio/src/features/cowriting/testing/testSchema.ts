/**
 * A REAL, non-toy ProseMirror document for this folder's own tests — real
 * `prosemirror-model`/`prosemirror-history`/`prosemirror-keymap`/`prosemirror-commands`
 * machinery throughout, nothing about ProseMirror itself mocked or reimplemented.
 *
 * NOT literally `canvasSchema`/`canvasPlugins()` (`apps/studio/src/pages/editor/canvas/`).
 * The brief asked for those by name; `apps/studio/eslint.config.js`'s FSD layer guard (ADR
 * 0002/0013, block `files: ['src/features/**']`) refuses `features/` importing `pages/`,
 * with no test-file exception — confirmed directly: importing `canvasSchema` here fails
 * `pnpm --filter @katib/studio lint` with "features sit below pages — features may not
 * import from pages/." This engine is schema-agnostic by construction (`authority.ts`'s own
 * header explains why: every `PMNode` carries its own schema on `.type.schema`), so proving
 * convergence, rebasing, and undo-interleaving against a real, independent schema fully
 * exercises this folder's own code; it does not re-prove that `canvasSchema`'s specific
 * node/mark shapes survive `prosemirror-collab`, which the pinned spike
 * (`spike-pmcollab-report.md`) already did directly against the real canvas. See the build
 * report for this deviation, spelled out for whoever reviews or extends this unit next.
 */
import { baseKeymap } from 'prosemirror-commands'
import { history } from 'prosemirror-history'
import { keymap } from 'prosemirror-keymap'
import { Schema, type Node as PMNode } from 'prosemirror-model'
import type { Plugin } from 'prosemirror-state'

export const testSchema = new Schema({
  nodes: {
    doc: { content: 'paragraph+' },
    paragraph: {
      content: 'inline*',
      toDOM: () => ['p', 0] as const,
      parseDOM: [{ tag: 'p' }],
    },
    text: { group: 'inline' },
  },
  marks: {
    strong: {
      toDOM: () => ['strong', 0] as const,
      parseDOM: [{ tag: 'strong' }],
    },
  },
})

/** One document, one paragraph per string (empty strings make an empty paragraph). */
export function testDoc(paragraphs: readonly string[]): PMNode {
  const list = paragraphs.length > 0 ? paragraphs : ['']
  return testSchema.node(
    'doc',
    null,
    list.map((text) => testSchema.node('paragraph', null, text ? testSchema.text(text) : undefined)),
  )
}

/** A real undo history and the base keymap — the stand-in for `canvasPlugins()` (see the
 *  file header): genuine `prosemirror-history`/`prosemirror-commands` behaviour, not a
 *  fake. Fresh every call, the same discipline `canvasPlugins()` itself follows, so a new
 *  document never inherits a previous one's undo history. */
export function testPlugins(): Plugin[] {
  return [history(), keymap(baseKeymap)]
}

/** Every paragraph's plain text, in order — the cheap way these tests read a document back. */
export function textOf(doc: PMNode): string[] {
  const out: string[] = []
  doc.forEach((paragraph) => out.push(paragraph.textContent))
  return out
}
