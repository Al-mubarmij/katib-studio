/** STARTING AN EPISODE ON A TABLET (P-3c, ADR 0238), where Save is easily left unpressed: the
 *  desk's check of the words waiting for it (`unsavedTemplate.ts`), by a finger. */
import { test } from '@playwright/test'
import { LANGUAGES } from './podcastSeed'
import { TABLET } from './tabletHelpers'
import { startsWithUnsavedWords } from './unsavedTemplate'

test.use({ viewport: TABLET.landscape11, serviceWorkers: 'block' })

for (const language of LANGUAGES)
  test(`${language}: an episode started from an idea has the template's words not saved yet`, ({ page }) => startsWithUnsavedWords(page, language, true))
