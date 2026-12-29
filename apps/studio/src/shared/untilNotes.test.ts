/** Both wordings and the day or hour, with the hand-over (ADR 0259 point 8). */
import { describe, expect, it } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { changePage, passageUntil } from '@katib/core/projectPlaces'
import { toMarkdown } from '@katib/core/textExports'
import { withUntilNotes } from './untilNotes'

const plain = (text: string) => text.replace(/[\u2066-\u2069]/g, '')
const page = (over: Partial<StudioDocument> = {}): StudioDocument => ({
  id: 'p', title: 'Landing page', formatId: 'format.landing-page', status: 'draft',
  sections: [{ id: 's1', title: 'Hero', body: 'Order by Tuesday noon and it ships this week.', handoffNote: 'The button goes to checkout.' }, { id: 's2', title: 'Proof', body: 'Roasted here.' }],
  createdAt: '2027-03-01T00:00:00.000Z', updatedAt: '2027-03-01T00:00:00.000Z', ...over,
})
const held = (doc: StudioDocument): StudioDocument => {
  const start = doc.sections[0]!.body.indexOf('this week')
  return changePage(doc, passageUntil(doc, 's1', { start, end: start + 9 }, { now: 'this week', words: 'next week', id: 'u1', at: '2027-03-01T00:00:00.000Z', ends: '2027-03-16T12:00' })).held
}

describe('the hand-over', () => {
  it('has both wordings and the hour in the notes of their part, after what was written there', () => {
    const { document, sectionNote } = withUntilNotes(held(page()), null, 'en', { label: 'Notes' })
    expect(plain(document.sections[0]!.handoffNote!)).toBe('The button goes to checkout.\n\nUntil Tuesday, March 16, 12:00: “this week”. After: “next week”.')
    expect(document.sections[1]!.handoffNote).toBeUndefined()
    expect(plain(toMarkdown(document, { sectionNote }))).toContain('After: “next week”.')
  })
  it('says it in Arabic where the folder is', () => {
    const { document } = withUntilNotes(held(page()), null, 'ar', { label: 'ملاحظات' })
    expect(plain(document.sections[0]!.handoffNote!)).toMatch(/\nحتى الثلاثاء، ١٦ مارس، ١٢:٠٠: «this week»\. وبعده: «next week»\.$/)
  })
  it('in a type with no such note, is all there is of it', () => {
    const { document, sectionNote } = withUntilNotes(held(page()), null, 'en', undefined)
    expect(sectionNote).toEqual({ label: 'Note' })
    expect(plain(document.sections[0]!.handoffNote!)).toMatch(/^Until /)
  })
  it('changes nothing where no words have a last day', () => {
    const doc = page()
    expect(withUntilNotes(doc, null, 'en', undefined)).toEqual({ document: doc })
    expect(withUntilNotes(doc, null, 'en', undefined).document).toBe(doc)
  })
})
