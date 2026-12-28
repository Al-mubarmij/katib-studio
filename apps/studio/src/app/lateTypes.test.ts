/**
 * A TYPE'S RECORDS ARRIVE WITH A PROJECT OF ITS KIND (`packages/packs/src/lateTypes.ts`, ADR 0238).
 * Every other test starts with all of them (`testTypeData.ts`); these start without.
 */
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type * as Packs from '@katib/packs'

let packs: typeof Packs
beforeEach(async () => {
  vi.resetModules()
  packs = await import('@katib/packs')
})

const TYPES = ['project.campaign', 'project.podcast'] as const

describe('what the start holds of a type whose records come later', () => {
  it('is its name and its line, and it says so of every Format it owns', async () => {
    for (const late of packs.LATE_TYPES) {
      const { TYPE_DATA: whole } = await late.fetch()
      expect({ id: late.id, label: late.label, blurb: late.blurb, hidden: late.hidden }).toEqual({
        id: whole.type.id,
        label: whole.type.label,
        blurb: whole.type.blurb,
        hidden: whole.type.hidden,
      })
      // Every Format of its own, by how the id begins, and none of the start's or another type's.
      for (const { id } of whole.formats) expect(packs.LATE_TYPES.filter(({ owns }) => owns.test(id)).map((one) => one.id), id).toEqual([late.id])
      for (const id of ['format.long-video', 'format.short-video', 'format.newsletter', 'format.thread', 'format.article']) expect(late.owns.test(id), id).toBe(false)
      // What File > Add document offers from scratch, in the order the type's data lists them.
      const offered = whole.formats.filter(({ id, standaloneCreation }) => standaloneCreation && whole.type.standaloneFormatIds?.includes(id) && !(whole.type.id === 'project.podcast' && whole.type.singleDocumentFormatIds?.includes(id)))
      expect(late.startsBlank).toEqual(offered.map(({ id, label }) => ({ id, label })))
    }
  })

  it.each(TYPES)('names %s before its records are here, and never as a blank project', (id) => {
    const { projectTypeFor, BLANK_PROJECT_TYPE, listProjectTypes } = packs
    expect(projectTypeFor(id).id).toBe(id)
    expect(projectTypeFor(id).label).not.toBe(BLANK_PROJECT_TYPE.label)
    expect(projectTypeFor(id).rootNodes).toEqual([])
    expect(listProjectTypes().map((type) => type.id)).toContain(id)
  })

  it('still opens a project of a kind it has never heard of, as a blank one', () => {
    expect(packs.fetchTypeData(['project.unheard-of', 'format.unheard-of', null, undefined])).toBeUndefined()
    expect(packs.projectTypeFor('project.unheard-of').id).toBe(packs.BLANK_PROJECT_TYPE.id)
    expect(packs.formatFor('format.unheard-of').id).toBe('format.long-video')
  })
})

describe('fetching a type', () => {
  it.each(['project.podcast', 'format.podcast-guest'])('brings the podcast for %s, and nothing twice', async (id) => {
    const { fetchTypeData, formatFor, projectTypeFor, briefProfileFor, arrivedTypes } = packs
    const coming = fetchTypeData([id])
    expect(coming).toBeInstanceOf(Promise)
    await coming
    expect(arrivedTypes().map(({ type }) => type.id)).toEqual(['project.podcast'])
    expect(projectTypeFor('project.podcast').rootNodes.length).toBeGreaterThan(0)
    expect(formatFor('format.podcast-interview').label).toBe('Interview')
    expect(briefProfileFor('brief.podcast')?.promiseFieldId).toBe('show')
    expect(fetchTypeData([id])).toBeUndefined()
  })

  it('asks for nothing when a video or a blank project opens', () => {
    expect(packs.fetchTypeData(['project.long-video', 'format.long-video', 'format.short-video', 'format.newsletter', 'project.blank'])).toBeUndefined()
    expect(packs.arrivedTypes()).toEqual([])
  })

  it('leaves everything as it was when the fetch fails, so it can be asked again', async () => {
    const podcast = packs.LATE_TYPES.find(({ id }) => id === 'project.podcast')!
    const real = podcast.fetch
    podcast.fetch = () => Promise.reject(new Error('offline'))
    await expect(packs.fetchTypeData(['project.podcast'])).rejects.toThrow('offline')
    expect(packs.arrivedTypes()).toEqual([])
    podcast.fetch = real
    await packs.fetchTypeData(['project.podcast'])
    expect(packs.formatFor('format.podcast-solo').label).toBe('Solo')
  })

  it('lists every type it offers, and of their pages none a type has one of', async () => {
    await packs.fetchOfferedTypeData()
    expect(packs.arrivedTypes().map(({ type }) => type.id)).toEqual(['project.campaign', 'project.podcast', 'project.stand-up', 'project.count', 'project.home'])
    const formats = packs.listOfferedFormats().map(({ label }) => label)
    expect(formats).toEqual(expect.arrayContaining(['Message', 'Interview', 'Conversation', 'Solo', 'Guest']))
    for (const once of ['Ideas', 'Questions', 'Episode template']) expect(formats).not.toContain(once)
  })
})
