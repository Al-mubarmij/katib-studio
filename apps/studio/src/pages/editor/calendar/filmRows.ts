/**
 * A TABLE ON THE PAGE (ADR 0258): a film's shots, each a line of it, with when it starts, what is seen,
 * the words on screen and the words said; and a day's stories, each with what is tapped. Every cell is a
 * part of the one page (ADR 0014), so whatever a part has, a cell has; the lines, the times and the
 * column's names are drawn and never written.
 *
 * THE KEYS ARE A TABLE'S. Tab goes across and selects what is in the cell, as in Word; Return starts the
 * next row; Shift and Return breaks a line; the arrows go up and down a column. Nothing joins two cells:
 * what is deleted or typed over a selection of several takes the words of each and leaves the cells.
 *
 * WHERE THERE IS NO ROOM FOR COLUMNS a row is a block, its cells one under another (`filmRows.css`).
 *
 * Which parts are a row's is the Format's own record (`SectionSlot.rows.across`), and what an act does to
 * a row is core's (`tableRows.ts`).
 *
 * Precedent: `reference/patterns/a-short-film-in-three-columns.md`.
 */
import { DOMParser, DOMSerializer } from 'prosemirror-model'
import { EditorState, TextSelection, type Transaction } from 'prosemirror-state'
import { Decoration, type EditorView } from 'prosemirror-view'
import { chromeCount, formatLength, isOnlyItsKind, rowRoles, toNumerals, unitsOf, type Section } from '@katib/core'
import { columnsOf, lengthSaid, rowsPut, saidBy, tableLength, tableOf, tableRows, wholeRow, type RowPut, type TableRow } from '@katib/core/tableRows'
// A row is joined on a plain key, so the join is here before it is pressed.
import '@/features/session/joinSections'
import { attrString, canvasSchema } from '../canvas/schema'
import { speaksTheInterface } from '../canvas/sectionTools'
import { docToProse, snapshotProse } from '../canvas/sync'
import type { TypeOnPage, TypePage, TypeParts } from '../typeParts'
import { addTableRow, row as rowOf, stampFor } from './rowActs'
import { startRowDrag } from './rowDrag'
import { beingEmptied, digitsOf, outOfHiddenTitle, sideOfRows } from './slideRows'
import './filmRows.css'

type PMNode = EditorState['doc']

/** The field of a row's seconds, in the Inspector and in a phone's Properties. */
export const SECONDS_FIELD = 'row-seconds'

/** A part of a row, where it stands on the page. */
interface Cell {
  id: string
  role: string
  at: number
  node: PMNode
}
interface Row {
  cells: readonly (Cell | undefined)[]
  parts: readonly Cell[]
}

/** What a row copied from one page is recognised by on another. */
const COPIED = 'data-table-rows'
/** A row's length as it is shown beside its start: "6 s", "≈ 2 s". */
export const secondsShown = (seconds: number, about = false) => `${about ? '≈ ' : ''}${chromeCount(Math.max(1, Math.round(seconds)))} s`

/** When a row starts: "0:08", "≈ 0:14" after an estimate, a dash after one with no length. */
export const startShown = ({ start, about }: Pick<TableRow, 'start' | 'about'>) => (start === null ? '—' : `${about ? '≈ ' : ''}${formatLength(start)}`)

const element = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = '', attributes: Record<string, string> = {}): HTMLElementTagNameMap[K] => {
  const made = document.createElement(tag)
  made.className = className
  made.textContent = text
  for (const [name, value] of Object.entries(attributes)) made.setAttribute(name, value)
  return made
}

/** The writing of a cell: from the start of its first line to the end of its last. */
const wordsOf = ({ at, node }: Cell): [number, number] => [at + 1 + node.firstChild!.nodeSize + 1, at + node.nodeSize - 2]
const isBlank = ({ node }: Cell) => {
  let words = ''
  node.forEach((line, _at, index) => (words += index === 0 ? '' : line.textContent))
  return !words.trim()
}

/** `shotPage` is a shot's facts as a page of a phone's Properties, fetched with them. */
export const filmRows = ({ document: page, format, language, direction, project, tempo, acts, canChange, phone }: Parameters<NonNullable<TypeParts['page']>>[0], shotPage: () => Promise<TypePage>): TypeOnPage | null => {
  const table = tableOf(format)
  if (!table) return null
  const { across } = table.rows
  const columns = columnsOf(format, table)
  const roles = rowRoles(table)
  const named = (own: string, inLanguage: Readonly<Record<string, string>> | undefined) => (language && inLanguage?.[language]) || own
  const heads = columns.map(({ label, labels }) => named(label, labels))
  const one = named(across.one, across.oneIn)
  const rows = tableRows(page, format, tempo)
  const side = sideOfRows(page, rows.flatMap(({ cells }) => cells.filter((cell) => cell !== undefined)), direction)
  const digits = digitsOf(project, side)
  const facts = new Map(rows.flatMap((row, index) => {
    const about = row.planned === undefined && row.seconds !== null
    const start = across.times ? startShown(row) : String(index + 1)
    const fact = {
      index,
      start: toNumerals(start, digits),
      length: across.times && row.seconds !== null ? toNumerals(secondsShown(row.seconds, about), digits) : '',
      // Nothing typed for it and nothing in it.
      empty: row.planned === undefined && !row.cells.some((cell) => cell && saidBy(cell)),
    }
    return row.cells.flatMap((cell) => (cell ? [[cell.id, fact] as const] : []))
  }))
  const all = tableLength(rows)
  const totals = [
    `${rows.length} ${table.rows.count[rows.length === 1 ? 0 : 1]}`,
    ...(across.times ? [lengthSaid(all)] : []),
    ...(all.words > 0 ? [`said aloud ${secondsShown(all.words, true)}`] : []),
  ].filter(Boolean).join(' · ')

  const slotOf = (section: PMNode) => (section.type.name === 'section' ? columns[roles.indexOf(attrString(section, 'role'))] : undefined)

  /** The rows as the page holds them, each table's together. */
  const tablesOn = (doc: PMNode): Row[][] => {
    const cells: Cell[] = []
    doc.forEach((node, at) => {
      if (node.type.name === 'section') cells.push({ id: attrString(node, 'id'), role: attrString(node, 'role'), at, node })
    })
    const tables: Row[][] = []
    let inOne = false
    for (const parts of unitsOf(cells, format)) {
      const isRow = roles.includes(parts[0]!.role)
      if (isRow) {
        if (!inOne) tables.push([])
        tables.at(-1)!.push({ parts, cells: roles.map((role) => parts.find((part) => part.role === role)) })
      }
      inOne = isRow
    }
    return tables
  }
  const placeAt = (doc: PMNode, pos: number) => {
    const at = doc.resolve(pos).before(1)
    for (const held of tablesOn(doc)) {
      for (const [index, row] of held.entries()) {
        const column = row.cells.findIndex((cell) => cell?.at === at)
        if (column >= 0) return { table: held, row, index, column, cell: row.cells[column]! }
      }
    }
    return null
  }
  const placeOf = ({ doc, selection: { $from } }: EditorState) => ($from.depth > 0 ? placeAt(doc, $from.pos) : null)

  /** The parts a selection is across, where one of them is a cell and there are several. */
  const spanned = ({ doc, selection: { from, to, $from, $to, empty } }: EditorState): Cell[] | null => {
    if (empty || ($from.depth > 0 && $to.depth > 0 && $from.before(1) === $to.before(1))) return null
    const held: Cell[] = []
    let inTable = false
    doc.forEach((node, at) => {
      if (node.type.name !== 'section' || at + node.nodeSize <= from || at >= to) return
      held.push({ id: attrString(node, 'id'), role: attrString(node, 'role'), at, node })
      inTable ||= slotOf(node) !== undefined
    })
    return inTable && held.length > 1 ? held : null
  }
  /** What of a part's words is selected. */
  const selectedIn = ({ selection: { from, to } }: EditorState, cell: Cell): [number, number] => {
    const [start, end] = wordsOf(cell)
    return [Math.min(end, Math.max(start, from)), Math.max(start, Math.min(end, to))]
  }
  /** Takes the words selected out of each part, and leaves the parts. */
  const clear = (view: EditorView, held: readonly Cell[]) => {
    const { state } = view
    const { tr } = state
    for (const cell of [...held].reverse()) {
      const [from, to] = selectedIn(state, cell)
      if (to > from) tr.delete(from, to)
    }
    const [start] = selectedIn(state, held[0]!)
    view.dispatch(tr.setSelection(TextSelection.near(tr.doc.resolve(start))).scrollIntoView())
  }

  /** Into a cell: on all of it, at an end, or on its first or last line at a place across. */
  const goTo = (view: EditorView, cell: Cell, how: 'all' | 'start' | 'end' | { x: number; line: 'first' | 'last' }) => {
    const [start, end] = wordsOf(cell)
    const doc = view.state.doc
    let to: TextSelection | null = null
    if (typeof how === 'object') {
      const dom = view.nodeDOM(cell.at)
      const lines = dom instanceof HTMLElement ? dom.querySelectorAll('.pc-para') : []
      const box = lines[how.line === 'first' ? 0 : lines.length - 1]?.getBoundingClientRect()
      const found = box && view.posAtCoords({ left: Math.min(box.right - 1, Math.max(box.left + 1, how.x)), top: how.line === 'first' ? box.top + 8 : box.bottom - 8 })
      if (found && found.pos >= start && found.pos <= end) to = TextSelection.create(doc, found.pos)
    }
    to ??= how === 'all' ? TextSelection.create(doc, start, end) : (TextSelection.near(doc.resolve(how === 'end' ? end : start)) as TextSelection)
    view.dispatch(view.state.tr.setSelection(to).scrollIntoView())
    view.focus()
  }
  /** The cell of a column a row has nothing in yet, made and gone to. */
  const make = (row: Row, column: number) => {
    const studio = acts.studio()
    const next = wholeRow(studio.activeDocument!, format, row.parts[0]!.id, stampFor(studio))
    const at = next.sections.findIndex(({ id }) => id === row.parts[0]!.id)
    const [made] = unitsOf(next.sections, format).filter((unit) => unit.includes(next.sections[at]!))
    void studio.changeDocument(page.id, (now) => (now === studio.activeDocument ? next : wholeRow(now, format, row.parts[0]!.id, stampFor(studio))))
    acts.landed(made!.find(({ role }) => role === roles[column])!.id, { start: 0, end: 0 })
  }
  const enter = (view: EditorView, row: Row, column: number) => {
    const cell = row.cells[column]
    if (cell) goTo(view, cell, 'all')
    else if (canChange) make(row, column)
    else return false
    return true
  }
  const isEmptyRow = ({ parts }: Row) => parts.every((cell) => isBlank(cell) && isOnlyItsKind(cell.node.firstChild!.textContent, slotOf(cell.node)!)) && facts.get(parts[0]!.id)?.empty !== false
  const add = (after: Row) => acts.landed(addTableRow(acts.studio(), after.parts[0]!.id), { start: 0, end: 0 })

  /* ---- the table as it is drawn ---- */

  const drawHead = (held: readonly Row[]) => {
    const made = element('div', 'tr-head', '', { role: 'table', 'aria-label': table.rows.many, 'aria-owns': [`${held[0]!.parts[0]!.id}-heads`, ...held.map(({ parts }) => `${parts[0]!.id}-row`)].join(' '), 'data-side': side, 'data-page': direction })
    const line = made.appendChild(element('div', 'tr-heads', '', { role: 'row', id: `${held[0]!.parts[0]!.id}-heads` }))
    for (const [index, name] of [across.times ? named(across.times.head, across.times.headIn) : one, ...heads].entries()) {
      line.append(element('span', `tr-col tr-col--${index}`, name, { role: 'columnheader', ...(/\p{Script=Arabic}/u.test(name) && { lang: 'ar' }) }))
    }
    if (phone) {
      const said = made.appendChild(element('p', 'tr-totals', '', { 'aria-hidden': 'true' }))
      speaksTheInterface(said)
      said.dir = 'auto'
      said.append(element('bdi', '', totals))
    }
    made.contentEditable = 'false'
    return made
  }
  const label = (id: string, column: number) => {
    const fact = facts.get(id)
    return fact ? `${columns[column]!.label}, ${fact.start}` : columns[column]!.label
  }
  const drawTime = (row: Row, isHere: boolean) => {
    const { id } = row.parts[0]!
    const fact = facts.get(id)
    const made = element('div', `tr-time${isHere ? ' is-row' : ''}`, '', { role: 'row', id: `${id}-row`, 'aria-owns': row.cells.map((cell, column) => cell?.id ?? `${id}-${column}`).map((cell) => `cell-${cell}`).join(' '), 'data-side': side })
    made.contentEditable = 'false'
    speaksTheInterface(made)
    made.dir = side
    const name = made.appendChild(element('div', 'tr-name', '', { role: 'rowheader' }))
    const press = name.appendChild(element('button', 'tr-start', '', { type: 'button', tabindex: '-1', 'aria-label': `${across.one} ${(fact?.index ?? 0) + 1}${across.times ? `, ${fact?.start}${fact?.length ? `, ${fact.length}` : ''}` : ''}` }))
    press.append(element('bdi', 'tr-start__at', fact?.start ?? ''), element('bdi', 'tr-start__for', fact?.length ?? ''))
    // A press must not take the caret out of a sentence before it is known to be one.
    press.addEventListener('mousedown', (event) => event.preventDefault())
    press.addEventListener('click', () => {
      if (across.times && canChange) void shotPage().then((facts) => acts.showField(id, SECONDS_FIELD, facts))
      else acts.goToSection(page.id, id, { start: 0, end: 0 })
    })
    press.addEventListener('pointerdown', (event) => {
      const editor = made.closest<HTMLElement>('.ProseMirror')
      if (editor?.contentEditable !== 'true' || !canChange) return
      startRowDrag(event, made, {
        rows: () => [...editor.querySelectorAll<HTMLElement>('.tr-time')],
        partsOf: (time) => {
          const parts = [time]
          for (let next = time.nextElementSibling; next?.matches('.tr-cell'); next = next.nextElementSibling) parts.push(next as HTMLElement)
          return parts
        },
        look: getComputedStyle(editor).display === 'grid' ? 'pc-editor in-columns' : 'pc-editor',
        axis: 'y',
        scroller: () => editor.closest('.ed-ms-scroll'),
        onDrop: (from, to) => {
          const first = (index: number) => rows[index]!.cells.find((cell) => cell !== undefined)!.id
          acts.moveSection(first(from), first(to))
        },
      })
    })
    // Somebody who only reads has no caret, and answers a row from its own ⋯ (`answers.css`).
    if (phone && (isHere || !canChange)) {
      const more = made.appendChild(element('button', 'tr-more', '•••', { type: 'button', tabindex: '-1', 'aria-haspopup': 'menu', 'aria-label': `More actions for “${across.one} ${(fact?.index ?? 0) + 1}”` }))
      more.addEventListener('mousedown', (event) => event.preventDefault())
      more.addEventListener('click', () => acts.sectionMenu(id, more))
    }
    return made
  }
  const drawMissing = (row: Row, column: number, isHere: boolean) => {
    const { id } = row.parts[0]!
    const made = element('div', `tr-cell tr-cell--${column + 1} is-missing is-empty${isHere ? ' is-row' : ''}`, '', { role: 'cell', id: `cell-${id}-${column}`, 'aria-label': label(id, column), 'data-label': heads[column]!, 'data-side': side })
    made.append(element('p', 'pc-para'))
    made.contentEditable = 'false'
    if (canChange) made.addEventListener('click', () => make(row, column))
    return made
  }

  return {
    key: `table:${side}:${digits}:${canChange}:${phone}:${heads.join()}:${totals}:${[...facts].map(([id, { index, start, length }]) => `${id}${index}${start}${length}`).join()}`,
    draw: (state) => {
      const drawn: Decoration[] = []
      const here = placeOf(state)?.row.parts[0]!.id
      const widget = (at: number, side: number, key: string, build: () => HTMLElement) =>
        drawn.push(Decoration.widget(at, build, { side, key, ignoreSelection: true, stopEvent: () => true }))
      for (const held of tablesOn(state.doc)) {
        widget(held[0]!.parts[0]!.at, -3, `head:${held.map(({ parts }) => parts[0]!.id).join()}:${side}:${heads.join()}:${totals}`, () => drawHead(held))
        for (const row of held) {
          const { parts, cells } = row
          const { id } = parts[0]!
          const isHere = id === here
          const fact = facts.get(id)
          widget(parts[0]!.at, -2, `time:${id}:${isHere}:${fact?.index}:${fact?.start}:${fact?.length}:${digits}:${canChange}:${cells.map((cell) => cell?.id).join()}`, () => drawTime(row, isHere))
          let after = parts[0]!.at
          const filled = parts.filter((cell) => !isBlank(cell) || !isOnlyItsKind(cell.node.firstChild!.textContent, slotOf(cell.node)!))
          cells.forEach((cell, column) => {
            if (!cell) {
              // Before the row's first part it stands after the time; after its last, before the next row's.
              widget(after, after === parts[0]!.at ? -1 + column / 10 : -9 + column / 10, `missing:${id}:${column}:${isHere}:${fact?.start}`, () => drawMissing(row, column, isHere))
              return
            }
            after = cell.at + cell.node.nodeSize
            const untitled = isOnlyItsKind(cell.node.firstChild!.textContent, columns[column]!) && !beingEmptied(state, cell.at)
            const names = [
              'tr-cell',
              `tr-cell--${column + 1}`,
              untitled && 'is-untitled',
              isHere && 'is-row',
              !filled.includes(cell) && 'is-empty',
              // An empty row still shows its first cell, where words are to go.
              filled.length === 0 && column === 0 && 'is-shown',
              column === cells.length - 1 && 'is-last',
            ]
            drawn.push(Decoration.node(cell.at, after, { class: names.filter(Boolean).join(' '), id: `cell-${cell.id}`, role: 'cell', 'aria-label': label(id, column), 'data-label': heads[column]!, 'data-side': side }))
          })
        }
      }
      return drawn
    },
    keys: (view, event) => {
      // The page opens with the caret in its first title, which here is not drawn.
      const out = outOfHiddenTitle(view.state, view.state, slotOf)
      if (out) view.dispatch(out)
      const { state } = view
      const { key, shiftKey, altKey, ctrlKey, metaKey } = event
      if (altKey || ctrlKey || metaKey || event.isComposing) return false
      const held = spanned(state)
      if (held && canChange && (key === 'Backspace' || key === 'Delete')) {
        clear(view, held)
        return true
      }
      const place = placeOf(state)
      if (!place) return false
      const { table: rowsHere, row, index, column, cell } = place
      const { $from, $head, empty } = state.selection
      if (key === 'Tab') {
        const beside = column + (shiftKey ? -1 : 1)
        if (beside >= 0 && beside < roles.length) return enter(view, row, beside)
        const next = rowsHere[index + (shiftKey ? -1 : 1)]
        if (next) return enter(view, next, shiftKey ? roles.length - 1 : 0)
        // Out of the table: before its first cell, and from a last row with nothing in it.
        if (shiftKey || !canChange || isEmptyRow(row)) return false
        add(row)
        return true
      }
      if (shiftKey) return false
      if ((key === 'ArrowUp' || key === 'ArrowDown') && empty) {
        const down = key === 'ArrowDown'
        const next = rowsHere[index + (down ? 1 : -1)]
        const edge = $head.index(1) === (down ? cell.node.childCount - 1 : 1)
        const dom = view.nodeDOM(cell.at)
        const inColumns = dom instanceof HTMLElement && getComputedStyle(view.dom).display === 'grid'
        if (!next?.cells[column] || !edge || !inColumns || !view.endOfTextblock(down ? 'down' : 'up')) return false
        goTo(view, next.cells[column], { x: view.coordsAtPos($head.pos).left, line: down ? 'first' : 'last' })
        return true
      }
      if (!canChange || $from.parent.type.name !== 'paragraph') return false
      if (key === 'Enter') {
        // A row with nothing in it has nothing to start the next one after.
        if (!isEmptyRow(row)) add(row)
        return true
      }
      if (key === 'Backspace' && empty && $from.parentOffset === 0 && isEmptyRow(row)) {
        // Joined with the row before, or the one after the first: nothing is lost by it.
        const [first, land] = index > 0 ? [rowsHere[index - 1]!, 'end'] : [row, 'start']
        if (rowsHere.length < 2) return true
        const { id } = first.parts[0]!
        const last = land === 'end' ? first.parts.at(-1)! : first.parts[0]!
        const [start, end] = wordsOf(last)
        const studio = acts.studio()
        void studio.joinSectionWithNext(id, rowOf(studio, id)?.join)
        const at = land === 'end' ? end - start : 0
        acts.landed(last.id, { start: at, end: at })
        return true
      }
      return false
    },
    input: (view, event) => {
      const { state } = view
      const held = spanned(state)
      // The editor puts a letter typed over several parts in the first alone, before the browser says so.
      if (event instanceof KeyboardEvent) {
        if (held && canChange && !event.ctrlKey && !event.metaKey) clear(view, held)
        return false
      }
      if (event.type === 'beforeinput') {
        if (!held || !canChange || view.composing) return false
        clear(view, held)
        if (!(event as InputEvent).inputType.startsWith('delete')) return false
        event.preventDefault()
        return true
      }
      const { clipboardData } = event as ClipboardEvent
      if (!clipboardData) return false
      if (event.type === 'paste') {
        const place = placeOf(state)
        const copied = canChange && place ? rowsIn(clipboardData.getData('text/html')) : []
        if (held && canChange) clear(view, held)
        if (!place || copied.length === 0) return false
        event.preventDefault()
        const studio = acts.studio()
        const first = crypto.randomUUID()
        const after = place.row.parts[0]!.id
        void studio.changeDocument(page.id, (now) => rowsPut(now, format, after, copied, stampFor(studio, first)))
        acts.landed(first, { start: 0, end: 0 })
        return true
      }
      if (!held) return false
      event.preventDefault()
      const rowsHeld = tablesOn(state.doc).flat().filter(({ parts }) => parts.some(({ at }) => held.some((cell) => cell.at === at)))
      const wordsIn = (cell: Cell | undefined) => {
        if (!cell || !held.some(({ at }) => at === cell.at)) return state.doc.type.schema.nodes.section!.create().content
        const [from, to] = selectedIn(state, cell)
        return state.doc.slice(from, to).content
      }
      const drawn = document.createElement('table')
      drawn.setAttribute(COPIED, '')
      const serializer = DOMSerializer.fromSchema(canvasSchema)
      const outside = held.filter(({ node }) => slotOf(node) === undefined)
      const plain: string[] = []
      for (const row of rowsHeld) {
        const line = drawn.appendChild(document.createElement('tr'))
        const { planned, cells } = rows[facts.get(row.parts[0]!.id)?.index ?? -1] ?? { cells: [] }
        if (planned !== undefined) line.dataset.seconds = String(planned)
        const speaker = cells.map((cell) => cell && saidBy(cell)).find(Boolean)
        if (speaker) line.dataset.speaker = speaker
        plain.push(row.cells.map((cell, column) => {
          const words = wordsIn(cell)
          const box = line.appendChild(document.createElement('td'))
          box.dataset.role = roles[column]
          box.append(serializer.serializeFragment(words, { document }))
          return words.textBetween(0, words.size, '\n', '\n')
        }).join('\t'))
      }
      const html = document.createElement('div')
      html.append(drawn)
      // The parts outside the table go as the lines they are.
      for (const cell of outside) {
        const words = wordsIn(cell)
        html.append(serializer.serializeFragment(words, { document }))
        plain.push(words.textBetween(0, words.size, '\n\n', '\n'))
      }
      clipboardData.setData('text/html', html.innerHTML)
      clipboardData.setData('text/plain', plain.join('\n'))
      if (event.type === 'copy' || !canChange) return true
      // Rows selected whole go whole, into Cuts and back with one Undo; of anything less, the words go.
      const whole = outside.length === 0 && rowsHeld.every(({ parts }) => parts.every((cell) => {
        const [start, end] = wordsOf(cell)
        const [from, to] = held.some(({ at }) => at === cell.at) ? selectedIn(state, cell) : [0, 0]
        return start === end || (from === start && to === end)
      }))
      if (whole) acts.studio().removeSection(rowsHeld.map(({ parts }) => parts[0]!.id))
      else clear(view, held)
      return true
    },
    settle: (was, state): Transaction | null => outOfHiddenTitle(state, was, slotOf),
  }
}

/** The rows another page's table was copied with, each cell by its role. */
function rowsIn(html: string): RowPut[] {
  if (!html.includes(COPIED)) return []
  const read = new window.DOMParser().parseFromString(html, 'text/html')
  const parser = DOMParser.fromSchema(canvasSchema)
  return [...read.querySelectorAll<HTMLElement>(`table[${COPIED}] tr`)].map((line) => {
    const { seconds, speaker } = line.dataset
    return {
      ...(seconds && Number.isFinite(Number(seconds)) && { seconds: Number(seconds) }),
      ...(speaker && { speaker }),
      cells: [...line.querySelectorAll<HTMLElement>('td')].map((box) => {
        const page = docToProse({ title: '', sections: [{ id: 'cell', title: '', body: '' }] })
        // Over the empty line under the section's title.
        const at = page.firstChild!.nodeSize + 3
        const { doc } = EditorState.create({ doc: page }).tr.replaceRange(at, at + 2, parser.parseSlice(box))
        const { body, marks, paragraphDirections } = snapshotProse(doc).sections[0]!
        return { role: box.dataset.role ?? '', body, marks, paragraphDirections } satisfies Partial<Section>
      }),
    }
  })
}
