/**
 * ON THE PAGE, where an approved section's words have changed: a bar at its side, and under it what
 * was approved, by whom and when. Compare opens the wording they approved, with the words that differ
 * marked there and in the section, and Put back returns it in one step. A section that came after the
 * page was approved says so. A section whose yes stands shows nothing.
 *
 * In a table (ADR 0258) the notes stand under the row, each with the cell it is of, "Shot 3, On screen",
 * and a row that is new says so once.
 *
 * Precedent: `reference/patterns/an-approval.md` (Docs' "this version differs from the approved one",
 * Figma's Changed and Compare changes, Version history's marks for what differs).
 */
import { Decoration } from 'prosemirror-view'
import { partTitle, rowSlotOf, unitsOf, updateSection } from '@katib/core'
import { answersBySection, bothReadings, type Standing, type Stretch } from '@katib/core/answers'
import { autoDir } from '@katib/ui'
import { matchRanges } from '../canvas/find'
import { headingDirection, lineDirectionKey } from '../canvas/headingLine'
import { attrString } from '../canvas/schema'
import { speaksTheInterface } from '../canvas/sectionTools'
import type { TypeOnPage, TypeParts } from '../typeParts'
import { answeredWhen } from './answering'
import './answers.css'

/** `TypeActs.over` while both wordings of a section are up. */
export const compareId = (sectionId: string) => `compare:${sectionId}`

type Read = Parameters<NonNullable<TypeParts['page']>>[0]

interface Mark {
  id: string
  title: string
  body: string
  is: 'changed' | 'added'
  who?: Standing
  /** The cell of a table it is of. */
  of?: string
  /** The part it stands under: a table's row's last. */
  under: string
  inTable: boolean
}

export const answersOnPage = ({ document: doc, format, acts, canChange, change }: Pick<Read, 'document' | 'format' | 'acts' | 'canChange' | 'change'>): TypeOnPage | null => {
  if (!doc.comments?.some(({ verdict }) => verdict?.said === 'approved')) return null
  const answered = new Map(answersBySection(doc, format).map((one) => [one.section.id, one]))
  const marks = unitsOf(doc.sections, format).flatMap((unit): Mark[] => {
    const inTable = !!rowSlotOf(format, unit[0]!)?.rows.across
    const under = unit.at(-1)!.id
    const found = unit.flatMap((part): Mark[] => {
      const { id, title, body } = part
      const { answers = [], addedSince } = answered.get(id) ?? {}
      const who = answers.find(({ is }) => is === 'lapsed')
      if (!who && !addedSince) return []
      return [{ id, title, body, is: who ? 'changed' : 'added', ...(who && { who }), ...(inTable && { of: partTitle(part, doc.sections, format) }), under: inTable ? under : id, inTable }]
    })
    const isNew = found.every(({ is }) => is === 'added') && unit.every(({ id }) => answered.get(id)?.addedSince !== false)
    return inTable && isNew ? found.slice(0, 1).map(({ of: _of, ...mark }) => mark) : found
  })
  if (marks.length === 0) return null
  const byId = new Map(marks.map((mark) => [mark.id, mark]))
  const keyOf = (mark: Mark) => {
    const open = acts.over === compareId(mark.id)
    return `${mark.id}:${mark.under}:${mark.of ?? ''}:${mark.who?.comment.id ?? ''}${open ? `:${mark.title}\n${mark.body}` : ''}${canChange ? '' : ':read'}`
  }
  return {
    key: marks.map(keyOf).join('|'),
    draw: (state) => {
      const drawn: Decoration[] = []
      const ends = new Map<string, number>()
      state.doc.forEach((part, offset) => ends.set(attrString(part, 'id'), offset + part.nodeSize))
      state.doc.forEach((part, offset) => {
        const mark = byId.get(attrString(part, 'id'))
        if (!mark) return
        const end = offset + part.nodeSize
        const side = headingDirection(part) ?? lineDirectionKey.getState(state) ?? 'ltr'
        const open = acts.over === compareId(mark.id)
        if (mark.is === 'changed') drawn.push(Decoration.node(offset, end, { class: side === 'rtl' && !mark.inTable ? 'an-changed an-changed--rtl' : 'an-changed' }))
        if (open && mark.who) {
          let at = 0
          for (const { text, changed } of bothReadings(mark.who.was.body, mark.body).after) {
            if (changed) for (const { from, to } of matchRanges(state.doc, { sectionId: mark.id, field: 'body', start: at, end: at + text.length })) drawn.push(Decoration.inline(from, to, { class: 'an-now' }))
            at += text.length
          }
        }
        // Under a row of a table: after its last cell, and before what is drawn for the next row.
        drawn.push(Decoration.widget(ends.get(mark.under) ?? end, () => build(mark, side, open, acts, canChange ? change : null), { key: `answers:${keyOf(mark)}:${side}`, side: mark.inTable ? -4 : -1, stopEvent: () => true, ignoreSelection: true }))
      })
      return drawn
    },
  }
}

const make = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text = ''): HTMLElementTagNameMap[K] => {
  const element = document.createElement(tag)
  element.className = className
  element.textContent = text
  return element
}

const written = (tag: 'p' | 'pre', className: string, stretches: readonly Stretch[]): HTMLElement => {
  const line = make(tag, className)
  Object.assign(line, autoDir(stretches.map(({ text }) => text).join('')))
  for (const { text, changed } of stretches) line.append(changed ? make('del', 'an-was', text) : text)
  return line
}

function build(mark: Mark, side: 'ltr' | 'rtl', open: boolean, acts: Read['acts'], change: Read['change'] | null): HTMLElement {
  const card = make('div', open ? 'an-note an-note--open' : 'an-note')
  // On the side the words over it begin on: what it says there, and Compare at the end of its line.
  card.dir = side
  const line = make('p', 'w-meta an-note__line')
  speaksTheInterface(line)
  if (mark.of) line.append(Object.assign(make('bdi', 'an-note__of', mark.of), autoDir(mark.of)))
  line.append(make('strong', 'an-note__state', mark.is === 'added' ? 'Added since approved' : 'Changed since approved'))
  card.append(line)
  const { who } = mark
  if (!who) return card
  const by = make('bdi', '')
  by.dir = 'ltr'
  const name = who.comment.author?.name ?? ''
  by.append(Object.assign(make('bdi', '', name), autoDir(name)), `, ${answeredWhen(who.comment)}`)
  line.append(by)
  const button = (label: string, run: () => void) => {
    const made = make('button', 'ed-control', label)
    made.type = 'button'
    // The press is the button's: the caret stays where it was.
    made.addEventListener('mousedown', (event) => event.preventDefault())
    made.addEventListener('click', run)
    return made
  }
  const buttons = make('span', 'an-note__acts')
  speaksTheInterface(buttons)
  const compare = button('Compare', () => acts.showOver(open ? null : compareId(mark.id)))
  compare.setAttribute('aria-expanded', String(open))
  buttons.append(compare)
  if (open) {
    const { title, body } = who.was
    if (title.trim() !== mark.title.trim()) card.append(written('p', 'an-note__title', bothReadings(title, mark.title).before))
    card.append(written('pre', 'an-note__words', bothReadings(body, mark.body).before))
    if (change)
      buttons.append(
        button('Put back', () => {
          change((current) => updateSection(current, mark.id, { title, body }))
          acts.showOver(null)
        }),
      )
  }
  line.append(buttons)
  return card
}
