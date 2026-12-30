/**
 * The words of the Campaign's tutorial, held to what they say of themselves: every line in the room it has, every
 * place found letter for letter, every fact where it is said to be, on each of the seven days it may be opened and
 * in every month of a year.
 */
import { capCount, type StudioDocument } from '@katib/core'
import { factsOnPage } from '@katib/core/factPlaces'
import { countMessage } from '@katib/core/phoneMessage'
import { addDays, weekdayOf, type Day } from '@katib/core/posts'
import { hashtagsIn } from '@katib/core/postText'
import { conditionsMissing } from '@katib/core/owes'
import type { Fact } from '@katib/core/projectFacts'
import { overRoom } from '@katib/core/room'
import { xCount } from '@katib/core/xCount'
import type { Format } from '@katib/core'
import { describe, expect, it } from 'vitest'
import * as campaign from '../campaignFormats'
import { CAMPAIGN_BRIEF_PROFILE, CAMPAIGN_PROJECT_TYPE } from '../campaign'
import * as formats from '../formats'
import { MATERIAL_KINDS } from '../materialKinds'
import * as posts from '../posts'
import { standsByHand } from '../projectTypes'
import {
  ALWAYS_PAST,
  ANSWERS,
  BRIEF,
  COMMENTS,
  CUTS,
  dayAt,
  DAY_NOTES,
  EARLIER,
  EMAIL_GAPS,
  FACTS,
  filled,
  FOLDERS,
  HANDED_OVER,
  isOut,
  LINKS,
  MATERIALS,
  OWED,
  openingFor,
  PAGES,
  REFUSALS,
  SAYS_IT_ON_PURPOSE,
  SET_ASIDE,
  TAKES,
  TERMS,
  UNTILS,
  wordsAt,
  type Moment,
  type Place,
  type TutorialPage,
  type TutorialPart,
} from './index'

const known = new Map<string, Format>()
for (const value of [...Object.values(campaign), ...Object.values(formats), ...Object.values(posts)].flat() as unknown[]) {
  const one = value as Partial<Format> | null
  if (one && typeof one === 'object' && typeof one.id === 'string' && one.id.startsWith('format.') && one.structureTemplate) known.set(one.id, one as Format)
}
const formatOf = (page: TutorialPage): Format => known.get(page.format)!

/** A project made on each day of a week, and that week in every month: the longest names of days are in it. */
const BIRTHS: readonly Day[] = Array.from({ length: 12 }, (_none, month) => `2027-${String(month + 1).padStart(2, '0')}-08`).flatMap((day) => Array.from({ length: 7 }, (_none, by) => addDays(day, by)))
const WEEK = BIRTHS.slice(0, 7)
const OPENINGS = [...new Set(BIRTHS.map(openingFor))]

const byId = new Map(PAGES.map((page) => [page.id, page]))
const partOf = (page: string, part: string): TutorialPart | undefined => byId.get(page)?.parts.find(({ id }) => id === part)
const nameOf = ({ page, part }: Pick<Place, 'page' | 'part'>) => `${page} › ${part}`
const all = PAGES.flatMap((page) => page.parts.map((part) => ({ page, part, name: `${page.id} › ${part.id}` })))
const wrong = <T>(list: readonly T[], isWrong: (one: T) => boolean, say: (one: T) => string): string[] => list.filter(isWrong).map(say)

const opening = OPENINGS[2]!
const document = (page: TutorialPage): StudioDocument =>
  ({ id: page.id, title: page.title, formatId: page.format, sections: page.parts.map(({ id, role, title, words }) => ({ id, role: role ?? null, title, body: filled(words, opening) })) }) as unknown as StudioDocument
const moment = ({ day, hour = '00:00' }: Moment): string => `${dayAt(opening, day)}T${hour}:00.000Z`
const facts: Fact[] = FACTS.map(({ id, name, wordings, condition, state }) => ({
  id,
  name,
  createdAt: moment({ day: -28 }),
  ...(condition && { condition }),
  ...(state && { state }),
  ...Object.fromEntries(wordings.map(({ language, words, since }, at) => [`wording:${id}-${at}`, { language, words: filled(words, opening), at: moment(since) }])),
}))

describe('the days', () => {
  it('opens on the Sunday that is 1 to 7 days after the birth', () => {
    for (const birth of BIRTHS) {
      const day = openingFor(birth)
      expect(weekdayOf(day)).toBe(0)
      expect([1, 2, 3, 4, 5, 6, 7]).toContain((Date.parse(day) - Date.parse(birth)) / 86_400_000)
    }
    expect(new Set(WEEK.map(weekdayOf)).size).toBe(7)
  })

  it('fills every marker, on each day it may be made', () => {
    const words = [
      ...all.flatMap(({ part }) => [part.words, part.english ?? '', part.meaning ?? '', part.note ?? '']),
      ...MATERIALS.map(({ body }) => body),
      ...FACTS.flatMap(({ wordings }) => wordings.map((one) => one.words)),
      ...COMMENTS.flatMap(({ words, on }) => [words, on.words]),
    ]
    for (const birth of BIRTHS) for (const one of words) expect(filled(one, openingFor(birth))).not.toMatch(/\[\[|\]\]|Invalid/u)
    expect(filled('[[0 day en]], [[17 date ar]], [[0 day ar]]', '2027-03-14')).toBe('Sunday 14 March, 31 مارس, الأحد 14 مارس')
  })

  it('has the first two emails and the first carousel out whoever opens it, and nothing of the opening', () => {
    for (const birth of BIRTHS) {
      for (const id of ['email-1-ar', 'email-1-en', 'email-2-ar', 'email-2-en', 'ig-shelf']) expect(isOut(byId.get(id)!, birth)).toBe(true)
      for (const page of PAGES) if ((page.day ?? -1) >= 0) expect(isOut(page, birth)).toBe(false)
    }
  })

  it('speaks of nothing as done that may still be to come', () => {
    const done = [...COMMENTS.flatMap(({ at, replies = [] }) => [at, ...replies.map((one) => one.at)]), ...ANSWERS.map(({ at }) => at), ...EARLIER.map(({ until }) => until), ...CUTS.map(({ at }) => at), ...REFUSALS.flatMap(({ at, over }) => (over ? [at, over] : [at])), HANDED_OVER.at, ...FACTS.flatMap(({ wordings }) => wordings.map(({ since }) => since))]
    expect(done.filter(({ day }) => day > ALWAYS_PAST)).toEqual([])
    for (const { asks, settled } of COMMENTS) if (asks && !settled) expect(asks.by).toBeGreaterThanOrEqual(-1)
  })

  it('names no year, no season of the year and no date of its own', () => {
    const months = 'January|February|March|April|June|July|August|September|October|November|December|يناير|فبراير|مارس|أبريل|مايو|يونيو|يوليو|أغسطس|سبتمبر|أكتوبر|نوفمبر|ديسمبر'
    const written = [...all.flatMap(({ part }) => [part.words, part.english ?? '', part.note ?? '']), ...COMMENTS.map(({ words }) => words), ...Object.values(BRIEF), ...Object.values(DAY_NOTES)].join('\n')
    expect(written.match(new RegExp(`20[2-9]\\d|Ramadan|رمضان|Eid|العيد|(?:${months})`, 'gu'))).toBeNull()
  })
})

describe('the pages', () => {
  it('are of formats the studio has, with parts those formats have', () => {
    for (const page of PAGES) {
      const format = formatOf(page)
      expect(format, page.format).toBeDefined()
      const roles = new Map(format.structureTemplate.map((role) => [role.role, role]))
      for (const { role } of page.parts) if (role) expect([...roles.keys()], `${page.id} ${role}`).toContain(role)
      for (const [role, { max }] of roles) {
        const many = page.parts.filter((part) => part.role === role).length
        if (max !== undefined && page.format !== 'format.profile') expect(many, `${page.id} ${role}`).toBeLessThanOrEqual(max)
      }
    }
  })

  it('stand in a folder there is, and one title is one page in a language', () => {
    expect(wrong(PAGES, ({ folder }) => folder !== null && !FOLDERS.some(({ id }) => id === folder), ({ id }) => id)).toEqual([])
    expect(wrong(FOLDERS, ({ id }) => !PAGES.some(({ folder }) => folder === id), ({ id }) => id)).toEqual([])
    // One that stands by its day is in no folder, as a writer can put it in none.
    expect(wrong(PAGES, ({ folder, format }) => folder !== null && !standsByHand(CAMPAIGN_PROJECT_TYPE, format), ({ id }) => id)).toEqual([])
    const titles = PAGES.flatMap(({ title, language }) => (language === 'both' ? [`ar ${title}`, `en ${title}`] : [`${language} ${title}`]))
    expect(titles.filter((title, at) => titles.indexOf(title) !== at)).toEqual([])
    expect(byId.size).toBe(PAGES.length)
    for (const page of PAGES) expect(new Set(page.parts.map(({ id }) => id)).size, page.id).toBe(page.parts.length)
  })

  it('are whole in both languages', () => {
    const paired = new Set(PAGES.flatMap(({ id, pair }) => (pair ? [id, pair] : [])))
    // One language on purpose: a post holds its own, and these are read by people of one.
    const alone = PAGES.filter(({ id, language, creator, format }) => language !== 'both' && !paired.has(id) && !creator && format !== 'format.microcopy').map(({ id }) => id)
    expect(alone).toEqual(['first-lines', 'dana'])
    for (const { id, pair } of PAGES) {
      if (!pair) continue
      const [one, other] = [byId.get(id)!, byId.get(pair)!]
      expect([one.language, other.language].sort(), id).toEqual(['ar', 'en'])
      expect([other.format, other.folder, other.day], id).toEqual([one.format, one.folder, one.day])
      // Two posts that are one in two languages each keep an hour of their own (ADR 0259 point 12).
      if (!one.stage) expect(other.hour, id).toBe(one.hour)
      const roles = (page: TutorialPage) => [...new Set(page.parts.map(({ role }) => role ?? ''))].sort()
      expect(roles(other), id).toEqual(roles(one))
    }
    for (const { page, part, name } of all) if (page.format === 'format.microcopy' || part.role === 'slide') expect(part.english?.trim(), name).toBeTruthy()
  })

  it('have no part with nothing in it, but a shot in which nothing is said or written', () => {
    expect(wrong(all, ({ part }) => part.words.trim() === '' && !['said', 'on-screen'].includes(part.role ?? ''), ({ name }) => name)).toEqual([])
  })

  it('write numbers one way', () => {
    expect(wrong(all, ({ part }) => /[٠-٩]/u.test(part.words), ({ name }) => name)).toEqual([])
  })
})

describe('the room there is', () => {
  it('is kept by every part that has a limit, whenever it is opened', () => {
    const over: string[] = []
    for (const day of OPENINGS)
      for (const { page, part, name } of all) {
        const cap = formatOf(page).structureTemplate.find(({ role }) => role === part.role)?.cap
        if (cap && capCount(filled(part.words, day), cap, xCount).overBy > 0) over.push(`${name} ${day}`)
        // An ad account may count the marks over the letters, which the studio does not: every line fits either way.
        if (cap && page.format === 'format.google-search-ad' && filled(part.words, day).length > cap.max) over.push(`${name} with its marks`)
        if (part.room) for (const text of [part.words, part.english ?? '']) if (overRoom(filled(text, day), part.room) > 0) over.push(`${name} ${text}`)
        if (page.format === 'format.x-post' && part.role === 'words' && xCount(filled(part.words, day)) > 280) over.push(name)
      }
    expect(over).toEqual([])
  })

  it('is one message on the phone in each language', () => {
    expect(countMessage(partOf('phone-ar', 'text')!.words)).toMatchObject({ used: 70, room: 70, messages: 1 })
    expect(countMessage(partOf('phone-en', 'text')!.words)).toMatchObject({ room: 160, messages: 1 })
  })

  it('is kept by the first line of a caption, a slide, a picture and the hashtags', () => {
    for (const { page, part, name } of all) {
      const words = filled(part.words, opening)
      if (part.role === 'caption') {
        expect([...words.split('\n')[0]!].length, name).toBeLessThanOrEqual(125)
        expect(hashtagsIn(words).length, name).toBeLessThanOrEqual(5)
      }
      if (part.role === 'slide') for (const one of [words, filled(part.english!, opening)]) expect(one.split(/\s+/u).filter((word) => /\p{L}/u.test(word)).length, name).toBeLessThanOrEqual(12)
      if (part.role === 'on-picture' && page.format === 'format.meta-ad') expect(words.split(/\s+/u).length, name).toBeLessThanOrEqual(5)
      if (part.role === 'subject') expect([...words].length, name).toBeLessThanOrEqual(40)
    }
  })

  it('has what every kind of search ad asks for', () => {
    for (const page of PAGES.filter(({ format }) => format === 'format.google-search-ad')) {
      const lines = page.parts.filter(({ role }) => role === 'headline').map(({ words }) => words)
      expect(lines).toHaveLength(12)
      expect(new Set(lines).size).toBe(12)
      expect(page.parts.filter(({ role }) => role === 'description')).toHaveLength(4)
    }
  })
})

describe('what stands on the words', () => {
  const isThere = ({ page, part, words }: Place): boolean => partOf(page, part)?.words.includes(words) === true

  it('is found there letter for letter', () => {
    const places: Place[] = [
      ...COMMENTS.map(({ on }) => on),
      ...LINKS.map(({ to }) => to),
      ...UNTILS.map(({ on }) => on),
      ...FACTS.flatMap(({ linked }) => linked ?? []),
      ...EARLIER.filter(({ english }) => !english).map(({ page, part, now }) => ({ page, part, words: now })),
    ]
    expect(wrong(places, (one) => !isThere(one) || one.words === '', nameOf)).toEqual([])
    expect(wrong(EARLIER.filter(({ english }) => english), ({ page, part, now }) => !partOf(page, part)?.english?.includes(now), nameOf)).toEqual([])
    expect(CUTS.filter(({ page, after }) => !partOf(page, after))).toEqual([])
    expect(SAYS_IT_ON_PURPOSE.filter(({ page, part }) => !partOf(page, part))).toEqual([])
  })

  it('came from a passage that is in its material', () => {
    const bodies = new Map(MATERIALS.map(({ id, body }) => [id, body]))
    const passages = [...LINKS.map(({ material, passage }) => ({ material, passage })), ...FACTS.flatMap(({ proof }) => (proof ? [proof] : []))]
    expect(wrong(passages, ({ material, passage }) => !bodies.get(material)?.includes(passage), ({ material, passage }) => `${material}: ${passage}`)).toEqual([])
    const kinds = MATERIAL_KINDS.map(({ id }) => id)
    for (const { kind, sources } of MATERIALS) {
      expect(kinds).toContain(kind)
      expect(sources.length).toBeGreaterThan(0)
    }
    expect(wrong(MATERIALS, ({ id }) => !LINKS.some(({ material }) => material === id) && !FACTS.some(({ proof }) => proof?.material === id), ({ id }) => id)).toEqual([])
  })

  it('points at pages there are', () => {
    const pages = [...ANSWERS.map(({ page }) => page), ...TAKES.map(({ page }) => page), ...CUTS.map(({ page }) => page), ...REFUSALS.map(({ page }) => page), ...HANDED_OVER.pages, ...Object.keys(EMAIL_GAPS), ...Object.keys(SET_ASIDE), ...COMMENTS.flatMap(({ asks }) => asks?.holds ?? []), ...PAGES.flatMap(({ pair, creator }) => [pair, creator].filter((id) => id !== undefined))]
    expect(pages.filter((id) => !byId.has(id))).toEqual([])
    for (const { page, parts } of ANSWERS) for (const id of parts ?? []) expect(partOf(page, id), `${page} ${id}`).toBeDefined()
    for (const { page, part } of TAKES) expect(partOf(page, part), `${page} ${part}`).toBeDefined()
    expect(new Set(COMMENTS.map(({ id }) => id)).size).toBe(COMMENTS.length)
  })

  it('knows what a page said when somebody said yes to it', () => {
    const approved = ANSWERS.find(({ id }) => id === 'yes-landing-ar')!
    const page = byId.get('landing-ar')!
    expect(wordsAt(page, 'how', approved.at)).toContain('نحمّصها الأربعاء، وعلى الكيس')
    expect(wordsAt(page, 'price', approved.at)).toMatch(/^89 ريالًا في الشهر، شامل/u)
    expect(wordsAt(page, 'price', approved.at)).not.toContain('قائمة الانتظار')
    expect(wordsAt(page, 'price', { day: ALWAYS_PAST, hour: '23:00' })).toBe(partOf('landing-ar', 'price')!.words)
  })
})

describe('the facts', () => {
  const places = PAGES.flatMap((page) => factsOnPage(document(page), facts).map((place) => ({ page: page.id, part: place.text.sectionId!, fact: place.fact.id, old: place.old, found: place.found })))

  it('are said on the pages that are said to say them, and on no other', () => {
    const said = (id: string) => [...new Set(places.filter(({ fact, old }) => fact === id && !old).map(({ page }) => page))].sort()
    expect(Object.fromEntries(FACTS.map(({ id }) => [id, said(id)]))).toEqual(Object.fromEntries(FACTS.map(({ id, saidOn }) => [id, [...saidOn].sort()])))
  })

  it('stand as they were only where a page went out with them, and in the one line that is left to write', () => {
    expect(places.filter(({ old }) => old).map(({ page, part }) => `${page} › ${part}`)).toEqual(['email-2-ar › body', 'email-2-en › body', 'email-3-ar › body', 'email-3-en › body', 'search-ar › h7', 'ig-shelf › s5'].concat(['replies › r-was-89', 'replies › r-was-89']))
  })

  it('are said with the condition they are true under, but where the studio asks for one that is not owed', () => {
    const missing = PAGES.flatMap((page) => conditionsMissing(document(page), factsOnPage(document(page), facts)).map(({ snippet }) => `${page.id}: ${snippet}`))
    expect(missing).toEqual([
      // 89 was everybody's price and is now the waiting list's: one number, two facts.
      'email-2-ar: قائمة الانتظار',
      'email-2-en: waiting list',
      'search-ar: قائمة الانتظار',
      // Said to somebody who has ordered already.
      'strings-after: قبل ظهر الثلاثاء',
    ])
  })
})

describe('the words the campaign keeps to', () => {
  const quoted = (words: string) => words.replace(/«[^»]*»|“[^”]*”/gu, ' ')
  // Lina's change, Dana's draft and the film about the word itself: each has a comment beside it.
  const known = ['landing-ar › how', 'dana-morning › s3-said', 'tiktok-shelf › s4-said', 'tiktok-shelf › caption', 'dana › not']

  it('are broken only where a comment says so', () => {
    const not = [...(TERMS.rules.rules ?? []).flatMap(({ avoid }) => avoid), ...BRIEF['must-not-say']!.split('\n')]
    const plain = (words: string) => words.replace(/[\u064B-\u0652]/gu, '').toLowerCase()
    const broken = all.filter(({ part }) => not.some((word) => new RegExp(`(?<![\\p{L}])${plain(word).replace('.', '\\.')}(?![\\p{L}])`, 'u').test(plain(quoted(`${part.words}\n${part.english ?? ''}`))))).map(({ name }) => name)
    expect(broken.sort()).toEqual([...known].sort())
  })

  it('are asked of the kinds of page that owe them', () => {
    const lines = BRIEF.mandatories!.split('\n')
    expect(Object.keys(OWED).filter((line) => !lines.includes(line))).toEqual([])
    const kinds = CAMPAIGN_BRIEF_PROFILE.mustSayKinds!.map(({ id }) => id)
    expect(Object.values(OWED).flat().filter((id) => !kinds.includes(id))).toEqual([])
    expect(CAMPAIGN_BRIEF_PROFILE.fields.map(({ id }) => id).sort()).toEqual(Object.keys(BRIEF).sort())
    for (const field of CAMPAIGN_BRIEF_PROFILE.fields) if (field.shape === 'choice') expect(field.choices!.map(({ id }) => id)).toContain(BRIEF[field.id])
  })
})
