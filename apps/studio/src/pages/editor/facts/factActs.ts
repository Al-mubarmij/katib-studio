/** What is done to a fact and to the words of a page (ADR 0259 point 5). Each is one step of Undo; where
 *  nothing on the screen shows it, a notice says so and leads to the fact. */
import { captureDurableTextRange, type MaterialItem } from '@katib/core'
import { withAnswer, type Said } from '@katib/core/answers'
import { languageOfWords } from '@katib/core/passageLanguage'
import { findFacts } from '@katib/core/factPlaces'
import {
  addFact,
  changeFact,
  factsOf,
  linkToFact,
  nameOfFact,
  newFact,
  pageOfFact,
  readNow,
  removeFact,
  setFactField,
  withCommentsOf,
  type Fact,
} from '@katib/core/projectFacts'
import { infoNotice } from '@/features/session/notice'
import type { useStudio } from '@/features/session/StudioProvider'
import type { TypeActs } from '../typeParts'

type Studio = ReturnType<typeof useStudio>
const stamp = () => ({ id: crypto.randomUUID(), now: new Date().toISOString() })
const quoted = (fact: Fact) => `“${nameOfFact(fact) || 'Untitled'}”`

/** The fact these words already are, all of them. */
function factIn(facts: readonly Fact[], words: string): Fact | undefined {
  const text = words.trim()
  return findFacts({ id: '', texts: [{ kind: 'title', path: ['title'], text }] }, facts).find(({ old, shown }) => !old && shown.at === 0 && shown.end === text.length)?.fact
}

/** A fact in these words, with what is known of where they came from; the one there is, where they are one already. */
export function keepFact(studio: Studio, acts: TypeActs, words: string, more: (fact: Fact) => Fact = (fact) => fact, around = words): void {
  const there = factIn(factsOf(studio.activeProject), words)
  const fact = there ?? more(newFact(words, languageOfWords(around) ?? 'en', { ...stamp(), wordingId: crypto.randomUUID() }))
  if (!there) studio.changeProject((project) => addFact(project, fact))
  studio.showNotice({ ...infoNotice(there ? `${quoted(fact)} is a fact already.` : 'Kept as a fact.'), action: { label: 'Open', run: () => acts.showFact(fact.id) } })
}

export function keepWords(studio: Studio, acts: TypeActs): void {
  const at = acts.selection()
  const body = studio.activeDocument?.sections.find(({ id }) => id === at?.sectionId)?.body
  const words = at && body?.slice(at.start, at.end)
  if (words?.trim()) keepFact(studio, acts, words, undefined, body)
}

/** A passage of a source as a fact, with the passage as its proof and the source's name as who said it. */
export function keepPassage(studio: Studio, acts: TypeActs, material: MaterialItem, start: number, end: number): void {
  keepFact(studio, acts, material.body.slice(start, end), (fact) => proveIt(setFactField(fact, 'source', material.title.trim()), material, start, end), material.body)
}
const proveIt = (fact: Fact, material: MaterialItem, start: number, end: number): Fact => {
  const range = captureDurableTextRange(material.body, start, end, crypto.randomUUID())
  return range ? { ...fact, proof: { ...range, materialId: material.id } } : fact
}
export function proveFact(studio: Studio, acts: TypeActs, factId: string, material: MaterialItem, start: number, end: number): void {
  studio.changeProject((project) => changeFact(project, factId, (fact) => proveIt(fact, material, start, end)))
  acts.showFact(factId)
}

/** The words selected, linked to a fact they say in another way. */
export function linkWords(studio: Studio, acts: TypeActs, factId: string): void {
  const at = acts.selection()
  const fact = factsOf(studio.activeProject).find(({ id }) => id === factId)
  if (!at || !fact) return
  studio.applyDocumentOperation((doc) => linkToFact(doc, at, factId, { ...stamp(), now: readNow(fact) }))
  studio.showNotice({ ...infoNotice(`Linked to ${quoted(fact)}.`), action: { label: 'Open', run: () => acts.showFact(factId) } })
}

/** An empty fact, open to be written. */
export function writeFact(studio: Studio, acts: TypeActs): void {
  const { id, now } = stamp()
  studio.changeProject((project) => addFact(project, { id, createdAt: now }))
  acts.showFact(id)
}

export function deleteFact(studio: Studio, acts: TypeActs, fact: Fact): void {
  studio.changeProject((project) => removeFact(project, fact.id))
  acts.showFact(null)
  // The fact itself, whichever page is open by then: Undo is of the page in front.
  studio.showNotice({ ...infoNotice(`${quoted(fact)} was deleted.`), action: { label: 'Undo', run: () => acts.studio().changeProject((project) => (factsOf(project).some(({ id }) => id === fact.id) ? project : addFact(project, fact))) } })
}

export const editFact = (studio: Pick<Studio, 'changeProject'>, id: string, run: (fact: Fact) => Fact): void => studio.changeProject((project) => changeFact(project, id, run))

/** Approve, or a change asked for with its words, by whoever is here: the same answer a page is given. */
export function answerFact(studio: Studio, factId: string, said: Said, note?: string): void {
  const { liveMe: author } = studio
  const on = { commentId: crypto.randomUUID(), anchorId: crypto.randomUUID(), now: new Date().toISOString(), ...(author && { author }) }
  studio.changeProject((project) => changeFact(project, factId, (fact) => withCommentsOf(fact, withAnswer(pageOfFact(fact), { said, on: { page: true }, ...(note && { note }) }, on))))
}
