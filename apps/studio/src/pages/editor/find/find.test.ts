/**
 * The list of Find in project (ADR 0258 point 13): its groups, what a place is called, which boxes are
 * ticked, and what somebody has to make again. The views are walked in `e2e/findInProject.spec.ts`.
 */
import { describe, expect, it } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { dayWordsIn } from '@katib/core/posts'
import { changesAt, finderFor, placesIn, putAt, searchedBrief, searchedCuts, searchedMaterials, searchedPage, type Place } from '@katib/core/projectPlaces'
import { formatFor } from '@katib/packs'
import { priceRecords } from '../../../../e2e/priceNight'
import type { Cut } from '@/shared/persistence/cutsStore'
import { EVERY, isTicked, madeAgain, NONE, withTick } from './looking'
import { againRows, groupsOf, type Known } from './placeRows'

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
