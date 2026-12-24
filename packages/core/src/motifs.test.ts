import { describe, expect, it } from 'vitest'
import { runChecks } from './checks'
import { duplicateDocument, type StudioDocument } from './document'
import { dismissFinding, partitionDismissedFindings } from './findingDismissals'
import {
  findBrokenMotifRules,
  markMotif,
  motifOf,
  phraseOf,
  readMotifRule,
  readMotifs,
  removeMotif,
  setMotifRule,
  withoutMotifEchoes,
} from './motifs'

const NOW = '2026-12-24T09:00:00.000Z'
/** Of the real list (ADR 0173), the words these examples turn on. */
const stems = new Set(['وسام', 'بحر', 'باب', 'لباب', 'الله', 'الآن', 'التي', 'والد', 'صوت'])

const piece = (bodies: string[], phrase?: string): StudioDocument => ({
  id: 'd', title: 'A piece', formatId: 'format.long-video', status: 'draft', notes: '', createdAt: NOW, updatedAt: NOW,
  sections: bodies.map((body, index) => ({ id: `s${index + 1}`, title: `Part ${index + 1}`, body })),
  ...(phrase === undefined ? {} : { motifs: [{ id: 'm1', phrase, createdAt: NOW }] }),
})
const read = (doc: StudioDocument) => readMotifs(doc, null, 60, stems)
const words = (phrase: string, ...bodies: string[]) => read(piece(bodies, phrase)).motifs[0]!.uses.map((use) => use.words)

describe('the uses of a motif', () => {
  it('are its whole words in order, whatever their case, within one sentence', () => {
    expect(words('the blue door', 'The blue door. A blue door, the “blue” door; the blue doors. The blue. Door.\nthe blue\ndoor', 'THE BLUE DOOR')).toEqual([
      'The blue door', 'the “blue” door', 'THE BLUE DOOR',
    ])
  })

  it('in Arabic are found with and without the article, and with what joins to the first word', () => {
    const body = 'الباب الأزرق. باب أزرق، وبالباب الأزرق وباب أزرق. بابٌ أزرقُ. البابان الأزرقان، والباب.'
    const all = ['الباب الأزرق', 'باب أزرق', 'وبالباب الأزرق', 'وباب أزرق', 'بابٌ أزرقُ']
    expect(words('الباب الأزرق', body)).toEqual(all)
    expect(words('باب أزرق', body)).toEqual(all)
    expect(words('والباب الأزرق', body)).toEqual(all)
    // «لباب» is a word of its own, and in a phrase «للباب» is still the door.
    expect(words('الباب الأزرق', 'للباب الأزرق وللباب الأزرق، لباب الأزرق')).toEqual(['للباب الأزرق', 'وللباب الأزرق'])
    expect(words('صوت البحر', 'صوت بحر وصوت البحر، صوت للبحر')).toEqual(['صوت بحر', 'وصوت البحر'])
  })

  it('are never another word that only looks joined, nor ال where it is the word’s own', () => {
    expect(words('سام', 'وسام سام والسام')).toEqual(['سام', 'والسام'])
    expect(words('ريم', 'كريم ريم')).toEqual(['ريم'])
    expect(words('والدي', 'والدي دي')).toEqual(['والدي'])
    expect(words('الله', 'الله لاه')).toEqual(['الله'])
    expect(words('ألوان', 'ألوان وان')).toEqual(['ألوان'])
  })

  it('without the word list lose the article alone', () => {
    const doc = piece(['الباب باب والباب'], 'باب')
    expect(readMotifs(doc, null, 60).motifs[0]!.uses.map((use) => use.words)).toEqual(['الباب', 'باب'])
  })

  it('have their time on the clock and how long after the last they come', () => {
    // A word a second, and description a tenth slower: 38, 58 and 59 + 38 words come before the three.
    const said = 'and then the wind came up from the sea and we ran for the harbour wall before it broke '
    const doc = piece([`${said}${said}door ${said}door.`, `${said}${said}door.`], 'door')
    const { motifs, totalSeconds } = read(doc)
    expect(motifs[0]!.uses.map((use) => [use.at, use.gap, use.sectionId])).toEqual([[42, undefined, 's1'], [64, 22, 's1'], [106, 42, 's2']])
    expect(Math.round(totalSeconds)).toBe(107)
  })

  it('never come before the last, though a quotation makes the words before it quicker', () => {
    const slow = 'and then the wind came up from the sea and we ran for the harbour wall before it broke '
    const { uses } = read(piece([`${slow}${slow}door “no” door.`], 'door')).motifs[0]!
    expect(uses[1]!.gap).toBe(0)
  })

  it('go and come back with the words', () => {
    expect(words('blue door', 'the blue door', 'a blue door')).toHaveLength(2)
    expect(words('blue door', 'the blue door', 'a blue doo')).toHaveLength(1)
  })
})

describe('marking', () => {
  it('takes whole words, and leaves off what stands around them', () => {
    const body = '“The blue door,” she said.'
    expect(phraseOf(body, 6, 13)).toBe('blue door')
    expect(phraseOf(body, 0, 16)).toBe('The blue door')
    expect(phraseOf(body, 14, 16)).toBe('')
    expect(phraseOf('رأيت والباب الأزرق', 6, 14)).toBe('الباب الأزرق')
    expect(phraseOf('رأيت الباب الأزرق', 7, 14)).toBe('باب الأزرق')
  })

  it('knows the motif the words already are, and leaves nothing behind when the last is removed', () => {
    const doc = piece(['x'])
    const marked = markMotif(doc, 'الباب الأزرق', { id: 'm', now: NOW })
    expect(motifOf(marked, 'باب أزرق', stems)?.id).toBe('m')
    expect(motifOf(marked, 'باب أزرق كبير', stems)).toBeUndefined()
    expect(motifOf(marked, 'باب', stems)).toBeUndefined()
    expect(removeMotif(marked, 'm')).toEqual(doc)
    expect(markMotif(doc, '', { id: 'm', now: NOW })).toBe(doc)
  })

  it('travels with a copy under an id of its own', () => {
    const copy = duplicateDocument(piece(['x'], 'door'), { id: 'd2', now: NOW, sectionId: () => 'x1' } as never)
    expect(copy.motifs).toMatchObject([{ phrase: 'door' }])
    expect(copy.motifs![0]!.id).not.toBe('m1')
  })
})

describe('the writer’s two rules', () => {
  it('are read as they are typed', () => {
    const typed = ['1:30', '90', '٩٠', ' 0:45 ', '1:75', '1:3:0', 'soon', '', '0']
    expect(typed.map((text) => readMotifRule('restSeconds', text))).toEqual([90, 90, 90, 45, undefined, undefined, undefined, null, null])
    expect(['3', '٣', '1:30', '-2', ''].map((text) => readMotifRule('most', text))).toEqual([3, 3, undefined, undefined, null])
  })

  const doc = piece(['one two door four five six door eight nine ten', 'one two three door'], 'door')
  const broken = (doc: StudioDocument) => findBrokenMotifRules(read(doc))

  it('say nothing until one is set, then one finding for each use that breaks one', () => {
    expect(broken(doc)).toEqual([])
    const rested = setMotifRule(doc, 'm1', 'restSeconds', 5)
    expect(broken(rested)).toMatchObject([
      { check: 'motif', sectionId: 's1', at: { start: 27, end: 31 }, message: 'Comes back about 0:03 after its last use. Your rule is at least 0:05 apart.' },
    ])
    const both = setMotifRule(rested, 'm1', 'most', 1)
    expect(broken(both).map((finding) => finding.message)).toEqual([
      'Comes back about 0:03 after its last use. Your rule is at least 0:05 apart. This is use 2. Your rule is at most 1 time.',
      'This is use 3. Your rule is at most 1 time.',
    ])
    expect(setMotifRule(setMotifRule(both, 'm1', 'most', null), 'm1', 'restSeconds', null)).toEqual(doc)
  })

  it('stay dismissed, one use or the whole motif', () => {
    const ruled = setMotifRule(piece(['الباب باب', 'الباب'], 'باب'), 'm1', 'most', 1)
    const [first, second] = broken(ruled) as [never, never]
    const one = dismissFinding(ruled, first, 'instance')
    expect(partitionDismissedFindings(one, broken(one)).kept).toMatchObject([second])
    // Two forms of it, and one judgement.
    const all = dismissFinding(ruled, first, 'class')
    expect(partitionDismissedFindings(all, broken(all)).kept).toEqual([])
  })
})

describe('Echo', () => {
  it('leaves the motif and keeps a repeat that is not marked', () => {
    const doc = piece(['The harbour was quiet. The harbour slept. A lantern burned, and the lantern swung.'], 'the harbour')
    const echoes = runChecks(doc, { format: { checkIds: ['echo'] } as never }).filter(({ check }) => check === 'echo')
    expect(echoes.map(({ snippet }) => snippet)).toHaveLength(2)
    expect(withoutMotifEchoes(echoes, read(doc)).map(({ message }) => message)).toEqual([expect.stringContaining('lantern')])
  })
})
