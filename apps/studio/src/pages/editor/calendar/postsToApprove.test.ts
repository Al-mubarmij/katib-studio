/** The posts a client approves, as the page opens and as it is answered (ADR 0258 point 15; job 57). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import { marksOfWordings } from '@katib/core/approvalSheet'
import { runApprovalSheet, type ApprovalHost } from '@katib/core/approvalSheetPage'
import type { NewAnswerRequest, ShownAnswer } from '@katib/core/handoffPage'
import { copyOnSheet, followSheet, momentOnSheet } from '@katib/core/sheetFollow'
import { picturesOnSheet } from '@katib/core/sheetPictures'
import type { SentPage } from '../publish/sentPages'
import { changed, coversOf, firstToAsk, heldBy, inPageOrder, pageToApprove } from './postsToApprove'

const PROJECT = { id: 'cafe', title: 'Rawa', metadata: { projectTypeId: 'project.campaign', timeZone: 'Asia/Riyadh' } } as unknown as Project
const part = (id: string, role: string, body: string, more: object = {}) => ({ id, role, title: '', body, ...more })
const doc = (id: string, kind: string, sections: object[], more: object = {}) =>
  ({ id, projectId: 'cafe', title: id, formatId: `format.${kind}`, status: 'draft', notes: 'TEAM-NOTES', createdAt: '', updatedAt: '', day: '2027-03-04', hour: '20:00', episodeStage: 'review', sections, comments: [{ id: 'c', body: 'A-COMMENT', anchor: {} }], ...more }) as unknown as StudioDocument

const BAG = doc('bag', 'instagram-post', [part('cap', 'caption', 'هذا الكيس فاضي.\n\nThis bag is empty.'), part('on', 'on-picture', 'الأربعاء', { meaning: 'MEANING', notes: 'PART-NOTES' }), part('pic', 'picture', 'كيس قهوة فاضي على طاولة.'), part('first', 'first-comment', 'Order here.'), part('alt', 'alt-text', 'ALT-TEXT')], { title: 'الكيس الفاضي', makes: 'OMAR' })
const SLIDES = doc('slides', 'instagram-carousel', [part('s1', 'slide', 'One'), part('s2', 'slide', 'Two'), part('s0', 'slide', ''), part('s3', 'slide', 'Three'), part('c', 'caption', 'Seven slides.')], { day: '2027-03-08' })
const REEL = doc('reel', 'instagram-reel', [part('a1', 'seen', 'The door.', { plannedSeconds: 4 }), part('a2', 'on-screen', '11:58'), part('a3', 'said', 'We open at noon.', { plannedSeconds: 6 }), part('b1', 'seen', 'The cup.'), part('b2', 'on-screen', ''), part('b3', 'said', 'Come.', { plannedSeconds: 3 }), part('rc', 'caption', 'At noon.')], { day: '2027-03-09', hour: '11:00' })
const THREAD = doc('thread', 'x-thread', ['Why?', 'One.', 'Come.'].map((body, at) => part(`t${at}`, at === 0 ? 'hook' : at === 2 ? 'cta' : 'point', body)), { day: '2027-02-28', hour: '09:00' })
const STORY = doc('story', 'instagram-stories', [part('x1', 'seen', 'A cup'), part('x2', 'on-screen', ''), part('x3', 'said', ''), part('x4', 'to-tap', 'rawa.sa')], { day: undefined })
const OTHER = doc('other', 'x-post', [part('w', 'words', 'NOT-CHOSEN')])
const MESSAGE = doc('message', 'message', [part('p', 'pillar', 'What it stands for.', { title: 'Freshness' })], { title: 'The message', day: undefined })

const LANGUAGE = { en: { code: 'en', dir: 'ltr' }, ar: { code: 'ar', dir: 'rtl' } } as const
const made = (docs: StudioDocument[], language: 'en' | 'ar' = 'en', before?: SentPage) => {
  const page = pageToApprove(inPageOrder(docs.map((document) => ({ document }))), PROJECT, LANGUAGE[language], 'Sara', before, { job: docs })
  return { ...page, asks: page.asks! }
}
const row = (page: ReturnType<typeof made>): SentPage => ({ id: 'l', url: '', ownerKey: '', forWhom: 'Lina', createdAt: '', expiresAt: '', broughtCommentIds: [], asks: page.asks, posts: { ...page.posts!, writtenAt: '' } })
const pageOf = (html: string) => new DOMParser().parseFromString(html, 'text/html')
const read = (within: ParentNode, name: string) => [...within.querySelectorAll(name)].map(({ textContent }) => textContent)
const says = (document: StudioDocument, id: string, body: string) => ({ ...document, sections: document.sections.map((one) => (one.id === id ? { ...one, body } : one)) })

describe('what is on it', () => {
  const page = pageOf(made([SLIDES, STORY, BAG, REEL, THREAD, MESSAGE], 'ar').html)
  const article = (at: number) => page.querySelectorAll<HTMLElement>('main > article')[at]!

  it('has the posts as people will see them, by day and hour, and the pages after', () => {
    expect(page.documentElement.dir).toBe('rtl')
    expect(page.querySelector('h1')!.textContent.replace(/\u200F/g, '').replace(/\u00A0/g, ' ')).toBe('Rawa · 5 منشورات، من 28 فبراير إلى 9 مارس · من Sara')
    expect(read(page, '.when').slice(0, 2)).toEqual(['الأحد، 28 فبراير، 09:00X، سلسلة من 3 منشورات', 'الخميس، 4 مارس، 20:00Instagram، منشور'])
    expect(read(page, 'main > article h2')).toEqual(['thread', 'الكيس الفاضي', 'slides', 'reel', 'story', 'The message'])
    expect(read(article(1), '.plate pre')).toEqual(['الأربعاء', 'كيس قهوة فاضي على طاولة.'])
    expect(read(article(1), '.texts h3')).toEqual(['التعليق الأول'])
    expect(read(article(1), '.texts pre')).toEqual(['هذا الكيس فاضي.\n\nThis bag is empty.', 'Order here.'])
  })

  it('has every slide, shot, story and post of a thread, in words', () => {
    expect(read(article(2), '.plate .at')).toEqual(['1 من 3', '2 من 3', '3 من 3'])
    expect(read(article(2), '.plate pre')).toEqual(['One', 'Two', 'Three'])
    expect(read(article(3), '.rows .head')).toEqual(['0:00', '0:06'])
    expect(read(article(3), '.rows h3')).toEqual(['المشهد', 'النص الظاهر على الشاشة', 'ما يُقال', 'المشهد', 'ما يُقال'])
    // Words on their own side; an hour, with no letter in it, on the page's.
    expect([...article(3).querySelectorAll('.rows pre')].map((one) => one.getAttribute('dir'))).toEqual(['auto', null, 'auto', 'auto', 'auto'])
    expect(read(article(4), '.rows .head')).toEqual(['القصة 1'])
    expect(read(article(4), '.rows pre')).toEqual(['A cup', 'rawa.sa'])
    expect(read(article(0), 'h3')).toEqual(['المنشور 1 من 3', 'المنشور 2 من 3', 'المنشور 3 من 3'])
  })

  it('has nothing else of the campaign', () => {
    const { html, asks } = made([BAG, REEL])
    for (const word of ['TEAM-NOTES', 'A-COMMENT', 'MEANING', 'PART-NOTES', 'ALT-TEXT', 'OMAR', 'NOT-CHOSEN', OTHER.id]) expect(html).not.toContain(word)
    expect(asks[0]!.covers.map(({ id }) => id)).toEqual(['cap', 'on', 'pic', 'first'])
    // A shot with no length typed has no time to say.
    const untimed = { ...REEL, sections: REEL.sections.map(({ plannedSeconds: _, ...section }) => section) }
    expect(read(pageOf(made([untimed]).html), '.rows .head')).toEqual(['Shot 1', 'Shot 2'])
  })
})

describe('sending it again', () => {
  it('gives each wording a mark of its own, and words put back the one they had', () => {
    const first = made([THREAD, BAG])
    expect(first.asks.map(({ on }) => on)).toEqual(['1', '2'])
    const now = says(BAG, 'cap', 'New.')
    const second = made([THREAD, now], 'en', row(first))
    expect(second.posts!.at).toEqual(['1', '2.2'])
    expect(second.asks.map(({ on, covers }) => [on, covers[0]!.body.slice(0, 4)])).toEqual([['1', 'Why?'], ['2', 'هذا '], ['2.2', 'New.']])
    const third = made([THREAD, BAG], 'en', row(second))
    expect([third.posts!.at, third.asks.length]).toEqual([['1', '2'], 3])
    // A space at the end is not another wording.
    expect(marksOfWordings([coversOf({ document: says(BAG, 'first', 'Order here. ') })], first.asks).at).toEqual(['2'])
  })

  it('says how many read otherwise now, a day moved among them, and leaves off what is gone', () => {
    const sent = row(made([THREAD, BAG, REEL]))
    const told = (...job: StudioDocument[]) => changed(sent, job, PROJECT, LANGUAGE.en)
    expect(told(THREAD, BAG, REEL)).toBeUndefined()
    expect(told({ ...THREAD, day: '2027-03-01' }, says(BAG, 'cap', 'New.'), REEL)).toBe('2 posts changed since')
    // Its alt text is not on the page.
    expect(told(THREAD, says(BAG, 'alt', 'A bag.'), REEL)).toBeUndefined()
    expect(told(THREAD, BAG)).toBe('1 post changed since')
    expect(heldBy(sent, [REEL, THREAD]).map(({ document }) => document.id)).toEqual(['thread', 'reel'])
  })

  it('starts from the ones a client could be asked about', () => {
    const at = (id: string, episodeStage: string | undefined, more = {}) => ({ ...OTHER, id, episodeStage, ...more }) as StudioDocument
    expect(firstToAsk([at('draft', undefined), at('review', 'review'), at('yes', 'approved'), at('queued', 'queued'), at('out', 'published'), at('held', 'hold'), at('no-day', 'review', { day: undefined }), at('empty', 'review', { sections: [] })])).toEqual(['draft', 'review'])
    // An email has a day too, and once it is sent nobody is asked about it.
    expect(firstToAsk([at('email', 'sent', { formatId: 'format.newsletter' }), at('review', 'review')])).toEqual(['review'])
  })
})

describe('what it does', () => {
  let stop: AbortController
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2027-02-23T06:00:00.000Z') })
    for (const target of [window, document]) {
      const own = target.addEventListener.bind(target) as typeof window.addEventListener
      vi.spyOn(target, 'addEventListener').mockImplementation(((kind: string, run: EventListener, options?: boolean | AddEventListenerOptions) => {
        own(kind, run, { ...(typeof options === 'boolean' ? { capture: options } : options), signal: stop.signal })
      }) as typeof window.addEventListener)
    }
    window.scrollBy = vi.fn() as typeof window.scrollBy
    Element.prototype.scrollBy = vi.fn() as typeof Element.prototype.scrollBy
    Element.prototype.scrollIntoView = vi.fn()
    window.matchMedia = vi.fn(() => ({ matches: false })) as unknown as typeof window.matchMedia
    localStorage.clear()
    stop = new AbortController()
  })
  afterEach(() => {
    stop.abort()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })
  const settle = (ms = 700) => vi.advanceTimersByTimeAsync(ms)

  function server(html: string) {
    const held: (ShownAnswer & Partial<NewAnswerRequest>)[] = []
    const state = { away: false, over: false, writtenAt: '2027-02-22T05:00:00.000Z', html }
    const answer = vi.fn((request: NewAnswerRequest): ReturnType<ApprovalHost['answer']> => {
      if (state.over) return Promise.resolve('ended')
      if (state.away) return Promise.reject(new TypeError('offline'))
      const one = { ...request, id: `a${held.length}`, createdAt: new Date().toISOString() } as ShownAnswer & NewAnswerRequest
      held.push(one)
      return Promise.resolve(one)
    })
    let typed = ''
    const host: ApprovalHost = {
      read: () => Promise.resolve(state.over ? 'ended' : state.away ? null : { answers: held.map(({ id, on, said, createdAt }) => ({ id, on, said, createdAt })), writtenAt: state.writtenAt }),
      answer,
      page: () => {
        const page = pageOf(state.html)
        page.body.dataset.written = state.writtenAt
        return Promise.resolve(page)
      },
      laid: vi.fn(),
      name: { get: () => typed, set: (name) => (typed = name) },
      pictures: picturesOnSheet('/p/a/pictures/', 'en'),
    }
    /** The page opened, on this phone or another. */
    const open = async () => {
      stop.abort()
      stop = new AbortController()
      const page = pageOf(state.html)
      document.documentElement.lang = page.documentElement.lang
      document.body.replaceWith(document.importNode(page.body, true))
      document.body.dataset.written = state.writtenAt
      runApprovalSheet(momentOnSheet, followSheet, copyOnSheet, host)
      await settle()
    }
    return { held, state, host, answer, open }
  }
  const article = (of: string) => document.querySelector<HTMLElement>(`article[data-of="${of}"]`)!
  const button = (within: ParentNode, name: string) => [...within.querySelectorAll('button')].find((one) => one.textContent === name && !one.closest('[hidden]'))
  const counts = () => read(document, '.counts button')
  const line = (of: string) => article(of).querySelector('.fold .state')!.textContent
  const isShut = (of: string) => article(of).querySelector<HTMLElement>('.look')!.hidden
  const send = async (of: string, name: string | null, text?: string) => {
    if (name !== null) article(of).querySelector('input')!.value = name
    if (text !== undefined) {
      article(of).querySelector('textarea')!.value = text
      article(of).querySelector('textarea')!.dispatchEvent(new Event('input'))
    }
    article(of).querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }))
    await settle()
  }

  it('takes a name once, folds what is answered, counts it, and opens it again', async () => {
    const at = server(made([THREAD, BAG, SLIDES]).html)
    await at.open()
    expect(counts()).toEqual(['Waiting 3', 'Approved 0', 'Changes 0'])
    button(article('1'), 'Approve')!.click()
    await send('1', '')
    expect(article('1').querySelector('.failed')!.textContent).toBe('Type your name first.')
    await send('1', 'Lina')
    expect([isShut('1'), line('1'), isShut('2')]).toEqual([true, 'Approved, 23 February', false])
    button(article('2'), 'Request a change')!.click()
    await send('2', null, ' ')
    expect(article('2').querySelector('.failed')!.textContent).toBe('Write the comment first.')
    await send('2', null, 'Not before Maha agrees.')
    expect(at.held).toMatchObject([{ on: '1', said: 'approved', authorName: 'Lina' }, { on: '2', said: 'change', body: 'Not before Maha agrees.', authorName: 'Lina' }])
    expect(counts()).toEqual(['Waiting 1', 'Approved 1', 'Changes 1'])
    // Opened again: what she asked, and a yes can be given; one approved has only a change to ask.
    article('2').querySelector<HTMLButtonElement>('.fold')!.click()
    expect(article('2').querySelector('.asked')!.textContent).toBe('Not before Maha agrees.')
    expect(button(article('2'), 'Approve')).toBeDefined()
    article('1').querySelector<HTMLButtonElement>('.fold')!.click()
    expect([button(article('1'), 'Approve'), button(article('1'), 'Request a change')?.textContent]).toEqual([undefined, 'Request a change'])
    // One count at a time.
    button(document, 'Approved 1')!.click()
    expect(['1', '2', '3'].map((of) => article(of).hidden)).toEqual([false, true, true])
    button(document, 'Waiting 1')!.click()
    expect(['1', '2', '3'].map((of) => article(of).hidden)).toEqual([false, false, false])
  })

  it('keeps an answer given with no connection, says so, and sends it once there is one, the same however often', async () => {
    const at = server(made([THREAD, BAG]).html)
    await at.open()
    at.state.away = true
    button(article('1'), 'Approve')!.click()
    await send('1', 'Lina')
    button(article('2'), 'Approve')!.click()
    await settle()
    expect([line('1'), line('2'), counts()[1]]).toEqual(['Approved, 23 February, Not sent yet', 'Approved, 23 February, Not sent yet', 'Approved 2'])
    // The page is closed and opened again, still with none.
    await at.open()
    expect([line('1'), at.held.length]).toEqual(['Approved, 23 February, Not sent yet', 0])
    at.state.away = false
    window.dispatchEvent(new Event('online'))
    await settle()
    expect(at.held.map(({ on, authorName }) => [on, authorName])).toEqual([['1', 'Lina'], ['2', 'Lina']])
    expect(line('1')).toBe('Approved, 23 February')
    const keys = at.answer.mock.calls.filter(([{ on }]) => on === '1').map(([{ key }]) => key)
    expect(new Set(keys).size).toBe(1)
    expect(keys.length).toBeGreaterThan(1)
  })

  it('is where she left it tomorrow, with the words she was writing, and has what somebody else answered', async () => {
    const at = server(made([THREAD, BAG, SLIDES]).html)
    await at.open()
    button(article('1'), 'Approve')!.click()
    await send('1', 'Lina')
    button(article('3'), 'Request a change')!.click()
    const box = article('3').querySelector('textarea')!
    box.value = 'Slide 6'
    box.dispatchEvent(new Event('input'))
    at.held.push({ id: 'omar', on: '2', said: 'change', createdAt: '2027-02-23T08:00:00.000Z' })
    await at.open()
    expect([isShut('1'), line('2'), counts()[0]]).toEqual([true, 'Change requested, 23 February', 'Waiting 1'])
    expect(article('3').querySelector('textarea')!.value).toBe('Slide 6')
    expect(article('3').querySelector<HTMLElement>('form')!.hidden).toBe(false)
    // Her name is known, so the box has only the words.
    expect(article('3').querySelector('input')!.parentElement!.hidden).toBe(true)
  })

  it('an Update puts what changed since her answer first and says so, and leaves the rest folded', async () => {
    const first = made([THREAD, BAG, SLIDES])
    const at = server(first.html)
    await at.open()
    for (const of of ['1', '2']) {
      button(article(of), 'Approve')!.click()
      if (of === '1') await send('1', 'Lina')
      await settle()
    }
    const again = made([THREAD, says(BAG, 'cap', 'New.'), SLIDES], 'en', row(first))
    Object.assign(at.state, { html: again.html, writtenAt: '2027-02-23T09:00:00.000Z' })
    // Never under her finger, and never while she writes.
    window.dispatchEvent(new Event('pointerdown'))
    await settle(80_000)
    expect(read(article('2'), '.texts pre')[0]).toContain('This bag')
    button(article('3'), 'Request a change')!.click()
    window.dispatchEvent(new Event('pointerup'))
    await settle(2_000)
    expect(read(article('2'), '.texts pre')[0]).toContain('This bag')
    article('3').querySelector('textarea')!.blur()
    await settle(2_000)
    expect(read(article('2'), '.texts pre')[0]).toBe('New.')
    expect([...document.querySelectorAll<HTMLElement>('article[data-of]')].map(({ dataset }) => dataset.of)).toEqual(['2', '1', '3'])
    expect([isShut('2'), article('2').querySelector<HTMLElement>('.changed')!.hidden, isShut('1'), counts()[0]]).toEqual([false, false, true, 'Waiting 2'])
    expect(at.host.laid).toHaveBeenCalledTimes(2)
    // Her yes is to these words from now.
    button(article('2'), 'Approve')!.click()
    await settle()
    expect([at.held.at(-1)!.on, article('2').querySelector<HTMLElement>('.changed')!.hidden]).toEqual(['2.2', true])
  })

  it('has one that is out folded and in no count, with a change to ask, and says that the link has ended', async () => {
    const at = server(made([{ ...THREAD, episodeStage: 'published' }, BAG], 'ar').html)
    await at.open()
    expect([line('1'), isShut('1'), counts()]).toEqual(['نُشر', true, ['بانتظار ردّك 1', 'موافقة 0', 'تعديل 0']])
    article('1').querySelector<HTMLButtonElement>('.fold')!.click()
    expect([button(article('1'), 'موافقة'), button(article('1'), 'طلب تعديل')?.textContent]).toEqual([undefined, 'طلب تعديل'])
    at.state.over = true
    await settle(80_000)
    expect(document.querySelector('.over')!.textContent).toBe('انتهى هذا الرابط.')
    expect(button(article('2'), 'موافقة')).toBeUndefined()
  })
})
