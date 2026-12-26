/**
 * A POST COUNTED AS X COUNTS IT (ADR 0258). X's own count is twitter-text, and this is its
 * `parseTweet` with X's configuration, version 3: after NFC, a letter of the first scripts is 1,
 * Arabic with its marks among them, any other character is 2, an emoji is 2 however it is made, and a
 * web address is 23 whatever its length. X's published cases are its test (`xCount.test.ts`).
 *
 * From twitter-text, Copyright 2018 Twitter, Inc., licensed under the Apache License, Version 2.0
 * (http://www.apache.org/licenses/LICENSE-2.0): `js/src/parseTweet.js`, `extractUrlsWithIndices.js`,
 * `regexp/*.js`, `lib/idna.js` and `config/v3.json`, read 2026-12-26. Changed: written in TypeScript,
 * it answers with the length alone, and an emoji is found by Unicode's own properties, so one newer
 * than X's list still counts 2, as X's page says every emoji does.
 *
 * Its list of web endings is heavy, so this is fetched where a post for X is counted and never at the
 * start (ADR 0129). Pure.
 */
import { COUNTRY, GENERIC } from './xCountDomains'

/** X's configuration, `config/v3.json`: what weighs 1. All the rest weighs 2. */
const LIGHT: readonly (readonly [number, number])[] = [
  [0, 4351],
  [8192, 8205],
  [8208, 8223],
  [8242, 8247],
]
const WEB_ADDRESS = 23

/* ---- A web address, as X finds one --------------------------------------------------------- */

const MARKS = '\\u202A-\\u202E\\u061C\\u200E\\u200F\\u2066\\u2067\\u2068\\u2069'
const INVALID = '\\uFFFE\\uFEFF\\uFFFF'
const SPACES = '\\x09-\\x0D\\x20\\x85\\xA0\\u1680\\u180E\\u2000-\\u200A\\u2028\\u2029\\u202F\\u205F\\u3000'
const PUNCTUATION = "\\!'#%&'\\(\\)*\\+,\\\\\\-\\.\\/:;<=>\\?@\\[\\]\\^_{|}~\\$"
const LATIN = '\\xC0-\\xD6\\xD8-\\xF6\\xF8-\\xFF\\u0100-\\u024F\\u0253\\u0254\\u0256\\u0257\\u0259\\u025B\\u0263\\u0268\\u026F\\u0272\\u0289\\u028B\\u02BB\\u0300-\\u036F\\u1E00-\\u1EFF'
const CYRILLIC = '\\u0400-\\u04FF'

const LETTER = `[^${PUNCTUATION}${SPACES}${INVALID}${MARKS}]`
const ending = (words: string) => `(?:(?:${words.split(' ').join('|')})(?=[^0-9a-zA-Z@+-]|$))`
const ENDING = `(?:${ending(GENERIC)}|${ending(COUNTRY)}|(?:xn--[\\-0-9a-z]+))`
const DOMAIN = `(?:(?:(?:${LETTER}(?:[_-]|${LETTER})*)?${LETTER}\\.)*(?:(?:${LETTER}(?:-|${LETTER})*)?${LETTER}\\.)${ENDING})`

const IN_PATH = `[a-z${CYRILLIC}0-9!\\*';:=\\+,\\.\\$\\/%#\\[\\]\\-\\u2013_~@\\|&${LATIN}]`
const IN_BRACKETS = `\\((?:${IN_PATH}+|(?:${IN_PATH}*\\(${IN_PATH}+\\)${IN_PATH}*))\\)`
const PATH_END = `(?:[\\+\\-a-z${CYRILLIC}0-9=_#\\/${LATIN}]|(?:${IN_BRACKETS}))`
const PATH = `(?:(?:${IN_PATH}*(?:${IN_BRACKETS}${IN_PATH}*)*${PATH_END})|(?:@${IN_PATH}+\\/))`
const QUERY = "\\?[a-z0-9!?\\*'@\\(\\);:&=\\+\\$\\/%#\\[\\]\\-_\\.,~|]*[a-z0-9\\-_&=#\\/]"

const ADDRESS = new RegExp(`(?<before>[^A-Za-z0-9@＠$#＃${INVALID}]|[${MARKS}]|^)(?<url>(?<protocol>https?:\\/\\/)?(?<domain>${DOMAIN})(?::[0-9]+)?(?<path>\\/${PATH}*)?(?:${QUERY})?)`, 'gi')
const PLAIN_DOMAIN = new RegExp(`(?:[\\-a-z0-9${LATIN}]+\\.)+${ENDING}`, 'gi')
const SHORTENED = new RegExp(`^https?:\\/\\/t\\.co\\/([a-z0-9]+)(?:${QUERY})?`, 'i')

/** How long a label of a domain is once written in ASCII (RFC 3492). */
function asciiLength(label: string): number {
  const points = [...label].map((letter) => letter.codePointAt(0)!)
  let handled = points.filter((point) => point < 128).length
  if (handled === points.length) return label.length
  let length = 4 + handled + (handled > 0 ? 1 : 0)
  let least = 128
  let delta = 0
  let bias = 72
  let first = true
  while (handled < points.length) {
    const next = Math.min(...points.filter((point) => point >= least))
    delta += (next - least) * (handled + 1)
    least = next
    for (const point of points) {
      if (point < least) delta += 1
      if (point !== least) continue
      let left = delta
      for (let k = 36; ; k += 36) {
        const step = Math.min(26, Math.max(1, k - bias))
        length += 1
        if (left < step) break
        left = Math.floor((left - step) / (36 - step))
      }
      handled += 1
      let spread = first ? Math.floor(delta / 700) : delta >> 1
      spread += Math.floor(spread / handled)
      let k = 0
      for (; spread > 455; k += 36) spread = Math.floor(spread / 35)
      bias = k + Math.floor((36 * spread) / (spread + 38))
      delta = 0
      first = false
    }
    delta += 1
    least += 1
  }
  return length
}

const isPlain = (domain: string) => {
  PLAIN_DOMAIN.lastIndex = 0
  return PLAIN_DOMAIN.test(domain)
}

function isAddress(url: string, protocol: string, domain: string): boolean {
  if (domain.startsWith('xn--') && !isPlain(domain)) return false
  const lengths = domain.split('.').map(asciiLength)
  if (lengths.some((length) => length < 1 || length > 63)) return false
  // X adds nothing for the longer way of writing the domain, and stops at 4,096.
  return protocol.length + url.length <= 4096
}

/** Where each web address stands in the text, as X links it. */
export function xAddresses(text: string): { start: number; end: number }[] {
  if (!text.includes('.')) return []
  const found: { start: number; end: number }[] = []
  for (const match of text.matchAll(ADDRESS)) {
    const { before = '', url = '', protocol, domain = '', path } = match.groups!
    const start = match.index + before.length
    const end = start + url.length
    if (!isAddress(url, protocol ?? 'https://', domain)) continue
    if (protocol) {
      const short = SHORTENED.exec(url)
      if (short && short[1]!.length > 40) continue
      found.push({ start, end: short ? start + short[0].length : end })
      continue
    }
    if (/[-_./]$/.test(before)) continue
    const plain = [...domain.matchAll(PLAIN_DOMAIN)].map((part) => ({ start: start + part.index, end: start + part.index + part[0].length }))
    if (plain.length === 0) continue
    if (path) plain[plain.length - 1]!.end = end
    found.push(...plain)
  }
  return found
}

/* ---- The count ------------------------------------------------------------------------------ */

/** An emoji however it is made: a keycap, a flag, or a picture with its skin tone and what is joined
 *  to it. One asked to stand as text (U+FE0E) is not one, nor is © ® or ™ on its own. */
const EMOJI =
  /[#*0-9]\uFE0F?\u20E3|\p{Regional_Indicator}{2}|(?:\p{Emoji_Modifier_Base}\uFE0F?\p{Emoji_Modifier}|(?![©®™\u265F])\p{Extended_Pictographic}(?!\uFE0E)\uFE0F?|\p{Extended_Pictographic}\uFE0F)(?:[\u{E0020}-\u{E007F}]+|(?:\u200D(?:\p{Emoji_Modifier_Base}\p{Emoji_Modifier}|\p{Extended_Pictographic}\uFE0F?))*)/gu

/** The length X gives a post. */
export function xCount(typed: string): number {
  const text = typed.normalize('NFC')
  let length = 0
  let rest = ''
  let at = 0
  for (const { start, end } of xAddresses(text)) {
    length += WEB_ADDRESS
    rest += text.slice(at, start)
    at = end
  }
  rest += text.slice(at)
  for (const character of rest.replace(EMOJI, '\u{1F600}')) {
    // X weighs the second half of a pair, which is heavy whatever the pair is.
    const point = character.length > 1 ? 0xdc00 : character.charCodeAt(0)
    length += LIGHT.some(([from, to]) => point >= from && point <= to) ? 1 : 2
  }
  return length
}
