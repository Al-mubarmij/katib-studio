/**
 * NUMBERED ROWS ON THE PAGE (ADR 0258), a carousel's slides: each a line of the page with its number
 * at the side the rows are read from and its words counted at the other. The number is drawn and never
 * written, so it is in no copy, search or file, and all of them follow a move.
 *
 * Return on an empty line starts the next row, where the page's own rule starts a paragraph (ADR 0166
 * §8). Backspace in an empty one takes it away: it joins the row before, which nothing is lost by. A row
 * with words in it is joined and divided by the acts every part has.
 *
 * Which parts are rows is the Format's own record (`SectionSlot.rows`).
 *
 * Precedent: `reference/patterns/a-carousel-slide-by-slide.md`.
 */
import { TextSelection, type EditorState, type Transaction } from 'prosemirror-state'
import { Decoration } from 'prosemirror-view'
import { countWords, documentIsPredominantlyArabic, isOnlyItsKind, outgoingOf, rowWord, toNumerals, type NumeralSystem, type Project, type RowSlot, type Section, type SectionSlot, type StudioDocument } from '@katib/core'
import { startRowAt } from '@katib/core/startRow'
import { attrString } from '../canvas/schema'
import { speaksTheInterface } from '../canvas/sectionTools'
import type { TypeOnPage, TypeParts } from '../typeParts'
import '@/features/session/joinSections'
import { startRowDrag } from './rowDrag'
import './slideRows.css'

/** The side the rows are read from: the language they are written in, or the page's while they are empty. */
export const sideOfRows = (post: StudioDocument, rows: readonly Section[], page: 'rtl' | 'ltr'): 'rtl' | 'ltr' =>
  rows.some(({ body }) => /\p{L}/u.test(body)) ? (documentIsPredominantlyArabic({ ...post, sections: [...rows] }) ? 'rtl' : 'ltr') : page

/** The digits their numbers are drawn in: the project's, or by the words around, the ones of their side. */
export const digitsOf = (project: Pick<Project, 'metadata'> | null | undefined, side: 'rtl' | 'ltr'): NumeralSystem => {
  const chosen = outgoingOf(project).numerals ?? 'latn'
  return chosen !== 'context' ? chosen : side === 'rtl' ? 'arab' : 'latn'
}

export const wordsCounted = (count: number) => `${count} ${count === 1 ? 'word' : 'words'}`

const inTitle = ({ selection: { $from } }: EditorState, at: number) => $from.depth === 2 && $from.parent.type.name === 'heading' && $from.before(1) === at
/** Is the title of the part at `at` being emptied? It stays until the caret leaves it. */
export const beingEmptied = (state: EditorState, at: number) => inTitle(state, at) && state.selection.$from.parent.content.size === 0

/** The caret in a title that is not drawn goes to the words under it. `was` is the page before the change
 *  that put it there: a title with nothing in it is drawn only for a caret that was in it already. */
export function outOfHiddenTitle(state: EditorState, was: EditorState, slotOf: (section: EditorState['doc']) => SectionSlot | undefined): Transaction | null {
  const { $from, empty } = state.selection
  if (!empty || $from.depth !== 2 || $from.parent.type.name !== 'heading') return null
  const at = $from.before(1)
  const section = $from.node(1)
  const slot = slotOf(section)
  if (!slot || !isOnlyItsKind($from.parent.textContent, slot) || (beingEmptied(state, at) && inTitle(was, at))) return null
  return state.tr.setSelection(TextSelection.create(state.doc, at + 1 + section.firstChild!.nodeSize + 1)).setMeta('addToHistory', false)
}

export const slideRows: NonNullable<TypeParts['page']> = ({ document: post, format, language, direction, project, acts, canChange }): TypeOnPage | null => {
  const slot = format.structureTemplate.find((one): one is RowSlot => one.rows !== undefined && one.rows.across === undefined)
  if (!slot) return null
  const rows = post.sections.filter(({ role }) => role === slot.role)
  const side = sideOfRows(post, rows, direction)
  const digits = digitsOf(project, side)
  const facts = new Map(rows.map(({ id, body }, at) => [id, { number: at + 1, words: countWords(body) }]))
  const many = (language && slot.rows.manyIn?.[language]) || slot.rows.many
  const isRow = (section: EditorState['doc']) => section.type.name === 'section' && attrString(section, 'role') === slot.role

  return {
    key: `rows:${side}:${digits}:${many}:${rows.map(({ id, body }) => `${id}:${countWords(body)}`).join()}`,
    draw: (state) => {
      const drawn: Decoration[] = []
      state.doc.forEach((section, at, index) => {
        if (!isRow(section)) return
        const untitled = isOnlyItsKind(section.firstChild!.textContent, slot) && !beingEmptied(state, at)
        const first = index === 0 || !isRow(state.doc.child(index - 1))
        drawn.push(
          Decoration.node(at, at + section.nodeSize, {
            class: `sl-row${untitled ? ' is-untitled' : ''}${first ? ' is-first' : ''}`,
            'data-side': side,
            ...(first && { 'data-rows': many }),
            ...(first && /\p{Script=Arabic}/u.test(many) && { 'data-rows-in': 'ar' }),
          }),
        )
      })
      return drawn
    },
    heading: (sectionId) => {
      const row = facts.get(sectionId)
      return row
        ? {
            key: `${row.number}:${row.words}:${digits}:${canChange}`,
            build: () => {
              const beside = document.createElement('span')
              beside.className = 'sl-beside'
              beside.dir = side
              const number = document.createElement('button')
              number.type = 'button'
              number.className = 'sl-number'
              number.tabIndex = -1
              number.textContent = toNumerals(String(row.number), digits)
              number.setAttribute('aria-label', `${slot.label} ${row.number}`)
              // A press must not take the caret out of a sentence before it is known to be one.
              number.addEventListener('mousedown', (event) => event.preventDefault())
              number.addEventListener('click', () => acts.goToSection(post.id, sectionId, { start: 0, end: 0 }))
              number.addEventListener('pointerdown', (event) => {
                const pressed = number.closest<HTMLElement>('.sl-row')
                const page = number.closest<HTMLElement>('.ProseMirror')
                if (!pressed || page?.contentEditable !== 'true' || !canChange) return
                startRowDrag(event, pressed, {
                  rows: () => [...page.querySelectorAll<HTMLElement>('.sl-row')],
                  axis: 'y',
                  scroller: () => page.closest('.ed-ms-scroll'),
                  onDrop: (from, to) => acts.moveSection(rows[from]!.id, rows[to]!.id),
                })
              })
              const count = document.createElement('span')
              count.className = 'w-meta sl-count'
              const counted = count.appendChild(document.createElement('bdi'))
              counted.dir = 'ltr'
              counted.textContent = wordsCounted(row.words)
              for (const said of [number, count]) speaksTheInterface(said)
              beside.append(number, count)
              return beside
            },
          }
        : null
    },
    smallLine: (sectionId) => {
      const row = facts.get(sectionId)
      return row ? wordsCounted(row.words) : null
    },
    keys: (view, event) => {
      const out = outOfHiddenTitle(view.state, view.state, (section) => (isRow(section) ? slot : undefined))
      if (out) view.dispatch(out)
      if (!canChange || (event.key !== 'Enter' && event.key !== 'Backspace') || event.shiftKey || event.altKey || event.ctrlKey || event.metaKey || event.isComposing) return false
      const { doc, selection } = view.state
      const { $from, empty } = selection
      if (!empty || $from.depth !== 2 || $from.parent.type.name !== 'paragraph' || $from.parent.content.size > 0) return false
      const section = $from.node(1)
      if (!isRow(section)) return false
      const id = attrString(section, 'id')
      let blank = true
      section.forEach((line, _at, index) => (blank &&= index === 0 || !line.textContent.trim()))
      if (event.key === 'Enter') {
        const at = blank ? null : acts.caret()?.position
        // In a row with nothing in it, Return has nothing to start the next one after.
        if (typeof at !== 'number') return blank
        const next = crypto.randomUUID()
        void acts.studio().changeDocument(post.id, (now) => {
          // The first asked for is the new row's.
          let given = false
          const mintId = () => (given ? crypto.randomUUID() : ((given = true), next))
          return startRowAt(now, id, at, { mintId, slots: format.structureTemplate, title: rowWord(now.sections, slot) })
        })
        acts.landed(next, { start: 0, end: 0 })
        return true
      }
      const before = $from.index(0) > 0 ? doc.child($from.index(0) - 1) : null
      if (!blank || $from.index(1) !== 1 || !before || !isRow(before) || !isOnlyItsKind(section.firstChild!.textContent, slot)) return false
      const row = attrString(before, 'id')
      void acts.studio().joinSectionWithNext(row).then((at) => at !== null && acts.landed(row, { start: at, end: at }))
      return true
    },
    settle: (was, state) => outOfHiddenTitle(state, was, (section) => (isRow(section) ? slot : undefined)),
  }
}
