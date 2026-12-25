/** What a podcast shows in the pane beside an episode: the show's questions, and the page of each
 *  guest on it. Each is fetched as it is first shown. */
import { lazy } from 'react'
import { asksQuestions } from '@katib/core/askedQuestions'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import type { TypeParts } from '../typeParts'
import { guestPane, guestsOn, showGuests } from './guest'
import { QUESTIONS } from './questions'

const QuestionsBeside = lazy(() => import('./QuestionsBeside').then((m) => ({ default: m.QuestionsBeside })))
const GuestBeside = lazy(() => import('./GuestBeside').then((m) => ({ default: m.GuestBeside })))

const Beside = (props: ReadBesidePaneProps & { shown: string }) => (props.shown === QUESTIONS ? <QuestionsBeside {...props} /> : <GuestBeside {...props} />)

/** What the open document has to show, by the pane's id. */
type Has = NonNullable<TypeParts['pane']>['has']
const shown = (format: Parameters<Has>[1], studio: Parameters<Has>[2]) => [
  ...(asksQuestions(format) ? [{ id: QUESTIONS, label: 'Questions' }] : []),
  ...(format?.stages && studio.activeDocument ? guestsOn(studio.activeDocument, showGuests(studio)).map(({ id, name }) => ({ id: guestPane(id), label: name })) : []),
]

export const pane: NonNullable<TypeParts['pane']> = {
  rows: (acts, format, studio) => shown(format, studio).map(({ id, label }) => ({ kind: 'action', id: `type.pane.${id}`, label, checked: acts.pane === id, run: () => acts.showPane(id) })),
  has: (id, format, studio) => shown(format, studio).some((one) => one.id === id),
  Pane: Beside,
}
