/** A PODCAST'S JOURNEY, WALKED WHOLE BY A FINGER ON A TABLET (P-3c, ADR 0238): the desk's walk
 *  (`podcastDeskWalk.ts`) with both side panels docked, in English and Arabic. */
import { test } from '@playwright/test'
import { walkTheShow } from './podcastDeskWalk'
import { LANGUAGES } from './podcastSeed'
import { TABLET } from './tabletHelpers'

test.use({ viewport: TABLET.landscape11, serviceWorkers: 'block', screenshot: 'only-on-failure' })

for (const language of LANGUAGES)
  test(`${language}: a podcast's journey on a tablet, from New project to a published episode`, async ({ page, browser }) => {
    test.setTimeout(180_000)
    await walkTheShow(page, browser, language, true)
  })
