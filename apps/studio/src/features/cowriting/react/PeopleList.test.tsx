/**
 * `PeopleList` (ADR 0235, T1-4) — one implementation of "a colour swatch AND the name,
 * never colour alone", shared by the writer's window and the guest's strip.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PeopleList } from './PeopleList'
import { person } from './fakeCoWritingSession'

let container: HTMLDivElement
let root: Root | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  container = document.createElement('div')
  document.body.append(container)
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  container.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function mount(people: ReturnType<typeof person>[]) {
  root = createRoot(container)
  act(() => root!.render(<PeopleList people={people} />))
}

describe('PeopleList (ADR 0235, T1-4)', () => {
  it('lists every person, a swatch beside each name, "(you)" only for isYou', () => {
    mount([
      person({ peer: 'me', name: 'Amina', isYou: true, colorIndex: 2 }),
      person({ peer: 'them', name: 'Yusuf', colorIndex: 4 }),
    ])

    const rows = [...container.querySelectorAll('.cowriting-person')]
    expect(rows).toHaveLength(2)

    expect(rows[0]!.querySelector('.cowriting-swatch')?.getAttribute('data-color-index')).toBe('2')
    expect(rows[0]!.querySelector('.cowriting-swatch')?.getAttribute('aria-hidden')).toBe('true')
    expect(rows[0]!.textContent).toBe('Amina (you)')

    expect(rows[1]!.querySelector('.cowriting-swatch')?.getAttribute('data-color-index')).toBe('4')
    expect(rows[1]!.textContent).toBe('Yusuf')

    expect(container.querySelector('ul')?.getAttribute('aria-label')).toBe('The people here')
  })

  it('never renders colour alone — a swatch never appears without the name beside it', () => {
    mount([person({ peer: 'p1', name: 'Sara', colorIndex: 1 })])
    const row = container.querySelector('.cowriting-person')!
    expect(row.querySelector('.cowriting-swatch')).not.toBeNull()
    expect(row.textContent?.trim().length).toBeGreaterThan(0)
  })

  it('is empty, honestly, when nobody else is here', () => {
    mount([])
    expect(container.querySelectorAll('.cowriting-person')).toHaveLength(0)
    expect(container.querySelector('ul')).not.toBeNull()
  })
})
