import { describe, expect, it } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { runChecks } from '@katib/core/checks'
import { findFacts, factsOnPage } from '@katib/core/factPlaces'
import { newFact } from '@katib/core/projectFacts'
import { conditionsMissing, kindsOwing, languagesOf, linesOwedBy, owedFollows, owedOf, piecesOwing, saysLine, setOwing } from '@katib/core/owes'
import { formatFor } from '@katib/packs'
import { CAMPAIGN_BRIEF_PROFILE } from '@katib/packs/campaign'

const [LANDING_PAGE_FORMAT, NEWSLETTER_FORMAT, META_AD_FORMAT, GOOGLE_SEARCH_AD_FORMAT, MESSAGE_FORMAT, MICROCOPY_FORMAT] = ['landing-page', 'newsletter', 'meta-ad', 'google-search-ad', 'message', 'microcopy'].map((id) => formatFor(`format.${id}`)) as [ReturnType<typeof formatFor>, ReturnType<typeof formatFor>, ReturnType<typeof formatFor>, ReturnType<typeof formatFor>, ReturnType<typeof formatFor>, ReturnType<typeof formatFor>]
const KINDS = CAMPAIGN_BRIEF_PROFILE.mustSayKinds!
const page = (id: string, ...bodies: string[]): StudioDocument => ({
  id, title: id, formatId: '', status: 'draft', createdAt: '', updatedAt: '',
  sections: bodies.map((body, index) => ({ id: `${id}-${index}`, title: '', body })),
})
const project = (owed?: object) => ({ metadata: { language: 'ar', ...(owed && { owed }) } })
const LINES = ['89 ريالًا في الشهر', 'Delivery on Thursday', 'تطبّق الشروط والأحكام', '966 11 000 0000']
const owedBy = (doc: StudioDocument, format: { piece?: string }, owed = {}) => linesOwedBy(doc, format, LINES, KINDS, owed)

describe('which pieces owe a line', () => {
  it('asks a page for every line in its language, and an email, an ad and a post for none until it is ticked', () => {
    const arabic = page('a', 'قهوة محمّصة هذا الأسبوع')
    expect(owedBy(arabic, LANDING_PAGE_FORMAT)).toEqual([LINES[0], LINES[2], LINES[3]])
    for (const format of [NEWSLETTER_FORMAT, META_AD_FORMAT, GOOGLE_SEARCH_AD_FORMAT, MESSAGE_FORMAT, MICROCOPY_FORMAT]) expect(owedBy(arabic, format), format.label).toEqual([])
    const ticked = owedOf(setOwing(project(), LINES[2]!, 'ads', true, KINDS))
    expect(owedBy(arabic, META_AD_FORMAT, ticked)).toEqual([LINES[2]])
    expect(owedBy(arabic, NEWSLETTER_FORMAT, ticked)).toEqual([])
    expect(owedBy(page('e', 'Coffee, fresh this week'), META_AD_FORMAT, ticked)).toEqual([])
    const message = formatFor('format.phone-message')
    expect(owedBy(arabic, message)).toEqual([])
    expect(owedBy(arabic, message, owedOf(setOwing(project(), LINES[2]!, 'messages', true, KINDS)))).toEqual([LINES[2]])
  })

  it('reads a page of both languages in both, a brand in the other script in one, and asks an empty page for nothing', () => {
    expect([...languagesOf(page('a', 'قهوة محمّصة هذا الأسبوع في الرياض من Rawa'))]).toEqual(['ar'])
    expect([...languagesOf(page('b', 'قهوة محمّصة هذا الأسبوع', 'Coffee roasted this week'))]).toEqual(['ar', 'en'])
    expect(owedBy(page('c', ' '), LANDING_PAGE_FORMAT)).toEqual([])
  })

  it('asks every page for every line where the Brief names no kinds', () => {
    expect(linesOwedBy(page('v', 'A video'), {}, LINES, undefined, {})).toEqual(LINES)
  })

  it('keeps only what is not as it would be, and takes it off again', () => {
    const none = project()
    const ads = setOwing(none, 'x', 'ads', true, KINDS)
    expect(ads.metadata).toEqual({ language: 'ar', owed: { x: ['pages', 'ads'] } })
    expect(setOwing(ads, 'x', 'ads', false, KINDS)).toEqual(none)
    expect(setOwing(none, 'x', 'pages', true, KINDS)).toBe(none)
    expect(kindsOwing('x', KINDS, owedOf(setOwing(none, 'x', 'pages', false, KINDS)))).toEqual([])
    expect(owedOf({ metadata: { owed: { a: 'pages', b: [1], c: ['ads'] } } })).toEqual({ c: ['ads'] })
    // A line that says what a plain object already has a name for.
    expect(kindsOwing('constructor', KINDS, {})).toEqual(['pages'])
  })

  it('follows a line that is reworded, and forgets one that is gone', () => {
    const held = project({ 'اطلب قبل الثلاثاء': ['pages', 'emails'] })
    expect(owedFollows(held, 'أ\nاطلب قبل الثلاثاء\nب', 'أ\nاطلب قبل ظهر الثلاثاء\nب').metadata.owed).toEqual({ 'اطلب قبل ظهر الثلاثاء': ['pages', 'emails'] })
    expect(owedFollows(held, 'اطلب قبل الثلاثاء', 'أ\nب').metadata.owed).toBeUndefined()
    expect(owedFollows(held, 'أ\nاطلب قبل الثلاثاء', 'اطلب قبل الثلاثاء\nأ')).toBe(held)
  })

  it('says a line however its diacritics, its case and its digits are written', () => {
    expect(saysLine(page('a', 'تُطَبَّقُ الشروطُ والأحكام'), 'تطبّق الشروط والأحكام')).toBe(true)
    const pages = [page('one', 'تطبق الشروط والأحكام'), page('two', 'قهوة'), page('ad', 'قهوة'), page('en', 'Coffee')]
    const format = (id: string) => (id === '' ? { piece: 'pages' } : null)
    expect(piecesOwing(pages, format, LINES[2]!, KINDS, {}).map(({ doc, says }) => [doc.id, says])).toEqual([['one', true], ['two', false], ['ad', false]])
  })

  it('no longer asks one 30-character ad for the price, the delivery day, the legal line, the phone and the hours', () => {
    const ad = page('ad', 'قهوة محمّصة هذا الأسبوع')
    const mustSay = ['89 ريالًا في الشهر', 'التوصيل يوم الخميس', 'تطبّق الشروط والأحكام', '966 11 000 0000', 'اطلب قبل ظهر الثلاثاء']
    const found = (lines: readonly string[]) => runChecks(ad, { format: GOOGLE_SEARCH_AD_FORMAT, mustSay: lines }).filter(({ check }) => check === 'must-say')
    expect(found(mustSay)).toHaveLength(5)
    expect(found(linesOwedBy(ad, GOOGLE_SEARCH_AD_FORMAT, mustSay, KINDS, {}))).toEqual([])
  })
})

describe('a fact with a condition', () => {
  const fact = { ...newFact('محمّصة هذا الأسبوع', 'ar', { id: 'f', now: '2026-02-01T00:00:00.000Z', wordingId: 'w' }), condition: 'إذا طُلبت قبل ظهر الثلاثاء\nif ordered before Tuesday noon' }
  it('is owed on any piece that says it, where it says it, in its language, once', () => {
    const doc = page('ad', 'قهوة', 'قهوة محمصة هذا الأسبوع. محمّصة هذا الأسبوع.')
    const found = conditionsMissing(doc, factsOnPage(doc, [fact]))
    expect(found).toHaveLength(1)
    expect(found[0]).toMatchObject({ check: 'must-say', sectionId: 'ad-1', snippet: 'إذا طُلبت قبل ظهر الثلاثاء', at: { start: 5, end: 22 } })
    expect(doc.sections[1]!.body.slice(5, 22)).toBe('محمصة هذا الأسبوع')
  })
  it('is not asked where it is said, where the fact is not, or of one that is overruled', () => {
    const said = page('p', 'محمّصة هذا الأسبوع', 'إذا طُلبت قبل ظهر الثلاثاء.')
    expect(conditionsMissing(said, factsOnPage(said, [fact]))).toEqual([])
    const other = page('p', 'قهوة')
    expect(conditionsMissing(other, factsOnPage(other, [fact]))).toEqual([])
    const doc = page('p', 'محمّصة هذا الأسبوع')
    const overruled = { ...fact, state: 'overruled' as const }
    expect(conditionsMissing(doc, findFacts({ id: 'p', doc, texts: [] }, [overruled]))).toEqual([])
  })
})
