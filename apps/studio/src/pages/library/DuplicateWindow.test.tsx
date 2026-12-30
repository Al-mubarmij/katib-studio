import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Project } from '@katib/core'
import type { CopyChoice, ToChoose } from '@katib/core/copyChoice'
import DuplicateWindow from './DuplicateWindow'

/** What comes along into a second round (ADR 0259 point 13): ticked but for what is over, and chosen or left. */
const there: ToChoose = {
  pages: [
    { id: 'ad', title: 'إعلان البحث', folder: { id: 'f', name: 'الإعلانات' } },
    { id: 'bag', title: 'The bag', folder: { id: 'f', name: 'الإعلانات' } },
    { id: 'home', title: 'Opening page', folder: null },
  ],
  facts: [
    { id: 'price', name: 'The price', words: '109 riyals', ended: null },
    { id: 'offer', name: 'The opening price', words: '69 ريالًا حتى 31 أكتوبر', ended: '2026-10-31' },
  ],
  questions: 1,
  comments: 0,
  days: 0,
  versions: 0,
  first: { title: 'روا (Copy)', pages: new Set(['ad', 'bag', 'home']), facts: new Set(['price']), questions: true, comments: true, days: true, versions: true },
}
let root: Root
const answered = vi.fn<(chosen: CopyChoice | null) => void>()
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  answered.mockReset()
  const host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
  act(() => root.render(<DuplicateWindow there={there} project={{ id: 'p', title: 'روا', metadata: {} } as unknown as Project} onAnswer={answered} />))
})
afterEach(() => {
  act(() => root.unmount())
  document.body.replaceChildren()
})
const tick = (name: string) => [...document.querySelectorAll('label')].find((label) => label.textContent.startsWith(name))!.querySelector('input')!
const press = (name: string) => act(() => [...document.querySelectorAll('button')].find((button) => button.textContent === name)!.click())

it('ticks what is not over, and brings what is left ticked', () => {
  expect([tick('The price').checked, tick('The opening price').checked]).toEqual([true, false])
  // A line is there only for what the project has.
  expect(document.body.textContent).not.toContain('Comments')
  act(() => tick('إعلان البحث').click())
  expect([tick('All pages').indeterminate, tick('الإعلانات').indeterminate]).toEqual([true, true])
  act(() => tick('Open questions').click())
  press('Duplicate')
  const chosen = answered.mock.calls[0]![0]!
  expect([[...chosen.pages], [...chosen.facts], chosen.questions]).toEqual([['bag', 'home'], ['price'], false])
})

it('makes nothing with no page ticked, or when it is cancelled', () => {
  act(() => tick('All pages').click())
  press('Duplicate')
  expect(answered).not.toHaveBeenCalled()
  press('Cancel')
  expect(answered).toHaveBeenCalledWith(null)
})
