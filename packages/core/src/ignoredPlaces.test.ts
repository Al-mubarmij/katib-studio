import { describe, expect, it } from 'vitest'
import type { Section, StudioDocument } from './document'
import { duplicateDocument } from './duplicateDocument'
import { canSayNow, factChanges, findFacts, shownAt, type FactPlace } from './factPlaces'
import { holdersOfFact } from './factHolders'
import { dismissalKey, dismissFinding, partitionDismissedFindings } from './findingDismissals'
import { outPage, withHandOver } from './handOver'
import { ignorePlace, restorePlace } from './ignoredPlaces'
import { conditionsMissing } from './owes'
import type { Project } from './project'
import { linkToFact, newFact, sayFact, settleFact, type Fact } from './projectFacts'
import { changePage, finderFor, placesIn, searchedPage, undone } from './projectPlaces'

const T = (day: number) => `2026-03-${String(day).padStart(2, '0')}T09:00:00.000Z`
const was = sayFact(newFact('89 ريالًا', 'ar', { id: 'price', now: T(1), wordingId: 'p1' }), 'en', '89 riyals', { id: 'p2', now: T(1) })
const price = sayFact(sayFact(was, 'ar', '109 ريالات', { id: 'p3', now: T(8) }), 'en', '109 riyals', { id: 'p4', now: T(8) })
const list: Fact = { ...newFact('89 riyals', 'en', { id: 'list', now: T(9), wordingId: 'l1' }), name: 'The waiting list’s price' }

const page = (...bodies: string[]): StudioDocument =>
  ({ id: 'email-3', title: 'Email 3', formatId: 'f', status: 'draft', createdAt: T(1), updatedAt: T(1), sections: bodies.map((body, i): Section => ({ id: `s${i}`, title: '', body })) }) as StudioDocument
const LETTER = 'Hello {name},\n\nWe told you 89 riyals a month. A new subscriber now pays 89 riyals, and you do not.'
const placesOf = (doc: StudioDocument, ...facts: Fact[]) => findFacts(searchedPage(doc), facts)
const old = (doc: StudioDocument, fact = price) => placesOf(doc, fact).filter((one) => one.old)
const waits = (doc: StudioDocument, fact = price) => old(doc, fact).filter((one) => !one.ignored).map(({ line, at }) => line.slice(0, at))
const ignore = (doc: StudioDocument, place: FactPlace) => ignorePlace(doc, place.fact.id, shownAt(place))
const write = (doc: StudioDocument, change: (body: string) => string): StudioDocument => ({ ...doc, sections: doc.sections.map((section) => ({ ...section, body: change(section.body) })) })
const mend = (doc: StudioDocument, fact = price) => changePage(doc, { id: doc.id, texts: factChanges(old(doc, fact).filter((one) => !one.ignored && canSayNow(one))) })

describe('a place that says the old words on purpose (ADR 0259 point 5)', () => {
  const letter = page(LETTER)
  const said = ignore(letter, old(letter)[0]!)
  it('is that place alone, and is taken back', () => {
    expect(old(letter)).toHaveLength(2)
    expect(waits(said)).toEqual(['We told you 89 riyals a month. A new subscriber now pays '])
    expect(ignore(said, old(said)[0]!)).toBe(said)
    expect(restorePlace(said, 'price', shownAt(old(said)[0]!))).toEqual(letter)
  })
  it('stays through a change elsewhere on the page, and is asked again once its own sentence is written again', () => {
    expect(waits(write(said, (body) => body.replace('Hello', 'Good morning')))).toHaveLength(1)
    expect(waits(write(said, (body) => `The coffee is on its way.\n\n${body}`))).toHaveLength(1)
    expect(waits(write(said, (body) => body.replace('We told you', 'It is still')))).toHaveLength(2)
    expect(waits(write(said, (body) => body.replace('89 riyals a month', '89 riyals a week')))).toHaveLength(2)
  })
  it('a price on a line of its own is known by the lines round it', () => {
    const table = page('What you pay, as we told you\n89 riyals\nFor somebody new\n89 riyals')
    const one = ignore(table, old(table)[0]!)
    expect(old(one).map(({ ignored }) => ignored)).toEqual([true, undefined])
    expect(old(write(one, (body) => body.replace('What you pay, as we told you', 'What everybody pays'))).some(({ ignored }) => ignored)).toBe(false)
  })
  it('stays when the fact is said in a third way, and is not another fact’s', () => {
    const third = sayFact(price, 'en', '119 riyals', { id: 'p5', now: T(12) })
    expect(waits(said, third)).toHaveLength(1)
    const other = sayFact(list, 'en', '79 riyals', { id: 'l2', now: T(12) })
    expect(waits(said, other)).toHaveLength(2)
  })
  it('stands on as Replace all changes the words beside it, twice over, and as that is taken back', () => {
    const beside = page('We told you 89 riyals. It is 89 riyals now.')
    const kept = ignore(beside, old(beside)[0]!)
    const { held, done } = mend(kept)
    expect(held.sections[0]!.body).toBe('We told you 89 riyals. It is 109 riyals now.')
    expect(waits(held)).toEqual([])
    expect(mend(held).held).toBe(held)
    expect(changePage(held, undone(done)).held).toEqual(kept)
  })
  it('keeps every check’s Ignore beside a change of the studio’s', () => {
    const finding = { check: 'filler', label: '', message: '', sectionId: 's0', sectionTitle: '', snippet: '', at: { start: 0, end: 4 } } as const
    const doc = dismissFinding(page('Just 89 riyals.'), finding, 'instance')
    expect(partitionDismissedFindings(mend(doc).held, [finding]).dismissed).toHaveLength(1)
  })
  it('is what Find in project knows of it', () => {
    const found = placesIn(searchedPage(said), finderFor('89')!, null)
    expect(found.map(({ ignored }) => ignored)).toEqual([true, undefined])
  })
  it('goes with the page into a copy, in a heading and a translation too', () => {
    const letter = page(LETTER)
    const doc = { ...letter, sections: [{ ...letter.sections[0]!, title: 'From 89 riyals' }], translations: [{ id: 't', language: 'fr', sections: { s0: 'Nous avions dit 89 riyals.' } }] } as unknown as StudioDocument
    const all = old(doc).reduce(ignore, doc)
    expect(all.dismissedFindings).toHaveLength(4)
    const copy = duplicateDocument(all, { now: T(10), id: 'copy', sectionId: () => 'copied' })
    expect(copy.sections[0]!.id).not.toBe('s0')
    expect(waits(copy)).toEqual([])
  })
  it('is no old price of somebody who was given the page', () => {
    const project = withHandOver({ id: 'p', title: '', documentIds: [], createdAt: '', updatedAt: '' } as unknown as Project, { id: 'h', at: T(5), for: 'Sara', items: [], language: 'en' }, [
      outPage('email-3', 'Email 3', 'en', letter.sections.map(({ id, body }) => ({ id, label: '', words: body.trim() }))),
    ])
    expect(holdersOfFact(project, price, [price])[0]!.places).toBe(2)
    expect(holdersOfFact(project, price, [price], () => said.dismissedFindings)[0]!.places).toBe(1)
  })
})

describe('two facts with one number', () => {
  const both = [price, list]
  const names = (doc: StudioDocument, before?: (moment: string) => boolean) => findFacts(searchedPage(doc), both, before).map(({ fact }) => fact.id)
  const doc = page('The box is 89 riyals.')
  const link = (text: StudioDocument, words: string, id: string) => {
    const start = text.sections[0]!.body.indexOf(words)
    return linkToFact(text, { sectionId: 's0', start, end: start + words.length }, id, { id: `l${id}`, now: T(10) })
  }
  it('has both where nothing tells them apart, and the linked one where the writer did', () => {
    expect(names(doc).sort()).toEqual(['list', 'price'])
    expect(names(link(doc, '89 riyals', 'list'))).toEqual(['list'])
    expect(names(link(doc, '89', 'price'))).toEqual(['price'])
  })
  it('is only the linked one’s where that fact writes itself another way', () => {
    const words: Fact = newFact('The founding price', 'en', { id: 'founding', now: T(2), wordingId: 'f1' })
    const linked = link(doc, '89 riyals', 'founding')
    expect(findFacts(searchedPage(linked), [...both, words]).map(({ fact }) => fact.id)).toEqual(['founding'])
    // A fact that is no more is no reason.
    expect(names(linked).sort()).toEqual(['list', 'price'])
  })
  it('a longer passage linked to one fact still says another', () => {
    const stop: Fact = newFact('Cancel any time', 'en', { id: 'stop', now: T(2), wordingId: 's1' })
    const linked = linkToFact(page('Leave whenever you like, and pay 89 riyals.'), { sectionId: 's0', start: 0, end: 42 }, 'stop', { id: 'l', now: T(3) })
    expect(findFacts(searchedPage(linked), [price, stop]).map(({ fact }) => fact.id).sort()).toEqual(['price', 'stop'])
  })
  it('what went out before the second was ever said is not the second’s', () => {
    expect(names(doc, (moment) => moment < T(8))).toEqual(['price'])
    expect(names(doc, (moment) => moment < T(10)).sort()).toEqual(['list', 'price'])
    // Both were written down after it went, and nothing tells them apart.
    expect(names(doc, () => false).sort()).toEqual(['list', 'price'])
  })
})

describe('a condition, asked for where the fact is said (ADR 0259 point 6)', () => {
  const taxed: Fact = { ...price, condition: 'شامل الضريبة\ntax included' }
  const asked = (doc: StudioDocument, fact = taxed) => conditionsMissing(doc, placesOf(doc, fact)).map(({ snippet, sectionId }) => `${sectionId} ${snippet}`)
  it('in the language it is said in, and there', () => {
    expect(asked(page('السعر 109 ريالات شهريًا، شامل الضريبة.', 'Fresh coffee at your door, roasted in the week you drink it.'))).toEqual([])
    expect(asked(page('السعر 109 ريالات شهريًا.', 'Fresh coffee at your door, roasted in the week you drink it.'))).toEqual(['s0 شامل الضريبة'])
    expect(asked(page('السعر 109 ريالات شهريًا.', 'It is 109 riyals a month, for the box and the bag it comes in.'))).toEqual(['s0 شامل الضريبة', 's1 tax included'])
  })
  it('of a line of figures, in the language round it', () => {
    expect(asked(page('قائمة الأسعار\n109'))).toEqual(['s0 شامل الضريبة'])
    expect(asked(page('109', 'The prices of this shop'))).toEqual(['s0 tax included'])
  })
  it('not of a translation, of a fact ruled out, or of words that stand on purpose', () => {
    expect(asked({ ...page('Coffee.'), translations: [{ id: 't', language: 'ar', sections: { s0: '109 ريالات' } }] } as unknown as StudioDocument)).toEqual([])
    expect(asked(page('109 riyals'), settleFact(taxed, 'overruled', { on: '2026-03-10', now: T(10) }))).toEqual([])
    const doc = page('We told you 89 riyals.')
    expect(asked(doc)).toHaveLength(1)
    expect(asked(ignore(doc, old(doc)[0]!))).toEqual([])
  })
  it('once Ignored, never again on that page, whatever the price or the words round it become', () => {
    const doc = page('Paid: 89 riyals. We roast it on Wednesday.')
    const [finding] = conditionsMissing(doc, placesOf(doc, taxed))
    const done = dismissFinding(doc, finding!, 'class')
    expect(done.dismissedFindings!.map(dismissalKey)).toHaveLength(1)
    const later = write(mend(done).held, (body) => `Thank you.\n${body.replace('Paid', 'You have paid')}`)
    expect(later.sections[0]!.body).toContain('109')
    expect(partitionDismissedFindings(later, conditionsMissing(later, placesOf(later, taxed))).kept).toEqual([])
  })
})
