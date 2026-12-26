/**
 * THE WORDS OF A POST AS THEY ARE PASTED (ADR 0258): one part's text in one piece, with its line
 * breaks, which Copy gives, the feed beside the post draws and the counts are made of, so the three
 * cannot say three things.
 *
 * WHICH WAY A LINE RUNS. On the page a writer sets a paragraph's direction and the page remembers it.
 * Pasted into another app a line has nothing but its characters, and Unicode reads it by its first
 * letter: an Arabic line that opens with a brand's name in Latin letters turns to the left, and an
 * English one that opens with an Arabic quotation turns to the right. One invisible mark in front holds
 * such a line the way it is meant (U+200F and U+200E, "implicit directional marks", Unicode Standard
 * Annex 9, §2.6). A line that would be read right already gets nothing, and an Arabic one that opens
 * with a digit is held too, since the box it is pasted into may read a number its own way.
 *
 * The line is meant the way the writer set its paragraph, or by its own words: whichever script has
 * more of them, leaving out what is between quotation marks, addresses and names with an @. Where the
 * two are close, the post says it.
 *
 * Fetched with a Campaign's posts, never at the start (ADR 0129). Pure.
 */
import { documentIsPredominantlyArabic, type Section, type StudioDocument } from './document'
import { firstStrongDirection, paragraphDirectionAt, paragraphDirectionsOf, type ParagraphDirection } from './paragraphDirection'

const RIGHT_TO_LEFT_MARK = '\u200F'
const LEFT_TO_RIGHT_MARK = '\u200E'

/** What a line quotes or points at, which says nothing of the line's own language. */
const NOT_ITS_OWN = /«[^»\n]*»|“[^”\n]*”|"[^"\n]*"|(?:https?:\/\/|www\.)\S+|@[\w.]+/gu
const WORD = /[\p{L}\p{M}]+/gu
const FIRST_SAID = /[\p{L}\p{N}]/u

/** The way a line is meant to run, or null for one with no letter in it. */
function meant(line: string, whole: ParagraphDirection): ParagraphDirection | null {
  const own = line.replace(NOT_ITS_OWN, ' ')
  const words = own.match(WORD) ?? line.match(WORD) ?? []
  const arabic = words.filter((word) => firstStrongDirection(word) === 'rtl').length
  const latin = words.length - arabic
  if (words.length === 0) return null
  if (arabic >= latin * 2) return 'rtl'
  if (latin >= arabic * 2) return 'ltr'
  return whole
}

/** One line with the mark it needs, or as it is. */
function held(line: string, dir: ParagraphDirection | null): string {
  const first = FIRST_SAID.exec(line)
  if (!dir || !first || /[\u200E\u200F\u061C]/u.test(line.slice(0, first.index))) return line
  const readsAs = firstStrongDirection(line)
  if (dir === 'rtl') return readsAs === 'rtl' && firstStrongDirection(first[0]) === 'rtl' ? line : RIGHT_TO_LEFT_MARK + line
  return readsAs === 'rtl' ? LEFT_TO_RIGHT_MARK + line : line
}

/** One part of a post, as it is pasted. `doc` is the post as it goes out (`inShownNumerals`). */
export function postText(doc: StudioDocument, section: Section): string {
  const whole: ParagraphDirection = documentIsPredominantlyArabic(doc) ? 'rtl' : 'ltr'
  const set = paragraphDirectionsOf(section)
  let at = 0
  const lines = section.body.split('\n').map((line) => {
    const start = at
    at += line.length + 1
    return held(line, paragraphDirectionAt(set, start) ?? meant(line, whole))
  })
  return lines.join('\n').trim()
}

/** The hashtags in a text: a # and a word with a letter in it, in any script, with no letter or slash before it. */
export const hashtagsIn = (text: string): string[] => text.match(/(?<![\p{L}\p{M}\p{N}_&#/])#(?=[\p{M}\p{N}_]*\p{L})[\p{L}\p{M}\p{N}_]+/gu) ?? []

/** The accounts a text names, as "@rawa.sa". An e-mail address is not one. */
export const mentionsIn = (text: string): string[] => text.match(/(?<![\w.@])@\w[\w.]*(?<!\.)/gu) ?? []
