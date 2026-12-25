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
 *    nothing written anywhere takes the document's, which the page is told (`lineDirectionKey`).
 *  · A paragraph with no letter (an empty line, a number alone) runs as the paragraph before it,
 *    which is what "carries to the next paragraph" in Pages, or as the document where it is the
 *    section's first, or under an Arabic title. `dir="auto"` gives such a line left to right in any document.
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
import { Plugin, PluginKey } from 'prosemirror-state'
import { Decoration, DecorationSet, type NodeView, type NodeViewConstructor } from 'prosemirror-view'
import { firstStrongDirection, languageOfText, type ParagraphDirection } from '@katib/core'
import { attrString } from './schema'

/** The tool row a heading shows: its key, and how to build it when the key changes. */
export interface SectionToolsSpec {
  key: string
  build: () => HTMLElement
}

/** What a type of project says after a title (`typeParts.ts`), built again when its key changes. */
export type HeadingNote = SectionToolsSpec

/** What a heading's decorations may tell its node view. */
interface HeadingLineSpec {
  headingNote?: HeadingNote
  headingDir?: ParagraphDirection
  sectionTools?: SectionToolsSpec
  /** The role's word on a shared project's page, where the heading's attribute stays empty. */
  marker?: string
}

/**
 * The direction of one section's heading line, or null to leave it to the document.
 * Exported for the tests: it is the whole rule.
 */
export function headingDirection(section: PMNode): ParagraphDirection | null {
  const heading = section.firstChild
  const title = heading?.type.name === 'heading' ? heading.textContent : ''
  const own = firstStrongDirection(title)
  if (own) return own
  const first = section.childCount > 1 ? section.child(1) : null
  if (first && first.type.name === 'paragraph') {
    return ownWay(first)
  }
  return null
}

/** The way the document's lines run, which the ones with no letters take. */
export const lineDirectionKey = new PluginKey<ParagraphDirection>('lineDirection')

/** Each paragraph's own way, kept with its node: a keystroke redraws every line, and changes one. */
const waysRead = new WeakMap<PMNode, ParagraphDirection | null>()
function ownWay(paragraph: PMNode): ParagraphDirection | null {
  let way = waysRead.get(paragraph)
  if (way === undefined) {
    const set = attrString(paragraph, 'dir')
    way = set === 'rtl' || set === 'ltr' ? set : firstStrongDirection(paragraph.textContent)
    waysRead.set(paragraph, way)
  }
  return way
}

/**
 * A decoration on every heading naming its line's direction, and on every paragraph with no
 * direction of its own that runs right to left. A paragraph's is a style over its `dir="auto"`:
 * ProseMirror takes a decoration's attribute off without putting the schema's own back. A past
 * version's page has this alone, with the way its lines run (`VersionLens.tsx`).
 */
export function lineDirectionPlugin(lines: ParagraphDirection = 'ltr'): Plugin<ParagraphDirection> {
  return new Plugin<ParagraphDirection>({
    key: lineDirectionKey,
    state: {
      init: () => lines,
      apply: (tr, way) => (tr.getMeta(lineDirectionKey) as ParagraphDirection | undefined) ?? way,
    },
    props: {
      decorations(state) {
        const page = lineDirectionKey.getState(state) ?? lines
        const found: Decoration[] = []
        state.doc.forEach((section, offset) => {
          if (section.type.name !== 'section') return
          const title = section.firstChild && firstStrongDirection(section.firstChild.textContent)
          let before = title === 'rtl' ? title : page
          section.forEach((line, inside) => {
            const at = offset + 1 + inside
            if (line.type.name === 'heading') {
              const spec: HeadingLineSpec = { headingDir: headingDirection(section) ?? page }
              found.push(Decoration.node(at, at + line.nodeSize, {}, spec))
              return
            }
            const own = ownWay(line)
            before = own ?? before
            if (!own && before === 'rtl') found.push(Decoration.node(at, at + line.nodeSize, { style: 'direction: rtl' }))
          })
        })
        return DecorationSet.create(state.doc, found)
      },
    },
  })
}

/** The node view that draws each heading's line. */
export const headingLinePlugin = (): Plugin => new Plugin({ props: { nodeViews: { heading: headingLineView } } })

function specOf(decorations: readonly Decoration[]): HeadingLineSpec {
  const merged: HeadingLineSpec = {}
  for (const decoration of decorations) {
    const spec = decoration.spec as HeadingLineSpec
    if (spec.headingDir) merged.headingDir = spec.headingDir
    if (spec.sectionTools) merged.sectionTools = spec.sectionTools
    if (spec.headingNote) merged.headingNote = spec.headingNote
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
  let note: HTMLElement | null = null
  let noteKey = ''

  const apply = () => {
    const dir = spec.headingDir
    for (const element of [line, h2]) {
      if (dir) element.dir = dir
      else element.removeAttribute('dir')
    }
    // The title's own span keeps `auto` while it has a letter to read; when it has none it
    // follows the line, so an empty title's caret stands at the line's start.
    text.dir = dir && firstStrongDirection(node.textContent) === null ? dir : 'auto'
    // After the title and outside the heading, whose name stays the role's word and the title.
    if (spec.headingNote?.key !== noteKey || (note && !spec.headingNote)) {
      note?.remove()
      note = spec.headingNote?.build() ?? null
      noteKey = spec.headingNote?.key ?? ''
      if (note) {
        // Beside the writing and no part of it: the arrow keys go past.
        note.contentEditable = 'false'
        h2.after(note)
      }
    }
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
    stopEvent: (event) => event.target instanceof Node && [tools, note].some((own) => own?.contains(event.target as Node)),
  }
}
