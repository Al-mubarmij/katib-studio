/**
 * The scene marker (HOOK, COLD OPEN) on a shared document's page (S-6a). On the writer's own
 * page the marker rides in the heading's `marker` attribute, set when the page is built. A
 * shared document's manuscript is the server's, and a marker is display, never part of the
 * stored text (S-5's seed), so on a shared page the attribute stays empty and the same label
 * is worked out from the section's role and title as the page is drawn: a decoration names it
 * (ProseMirror's own way to hand a node view what the document does not hold), and the
 * heading is drawn by the schema's own `toDOM`, so the marker is the same button in the same
 * place, and `chrome.ts`'s press on `.pc-marker` works unchanged.
 */
import { DOMSerializer } from 'prosemirror-model'
import { Plugin } from 'prosemirror-state'
import { Decoration, DecorationSet, type NodeViewConstructor } from 'prosemirror-view'
import { attrString } from './schema'

type MarkerFor = (section: { role?: string; title: string }) => string

/** Names each heading's marker in a decoration, from the section's role and title. */
export function sharedMarkersPlugin(marker: () => MarkerFor): Plugin {
  return new Plugin({
    props: {
      decorations(state) {
        const found: Decoration[] = []
        const markerFor = marker()
        state.doc.forEach((section, offset) => {
          if (section.type.name !== 'section') return
          const heading = section.firstChild
          if (!heading || heading.type.name !== 'heading') return
          const role = attrString(section, 'role')
          const label = markerFor({ role: role || undefined, title: heading.textContent })
          if (label) found.push(Decoration.node(offset + 1, offset + 1 + heading.nodeSize, {}, { marker: label }))
        })
        return DecorationSet.create(state.doc, found)
      },
    },
  })
}

function markerIn(decorations: readonly Decoration[]): string {
  for (const decoration of decorations) {
    const spec = decoration.spec as { marker?: unknown }
    if (typeof spec.marker === 'string') return spec.marker
  }
  return ''
}

/** Draws a heading with the marker its decoration names; drawn again when that changes. */
export const sharedHeadingView: NodeViewConstructor = (node, _view, _getPos, decorations) => {
  const shown = markerIn(decorations)
  const spec = node.type.spec.toDOM!(node.type.create({ ...node.attrs, marker: shown }))
  const { dom, contentDOM } = DOMSerializer.renderSpec(document, spec)
  return {
    dom,
    contentDOM,
    update: (next, nextDecorations) => next.type === node.type && markerIn(nextDecorations) === shown,
  }
}
