import { describe, expect, it } from 'vitest'
import { withAnswer } from './answers'
import { catchUp, withQuestion } from './catchUp'
import { goneMaterials, withoutMaterials } from './deleteForGood'
import { updateSection, type StudioDocument } from './document'
import { findFacts, factsOnPage } from './factPlaces'
import { addFact, askAboutFact, askedOfFact, changedSinceRuled, changeFact, earlierOf, factLinksOf, forgetWording, linkIsRight, linkToFact, nameOfFact, newFact, pageOfFact, readFact, removeFact, sayFact, setFactField, settleFact, unlinkFact, withCommentsOf, wordingOf, type Fact } from './projectFacts'
import { languageOfWords } from './passageLanguage'
import { parseKtb, serializeKtb, validateKtbAggregate } from './ktb'
import type { KtbBundle } from './ktbFormat'
import type { Project } from './project'
import { mayWriteRecord } from './sharedProject/collections'
import { collectionsView, projectChanges, readProject, type RecordsView } from './sharedProject/read'
import { RecordsStore, type RecordOp } from './sharedProject/records'
import { projectRecords } from './sharedProject/seed'
import { BEFORE, projectFromBefore } from './testSupport/projectFromBefore'

const AT = '2026-02-10T09:00:00.000Z'
const LATER = '2026-03-11T16:30:00.000Z'
const price = (): Fact => sayFact(newFact('89 ريالًا', 'ar', { id: 'price', now: AT, wordingId: 'w1' }), 'en', '89 riyals', { id: 'w2', now: AT })
const page = (body: string): StudioDocument => ({ id: 'd', title: 'Page', formatId: '', status: 'draft', createdAt: AT, updatedAt: AT, sections: [{ id: 's', title: '', body }] })

describe('a fact', () => {
  it('is kept in the language of its words, and digits alone in the one asked for', () => {
    expect(languageOfWords('89')).toBeNull()
    expect(wordingOf(newFact('  89\n ', 'ar', { id: 'f', now: AT, wordingId: 'w' }), 'ar')).toBe('89')
    expect(wordingOf(newFact('Cancel any time', 'ar', { id: 'f', now: AT, wordingId: 'w' }), 'en')).toBe('Cancel any time')
    expect(nameOfFact({ ...price(), name: 'The price' })).toBe('The price')
    expect(nameOfFact(price())).toBe('89 riyals')
  })

  it('keeps every way it was said, with until when; the same words again are not among them', () => {
    const changed = sayFact(price(), 'ar', '109 ريالات', { id: 'w3', now: LATER })
    expect(wordingOf(changed, 'ar')).toBe('109 ريالات')
    expect(earlierOf(changed)).toMatchObject([{ words: '89 ريالًا', until: LATER, now: false }])
    expect(sayFact(changed, 'ar', ' 109  ريالات', { id: 'w4', now: LATER })).toBe(changed)
    // A clock that is behind does not put the change under what it replaces.
    expect(wordingOf(sayFact(changed, 'ar', '99 ريالًا', { id: 'w5', now: AT }), 'ar')).toBe('99 ريالًا')
    expect(earlierOf(forgetWording(changed, 'w1'))).toEqual([])
    const back = sayFact(changed, 'ar', '89 ريالًا', { id: 'w6', now: '2026-03-12T00:00:00.000Z' })
    expect(earlierOf(back).map(({ words }) => words)).toEqual(['109 ريالات'])
    expect(wordingOf(sayFact(price(), 'en', '', { id: 'w7', now: LATER }), 'en')).toBe('')
  })

  it('says who settled it, when and why, and for another ruling says it anew', () => {
    const settled = setFactField(settleFact(price(), 'settled', { by: 'لينا', on: '2026-02-10', now: AT }), 'why', 'Hala chose it')
    expect(settled).toMatchObject({ state: 'settled', settledBy: 'لينا', on: '2026-02-10', why: 'Hala chose it' })
    expect(settleFact(settled, 'overruled', { by: 'Tareq', on: '2026-03-11', now: LATER })).toEqual({ ...price(), state: 'overruled', settledBy: 'Tareq', on: '2026-03-11', ruledAt: LATER })
    expect(settleFact(settled, undefined, { on: '2026-03-11', now: LATER })).toEqual(price())
    expect('why' in setFactField(settled, 'why', ' ')).toBe(false)
  })

  it('is not as it was settled once it is said in other words, until it is again or is settled anew', () => {
    const day = (at: string) => at.slice(0, 10)
    const settled = settleFact(price(), 'settled', { by: 'Tareq', on: '2026-02-10', now: '2026-02-10T10:00:00.000Z' })
    expect(changedSinceRuled(settled, day)).toBe(false)
    // The same day is late enough.
    const changed = sayFact(settled, 'en', '109 riyals', { id: 'w3', now: '2026-02-10T11:00:00.000Z' })
    expect(changedSinceRuled(changed, day)).toBe(true)
    expect(changedSinceRuled(sayFact(changed, 'en', '89 riyals', { id: 'w4', now: LATER }), day)).toBe(false)
    expect(changedSinceRuled(settleFact(changed, 'overruled', { on: '2026-03-11', now: LATER }), day)).toBe(false)
    expect(changedSinceRuled(sayFact(price(), 'en', '109 riyals', { id: 'w3', now: LATER }), day)).toBe(false)
    // A ruling from before its moment was kept, and one whose day is given by hand, go by the day.
    const { ruledAt: _moment, ...before } = settled
    expect(changedSinceRuled(before, day)).toBe(false)
    expect(changedSinceRuled(sayFact(before, 'ar', '109 ريالات', { id: 'w3', now: LATER }), day)).toBe(true)
    expect(setFactField(changed, 'on', '2026-02-09')).not.toHaveProperty('ruledAt')
    // A language it is said in for the first time changes nothing that was settled.
    const one = settleFact(newFact('89 riyals', 'en', { id: 'p', now: AT, wordingId: 'w1' }), 'settled', { on: '2026-02-10', now: AT })
    expect(changedSinceRuled(sayFact(one, 'ar', '89 ريالًا', { id: 'w2', now: LATER }), day)).toBe(false)
  })

  it('is asked about, waits in Catch up, and is answered by being settled or by a yes', () => {
    const lina = { id: 'lina', name: 'Lina' }
    const asked = askAboutFact(price(), { for: lina, by: '2026-02-12' }, { id: 'q', now: AT, author: { id: 'noura', name: 'Noura' } })
    const read = (fact: Fact, id: string) => catchUp([{ page: pageOfFact(fact), suggestions: [] }], { id, edits: true })
    expect(read(asked, 'lina').forYou).toMatchObject([{ kind: 'question', pageId: 'price' }])
    expect(read(asked, 'noura').fromOthers).toHaveLength(1)
    // Asked of somebody else: one question, not two.
    expect(askAboutFact(asked, { for: { id: 'tareq', name: 'Tareq' } }, { id: 'q2', now: LATER }).comments).toHaveLength(1)
    expect(askAboutFact(asked, {}, { id: 'q3', now: LATER })).toEqual(price())
    const settled = settleFact(asked, 'settled', { by: 'Lina', on: '2026-02-11', now: LATER })
    expect(askedOfFact(settled)).toBeNull()
    expect(read(settled, 'lina').forYou).toEqual([])
    const yes = withCommentsOf(asked, withAnswer(pageOfFact(asked), { said: 'approved', on: { page: true } }, { commentId: 'y', anchorId: 'ya', now: LATER, author: lina }))
    expect(read(yes, 'lina').forYou).toEqual([])
    // Catch up's own changes of a question go onto it too.
    expect(withCommentsOf(asked, withQuestion(pageOfFact(asked), 'q', { state: 'resolved', now: LATER } as never)).comments).toHaveLength(1)
  })

  it('leaves the project as it was where nothing changed, and takes itself off', () => {
    const project = addFact({ facts: undefined } as { facts?: Fact[] }, price())
    expect(changeFact(project, 'price', (fact) => fact)).toBe(project)
    expect(changeFact(project, 'none', () => price())).toBe(project)
    expect(removeFact(project, 'price')).toEqual({})
  })
})

describe('a passage linked to a fact', () => {
  const linked = linkToFact(page('أقل من 3 ريالات للفنجان.\nوالتوصيل علينا.'), { sectionId: 's', start: 0, end: 23 }, 'price', { id: 'l', now: AT })
  it('follows its words as the page is written, and is behind once the fact is said another way', () => {
    const typed = updateSection(linked, 's', { body: 'اليوم أقل من 3 ريالات للفنجان.\nوالتوصيل علينا.' })
    expect(factLinksOf(typed.sections[0]!)).toMatchObject([{ fact: 'price', start: 6, end: 29 }])
    const [place] = findFacts({ id: 'd', doc: typed, texts: [{ kind: 'words', sectionId: 's', path: ['sections', { id: 's' }, 'body'], text: typed.sections[0]!.body }] } as never, [price()])
    expect(place).toMatchObject({ link: 'l', old: false })
    const changed = sayFact(price(), 'ar', '109 ريالات', { id: 'w3', now: LATER })
    expect(factsOnPage(typed, [changed])).toMatchObject([{ link: 'l', old: true }])
    expect(factsOnPage(linkIsRight(typed, 'l', '2026-03-12T00:00:00.000Z'), [changed])).toMatchObject([{ link: 'l', old: false }])
    expect(unlinkFact(typed, 'l').sections[0]).not.toHaveProperty('fact:l')
    expect(linkToFact(linked, { sectionId: 's', start: 4, end: 10 }, 'price', { id: 'again', now: AT })).toBe(linked)
  })
  it('of a fact that was deleted shows nothing and harms nothing, and is there again when the fact is', () => {
    expect(factsOnPage(linked, [])).toEqual([])
    expect(factsOnPage(linked, [price()])).toHaveLength(1)
  })
})

/** A project on the account with one fact, and two people's copies of it. */
function shared(facts: Fact[]) {
  const { project, documents } = projectFromBefore('ar', 'campaign', ['newsletter', 'newsletter', 'newsletter'])
  const start = { project: { ...project, facts }, documents, takes: {}, cuts: {}, savedLines: [] }
  const store = new RecordsStore()
  store.restore({ collections: projectRecords(start as never) })
  const view: RecordsView = { record: (collection, id) => store.get(collection, id), recordIds: (collection) => store.ids(collection) }
  let key = 0
  return {
    start: start.project as Project,
    view,
    collections: projectRecords(start as never),
    changes: (after: Project, from: Project) => projectChanges(view, after, () => `k${(key += 1)}`, from),
    apply: (ops: readonly RecordOp[]) => ops.forEach((op) => store.apply(op)),
    read: () => readProject(view)!.facts,
  }
}

describe('a fact in a shared project', () => {
  const lina = { id: 'lina', name: 'Lina' }
  const full = askAboutFact({ ...price(), condition: 'قبل ظهر الثلاثاء', source: 'اتصال هالة' }, { for: lina }, { id: 'q', now: AT })

  it('is read back as it was sent, its comments among the project’s with the fact’s name and no page’s', () => {
    const one = shared([full, { ...price(), id: 'second', createdAt: LATER }])
    expect(readProject(collectionsView(one.collections))!.facts).toEqual([full, { ...price(), id: 'second', createdAt: LATER }])
    expect(one.collections.comments!['fact:q']).toMatchObject({ factId: 'price' })
    expect(one.collections.comments!['fact:q']).not.toHaveProperty('documentId')
    expect(one.changes(one.start, one.start)).toEqual([])
  })

  it('changed by two at once, and by one who was away, keeps what each of them wrote', () => {
    const one = shared([price()])
    const { start } = one
    // From the same fact, neither having heard of the other; the second was offline since the morning.
    const mine = changeFact(start, 'price', (fact) => setFactField(sayFact(fact, 'ar', '109 ريالات', { id: 'mine', now: LATER }), 'why', 'هالة رفعته'))
    const theirs = changeFact(start, 'price', (fact) => setFactField(sayFact(fact, 'ar', '99 ريالًا', { id: 'theirs', now: '2026-03-11T08:00:00.000Z' }), 'condition', 'في الرياض'))
    one.apply(one.changes(mine, start))
    one.apply(one.changes(theirs, start))
    const [fact] = one.read()!
    expect(wordingOf(fact!, 'ar')).toBe('109 ريالات')
    expect(earlierOf(fact!).map(({ words }) => words)).toEqual(['99 ريالًا', '89 ريالًا'])
    expect(fact).toMatchObject({ why: 'هالة رفعته', condition: 'في الرياض' })
  })

  it('one deleted while somebody changes it stays deleted; one each adds are both there', () => {
    const one = shared([price()])
    const { start } = one
    one.apply(one.changes(addFact(start, { ...price(), id: 'mine' }), start))
    one.apply(one.changes(addFact(start, { ...price(), id: 'theirs' }), start))
    expect(one.read()!.map(({ id }) => id).sort()).toEqual(['mine', 'price', 'theirs'])
    const changed = one.changes(changeFact(start, 'price', (fact) => setFactField(fact, 'why', 'x')), start)
    one.apply(one.changes(removeFact(start, 'price'), start))
    one.apply(changed)
    expect(one.read()!.map(({ id }) => id).sort()).toEqual(['mine', 'theirs'])
  })

  it('a commenter answers about it and may not change it; a viewer does neither', () => {
    const one = shared([price()])
    const answer = (who: { id: string; name: string }) =>
      one.changes(changeFact(one.start, 'price', (fact) => withCommentsOf(fact, withAnswer(pageOfFact(fact), { said: 'approved', on: { page: true } }, { commentId: 'y', anchorId: 'ya', now: AT, author: who }))), one.start)
    const [op, ...rest] = answer(lina)
    expect(rest).toEqual([])
    expect(op).toMatchObject({ collection: 'comments', id: 'fact:k1' })
    const may = (role: 'commenter' | 'viewer' | 'editor', id: string, change: RecordOp) => mayWriteRecord(role, id, change, one.view.record(change.collection, change.id))
    expect(may('commenter', 'lina', op!)).toBe(true)
    expect(may('commenter', 'tareq', op!)).toBe(false)
    expect(may('viewer', 'lina', op!)).toBe(false)
    const [change] = one.changes(changeFact(one.start, 'price', (fact) => setFactField(fact, 'why', 'x')), one.start)
    expect(change).toMatchObject({ collection: 'facts' })
    expect(['commenter', 'viewer', 'editor'].map((role) => may(role as 'editor', 'lina', change!))).toEqual([false, false, true])
  })
})

describe('a fact in a file, and a proof deleted for good', () => {
  const file = (facts: unknown): KtbBundle => {
    const { project, documents } = projectFromBefore('ar', 'campaign', ['newsletter', 'newsletter', 'newsletter'])
    return { ktbFormatVersion: 1, app: 'katib-studio', appVersion: 'test', project: { ...project, facts } as Project, documents, materials: structuredClone(project.sharedMaterials), versions: {}, cuts: {}, takes: {}, savedLines: [] }
  }
  const read = (facts: unknown) => validateKtbAggregate(parseKtb(serializeKtb(file(facts)))).project.facts
  it('comes back whole; what cannot be read is left out and the file still opens', () => {
    const whole = askAboutFact({ ...price(), condition: BEFORE.ar.keyword }, { by: '2026-03-01' }, { id: 'q', now: AT })
    expect(read([whole])).toEqual([whole])
    expect(read([whole, null, { id: 4 }, { ...price(), id: 'b', comments: [{ id: 3 }], proof: 'x' }])).toEqual([whole, { ...price(), id: 'b' }])
    expect(read('nothing')).toBeUndefined()
    expect(readFact({})).toBeNull()
  })
  it('a material deleted for good takes the words it proves with, and leaves the fact', () => {
    const proof = { id: 'p', materialId: 'm', start: 0, end: 3, quote: 'one', prefix: '', suffix: '', state: 'attached' as const }
    const gone = goneMaterials([{ id: 'm' }])
    expect(withoutMaterials({ facts: [{ ...price(), proof }] }, gone)).toEqual({ facts: [price()] })
  })
})
