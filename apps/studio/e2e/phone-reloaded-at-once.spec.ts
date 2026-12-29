/** Something just started, and the page reloaded at once, on a phone (ADR 0262; `reloadedAtOnce.ts`). */
import { test } from '@playwright/test'
import { startedAndReloaded } from './reloadedAtOnce'

test.use({ viewport: { width: 375, height: 667 }, serviceWorkers: 'block' })
startedAndReloaded(true)
