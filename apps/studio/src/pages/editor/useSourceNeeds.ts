import { useFetched } from './useFetched'

export const loadSourceNeeds = () => import('./sourceNeeds')

/** Words that need a source, and what words rest on, fetched when a document first has either
 *  (ADR 0257 VD-15). */
export const useSourceNeeds = (needed: boolean) => useFetched(needed, loadSourceNeeds)
