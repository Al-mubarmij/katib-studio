/** A page marked as sent in one press, and what is kept of it (ADR 0259 point 8). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeVersion, type DocumentVersion, type Project, type StudioDocument } from '@katib/core'
import { formatFor } from '@katib/packs'
import { changedSince, wentAs } from './wentParts'
import { outWords } from '@/shared/outWords'
import { dayWordsIn } from '@katib/core/posts'
import { WENT } from '@katib/core/goneOut'
import { chooseStatus } from '@/features/session/goneOutAct'

const NEWSLETTER = 'format.newsletter'
const page = (over: Partial<StudioDocument> = {}): StudioDocument => ({
  id: 'email-2', title: 'Email 2', formatId: NEWSLETTER, status: 'final',
  sections: [{ id: 's1', title: 'Hook', body: '89 riyals a month, all in.' }],
  createdAt: '2027-03-01T00:00:00.000Z', updatedAt: '2027-03-01T00:00:00.000Z', ...over,
})

function studio(open: StudioDocument, project: Partial<Project> = { metadata: { timeZone: 'Asia/Riyadh' } }) {
  const kept: DocumentVersion[] = []
  const now = { page: open }
  const choose = (status: string) =>
    chooseStatus(status, {
      page: () => now.page,
      project: project as Project,
      language: 'en',
      apply: (change) => void (now.page = change(now.page)),
      keep: (doc, label, id) => void kept.unshift({ ...makeVersion(doc, '2027-03-07T18:00:00.000Z', label), id }),
    })
  return { now, kept, choose }
}

describe('a page marked as sent', () => {
  beforeEach(() => vi.useFakeTimers().setSystemTime(new Date('2027-03-07T18:00:00.000Z')))
  afterEach(() => vi.useRealTimers())

  it('takes the word of its Format and the day, and keeps a version of what went', () => {
    const { now, kept, choose } = studio(page())
    choose('sent')
    expect(now.page).toMatchObject({ episodeStage: 'sent', day: '2027-03-07', status: 'final' })
    expect(kept).toHaveLength(1)
    expect(kept[0]!.id.startsWith(WENT)).toBe(true)
    expect(kept[0]!.label).toBe(outWords(now.page, dayWordsIn('en', null)))
    expect(kept[0]!.snapshot.sections[0]!.body).toBe('89 riyals a month, all in.')
    // Pressed again, it is what it is.
    choose('sent')
    expect(kept).toHaveLength(1)
  })

  it('leaves a day it has already come to, and brings back one that has not come', () => {
    const early = studio(page({ day: '2027-03-05', hour: '09:00' }))
    early.choose('sent')
    expect(early.now.page).toMatchObject({ day: '2027-03-05', hour: '09:00' })
    const later = studio(page({ day: '2027-03-09' }))
    later.choose('sent')
    expect(later.now.page.day).toBe('2027-03-07')
  })

  it('says that its words changed since, and holds the ones that went', () => {
    const { now, kept, choose } = studio(page())
    choose('sent')
    expect(changedSince(now.page, wentAs(now.page, kept)!)).toBe(false)
    now.page = { ...now.page, sections: [{ ...now.page.sections[0]!, body: '109 riyals a month, all in.' }] }
    const went = wentAs(now.page, kept)!
    expect(changedSince(now.page, went)).toBe(true)
    expect(went.snapshot.sections[0]!.body).toContain('89')
  })

  it('goes back by another status, and the version stays; sent again, it is the newer one', () => {
    const { now, kept, choose } = studio(page())
    choose('sent')
    choose('draft')
    expect(now.page.episodeStage).toBeUndefined()
    expect(now.page.status).toBe('draft')
    expect(kept).toHaveLength(1)
    now.page = { ...now.page, title: 'Email 2, again' }
    choose('sent')
    expect(wentAs(now.page, kept)!.snapshot.title).toBe('Email 2, again')
  })

  it('without a version of its own, has the first save of it as gone', () => {
    const out = page({ episodeStage: 'sent', day: '2027-03-07' })
    const save = (id: string, snapshot: StudioDocument): DocumentVersion => ({ ...makeVersion(snapshot, id, id), id })
    const versions = [save('3', { ...out, title: 'typed in since' }), save('2', out), save('1', page())]
    expect(wentAs(out, versions)!.id).toBe('2')
    expect(wentAs(out, [])).toBeNull()
    // Copied without its history, and typed in since: nothing says how it went.
    expect(wentAs(out, versions.slice(0, 2))).toBeNull()
  })

  it('does nothing where the Format has no such word', () => {
    const { now, kept, choose } = studio(page({ formatId: 'format.article' }))
    expect(formatFor('format.article').goesOut).toBeUndefined()
    choose('sent')
    expect(now.page.episodeStage).toBeUndefined()
    expect(kept).toHaveLength(0)
  })
})
