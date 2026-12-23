import { useFetched } from './useFetched'

const load = () => import('./exactQuotes')

/** What the studio knows of exact quotes, fetched when something on screen first needs it (ADR 0257
 *  VD-5). */
export const useExactQuotes = (needed: boolean) => useFetched(needed, load)
