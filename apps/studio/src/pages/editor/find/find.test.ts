/**
 * The list of Find in project (ADR 0258 point 13): its groups, what a place is called, which boxes are
 * ticked, and what somebody has to make again. The views are walked in `e2e/findInProject.spec.ts`.
 */
import { describe, expect, it } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { findFacts, shownAt } from '@katib/core/factPlaces'
import { ignorePlace } from '@katib/core/ignoredPlaces'
import { dayWordsIn } from '@katib/core/posts'
import { newFact, sayFact } from '@katib/core/projectFacts'
import { changesAt, finderFor, placesIn, putAt, searchedBrief, searchedCuts, searchedMaterials, searchedPage, withCapitals, type Place } from '@katib/core/projectPlaces'
import { formatFor } from '@katib/packs'
import { priceRecords } from '../../../../e2e/priceNight'
import type { Cut } from '@/shared/persistence/cutsStore'
import { EVERY, isTicked, madeAgain, NONE, placesOn, withTick } from './looking'
import { notRenamed, renameWith } from '../terms/passedByRename'
import { againRows, groupsOf, NOT_CHANGED, type Known } from './placeRows'

const { documents } = priceRecords('ar')
const known = (pages: readonly StudioDocument[] = documents): Known => ({ pages: new Map(pages.map((page) => [page.id, page])), days: dayWordsIn('en', null), brief: 'Brief', field: (id) => (id === 'mandatories' ? 'Must say' : undefined), note: undefined, cut: ({ text }) => ({ id: 'k', cutAt: new Date(Date.now() - 86_400_000).toISOString(), title: text.of }) as Cut })
const finder = finderFor('89')!
const found = (pages: readonly StudioDocument[] = documents): Place[] => [...placesIn(searchedBrief({ mandatories: '89' }), finder, null), ...pages.flatMap((page) => placesIn(searchedPage(page), finder, formatFor(page.formatId))), ...placesIn(searchedMaterials(pages.flatMap(({ materials = [] }) => materials)), finder, null), ...placesIn(searchedCuts('email', [{ id: 'k', title: 'العنوان', section: { body: 'بـ89 ريالًا' } }]), finder, null)]
const groups = groupsOf(found(), known())
const group = (id: string) => groups.find((one) => one.id === id)!.rows
const where = (id: string, page: string) => group(id).filter(({ place }) => place.pageId === page).map(({ where: is, row }) => [is, row].filter(Boolean).join(', '))

describe('the places of a project, in their groups', () => {
  it('waiting apart from published, a page with no stage under its own name, then the materials and the cuts', () => {
    expect(groups.map(({ id, name }) => [id, name])).toEqual([
      ['waiting', 'Waiting'], ['brief', 'Brief'], ['message', 'الرسالة'], ['email', 'رسالة الثلاثاء'], ['ad', 'إعلان البحث'], ['out Published', 'Published'], ['materials', 'Materials'], ['cuts', 'Cuts'],
    ])
    expect([...new Set(group('waiting').map(({ place }) => place.pageId))]).toEqual(['tomorrow', 'why', 'film', 'week', 'boxes', 'cup'])
  })
  it('each says what its words are, or what they are made into, and who makes it', () => {
    expect(where('waiting', 'tomorrow')).toEqual(['Caption', 'Caption', 'Comment, Reem'])
    expect(where('waiting', 'why')).toEqual(['Point 4'])
    expect(where('waiting', 'film')).toEqual(['Seen in the film, shot 2', 'On screen in the film, shot 2', 'Said in the film, shot 2'])
    expect(where('waiting', 'week')).toEqual(['In the picture, slide 6'])
    expect(where('waiting', 'cup')).toEqual(['Linked to it in Materials'])
    expect(where('out Published', 'old')).toEqual(['In the picture, slide 5'])
    expect(group('waiting').flatMap(({ by }) => by ?? [])).toEqual([...Array<string>(3).fill('Filmed by \u2068Tareq\u2069'), 'Picture by \u2068Dana\u2069'])
  })
  it('a page is told by where it goes, its day and its stage; one that is out by its hour too', () => {
    expect(group('waiting')[0]!.facts).toEqual(['Instagram · Post', 'Sat Mar 13', 'Approved'])
    expect(group('out Published')[0]!.facts).toEqual(['Instagram · Carousel', 'Mon Mar 8, 20:00'])
  })
  it('a cut is told by the page it came from and when; a material needs no more than its name', () => {
    expect(group('cuts').map(({ name, facts, where: is }) => [name, facts, is])).toEqual([['العنوان', ['رسالة الثلاثاء', 'Cut yesterday'], '']])
    expect(group('materials').map(({ facts }) => facts)).toEqual([[]])
  })
  it('what is out, a comment and a material have no box', () => {
    expect(groups.flatMap(({ rows }) => rows).filter(({ can }) => !can).map(({ place }) => `${place.pageId} ${place.text.kind}`)).toEqual(['tomorrow comment', 'old words', 'the-materials material', 'email cut'])
  })
})

describe('what a change passes over (ADR 0259 point 8)', () => {
  const page = (id: string, formatId: string, title: string, body: string, more: Partial<StudioDocument> = {}): StudioDocument =>
    ({ id, formatId, title, status: 'draft', notes: '', materials: [], promises: [], createdAt: '', updatedAt: '', sections: [{ id: `${id}-1`, role: 'body', title: 'Body', body }], ...more })
  const pages = [
    page('ad', 'format.google-search-ad', 'Search ads', '89 Riyals a Month, All In'),
    page('two', 'format.newsletter', 'Email 2', 'It is 89 riyals a month, all in.', { episodeStage: 'sent', day: '2027-03-07' }),
    page('three', 'format.newsletter', 'Email 3', 'Now 89 riyals a month, all in.'),
  ]
  const words = finderFor('89 riyals a month, all in')!
  const places = withCapitals(pages.flatMap((one) => placesIn(searchedPage(one), words, formatFor(one.formatId))), words)
  const told = (of: ReturnType<typeof groupsOf>) => of.filter(({ id }) => id === NOT_CHANGED).flatMap(({ rows }) => rows.map(({ name, where: why, can }) => [name, why, can]))
  it('other capitals can be ticked, and an email that was sent only opened, each with why', () => {
    expect(told(groupsOf(places, known(pages), { passing: true }))).toEqual([['Search ads', 'Other capitals', true], ['Email 2', 'Sent, Sunday, March 7', false]])
    expect(places.map((place) => isTicked(EVERY, place))).toEqual([false, true, true])
    expect(putAt(places[0]!, words, '109 riyals a month, all in', {})).toBe('109 Riyals a Month, All In')
  })
  it('words ignored as a fact’s have no tick, say so, and may still be ticked', () => {
    const now = '2027-03-01T09:00:00.000Z'
    const price = sayFact(newFact('89 riyals', 'en', { id: 'price', now, wordingId: 'w1' }), 'en', '109 riyals', { id: 'w2', now })
    const email = pages[2]!
    const place = findFacts(searchedPage(email), [price])[0]!
    const after = [pages[0]!, ignorePlace(email, 'price', shownAt(place))]
    const all = after.flatMap((one) => placesIn(searchedPage(one), words, formatFor(one.formatId)))
    expect(told(groupsOf(all, known(after), { passing: true }))).toContainEqual(['Email 3', 'Ignored', true])
    const at = all.find(({ pageId }) => pageId === 'three')!
    expect([isTicked(EVERY, at), isTicked(withTick(EVERY, [at], true), at)]).toEqual([false, true])
  })
  it('a page marked Final is not ticked, says so, and may still be; one with a stage goes by its stage', () => {
    const final = pages.map((one) => ({ ...one, status: 'final' as const }))
    const waits = page('four', 'format.instagram-post', 'Post', '89 riyals a month, all in.', { status: 'final', episodeStage: 'approved' })
    const all = [...final, waits].flatMap((one) => placesOn(one, words))
    expect(told(groupsOf(all, known([...final, waits]), { passing: true }))).toEqual([['Search ads', 'Final', true], ['Email 3', 'Final', true], ['Email 2', 'Sent, Sunday, March 7', false]])
    const [ad, two, three, four] = all as [Place, Place, Place, Place]
    expect([ad, two, three, four].map((place) => isTicked(EVERY, place))).toEqual([false, true, false, true])
    expect(isTicked(withTick(EVERY, [three], true), three)).toBe(true)
  })
  it('stands in the order of the tree inside each reason, whatever order they were found in', () => {
    const sent = pages.map((one) => ({ ...one, episodeStage: 'sent' }))
    const all = [...sent].reverse().flatMap((one) => placesIn(searchedPage(one), words, formatFor(one.formatId)))
    expect(told(groupsOf(all, known(sent), { passing: true })).map(([name]) => name)).toEqual(['Email 2', 'Email 3'])
  })
  it('is there only once there are words to put there, and never with nothing in it', () => {
    expect(told(groupsOf(places, known(pages)))).toEqual([])
    expect(groupsOf(places.slice(2), known(pages), { passing: true }).map(({ id }) => id)).toEqual(['three'])
  })
  it('a rename lists what it leaves, and changes what is ticked of it with the rest', () => {
    const brief = searchedBrief({ mandatories: 'The Starter Box' })
    const named = [
      page('a', 'format.newsletter', 'Starter Box', 'the Starter Box. THE STARTER BOX. A starter box.'),
      page('b', 'format.newsletter', 'Email', 'the Starter Box', { episodeStage: 'sent' }),
    ]
    const rows = notRenamed(named, brief, 'Starter Box', 'First Box', known(named))
    expect(rows.map(({ name, where: why, can }) => [name, why, can])).toEqual([['Starter Box', 'Other capitals', true], ['Starter Box', 'Other capitals', true], ['Email', 'Sent', false], ['Must say', 'Brief', false], ['Starter Box', 'Title', true]])
    const [after] = renameWith([{ document: named[0]!, title: '' }], 'Starter Box', 'First Box', rows.filter(({ can }) => can).map(({ place }) => place))
    expect([after!.document.title, after!.document.sections[0]!.body, after!.count]).toEqual(['First Box', 'the First Box. THE FIRST BOX. A First Box.', 4])
    // On a page marked Final it changes nothing but what is ticked there.
    const final = page('f', 'format.newsletter', 'Last', 'Starter Box and Starter Box', { status: 'final' })
    const kept = notRenamed([final], searchedBrief({}), 'Starter Box', 'First Box', known([final]))
    expect(kept.map(({ where: why, can }) => [why, can])).toEqual([['Final', true], ['Final', true]])
    const all = [{ document: final, title: 'Last' }, { document: page('g', 'format.newsletter', '', 'Starter Box'), title: '' }]
    expect(renameWith(all, 'Starter Box', 'First Box', [kept[1]!.place]).map(({ document }) => document.sections[0]!.body)).toEqual(['Starter Box and First Box', 'First Box'])
    // Where the new name holds the old one, a place that says the new one is not one it left.
    expect(notRenamed([page('c', 'format.newsletter', '', 'the Big Starter Box')], searchedBrief({}), 'Starter Box', 'Big Starter Box', known(named))).toEqual([])
  })
})

describe('the boxes', () => {
  const all = found()
  const inYear = all.find(({ inLonger }) => inLonger)!
  it('every place is ticked but one in a longer number, and one or a group is turned over', () => {
    expect(all.filter((place) => !isTicked(EVERY, place))).toEqual([inYear])
    const some = withTick(withTick(EVERY, [inYear], true), all.slice(0, 2), false)
    expect(all.filter((place) => !isTicked(some, place))).toEqual(all.slice(0, 2))
    expect(all.filter((place) => isTicked(withTick(NONE, [all[3]!], true), place))).toEqual([all[3]])
  })
})

it('what is made again is the line as it is now, in a picture or a film alone', () => {
  const done = documents.flatMap((page) => {
    const texts = changesAt(placesIn(searchedPage(page), finder, formatFor(page.formatId)).filter(({ pageId }) => pageId !== 'old'), (place) => putAt(place, finder, '109', {}))
    return texts.length > 0 ? [{ id: page.id, texts }] : []
  })
  const again = madeAgain(done, (id) => documents.find((page) => page.id === id))
  expect(again.map(({ pageId, line }) => [pageId, line])).toEqual([
    ['film', 'بطاقة عليها 109 فوق العلبة.'], ['film', '109 ريالات'], ['film', 'كلها بـ109 ريالات.'], ['week', 'اطلب قبل ظهر الثلاثاء. 109 ريالات في الشهر.'],
  ])
  expect(againRows(again, known()).map(({ name, row }) => [name, row]).at(-1)).toEqual(['من الأربعاء إلى الأحد', 'slide 6'])
  // A slide taken out since is not asked for.
  expect(againRows(again, known(documents.map((page) => (page.id === 'week' ? { ...page, sections: [] } : page)))).map(({ place }) => place.pageId)).toEqual(['film', 'film', 'film'])
})
