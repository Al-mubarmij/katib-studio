/**
 * Offline changes (S-12b, `working-offline-on-a-shared-item.md` rows 24 to 36): the question on
 * signing out with them, the list of them, and the library's banner. The flow through the shell
 * is in `app/openSharedProject.test.tsx`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OfflineChangesBanner } from '@/pages/library/OfflineChangesBanner'
import { OfflineChangesWindow, SignOutWithChangesWindow } from './OfflineChangesWindow'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let host: HTMLDivElement
let root: Root

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

const dialog = () => document.querySelector<HTMLElement>('[role="dialog"]')!
const buttons = (within: ParentNode) => [...within.querySelectorAll<HTMLButtonElement>('button')]
const press = (within: ParentNode, words: string) => act(() => buttons(within).find((button) => button.textContent === words)!.click())

describe('signing out with offline changes', () => {
  it('asks in Figma\'s words, with the studio\'s "Sign out", and each button does its one thing', () => {
    const onClose = vi.fn()
    const onDiscard = vi.fn()
    const onShowChanges = vi.fn()
    act(() => root.render(<SignOutWithChangesWindow open onClose={onClose} onDiscard={onDiscard} onShowChanges={onShowChanges} />))
    expect(dialog().getAttribute('aria-label')).toBe('Sync your offline changes')
    expect(dialog().querySelector('.acct-form p')?.textContent).toBe(
      'Signing out will discard your offline changes. Select “Show changes” to sync them before you sign out.',
    )
    expect(buttons(dialog().querySelector('.acct-actions')!).map((button) => button.textContent)).toEqual(['Discard & Sign out', 'Cancel', 'Show changes'])
    press(dialog(), 'Cancel')
    expect(onClose).toHaveBeenCalledOnce()
    press(dialog(), 'Show changes')
    expect(onShowChanges).toHaveBeenCalledOnce()
    press(dialog(), 'Discard & Sign out')
    expect(onDiscard).toHaveBeenCalledOnce()
  })
})

describe('the list of projects with offline changes', () => {
  const PROJECTS = [
    { id: 'srv-1', name: 'Episode 12' },
    { id: 'srv-2', name: 'طريق الحرير' },
  ]

  it('names each project with Open to sync, described by its name, and Later closes it', () => {
    const onClose = vi.fn()
    const onOpen = vi.fn()
    act(() => root.render(<OfflineChangesWindow open onClose={onClose} projects={PROJECTS} onOpen={onOpen} />))
    expect(dialog().getAttribute('aria-label')).toBe('Sync your offline changes')
    expect(dialog().querySelector('.share-form > p')?.textContent).toBe(
      'There are unsynced changes from when you were offline. Open these projects to sync these changes.',
    )
    const rows = [...dialog().querySelectorAll('li')]
    expect(rows.map((row) => row.querySelector('.share-grow[dir], .share-grow [dir]')?.textContent)).toEqual(['Episode 12', 'طريق الحرير'])
    for (const row of rows) {
      const open = row.querySelector('button')!
      expect(open.textContent).toBe('Open to sync')
      expect(document.getElementById(open.getAttribute('aria-describedby')!)?.textContent).toBe(row.querySelector('.share-grow')?.textContent)
    }
    act(() => rows[1]!.querySelector('button')!.click())
    expect(onOpen).toHaveBeenCalledWith('srv-2')
    press(dialog(), 'Later')
    expect(onClose).toHaveBeenCalledOnce()
  })
})

describe("the library's banner", () => {
  const banner = () => host.querySelector<HTMLElement>('.offline-banner')

  it('names the one project waiting, with Open to sync and Later', () => {
    const onOpen = vi.fn()
    const onLater = vi.fn()
    act(() => root.render(<OfflineChangesBanner projects={[{ id: 'srv-1', name: 'Episode 12' }]} onOpen={onOpen} onReview={() => {}} onLater={onLater} />))
    expect(banner()?.querySelector('.toast__text')?.textContent).toBe("Changes you made to Episode 12 while offline haven't synced yet.")
    expect(buttons(banner()!).map((button) => button.textContent)).toEqual(['Open to sync', 'Later'])
    press(banner()!, 'Open to sync')
    expect(onOpen).toHaveBeenCalledWith('srv-1')
    press(banner()!, 'Later')
    expect(onLater).toHaveBeenCalledOnce()
  })

  it('names every project waiting, and Tap to review opens their list', () => {
    const onReview = vi.fn()
    const projects = [
      { id: 'srv-1', name: 'Episode 12' },
      { id: 'srv-2', name: 'Notes' },
    ]
    act(() => root.render(<OfflineChangesBanner projects={projects} onOpen={() => {}} onReview={onReview} onLater={() => {}} />))
    expect(banner()?.querySelector('.toast__text')?.textContent).toBe("Changes you made to Episode 12 and Notes while offline haven't synced yet.")
    expect([...banner()!.querySelectorAll('.toast__text bdi')].map((name) => name.textContent)).toEqual(['Episode 12', 'Notes'])
    expect(buttons(banner()!).map((button) => button.textContent)).toEqual(['Tap to review', 'Later'])
    press(banner()!, 'Tap to review')
    expect(onReview).toHaveBeenCalledOnce()
    // Where there is no list to open, the banner offers only Later.
    act(() => root.render(<OfflineChangesBanner projects={projects} onOpen={() => {}} onLater={() => {}} />))
    expect(buttons(banner()!).map((button) => button.textContent)).toEqual(['Later'])
  })

  it('shows nothing when no project is waiting', () => {
    act(() => root.render(<OfflineChangesBanner projects={[]} onOpen={() => {}} onLater={() => {}} />))
    expect(banner()).toBeNull()
  })
})
