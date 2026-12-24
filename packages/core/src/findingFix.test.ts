/**
 * WHAT A FINDING KNOWS, AND WHAT PRESSING ITS FIX DOES (ADR 0176).
 *
 * Two halves. The first is which findings carry a correction at all — the interesting
 * cases are the REFUSALS, because a Fix button on a judgement is worse than no button.
 * The second is the applier, whose whole job is to write the right characters into the
 * right place and to decline every time it cannot be sure of either.
 */
import { describe, expect, it } from 'vitest'
import {
  findArabicHygiene,
  findArabicSpelling,
  findFiller,
  findPackagingArabicHygiene,
  type CheckFinding,
} from './checks'
import { applyFindingFix } from './findingPlace'
import { stemLexicon } from './arabicSpelling'
import { createDocument, updateSection } from './document'
import { emptyPackaging, packagingOf, updatePackagingOption } from './packaging'
import { type Format } from './types'

const FORMAT: Format = {
  id: 'test-format',
  family: 'test',
  label: 'Test Format',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [{ role: 'hook', label: 'Hook' }],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}
const NOW = '2026-09-04T00:00:00.000Z'

const hygiene = (text: string) => findArabicHygiene('s1', 'Hook', text)
const only = (findings: CheckFinding[], part: string) => {
  const found = findings.find((finding) => finding.message.includes(part))
  expect(found, `no finding mentioning ${part}`).toBeDefined()
  return found!
}

/** A section body, so a fix has a real document to be written into. */
function docWith(body: string) {
  const doc = createDocument(FORMAT, { now: NOW })
  return updateSection(doc, doc.sections[0]!.id, { body })
}

describe('which findings carry a correction', () => {
  it('a space before a closing mark: the mark alone', () => {
    const text = 'هذا نص عربي طويل ، وبعده كلام'
    const finding = only(hygiene(text), 'space sits before')
    expect(text.slice(finding.at!.start, finding.at!.end)).toBe(' ،')
    expect(finding.fix?.replacement).toBe('،')
  })

  it('a detached conjunction و: the waw alone, joined to its word', () => {
    const text = 'الكتاب و المقالة معا في هذا النص العربي'
    const finding = only(hygiene(text), 'stands apart')
    expect(text.slice(finding.at!.start, finding.at!.end)).toBe('و ')
    expect(finding.fix?.replacement).toBe('و')
  })

  it('a tatweel, a shaped letter and a Latin comma take their correction FROM the operation', () => {
    const tatweel = only(hygiene('هذا كتـــاب عربي جميل جدا'), 'tatweel')
    expect(tatweel.fix?.replacement).toBe('')

    const shaped = only(hygiene('هذا ﻛﺘﺎﺏ عربي جميل جدا للقراءة'), 'Fixed-shape')
    expect(shaped.fix?.replacement).toBe('كتاب')

    const comma = only(hygiene('هذا نص عربي, وبعده كلام آخر'), 'Latin ","')
    expect(comma.fix?.replacement).toBe('،')
  })

  it('two digit families: NO correction, because which family wins is the writer’s call', () => {
    const finding = only(hygiene('عندنا ٣ كتب و 4 مقالات في هذه المكتبة'), 'Two digit families')
    expect(finding.at).toBeDefined()
    expect(finding.fix).toBeUndefined()
  })

  it('a spelling observation: the dictionary form the check already named', () => {
    const lexicon = stemLexicon(['مدرسة'])
    const finding = findArabicSpelling('s1', 'Hook', 'ذهبت إلى مدرسه اليوم', lexicon)[0]
    expect(finding?.fix?.replacement).toBe('مدرسة')
    expect(finding?.fix?.preview).toBe('مدرسة')
  })

  it('a filler word: a place, but never a correction — removing it is a judgement', () => {
    const findings = findFiller('s1', 'Hook', 'It is just really very good.')
    expect(findings.length).toBeGreaterThan(0)
    for (const finding of findings) expect(finding.fix).toBeUndefined()
  })
})

describe('the span points at the words the message is about', () => {
  it('is an offset into the section body, so the same words twice are still distinguishable', () => {
    const text = 'كتـاب عربي جميل\n\nومقال كتـاب عربي آخر'
    const findings = hygiene(text).filter((finding) => finding.message.includes('tatweel'))
    expect(findings).toHaveLength(2)
    expect(findings.map((finding) => finding.at!.start)).not.toEqual([
      findings[0]!.at!.start,
      findings[0]!.at!.start,
    ])
    for (const finding of findings) expect(text.slice(finding.at!.start, finding.at!.end)).toBe('ـ')
  })
})

describe('applying the fix', () => {
  it('writes the correction into the section body and leaves everything else alone', () => {
    const body = 'هذا نص عربي طويل ، وبعده كلام'
    const doc = docWith(body)
    const finding = only(findArabicHygiene(doc.sections[0]!.id, 'Hook', body), 'space sits before')
    const next = applyFindingFix(doc, finding)
    expect(next.sections[0]!.body).toBe('هذا نص عربي طويل، وبعده كلام')
    expect(next.sections).toHaveLength(doc.sections.length)
  })

  it('keeps an anchored record attached across the fix, because it goes through updateSection', () => {
    const body = 'هذا نص عربي طويل ، وبعده كلام إضافي هنا'
    const doc = docWith(body)
    const id = doc.sections[0]!.id
    const quote = 'كلام إضافي'
    const withComment = {
      ...doc,
      comments: [
        {
          id: 'c1',
          body: 'note',
          state: 'open' as const,
          createdAt: NOW,
          updatedAt: NOW,
          anchor: {
            id: 'a1',
            sectionId: id,
            quote,
            prefix: '، وبعده ',
            suffix: ' هنا',
            start: body.indexOf(quote),
            end: body.indexOf(quote) + quote.length,
            state: 'attached' as const,
          },
        },
      ],
    }
    const finding = only(findArabicHygiene(id, 'Hook', body), 'space sits before')
    const next = applyFindingFix(withComment, finding)
    const anchor = next.comments?.[0]?.anchor
    expect(anchor?.state).toBe('attached')
    expect(next.sections[0]!.body.slice(anchor!.start, anchor!.end)).toBe(quote)
  })

  it('REFUSES when the writing moved under it — the offsets are a snapshot', () => {
    const body = 'هذا نص عربي طويل ، وبعده كلام'
    const doc = docWith(body)
    const finding = only(findArabicHygiene(doc.sections[0]!.id, 'Hook', body), 'space sits before')
    // The writer kept typing after the checks ran, so the span now covers other words.
    const moved = updateSection(doc, doc.sections[0]!.id, { body: `مقدمة جديدة ${body}` })
    expect(applyFindingFix(moved, finding)).toBe(moved)
  })

  it('refuses a finding with no correction, no place, or a place past the end', () => {
    const body = 'هذا نص عربي طويل ، وبعده كلام'
    const doc = docWith(body)
    const finding = only(findArabicHygiene(doc.sections[0]!.id, 'Hook', body), 'space sits before')
    expect(applyFindingFix(doc, { ...finding, fix: undefined })).toBe(doc)
    expect(applyFindingFix(doc, { ...finding, at: undefined })).toBe(doc)
    expect(applyFindingFix(doc, { ...finding, at: { start: 9000, end: 9002 } })).toBe(doc)
    expect(applyFindingFix(doc, { ...finding, sectionId: 'nobody' })).toBe(doc)
  })

  it('writes a Packaging field too, by the pseudo-section id the check minted', () => {
    const doc = docWith('')
    const titleId = 'opt-1'
    const packaging = updatePackagingOption(
      { ...emptyPackaging(() => titleId), titles: [{ id: titleId, text: '' }] },
      'title',
      titleId,
      'هذا عنوان عربي طويل ، للفيديو',
    )
    const withPackaging = { ...doc, packaging }
    const finding = only(findPackagingArabicHygiene(packaging), 'space sits before')
    expect(finding.sectionId).toBe(`packaging:title:${titleId}`)

    const next = applyFindingFix(withPackaging, finding)
    expect(packagingOf(next).titles[0]?.text).toBe('هذا عنوان عربي طويل، للفيديو')
    // And the sections are untouched — a Packaging fix never reaches the manuscript.
    expect(next.sections).toBe(withPackaging.sections)
  })

  it('refuses a Packaging id naming no field this check ever minted', () => {
    const doc = docWith('')
    const packaging = emptyPackaging()
    const withPackaging = { ...doc, packaging }
    const finding: CheckFinding = {
      check: 'arabic',
      label: 'Arabic',
      message: 'invented',
      sectionId: 'packaging:sponsor:whatever',
      sectionTitle: 'Sponsor',
      snippet: '',
      at: { start: 0, end: 1 },
      fix: { was: 'y', replacement: 'x', preview: 'x' },
    }
    expect(applyFindingFix(withPackaging, finding)).toBe(withPackaging)
  })
})
