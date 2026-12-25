import { describe, expect, it } from 'vitest'
import { duplicateDocument, type Section, type StudioDocument } from './document'
import { addTopic, asTopic, guestIdsOf, setGuest } from './guests'
import type { Format } from './types'

const FORMAT = { id: 'f', structureTemplate: [{ role: 'intro', label: 'Intro' }, { role: 'topic', label: 'Topic', toGuest: true }, { role: 'outro', label: 'Outro' }] } as unknown as Format
const doc = (sections: Partial<Section>[], more: Partial<StudioDocument> = {}) =>
  ({ id: 'e', title: 'E', formatId: 'f', status: 'draft', notes: '', materials: [], createdAt: '', updatedAt: '', sections: sections.map((section, at) => ({ id: `s${at}`, title: '', body: '', ...section })), ...more }) as StudioDocument

describe('who is on an episode', () => {
  it('adds one, keeps the order, takes one off, and leaves no empty list', () => {
    const one = setGuest(doc([]), 'a', true)
    const two = setGuest(one, 'b', true)
    expect(guestIdsOf(two)).toEqual(['a', 'b'])
    expect(setGuest(two, 'b', true)).toBe(two)
    expect(guestIdsOf(setGuest(two, 'a', false))).toEqual(['b'])
    expect('guestIds' in setGuest(one, 'a', false)).toBe(false)
  })
  it('keeps one whose page is not there, and reads a damaged list as what it can', () => {
    expect(guestIdsOf(setGuest(doc([], { guestIds: ['gone'] }), 'a', true))).toEqual(['gone', 'a'])
    expect(guestIdsOf({ guestIds: 'a' as unknown as string[] })).toEqual([])
    expect(guestIdsOf({ guestIds: ['a', 3, '', 'a'] as unknown as string[] })).toEqual(['a'])
  })
  it('goes with a copy of the episode, as a list of its own', () => {
    const from = doc([], { guestIds: ['a'] })
    const copy = duplicateDocument(from, { id: 'c', now: '2026-12-25T00:00:00.000Z', sectionId: () => 's' })
    expect(copy.guestIds).toEqual(['a'])
    expect(copy.guestIds).not.toBe(from.guestIds)
  })
})

describe('a line put in as a topic', () => {
  const titles = (made: ReturnType<typeof addTopic>) => made?.doc.sections.map(({ role, title }) => `${role}:${title}`)
  const intro = { role: 'intro' }
  const outro = { role: 'outro' }
  it('takes the empty topic waiting for a title, first to last', () => {
    const empty = doc([intro, { role: 'topic' }, { role: 'topic' }, outro])
    const first = addTopic(empty, FORMAT, 'The oven', 'n', null, 's0')!
    expect(titles(first)).toEqual(['intro:', 'topic:The oven', 'topic:', 'outro:'])
    expect(titles(addTopic(first.doc, FORMAT, 'The night', 'n', null, first.sectionId))).toEqual(['intro:', 'topic:The oven', 'topic:The night', 'outro:'])
  })
  it('goes after the topic the caret is in, else after the last, else before the outro', () => {
    const two = doc([intro, { role: 'topic', title: 'A' }, { role: 'topic', title: 'B' }, outro])
    expect(titles(addTopic(two, FORMAT, 'N', 'n', null, 's1'))).toEqual(['intro:', 'topic:A', 'topic:N', 'topic:B', 'outro:'])
    expect(titles(addTopic(two, FORMAT, 'N', 'n', null, null))).toEqual(['intro:', 'topic:A', 'topic:B', 'topic:N', 'outro:'])
    expect(titles(addTopic(doc([intro, outro]), FORMAT, 'N', 'n', null))).toEqual(['intro:', 'topic:N', 'outro:'])
  })
  it('goes beside the part it is dropped at, and fills nothing', () => {
    const two = doc([intro, { role: 'topic' }, outro])
    expect(titles(addTopic(two, FORMAT, 'N', 'n', { sectionId: 's1', before: false }))).toEqual(['intro:', 'topic:', 'topic:N', 'outro:'])
    expect(titles(addTopic(two, FORMAT, 'N', 'n', { sectionId: 's0', before: true }))).toEqual(['topic:N', 'intro:', 'topic:', 'outro:'])
  })
  it('is one line, and does nothing where there are no topics', () => {
    expect(asTopic('  The oven\nshe built ')).toBe('The oven she built')
    expect(addTopic(doc([intro]), { ...FORMAT, structureTemplate: [] } as Format, 'N', 'n', null)).toBeNull()
  })
})
