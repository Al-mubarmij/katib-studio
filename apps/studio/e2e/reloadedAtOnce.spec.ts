/** Something just started, and the page reloaded at once, at the desk (ADR 0262; `reloadedAtOnce.ts`). */
import { test } from '@playwright/test'
import { startedAndReloaded } from './reloadedAtOnce'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block' })
startedAndReloaded(false)
