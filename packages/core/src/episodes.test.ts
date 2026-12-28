import { describe, expect, it } from 'vitest'
import type { StudioDocument } from './document'
import { duplicateDocument } from './document'
import {
  episodeNumbers,
  inSeasonOrder,
  seasonOf,
  seasonsOf,
  setEpisodeNumber,
  setEpisodeType,
  setSeason,
  setStage,
  stageOf,
  withStageChosen,
} from './episodes'

const STAGES = [
  { id: 'draft', label: 'Draft', count: ['draft', 'drafts'] },
  { id: 'edited', label: 'Edited', count: ['edited', 'edited'] },
  { id: 'published', label: 'Published', count: ['published', 'published'], keepsNumber: true },
] as const

const episode = (id: string, over: Partial<StudioDocument> = {}): StudioDocument => ({
  id,
  title: id,
  formatId: 'format.podcast-solo',
  status: 'draft',
  sections: [],
  createdAt: '2026-12-25T00:00:00.000Z',
  updatedAt: '2026-12-25T00:00:00.000Z',
  ...over,
})
/** The numbers in the order given: "a1 b2 t-". */
const read = (show: readonly StudioDocument[]) => {
  const numbers = episodeNumbers(show)
  return show.map(({ id }) => `${id}${numbers.get(id) ?? '-'}`).join(' ')
}

describe('an episode\'s number', () => {
  it('is counted in the season\'s order, and follows a move', () => {
    const [a, b, c] = ['a', 'b', 'c'].map((id) => episode(id)) as [StudioDocument, StudioDocument, StudioDocument]
    expect(read([a, b, c])).toBe('a1 b2 c3')
    expect(read([c, a, b])).toBe('c1 a2 b3')
  })

  it('goes on from a number that was typed, before and after a move', () => {
    const show = [episode('a', { episodeNumber: 214 }), episode('b'), episode('c')]
    expect(read(show)).toBe('a214 b215 c216')
    expect(read([show[1]!, show[0]!, show[2]!])).toBe('b1 a214 c215')
  })

  it('is kept once published, and no other episode is given it', () => {
    const show = [episode('a'), episode('b'), episode('c'), episode('d')]
    show[0] = setStage(show[0]!, 'published', STAGES, show)
    show[1] = setStage(show[1]!, 'published', STAGES, show)
    expect(read([show[2]!, show[0]!, show[1]!, show[3]!])).toBe('c3 a1 b2 d4')
    expect(read([show[1]!, show[0]!, show[2]!, show[3]!])).toBe('b2 a1 c3 d4')
  })

  it('is none for a trailer or a bonus, which take none from the count', () => {
    const trailer = episode('t', { episodeType: 'trailer', episodeNumber: 7 })
    expect(read([episode('a'), trailer, episode('b'), episode('x', { episodeType: 'bonus' }), episode('c')])).toBe('a1 t- b2 x- c3')
    // Back to a full episode, it has the number it was given.
    expect(read([setEpisodeType(trailer, null)])).toBe('t7')
  })

  it('starts again in each season', () => {
    const show = [episode('a'), episode('b', { season: 2 }), episode('c'), episode('d', { season: 2 })]
    expect(read(show)).toBe('a1 b1 c2 d2')
    expect(seasonsOf(show)).toEqual([1, 2])
    expect(inSeasonOrder(show).map(({ id }) => id)).toEqual(['a', 'c', 'b', 'd'])
  })

  it('reads a damaged value as nothing said', () => {
    const odd = episode('a', { season: 'two', episodeNumber: -3, episodeType: 'special', episodeStage: 'gone' } as unknown as StudioDocument)
    expect(read([odd])).toBe('a1')
    expect(seasonOf(odd)).toBe(1)
    expect(stageOf(odd, STAGES).id).toBe('draft')
  })
})

describe('changing one', () => {
  it('leaves nothing behind once it is taken back', () => {
    const plain = episode('a')
    expect(setSeason(setSeason(plain, 2), null)).toEqual(plain)
    expect(setEpisodeNumber(setEpisodeNumber(plain, 9), null)).toEqual(plain)
    expect(setEpisodeNumber(plain, 0)).toBe(plain)
    expect(setEpisodeType(setEpisodeType(plain, 'bonus'), null)).toEqual(plain)
    expect(setStage(plain, 'draft', STAGES, [plain])).toBe(plain)
  })

  it('published by mistake and put back, counts again', () => {
    const show = [episode('a'), episode('b')]
    const published = setStage(show[1]!, 'published', STAGES, show)
    expect(published).toMatchObject({ episodeStage: 'published', episodeNumber: 2 })
    expect(setStage(published, 'draft', STAGES, [show[0]!, published])).toEqual(show[1])
  })

  it('a number the writer typed stays through every stage', () => {
    const typed = episode('a', { episodeNumber: 214 })
    const published = setStage(typed, 'published', STAGES, [typed])
    expect(setStage(published, 'edited', STAGES, [published])).toMatchObject({ episodeStage: 'edited', episodeNumber: 214 })
  })

  it('a published trailer keeps no number', () => {
    const trailer = episode('t', { episodeType: 'trailer' })
    expect(setStage(trailer, 'published', STAGES, [trailer])).not.toHaveProperty('episodeNumber')
  })

  it('a copy of an episode is a new one in the same season', () => {
    const copy = duplicateDocument(episode('a', { season: 2, episodeNumber: 4, episodeStage: 'published' }), { id: 'b', now: '2026-12-25T00:00:00.000Z' } as never)
    expect(copy).toMatchObject({ season: 2 })
    expect(copy).not.toHaveProperty('episodeNumber')
    expect(copy).not.toHaveProperty('episodeStage')
  })
})

describe('a stage that rests on a yes', () => {
  const POST = [
    { id: 'draft', label: 'Draft', count: ['draft', 'drafts'] },
    { id: 'review', label: 'In review', count: ['in review', 'in review'], answer: 'change' },
    { id: 'approved', label: 'Approved', count: ['approved', 'approved'], answer: 'approved', rests: { else: 'review', but: ['alt-text'] } },
    { id: 'published', label: 'Published', count: ['published', 'published'], out: true },
  ] as const
  const part = (id: string, body: string, role = 'caption') => ({ id, role, title: '', body })
  const post = (sections = [part('c', 'We are open.')], over: Partial<StudioDocument> = {}) => episode('p', { episodeStage: 'approved', sections, ...over })
  const yesTo = (doc: StudioDocument, id = 'y') =>
    ({ ...doc, comments: [...(doc.comments ?? []), { id, anchor: {}, body: 'Approved', state: 'resolved', createdAt: '2027-02-23T10:00:00.000Z', updatedAt: '', verdict: { said: 'approved', whole: true, covers: doc.sections.map(({ id: of, title, body }) => ({ id: of, title, body })) } }] }) as unknown as StudioDocument
  const is = (doc: StudioDocument) => stageOf(doc, POST).id
  const says = (doc: StudioDocument, body: string) => ({ ...doc, sections: doc.sections.map((one) => ({ ...one, body })) })

  it('is itself while the words are the ones approved, reads as the other once they are not, and is itself again when they are back', () => {
    const approved = yesTo(post())
    expect(is(approved)).toBe('approved')
    expect(is(says(approved, 'We are open today.'))).toBe('review')
    expect(is(says(says(approved, 'We are open today.'), 'We are open. '))).toBe('approved')
    // A part added, or taken away, is a change of the words too.
    expect(is({ ...approved, sections: [...approved.sections, part('f', 'The price is 109.', 'first-comment')] })).toBe('review')
    expect(is({ ...yesTo(post([part('c', 'One'), part('f', 'Two', 'first-comment')])), sections: [part('c', 'One')] })).toBe('review')
  })

  it('stands on nobody’s yes where there is none, and not on the parts nobody is asked about', () => {
    expect(is(says(post(), 'Anything.'))).toBe('approved')
    const approved = yesTo(post())
    const alt = (body: string) => ({ ...approved, sections: [...approved.sections, part('a', body, 'alt-text')] })
    expect(is(alt('An open door.'))).toBe('approved')
    // Approved in the studio, where the whole page is read, its alt text with it.
    expect(is(says(yesTo(post([part('a', 'A door.', 'alt-text')])), 'A shop.'))).toBe('approved')
  })

  it('chosen over words that changed stands for those words and no others', () => {
    const changed = says(yesTo(post()), 'New.')
    const chosen = withStageChosen(changed, POST)
    expect([is(chosen), is(says(chosen, 'Newer.')), is(yesTo(says(chosen, 'Newer.'), 'y2'))]).toEqual(['approved', 'review', 'approved'])
    const { finalFor: _, ...before } = chosen
    expect(withStageChosen({ ...chosen, episodeStage: 'review' }, POST)).toEqual({ ...before, episodeStage: 'review' })
    expect(withStageChosen(post(), POST)).toEqual(post())
  })

  it('that is out never goes back', () => {
    expect(is(says(yesTo(post(undefined, { episodeStage: 'published' })), 'New.'))).toBe('published')
  })
})
