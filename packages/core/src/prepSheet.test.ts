/** The prep sheet (ADR 0257 VD-20): what it gathers, what it leaves out, and what goes on paper. */
import { describe, expect, it } from 'vitest'
import type { StudioDocument } from './document'
import { isPrepSheetEmpty, prepBlocks, prepSheet, prepSheetHtml, saidFinder, saidWhere, type PrepFile, type PrepWords, type SaidIn } from './prepSheet'

const NOW = '2026-12-24T00:00:00.000Z'
const WORDS: PrepWords = {
  language: { code: 'en', dir: 'ltr' },
  name: 'Prep sheet',
  parts: { brief: 'Brief', materials: 'Materials', names: 'Names', keywords: 'Keywords', said: 'Elsewhere' },
  untitled: 'Untitled', untitledSection: 'Untitled section', untitledMaterial: 'Untitled material', comma: ', ',
}
const FIELDS = [{ id: 'idea', label: 'The one idea' }, { id: 'angle', label: 'The angle' }, { id: 'aim', label: 'The aim', choices: [{ id: 'a', label: 'Sell it' }] }]
const PARTS = ['brief', 'materials', 'names', 'keywords', 'said'] as const

const SOURCE = 'The port opened in 1909. It silted up twice. Nobody dredged it again.'
const mark = (id: string, quote: string, keywords: string[]) => {
  const start = SOURCE.indexOf(quote)
  return { id, keywords, createdAt: NOW, material: { id: `a-${id}`, materialId: 'm1', start, end: start + quote.length, quote, prefix: '', suffix: '', state: 'attached' as const } }
}
const doc = (id: string, more: Partial<StudioDocument> = {}): StudioDocument => ({
  id, title: id, formatId: 'format.long-video', status: 'draft', createdAt: NOW, updatedAt: NOW, sections: [{ id: `${id}-s`, title: 'Opening', body: 'Words.' }], ...more,
})
const M1 = { id: 'm1', title: 'Port records', sources: [{ id: 'x', text: 'Archive, box 4' }], body: SOURCE, address: 'https://example.com/port' }
const first = doc('one', {
  sections: [{ id: 's', title: 'Opening', body: 'Words.', threads: ['trade'] }],
  materials: [M1, { id: 'm2', title: '', sources: [], body: 'A note nobody named.' }],
  markedPassages: [mark('p2', 'It silted up twice.', ['silt']), mark('p1', 'The port opened in 1909.', ['trade', 'dates'])],
})
const second = doc('two', { materials: [M1], markedPassages: [mark('p1', 'The port opened in 1909.', ['trade', 'dates']), mark('p3', 'Nobody dredged it again.', ['silt'])] })
const rows = (...documents: StudioDocument[]) => documents.map((document) => ({ document, title: document.title }))
const make = (over = {}) =>
  prepSheet({ fields: FIELDS, brief: { fields: { idea: ' The river made the city. ', angle: '  ', aim: 'a' } }, documents: rows(first, second), names: [{ id: 'n', word: 'Khartoum', note: 'The capital.', aliases: ['الخرطوم'] }, { id: 'blank', word: ' ' }], words: WORDS, ...over })

describe('what the sheet gathers', () => {
  it('has the brief as it is filled in, a choice by its name', () => {
    expect(make().brief).toEqual([{ id: 'idea', label: 'The one idea', text: 'The river made the city.' }, { id: 'aim', label: 'The aim', text: 'Sell it' }])
    expect(make({ words: { ...WORDS, fields: { idea: 'الرسالة' } } }).brief[0]!.label).toBe('الرسالة')
  })

  it('has a material once, with its sources and the marks of every document that has it, in the order of its text', () => {
    const { materials } = make()
    expect(materials.map(({ material, documentId }) => [material.id, documentId])).toEqual([['m1', 'one']])
    expect(materials[0]!.sources).toEqual(['https://example.com/port', 'Archive, box 4'])
    expect(materials[0]!.passages.map(({ id }) => id)).toEqual(['p1', 'p2', 'p3'])
  })

  it('has the names that are written and every keyword of the job once', () => {
    expect(make().names.map(({ id }) => id)).toEqual(['n'])
    expect(make().keywords).toEqual(['dates', 'silt', 'trade'])
  })

  it('is empty where nothing was gathered', () => {
    const empty = { brief: { fields: {} }, documents: rows(doc('bare')), names: [] }
    expect(isPrepSheetEmpty(make(empty))).toBe(true)
    expect(isPrepSheetEmpty(make())).toBe(false)
  })
})

const elsewhere = (title: string, body: string): SaidIn => ({ documentId: 'far', title: 'Old script', projectTitle: 'Last year', updatedAt: NOW, sections: [{ id: 'f', title, body }] })

describe('where it was said before', () => {
  it('finds a name whole, in any spelling and any case, in a title and in the writing', () => {
    const found = saidFinder(['Khartoum', 'Al-Khurtum'])(elsewhere('KHARTOUM by night', 'In Khartoum, once Al-Khurtum. Khartoumites say so.'))
    expect(found.map(({ field, start, end }) => [field, start, end])).toEqual([['title', 0, 8], ['body', 3, 11], ['body', 18, 28]])
    expect(found[1]).toMatchObject({ documentId: 'far', projectTitle: 'Last year', at: 3 })
  })

  it('finds an Arabic name with letters joined to its front, and not another word that has its letters', () => {
    const stems = { has: (word: string) => ['وسام'].includes(word) }
    const body = 'سافر إلى الخرطوم ثم عاد بالخرطوم في قلبه. وقف وسام هناك.'
    expect(saidFinder(['الخرطوم'], stems)(elsewhere('', body))).toHaveLength(2)
    expect(saidFinder(['سام'], stems)(elsewhere('', body))).toHaveLength(0)
  })

  it('takes the longer spelling where two meet at one place', () => {
    expect(saidFinder(['Nile', 'Blue Nile'])(elsewhere('', 'The Blue Nile rose.')).map(({ start, end }) => end - start)).toEqual([9])
  })
})

describe('on paper', () => {
  const said = [{ word: 'Khartoum', places: saidFinder(['Khartoum'])(elsewhere('', 'They left Khartoum at dawn.')) }, { word: 'silt', places: [] }]
  const whole = (over = {}): PrepFile => ({ title: 'Two rivers', sheet: make(), parts: PARTS, words: WORDS, kindOf: ({ id }) => (id === 'm1' ? 'Report' : undefined), hrefOf: (text) => (text.startsWith('https:') ? text : null), said, ...over })
  const file = (over = {}) => prepBlocks(whole(over))
  const headings = (blocks: ReturnType<typeof file>) => blocks.filter(({ kind }) => kind === 'section-title').map(({ text }) => text)

  it('has the parts in the profile’s order, and leaves out one with nothing in it', () => {
    expect(headings(file())).toEqual(['Brief', 'Materials', 'Names', 'Keywords', 'Elsewhere'])
    expect(headings(file({ said: [] }))).toEqual(['Brief', 'Materials', 'Names', 'Keywords'])
    expect(headings(file({ parts: ['keywords', 'brief'] }))).toEqual(['Keywords', 'Brief'])
  })

  it('carries only the words of a material that were marked', () => {
    const text = file({ sheet: make({ documents: rows({ ...first, markedPassages: [first.markedPassages![0]!] }) }) }).map((block) => block.text).join('\n')
    expect(text).toContain('“It silted up twice.”')
    expect(text).not.toContain('Nobody dredged')
  })

  it('keeps a source’s own address as a link and says every place whole', () => {
    const blocks = file()
    expect(blocks.filter(({ href }) => href).map(({ text, href }) => [text, href])).toEqual([['https://example.com/port', 'https://example.com/port']])
    expect(blocks.find(({ runs }) => runs[1]?.marks.length)!.runs.map(({ text }) => text)).toEqual(['They left ', 'Khartoum', ' at dawn.'])
    expect(saidWhere(said[0]!.places[0]!, WORDS)).toEqual(['Last year', 'Old script', 'Untitled section'])
  })

  it('reads each line from its own side, and the headings from the file’s', () => {
    const blocks = file({ words: { ...WORDS, language: { code: 'ar', dir: 'rtl' } }, sheet: make({ brief: { fields: { idea: 'النهر صنع المدينة\nThe river made it' } } }) })
    const side = (text: string) => blocks.find((block) => block.text === text)!.rtl
    expect([side('Brief'), side('النهر صنع المدينة'), side('The river made it')]).toEqual([true, true, false])
  })

  it('is a page of its own for the folder', () => {
    const html = prepSheetHtml(whole({ title: 'Two <rivers>', words: { ...WORDS, name: 'ورقة التحضير', language: { code: 'ar', dir: 'rtl' } } }))
    expect(html).toContain('<html lang="ar" dir="rtl">')
    expect(html).toContain('<title>Two &lt;rivers&gt; · ورقة التحضير</title>')
    expect(html).toContain('<a href="https://example.com/port">https://example.com/port</a>')
    expect(prepSheetHtml(whole({ sheet: { brief: [], materials: [], names: [], keywords: [] } }))).toBe('')
  })
})
