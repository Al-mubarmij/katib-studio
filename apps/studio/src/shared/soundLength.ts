import { formatChapterStamp } from '@katib/core'

/** A recording's length beside its name, as a player writes one: 4:12, 25:07, 1:02:05. */
export const soundLength = (seconds: number): string => formatChapterStamp(seconds).replace(/^0(?=\d:)/, '')
