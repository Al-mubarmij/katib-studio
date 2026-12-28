/**
 * Katib core: A TIME WRITTEN IN THE WORDS UNDER A RECORDING (ADR 0259 point 4): `14:20`, `1:02:05`,
 * `[14:20]`, `00:14:20,500`, «١٤:٢٠». Read only where the material has a recording, whose place it is.
 *
 * WHAT IS ONE. Minutes and two figures of seconds, with the hours before them or without, in any digits,
 * standing alone, and no later than the recording's end. `3:1` is a score or a ratio, since its seconds
 * have one figure; `16:9` is another; `14:75` is nothing.
 *
 * WHAT IS A CLOCK AND NOT ONE: an hour followed by am, pm, ص, م, صباحًا or مساءً; one after «الساعة»; and one
 * that stands beside a day, as a chat's own lines have it (`7/2/2026, 14:20`). Any other hour written like a
 * time is read as one, as a video's comments are on YouTube: nothing in the words can tell the two apart,
 * and pressing it only moves the recording.
 *
 * WHICH LINE IS BEING SPOKEN. A line has a time where the time opens it, after a bullet, a bracket or the
 * speaker's name; what is said from then runs to the next line that has one.
 *
 * Fetched with a recording, never at the start (ADR 0129). Pure.
 */
import { foldDigitsToWestern } from './numerals'

/** A time in the words: where it stands, and the second it names. */
export interface TimeInWords {
  start: number
  end: number
  seconds: number
}

/** What is said from one line's time to the next one's. */
export interface SpokenWords {
  start: number
  end: number
  seconds: number
}

const MARKS = '[\\u200E\\u200F\\u061C]*'
const D = '[\\d٠-٩۰-۹]'
const TENS = '[0-5٠-٥۰-۵]'
const TIME = new RegExp(`(?:(${D}{1,2})${MARKS}:${MARKS})?(${D}{1,3})${MARKS}:${MARKS}(${TENS}${D})(?:[.,٫](${D}{1,3}))?`, 'gu')
const CLOCK_AFTER = /^[\s\u200E\u200F\u061C]*(?:[ap]\.?\s?m\b|[صم](?![\p{L}\p{M}])|صباح|مساء|ظهر|عصر|فجر|ليل)/iu
const CLOCK_BEFORE = /الساعة[\s\u200E\u200F\u061C]*$/u
const DAY_BEFORE = /\d[-/.]\d{1,4}[\sT,،]{0,2}$/u
const DAY_AFTER = /^[\s,،]{1,2}\d{1,4}[-/.]\d/u

/** The times in `text`, in its order. `length`: the recording's, in seconds, where it is known. */
export function timesIn(text: string, length = Infinity): TimeInWords[] {
  const found: TimeInWords[] = []
  for (const match of text.matchAll(TIME)) {
    const start = match.index
    const [hours, minutes, secs, part] = match.slice(1).map((each) => (each === undefined ? undefined : foldDigitsToWestern(each)))
    // A fraction of a second is a subtitle's own: anything shorter is the end of a sentence, or a list.
    const fraction = part?.length === 3
    const end = start + match[0].length - (part && !fraction ? part.length + 1 : 0)
    const [before, after] = [text.slice(Math.max(0, start - 24), start), text.slice(end, end + 24)]
    if (/[\p{L}\p{N}:]$/u.test(before) || /\p{N}[.,/٫٬-]$/u.test(before) || /^(?:[\p{L}\p{N}]|:\p{N})/u.test(after)) continue
    if (hours !== undefined && (minutes!.length !== 2 || Number(minutes) > 59)) continue
    if (CLOCK_AFTER.test(after) || CLOCK_BEFORE.test(before) || DAY_BEFORE.test(foldDigitsToWestern(before)) || DAY_AFTER.test(foldDigitsToWestern(after))) continue
    const seconds = Number(hours ?? 0) * 3600 + Number(minutes) * 60 + Number(secs) + (fraction ? Number(part) / 1000 : 0)
    if (seconds > Math.ceil(length)) continue
    found.push({ start, end, seconds })
  }
  return found
}

/** Before a line's own time: a bullet, a bracket, or the name of who speaks. */
const BULLET = /^[\s\u200E\u200F\u061C•*–—-]*[[(<«]?[\s\u200E\u200F\u061C]*$/u
const NAME = /^[^\d.?!؟:،,;[(]{1,40}[:،,]?\s*([[(]?)$/u

/** The lines that have a time of their own, each with what is said until the next. */
export function spokenWords(text: string, times: readonly TimeInWords[]): SpokenWords[] {
  const opened: SpokenWords[] = []
  let line = -1
  for (const time of times) {
    const start = text.lastIndexOf('\n', time.start - 1) + 1
    if (start === line) continue
    const before = text.slice(start, time.start)
    const named = NAME.exec(before)
    // After a name the time stands in brackets, or ends its line: "Maha (14:20): …", "Maha 14:20".
    if (!BULLET.test(before) && !(named && (named[1] || /^[\s\u200E\u200F\u061C]*(?:\n|$)/u.test(text.slice(time.end, time.end + 4))))) continue
    line = start
    opened.push({ start, end: text.length, seconds: time.seconds })
  }
  return opened.map((one, at) => {
    const stop = opened[at + 1]?.start ?? text.length
    return { ...one, end: one.start + text.slice(one.start, stop).trimEnd().length }
  })
}

/** What is being said at `now`: of the lines begun by then, the one that began last. */
export function spokenAt(spoken: readonly SpokenWords[], now: number): SpokenWords | null {
  let best: SpokenWords | null = null
  for (const one of spoken) if (one.seconds <= now + 0.05 && (!best || one.seconds >= best.seconds)) best = one
  return best
}

/** The second at which the words at `at` are said: their own line's time, or null where no line above has one. */
export function secondsOf(text: string, at: number, length?: number): number | null {
  const spoken = spokenWords(text, timesIn(text, length))
  return spoken.find(({ start, end }) => at >= start && at <= end)?.seconds ?? null
}

/** A place in a recording, as its player writes it: `4:12`, `1:02:05`. */
export function playerTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds))
  const two = (figure: number) => String(figure).padStart(2, '0')
  const [hours, minutes, rest] = [Math.floor(whole / 3600), Math.floor(whole / 60) % 60, whole % 60]
  return hours > 0 ? `${hours}:${two(minutes)}:${two(rest)}` : `${minutes}:${two(rest)}`
}
