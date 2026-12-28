/** Words that need a source, and what each line rests on (ADR 0257 VD-15). */
import { describe, expect, it } from 'vitest'
import { duplicateDocument, updateSection, type MaterialItem, type StudioDocument } from './document'
import { addMaterialPassageLink, reattachMaterialPassageEndpoint } from './materialActs'
import { parseKtb, serializeKtb } from './ktb'
import { DEFAULT_PUBLISH_CHROME, DEFAULT_PUBLISH_LANGUAGE } from './publishChrome'
import { joinSectionWithNext } from './sectionJoin'
import { splitSectionAt } from './sectionSplit'
import { linksHeldInPlace } from './sharedProject'
import { sourceNeedsOf } from './sourceNeeds'
import { findSourceNeeds, markSourceNeed, needAt, needSays, removeSourceNeed, restsOn, setSourceNeedReason, type MaterialKind } from './sourcesOfLines'
import { sourcesTable } from './sourcesTable'

const NOW = '2026-12-24T00:00:00.000Z'
const ON = '2026-12-24'
const CLAIM = 'nine harbours in ten'
const BODY = `The board met. They said that ${CLAIM}, and went home.`
const KINDS: MaterialKind[] = [
  { id: 'interview', label: 'Interview', labels: {}, one: 'an interview', many: 'interviews' },
  { id: 'report', label: 'Report', labels: {}, one: 'a report', many: 'reports' },
]

const doc = (body = BODY, materials: MaterialItem[] = []): StudioDocument => ({
  id: 'd', title: 'D', formatId: 'format.long-video', status: 'draft', createdAt: NOW, updatedAt: NOW,
  sections: [{ id: 's', title: 'Opening', body }],
  materials,
})
const material = (id: string, title: string, kind?: string, source?: string): MaterialItem => ({
  id, title, sources: source ? [{ id: `${id}-1`, text: source }] : [], body: 'The board met.', ...(kind ? { kind } : {}),
})
const mark = (d: StudioDocument, words = CLAIM, id = 'n') => {
  const start = d.sections[0]!.body.indexOf(words)
  return markSourceNeed(d, 's', start, start + words.length, { id, on: ON })
}
const link = (d: StudioDocument, id: string, materialId: string, words: string) => {
  const start = d.sections[0]!.body.indexOf(words)
  return addMaterialPassageLink(d, materialId, 0, 5, 's', start, start + words.length, { linkId: id, materialAnchorId: `${id}m`, manuscriptAnchorId: `${id}s`, now: NOW })
}
const write = (d: StudioDocument, body: string) => updateSection(d, 's', { body })
const words = (d: StudioDocument, at = 0) => sourceNeedsOf(d.sections[at]!).map((need) => need.quote)

describe('a mark on the words', () => {
  it('changes no word, and is one for the same words', () => {
    const marked = mark(doc())
    expect(marked.sections[0]!.body).toBe(BODY)
    expect(words(marked)).toEqual([CLAIM])
    expect(mark(marked, 'harbours', 'other')).toBe(marked)
    expect(needAt(marked, 's', 40, 41)?.id).toBe('n')
    expect(needAt(marked, 's', 0, 5)).toBeUndefined()
    expect(markSourceNeed(doc(), 's', 3, 3, { id: 'n', on: ON }).sections[0]).toEqual(doc().sections[0])
  })
  it('has a reason where the writer gives one, and says its day', () => {
    const marked = setSourceNeedReason(mark(doc()), 'n', ' Who counted? ')
    const need = sourceNeedsOf(marked.sections[0]!)[0]!
    expect(need.reason).toBe('Who counted?')
    expect(needSays(need)).toBe('\u2068Who counted?\u2069 (24 December 2026)')
    expect(setSourceNeedReason(marked, 'n', ' ')).toEqual(mark(doc()))
    expect(removeSourceNeed(marked, 'n')).toEqual(doc())
  })
  it('moves with its words, takes in what is typed inside, and leaves out what is typed at its ends', () => {
    const marked = mark(doc())
    expect(words(write(marked, `Then ${BODY}`))).toEqual([CLAIM])
    expect(words(write(marked, BODY.replace(CLAIM, `${CLAIM} or so`)))).toEqual([CLAIM])
    expect(words(write(marked, BODY.replace('nine harbours', 'nine old harbours')))).toEqual(['nine old harbours in ten'])
  })
  it('keeps to what a cut leaves, goes with the last of its words, and comes back with them', () => {
    const marked = mark(doc())
    const trimmed = write(marked, BODY.replace('nine harbours ', ''))
    expect(words(trimmed)).toEqual(['in ten'])
    expect(words(write(trimmed, BODY))).toEqual([CLAIM])
    let gone = marked
    for (let left = CLAIM.length; left > 0; left -= 1) gone = write(gone, BODY.replace(CLAIM, CLAIM.slice(0, left - 1)))
    expect(words(gone)).toEqual([])
    // The same word somewhere else is not the one that was marked.
    expect(words(write(gone, `${gone.sections[0]!.body} Not ${CLAIM}.`))).toEqual([])
    expect(words(write(gone, BODY))).toEqual([CLAIM])
    // Nor is the last letter to go, where another stands after a space.
    const letters = 'So they said the train is late, and then thanked them.'
    let last = mark(doc(letters), 'the train')
    for (let left = 8; left >= 0; left -= 1) last = write(last, letters.replace('the train', 'the train'.slice(0, left)))
    expect(words(last)).toEqual([])
    expect(words(write(mark(doc('A tide, a tide.')), 'A tide, a tide.'))).toEqual([])
    expect(words(write(mark(doc('Low tide. High tide.'), 'tide'), 'Low . High tide.'))).toEqual([])
    // Its words moved are.
    expect(words(write(mark(doc('Low tide. High water came.'), 'water'), 'High water came. Low tide.'))).toEqual(['water'])
    // And a letter at a time.
    let back = gone
    for (let left = 1; left <= CLAIM.length; left += 1) back = write(back, BODY.replace(CLAIM, CLAIM.slice(0, left)))
    expect(back.sections).toEqual(marked.sections)
  })
  it('goes with its words into the half that holds more of them, and back when the two are joined', () => {
    const marked = mark(doc())
    const at = BODY.indexOf(' in ten')
    const split = splitSectionAt(marked, 's', at, { mintId: () => 't' })
    expect(split.sections).toHaveLength(2)
    expect([words(split, 0), words(split, 1)]).toEqual([['nine harbours'], []])
    const before = splitSectionAt(marked, 's', BODY.indexOf('They'), { mintId: () => 't' })
    expect([words(before, 0), words(before, 1)]).toEqual([[], [CLAIM]])
    const joined = joinSectionWithNext(before, 's')
    const need = sourceNeedsOf(joined.sections[0]!)[0]!
    expect(joined.sections[0]!.body.slice(need.start, need.end)).toBe(CLAIM)
  })
  it('is answered by a source linked to any of its words, and by a link put there again', () => {
    const marked = mark(mark(doc(BODY, [material('m', 'Report')])), 'The board', 'other')
    const answered = link(marked, 'l', 'm', 'harbours')
    expect(words(answered)).toEqual(['The board'])
    const start = BODY.indexOf('The board')
    expect(words(reattachMaterialPassageEndpoint(answered, 'l', 'manuscript', 's', start, start + 9))).toEqual([])
    expect(words(reattachMaterialPassageEndpoint(answered, 'l', 'material', 'm', 0, 3))).toEqual(['The board'])
  })
  it('goes with a copy and a project file, and a damaged one is none', () => {
    const marked = setSourceNeedReason(mark(doc()), 'n', 'Who?')
    const copy = duplicateDocument(marked, { now: NOW, id: 'e', sectionId: () => 'e-s', ownedId: () => 'o' })
    expect(words(copy)).toEqual([CLAIM])
    const file = serializeKtb({ ktbFormatVersion: 1, app: 'katib-studio', appVersion: '0', materials: [], versions: {}, project: { id: 'p', title: 'P', createdAt: NOW, updatedAt: NOW, documentIds: ['d'], sharedMaterials: [], metadata: {} }, documents: [marked] })
    expect(parseKtb(file).documents[0]!.sections).toEqual(marked.sections)
    const damaged = file.replace(/"on":\s*"2026-12-24"/, '"on":7')
    expect(damaged).not.toBe(file)
    expect(words(parseKtb(damaged).documents[0]!)).toEqual([])
  })
  it('is held on its words in a shared project while someone else types before it', () => {
    const marked = mark(doc())
    const arrived = { ...marked, sections: [{ ...marked.sections[0]!, body: `Now: ${BODY}` }] }
    const held = linksHeldInPlace(marked, arrived)
    const need = sourceNeedsOf(held.sections[0]!)[0]!
    expect(held.sections[0]!.body.slice(need.start, need.end)).toBe(CLAIM)
    expect(linksHeldInPlace(marked, marked)).toBe(marked)
  })
})

describe('what is read off the marks and the links', () => {
  const sourced = () => {
    const d = doc(BODY, [material('r', 'Harbour report', 'report', 'https://harbours.example/2026'), material('i', 'The clerk', 'interview'), material('u', 'A letter')])
    return link(link(mark(d), 'a', 'r', 'The board met'), 'b', 'i', 'The board met')
  }
  const table = (d: StudioDocument) => sourcesTable(d, { chrome: { ...DEFAULT_PUBLISH_CHROME, sourcesTable: { ...DEFAULT_PUBLISH_CHROME.sourcesTable, kinds: { report: 'Report', interview: 'Interview' } } }, language: DEFAULT_PUBLISH_LANGUAGE })
  const plain = (rows: string[][] | undefined) => rows?.map((row) => row.map((cell) => cell.replace(/[\u2066-\u2069]/g, '')))

  it('finds the open marks at their words', () => {
    expect(findSourceNeeds(sourced())).toMatchObject([{ check: 'source-need', message: '24 December 2026', snippet: CLAIM, at: { start: BODY.indexOf(CLAIM) } }])
    expect(findSourceNeeds(doc())).toEqual([])
  })
  it('says what the words rest on, by kind, and by title where there is none', () => {
    expect(restsOn(sourced(), 's', 0, 5, KINDS)).toBe('a report and an interview')
    expect(restsOn(sourced(), 's', 20, 40, KINDS)).toBeNull()
    expect(restsOn(link(sourced(), 'c', 'u', 'board'), 's', 0, 9, KINDS)).toBe('a report, an interview and “\u2068A letter\u2069”')
    expect(restsOn(link(sourced(), 'c', 'r', 'board'), 's', 0, 9, KINDS)).toBe('a report and an interview')
    const two = sourced()
    expect(restsOn({ ...two, materials: two.materials!.map((each) => ({ ...each, kind: 'report' })) }, 's', 0, 9, KINDS)).toBe('2 reports')
  })
  it('makes the table of the lines and then the marks, with the columns something is in', () => {
    const both = table(sourced())
    expect(both?.header).toEqual(['Section', 'Line', 'Sources', 'Needs a source'])
    expect(plain(both?.rows)).toEqual([
      ['Opening', 'The board met', 'Harbour report (Report) — https://harbours.example/2026; The clerk (Interview)', ''],
      ['Opening', CLAIM, '', '24 December 2026'],
    ])
    expect(table(setSourceNeedReason(mark(doc()), 'n', 'Who?'))).toEqual({ header: ['Section', 'Line', 'Needs a source', 'Reason'], rows: [['Opening', CLAIM, '24 December 2026', 'Who?']] })
    expect(table(removeSourceNeed(sourced(), 'n'))?.header).toEqual(['Section', 'Line', 'Sources'])
    expect(table(doc())).toBeNull()
  })
})
