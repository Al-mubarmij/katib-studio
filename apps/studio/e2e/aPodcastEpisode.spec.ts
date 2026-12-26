/**
 * A PODCAST'S JOURNEY, WALKED WHOLE ON THE DESK (P-3c, ADR 0238), from New project to an episode
 * published, in English and Arabic; what is done and checked is `podcastDeskWalk.ts`. The phone's
 * walk is `phone-a-podcast-episode.spec.ts`, the tablet's `tablet-a-podcast-episode.spec.ts`, and a
 * second person's `aPodcastShared.spec.ts`.
 */
import { test } from '@playwright/test'
import { walkTheShow } from './podcastDeskWalk'
import { LANGUAGES } from './podcastSeed'

test.use({ viewport: { width: 1440, height: 900 }, serviceWorkers: 'block', screenshot: 'only-on-failure' })

for (const language of LANGUAGES)
  test(`${language}: a podcast's journey, from New project to a published episode`, async ({ page, browser }) => {
    test.setTimeout(180_000)
    await walkTheShow(page, browser, language)
  })
