/**
 * A POST WRITTEN IN THE NOTEBOOK, ON ITS PAGE (ADR 0262; drawings 02, 03 and 05): the writer's words with
 * no heading over them, and under each part its platform counts, how much of the room is used.
 *
 * A THREAD IS ONE PAGE OF WORDS. A post ends at a line with Join in it. Return starts the next post, Shift
 * and Return a new line in this one, and Backspace at the start of a post joins it to the one before, as
 * the line's Join does. A line is drawn and never written.
 *
 * A film's table and a carousel's rows are drawn as the Campaign draws them, whose records the kinds are.
 *
 * Precedent: `reference/patterns/turning-a-note-into-something.md`.
 */
import { Decoration, type EditorView } from 'prosemirror-view'
import { capCount, chromeCount, documentIsPredominantlyArabic, isOnlyItsKind, namedByFirstLine, splitSectionAt, updateSection, type Format, type StudioDocument } from '@katib/core'
import { inOrder } from '@katib/core/turnInto'
import { placeOf } from '@katib/packs/posts'
// Two posts are joined on a plain key, so the join is here before it is pressed.
import '@/features/session/joinSections'
import { attrString } from '../canvas/schema'
import { speaksTheInterface } from '../canvas/sectionTools'
import { asItGoesOut, postText, xCount } from '../calendar/asPasted'
import { shotPage } from '../calendar/feed'
import { filmRows } from '../calendar/filmRows'
import { outOfHiddenTitle, slideRows } from '../calendar/slideRows'
import type { TypeActs, TypeOnPage, TypeParts } from '../typeParts'
import { nameFollows, nameIsHere } from './notePage'
import './notes.css'
import './post.css'

type Node = EditorView['state']['doc']

/** Counted under it: what the platform publishes for the words and the caption. */
const COUNTED = ['caption', 'words']
const capOf = (format: Format, role: string | undefined) =>
  format.structureTemplate.find((slot) => slot.role === role)?.cap ?? (role !== undefined && COUNTED.includes(role) ? placeOf(format.id)?.platform.counts.parts[role] : undefined)

/** The post cut in two at a place, the second with the line that begins there first. */
export function partPost(acts: TypeActs, id: string, at: number): void {
  const studio = acts.studio()
  const { activeDocument: doc, activeFormat: format } = studio
  const body = doc?.sections.find((part) => part.id === id)?.body
  if (!doc || !format || body === undefined) return
  const cut = (divided: StudioDocument, made: string) => {
    const rest = divided.sections.find((part) => part.id === made)!
    return inOrder(updateSection(divided, made, { body: rest.body.replace(/^\n+/, '') }), format)
  }
  let made: string | null = null
  if (body[at] !== '\n' && body[at - 1] !== '\n') {
    // In a line: joined again they are the one line they were.
    made = studio.splitSection(id, at, { arrange: cut })
  } else {
    const next = crypto.randomUUID()
    made = next
    const upTo = body.slice(0, at).trimEnd().length
    void studio.changeDocument(doc.id, (now) => {
      let given = false
      return cut(splitSectionAt(now, id, upTo, { mintId: () => (given ? crypto.randomUUID() : ((given = true), next)), slots: format.structureTemplate }), next)
    })
  }
  if (made) acts.landed(made, { start: 0, end: 0 })
}

/** A post and the one after it, as one; the caret stands where they met. */
export async function joinPosts(acts: TypeActs, id: string): Promise<void> {
  const studio = acts.studio()
  const format = studio.activeFormat
  if (!format) return
  const at = await studio.joinSectionWithNext(id, (doc, join) => inOrder(join(doc, id), format))
  if (at !== null) acts.landed(id, { start: at, end: at })
}

export const postPage: NonNullable<TypeParts['page']> = (read): TypeOnPage | null => {
  const { document: post, format, project, acts, canChange } = read
  // The Notebook has no language of its own: a table's words are in the note's.
  const inIts = documentIsPredominantlyArabic(post) ? { ...read, language: 'ar' } : read
  const drawnAs = filmRows(inIts, shotPage) ?? slideRows(inIts)
  const words = format.plainWords
  const isThread = words?.first !== undefined
  const follows = namedByFirstLine(format, project)
  const slotOf = (section: Node) => (section.type.name === 'section' ? format.structureTemplate.find(({ role }) => role === attrString(section, 'role')) : undefined)
  /** A thread's posts have no headings, and one post's words are the page. */
  const bare = (section: Node, index: number) => {
    const slot = slotOf(section)
    return slot !== undefined && (isThread || (index === 1 && !drawnAs && slot.role === words?.role)) && isOnlyItsKind(section.firstChild!.textContent, slot)
  }
  const bareSlot = (doc: Node) => (section: Node) => {
    let found = false
    doc.forEach((one, _at, index) => (found ||= one === section && bare(one, index)))
    return found ? slotOf(section) : undefined
  }

  const out = asItGoesOut(post, project)
  const counts = new Map(out.sections.flatMap((part) => {
    const cap = capOf(format, part.role)
    return cap ? [[part.id, capCount(postText(out, part), cap, xCount)] as const] : []
  }))

  const drawCount = (id: string, joins: boolean) => {
    const count = counts.get(id)!
    const line = document.createElement('div')
    line.className = `nt-count${count.over ? ' is-over' : ''}`
    line.contentEditable = 'false'
    line.dir = document.documentElement.dir || 'ltr'
    speaksTheInterface(line)
    const said = line.appendChild(document.createElement('bdi'))
    said.className = 'w-meta nt-count__of'
    said.dir = 'ltr'
    said.textContent = `${chromeCount(count.used)} / ${chromeCount(count.max)}`
    if (!joins) return line
    line.append(Object.assign(document.createElement('span'), { className: 'nt-count__line' }))
    if (!canChange) return line
    const join = line.appendChild(document.createElement('button'))
    join.type = 'button'
    join.tabIndex = -1
    join.className = 'nt-count__join'
    join.textContent = 'Join'
    // A press must not take the caret out of a sentence before it is known to be one.
    join.addEventListener('mousedown', (event) => event.preventDefault())
    join.addEventListener('click', () => void joinPosts(acts, id))
    return line
  }

  const keys = (view: EditorView, event: KeyboardEvent): boolean => {
    const { doc, selection } = view.state
    const { $from, $to, empty } = selection
    if (!canChange || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.isComposing) return false
    if ($from.depth !== 2 || $from.parent.type.name !== 'paragraph' || $to.depth !== 2 || $to.before(1) !== $from.before(1) || !slotOf($from.node(1))) return false
    const id = attrString($from.node(1), 'id')
    if (event.key === 'Enter') {
      if (!empty) view.dispatch(view.state.tr.deleteSelection())
      const at = acts.caret()?.position
      // In a post with nothing in it, Return has nothing to start the next one after.
      const { state } = view
      const here = state.selection.$from.node(1)
      if (typeof at === 'number' && here.childCount > 1 && here.textBetween(here.firstChild!.nodeSize, here.content.size).trim()) partPost(acts, id, at)
      return true
    }
    if (event.key !== 'Backspace' || !empty || $from.parentOffset > 0 || $from.index(1) !== 1) return false
    const before = $from.index(0) > 1 ? doc.child($from.index(0) - 1) : null
    if (!before || !slotOf(before)) return false
    void joinPosts(acts, attrString(before, 'id'))
    return true
  }

  return {
    ...drawnAs,
    key: `post:${follows}:${canChange}:${drawnAs?.key ?? ''}:${[...counts].map(([id, { used, max }]) => `${id}${used}/${max}`).join()}`,
    draw: (state) => {
      const drawn = [...(drawnAs?.draw?.(state) ?? [])]
      state.doc.forEach((section, at, index) => {
        const end = at + section.nodeSize
        if (bare(section, index)) drawn.push(Decoration.node(at, end, { class: 'nt-note nt-post' }))
        const id = section.type.name === 'section' ? attrString(section, 'id') : ''
        const count = counts.get(id)
        if (!count) return
        const joins = isThread && index < state.doc.childCount - 1
        drawn.push(Decoration.widget(end, () => drawCount(id, joins), { side: -1, key: `count:${id}:${count.used}:${count.max}:${joins}:${canChange}`, ignoreSelection: true, stopEvent: () => true }))
      })
      return drawn
    },
    keys: (view, event) => {
      const out = outOfHiddenTitle(view.state, view.state, bareSlot(view.state.doc))
      if (out) view.dispatch(out)
      return (isThread && keys(view, event)) || (drawnAs?.keys?.(view, event) ?? false)
    },
    settle: (was, state, steps) =>
      (follows && nameIsHere(state, steps) ? nameFollows(state, format) : null) ??
      outOfHiddenTitle(state, was, bareSlot(state.doc)) ??
      drawnAs?.settle?.(was, state, steps) ??
      null,
  }
}
