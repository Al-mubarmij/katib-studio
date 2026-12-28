/** A client's spreadsheet read as a table (ADR 0259 point 4): what its page and a phone's list hand on is
 *  always the material's own text, whatever the reader's order and filter. */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { MaterialItem } from '@katib/core'
import { tableText } from '@katib/core/sourceTable'
import { browserClick, pressKey } from '@/testBrowserEvents'
import { expectAxeClean } from '@/testA11y'
import type { MaterialPageProps, PageSelection } from './MaterialReader'
import PhoneTable from './PhoneTable'
import TablePage from './TablePage'

const ROWS = [['التاريخ', 'النجوم', 'المراجعة'], ['٣ أغسطس', '٥', 'ريحتها طيبة'], ['٤ أغسطس', '١', 'وصلت متأخرة\nوباردة'], ['٥ أغسطس', '', 'وصلت متأخرة'], ['٦ أغسطس', '٢', 'مرة ثانية']]
const TYPED = 'من لينا\n\n'
const BODY = TYPED + tableText([{ name: '', rows: ROWS }])
let files = 0
const table = (body = BODY, from = TYPED.length): MaterialItem => ({ id: 'm', title: 'مراجعات', sources: [], body, file: { key: `k${(files += 1)}`, name: 'reviews.csv', type: 'text/csv', size: 9, table: from } })

let host: HTMLDivElement
let root: Root
let words: PageSelection | null
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} })
  Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: vi.fn() })
  Object.defineProperty(Range.prototype, 'getClientRects', { configurable: true, value: () => [] })
  words = null
  host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  document.body.replaceChildren()
  delete (HTMLElement.prototype as { scrollIntoView?: unknown }).scrollIntoView
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})
const props = (material: MaterialItem): MaterialPageProps =>
  ({ material, idPrefix: 'p', editing: false, focusToken: 0, reveal: null, onEdit: vi.fn(), onSelectionChange: (next: PageSelection | null) => (words = next), onDismissWords: vi.fn(), onSelecting: vi.fn(), onEndEditing: vi.fn(), onStartEditing: vi.fn() })
const said = () => words && BODY.slice(words.start, words.end)
const rows = () => [...host.querySelectorAll('tbody tr')].map((row) => [...row.querySelectorAll('td')].map((cell) => cell.textContent))
const button = (name: string, scope: ParentNode = document) => [...scope.querySelectorAll('button')].find((one) => one.textContent.startsWith(name) || one.getAttribute('aria-label') === name)!
const settle = () => act(async () => void (await new Promise((done) => setTimeout(done, 5))))

describe('at the desk', () => {
  it('is a table to a screen reader, in its own direction, and its words are the material’s', async () => {
    act(() => root.render(<TablePage {...props(table())} />))
    const grid = host.querySelector('[role="grid"]')!
    expect([grid.getAttribute('aria-rowcount'), grid.getAttribute('aria-colcount'), grid.getAttribute('dir')]).toEqual(['5', '3', 'rtl'])
    expect([...grid.querySelectorAll('th')].map((heading) => heading.textContent)).toEqual(ROWS[0])
    expect(rows()[1]).toEqual(['٤ أغسطس', '١', 'وصلت متأخرة وباردة'])
    expect(host.querySelector('.mr-table__before')!.textContent).toBe('من لينا')
    await expectAxeClean(host)
  })

  it('sorts by a heading: up, down, and as the file has it', () => {
    act(() => root.render(<TablePage {...props(table())} />))
    const stars = host.querySelectorAll('th')[1]!
    const press = () => act(() => browserClick(stars.querySelector('button')))
    const first = () => rows().map(([, star]) => star)
    press()
    expect([stars.getAttribute('aria-sort'), first()]).toEqual(['ascending', ['١', '٢', '٥', '']])
    press()
    expect([stars.getAttribute('aria-sort'), first()]).toEqual(['descending', ['٥', '٢', '١', '']])
    press()
    expect([stars.getAttribute('aria-sort'), first()]).toEqual([null, ['٥', '١', '', '٢']])
  })

  it('keeps the rows of the values that are ticked, says how many, and Clear has them all back', async () => {
    act(() => root.render(<TablePage {...props(table())} />))
    act(() => browserClick(button('النجوم', host.querySelector('.mr-table__bar')!)))
    await settle()
    const dialog = document.querySelector('[role="dialog"]')!
    expect([...dialog.querySelectorAll('.mr-values__text')].map((value) => value.textContent)).toEqual(['١', '٢', '٥', '(Blanks)'])
    for (const at of [0, 1]) act(() => dialog.querySelectorAll('input')[at]!.click())
    expect(host.querySelector('.mr-table__count')!.textContent).toBe('2 of 4 rows')
    expect(button('النجوم', host).textContent).toBe('النجوم: ١, ٢')
    act(() => browserClick(button('Clear', dialog)))
    expect(host.querySelector('.mr-table__count')!.textContent).toBe('4 rows')
    // The keyboard stays in it, so Escape closes it.
    expect(dialog.contains(document.activeElement)).toBe(true)
    pressKey(document.activeElement, 'Escape')
    expect(document.querySelector('[role="dialog"]')).toBeNull()
  })

  it('is walked with the arrows, the way its columns run, and Enter takes a cell’s words', async () => {
    act(() => root.render(<TablePage {...props(table())} />))
    act(() => host.querySelector<HTMLElement>('th button')!.focus())
    const press = (key: string) => act(() => void pressKey(document.activeElement, key))
    press('ArrowDown')
    press('ArrowDown')
    press('ArrowLeft')
    press('ArrowLeft')
    expect(document.activeElement!.textContent).toBe('وصلت متأخرة وباردة')
    press('Enter')
    await settle()
    expect(said()).toBe('وصلت متأخرة وباردة')
    expect(host.querySelectorAll('[role="grid"] [tabindex="0"]')).toHaveLength(1)
  })

  it('shows words that are looked for in their row, though a filter had it hidden', async () => {
    const material = table()
    act(() => root.render(<TablePage {...props(material)} />))
    act(() => browserClick(button('النجوم', host.querySelector('.mr-table__bar')!)))
    await settle()
    act(() => document.querySelectorAll<HTMLElement>('[role="dialog"] input')[2]!.click())
    expect(rows()).toHaveLength(1)
    const start = BODY.indexOf('مرة ثانية')
    act(() => root.render(<TablePage {...props(material)} reveal={{ start, end: start + 3 } as MaterialPageProps['reveal']} />))
    await settle()
    expect(rows()).toHaveLength(4)
    expect(host.querySelector('.mr-page__found')!.textContent).toBe('مرة')
    expect([words, said()]).toEqual([{ start, end: start + 3 }, 'مرة'])
  })

  it('has a letter for a column that has no heading', () => {
    const body = tableText([{ name: '', rows: [['Name', '', 'Stars'], ['Dana', 'x', '5'], ['Rana', 'y', '4']] }])
    act(() => root.render(<TablePage {...props(table(body, 0))} />))
    expect([...host.querySelectorAll('.mr-table__column')].map((one) => one.textContent)).toEqual(['Name', 'Column B', 'Stars'])
  })
})

describe('on a phone', () => {
  it('is a list named by the column with the most to read, and a row opens whole', async () => {
    const material = table()
    const onRow = vi.fn()
    act(() => root.render(<PhoneTable {...props(material)} phone onRow={onRow} />))
    expect([...host.querySelectorAll('.phone-item__line1')].map((one) => one.textContent)).toEqual(['ريحتها طيبة', 'وصلت متأخرة وباردة', 'وصلت متأخرة', 'مرة ثانية'])
    act(() => browserClick(host.querySelectorAll('.phone-item__main')[1]))
    expect(onRow).toHaveBeenLastCalledWith(2)
    act(() => root.render(<PhoneTable {...props(material)} phone row={2} onRow={onRow} />))
    expect([...host.querySelectorAll('dt')].map((one) => one.textContent)).toEqual(ROWS[0])
    expect(host.querySelector('.phone-table__count')!.textContent).toBe('2 of 4')
    act(() => browserClick(button('Next row')))
    expect(onRow).toHaveBeenLastCalledWith(3)
    const value = host.querySelectorAll('dd')[2]!.firstChild!
    act(() => document.getSelection()!.setBaseAndExtent(value, 0, value, 5))
    await settle()
    expect(said()).toBe('وصلت ')
    await expectAxeClean(host)
  })
})
