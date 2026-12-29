import { describe, expect, it } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { withFieldWords } from '@katib/core/mergeFields'
import { chargedAs, readMessage } from './message'

const page = (...bodies: string[]): StudioDocument => ({
  id: 'm', title: 'Tuesday', formatId: 'format.phone-message', status: 'draft', createdAt: '', updatedAt: '',
  sections: bodies.map((body, at) => ({ id: `w${at}`, role: 'wording', title: '', body })),
})
const one = (body: string, project: Parameters<typeof readMessage>[1] = null) => readMessage(page(body), project)[0]!
const bare = (text: string) => text.replace(/[\u2066-\u2069]/g, '')

describe('a phone message as it is charged (ADR 0259)', () => {
  it('says the count and the messages, each wording by its own letters', () => {
    const read = readMessage(page('ن'.repeat(55), 'ن'.repeat(71), 'Open Tuesday at 9:30', ''), null)
    expect(read.map(chargedAs)).toEqual(['55 of 70 · 1 message', '71 of 70 · 2 messages', '20 of 160 · 1 message', '0 of 160 · 0 messages'])
  })

  it('says where the first message ends, in the words as they were typed', () => {
    const read = one(`\n${'ن'.repeat(80)}`)
    expect([read.words.length, read.after.length, read.endsAt]).toEqual([67, 13, 68])
  })

  it('counts a field as its example, and names one that has none', () => {
    const typed = 'أهلًا {الاسم}، فتحنا'
    expect(bare(chargedAs(one(typed)))).toBe('13 of 70, and {الاسم} · 1 message')
    expect(one(typed).words).toBe(typed)
    const named = withFieldWords({ metadata: {} }, '{الاسم}', 'example', 'عبد الرحمن')
    expect(chargedAs(one(typed, named))).toBe('23 of 70 · 1 message')
    expect(one(typed, named).words).toBe('أهلًا عبد الرحمن، فتحنا')
  })

  it('counts the digits the project sends, and nothing the studio adds to hold them in order', () => {
    const project = { metadata: { numerals: 'arab' } }
    expect(one('9:30', null)).toMatchObject({ used: 4, room: 160 })
    expect(one('Open 9:30 - 10:30', project)).toMatchObject({ used: 17, room: 70 })
    expect(one('Open 2020-2024', project).words).not.toContain('\u200E')
  })
})
