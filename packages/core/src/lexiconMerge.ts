/**
 * Katib core: two of the project's own names made one, and one spelling taken back out as a name
 * of its own (ADR 0257 VD-3, FR-U185).
 *
 * WHEN TWO ARE ONE IS READ, NEVER KEPT: another entry has a spelling, its word or one of its
 * other spellings, equal to one of this entry's. Equal means equal, trimmed and with the case
 * kept, which is what the job-wide rename holds to (`renameTerm.ts`). Two that only look alike
 * are not offered.
 *
 * THE OLD NAME STAYS AS A SPELLING, which is what makes a merge lose nothing: every place either
 * entry had is still found by the one that is left (`termPlaces.ts`), and any spelling can be
 * split back out. What cannot be told apart again is a joined note, and places a rename has
 * since given one spelling.
 *
 * Apart from `lexicon.ts` because that file is in the studio's start, and these load with Names
 * and terms. Pure, and each returns the SAME reference on a no-op, as `lexicon.ts` does.
 */
import { updateLexiconEntry, type LexiconEntry } from './lexicon'

/** Another entry this one shares a spelling with. */
export interface SharedSpelling {
  entry: LexiconEntry
  /** The spelling both have. */
  spelling: string
  /** It is the other's word, or its only name; else it is one of its other spellings. */
  isName: boolean
}

/** Between two notes joined in the one line a note is: the studio's in-row separator. */
const NOTE_SEPARATOR = ' · '

/** The other entries that share a spelling with this one, in the list's order. */
export function sharedSpellings(entries: readonly LexiconEntry[], id: string): SharedSpelling[] {
  const mine = entries.find((entry) => entry.id === id)
  if (!mine) return []
  const own = new Set([mine.word, ...(mine.aliases ?? [])].map((spelling) => spelling.trim()))
  own.delete('')
  return entries.flatMap((entry) => {
    if (entry === mine) return []
    const word = entry.word.trim()
    if (own.has(word)) return [{ entry, spelling: word, isName: true }]
    const spelling = entry.aliases?.find((alias) => own.has(alias))
    return spelling === undefined ? [] : [{ entry, spelling, isName: word === '' }]
  })
}

/**
 * Take every entry that shares a spelling with this one into it. Its word, its id and its place
 * in the list stay; the others' words and spellings become its other spellings, and the notes
 * are joined, its own first. `was` answers the word the documents still write for an entry whose
 * word has been changed and not renamed there: that is one of its spellings too.
 */
export function mergeLexiconEntries(
  entries: readonly LexiconEntry[],
  id: string,
  was: (entry: LexiconEntry) => string = (entry) => entry.word,
): readonly LexiconEntry[] {
  const others = sharedSpellings(entries, id).map((shared) => shared.entry)
  const mine = entries.find((entry) => entry.id === id)
  if (!mine || others.length === 0) return entries
  const notes = [mine, ...others].map((entry) => entry.note?.trim() ?? '').filter((note) => note !== '')
  return updateLexiconEntry(entries, id, {
    // An entry with spellings and no word yet takes the name it is merged with.
    word: mine.word.trim() === '' ? (others.find((entry) => entry.word.trim() !== '')?.word ?? '') : mine.word,
    note: [...new Set(notes)].join(NOTE_SEPARATOR),
    aliases: [
      ...(mine.aliases ?? []),
      was(mine),
      ...others.flatMap((entry) => [entry.word, ...(entry.aliases ?? []), was(entry)]),
    ],
  }).filter((entry) => !others.includes(entry))
}

/**
 * Take one of an entry's other spellings out of it, as an entry of its own right after it, with
 * no note. `newId` is minted by the caller.
 */
export function splitLexiconSpelling(
  entries: readonly LexiconEntry[],
  id: string,
  spelling: string,
  newId: string,
): readonly LexiconEntry[] {
  const index = entries.findIndex((entry) => entry.id === id)
  const aliases = entries[index]?.aliases
  if (!aliases?.includes(spelling)) return entries
  const out = [...updateLexiconEntry(entries, id, { aliases: aliases.filter((other) => other !== spelling) })]
  out.splice(index + 1, 0, { id: newId, word: spelling })
  return out
}
