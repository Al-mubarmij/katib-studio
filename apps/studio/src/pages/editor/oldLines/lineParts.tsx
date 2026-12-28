/**
 * THE SEARCH OF ALL THE WRITING BESIDE A PAGE, for every type of project (ADR 0262 point 6): it joins the
 * open type's own parts at their one seam (`typeParts.ts`), fetched when Edit ▸ Search all your writing
 * is first pressed.
 */
import { useType, type TypeParts } from '../typeParts'
import { LinesDock, PhoneLines } from './Lines'
import { lineOnPage } from './putHere'

export { focusSearch } from './Lines'

/** What is up over a phone's page (`TypeActs.over`). */
export const LINES = 'lines'

type Over = NonNullable<TypeParts['Over']>
/** The windows of the type's own, with this screen: the same component for the same type each time. */
const both = new Map<Over | undefined, Over>()
function withScreen(Own: Over | undefined): Over {
  const made =
    both.get(Own) ??
    function Overs(props) {
      const acts = useType()?.acts
      return (
        <>
          {Own ? <Own {...props} /> : null}
          {acts?.over === LINES ? <PhoneLines onClose={() => acts.showOver(null)} /> : null}
        </>
      )
    }
  both.set(Own, made)
  return made
}

/** The type's parts, or none, and the search with them. */
export const withLines = (parts: TypeParts | null): TypeParts => ({
  ...parts,
  Dock: LinesDock,
  Over: withScreen(parts?.Over),
  page: (read) => {
    const own = parts?.page?.(read) ?? null
    const line = lineOnPage(read)
    if (!own || !line) return own ?? line
    return { ...own, key: `${own.key}|${line.key}`, draw: (state) => [...(own.draw?.(state) ?? []), ...line.draw!(state)] }
  },
})
