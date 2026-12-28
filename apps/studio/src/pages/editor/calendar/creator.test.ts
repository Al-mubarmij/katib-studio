/** A creator's page and the posts that go out on their account (ADR 0258 point 19; job 33). */
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import { runApprovalSheet, type ApprovalHost } from '@katib/core/approvalSheetPage'
import { creatorOf, setCreator } from '@katib/core/posts'
import { copyOnSheet, followSheet, momentOnSheet } from '@katib/core/sheetFollow'
import { picturesOnSheet } from '@katib/core/sheetPictures'
import { publishLanguageFor } from '@katib/packs'
import type { SentPage } from '../publish/sentPages'
import { creatorPages } from './creatorFile'
import { calendarCsv } from './monthFile'
import { postingSheetOf } from './postingSheet'
import { changed, heldBy, listed, pageToApprove, postsOf } from './postsToApprove'

const PROJECT = { id: 'cafe', title: 'روى في الرياض', metadata: { timeZone: 'Asia/Riyadh' } } as unknown as Project
const part = (id: string, role: string, body: string, title = '') => ({ id, role, title, body })
const doc = (id: string, kind: string, sections: object[], more: object = {}) => ({ id, projectId: 'cafe', title: id, formatId: `format.${kind}`, status: 'draft', notes: '', createdAt: '', updatedAt: '', sections, ...more }) as unknown as StudioDocument
const DANA = doc('dana', 'creator', [part('m', 'message', 'ما نحمّصها إلا إذا طلبتها.', 'الرسالة'), part('f', 'facts', 'نحمّصها كل أربعاء.\n\n89 ريالًا.', 'الحقائق'), part('n', 'not-to-say', '', 'ما لا يُقال'), part('d', 'disclosure', '«إعلان» في أول سطر.', 'التنويه'), part('c', 'code', 'DANA10', 'الكود')], { title: 'دانة' })
const video = (id: string, day: string, more: object = {}) => doc(id, 'tiktok-video', [part(`${id}-s`, 'seen', 'كوب'), part(`${id}-c`, 'caption', 'تجيك محمّصة كل أربعاء، تجنن.')], { day, hour: '20:00', creator: 'dana', ...more })
const [LATE, EARLY, HELD] = [video('late', '2027-03-20'), video('early', '2027-03-09'), video('held', '2027-03-14', { episodeStage: 'hold' })]
const OURS = doc('ours', 'instagram-post', [part('o', 'caption', 'لنا وحدنا')], { day: '2027-03-10' })
const LOST = video('lost', '2027-03-11', { creator: 'nobody' })
const JOB = [DANA, LATE, OURS, HELD, EARLY, LOST]
const AR = publishLanguageFor('ar')
const send = (job = JOB, before?: SentPage) => pageToApprove(postsOf('dana', job), PROJECT, AR, 'نورة', before, { job, creator: job.find(({ id }) => id === 'dana')! })
const row = (page: ReturnType<typeof send>): SentPage => ({ id: 'l', url: '', ownerKey: '', forWhom: 'Dana', createdAt: '', expiresAt: '', broughtCommentIds: [], asks: page.asks!, posts: { ...page.posts!, writtenAt: '' } })
const pageOf = (html: string) => new DOMParser().parseFromString(html, 'text/html')
const says = (document: StudioDocument, id: string, body: string) => ({ ...document, sections: document.sections.map((one) => (one.id === id ? { ...one, body } : one)) })
const after = (id: string, next: StudioDocument) => JOB.map((one) => (one.id === id ? next : one))

describe('whose account a post goes out on', () => {
  it('is set and taken away, and leaves no key', () => {
    expect(creatorOf(setCreator(OURS, 'dana'))).toBe('dana')
    expect('creator' in setCreator(EARLY, null)).toBe(false)
    expect(setCreator(EARLY, 'dana')).toBe(EARLY)
  })

  it('is said to a client, in the list and on the page, and is nobody once their page is gone', () => {
    expect(listed(JOB, PROJECT, 'en').map(({ facts }) => facts.replace(/[\u2066-\u2069]/g, ''))).toEqual(['Mar 9 · TikTok · Video · دانة', 'Mar 10 · Instagram · Post', 'Mar 11 · TikTok · Video', 'Mar 14 · TikTok · Video · دانة', 'Mar 20 · TikTok · Video · دانة'])
    const page = pageOf(pageToApprove([{ document: EARLY }], PROJECT, AR, undefined, undefined, { job: JOB }).html)
    expect(page.querySelector('.when')!.textContent).toContain('دانة')
    expect(page.querySelector('.told')).toBeNull()
  })

  it('is a column of the calendar, and the post is not for whoever posts on the campaign’s own', () => {
    const csv = calendarCsv([OURS, EARLY], [], false, [{ id: 'dana', name: 'دانة' }]).split(/\r?\n/)
    expect(csv[0]).toContain('"Pinned","Creator"')
    expect(csv[1]).toMatch(/"دانة"$/)
    expect(calendarCsv([OURS], [], false, [{ id: 'dana', name: 'دانة' }])).not.toContain('Creator')
    expect(postingSheetOf(JOB, PROJECT, AR).posts.map(({ on }) => on)).toEqual(['ours', 'lost'])
  })
})

describe('the page a creator is sent', () => {
  it('has what the writer wrote for them, then their own posts in order, and nothing else', () => {
    const page = pageOf(send().html)
    expect(page.querySelector('h1')!.textContent).toContain('دانة')
    expect([...page.querySelectorAll('.told h2')].map(({ textContent }) => textContent)).toEqual(['الرسالة', 'الحقائق', 'التنويه', 'الكود'])
    expect(page.querySelector('.told .seen pre')!.textContent).toBe('«إعلان» في أول سطر.')
    expect(page.querySelector('.told [data-text] pre')!.textContent).toBe('DANA10')
    expect([...page.querySelectorAll('article h2')].map(({ textContent }) => textContent)).toEqual(['early', 'late'])
    expect(page.querySelector('.when')!.textContent).not.toContain('دانة')
    expect(page.body.textContent).not.toContain('لنا وحدنا')
  })

  it('says what changed since, and takes in a post given to them later at the marks the others have', () => {
    const sent = row(send())
    expect(changed(sent, JOB, PROJECT, AR)).toBeUndefined()
    expect(changed(sent, after('dana', says(DANA, 'c', 'DANA15')), PROJECT, AR)).toBe('The page changed since')
    const both = [...after('dana', says(DANA, 'c', 'DANA15')).map((one) => (one.id === 'ours' ? setCreator(one, 'dana') : one))]
    expect(changed(sent, both, PROJECT, AR)).toBe('1 post and the page changed since')
    expect(heldBy(sent, both).map(({ document }) => document.id)).toEqual(['early', 'ours', 'late'])
    const again = send(both, sent)
    expect(again.posts!.at).toEqual(['1', '3', '2'])
    expect(changed(row(again), both, PROJECT, AR)).toBeUndefined()
    // Given back to the campaign, it leaves their page.
    expect(changed(sent, after('early', setCreator(EARLY, null)), PROJECT, AR)).toBe('1 post changed since')
  })

  describe('open', () => {
    afterEach(() => vi.useRealTimers())
    it('copies the code, and counts the posts under what is told', async () => {
      vi.useFakeTimers()
      const written: string[] = []
      Object.assign(navigator, { clipboard: { writeText: (text: string) => Promise.resolve(void written.push(text)) } })
      const lay = (html: string) => {
        const page = pageOf(html)
        document.documentElement.lang = page.documentElement.lang
        document.body.replaceWith(document.importNode(page.body, true))
        const host: ApprovalHost = { read: () => Promise.resolve({ answers: [], writtenAt: null }), answer: () => Promise.resolve(null), page: () => Promise.resolve(null), laid: vi.fn(), name: { get: () => '', set: vi.fn() }, pictures: picturesOnSheet('/', 'ar') }
        runApprovalSheet(momentOnSheet, followSheet, copyOnSheet, host)
      }
      lay(send().html)
      expect(document.querySelector('.told')!.nextElementSibling!.className).toBe('counts')
      const copy = [...document.querySelectorAll('button')].find(({ textContent }) => textContent === 'نسخ')!
      copy.click()
      await vi.advanceTimersByTimeAsync(100)
      expect([written, copy.textContent]).toEqual([['DANA10'], 'نُسخ'])
      await vi.advanceTimersByTimeAsync(2_000)
      expect(copy.textContent).toBe('نسخ')
      lay(send([DANA]).html)
      expect(document.querySelector<HTMLElement>('.counts')!.hidden).toBe(true)
    })
  })
})

const NO_FILES = {} as Parameters<typeof creatorPages>[0]
it('is in the folder for each creator, and nowhere else', async () => {
  const of = await creatorPages(NO_FILES, JOB, OURS, PROJECT, AR)
  expect(Object.keys(of).sort()).toEqual(['dana', 'ours'])
  expect(of.ours!.files).toEqual({})
  const { 'publish.campaign.creator-html': html, 'publish.campaign.creator-docx': word } = of.dana!.files
  expect(pageOf(html as string).querySelectorAll('article')).toHaveLength(2)
  expect((word as Uint8Array).length).toBeGreaterThan(2_000)
  const empty = await creatorPages(NO_FILES, [says(says(says(says(DANA, 'm', ''), 'f', ''), 'd', ''), 'c', '')], DANA, PROJECT, AR)
  expect(empty.dana!.why).toEqual({ 'publish.campaign.creator-html': 'Nothing written yet.' })
})
