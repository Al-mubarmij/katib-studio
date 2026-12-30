/**
 * COUNT AGAIN (ADR 0261 point 6): the same question asked of a new list, a month later. The command of a
 * count's page, in File at the desk and in More on a phone. Where a count holds more lists than one it
 * opens their names, and a press on one says which.
 *
 * Precedent: `reference/patterns/a-number-and-its-pile.md`, element 10.
 */
import { listsOf, LISTS_LIMIT, PILES_LIMIT, pilesOf, type Pile } from '@katib/core/count'
import { placeFound } from '../find/placeFound'
import type { TypeParts } from '../typeParts'

const AGAIN = 'Count again'
const VIEW = 'type.count'
/** How the page is told, which takes the same road as a place found in it (`find/placeFound.ts`). */
const SAYS = 'again:'
/** The pile to count again, where that is what the page was told. */
export const askedAgain = (id: string | null): string | null => (id?.startsWith(SAYS) ? id.slice(SAYS.length) : null)

export const commands: NonNullable<TypeParts['commands']> = (acts, studio) => {
  const doc = () => studio().activeDocument
  /** Each list that has been counted, by the last time it was; one brought and not started stands for its own list. */
  const lists = (): Pile[] => {
    const held = doc()
    return held ? listsOf(pilesOf(held)).flatMap((list) => (list.some(({ day }) => day) ? [list[0]!] : [])) : []
  }
  const why = () => (lists().length === 0 ? 'Count a list first.' : pilesOf(doc()!).length >= PILES_LIMIT ? `A count holds up to ${PILES_LIMIT} piles.` : null)
  const on = { needs: 'edit', group: 'document', enabled: () => why() === null, whyDisabled: () => why() ?? '' }
  const run = (at: number) => {
    const pile = lists()[at]
    if (!pile) return
    if (acts.view !== VIEW) acts.showView(null)
    placeFound(doc()!.id, `${SAYS}${pile.id}`)
  }
  const here = () => doc()?.piles !== undefined || acts.view === VIEW
  return [
    { ...on, id: 'type.document.again', label: AGAIN, menu: ['File'], visible: () => here() && lists().length < 2, run: () => run(0) },
    ...Array.from({ length: LISTS_LIMIT }, (_, at) => ({
      ...on,
      id: `type.document.again.${at}`,
      label: () => lists()[at]?.name.trim() || 'Pile',
      menu: ['File', AGAIN],
      visible: () => here() && lists().length > 1 && at < lists().length,
      run: () => run(at),
    })),
  ]
}
