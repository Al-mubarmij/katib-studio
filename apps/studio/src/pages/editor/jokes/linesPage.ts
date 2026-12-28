/**
 * THE LINES THAT HAVE OTHER TAKES, ON THE PAGE (ADR 0262 SU-1): the words of the one that is told are
 * marked, and under their paragraph stand which of how many it is and an arrow to either side.
 *
 * Precedent: `reference/patterns/a-take-on-a-line.md` (Final Draft's Alternate Dialogue).
 */
import { Decoration } from 'prosemirror-view'
import { TextSelection, type EditorState } from 'prosemirror-state'
import type { LineWithTakes } from '@katib/core/lineTakes'
import { firstStrongDirection } from '@katib/core'
import { bodyPointPosition, matchRanges } from '../canvas/find'
import { icon, speaksTheInterface, toolButton } from '../canvas/sectionTools'
import type { TypeOnPage, TypeParts } from '../typeParts'
import { caretTo, HEADING, linesOfPart, step } from './lines'
import './jokes.css'

const BACK = 'M15 18l-6-6 6-6'
const ON = 'M9 18l6-6-6-6'

export const placeOf = ({ takes }: LineWithTakes) => `Take ${takes.findIndex(({ told }) => told) + 1} of ${takes.length}`

export const linesPage: NonNullable<TypeParts['page']> = ({ document: page, acts, canChange }): TypeOnPage | null => {
  const lines = page.sections.flatMap(linesOfPart).filter(({ onPage }) => onPage)
  if (lines.length === 0) return null

  const steps = (line: LineWithTakes) => {
    const group = document.createElement('span')
    group.className = 'lt-steps'
    group.setAttribute('role', 'group')
    group.setAttribute('aria-label', HEADING)
    const arrow = (by: 1 | -1, name: string, path: string) => {
      const button = toolButton('lt-step', name, () => step(acts, line, by))
      button.title = name
      button.append(icon(path))
      if (!canChange) button.disabled = true
      return button
    }
    const at = document.createElement('span')
    at.textContent = placeOf(line)
    group.append(arrow(-1, 'Previous take', BACK), at, arrow(1, 'Next take', ON))
    return group
  }

  return {
    key: `${canChange} ${lines.map((line) => `${line.sectionId}:${line.id}:${line.start}-${line.end}:${line.takes.map(({ id, told }) => (told ? `*${id}` : id)).join()}`).join('|')}`,
    draw: ({ doc }: EditorState) => {
      const drawn: Decoration[] = []
      /** Under each paragraph a line ends in, the lines that do. */
      const under = new Map<number, LineWithTakes[]>()
      const sides = new Map<number, string>()
      for (const line of lines) {
        const ranges = matchRanges(doc, { sectionId: line.sectionId, field: 'body', start: line.start, end: line.end })
        const end = ranges.at(-1)?.to ?? bodyPointPosition(doc, line.sectionId, line.start)
        if (end === null) continue
        for (const { from, to } of ranges) drawn.push(Decoration.inline(from, to, { class: 'lt-line' }))
        if (ranges.length === 0) {
          drawn.push(Decoration.widget(end, () => Object.assign(document.createElement('span'), { className: 'lt-line lt-empty' }), { key: `empty:${line.id}`, side: 1, ignoreSelection: true }))
        }
        const at = doc.resolve(end).after()
        const { attrs, textContent } = doc.resolve(end).parent
        sides.set(at, (attrs.dir as string) || firstStrongDirection(textContent) || '')
        under.set(at, [...(under.get(at) ?? []), line])
      }
      for (const [at, ending] of under) {
        drawn.push(
          Decoration.widget(
            at,
            () => {
              const row = document.createElement('div')
              row.className = 'lt-row'
              row.append(...ending.map(steps))
              if (sides.get(at)) row.dir = sides.get(at)!
              speaksTheInterface(row)
              return row
            },
            { key: `takes:${canChange}:${sides.get(at)}:${ending.map((line) => `${line.id}:${line.takes.map(({ id, told }) => (told ? `*${id}` : id)).join()}`).join('|')}`, side: -1, stopEvent: () => true, ignoreSelection: true },
          ),
        )
      }
      return drawn
    },
    // The page parks the caret at the start of a part whose words were changed for it. Here it stays at the line.
    settle: (_was, state, steps) => {
      const to = caretTo.at
      if (!to || !steps.some(({ docChanged }) => docChanged)) return null
      caretTo.at = null
      const at = bodyPointPosition(state.doc, to.sectionId, to.position)
      return at === null ? null : state.tr.setSelection(TextSelection.create(state.doc, at)).setMeta('addToHistory', false)
    },
  }
}
