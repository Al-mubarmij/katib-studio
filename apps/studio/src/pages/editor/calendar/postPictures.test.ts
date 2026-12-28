/** A post's own picture, where it stands and as it is sent (ADR 0258 point 4). */
import { runInThisContext } from 'node:vm'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import { withAnswer } from '@katib/core/answers'
import { runApprovalSheet, type ApprovalHost } from '@katib/core/approvalSheetPage'
import { setPicture } from '@katib/core/pictures'
import { postingSheetHtml, sheetNews, sheetWaits } from '@katib/core/postingSheet'
import { sheetScript } from '@katib/core/postingSheetPage'
import { copyOnSheet, followSheet, momentOnSheet } from '@katib/core/sheetFollow'
import { picturesOnSheet } from '@katib/core/sheetPictures'
import { publishLanguageFor } from '@katib/packs'
import { asAnswered } from '../answers/stageOfAnswer'
import type { PictureOf } from '../pictures/toSend'
import type { SentPage } from '../publish/sentPages'
import { picturesOnIt, postingSheetOf } from './postingSheet'
import { placeAt, placedOn, placesIn, shownIn } from './postPictures'
import { changed, coversOf, firstToAsk, heldBy, inPageOrder, pageToApprove } from './postsToApprove'

const PROJECT = { id: 'cafe', title: 'Rawa', metadata: { projectTypeId: 'project.campaign', timeZone: 'Asia/Riyadh' } } as unknown as Project
const part = (id: string, role: string, body = '') => ({ id, role, title: '', body })
const file = (key: string) => ({ id: `m-${key}`, kind: 'image', title: `${key}.png`, body: '', createdAt: '', file: { key, name: `${key}.png`, type: 'image/png', size: 9 } })
const FILES = ['one', 'two', 'three'].map(file)
const doc = (id: string, kind: string, sections: object[], more: object = {}) =>
  ({ id, projectId: 'cafe', title: id, formatId: `format.${kind}`, status: 'draft', createdAt: '', updatedAt: '', day: '2027-03-04', hour: '20:00', episodeStage: 'review', sections, materials: FILES, ...more }) as unknown as StudioDocument

const POST = setPicture(doc('bag', 'instagram-post', [part('cap', 'caption', 'It is empty.'), part('on', 'on-picture', 'Wednesday'), part('pic', 'picture', 'An empty bag.'), part('alt', 'alt-text', 'A bag on a table.')]), '', 'm-one')
const X = setPicture(doc('x', 'x-post', [part('w', 'words', 'WORDS'), part('xp', 'picture', 'A door.'), part('xa', 'alt-text', 'An open door.')]), '', 'm-one')
const SLIDES = setPicture(setPicture(doc('slides', 'instagram-carousel', [part('s1', 'slide', 'One'), part('s2', 'slide', 'Two'), part('s3', 'slide'), part('c', 'caption', 'Three.')]), 's2', 'm-two'), 's3', 'm-one')
const REEL = setPicture(doc('reel', 'instagram-reel', [part('a1', 'seen', 'The door.'), part('a2', 'on-screen', '11:58'), part('a3', 'said', 'Noon.'), part('rc', 'caption', 'At noon.')]), '', 'm-three')
const STORY = setPicture(doc('story', 'instagram-stories', [part('x1', 'seen', 'A cup'), part('x2', 'on-screen', 'NOON'), part('x3', 'said'), part('x4', 'to-tap', 'rawa.sa')]), 'x1', 'm-two')
const THREAD = setPicture(doc('thread', 'x-thread', [part('t1', 'hook', 'Why?'), part('t2', 'point', 'One.'), part('t3', 'cta', 'Come.')]), 't2', 'm-one')
const ALL = [POST, X, SLIDES, REEL, STORY, THREAD]

const LANGUAGE = { en: { code: 'en', dir: 'ltr' }, ar: { code: 'ar', dir: 'rtl' } } as const
const small: PictureOf = ({ id }, on) => {
  const placed = ALL.flatMap(placedOn).find((one) => one.document.id === id && one.on === on)
  return placed && { name: placed.file.key, width: 4, height: 5 }
}
const made = (docs: StudioDocument[], language: 'en' | 'ar' = 'en', before?: SentPage) => pageToApprove(inPageOrder(docs.map((document) => ({ document }))), PROJECT, LANGUAGE[language], 'Sara', before, { job: docs, pictures: small })
const row = (page: ReturnType<typeof made>): SentPage => ({ id: 'l', url: '', ownerKey: '', forWhom: 'Lina', createdAt: '', expiresAt: '', broughtCommentIds: [], asks: page.asks, posts: { ...page.posts!, writtenAt: '' } })
const pageOf = (html: string) => new DOMParser().parseFromString(html, 'text/html')
const read = (within: ParentNode, name: string) => [...within.querySelectorAll(name)].map(({ textContent }) => textContent)

describe('where a post has its picture', () => {
  it('is the post, or each slide, story or post of a thread', () => {
    expect(ALL.map(placesIn)).toEqual([[''], [''], ['s1', 's2', 's3'], [''], ['x1'], ['t1', 't2', 't3']])
    expect(placesIn(doc('bio', 'message', [part('p', 'pillar', 'x')]))).toEqual([])
  })
  it('is found from any part of its row, and from no part of another', () => {
    expect([placeAt(POST, 'cap'), placeAt(SLIDES, 's2'), placeAt(SLIDES, 'c'), placeAt(STORY, 'x4'), placeAt(THREAD, 't3'), placeAt(REEL, 'a1')]).toEqual(['', 's2', null, 'x1', 't3', ''])
  })
  it("a carousel's take the first one's shape, and nothing else does", () => {
    expect(placedOn(SLIDES).map(({ on, file: { key }, like }) => [on, key, like?.key])).toEqual([['s2', 'two', 'two'], ['s3', 'one', 'two']])
    expect(shownIn(THREAD, 't2')!.like).toBeUndefined()
  })
})

describe('the posts to approve', () => {
  const page = pageOf(made(ALL).html)
  const article = (id: string) => [...page.querySelectorAll<HTMLElement>('main > article')].find((one) => one.querySelector('h2')!.textContent === id)!

  it('has the words that were in its place under it, to be heard, and the alt text said by it', () => {
    const plate = article('bag').querySelector<HTMLElement>('.plate')!
    expect(plate.style.aspectRatio.replace(/ /g, '')).toBe('4/5')
    expect([...plate.querySelectorAll('.covered pre')].map(({ textContent }) => textContent)).toEqual(['Wednesday', 'An empty bag.'])
    const img = plate.querySelector('img')!
    expect([img.alt, img.dataset.picture, img.hidden, img.hasAttribute('src')]).toEqual(['A bag on a table.', 'one', true, false])
    // The alt text is on the picture, and is asked about nowhere.
    expect(read(article('bag'), '.texts pre')).toEqual(['It is empty.'])
  })
  it('has it under the words on X, on its slide, before a film and with its story', () => {
    expect([...article('x').querySelectorAll('pre, img')].map((one) => (one.tagName === 'IMG' ? 'picture' : one.textContent))).toEqual(['WORDS', 'A door.', 'picture'])
    expect([...article('slides').querySelectorAll('.plate')].map((plate) => [...read(plate, 'pre, .wait, .at'), plate.querySelector('img')?.dataset.picture])).toEqual([['One', '1 of 3', undefined], ['Two', '2 of 3', 'two'], ['Picture', '3 of 3', 'one']])
    expect([...article('reel').querySelectorAll('.plate .wait, .rows .head')].map(({ textContent }) => textContent)).toEqual(['Cover', 'Shot 1'])
    expect(article('reel').querySelector('.plate img')!.getAttribute('alt')).toBe('Cover')
    expect([read(article('story'), '.covered pre'), read(article('story'), 'section:not(.covered) pre')]).toEqual([['A cup', 'NOON'], ['rawa.sa']])
    expect([...article('thread').querySelectorAll('pre, .under')].map((one) => (one.tagName === 'DIV' ? 'picture' : one.textContent))).toEqual(['Why?', 'One.', 'picture', 'Come.'])
  })
  it('asks about the pictures too, so a post of a picture and no words can be asked about', () => {
    const bare = setPicture(doc('bare', 'instagram-post', [part('cap', 'caption')]), '', 'm-one')
    expect(coversOf({ document: bare })).toMatchObject({ covers: [], pictures: [{ on: '', key: 'one' }] })
    expect(firstToAsk([bare, doc('none', 'instagram-post', [part('cap', 'caption')])])).toEqual(['bare'])
  })
  it('has changed when a picture has, and has not when it is put back', () => {
    const sent = row(made([POST, X]))
    const other = setPicture(POST, '', 'm-two')
    expect(changed(sent, [POST, X], PROJECT, LANGUAGE.en)).toBeUndefined()
    expect(changed(sent, [other, X], PROJECT, LANGUAGE.en)).toBe('1 post changed since')
    expect(changed(sent, [setPicture(POST, '', null), X], PROJECT, LANGUAGE.en)).toBe('1 post changed since')
    const again = made(heldBy(sent, [other, X]).map(({ document }) => document), 'en', sent)
    expect(again.posts!.at).toEqual(['1.2', '2'])
    expect(made([POST, X], 'en', row(again)).posts!.at).toEqual(['1', '2'])
  })
  it('a version of an answer has the picture it was given to', () => {
    const yes = withAnswer(POST, { said: 'approved', on: { page: true } }, { commentId: 'c', anchorId: 'a', now: '2027-01-01T00:00:00.000Z' })
    expect(asAnswered(setPicture(yes, '', 'm-two'), yes.comments![0]!.verdict!).picture).toBe('m-one')
  })
})

describe('open', () => {
  const answer = vi.fn((): ReturnType<ApprovalHost['answer']> => Promise.resolve(null))
  const lay = (html: string, language: string) => {
    const page = pageOf(html)
    document.documentElement.lang = page.documentElement.lang
    document.body.replaceWith(document.importNode(page.body, true))
    const pictures = picturesOnSheet('/p/t/pictures/', language)
    runApprovalSheet(momentOnSheet, followSheet, copyOnSheet, { read: () => Promise.resolve({ answers: [], writtenAt: null }), answer, page: () => Promise.resolve(null), laid: () => {}, name: { get: () => 'Lina', set: () => {} }, pictures })
  }
  const img = () => document.querySelector<HTMLImageElement>('img.picture')!
  const yes = () => document.querySelector<HTMLButtonElement>('.yes')!
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('cannot be approved until its picture is seen, and can be asked about', () => {
    lay(made([POST]).html, 'en')
    expect(img().getAttribute('src')).toBe('/p/t/pictures/one')
    expect(yes().disabled).toBe(true)
    expect([...document.querySelectorAll('button')].find(({ textContent }) => textContent?.startsWith('Request a change'))!.disabled).toBe(false)
    img().dispatchEvent(new Event('load'))
    expect([yes().disabled, img().hidden, img().closest<HTMLElement>('.plate')!.dataset.shown]).toEqual([false, false, ''])
  })
  it('one that did not come is asked for again, by a press or when the connection is back', () => {
    lay(made([POST], 'ar').html, 'ar')
    img().dispatchEvent(new Event('error'))
    const again = document.querySelector<HTMLButtonElement>('.again')!
    expect([again.textContent, img().hasAttribute('src')]).toEqual(['عرض الصورة', false])
    again.click()
    expect([document.querySelector('.again'), img().getAttribute('src')]).toEqual([null, '/p/t/pictures/one'])
    img().dispatchEvent(new Event('error'))
    dispatchEvent(new Event('online'))
    expect(img().getAttribute('src')).toBe('/p/t/pictures/one')
  })
})

describe('the sheet to post from', () => {
  const ready = (post: StudioDocument) => ({ ...post, episodeStage: 'approved' })
  const sheetOf = (posts: StudioDocument[], pictures?: PictureOf) => postingSheetOf(posts, PROJECT, publishLanguageFor('en'), undefined, pictures)
  const own: PictureOf = (post, on) => ({ ...small(post, on)!, name: undefined, src: 'data:image/jpeg;base64,AA==' })

  it('has every picture of a post that may go out, in its order, under a name of its own', () => {
    const posts = [ready(SLIDES), POST]
    const sheet = sheetOf(posts, own)
    expect(sheet.posts.map(({ on, pictures }) => [on, pictures?.map((one) => [one.key, one.file])])).toEqual([['slides', [['two', 'slides-1.jpg'], ['one', 'slides-2.jpg']]], ['bag', undefined]])
    expect(picturesOnIt(sheet, posts).map(({ on }) => on)).toEqual(['s2', 's3'])
    const page = pageOf(postingSheetHtml(sheet))
    expect([...page.querySelectorAll('[data-post=slides] figure img')].map((one) => one.getAttribute('alt'))).toEqual(['Picture 1 of 2', 'Picture 2 of 2'])
    expect(page.querySelector('[data-post=bag] img')).toBeNull()
  })
  it('has something new when a picture is another, and a sheet sent before pictures has not', () => {
    const plain = ready(setPicture(POST, '', null))
    const before = sheetNews(sheetOf([plain]).posts, null, '2027-03-01T00:00:00.000Z').memory
    expect(sheetWaits(sheetOf([plain]).posts, before)).toBe(0)
    expect(sheetWaits(sheetOf([ready(POST)]).posts, before)).toBe(1)
  })
  it('saves them in one press, from the file too', async () => {
    const page = pageOf(postingSheetHtml(sheetOf([ready(SLIDES)], own), {}, { script: 'x' }))
    document.documentElement.lang = 'en'
    document.body.replaceWith(document.importNode(page.body, true))
    const saved: string[] = []
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response('x'))))
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x', revokeObjectURL: () => {} }))
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      saved.push(this.download)
    })
    runInThisContext(sheetScript())
    const save = document.querySelector<HTMLButtonElement>('[data-post=slides] .save')!
    expect([save.textContent, save.disabled]).toEqual(['Save pictures', false])
    save.click()
    await vi.waitFor(() => expect(saved).toEqual(['slides-1.jpg', 'slides-2.jpg']))
    expect(save.textContent).toBe('Saved')
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })
})
