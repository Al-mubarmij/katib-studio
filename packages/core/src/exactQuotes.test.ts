/** Exact quotes (ADR 0257 VD-5): what a link knows of its words, and what leaves them alone. */
import { describe, expect, it } from 'vitest'
import { runChecks } from './checks'
import { addRangeComment, duplicateDocument, updateSection, type StudioDocument } from './document'
import { addMaterialPassageLink, updateMaterial } from './materialActs'
import { applyArabicOperation, exactQuotesIn, replaceAll, withoutDiacritics } from './editsInPlace'
import { changedOnCard, compareQuote, findChangedQuotes, findingsOutsideQuotes, insertPassageIntoSection, markQuoteEdited, readQuote, restoreQuote, setExactQuote } from './exactQuotes'
import { findMatches } from './findReplace'
import { removeMaterial } from './materialRemoval'
import { renameTermInDocuments } from './renameTerm'
import { parseKtb, serializeKtb } from './ktb'
import { linksHeldInPlace } from './sharedProject'
import { termPlaces } from './termPlaces'
import { formsOfName, readForNames, wordsInTwoForms } from './writtenForms'

const NOW = '2026-12-23T00:00:00.000Z'
const STAMP = { linkId: 'link', materialAnchorId: 'ma', manuscriptAnchorId: 'sa', now: NOW }
const WORDS = 'the river rose by a third'

const doc = (body: string, source: string): StudioDocument => ({
  id: 'd', title: 'D', formatId: 'format.article', status: 'draft', createdAt: NOW, updatedAt: NOW,
  sections: [{ id: 's', title: 'Opening', body }],
  materials: [{ id: 'm', title: 'Report', sources: [], body: source }],
})

/** `before`, then the source's words, then `after`, put in as the reader puts them in. */
function quoted(before: string, after: string, words = WORDS, source = `In short, ${words} last year.`): StudioDocument {
  const start = source.indexOf(words)
  const landed = insertPassageIntoSection(doc(before + after, source), { materialId: 'm', materialStart: start, materialEnd: start + words.length, sectionId: 's', at: before.length }, STAMP)
  if (!landed) throw new Error('not put in')
  return landed.doc
}
const bodyOf = (d: StudioDocument) => d.sections[0]!.body
const link = (d: StudioDocument) => d.passageLinks![0]!
/** One edit on the page: `from` becomes `to` at its first place. */
const edit = (d: StudioDocument, from: string, to: string) => updateSection(d, 's', { body: bodyOf(d).replace(from, () => to) })
const says = (d: StudioDocument) => findChangedQuotes(d).map((finding) => finding.quote!.words)

describe('a quote is one by construction, or by the writer saying so', () => {
  it('is one when its words are put in from the source', () => {
    const d = quoted('He said ', ' and left.')
    expect(link(d).exact).toBe(true)
    expect(readQuote(d, link(d))).toMatchObject({ words: WORDS, source: WORDS, state: 'kept', origin: 'here' })
    expect(findChangedQuotes(d)).toEqual([])
  })
  it('is none on a link made before the mark, whatever its words, until it is marked', () => {
    const old = addMaterialPassageLink(doc(`He said ${WORDS}s.`, WORDS), 'm', 0, WORDS.length, 's', 8, 8 + WORDS.length + 1, STAMP)
    expect(link(old).exact).toBeUndefined()
    expect(findChangedQuotes(old)).toEqual([])
    const marked = setExactQuote(old, 'link', true)
    expect(says(marked)).toEqual([`${WORDS}s`])
    expect(setExactQuote(markQuoteEdited(marked, 'link'), 'link', false).passageLinks).toEqual(old.passageLinks)
    expect(setExactQuote(marked, 'link', true)).toBe(marked)
  })
  it('stays one in a duplicate', () => {
    const copy = duplicateDocument(quoted('', ''), { now: NOW, id: 'e', sectionId: () => 'e-s', ownedId: () => 'o', passageLinkId: () => 'pl', passageMaterialAnchorId: () => 'pa', passageManuscriptAnchorId: () => 'pb' })
    expect(copy.passageLinks?.[0]?.exact).toBe(true)
  })
})

describe('in a project file', () => {
  const file = (d: StudioDocument) => serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0', materials: [], versions: {}, project: { id: 'p', title: 'P', createdAt: NOW, updatedAt: NOW, documentIds: [d.id], sharedMaterials: [], metadata: {} }, documents: [d] })
  it('the mark and the writer’s answer go out and come in', () => {
    const d = markQuoteEdited(edit(quoted('He said ', '.'), 'river', 'rever'), 'link')
    const back = parseKtb(file(d)).documents[0]!
    expect(back.passageLinks).toEqual(d.passageLinks)
    expect(findChangedQuotes(back)).toEqual([])
  })
  it('a file from before the mark opens with none', () => {
    const { exact: _, ...before } = link(quoted('He said ', '.'))
    const d = { ...edit(quoted('He said ', '.'), 'river', 'rever'), passageLinks: [before] }
    const back = parseKtb(file(d)).documents[0]!
    expect(back.passageLinks?.[0]?.exact).toBeUndefined()
    expect(findChangedQuotes(back)).toEqual([])
  })
})

describe('the link follows the words it is about', () => {
  const inPlaces: [string, string, string][] = [
    ['in a sentence', 'He said ', ' and left.'],
    ['as the whole section', '', ''],
    ['as the first words', '', ' and left.'],
    ['as the last words', 'He said ', ''],
  ]
  it.each(inPlaces)('one letter changed in it, %s, is one finding', (_where, before, after) => {
    const d = edit(quoted(before, after), 'river', 'rever')
    expect(link(d).manuscript.state).toBe('attached')
    expect(says(d)).toEqual(['the rever rose by a third'])
    expect(findChangedQuotes(d)[0]).toMatchObject({ check: 'quote', sectionTitle: 'Opening', message: 'This quote no longer matches its source.' })
  })
  it.each([
    ['its first word cut short', 'the river', 'he river', 'he river rose by a third'],
    ['its last word cut short', 'a third', 'a thir', 'the river rose by a thir'],
    ['a letter joined to its last word', 'third', 'thirds', 'the river rose by a thirds'],
    ['a letter joined to its first word', 'the river', 'xthe river', 'xthe river rose by a third'],
    ['its last word deleted with the space after it', 'third and', 'and', 'the river rose by a'],
    ['its last words deleted with others after them', 'a third and', '', 'the river rose by'],
    ['its first words deleted with others before them', 'said the', '', 'river rose by a third'],
  ])('%s', (_what, from, to, words) => {
    expect(says(edit(quoted('He said ', ' and left.'), from, to))).toEqual([words])
  })
  it('words written beside it are not its own, and are no change of it', () => {
    let d = quoted('He said ', ' and left.')
    for (const body of ['He said nthe river rose by a third and left.', 'He said nowthe river rose by a third and left.', 'He said now the river rose by a third and left.']) d = updateSection(d, 's', { body })
    expect(says(d)).toEqual([])
    expect(says(edit(d, 'third and', 'third, and'))).toEqual([])
  })
  it('a last word deleted and typed again is the quote’s', () => {
    let d = edit(quoted('He said ', ' and left.'), 'third', '')
    for (const word of ['h', 'ha', 'hal', 'half']) d = updateSection(d, 's', { body: `He said the river rose by a ${word} and left.` })
    expect(says(d)).toEqual(['the river rose by a half'])
    expect(bodyOf(restoreQuote(d, 'link'))).toBe(`He said ${WORDS} and left.`)
  })
  it('a first word deleted and typed again is the quote’s', () => {
    let d = edit(quoted('He said ', ' and left.'), 'the river', ' river')
    for (const word of ['o', 'ou', 'our']) d = updateSection(d, 's', { body: `He said ${word} river rose by a third and left.` })
    expect(says(d)).toEqual(['our river rose by a third'])
    expect(bodyOf(restoreQuote(d, 'link'))).toBe(`He said ${WORDS} and left.`)
  })
  it('a section written anew holds no quote', () => {
    const d = updateSection(quoted('He said ', ' and left.'), 's', { body: 'Hello there, all of you.' })
    expect(link(d).manuscript.state).toBe('detached')
    expect(findChangedQuotes(d)).toEqual([])
  })
  it('the letters Arabic joins to a word before it are the writer’s and no change', () => {
    const d = quoted('قال ', ' ثم مضى.', 'النهر ارتفع', 'إن النهر ارتفع كثيرًا.')
    expect(says(edit(d, 'النهر', 'والنهر'))).toEqual([])
    expect(says(edit(d, 'النهر', 'مالنهر'))).toEqual(['مالنهر ارتفع'])
    expect(says(edit(d, 'ارتفع', 'ارتفَع'))).toEqual(['النهر ارتفَع'])
  })
  it('one letter typed in two ways is one letter', () => {
    const d = quoted('', '', 'café today', 'café today')
    expect(says(updateSection(d, 's', { body: 'cafe\u0301 today' }))).toEqual([])
  })
})

describe('Restore and Mark as edited', () => {
  it('puts back what differs and keeps what stands on the rest', () => {
    let d = quoted('He said ', ' and left.')
    d = addRangeComment(d, 's', 23, 27, 'check', { commentId: 'c', anchorId: 'ca', now: NOW })
    d = updateSection(d, 's', { body: bodyOf(d), marks: [{ kind: 'bold', start: 8, end: 33 }] })
    d = edit(d, 'river', 'rivers')
    const changed = updateSection(d, 's', { body: bodyOf(d).replace('a third', 'half'), marks: [{ kind: 'bold', start: 8, end: 31 }] })
    expect(says(changed)).toEqual(['the rivers rose by half'])
    const back = restoreQuote(changed, 'link')
    expect(bodyOf(back)).toBe(`He said ${WORDS} and left.`)
    expect(back.comments![0]!.anchor).toMatchObject({ state: 'attached', quote: 'by a' })
    expect(back.sections[0]!.marks).toEqual([{ kind: 'bold', start: 8, end: 33 }])
    expect(link(back)).toEqual(link(quoted('He said ', ' and left.')))
  })
  it('puts a word deleted with its space back without joining the next', () => {
    let d = edit(quoted('He said ', ' and left.'), 'third', '')
    d = edit(d, 'a  and', 'a and')
    expect(bodyOf(restoreQuote(d, 'link'))).toBe(`He said ${WORDS} and left.`)
  })
  it('works where the page’s letters are composed otherwise', () => {
    const d = updateSection(quoted('', '', 'café today', 'café today'), 's', { body: 'cafe\u0301 now' })
    expect(bodyOf(restoreQuote(d, 'link'))).toBe('café today')
  })
  it('does nothing to words the writer was not shown', () => {
    const d = edit(quoted('', ''), 'river', 'rever')
    expect(restoreQuote(d, 'link', 'other words')).toBe(d)
    expect(markQuoteEdited(d, 'link', 'other words')).toBe(d)
  })
  it('a change that was meant is quiet, and the next one is not', () => {
    const meant = markQuoteEdited(edit(quoted('', ''), ' by a third', ''), 'link')
    expect(findChangedQuotes(meant)).toEqual([])
    expect(readQuote(meant, link(meant))?.state).toBe('edited')
    expect(says(edit(meant, 'river', 'rever'))).toEqual(['the rever rose'])
    // And back to the words that were meant, quiet again; the source's words still come back.
    expect(says(edit(edit(meant, 'river', 'rever'), 'rever', 'river'))).toEqual([])
    const back = restoreQuote(meant, 'link')
    expect(bodyOf(back)).toBe(WORDS)
    expect('edited' in link(back)).toBe(false)
  })
})

describe('the source it was taken from', () => {
  const changed = edit(quoted('', ''), 'river', 'rever')
  it('edited since: what is true is said, and its old words are not offered', () => {
    const d = updateMaterial(changed, 'm', { body: 'In short, the sea rose.' })
    expect(findChangedQuotes(d)[0]).toMatchObject({ message: 'This quote no longer matches its source, and the source has changed since.', quote: { origin: 'changed' } })
    expect(restoreQuote(d, 'link')).toBe(d)
    expect(findChangedQuotes(updateMaterial(quoted('', ''), 'm', { body: 'In short, the sea rose.' }))).toEqual([])
  })
  it('edited elsewhere, its words are still there', () => {
    const d = updateMaterial(changed, 'm', { body: `Now ${WORDS}, they say.` })
    expect(findChangedQuotes(d)[0]?.quote?.origin).toBe('here')
    expect(bodyOf(restoreQuote(d, 'link'))).toBe(WORDS)
  })
  it('deleted: the same', () => {
    const d = removeMaterial(changed, 'm')
    expect(findChangedQuotes(d)[0]).toMatchObject({ message: 'This quote no longer matches its source, which is no longer in this project.', quote: { origin: 'gone' } })
    expect(restoreQuote(d, 'link')).toBe(d)
    expect(findChangedQuotes(markQuoteEdited(d, 'link'))).toEqual([])
  })
})

describe('what differs, word by word', () => {
  it('shows the word it was and the word it is', () => {
    expect(compareQuote('the river rose', 'the rever rose')).toEqual([
      { kind: 'same', text: 'the ' }, { kind: 'source', text: 'river' }, { kind: 'page', text: 'rever' }, { kind: 'same', text: ' rose' },
    ])
  })
  it('spells both texts', () => {
    const pairs: [string, string][] = [['a b c d', 'a c x d'], ['', 'a'], ['a', ''], ['كَتَبَ الرجل', 'كتب الرجل']]
    for (const [source, page] of pairs) {
      const parts = compareQuote(source, page)
      const text = (not: string) => parts.filter(({ kind }) => kind !== not).map((part) => part.text).join('')
      expect([text('page'), text('source')]).toEqual([source, page])
    }
  })
})

describe('what reads or changes the whole page leaves a quote alone', () => {
  const arabic = quoted('قال أحـمد ', ' ثم سكت أحـمد.', 'أحـمد ، كريم', 'إن أحـمد ، كريم جدًا.')
  it('the Arabic operations, but over words the writer chose in it', () => {
    expect(bodyOf(applyArabicOperation(arabic, 'remove-tatweel').doc)).toBe('قال أحمد أحـمد ، كريم ثم سكت أحمد.')
    const { start, end } = link(arabic).manuscript
    const all = { kind: 'selection' as const, sectionId: 's', start: 0, end: bodyOf(arabic).length }
    expect(applyArabicOperation(arabic, 'remove-tatweel', all).count).toBe(2)
    expect(applyArabicOperation(arabic, 'remove-tatweel', { ...all, start, end }).count).toBe(1)
  })
  it('the checks of how words are written, and not what the job asks of them', () => {
    const hygiene = findingsOutsideQuotes(arabic, runChecks(arabic)).filter(({ check }) => check === 'arabic')
    const unmarked = findingsOutsideQuotes(setExactQuote(arabic, 'link', false), runChecks(arabic)).filter(({ check }) => check === 'arabic')
    expect(unmarked.length).toBeGreaterThan(hygiene.length)
    const banned = quoted('We say ', '.', 'very basically cheap', 'It is very basically cheap.')
    const found = findingsOutsideQuotes(banned, runChecks(banned, { mustNotSay: ['cheap'], jobConstraints: [{ id: 'review-list', rules: [{ avoid: ['cheap'] }] }] })).map(({ check }) => check)
    expect(found).toContain('must-not-say')
    // A word to check is looked at in a quote too (VD-17).
    expect(found).toContain('review-list')
    expect(found).not.toContain('filler')
  })
  it('Replace all, unless quotes are included', () => {
    const d = quoted('A river. He said ', ' by the river.')
    expect(replaceAll(d, 'river', 'sea')).toMatchObject({ count: 2, doc: { sections: [{ body: `A sea. He said ${WORDS} by the sea.` }] } })
    const all = replaceAll(d, 'river', 'sea', { quotes: true })
    expect(all.count).toBe(3)
    expect(says(all.doc)).toEqual(['the sea rose by a third'])
    // The bar still finds and goes to each of them.
    expect(findMatches(d, 'river')).toHaveLength(3)
  })
  it('Replace all on both sides of a comment and a quote keeps both', () => {
    let d = quoted('A cat. He said ', ' to the cat.')
    d = addRangeComment(d, 's', 7, 14, 'check', { commentId: 'c', anchorId: 'ca', now: NOW })
    const { doc: next } = replaceAll(d, 'cat', 'lion')
    expect([next.comments![0]!.anchor.state, link(next).manuscript.state]).toEqual(['attached', 'attached'])
    expect(next.comments![0]!.anchor).toMatchObject({ start: 8, end: 15 })
  })
  it('a name renamed across the job, and the places its page lists', () => {
    const d = quoted('Omar. He said ', ' to Omar.', 'Omar is here', 'Then Omar is here.')
    const [renamed] = renameTermInDocuments([{ document: d, title: 'D' }], 'Omar', 'Umar')
    expect(renamed).toMatchObject({ count: 2, document: { sections: [{ body: 'Umar. He said Omar is here to Umar.' }] } })
    expect(link(renamed!.document).manuscript).toMatchObject({ state: 'attached', start: 14 })
    expect(termPlaces([{ document: d, title: 'D' }], ['Omar'])[0]!.places).toHaveLength(2)
  })
  it('the forms a name is written in, on the list and off it', () => {
    const d = quoted('أحمد. قال ', '، أحمد.', 'احمد كريم', 'إن احمد كريم.')
    expect(formsOfName(readForNames(d), ['أحمد'])).toHaveLength(1)
    expect(wordsInTwoForms(d, [])).toEqual([])
    expect(wordsInTwoForms(setExactQuote(d, 'link', false), [])).toHaveLength(1)
  })
})

describe('diacritics hidden in the prompter', () => {
  it('stay on the quote, wherever the line is cut', () => {
    const words = 'وُلِدَ في القاهِرة'
    const d = quoted('كَتَبَ: ', ' ثُمّ مَضى', words, words)
    const body = bodyOf(d)
    const shown = (from: number, to: number) =>
      withoutDiacritics(body.slice(from, to), Array.from({ length: to - from }, (_, i) => from + i), exactQuotesIn(d, 's'))
    expect(shown(0, body.length)).toBe(`كتب: ${words} ثم مضى`)
    const middle = body.indexOf('في')
    expect(shown(0, middle) + shown(middle, body.length)).toBe(`كتب: ${words} ثم مضى`)
  })
})

describe('a quote card', () => {
  const note = (quoteText: string, quote = WORDS) => ({ quoteText, anchor: { quote } }) as never
  it('says so when its words are not the source’s, and takes a part of them as it is', () => {
    const l = link(quoted('', ''))
    expect(changedOnCard(note(''), l)).toBeNull()
    expect(changedOnCard(note('river rose'), l)).toBeNull()
    expect(changedOnCard(note('river fell'), l)).toBe('river fell')
    expect(changedOnCard(note('', 'the rever rose'), l)).toBe('the rever rose')
    expect(changedOnCard(note('river fell'), { ...l, edited: 'the river fell' })).toBeNull()
    expect(changedOnCard(note('river fell'), { ...l, exact: undefined })).toBeNull()
  })
})

describe('someone else’s typing in a shared project', () => {
  it('moves a link whose record has not caught up, so the next letter here does not lose it', () => {
    const before = quoted('He said ', '')
    const arrived: StudioDocument = { ...before, sections: [{ ...before.sections[0]!, body: 'He then said the rever rose by a third' }] }
    // Typing on over the stale place loses the link; moved first, it holds and the change is told.
    expect(link(updateSection(arrived, 's', { body: `${bodyOf(arrived)}.` })).manuscript.state).toBe('detached')
    const steps = ['He said the rever rose by a third', bodyOf(arrived)].reduce(
      (last, body) => linksHeldInPlace(last, { ...before, sections: [{ ...before.sections[0]!, body }] }),
      before,
    )
    expect(says(steps)).toEqual(['the rever rose by a third'])
    expect(says(updateSection(steps, 's', { body: `${bodyOf(steps)}.` }))).toEqual(['the rever rose by a third'])
  })
  it('leaves a link that stands as its record has it', () => {
    const d = quoted('He said ', '')
    expect(linksHeldInPlace(d, d)).toBe(d)
    expect(linksHeldInPlace(undefined, d)).toBe(d)
  })
})
