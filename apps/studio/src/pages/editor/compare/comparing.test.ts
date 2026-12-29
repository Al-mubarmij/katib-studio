import { describe, expect, it } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { comparedParts } from './comparing'

const ad = (id: string, words: Record<string, string>): StudioDocument => ({
  id, title: id, formatId: 'format.meta-ad', status: 'draft', createdAt: '', updatedAt: '',
  sections: Object.entries(words).map(([role, body], at) => ({ id: `${id}${at}`, role: role.replace(/\d$/, ''), title: role, body })),
})
const marked = (parts: ReturnType<typeof comparedParts>) => parts.map(({ title, words }) => [title, words.filter(({ changed }) => changed).map(({ text }) => text.trim()).join(' ')])

describe('two versions of an ad beside each other (ADR 0259)', () => {
  it('marks the one part that differs, and only its words', () => {
    const one = ad('B-1', { 'on-picture': 'ما نحمّصها إلا إذا طلبتها', headline: 'قهوتك حُمّصت أمس' })
    const two = ad('B-2', { 'on-picture': 'متى حُمّصت قهوتك؟', headline: 'قهوتك حُمّصت أمس' })
    expect(marked(comparedParts(one, two, null))).toEqual([['on-picture', 'متى حُمّصت قهوتك؟'], ['headline', '']])
  })

  it('holds each part against the next of its kind, and marks one the other has not', () => {
    const one = ad('a', { headline: 'One', description: 'Same' })
    const two = ad('b', { description: 'Same', headline: 'One', headline2: 'Two', 'call-to-action': '' })
    expect(marked(comparedParts(one, two, null))).toEqual([['description', ''], ['headline', ''], ['headline2', 'Two']])
  })
})
