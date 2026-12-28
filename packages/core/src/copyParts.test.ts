/** What was cut from one page, put into another (ADR 0259 point 2). */
import { describe, expect, it } from 'vitest'
import { withParts } from './copyParts'
import type { StudioDocument } from './document'
import type { Format } from './types'

const DAY = '2026-03-01T10:00:00.000Z'
const email: StudioDocument = { id: 'email4', formatId: 'format.newsletter', status: 'draft', title: 'Email 4', createdAt: DAY, updatedAt: DAY, sections: [{ id: 'subject', role: 'subject', title: '', body: 'صباح الأربعاء' }, { id: 'words', title: '', body: '' }] }
const format = { structureTemplate: [{ role: 'subject', label: 'Subject', max: 1 }] } as unknown as Pick<Format, 'structureTemplate'>
const headline = { id: 'cut', role: 'headline', title: '', body: 'قهوتك تنتظر طلبك', reel: true as const }
const about = {
  passageLinks: [{ id: 'l', createdAt: DAY, material: { id: 'm1', materialId: 'call', start: 0, end: 4, quote: 'قهوة', prefix: '', suffix: '', state: 'attached' as const }, manuscript: { id: 's1', sectionId: 'cut', start: 0, end: 5, quote: 'قهوتك', prefix: '', suffix: '', state: 'attached' as const } }],
  links: [{ id: 'k', sectionId: 'cut', materialId: 'call', createdAt: DAY }],
} as never
let n = 0
const mint = () => `new${(n += 1)}`

describe('parts put into another page', () => {
  it('after the part the writer was in, under new ids, on the same materials', () => {
    const { page, id } = withParts(email, about, [headline], format, 'subject', mint)
    expect(page.sections.map((one) => one.body)).toEqual(['صباح الأربعاء', 'قهوتك تنتظر طلبك', ''])
    expect(page.sections[1]).toEqual({ id, title: '', body: 'قهوتك تنتظر طلبك' })
    expect(id).not.toBe('cut')
    expect(page.passageLinks!.map(({ id: link, material, manuscript }) => [link === 'l', material.materialId, manuscript.sectionId])).toEqual([[false, 'call', id]])
    expect(page.links!.map(({ materialId, sectionId }) => [materialId, sectionId])).toEqual([['call', id]])
    expect(email.sections).toHaveLength(2)
  })
  it('at the end with no part, and without a job this page has already', () => {
    const { page } = withParts(email, {}, [{ id: 'x', role: 'subject', title: 'Subject', body: 'أخرى' }], format, undefined, mint)
    expect(page.sections.map(({ role }) => role)).toEqual(['subject', undefined, undefined])
    expect(page).not.toHaveProperty('passageLinks')
  })
})
