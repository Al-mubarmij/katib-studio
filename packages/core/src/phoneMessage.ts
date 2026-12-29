/**
 * HOW A PHONE MESSAGE IS CHARGED (ADR 0259 point 11). A phone network carries a message in one of two ways,
 * and the letters in it decide which:
 *
 *  - every letter in the phones' own alphabet (GSM 03.38, Unicode's table of it): 160 to a message, and 153
 *    to each part of a longer one. Ten signs need an escape in front of them and count as two.
 *  - one letter outside it, an Arabic one or a curly quote: the whole message goes as UTF-16, 70 to a
 *    message and 67 to a part. An emoji is two, a flag four, and a haraka one.
 *
 * What is counted is what goes out, so nothing is added to it: a line break is one, a space is one, and a
 * link is as long as it is typed. A sign that counts as two is never cut in half, so a part may hold one
 * less than it has room for.
 *
 * Sources: `docs/studio/research/how-a-phone-message-is-charged.md`. Fetched with a message, never at the
 * start (ADR 0129). Pure.
 */

/** The phones' alphabet, in the table's own order from 0x00; the escape and Ç are left to the notes below. */
const PLAIN = new Set(
  '@£$¥èéùìò' +
    // The table's 0x09 is Ç in the standard and in what the gateways publish, and ç in Unicode's file: only
    // the one they send is counted as plain.
    'Ç\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ' +
    ' !"#¤%&\'()*+,-./0123456789:;<=>?' +
    '¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑ\u00DC\u00A7' +
    '¿abcdefghijklmnopqrstuvwxyzäöñüà',
)
/** Those behind the escape: two each. */
const ESCAPED = new Set('\f^{}\\[~]|€')

const ROOM = { plain: { whole: 160, part: 153 }, wide: { whole: 70, part: 67 } } as const

export interface MessageCount {
  /** How many characters it is charged as. */
  used: number
  /** How many one message holds, with these letters in it. */
  room: 160 | 70
  /** How many messages it is charged as; none while nothing is written. */
  messages: number
  /** Where the first of several ends in the text, or null where there is one. */
  firstEnds: number | null
}

const costOf = (sign: string, plain: boolean): number => (plain ? (ESCAPED.has(sign) ? 2 : 1) : sign.length)

export function countMessage(text: string): MessageCount {
  const signs = [...text]
  const plain = signs.every((sign) => PLAIN.has(sign) || ESCAPED.has(sign))
  const { whole, part } = ROOM[plain ? 'plain' : 'wide']
  const used = signs.reduce((sum, sign) => sum + costOf(sign, plain), 0)
  if (used <= whole) return { used, room: whole, messages: used > 0 ? 1 : 0, firstEnds: null }
  let messages = 1
  let held = 0
  let at = 0
  let firstEnds: number | null = null
  for (const sign of signs) {
    const cost = costOf(sign, plain)
    if (held + cost > part) {
      messages += 1
      held = 0
      firstEnds ??= at
    }
    held += cost
    at += sign.length
  }
  return { used, room: whole, messages, firstEnds }
}

/** What a sign outside the alphabet is typed as inside it: the ones a keyboard or a paste puts in by itself
 *  (Twilio, "Smart Encoding"). */
const IN_PLAIN: Readonly<Record<string, string>> = {
  '“': '"', '”': '"', '„': '"', '‟': '"', '″': '"', '«': '"', '»': '"',
  '‘': "'", '’': "'", '‚': ',', '‛': "'", '′': "'", '´': "'", '`': "'",
  '–': '-', '—': '-', '―': '-', '‐': '-', '‑': '-', '−': '-', '•': '-',
  '…': '...',
  '\u00A0': ' ', '\u2002': ' ', '\u2003': ' ', '\u2009': ' ', '\u202F': ' ', '\t': ' ',
  '\u200B': '', '\u200E': '', '\u200F': '', '\u2060': '', '\uFEFF': '',
}

export interface Widening {
  /** The signs that take it to 70, each once. */
  signs: readonly string[]
  /** The text with every one of them typed plainly, or null where one of them cannot be. */
  plain: string | null
}

/**
 * What takes a message to 70 that could have had 160: a curly quote or a long dash in a message of Latin
 * letters. Null for one that is plain, and for one in Arabic or another script, which is 70 whatever its
 * quotes are.
 */
export function wideningIn(text: string): Widening | null {
  const signs = [...new Set(text)].filter((sign) => !PLAIN.has(sign) && !ESCAPED.has(sign))
  if (signs.length === 0 || signs.some((sign) => /[\p{L}\p{N}]/u.test(sign) && !/\p{Script=Latin}/u.test(sign))) return null
  return { signs, plain: signs.every((sign) => sign in IN_PLAIN) ? inPlain(text) : null }
}

/** A text with each of those typed plainly. */
export const inPlain = (text: string): string => [...text].map((sign) => IN_PLAIN[sign] ?? sign).join('')
