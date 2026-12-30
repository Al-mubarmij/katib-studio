/**
 * WHAT THE PLACES A PODCAST IS PLAYED SAY OF ITS CHAPTERS (ADR 0238 P-4a;
 * `reference/podcast-episode-page-2026-12-26.md` part d, read 2026-12-26). Each is counted against
 * and none stops anything. Fetched with the chapters.
 */
import type { LengthCap } from '@katib/core'

const APPLE = 'podcasters.apple.com/support/5482-using-chapters-on-apple-podcasts'

/** How long a chapter's title can be. */
export const CHAPTER_TITLES: readonly { platform: string; cap: LengthCap }[] = [
  { platform: 'Apple Podcasts', cap: { max: 45, limitSource: APPLE } },
  { platform: 'Spotify', cap: { max: 40, limitSource: 'support.spotify.com/us/creators/article/creating-and-managing-chapters' } },
]

/** Apple's own: how many at least, how many in an hour at most, and how many seconds each at least. */
export const APPLE_CHAPTERS = { platform: 'Apple Podcasts', atLeast: 3, anHour: 6, seconds: 120, source: APPLE } as const
