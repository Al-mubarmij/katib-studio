/**
 * A JOKE THAT IS TOLD IN TWO LANGUAGES, ON THE PAGE (ADR 0262 SU-4): the other's name after this one's, and
 * on a phone under it. A press opens the other beside.
 *
 * Precedent: `reference/patterns/a-joke-in-two-languages.md`.
 */
import { Decoration } from 'prosemirror-view'
import { alsoIn } from '@katib/core/inTwoLanguages'
import { autoDir } from '@katib/ui'
import { headingDirection, lineDirectionKey } from '../canvas/headingLine'
import { attrString } from '../canvas/schema'
import { icon, speaksTheInterface, toolButton } from '../canvas/sectionTools'
import type { TypeOnPage, TypeParts } from '../typeParts'
import { jokeName } from './jokeName'
import { HEADING, paneOf } from './other'
import './jokes.css'

/** `ColumnsIcon`'s shape, for the page the engine draws. */
const BESIDE = 'M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM12 4v16'

export const otherPage: NonNullable<TypeParts['page']> = ({ document: page, acts, phone }): TypeOnPage | null => {
  const tied = new Map([...alsoIn(page.sections)].map(([id, others]) => [id, others.map((one) => ({ id: one.id, name: jokeName(one) }))]))
  if (tied.size === 0) return null
  const keyOf = (id: string) => tied.get(id)!.map((one) => `${one.id}:${one.name}`).join()
  const build = (id: string, className: string, side?: 'rtl' | 'ltr') => () => {
    const row = document.createElement('div')
    row.className = className
    if (side) row.dir = side
    for (const other of tied.get(id)!) {
      const button = toolButton('ol-open', `${HEADING}: ${other.name}`, () => acts.showPane(paneOf(other.id)))
      button.title = HEADING
      const name = document.createElement('bdi')
      name.className = 'ol-name'
      name.textContent = other.name
      Object.assign(name, autoDir(other.name))
      button.append(icon(BESIDE), name)
      row.append(button)
    }
    speaksTheInterface(row)
    return row
  }
  return {
    key: [...tied.keys()].map((id) => `${id}=${keyOf(id)}`).join('|'),
    heading: (id) => (tied.has(id) ? { key: keyOf(id), build: build(id, 'ol-row pc-heading-note') } : null),
    draw: (state) => {
      const drawn: Decoration[] = []
      if (!phone) return drawn
      state.doc.forEach((part, offset) => {
        const id = attrString(part, 'id')
        if (!id || !tied.has(id) || part.firstChild?.type.name !== 'heading') return
        const side = headingDirection(part) ?? lineDirectionKey.getState(state) ?? 'ltr'
        drawn.push(Decoration.widget(offset + 1 + part.firstChild.nodeSize, build(id, 'ol-row', side), { key: `other:${side}:${id}:${keyOf(id)}`, side: -1, stopEvent: () => true, ignoreSelection: true }))
      })
      return drawn
    },
  }
}
