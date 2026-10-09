/**
 * A preference set in another tab of this browser is this tab's too, at once, as a setting
 * chosen in one window of a desktop app is every window's (`storeChanges.ts`). Two tabs are two
 * doors over the same `localStorage`, each with its own feed.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { PreferencesProvider, usePreferences } from './PreferencesProvider'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

let root: Root | null = null
let container: HTMLElement | null = null
let textSize = ''

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})

afterEach(() => {
  if (root) act(() => root?.unmount())
  root = null
  container?.remove()
  container = null
  localStorage.clear()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

async function until(done: () => boolean, what: string) {
  const deadline = Date.now() + 10_000
  while (!done() && Date.now() < deadline) {
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 10))
    })
  }
  if (!done()) throw new Error(`never happened: ${what}`)
}

describe('the preferences, set in another tab (storeChanges.ts)', () => {
  it('are this tab’s at once', async () => {
    const here = createBrowserStorage()
    const there = createBrowserStorage()
    function Probe() {
      textSize = usePreferences().preferences.textSize
      return null
    }
    container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
    act(() => {
      root?.render(
        <PreferencesProvider storage={here}>
          <Probe />
        </PreferencesProvider>,
      )
    })
    expect(textSize).toBe('standard')
    there.preferences.write({ ...there.preferences.read(), textSize: 'large' })
    await until(() => textSize === 'large', 'the larger text here')
  }, 30_000)
})
