/**
 * Katib core: A FILE'S NAME THAT OPENS EVERYWHERE (ADR 0243 §5). An Arabic letter takes two bytes where a
 * Latin one takes one, most systems stop a name at 255 bytes, and Windows stops a whole path at 260
 * characters with the folder it was unpacked in counted. A name stops at 120 bytes and a path inside a
 * hand-off at 200 characters, which leaves room for where somebody puts it.
 *
 * Pure, and fetched with what makes a file (ADR 0129).
 */
import type { StudioDocument } from './document'
import { exportPresetFacts, fileNameStem, type ExportPresetId } from './exportPresets'

export const NAME_BYTES = 120
export const PATH_LENGTH = 200
/** What a language's name takes of a file's: the writer may have typed it. */
export const LANGUAGE_BYTES = 32

const fits = (text: string, bytes: number, length: number) => text.length <= length && new TextEncoder().encode(text).length <= bytes

/** Is this name, at the end of this path, short enough? */
export const nameFits = (path: string, name: string): boolean => fits(name, NAME_BYTES, NAME_BYTES) && path.length <= PATH_LENGTH

/** A name cut between its words, with the number it ends in kept: `part-7` of a long title is still part 7. */
export function cutName(name: string, bytes = NAME_BYTES, length = bytes): string {
  if (fits(name, bytes, length)) return name
  const gap = name.includes(' ') ? ' ' : '-'
  const words = name.split(gap)
  const number = words.length > 1 && /^\p{Nd}+$/u.test(words.at(-1)!) ? gap + words.pop()! : ''
  let kept = ''
  for (const word of words) {
    const more = kept ? kept + gap + word : word
    if (!fits(more + number, bytes, length)) break
    kept = more
  }
  // One word longer than the room there is.
  if (!kept) for (const letter of words[0]!) if (fits(kept + letter + number, bytes, length)) kept += letter
  return kept + number
}

/** The same names, each its own: the second of two alike has its place after it. */
export function eachItsOwn(names: readonly string[]): string[] {
  const taken = new Set<string>()
  return names.map((name, index) => {
    let own = names.filter((other) => other === name).length === 1 ? name : `${name}-${index + 1}`
    for (let more = index + 1; taken.has(own); more += 1) own = `${name}-${more + 1}`
    taken.add(own)
    return own
  })
}

/** A file's whole name: what it is of, as far as there is room, then what it is. */
export const fileNamed = (title: string, rest: string): string =>
  `${cutName(fileNameStem(title), NAME_BYTES - new TextEncoder().encode(rest).length)}${rest}`

/** The name of a file made with a preset: one rule for the text files, the Word file and the PDF the
 *  browser saves. */
export const exportFilename = (doc: StudioDocument, preset: ExportPresetId): string => fileNamed(doc.title, `.${exportPresetFacts(preset).extension}`)
