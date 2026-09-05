import { describe, expect, it } from 'vitest'
import { adAssets, addAdAsset, adCopyJson, adCopyMarkdown, adIssues, adPreviewAssignment, setAdPin } from './adMatrix'
import { duplicateDocument, createDocument, updateSection, type StudioDocument } from './document'
import { parseKtb, serializeKtb, validateKtbAggregate } from './ktb'
import { createProject } from './project'
import { makeVersion } from './version'
import type { AdProfile, Format } from './types'

const profile: AdProfile = {
  platform: 'Test search', preview: 'search', sourceUrl: 'https://example.test/rules', verifiedOn: '2026-09-05',
  countingNote: 'Local graphemes; confirm platform counts.', uniqueHeadlines: true, pathTwoNeedsOne: true,
  fields: [
    { role: 'ad-url', label: 'Final URL', min: 1, max: 1, kind: 'url' },
    { role: 'ad-path-1', label: 'Path 1', max: 1, kind: 'path' },
    { role: 'ad-path-2', label: 'Path 2', max: 1, kind: 'path' },
    { role: 'ad-headline', label: 'Headline', min: 3, max: 15, textLimit: 30, singleLine: true, pinPositions: [1, 2, 3] },
    { role: 'ad-description', label: 'Description', min: 2, max: 4, textLimit: 90, pinPositions: [1, 2] },
  ],
}
const format: Format = { id: 'test-ad', family: 'test', label: 'Test ad', editorSurface: 'grid', lengthUnit: 'chars',
  adProfile: profile, structureTemplate: profile.fields, timelineLanes: [], previewLenses: [], shipPresets: [], repurposeTargets: [], methodTags: [] }

describe('ad assets and preview assignment', () => {
  it('seeds minimum asset counts with independent stable identities without changing prose seeding', () => {
    const doc = createDocument(format)
    expect(adAssets(doc, 'ad-headline')).toHaveLength(3)
    expect(adAssets(doc, 'ad-description')).toHaveLength(2)
    expect(new Set(doc.sections.map((row) => row.id)).size).toBe(doc.sections.length)
    expect(createDocument({ ...format, adProfile: undefined, editorSurface: 'prose' }).sections).toHaveLength(5)
  })
  it('adds up to a declared maximum without rewriting existing copy', () => {
    let doc = createDocument(format)
    const field = profile.fields[3]!
    const first = doc.sections[0]!
    doc = updateSection(doc, first.id, { body: 'https://example.test' })
    for (let i = 0; i < 30; i++) doc = addAdAsset(doc, field)
    expect(adAssets(doc, field.role)).toHaveLength(15)
    expect(doc.sections[0]?.body).toBe('https://example.test')
    expect(addAdAsset(doc, field)).toBe(doc)
  })
  it('finds distinct assignments and gives explicit pins precedence', () => {
    const rows = [
      { id: 'a', title: '', body: 'Unpinned' },
      { id: 'b', title: '', body: 'Pinned first', adPin: 1 },
      { id: 'c', title: '', body: 'Pinned second', adPin: 2 },
    ]
    expect(adPreviewAssignment(rows, 3)?.map((row) => row.id)).toEqual(['b', 'c', 'a'])
    expect(adPreviewAssignment(rows.slice(0, 2), 3)).toBeNull()
    expect(adPreviewAssignment(rows.map((row) => ({ ...row, adPin: 1 })), 3)).toBeNull()
  })
  it('does not reuse an unpinned asset in two positions or treat empty assets as eligible', () => {
    const rows = [{ id: 'a', title: '', body: 'One' }, { id: 'b', title: '', body: 'Two', adPin: 3 }, { id: 'c', title: '', body: '' }]
    expect(adPreviewAssignment(rows, 3)).toBeNull()
  })
  it('keeps the asset when clearing pins and rejects unsupported positions', () => {
    const doc = createDocument(format)
    const row = adAssets(doc, 'ad-headline')[0]!
    const pinned = setAdPin(doc, profile, row.id, 2)
    expect(setAdPin(pinned, profile, row.id, 9)).toBe(pinned)
    expect(setAdPin(pinned, profile, row.id, null)).toEqual(doc)
    expect(setAdPin(doc, profile, doc.sections[0]!.id, 1)).toBe(doc)
  })
  it('reports local bounds without truncating Arabic or dynamic copy', () => {
    let doc = createDocument(format)
    const row = adAssets(doc, 'ad-headline')[0]!
    const arabic = 'بَ'.repeat(30)
    doc = updateSection(doc, row.id, { body: arabic })
    expect(adIssues(doc, profile).some((issue) => issue.message.includes('exceeds'))).toBe(false)
    doc = updateSection(doc, row.id, { body: arabic + 'ب' })
    expect(adIssues(doc, profile).some((issue) => issue.message.includes('exceeds 30'))).toBe(true)
    expect(adAssets(doc, row.role!)[0]?.body).toBe(arabic + 'ب')
    doc = updateSection(doc, row.id, { body: '{Keyword:' + 'a'.repeat(50) + '}' })
    expect(adIssues(doc, profile).some((issue) => issue.message.includes('after dynamic substitution'))).toBe(true)
    expect(adIssues(doc, profile).some((issue) => issue.message.includes('exceeds'))).toBe(false)
  })
  it('checks URL, line breaks, duplicate headlines and dependent paths', () => {
    const doc = createDocument(format)
    doc.sections[0]!.body = 'javascript:alert(1)'
    adAssets(doc, 'ad-path-2')[0]!.body = 'offer/more'
    for (const row of adAssets(doc, 'ad-headline')) row.body = 'Repeated\nheadline'
    const issues = adIssues(doc, profile).map((issue) => issue.message).join('\n')
    expect(issues).toContain('HTTP or HTTPS')
    expect(issues).toContain('remove line breaks')
    expect(issues).toContain('without slashes')
    expect(issues).toContain('Headlines must be unique')
    expect(issues).toContain('needs display path 1')
  })
})

describe('ad recovery and handoff', () => {
  function bundle() {
    let doc: StudioDocument = { ...createDocument(format, { id: 'doc', title: 'Arabic and English' }), projectId: 'project' }
    const row = adAssets(doc, 'ad-headline')[0]!
    doc = setAdPin(updateSection(doc, row.id, { body: 'خصم "اليوم"\n```\n<script>alert(1)</script>' }), profile, row.id, 1)
    return { ktbFormatVersion: 1 as const, app: 'katib-studio' as const, appVersion: 'test',
      project: { ...createProject({ id: 'project', now: '2026-09-05T00:00:00Z' }), documentIds: [doc.id], sharedMaterials: [] }, documents: [doc], materials: [], versions: { [doc.id]: [makeVersion(doc, '2026-09-05T00:00:00Z', 'Ad draft')] } }
  }
  it('round-trips copy and pin identities through the archive and saved versions', () => {
    const original = bundle()
    const restored = validateKtbAggregate(parseKtb(serializeKtb(original)))
    expect(restored.documents[0]?.sections).toEqual(original.documents[0]?.sections)
    expect(restored.versions).toEqual(original.versions)
  })
  it('rejects malformed pin data at the archive boundary', () => {
    const original = bundle()
    original.documents[0]!.sections[0]!.adPin = 999
    expect(() => validateKtbAggregate(parseKtb(JSON.stringify(original)))).toThrow(/adPin/)
  })
  it('copies pins to fresh asset identities', () => {
    const doc = bundle().documents[0]!
    const copy = duplicateDocument(doc, { id: 'copy', now: doc.updatedAt, sectionId: () => crypto.randomUUID() })
    expect(copy.sections.map((row) => row.adPin)).toEqual(doc.sections.map((row) => row.adPin))
    expect(copy.sections[0]?.id).not.toBe(doc.sections[0]?.id)
  })
  it('exports every authored field and pin, with escaping and no working-note leakage', () => {
    const doc = { ...bundle().documents[0]!, notes: 'PRIVATE RESEARCH', materials: [{ id: 'secret', title: 'SECRET', body: 'PRIVATE', sources: [] }] }
    const json = adCopyJson(doc, format)
    expect(JSON.parse(json).assets).toHaveLength(doc.sections.length)
    expect(JSON.parse(json).assets.find((row: { pin?: number }) => row.pin)?.text).toContain('خصم')
    expect(json).not.toContain('PRIVATE')
    const markdown = adCopyMarkdown(doc, format)
    expect(markdown).toContain('(pinned to 1)')
    expect(markdown).toContain('````text')
    expect(markdown).not.toContain('PRIVATE')
    expect(adCopyJson(doc, null)).toBe('')
  })
})
