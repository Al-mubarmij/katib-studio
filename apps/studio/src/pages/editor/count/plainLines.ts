/** What a count came to, a line for each pile that was counted: "Flats to rent: 31 of 100, counted 26 December 2026". */
import type { StudioDocument } from '@katib/core'
import { examplesIn, listsOf, pilesOf, tallyOf } from '@katib/core/count'
import type { CountWords } from './countWords'

export const plainLines = (doc: Pick<StudioDocument, 'piles' | 'counted'>, words: CountWords): string[] =>
  listsOf(pilesOf(doc)).flat().flatMap(({ id, name, day }) => {
    const { yes, of } = tallyOf(examplesIn(doc, id))
    return day ? [words.line(name.trim(), `${words.number(yes)} ${words.of(words.number(of))}`, words.wholeDay(day))] : []
  })
