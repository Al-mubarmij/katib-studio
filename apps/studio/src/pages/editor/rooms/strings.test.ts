import { describe, expect, it } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { lengthsOf } from './strings'

const sheet = (room?: number): StudioDocument => ({
  id: 's', title: 'Checkout', formatId: 'format.microcopy', status: 'draft', createdAt: '', updatedAt: '',
  sections: [{ id: 'a', role: 'button', title: 'skip_week', body: 'تخطَّ هذا الأسبوع', ...(room === undefined ? {} : { room }) }],
  translations: [{ id: 't', language: 'English', code: 'en', sections: { a: 'Skip this one week only' } }, { id: 'f', language: 'French', code: 'fr', sections: {} }],
})

describe('the room a string has, in each language it is in (ADR 0259)', () => {
  it('says how each stands to the one number, and nothing of a language it has no words in', () => {
    const doc = sheet(18)
    expect(lengthsOf(doc, doc.sections[0]!)).toEqual([
      { language: null, said: '3 characters left of 18.', over: false },
      { language: 'English', said: '5 characters too many of 18.', over: true },
    ])
  })
  it('says nothing of a string that has none', () => {
    const doc = sheet()
    expect(lengthsOf(doc, doc.sections[0]!)).toEqual([])
  })
})
