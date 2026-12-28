import { describe, expect, it } from 'vitest'
import {
  duplicateDocument,
  partsApproved,
  reorderSections,
  rangeCommentsForSection,
  removeRangeCommentsForSection,
  statusOf,
  withAnswersOf,
  withStatus,
  type StudioDocument,
} from './document'
import { alreadyApproved, answerers, answersBySection, answersTo, answersToPicture, bothReadings, goneSince, pageAnswersOntoDocument, partAsKept, sameWords, withAnswer, type AnswerOn } from './answers'
import { approvedOf as countOf } from './numberedRows'
import type { Format } from './types'

const LINA = { id: 'lina', name: 'Lina' }
const NOURA = { id: 'noura', name: 'Noura' }
const DAY = '2026-03-04T10:00:00.000Z'

const page = (count = 7): StudioDocument => ({
  id: 'page',
  formatId: 'landing',
  status: 'draft',
  title: 'Page, Arabic',
  notes: '',
  createdAt: DAY,
  updatedAt: DAY,
  sections: Array.from({ length: count }, (_, i) => ({ id: `s${i}`, title: `Part ${i}`, body: `الاشتراك شهري ${i}` })),
})
const approvedOf = (doc: StudioDocument, format: Format | null = null) => {
  const parts = partsApproved(doc)
  return parts && countOf(parts, format)
}
let made = 0
const say = (doc: StudioDocument, by: typeof LINA, on: AnswerOn, said: 'approved' | 'change' = 'approved', now = DAY, note?: string) =>
  withAnswer(doc, { said, on, ...(note ? { note } : {}) }, { commentId: `c${(made += 1)}`, anchorId: `a${made}`, now, author: by })
const typed = (doc: StudioDocument, id: string, body: string): StudioDocument => ({ ...doc, sections: doc.sections.map((section) => (section.id === id ? { ...section, body } : section)) })
const WHOLE: AnswerOn = { page: true }

describe('a yes covers the words it was given for', () => {
  it('covers the page; one line changed leaves the other six, and the words put back bring it back', () => {
    const yes = say(page(), LINA, WHOLE)
    expect(approvedOf(yes)).toEqual([7, 7])
    const changed = typed(yes, 's1', 'محمّصة هذا الأسبوع دائمًا')
    expect(approvedOf(changed)).toEqual([6, 7])
    expect(answersTo(changed, changed.sections[1]!).get('lina')).toMatchObject({ is: 'lapsed', was: { body: 'الاشتراك شهري 1' } })
    expect(answerers(changed)).toMatchObject([{ name: 'Lina', approved: 6, asked: false }])
    expect(approvedOf(typed(changed, 's1', 'الاشتراك شهري 1'))).toEqual([7, 7])
  })

  it('a second yes covers the new words, and the first is still there as it was given', () => {
    const changed = typed(say(page(), LINA, WHOLE), 's1', 'سطر آخر')
    const again = say(changed, LINA, { sectionIds: ['s1'] }, 'approved', '2026-03-05T09:00:00.000Z')
    expect(approvedOf(again)).toEqual([7, 7])
    expect(again.comments).toHaveLength(2)
    expect(again.comments![0]).toBe(changed.comments![0])
  })

  it('a section moved keeps its yes; one added after is not covered and says so', () => {
    const yes = say(page(3), LINA, WHOLE)
    const moved = reorderSections(yes, 's0', 's1')
    expect(moved.sections[0]!.id).not.toBe('s0')
    expect(approvedOf(moved)).toEqual([3, 3])
    const added = { ...moved, sections: [...moved.sections, { id: 'new', title: 'Terms', body: 'سطر جديد' }] }
    expect(approvedOf(added)).toEqual([3, 4])
    expect(answersBySection(added).at(-1)).toMatchObject({ answers: [], addedSince: true })
  })

  it('a part approved with the page and gone since is still missed', () => {
    const yes = say(page(3), LINA, WHOLE)
    expect(approvedOf({ ...yes, sections: yes.sections.slice(1) })).toEqual([2, 3])
  })

  it('two people who approve in the same second are both kept', () => {
    const both = say(say(page(), LINA, WHOLE), NOURA, WHOLE)
    expect(answerers(both).map(({ name, approved }) => [name, approved])).toEqual([['Lina', 7], ['Noura', 7]])
  })

  it('a request on the same words holds the page back until it is answered or the words change', () => {
    const asked = say(say(page(2), LINA, WHOLE), NOURA, { sectionIds: ['s0'] }, 'change', '2026-03-05T09:00:00.000Z', 'Too long')
    expect(approvedOf(asked)).toEqual([1, 2])
    expect(asked.comments![1]).toMatchObject({ state: 'open', body: 'Too long' })
    expect(say(page(), LINA, WHOLE, 'change')).toEqual(page())
  })

  it('knows when a yes is already there', () => {
    const yes = say(page(), LINA, WHOLE)
    expect(alreadyApproved(yes, WHOLE, 'lina')).toBe(true)
    expect(alreadyApproved(yes, WHOLE, 'noura')).toBe(false)
    expect(alreadyApproved(typed(yes, 's1', 'x'), WHOLE, 'lina')).toBe(false)
  })

  it('formatting and the space round the words do not count', () => {
    expect(sameWords({ title: 'A', body: 'b\n' }, { title: 'A ', body: 'b' })).toBe(true)
    expect(sameWords({ title: 'A', body: 'b' }, { title: 'A', body: 'B' })).toBe(false)
  })

  it('on a slide, a moved one keeps it, and one that is gone goes by its words, for its number was only its place', () => {
    const format = { structureTemplate: [{ role: 'slide', label: 'Slide', labels: { ar: 'الشريحة' }, rows: { many: 'Slides', count: ['slide', 'slides'] } }] } as never
    const slides = { ...page(4), sections: page(4).sections.map((section) => ({ ...section, role: 'slide', title: 'الشريحة' })) }
    const yes = withAnswer(slides, { said: 'approved', on: { sectionIds: ['s2'] }, format }, { commentId: 'on-slide', anchorId: 'a-slide', now: DAY, author: LINA })
    expect(yes.comments![0]!.anchor.quote).toBe('الاشتراك شهري 2')
    const moved = reorderSections(yes, 's2', 's0')
    expect(moved.sections[0]!.id).toBe('s2')
    expect(answersTo(moved, moved.sections[0]!).get('lina')).toMatchObject({ is: 'approved' })
    const whole = say(slides, LINA, WHOLE)
    const gone = goneSince({ ...whole, sections: whole.sections.slice(1) })
    expect(gone.map((part) => partAsKept(part, format))).toEqual(['الاشتراك شهري 0'])
    expect(partAsKept({ title: 'The price', body: '89 riyals' }, format)).toBe('The price')
  })

  it('in a table, a cell that is gone goes by its words, whichever column it was in', () => {
    const slot = (role: string, label: string) => ({ role, label, labels: {} })
    const format = { structureTemplate: [{ ...slot('seen', 'Seen'), rows: { many: 'Shots', count: ['shot', 'shots'], across: { one: 'Shot', roles: ['seen', 'on-screen'] } } }, slot('on-screen', 'On screen'), slot('caption', 'Caption')] } as never
    for (const title of ['Seen', 'On screen']) expect(partAsKept({ title, body: 'The clock.' }, format)).toBe('The clock.')
    expect(partAsKept({ title: 'Caption', body: 'x' }, format)).toBe('Caption')

    // Two shots, one with nothing on the screen, and the caption: three parts to every list.
    const part = (id: string, role: string, title: string, body: string) => ({ id, role, title, body })
    const film = { ...page(0), sections: [part('a1', 'seen', 'Seen', 'x'), part('b1', 'on-screen', 'On screen', 'y'), part('a2', 'seen', 'Seen', 'z'), part('b2', 'on-screen', 'On screen', ''), part('cap', 'caption', 'Caption', 'c')] }
    const shot = say(film, LINA, { sectionIds: ['a1', 'b1'] })
    expect(approvedOf(shot, format)).toEqual([1, 3])
    expect(answerers(shot, format)).toMatchObject([{ approved: 1 }])
    const whole = say(film, LINA, WHOLE)
    expect(approvedOf(whole, format)).toEqual([3, 3])
    expect(approvedOf(typed(whole, 'b1', 'other'), format)).toEqual([2, 3])
    expect(approvedOf(typed(whole, 'b1', ''), format)).toEqual([2, 3])
    expect(approvedOf(typed(whole, 'b2', 'new'), format)).toEqual([2, 3])
    const without = { ...whole, sections: whole.sections.slice(2) }
    expect(approvedOf(without, format)).toEqual([2, 3])
    expect(goneSince(without, format)).toMatchObject([{ id: 'a1' }])
  })

  it('stays with the page when a section it covers is removed, and is never a section comment', () => {
    const yes = say(page(2), LINA, WHOLE)
    expect(rangeCommentsForSection(yes, 's0')).toEqual([])
    const left = removeRangeCommentsForSection(yes, 's0')
    expect(left.comments).toHaveLength(1)
    expect(left.comments![0]!.anchor.sectionId).toBe('s1')
    expect(left.comments![0]!.verdict).toEqual(yes.comments![0]!.verdict)
  })

  it('an earlier version put back leaves the answers as they are now', () => {
    const then = say(page(2), LINA, WHOLE)
    const now = { ...typed(then, 's0', 'later'), comments: say(page(2), NOURA, WHOLE).comments }
    expect(answerers(withAnswersOf(now, then)).map(({ name, approved }) => [name, approved])).toEqual([['Noura', 2]])
    expect(withAnswersOf(page(2), page(2))).toEqual(page(2))
  })

  it('is read in a page of ninety sections with thirty answers without waiting', () => {
    let doc = page(90)
    for (let i = 0; i < 30; i += 1) doc = say(doc, { id: `p${i}`, name: `P${i}` }, WHOLE)
    const from = performance.now()
    expect(approvedOf(doc)).toEqual([90, 90])
    expect(answersBySection(doc)).toHaveLength(90)
    expect(performance.now() - from).toBeLessThan(150)
  })
})

describe('a copy of the page', () => {
  it('has the answers on its own parts and its own picture', () => {
    const doc: StudioDocument = {
      ...page(2),
      materials: [{ id: 'box', title: 'box-proof-3.png', body: '', file: { name: 'box-proof-3.png', type: 'image/png', size: 3, key: 'k1' } }],
    } as StudioDocument
    const answered = say(say(doc, LINA, WHOLE), NOURA, { materialId: 'box' })
    const copy = duplicateDocument(answered, { id: 'copy', now: DAY, title: 'Copy', sectionId: () => `n${(made += 1)}`, ownedId: () => `m${(made += 1)}` } as never)
    expect(approvedOf(copy)).toEqual([2, 2])
    expect(copy.comments![0]!.verdict!.covers[0]!.id).toBe(copy.sections[0]!.id)
    expect(answersToPicture(copy, copy.materials![0]!)).toMatchObject([{ is: 'approved', comment: { author: NOURA } }])
  })

  it('a picture replaced by another is not the one approved', () => {
    const material = { id: 'box', title: 'box.png', body: '', file: { name: 'box.png', type: 'image/png', size: 3, key: 'k1' } }
    const answered = say({ ...page(1), materials: [material] } as StudioDocument, LINA, { materialId: 'box' })
    expect(answersToPicture(answered, { ...material, file: { ...material.file, key: 'k2' } } as never)).toMatchObject([{ is: 'lapsed' }])
    expect(approvedOf(answered)).toBeUndefined()
  })
})

describe('an answer given on a sent page', () => {
  it('covers what was sent, comes once, and one name is one person', () => {
    const sent = page(2)
    const asks = [{ on: '1', documentId: 'page', covers: sent.sections.map(({ id, title, body }) => ({ id, title, body })) }]
    const answer = { id: 'x', on: '1', said: 'approved' as const, body: '', authorName: 'طارق', authorDir: 'rtl' as const, createdAt: DAY }
    const now = typed(sent, 's1', 'تغيّر بعد الإرسال')
    const origin = { id: 'p1', forWhom: 'Tareq' }
    const once = pageAnswersOntoDocument(now, origin, asks, [answer])
    expect(approvedOf(once)).toEqual([1, 2])
    expect(pageAnswersOntoDocument(once, origin, asks, [answer])).toBe(once)
    const other = pageAnswersOntoDocument(once, { id: 'p2', forWhom: 'Tareq' }, asks, [{ ...answer, id: 'y', createdAt: '2026-03-06T10:00:00.000Z' }])
    expect(answerers(other)).toHaveLength(1)
    expect(pageAnswersOntoDocument({ ...now, id: 'another' }, origin, asks, [answer]).comments).toBeUndefined()
    // Published, on a sheet to post from, is nobody's yes (ADR 0258 point 14).
    expect(pageAnswersOntoDocument(now, origin, asks, [{ ...answer, id: 'z', said: 'published', body: '', authorName: '' }])).toBe(now)
  })
})

describe('Final by the same rule', () => {
  it('reads Revised once the words change and Final again once they are back', () => {
    const final = withStatus(page(), 'final')
    expect(statusOf(final)).toBe('final')
    const changed = typed(final, 's2', 'x')
    expect(statusOf(changed)).toBe('revised')
    expect(statusOf(typed(changed, 's2', 'الاشتراك شهري 2'))).toBe('final')
    expect(statusOf(withStatus(changed, 'final'))).toBe('final')
    expect(statusOf(withStatus(changed, 'revised'))).toBe('revised')
    expect(withStatus(changed, 'draft').finalFor).toBeUndefined()
  })

  it('a page moved about, and one set to Final before this, stay Final', () => {
    expect(statusOf(reorderSections(withStatus(page(3), 'final'), 's0', 's1'))).toBe('final')
    expect(statusOf({ ...page(), status: 'final' })).toBe('final')
  })
})

describe('both wordings', () => {
  const changed = (stretches: readonly { text: string; changed: boolean }[]) => stretches.filter((one) => one.changed).map(({ text }) => text)
  it('marks only what differs in each, whole words', () => {
    const { before, after } = bothReadings('اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد', 'اطلب قبل ظهر الثلاثاء، محمّصة هذا الأسبوع دائمًا، وتصلك الأحد')
    expect(changed(before)).toEqual(['نحمّصها الأربعاء،'])
    expect(changed(after)).toEqual(['محمّصة هذا الأسبوع دائمًا،'])
    expect(before.map(({ text }) => text).join('')).toBe('اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد')
  })
  it('holds with one side empty', () => {
    expect(changed(bothReadings('', 'a b').after)).toEqual(['a b'])
    expect(bothReadings('a', 'a')).toEqual({ before: [{ text: 'a', changed: false }], after: [{ text: 'a', changed: false }] })
  })
})
