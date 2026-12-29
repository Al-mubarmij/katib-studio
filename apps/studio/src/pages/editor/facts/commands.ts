/**
 * Edit ▸ Keep as a fact, and Edit ▸ Link to a fact ▸ its name, on the words selected. They stand with the
 * studio's other acts that tie chosen words to something kept (Add to names and terms, Link to source), and
 * on a phone's Insert by their ids (`app/phoneMenus.ts`).
 *
 * Precedent: `reference/patterns/a-fact-and-its-places.md`.
 */
import { factsOf, nameOfFact } from '@katib/core/projectFacts'
import { partNotLoaded } from '@/features/session/notice'
import type { TypeParts } from '../typeParts'
import type * as FactActs from './factActs'

const SELECT = 'Select the words first.'

export const commands: NonNullable<TypeParts['commands']> = (acts, studio) => {
  const run = (act: (acting: typeof FactActs) => void) => void import('./factActs').then(act, () => studio().showNotice(partNotLoaded()))
  const facts = factsOf(studio().activeProject)
  const row = { needs: 'edit', menu: ['Edit'], group: 'links', visible: () => acts.view === null }
  const onWords = { enabled: () => acts.selection() !== null, whyDisabled: () => SELECT }
  const link = { ...row, menu: ['Edit', 'Link to a fact'] }
  return [
    { ...row, ...onWords, id: 'type.keep.fact', label: 'Keep as a fact', run: () => run(({ keepWords }) => keepWords(studio(), acts)) },
    ...(facts.length > 0
      ? facts.map((fact) => ({ ...link, ...onWords, id: `type.keep.link.${fact.id}`, label: nameOfFact(fact) || 'Untitled', run: () => run(({ linkWords }) => linkWords(studio(), acts, fact.id)) }))
      : [{ ...link, id: 'type.keep.link', label: 'No facts yet.', enabled: () => false, whyDisabled: () => 'No facts yet.', run: () => undefined }]),
  ]
}
