import { describe, expect, it } from 'vitest'
import { withAnswer } from './answers'
import type { Section, StudioDocument } from './document'
import { liveAgainstApproved, takingLive, type LiveRow } from './liveWords'

const T = '2027-03-13T09:00:00.000Z'
const page = (...parts: [title: string, body: string][]): StudioDocument =>
  ({ id: 'd', title: 'Page', formatId: 'f', status: 'draft', createdAt: T, updatedAt: T, sections: parts.map(([title, body], at): Section => ({ id: `s${at}`, title, body })) }) as StudioDocument
const yes = (doc: StudioDocument) => withAnswer(doc, { said: 'approved', on: { page: true } }, { commentId: 'c', anchorId: 'a', now: T, author: { id: 'lina', name: 'Lina' } } as never)
const says = (doc: StudioDocument, id: string, body: string): StudioDocument => ({ ...doc, sections: doc.sections.map((one) => (one.id === id ? { ...one, body } : one)) })
/** Each row as a line: `=` the same, `~` changed, `+` added, `-` gone, `?` absent. */
const read = (rows: readonly LiveRow[]) =>
  rows.map((row) => {
    if (row.is === 'same') return `= ${row.words}`
    if (row.is === 'absent') return `? ${row.sectionId}`
    if (row.is !== 'changed') return `${row.is === 'added' ? '+' : '-'} ${row.words}`
    const marked = (stretches: typeof row.live) => stretches.map(({ text, changed }) => (changed ? `[${text}]` : text)).join('')
    return `~ ${marked(row.live)} | ${marked(row.approved)}`
  })

const landing = page(['Headline', 'Coffee roasted this week'], ['Price', '109 riyals a month.\nDelivery is free.'], ['Button', 'Order the first box'])

describe('the live page against the approved one (job 45)', () => {
  it('says nothing of a page that is as it was approved', () => {
    expect(read(liveAgainstApproved(landing, 'COFFEE ROASTED THIS WEEK\n\n١٠٩ riyals a month.\n  Delivery is free.\nOrder the first box'))).toEqual(['= COFFEE ROASTED THIS WEEK', '= ١٠٩ riyals a month.', '= Delivery is free.', '= Order the first box'])
  })
  it('marks a price, a button nobody filled and a line that is gone, and leaves a menu alone', () => {
    const rows = liveAgainstApproved(landing, 'Home\nShop\nCoffee roasted this week\n89 riyals a month.\nLorem\n© 2027')
    expect(read(rows)).toEqual(['+ Home', '+ Shop', '= Coffee roasted this week', '~ [89] riyals a month. | [109] riyals a month.', '- Delivery is free.', '+ Lorem', '+ © 2027', '? s2'])
    expect(rows.filter((row) => row.is === 'added').every((row) => row.take === null)).toBe(true)
  })
  it('pairs the one line left between two that are found', () => {
    expect(read(liveAgainstApproved(landing, 'Coffee roasted this week\n109 riyals a month.\nLorem ipsum\nOrder the first box'))).toEqual(['= Coffee roasted this week', '= 109 riyals a month.', '~ [Lorem ipsum] | [Delivery is free.]', '= Order the first box'])
  })
  it('reads Arabic, with a Latin name and digits of the other family', () => {
    const arabic = page(['العنوان', 'قهوة Dana محمّصة هذا الأسبوع'], ['السعر', 'العضوية بسعر ١٠٩ ريالات في الشهر'])
    expect(read(liveAgainstApproved(arabic, 'قهوة Dana محمّصة هذا الأسبوع\nالعضوية بسعر 89 ريالات في الشهر'))).toEqual(['= قهوة Dana محمّصة هذا الأسبوع', '~ العضوية بسعر [89] ريالات في الشهر | العضوية بسعر [١٠٩] ريالات في الشهر'])
  })
  it('is set against the words that were approved, not those of the page since', () => {
    const approved = yes(landing)
    const since = says(approved, 's0', 'Coffee roasted today')
    const [row] = liveAgainstApproved(since, 'Coffee roasted this week\n109 riyals a month.')
    expect(row).toMatchObject({ is: 'same' })
    const [other] = liveAgainstApproved(since, 'Coffee roasted today\n109 riyals a month.')
    // The page says it already, so there is nothing to put in it.
    expect(other).toMatchObject({ is: 'changed', by: { comment: { author: { name: 'Lina' } } }, take: null })
  })
})

describe('the live words in the page', () => {
  const taken = (doc: StudioDocument, live: string, is: LiveRow['is']) => {
    const row = liveAgainstApproved(doc, live).find((one) => one.is === is) as Extract<LiveRow, { take: unknown }>
    return takingLive(doc, row.take!)
  }
  it('takes a line that is otherwise, one that was added and one that is gone', () => {
    const changed = taken(landing, 'Coffee roasted this week\n99 riyals a month.\nDelivery is free.', 'changed')
    expect(changed.sections[1]!.body).toBe('99 riyals a month.\nDelivery is free.')
    const added = taken(landing, '109 riyals a month.\nPay when it arrives.\nDelivery is free.', 'added')
    expect(added.sections[1]!.body).toBe('109 riyals a month.\nPay when it arrives.\nDelivery is free.')
    expect(taken(landing, 'Coffee roasted this week\n109 riyals a month.\nOrder the first box', 'gone').sections[1]!.body).toBe('109 riyals a month.')
    expect(taken(landing, 'Coffee roasted this week\nDelivery is free.\nOrder the first box', 'gone').sections[1]!.body).toBe('Delivery is free.')
  })
  it('leaves the yes to stand for the words it was given for, and says so', () => {
    const after = taken(yes(landing), 'Coffee roasted this week\n99 riyals a month.\nDelivery is free.', 'changed')
    const row = liveAgainstApproved(after, '99 riyals a month.').find((one) => one.is === 'changed')
    expect(row).toMatchObject({ take: null })
    expect(after.comments).toHaveLength(1)
  })
  it('puts nothing in words that changed since', () => {
    const row = liveAgainstApproved(landing, '99 riyals a month.').find((one) => one.is === 'changed') as Extract<LiveRow, { is: 'changed' }>
    const since = says(landing, 's1', 'Another line')
    expect(takingLive(since, row.take!)).toBe(since)
  })
  it('has no part that does not apply for an empty page or no words', () => {
    expect(liveAgainstApproved(page(['a', '']), 'x')).toEqual([{ is: 'added', words: 'x', take: null }])
    expect(liveAgainstApproved(landing, '')).toEqual([{ is: 'absent', sectionId: 's0' }, { is: 'absent', sectionId: 's1' }, { is: 'absent', sectionId: 's2' }])
  })
})
