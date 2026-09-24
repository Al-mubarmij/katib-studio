/**
 * A shared project's save status and the notice once offline work has synced (S-12,
 * `working-offline-on-a-shared-item.md` rows 1, 2, 16 to 19 and 37 to 41, with its Differences:
 * the studio names no store): the footer here, the notice from `features/sharing/offlineNotice.ts`.
 * The two-studio proofs are in `app/sharedProjectOffline.test.tsx`.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetTooltipWarmth } from '@/shared/Tooltip'
import { offlineChangesSynced } from '@/features/sharing/offlineNotice'
import { SaveStatus, type SaveStatusProps } from './SaveStatus'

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
  resetTooltipWarmth()
})

afterEach(() => {
  act(() => root.unmount())
  host.remove()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  vi.useRealTimers()
})

function show(props: SaveStatusProps) {
  act(() => root.render(<SaveStatus {...props} />))
}

const words = () => [...host.querySelectorAll('.ed-statusbar-item')].map((item) => item.textContent)

describe('the save status of a shared project', () => {
  it('says "Saved" with every change on the server, and "All changes saved" on hover', () => {
    vi.useFakeTimers()
    show({ state: 'saved', waiting: 0, onDevice: true })
    expect(words()).toEqual(['Saved'])
    const saved = host.querySelector('.ed-statusbar-saved')!
    const over = new MouseEvent('pointerover', { bubbles: true, relatedTarget: document.body })
    Object.defineProperty(over, 'pointerType', { value: 'mouse' })
    act(() => {
      saved.dispatchEvent(over)
    })
    act(() => {
      vi.advanceTimersByTime(400)
    })
    expect(document.querySelector('.w-tooltip')?.textContent).toBe('All changes saved')
  })

  it('says "Syncing" and how many changes wait, while they are on their way', () => {
    show({ state: 'saving', waiting: 3, onDevice: false })
    expect(words()).toEqual(['Syncing', '3'])
  })

  it('says "Offline" without the connection, and "Saved to this device" once the copy holds every change', () => {
    show({ state: 'offline', waiting: 2, onDevice: false })
    expect(words()).toEqual(['Offline'])
    show({ state: 'offline', waiting: 2, onDevice: true })
    expect(words()).toEqual(['Offline', 'Saved to this device'])
  })
})

describe('the notice once offline work has synced', () => {
  it('says "Your offline changes were synced" when nobody else changed the project meanwhile', () => {
    const notice = offlineChangesSynced(false, null)
    expect(notice.text).toBe('Your offline changes were synced')
    expect(notice.action).toBeUndefined()
    expect(notice.sticky).toBeFalsy()
  })

  it('says there may be conflicts when someone did, and stays, with Review', () => {
    const review = vi.fn()
    const notice = offlineChangesSynced(true, review)
    expect(notice.text).toBe('Your offline changes were synced, but there may be conflicts')
    expect(notice.sticky).toBe(true)
    expect(notice.action?.label).toBe('Review')
    notice.action!.run()
    expect(review).toHaveBeenCalledOnce()
  })

  it('offers no Review when no version was kept to review', () => {
    expect(offlineChangesSynced(true, null).action).toBeUndefined()
  })
})
