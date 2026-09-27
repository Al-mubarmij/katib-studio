import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { expectAxeClean } from '@/testA11y'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { PhoneSharedRow } from './PhoneProjectRow'
import type { SharedProjectCardProps } from './SharedProjectCard'
import { cardFacts } from './projectsView'

/**
 * A shared project in the Library on a phone (ADR 0247 point 4; the main session's ruling,
 * 2026-09-26): the phone's own full-width row, not the desk's card, with the desk card's
 * facts in its order, its menu in its words, and its confirmations in the row's corner.
 */
declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let host: HTMLElement | null = null

beforeEach(() => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query === COMPACT_QUERY,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  )
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const SHARED_AT = Date.parse('2026-09-20T10:00:00.000Z')

function render(overrides: Partial<SharedProjectCardProps> = {}) {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  const props: SharedProjectCardProps = {
    listing: { id: 's1', name: 'Launch', ownerId: 'o1', ownerName: 'Salma', updatedAt: SHARED_AT, sharedAt: SHARED_AT, trashedAt: null },
    mine: false,
    facts: cardFacts({ typeLabel: 'YouTube video', owner: 'Salma', documentCount: 3, at: '2026-09-21T10:00:00.000Z' }),
    renameBlockedReason: null,
    onOpen: vi.fn(),
    onCopyLink: vi.fn(),
    onShare: vi.fn(),
    onDuplicate: vi.fn(),
    onRename: vi.fn(),
    onMoveToTrash: vi.fn(),
    onLeave: vi.fn(),
    ...overrides,
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() =>
    root?.render(
      <ul>
        <PhoneSharedRow {...props} />
      </ul>,
    ),
  )
  return props
}

const menuLabels = () =>
  [...document.querySelectorAll<HTMLElement>('[role="menu"] [role="menuitem"]')].map(
    (row) => row.querySelector('.ed-menu-label')?.textContent,
  )

describe('a shared project on a phone', () => {
  it('is the phone\'s own row: its name, then every card\'s facts, the owner among them (ACCT-3)', async () => {
    render()
    const row = document.querySelector('li.phone-project')
    expect(row).not.toBeNull()
    expect(row?.classList.contains('phone-item--2')).toBe(true)
    expect(document.querySelector('.project-card')).toBeNull()
    expect(row?.querySelector('.phone-item__main')?.getAttribute('aria-label')).toBe('Open Launch')
    // A people glyph stands before its ⋯ (§4.1).
    expect(row?.querySelector('.phone-item__trailing .phone-project__shared svg')).not.toBeNull()
    const meta = row?.querySelector('.phone-project__facts')?.textContent ?? ''
    expect(meta.startsWith('YouTube video · Salma · 3 documents · ')).toBe(true)
    await expectAxeClean(host!)
  })

  it('opens the desk card\'s menu from its ⋮, and Leave asks first in the row\'s corner', () => {
    const props = render()
    act(() => document.querySelector<HTMLButtonElement>('[aria-label="More actions for Launch"]')?.click())
    expect(menuLabels()).toEqual(['Open', 'Copy link', 'Share', 'Duplicate', 'Rename', 'Leave'])
    const leave = [...document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (row) => row.textContent === 'Leave',
    )
    act(() => leave?.click())
    expect(props.onLeave).not.toHaveBeenCalled()
    const confirm = document.querySelector<HTMLButtonElement>('.phone-project__confirm button')
    expect(confirm?.textContent).toBe('Remove my access')
    act(() => confirm?.click())
    expect(props.onLeave).toHaveBeenCalledOnce()
  })

  it('for its owner, Move to trash asks "Move project to trash" first', () => {
    const props = render({ mine: true })
    act(() => document.querySelector<HTMLButtonElement>('[aria-label="More actions for Launch"]')?.click())
    expect(menuLabels().at(-1)).toBe('Move to trash')
    const trash = [...document.querySelectorAll<HTMLButtonElement>('[role="menuitem"]')].find(
      (row) => row.textContent === 'Move to trash',
    )
    act(() => trash?.click())
    const confirm = document.querySelector<HTMLButtonElement>('.phone-project__confirm button')
    expect(confirm?.textContent).toBe('Move project to trash')
    act(() => confirm?.click())
    expect(props.onMoveToTrash).toHaveBeenCalledOnce()
  })
})
