/**
 * THE LIST ON THE FLOOR (ADR 0262 SU-2): the names of the set, one under another, as large as leaves all of
 * them on one sheet. The size is found by trying: the sheet is laid out off the screen at the room a page of
 * A4 and one of Letter both have inside their margins.
 *
 * Precedent: `reference/patterns/a-set-on-stage.md` (a printed set list).
 */
import { dirOfText, escapeHtml } from '@katib/core'
import { printSheet } from '@/shared/printScript'
import type { SetRow } from './useSet'
import './set.css'

/** 216 by 279 is Letter, 210 by 297 is A4; 20 of margin on each side (`printSheet.css`), and a little over. */
const ROOM = { width: 168, height: 234 }
const LARGEST = 80
const SMALLEST = 12

export const listHtml = (names: readonly string[], size: number) =>
  `<ol class="st-printed" style="font-size:${size}pt">${names.map((name) => `<li dir="${dirOfText(name)}">${escapeHtml(name)}</li>`).join('')}</ol>`

export function printList(title: string, rows: readonly SetRow[]) {
  const names = rows.filter(({ gone }) => !gone).map((row) => row.title)
  if (names.length === 0) return
  const trial = document.createElement('div')
  trial.className = 'st-trial'
  // As wide as the sheet, and wider where one word is.
  trial.style.inlineSize = `${ROOM.width}mm`
  trial.style.minInlineSize = 'min-content'
  document.body.append(trial)
  let size = LARGEST
  try {
    const tall = document.createElement('div')
    tall.style.blockSize = `${ROOM.height}mm`
    trial.append(tall)
    const room = tall.getBoundingClientRect()
    for (; size > SMALLEST; size -= 2) {
      trial.innerHTML = listHtml(names, size)
      const { width, height } = trial.getBoundingClientRect()
      if (height <= room.height && width <= room.width + 1) break
    }
  } finally {
    trial.remove()
  }
  printSheet(listHtml(names, size), title, window)
}
