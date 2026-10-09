/**
 * EVERY REACT ROOT A TEST OPENS IS CLOSED WHEN THAT TEST ENDS, AND THE LAST OF ITS
 * WORK IS LET RUN BEFORE THE FILE'S BROWSER GOES AWAY.
 *
 * This suite mounts with `createRoot` by hand (there is no Testing Library, so nothing
 * unmounts for it), and each file carried its own `afterEach` to close what it opened.
 * A file that forgot, or that kept the mount in a local `const` its `afterEach` could
 * not see (`StudioProvider.test.tsx` did, in nine tests), left a live tree behind. That
 * tree's pending work (a storage read, a save, a subscription) then landed in the next
 * test, or after the file's jsdom was torn down. React reads `window.event` to pick an
 * update's priority, so a late `setState` on a torn-down environment throws
 * "ReferenceError: window is not defined" from react-dom's scheduler, and the run exits
 * 1 with every test green. It only shows when the machine is slow enough for that work
 * to land late, which is why it came and went.
 *
 * The cure is the one every test library uses: close what was opened, in one place,
 * instead of trusting each file. `createRoot` is wrapped here so the roots are known;
 * `afterEach` unmounts any still open inside `act`, and `afterAll` waits one task for
 * the promises the unmount left behind. A file's own `afterEach` runs first (hooks run
 * in reverse order of registration and this file registers first), so a file that
 * cleans up after itself behaves exactly as before, and `Root.unmount` is safe to call
 * twice.
 */
import { act } from 'react'
import type * as ReactDomClient from 'react-dom/client'
import type { Root } from 'react-dom/client'
import { afterAll, afterEach, vi } from 'vitest'

const opened = vi.hoisted(() => new Set<Root>())

vi.mock('react-dom/client', async (importOriginal) => {
  const actual = await importOriginal<typeof ReactDomClient>()
  return {
    ...actual,
    createRoot: ((...args: Parameters<typeof actual.createRoot>) => {
      const root = actual.createRoot(...args)
      opened.add(root)
      return root
    }) as typeof actual.createRoot,
  }
})

declare global {
  // React's own flag for "act() is available here"; the test files that use it declare it too.
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

afterEach(() => {
  if (opened.size === 0) return
  const roots = [...opened]
  opened.clear()
  const before = globalThis.IS_REACT_ACT_ENVIRONMENT
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  try {
    act(() => {
      for (const root of roots) root.unmount()
    })
  } finally {
    globalThis.IS_REACT_ACT_ENVIRONMENT = before
  }
})

afterAll(async () => {
  await new Promise<void>((resolve) => setTimeout(resolve, 0))
})
