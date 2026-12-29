import { describe, expect, it } from 'vitest'
import { adNamesOf, adsCsv, adsOf, figuresOf, newsIn, readReturned, refusalNow, refusalsOf, withFigure, withNews, type SheetChoice } from './adSheet'
import { csvRows } from './csvRead'
import type { StudioDocument } from './document'
import { AD_NAMES, outPage, withHandOver, withNamesOut } from './handOver'
import { outGroups } from './outPages'
import type { Project } from './project'
import type { Format } from './types'

const FORMAT = {
  id: 'ad', label: 'Meta ad', word: 'ad', piece: 'ads',
  structureTemplate: [{ role: 'text', label: 'Primary text' }, { role: 'headline', label: 'Headline', max: 3, cap: { max: 30, limitSource: 'x' } }],
} as unknown as Format
const ad = (id: string, title: string, idea: string, texts: string[], more: object = {}) =>
  ({ id, title, formatId: 'ad', status: 'draft', notes: '', createdAt: '', updatedAt: '', sections: texts.map((body, at) => ({ id: `${id}${at}`, role: at === 0 ? 'text' : 'headline', title: '', body, threads: idea ? [idea] : [] })), ...more }) as unknown as StudioDocument
const project = (metadata?: object): Project => ({ id: 'p', title: 'Rawa', createdAt: '', updatedAt: '', documentIds: ['b1', 'b2', 'a1'], sharedMaterials: [], ...(metadata && { metadata: metadata as Record<string, unknown> }) })
const IDEAS = ['Fresh', 'Morning']
const EN = ad('b1', 'B-1', 'Morning', ['Out of coffee again?', 'Roasted yesterday', 'Sunday at your door'], { leadsTo: 'https://rawa.example/b' })
const AR = ad('b2', 'صداع', 'Morning', ['صداع الصباح؟ قهوتك عند الباب.', 'حُمّصت أمس'])
const A = ad('a1', 'The date on the bag', 'Fresh', ['=Fresh', 'New'])
const read = (over: Project, docs = [EN, AR, A]) => adsOf(over, outGroups(over, docs.map((typed) => ({ typed, shown: typed, format: FORMAT })), 'en'), IDEAS)
const all = (returned: NonNullable<ReturnType<typeof readReturned>>): SheetChoice => ({ status: returned.status, reason: returned.reason, figures: new Set(returned.earned) })
const same = (text: string) => text
const csv = (over: Project, docs?: StudioDocument[]) => adsCsv(over, read(over, docs), false, same, (code) => code)

describe('an ad’s name', () => {
  it('is its idea’s letter, its version and its language', () => {
    expect(read(project()).map(({ name, platform, version }) => [name, platform, version])).toEqual([['B-1-EN', 'Meta', '1'], ['B-2-AR', 'Meta', '2'], ['A-1-EN', 'Meta', '1']])
  })
  it('does not change once it has gone out: not with its title, its idea, its place or another ad', () => {
    const out = withNamesOut(project(), AD_NAMES, adNamesOf(read(project())))
    const other = { ...EN, title: 'C-9', sections: EN.sections.map((part) => ({ ...part, threads: ['Fresh'] })) }
    const copy = ad('new', 'B-1 (Copy)', 'Morning', ['Another'])
    expect(read(out, [copy, A, AR, other]).map(({ name }) => name)).toEqual(['B-3-EN', 'A-1-EN', 'B-2-AR', 'B-1-EN'])
    // Thrown away, its name is not given to the next one.
    expect(read(out, [copy]).map(({ name }) => name)).toEqual(['B-3-EN'])
  })
  it('is one for both of a pair, and for a translation', () => {
    const over = project({ otherLanguage: { b1: { page: 'b2', in: 'en' }, b2: { page: 'b1', in: 'ar' } } })
    expect(read(over).map(({ name }) => name)).toEqual(['B-1-EN', 'B-1-AR', 'A-1-EN'])
    const both = { ...EN, translations: [{ id: 'tr', language: 'Arabic', code: 'ar', sections: { b10: 'نفدت القهوة؟' } }] } as unknown as StudioDocument
    expect(read(project(), [both]).map(({ id, name, texts }) => [id, name, texts.length])).toEqual([['b1', 'B-1-EN', 3], ['b1:tr', 'B-1-AR', 1]])
  })
  it('never gives two ads one name', () => {
    expect(read(project(), [EN, { ...EN, id: 'x' }]).map(({ name }) => name)).toEqual(['B-1-EN', 'B-2-EN'])
    const twice = withNamesOut(project(), AD_NAMES, { b1: 'B-1-EN', x: 'B-1-EN' })
    expect(new Set(read(twice, [EN, { ...EN, id: 'x' }]).map(({ name }) => name)).size).toBe(2)
  })
})

describe('the sheet that goes out', () => {
  it('is a row for each ad, with each text and its length', () => {
    const [heads, first, second, third] = csvRows(csv(project()))
    expect(heads).toEqual(['Name', 'Idea', 'Version', 'Language', 'Platform', 'Primary text', 'Primary text length', 'Headline 1', 'Headline 1 length (30 at most)', 'Headline 2', 'Headline 2 length (30 at most)', 'Leads to'])
    expect(first).toEqual(['B-1-EN', 'Morning', '1', 'en', 'Meta', 'Out of coffee again?', '20', 'Roasted yesterday', '17', 'Sunday at your door', '19', 'https://rawa.example/b'])
    expect(second![0]).toBe('B-2-AR')
    expect(second![5]).toBe('صداع الصباح؟ قهوتك عند الباب.')
    expect(third![5]).toBe('\t=Fresh')
  })
  it('says which run already, and reads that back as no news', () => {
    const runs = { ...FORMAT, goesOut: { id: 'published', label: 'Published' } } as Format
    const out = withNamesOut(project(), AD_NAMES, adNamesOf(read(project())))
    const docs = [{ ...EN, episodeStage: 'published' } as StudioDocument, AR]
    const ads = adsOf(out, outGroups(out, docs.map((typed) => ({ typed, shown: typed, format: runs })), 'en'), IDEAS)
    const rows = csvRows(adsCsv(out, ads, false, same, (code) => code))
    expect(rows.map((row) => row.at(-1))).toEqual(['Status', 'Published', ''])
    const back = readReturned(rows.map((row, at) => [...row, ['Cost', '320', '180'][at]!]), ads)!
    expect([back.status, back.columns.map(({ head }) => head)]).toEqual([null, ['Cost']])
  })
})

describe('the sheet that comes back', () => {
  const out = withNamesOut(withHandOver(project(), { id: '1', at: '2027-03-08T09:00:00.000Z', for: 'Yusuf', items: ['ads'], language: 'en' }, [outPage('b2', 'صداع', 'ar', [{ id: 'b20', label: 'Primary text', words: AR.sections[0]!.body }])]), AD_NAMES, adNamesOf(read(project())))
  const sheet = [['Ads report'], ['8 March'], ['Ad name', 'Approval status', 'Policy details', 'Amount spent (SAR)', 'Clicks'], ['B-1-EN', 'Eligible', '--', '1,120', '40'], ['b-2-ar', 'Disapproved', 'Health claims', '0', '0'], ['Z-9-EN', 'Eligible', '--', '3', '1'], ['Total', '', '', '1,123', '41']]
  it('finds the ads by their names, and says what would change', () => {
    const ads = read(out)
    const returned = readReturned(sheet, ads)!
    expect([returned.status, returned.reason, returned.earned, returned.columns.map(({ head }) => head)]).toEqual([1, 2, [3], ['Approval status', 'Policy details', 'Amount spent (SAR)', 'Clicks']])
    const news = newsIn(out, returned, all(returned), ads)
    expect(news.news.map(({ ad: { name }, refused, figures }) => [name, refused?.why, figures])).toEqual([
      ['B-2-AR', 'Health claims', [{ label: 'Amount spent (SAR)', now: '0' }]],
      ['B-1-EN', undefined, [{ label: 'Amount spent (SAR)', now: '1,120' }]],
    ])
    expect(news.unknown).toEqual(['Z-9-EN'])
    expect(news.missing.map(({ name }) => name)).toEqual(['A-1-EN'])
    const taken = withNews(out, news.news, '2027-03-10T09:00:00.000Z')
    expect(refusalNow(taken, 'b2')).toEqual({ at: '2027-03-10T09:00:00.000Z', why: 'Health claims', words: [{ label: 'Primary text', words: AR.sections[0]!.body }] })
    expect(figuresOf(taken, 'b1')).toEqual([{ label: 'Amount spent (SAR)', said: '1,120' }])
    // The same sheet again has nothing new.
    expect(newsIn(taken, returned, all(returned), ads).news).toEqual([])
    // Accepted later, the refusal stays on record with its words.
    const later = readReturned([['Name', 'Status'], ['B-2-AR', 'Approved']], ads)!
    const after = withNews(taken, newsIn(taken, later, all(later), ads).news, '2027-03-11T09:00:00.000Z')
    expect(refusalNow(after, 'b2')).toBeNull()
    expect(refusalsOf(after, 'b2')).toMatchObject([{ why: 'Health claims', over: '2027-03-11T09:00:00.000Z' }])
  })
  it('keeps the words that were refused, whatever the ad says by then', () => {
    const rewritten = { ...AR, sections: AR.sections.map((part) => ({ ...part, body: 'قهوتك عند الباب.' })) }
    const ads = read(out, [EN, rewritten, A])
    const returned = readReturned(sheet, ads)!
    expect(newsIn(out, returned, all(returned), ads).news[0]!.refused!.words).toEqual([{ label: 'Primary text', words: 'صداع الصباح؟ قهوتك عند الباب.' }])
  })
  it('reads the studio’s own sheet with a status and a cost written into it', () => {
    const [heads, ...rows] = csvRows(csv(out))
    const back = [[...heads!, 'Status', 'Reason', 'Sold'], ...rows.map((row, at) => [...row, at === 1 ? 'مرفوض' : 'مقبول', at === 1 ? 'ادعاء صحي' : '', String(at)])]
    const ads = read(out)
    const returned = readReturned(back, ads)!
    expect(returned.columns.map(({ head }) => head)).toEqual(['Status', 'Reason', 'Sold'])
    const { news } = newsIn(out, returned, all(returned), ads)
    expect(news[0]).toMatchObject({ ad: { name: 'B-2-AR' }, refused: { why: 'ادعاء صحي' }, otherWords: false })
    back[1]![5] = 'Out of coffee?'
    expect(newsIn(out, readReturned(back, ads)!, all(returned), ads).news.find(({ ad: { name } }) => name === 'B-1-EN')!.otherWords).toBe(true)
  })
  it('finds an ad by its texts where the sheet has no names, and takes no figure from one in several rows', () => {
    const ads = read(out)
    const google = [['Headline 1', 'Headline 2', 'Description', 'Ad status', 'Cost'], ['Roasted yesterday', 'Sunday at your door', 'Out of coffee again?', 'Approved', '12'], ['Roasted yesterday', 'Sunday at your door', 'Out of coffee again?', 'Approved', '30']]
    const returned = readReturned(google, ads)!
    const { twice, news, same: unchanged } = newsIn(out, returned, all(returned), ads)
    expect(twice.map(({ name }) => name)).toEqual(['B-1-EN'])
    expect([news, unchanged.length]).toEqual([[], 1])
    expect(readReturned([['Day', 'Cost'], ['Monday', '3']], ads)).toBeNull()
  })
  it('keeps what is typed by hand, and takes it away', () => {
    const typed = withFigure(project(), 'b1', 'Boxes sold', '18', 'x')
    expect(figuresOf(typed, 'b1')).toEqual([{ label: 'Boxes sold', said: '18' }])
    expect(withFigure(typed, 'b1', 'Boxes sold', '', 'x').metadata).toEqual({})
  })
})
