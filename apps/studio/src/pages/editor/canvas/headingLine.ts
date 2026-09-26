/**
 * A SECTION'S HEADING LINE, IN THE DIRECTION OF ITS OWN TITLE (ADR 0242 §1 to §3).
 *
 * Precedent: `reference/patterns/a-section-heading-on-the-page.md` — the heading's
 * direction read from its own text (Notion), the control beside the words and never over
 * them (Docs, Word, Notion), and the Differences rows for the tool row, the placeholder and
 * the rule: no source draws a rule before a heading or a word in an empty one, so neither is
 * drawn. The walk in both directions is `reference/sections-journey-2026-09-25.md` §3.1.
 *
 * WHAT WAS WRONG. The heading's `<h2>` had no `dir`; only the title's span inside it read
 * `dir="auto"`. So the heading line was laid out in the page's direction while its title
 * was laid out in its own: under an Arabic title the rule mark and the role's word stood at
 * the far left, a 160px gutter kept for the tool row stood at the right where the title
 * begins, and the tool row, pinned to the section's right corner, sat over the title's
 * first word (the owner's report of 2026-09-25; the walk's S1 to S3 and S6).
 *
 * WHAT THIS DOES.
 *  · The line takes the direction of its title's first strong letter. An empty title, or
 *    one with no letter, takes the direction of the section's first paragraph: the
 *    direction the writer set on it (ADR 0175), else its own first letter. A section with
 *    nothing written anywhere takes the page's.
 *  · The tool row stands in the line, after the title, at the line's end, in that
 *    direction. It reserves its own width and nothing more; the gutter is gone.
 *  · An empty title is an empty line, as an empty heading is in Word and Google Docs: the
 *    caret stands in it and nothing is written over it (the placeholder once drawn there
 *    had no source, and went with the page's "Write…").
 *
 * HOW. The direction is decided here, from the document, as
 * decorations: nothing is stored, nothing enters the undo history or the wire of a shared
 * project, and the schema is unchanged. The heading is drawn by a node view that wraps the
 * schema's own `<h2>` in a line (`.pc-heading-line`) with the tool row after it, so the
 * heading's accessible name stays the role's word and the title, and the tool row's
 * buttons are not read as part of it. The node view reads three things off the
 * decorations on its heading: the direction from this plugin, the tool
 * row from the chrome (`chrome.ts`), and the role's word as the title reads now
 * (`headingMarkers.ts`).
 */
import { DOMSerializer, type Node as PMNode } from 'prosemirror-model'
import { Plugin } from 'prosemirror-state'
import { Decoration, DecorationSet, type NodeView, type NodeViewConstructor } from 'prosemirror-view'
import { firstStrongDirection, languageOfText, type ParagraphDirection } from '@katib/core'
import { attrString } from './schema'

/** The tool row a heading shows: its key, and how to build it when the key changes. */
export interface SectionToolsSpec {
  key: string
  build: () => HTMLElement
}

/** What a heading's decorations may tell its node view. */
interface HeadingLineSpec {
  headingDir?: ParagraphDirection
  sectionTools?: SectionToolsSpec
  /** The role's word on a shared project's page, where the heading's attribute stays empty. */
  marker?: string
}

/**
 * The direction of one section's heading line, or null to leave it to the page.
 * Exported for the tests: it is the whole rule.
 */
export function headingDirection(section: PMNode): ParagraphDirection | null {
  const heading = section.firstChild
  const title = heading?.type.name === 'heading' ? heading.textContent : ''
  const own = firstStrongDirection(title)
  if (own) return own
  const first = section.childCount > 1 ? section.child(1) : null
  if (first && first.type.name === 'paragraph') {
    const set = attrString(first, 'dir')
    if (set === 'rtl' || set === 'ltr') return set
    const written = firstStrongDirection(first.textContent)
    if (written) return written
  }
  return null
}

/**
 * The plugin: a decoration on every heading naming its line's direction, and the node view
 * that draws the line.
 */
export function headingLinePlugin(): Plugin {
  return new Plugin({
    props: {
      decorations(state) {
        const found: Decoration[] = []
        state.doc.forEach((section, offset) => {
          if (section.type.name !== 'section') return
          const heading = section.firstChild
          if (!heading || heading.type.name !== 'heading') return
          const dir = headingDirection(section)
          if (!dir) return
          const spec: HeadingLineSpec = { headingDir: dir }
          found.push(Decoration.node(offset + 1, offset + 1 + heading.nodeSize, {}, spec))
        })
        return found.length > 0 ? DecorationSet.create(state.doc, found) : null
      },
      nodeViews: { heading: headingLineView },
    },
  })
}

function specOf(decorations: readonly Decoration[]): HeadingLineSpec {
  const merged: HeadingLineSpec = {}
  for (const decoration of decorations) {
    const spec = decoration.spec as HeadingLineSpec
    if (spec.headingDir) merged.headingDir = spec.headingDir
    if (spec.sectionTools) merged.sectionTools = spec.sectionTools
    if (typeof spec.marker === 'string') merged.marker = spec.marker
  }
  return merged
}

/** The role's word this heading shows: its decoration's (`headingMarkers.ts`), else the attribute. */
function markerOf(node: PMNode, spec: HeadingLineSpec): string {
  return spec.marker ?? attrString(node, 'marker')
}

/**
 * The schema's own `<h2>` for this heading, showing `marker`.
 *
 * The role's word is the studio's, in the project's language (ADR 0243 §2), so it says
 * which language it is in when that differs from the page's, by core's one rule
 * (`languageOfText`, ADR 0164): an Arabic role's word takes `lang="ar"`, which is what
 * sets it without the Latin marker's letter-spacing and capitals (`canvas.css`) and what a
 * screen reader reads it by. The title beside it gets its own mark from the passage plugin.
 */
function renderHeading(node: PMNode, marker: string): { h2: HTMLElement; text: HTMLElement } {
  const shown = marker === attrString(node, 'marker') ? node : node.type.create({ ...node.attrs, marker })
  const { dom, contentDOM } = DOMSerializer.renderSpec(document, node.type.spec.toDOM!(shown))
  const lang = marker ? languageOfText(marker, document.documentElement.lang) : null
  if (lang) dom.querySelector(':scope > .pc-marker')?.setAttribute('lang', lang)
  return { h2: dom, text: contentDOM as HTMLElement }
}

/**
 * One heading's line: `div.pc-heading-line` holding the schema's `h2.pc-heading` (the
 * role's word, then the title, whose span is where the writing goes) and, after it, the
 * tool row. Exported for the tests.
 */
export const headingLineView: NodeViewConstructor = (initial, _view, _getPos, decorations): NodeView => {
  let node = initial
  let spec = specOf(decorations)
  let marker = markerOf(node, spec)
  const line = document.createElement('div')
  line.className = 'pc-heading-line'
  const { h2, text } = renderHeading(node, marker)
  line.append(h2)
  let tools: HTMLElement | null = null
  let toolsKey = ''

  const apply = () => {
    const dir = spec.headingDir
    for (const element of [line, h2]) {
      if (dir) element.dir = dir
      else element.removeAttribute('dir')
    }
    // The title's own span keeps `auto` while it has a letter to read; when it has none it
    // follows the line, so an empty title's caret stands at the line's start.
    text.dir = dir && firstStrongDirection(node.textContent) === null ? dir : 'auto'
    const wanted = spec.sectionTools
    if (!wanted) {
      tools?.remove()
      tools = null
      toolsKey = ''
    } else if (!tools || wanted.key !== toolsKey) {
      const built = wanted.build()
      if (tools) tools.replaceWith(built)
      else line.append(built)
      tools = built
      toolsKey = wanted.key
    }
  }
  apply()

  return {
    dom: line,
    contentDOM: text,
    update: (next, nextDecorations) => {
      if (next.type !== node.type) return false
      const nextSpec = specOf(nextDecorations)
      const nextMarker = markerOf(next, nextSpec)
      if (nextMarker !== marker) {
        // The role's word changed: draw the schema's new button in the old one's place and
        // keep the title's span, which holds the writing.
        h2.querySelector(':scope > .pc-marker')?.remove()
        const fresh = renderHeading(next, nextMarker).h2.querySelector(':scope > .pc-marker')
        if (fresh) h2.insertBefore(fresh, text)
        marker = nextMarker
      }
      node = next
      spec = nextSpec
      apply()
      return true
    },
    // The line, the role's word and the tool row are drawn here, not by the engine: only
    // the title's words are the writing. Attributes this view sets are its own too.
    ignoreMutation: (mutation) => {
      const target = mutation.target
      if (mutation.type === 'selection') return !text.contains(target)
      if (mutation.type === 'attributes' && (target === line || target === h2 || target === text)) return true
      return !text.contains(target)
    },
    // The tool row answers its own presses, as its widget did; the role's word is left to
    // the chrome's press handler, which opens the Inspector's Role select.
    stopEvent: (event) => tools !== null && event.target instanceof Node && tools.contains(event.target),
  }
}
