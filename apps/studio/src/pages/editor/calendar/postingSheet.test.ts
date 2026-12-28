/** The sheet somebody posts from, as it opens and as it is pressed (ADR 0258 point 14; jobs 28 and 69). */
import { runInThisContext } from 'node:vm'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import type { ShownAnswer } from '@katib/core/handoffPage'
import { postingSheetHtml, sheetNews, sheetWaits, type SheetMemory } from '@katib/core/postingSheet'
import { picturesOnSheet } from '@katib/core/sheetPictures'
import { runPostingSheet, sheetScript, type SheetHost } from '@katib/core/postingSheetPage'
import { copyOnSheet, followSheet, momentOnSheet } from '@katib/core/sheetFollow'
import { publishLanguageFor } from '@katib/packs'
import { postText } from './asPasted'
import { postingSheetOf } from './postingSheet'

const PROJECT = { id: 'cafe', title: 'Rawa, Riyadh opening', metadata: { projectTypeId: 'project.campaign', timeZone: 'Asia/Riyadh' } } as unknown as Project
const part = (id: string, role: string, body: string) => ({ id, role, title: '', body })
const CAPTION = 'افتتحنا في الرياض. اطلب قبل ظهر الثلاثاء.\nRiyadh, we are open. Order by <Tuesday> & noon.\n\n#قهوة_الرياض #coffee'
const doc = (id: string, kind: string, sections: object[], more: object = {}) =>
  ({ id, projectId: 'cafe', title: id, formatId: `format.${kind}`, status: 'draft', notes: 'TEAM-NOTES', createdAt: '', updatedAt: '', day: '2027-03-14', episodeStage: 'approved', sections, comments: [{ id: 'c', body: 'A-COMMENT' }], ...more }) as unknown as StudioDocument
const THREAD = doc('thread', 'x-thread', ['Why here?', 'One.', 'Two.', 'Three.', 'Four.', 'Come.'].map((body, at) => part(`t${at}`, at === 0 ? 'hook' : at === 5 ? 'cta' : 'point', body)), { title: 'ليش جينا؟', hour: '09:00' })
const OPEN = doc('open', 'instagram-post', [part('cap', 'caption', CAPTION), part('pic', 'picture', 'Shop door\nNOT-THE-NAME'), part('on', 'on-picture', 'ON-THE-PICTURE'), part('first', 'first-comment', 'The price is 109 riyals.'), part('alt', 'alt-text', 'An open door.')], { title: 'We open today', hour: '09:10', pinned: true, makes: 'Omar' })
const HELD = doc('film', 'tiktok-video', [part('s', 'seen', 'SEEN'), part('c', 'caption', 'HELD-CAPTION')], { title: '11:58, again', hour: '12:00', episodeStage: 'hold' })
const LAWYER = doc('lawyer', 'x-post', [part('w', 'words', 'LAWYER-WORDS')], { title: 'The price', day: '2027-03-15', episodeStage: 'review' })
const NO_DAY = doc('none', 'x-post', [part('n', 'words', 'NO-DAY')], { day: undefined })
const POSTS = [LAWYER, HELD, NO_DAY, OPEN, THREAD]

const sheetOf = (posts = POSTS, language = 'en', platforms?: string[]) => postingSheetOf(posts, PROJECT, publishLanguageFor(language), platforms && new Set(platforms))
const pageOf = (html: string) => new DOMParser().parseFromString(html, 'text/html')
const texts = (page: Document, on: string) => [...page.querySelectorAll(`[data-post="${on}"] pre`)].map(({ textContent }) => textContent)

describe('what is on it', () => {
  it('has the days, the posts by the hour, and each text by itself, exactly as Copy caption gives it', () => {
    const page = pageOf(postingSheetHtml(sheetOf()))
    expect([...page.querySelectorAll('.days h2')].map(({ textContent }) => textContent)).toEqual(['Sunday, March 14', 'Monday, March 15'])
    expect(page.querySelector('h1')!.textContent).toBe('Rawa, Riyadh opening · Riyadh time')
    expect([...page.querySelectorAll('.days li')].map((row) => [...row.querySelectorAll('.hour, bdi, .state')].map(({ textContent }) => textContent))).toEqual([
      ['09:00', 'ليش جينا؟', 'X, thread of 6 posts', ''],
      ['09:10', 'We open today', 'Instagram, post', ''],
      ['12:00', '11:58, again', 'TikTok, video', 'On hold'],
      ['', 'The price', 'X, post', 'In review'],
    ])
    expect(texts(page, 'thread')).toEqual(['Why here?', 'One.', 'Two.', 'Three.', 'Four.', 'Come.'])
    expect([...page.querySelectorAll('[data-post=thread] h3')].map(({ textContent }) => textContent)).toEqual([1, 2, 3, 4, 5, 6].map((at) => `Post ${at} of 6`))
    // The caption, the alt text, the first comment, whatever order the page has them in.
    expect([...page.querySelectorAll('[data-post=open] h3')].map(({ textContent }) => textContent)).toEqual(['Caption', 'Alt text', 'First comment'])
    expect(texts(page, 'open')).toEqual([OPEN.sections[0]!, OPEN.sections[4]!, OPEN.sections[3]!].map((section) => postText(OPEN, section)))
    const facts = [...page.querySelectorAll('[data-post=open] .facts')].map(({ textContent }) => textContent)
    expect(facts).toEqual(['09:10 · Instagram, post · pinned', 'Picture: Shop door, by Omar'])
    expect(page.querySelector('[data-post=open] .top span')!.textContent).toBe('2 of 3')
  })

  it('keeps every other word of the campaign off, and all the words of a post that may not go out', () => {
    const html = postingSheetHtml(sheetOf())
    for (const word of ['TEAM-NOTES', 'A-COMMENT', 'ON-THE-PICTURE', 'NOT-THE-NAME', 'HELD-CAPTION', 'LAWYER-WORDS', 'SEEN', 'NO-DAY']) expect(html).not.toContain(word)
    expect(sheetOf().posts.filter(({ state }) => state === 'held').map(({ texts }) => texts)).toEqual([[], []])
    const instagram = postingSheetHtml(sheetOf(POSTS, 'en', ['instagram']))
    expect(pageOf(instagram).querySelectorAll('article')).toHaveLength(1)
    expect(instagram).not.toContain('Why here?')
  })

  it('is in Arabic for an Arabic project, with a story’s sticker under its number', () => {
    const stories = doc('stories', 'instagram-stories', [part('s1', 'seen', 'a'), part('v1', 'to-tap', 'rawa.sa'), part('s2', 'seen', 'b'), part('v2', 'to-tap', '')], { title: 'يوم الافتتاح', hour: '08:00' })
    const page = pageOf(postingSheetHtml(sheetOf([...POSTS, stories], 'ar')))
    expect(page.documentElement.dir).toBe('rtl')
    expect([...page.querySelectorAll('.days small')].map(({ textContent }) => textContent)).toEqual(['Instagram، قصتان', 'X، سلسلة من 6 منشورات', 'Instagram، منشور، يُثبَّت', 'TikTok، فيديو', 'X، منشور'])
    expect([...page.querySelectorAll('.days .state')].map(({ textContent }) => textContent)).toEqual(['', '', '', 'موقوف', 'قيد المراجعة'])
    expect(page.querySelector('[data-post=stories] h3')!.textContent).toBe('القصة 1، الملصق')
    expect(texts(page, 'stories')).toEqual(['rawa.sa'])
    expect(page.querySelector('h1')!.textContent).toMatch(/بتوقيت/)
  })
})

describe('a bio that changes', () => {
  const PROFILE = doc('profile', 'profile', [{ ...part('now', 'bio-instagram', 'BIO-NOW') }, { ...part('new', 'bio-instagram', 'قهوة محمّصة بعد طلبك.\nالرياض، حي الملقا.'), from: '2027-03-14' }, { ...part('tik', 'bio-tiktok', 'New on TikTok.'), from: '2027-03-15' }, { ...part('snap', 'bio-snapchat', ''), from: '2027-03-15' }], { day: undefined })
  const rows = (page: Document) => [...page.querySelectorAll('.days section')].map((day) => [...day.querySelectorAll('.name')].map((name) => [...name.querySelectorAll('bdi')].map(({ textContent }) => textContent).join(' | ')))

  it('is first on its day, with its words to copy, and the one the account has already is not there', () => {
    const page = pageOf(postingSheetHtml(sheetOf([...POSTS, PROFILE])))
    expect(rows(page)).toEqual([['New bio | Instagram', 'ليش جينا؟ | X, thread of 6 posts', 'We open today | Instagram, post', '11:58, again | TikTok, video'], ['New bio | TikTok', 'The price | X, post']])
    expect(texts(page, 'do:new')).toEqual(['قهوة محمّصة بعد طلبك.\nالرياض، حي الملقا.'])
    expect(page.documentElement.outerHTML).not.toContain('BIO-NOW')
    expect(rows(pageOf(postingSheetHtml(sheetOf([...POSTS, PROFILE], 'ar', ['tiktok'])))).at(-1)).toEqual(['نبذة جديدة | TikTok'])
  })
})

describe('what is new on it', () => {
  const at = '2027-03-13T06:00:00.000Z'
  const first = sheetNews(sheetOf().posts, null, at).memory
  const changedCaption = { ...OPEN, sections: OPEN.sections.map((section) => (section.id === 'cap' ? { ...section, body: 'New.' } : section)) }

  it('nothing the first time and nothing where nothing changed', () => {
    const { news } = sheetNews(sheetOf().posts, first, '2027-03-14T06:00:00.000Z')
    expect(Object.values(news).every(({ changed, added, late, fresh }) => Object.keys(changed).length === 0 && !added && !late && !fresh)).toBe(true)
    expect(sheetWaits(sheetOf().posts, first)).toBe(0)
  })

  it('names the text that changed and when, and keeps saying so at the next one', () => {
    const now = '2027-03-14T06:20:00.000Z'
    const posts = sheetOf([changedCaption, THREAD, { ...HELD, hour: '13:00' }, LAWYER, doc('new', 'x-post', [part('n', 'words', 'New one.')])]).posts
    expect(sheetWaits(posts, first)).toBe(3)
    const { memory, news } = sheetNews(posts, first, now)
    expect(news.open).toEqual({ changed: { cap: now }, added: null, late: false, fresh: true })
    expect(news.film).toMatchObject({ changed: { facts: now }, fresh: false })
    expect(news.new).toMatchObject({ added: now, changed: {} })
    expect(news.thread!.changed).toEqual({})
    const page = pageOf(postingSheetHtml(sheetOf([changedCaption]), news))
    expect(page.querySelector('.days .news')!.textContent).toBe('Changed 14 March, 09:20')
    expect(page.querySelector('[data-text=cap] .news')!.textContent).toBe('Changed 14 March, 09:20')
    expect(page.querySelector('[data-text=first] .news')).toBeNull()
    expect(sheetNews(posts, memory, '2027-03-15T06:00:00.000Z').news.open).toMatchObject({ changed: { cap: now }, fresh: false })
  })

  it('says first of a post that is out that it has changed since', () => {
    const out = (from: StudioDocument) => sheetOf([{ ...from, episodeStage: 'published' }]).posts
    const sent: SheetMemory = { open: { ...first.open!, out: JSON.stringify(Object.entries(first.open!.texts).sort(([a], [b]) => (a < b ? -1 : 1))) } }
    expect(sheetNews(out(OPEN), sent, at).news.open!.late).toBe(false)
    expect(sheetNews(out(changedCaption), sent, at).news.open!.late).toBe(true)
    // Its own article begins with it.
    const page = pageOf(postingSheetHtml({ ...sheetOf(), posts: out(changedCaption) }, sheetNews(out(changedCaption), sent, at).news))
    expect(page.querySelector<HTMLElement>('article .late')).toMatchObject({ hidden: false, textContent: 'Changed since it was published' })
  })
})

describe('what it does', () => {
  let stop: AbortController
    beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2027-03-14T06:00:00.000Z') })
    stop = new AbortController()
    for (const target of [window, document]) {
      const own = target.addEventListener.bind(target) as typeof window.addEventListener
      vi.spyOn(target, 'addEventListener').mockImplementation(((kind: string, run: EventListener, options?: boolean | AddEventListenerOptions) => {
        own(kind, run, { ...(typeof options === 'boolean' ? { capture: options } : options), signal: stop.signal })
      }) as typeof window.addEventListener)
    }
    window.scrollTo = vi.fn() as typeof window.scrollTo
    window.scrollBy = vi.fn() as typeof window.scrollBy
    Element.prototype.scrollIntoView = vi.fn()
    localStorage.clear()
    location.hash = ''
  })
  afterEach(() => {
    stop.abort()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })
  const write = (html: string, written = '2027-03-14T05:00:00.000Z') => {
    const page = pageOf(html)
    document.documentElement.lang = page.documentElement.lang
    document.body.replaceWith(document.importNode(page.body, true))
    document.body.dataset.written = written
  }
  const go = async (on: string) => {
    location.hash = `#post-${on}`
    await settle()
  }
  const article = (on: string) => document.querySelector<HTMLElement>(`article[data-post="${on}"]`)!
  const button = (on: string, name: string) => [...article(on).querySelectorAll('button')].find(({ textContent, hidden }) => textContent === name && !hidden)
  const rowSays = (on: string) => document.querySelector(`.days a[href="#post-${on}"] .state`)!.textContent
  const settle = () => vi.advanceTimersByTimeAsync(100)

  /** A server with the sheet's own answers, that can be out of reach. */
  function server() {
    const held: ShownAnswer[] = []
    const state = { away: false, over: false, writtenAt: '2027-03-14T05:00:00.000Z', html: '' }
    const host: SheetHost = {
      read: () => Promise.resolve(state.over ? 'ended' : state.away ? null : { answers: [...held], writtenAt: state.writtenAt }),
      press: (on, said) => {
        if (state.over) return Promise.resolve('ended')
        if (state.away) return Promise.reject(new TypeError('offline'))
        const answer: ShownAnswer = { id: `a${held.length}`, on, said, createdAt: new Date().toISOString() }
        held.push(answer)
        return Promise.resolve(answer)
      },
      page: () => {
        const page = pageOf(state.html)
        page.body.dataset.written = state.writtenAt
        return Promise.resolve(page)
      },
    }
    return { held, state, host }
  }

  it('the script as a file carries it stands by itself, and a post that is held has no button but the two that turn', async () => {
    write(postingSheetHtml(sheetOf(), {}, { script: 'x' }))
    runInThisContext(sheetScript())
    expect(document.querySelector<HTMLElement>('.days')!.hidden).toBe(false)
    expect(article('open').hidden).toBe(true)
    await go('film')
    expect([...article('film').querySelectorAll('button')].filter(({ hidden }) => !hidden).map(({ textContent }) => textContent)).toEqual(['Previous', 'Next'])
    expect(button('film', 'Next')!.disabled).toBe(true)
    button('film', 'Previous')!.click()
    expect(location.hash).toBe('#post-open')
    // `replaceState` says nothing to anybody: the page shows the post itself.
    expect(article('open').hidden).toBe(false)

    button('open', 'Published')!.click()
    await settle()
    expect(rowSays('open')).toBe('Published')
    expect(article('open').querySelector('.said')!.textContent).toBe('Published, 14 March, 09:00')
    expect(Object.keys(localStorage)).toEqual(['katib.sheet.cafe'])
    // Opened again it still says so, and it can be taken back.
    write(postingSheetHtml(sheetOf()))
    runInThisContext(sheetScript())
    expect(rowSays('open')).toBe('Published')
    button('open', 'Undo')!.click()
    expect(rowSays('open')).toBe('')
  })

  it('copies the text whole, and where it is refused selects it and says no more than that', async () => {
    write(postingSheetHtml(sheetOf()))
    runPostingSheet(momentOnSheet, followSheet, copyOnSheet, picturesOnSheet, null)
    await go('open')
    const writeText = vi.fn(async (_text: string) => {})
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } })
    button('open', 'Copy')!.click()
    await settle()
    expect(writeText).toHaveBeenCalledWith(postText(OPEN, OPEN.sections[0]!))
    expect(button('open', 'Copied')).toBeDefined()
    await vi.advanceTimersByTimeAsync(2_100)
    expect(button('open', 'Copied')).toBeUndefined()

    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => Promise.reject(new Error('refused')) } })
    // A browser that says it copied and asked for no words copied nothing.
    document.execCommand = vi.fn(() => true)
    button('open', 'Copy')!.click()
    await settle()
    expect(button('open', 'Copied')).toBeUndefined()
    expect(button('open', 'Selected')).toBeDefined()
    expect(getSelection()!.toString()).toBe(postText(OPEN, OPEN.sections[0]!))
  })

  it('Published goes to the server once, waits where there is no connection, and is sent when it is back', async () => {
    const { held, state, host } = server()
    write(postingSheetHtml(sheetOf()))
    runPostingSheet(momentOnSheet, followSheet, copyOnSheet, picturesOnSheet, host)
    await settle()
    state.away = true
    await go('open')
    button('open', 'Published')!.click()
    await settle()
    expect(rowSays('open')).toBe('Published')
    expect(article('open').querySelector('.said')!.textContent).toBe('Published, 14 March, 09:00, Not sent yet')
    expect(JSON.parse(localStorage.getItem('katib.sheet./')!)).toMatchObject({ open: { said: 'published', waits: true } })
    state.away = false
    window.dispatchEvent(new Event('online'))
    await settle()
    expect(held.map(({ on, said }) => [on, said])).toEqual([['open', 'published']])
    expect(article('open').querySelector('.said')!.textContent).not.toContain('Not sent')
    expect(localStorage.length).toBe(0)
  })

  it('pressed and taken back with no connection says nothing to the server', async () => {
    const { held, state, host } = server()
    write(postingSheetHtml(sheetOf()))
    runPostingSheet(momentOnSheet, followSheet, copyOnSheet, picturesOnSheet, host)
    await settle()
    state.away = true
    button('open', 'Published')!.click()
    await settle()
    button('open', 'Undo')!.click()
    await settle()
    state.away = false
    window.dispatchEvent(new Event('online'))
    await settle()
    expect(held).toEqual([])
    expect(rowSays('open')).toBe('')
  })

  it('what somebody else pressed comes, and what the studio had already read does not stand over its stage', async () => {
    const { held, host } = server()
    held.push({ id: 'x', on: 'open', said: 'published', createdAt: '2027-03-14T05:30:00.000Z' }, { id: 'y', on: 'thread', said: 'published', createdAt: '2027-03-14T05:50:00.000Z' })
    write(postingSheetHtml(sheetOf(), {}, { seen: '2027-03-14T05:30:00.000Z' }))
    runPostingSheet(momentOnSheet, followSheet, copyOnSheet, picturesOnSheet, host)
    await settle()
    // The writer put `open` back after its press; `thread`'s is news.
    expect(rowSays('open')).toBe('')
    expect(rowSays('thread')).toBe('Published')
  })

  it('an Update comes in on its own, never while a finger is down or a copy is said, and she stays on her post', async () => {
    const { state, host } = server()
    write(postingSheetHtml(sheetOf()))
    runPostingSheet(momentOnSheet, followSheet, copyOnSheet, picturesOnSheet, host)
    await settle()
    await go('open')
    const sent = sheetNews(sheetOf().posts, null, '').memory
    const changed = { ...OPEN, sections: OPEN.sections.map((section) => (section.id === 'cap' ? { ...section, body: 'New words.' } : section)) }
    const sheet = sheetOf([changed, THREAD])
    state.html = postingSheetHtml(sheet, sheetNews(sheet.posts, sent, '2027-03-14T06:10:00.000Z').news)
    state.writtenAt = '2027-03-14T06:10:00.000Z'
    // A press that moves the focus: something inside the page loses it while the finger is down.
    window.dispatchEvent(new Event('pointerdown'))
    button('open', 'Copy')!.focus()
    await vi.advanceTimersByTimeAsync(80_000)
    expect(texts(document, 'open')[0]).toBe(postText(OPEN, OPEN.sections[0]!))
    window.dispatchEvent(new Event('pointerup'))
    await vi.advanceTimersByTimeAsync(1_000)
    expect(texts(document, 'open')[0]).toBe('New words.')
    expect(article('open').hidden).toBe(false)
    expect(article('open').querySelector('[data-text=cap] .news')!.textContent).toBe('Changed 14 March, 09:10')
    expect((document.activeElement as HTMLElement).dataset.key).toBe('copy open cap')
  })

  it('says of a post she published, and that changed since, that it has, and Published can be pressed again', async () => {
    const { held, state, host } = server()
    write(postingSheetHtml(sheetOf()))
    runPostingSheet(momentOnSheet, followSheet, copyOnSheet, picturesOnSheet, host)
    await settle()
    await go('open')
    button('open', 'Published')!.click()
    await settle()
    const sent = sheetNews(sheetOf().posts, null, '').memory
    const changed = { ...OPEN, sections: OPEN.sections.map((section) => (section.id === 'cap' ? { ...section, body: 'New words.' } : section)) }
    const sheet = sheetOf([changed])
    state.html = postingSheetHtml(sheet, sheetNews(sheet.posts, sent, '2027-03-14T06:10:00.000Z').news)
    state.writtenAt = '2027-03-14T06:10:00.000Z'
    await vi.advanceTimersByTimeAsync(80_000)
    expect(article('open').querySelector<HTMLElement>('.late')!.hidden).toBe(false)
    expect(rowSays('open')).toBe('Published')
    await vi.advanceTimersByTimeAsync(3_600_000)
    button('open', 'Published')!.click()
    await settle()
    expect(held.map(({ said }) => said)).toEqual(['published', 'published'])
    expect(article('open').querySelector<HTMLElement>('.late')!.hidden).toBe(true)
  })

  it('says that the link has ended', async () => {
    const { state, host } = server()
    write(postingSheetHtml(sheetOf()))
    runPostingSheet(momentOnSheet, followSheet, copyOnSheet, picturesOnSheet, host)
    await settle()
    state.over = true
    button('open', 'Published')!.click()
    await settle()
    expect(document.querySelector<HTMLElement>('.over')).toMatchObject({ hidden: false, textContent: 'This link has ended.' })
  })
})
