import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { computeAccessibleName } from '@/shared/accessibleName'
import { expectAxeClean } from '@/testA11y'
import { ListGroup, ListRow, PlainList } from './rows'

/**
 * Rows and lists on a phone (the phone design's Part 0 and §3.4): a row's height follows its
 * lines (48, 64, 88); the trailing parts in their order; the current row read as current; a
 * dimmed row's reason as its second line; the writer's words in their own direction; the two
 * list styles and a group's heading as typed or in the studio's case.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(node: Parameters<Root['render']>[0]) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root?.render(node))
  return container
}

describe('rows (§3.4)', () => {
  it('takes one, two or three lines as its height class', () => {
    const el = mount(
      <PlainList label="Projects">
        <ListRow title="Trash" />
        <ListRow title="The word for coffee" detail="YouTube video · 3 documents · just now" />
        <ListRow title="Shot 1" detail="Wide" extra="The café at dawn" />
      </PlainList>,
    )
    const rows = [...el.querySelectorAll('.phone-item')]
    expect(rows.map((row) => [...row.classList].find((name) => /^phone-item--\d$/.test(name)))).toEqual([
      'phone-item--1',
      'phone-item--2',
      'phone-item--3',
    ])
  })

  it('reads each fact of a line in its own direction, and the dot between them not at all', () => {
    const el = mount(
      <PlainList label="Deliverables">
        <ListRow title="Translations" detail="العربية · French" onPress={() => {}} />
      </PlainList>,
    )
    expect([...el.querySelectorAll('.phone-item__line2 bdi')].map((fact) => fact.textContent)).toEqual(['العربية', 'French'])
    expect(computeAccessibleName(el.querySelector('button')!)).not.toContain('·')
  })

  it('trails a value, a count, a tick and a chevron, in that order, and opens on a tap', async () => {
    const press = vi.fn()
    const el = mount(
      <ListGroup heading="Documents">
        <ListRow title="Deliverables" count="8" chevron onPress={press} />
        <ListRow title="Language" value="Automatic" chevron onPress={() => {}} />
      </ListGroup>,
    )
    const first = el.querySelector('.phone-item__main')!
    expect([...first.children].map((child) => child.className)).toEqual([
      'phone-item__text',
      'phone-item__count',
      'phone-item__chevron',
    ])
    act(() => (first as HTMLButtonElement).click())
    expect(press).toHaveBeenCalledOnce()
    expect(el.querySelector('.phone-group__heading')?.textContent).toBe('Documents')
    await expectAxeClean(el)
  })

  it('reads the current row as current, and gives a dimmed row\'s reason as its second line', async () => {
    const press = vi.fn()
    const el = mount(
      <PlainList>
        <ListRow title="Script" current onPress={() => {}} />
        <ListRow title="Hand off" disabled reason="This kind of project has no hand-off yet." onPress={press} />
      </PlainList>,
    )
    const [current, dimmed] = [...el.querySelectorAll<HTMLButtonElement>('.phone-item__main')]
    expect(current?.getAttribute('aria-current')).toBe('true')
    expect(current?.closest('.phone-item')?.classList.contains('is-current')).toBe(true)
    expect(dimmed?.getAttribute('aria-disabled')).toBe('true')
    expect(dimmed?.querySelector('.phone-item__line2')?.textContent).toBe('This kind of project has no hand-off yet.')
    act(() => dimmed?.click())
    expect(press).not.toHaveBeenCalled()
    await expectAxeClean(el)
  })

  it('lets the writer\'s words take their own direction, and a typed heading stay as typed', () => {
    const el = mount(
      <ListGroup heading="النص" typedHeading>
        <ListRow title="قهوة. kahve. koffie. coffee." />
      </ListGroup>,
    )
    // Three words of four are Latin (ADR 0243 point 6).
    expect(el.querySelector('.phone-item__line1')?.getAttribute('dir')).toBe('ltr')
    const heading = el.querySelector('.phone-group__heading')
    expect(heading?.getAttribute('dir')).toBe('auto')
    expect(heading?.classList.contains('phone-group__heading--typed')).toBe(true)
  })

  it('draws the dot between a line\'s facts and leaves it out of the row\'s name (ADR 0247 P2G)', () => {
    const el = mount(
      <PlainList label="Projects">
        <ListRow title="The word for coffee" detail="YouTube video · 3 documents · just now" onPress={() => {}} />
      </PlainList>,
    )
    const row = el.querySelector('button')!
    expect(row.textContent).toBe('The word for coffeeYouTube video · 3 documents · just now')
    expect(computeAccessibleName(row).replace(/\s+/g, ' ')).toBe('The word for coffeeYouTube video 3 documents just now')
  })

  it('draws a plain list edge to edge and a grouped one in a card', () => {
    const el = mount(
      <>
        <PlainList>
          <ListRow title="One" />
        </PlainList>
        <ListGroup>
          <ListRow title="Two" />
        </ListGroup>
      </>,
    )
    expect(el.querySelector('.phone-items--plain')).not.toBeNull()
    expect(el.querySelector('.phone-group .phone-items--grouped')).not.toBeNull()
  })
})
