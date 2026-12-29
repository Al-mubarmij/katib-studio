import { describe, expect, it } from 'vitest'
import { ARABIC_OPERATION_IDS } from './arabicOperationIds'
import { arabicOperationEdits, arabicOperationEditsInArabicProse } from './arabicOperations'
import { applyTextEdits } from './textEdits'
import { applyArabicOperation, arabicOperationCount } from './editsInPlace'
import { addRangeComment, createDocument, updateSection, type StudioDocument } from './document'
import { findArabicHygiene } from './checks'
import { type Format } from './types'

/**
 * The doing half of ADR 0163's detectors. Most of these tests are about what each
 * operation REFUSES to touch — the carrier tatweel, the thousands separator, the Latin
 * paragraph, `H2O` — because that is the whole difference between an operation a writer
 * can trust over a whole script and a machine normaliser.
 */

/** Minimal, valid Format built inline — packs sits above core (ADR 0002). */
const FORMAT: Format = {
  id: 'test-format',
  family: 'test',
  label: 'Test Format',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [{ role: 'body', label: 'Body' }],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}

const NOW = '2026-09-04T00:00:00.000Z'

function docWith(...bodies: string[]): StudioDocument {
  let doc = createDocument(FORMAT, { now: NOW })
  const first = doc.sections[0]
  if (!first) throw new Error('a fresh document has a section')
  doc = updateSection(doc, first.id, { body: bodies[0] ?? '' })
  for (const body of bodies.slice(1)) {
    const section = { ...first, id: `s-${doc.sections.length}`, body }
    doc = { ...doc, sections: [...doc.sections, section] }
  }
  return doc
}

const apply = (text: string, op: Parameters<typeof arabicOperationEdits>[0]) =>
  applyTextEdits(text, arabicOperationEdits(op, text))

describe('remove diacritics', () => {
  it('takes every tashkīl mark off, and leaves the letters', () => {
    expect(apply('الْكِتَابُ', 'remove-diacritics')).toBe('الكتاب')
  })

  it('groups a run of marks on one letter into one edit', () => {
    // shadda + fatha on the same letter is one deletion, not two.
    const edits = arabicOperationEdits('remove-diacritics', 'مُدَرِّس')
    expect(edits.some((edit) => edit.end - edit.start === 2)).toBe(true)
  })

  it('leaves text with no marks alone, so the row can grey itself', () => {
    expect(arabicOperationEdits('remove-diacritics', 'الكتاب')).toEqual([])
  })

  it('does not touch Latin text', () => {
    expect(apply('naïve café', 'remove-diacritics')).toBe('naïve café')
  })
})

describe('remove tatweel', () => {
  it('removes the elongation and leaves the word', () => {
    expect(apply('كتـــاب', 'remove-tatweel')).toBe('كتاب')
  })

  it('KEEPS a tatweel carrying a diacritic — the teaching form ـَ', () => {
    expect(apply('الفتحة ـَ هكذا', 'remove-tatweel')).toBe('الفتحة ـَ هكذا')
  })

  it('trims a decorated run down to the one carrier the mark sits on', () => {
    expect(apply('ـــَ', 'remove-tatweel')).toBe('ـَ')
  })
})

describe('unshape — presentation forms back to letters', () => {
  it('turns shaped letters into the letters they stand for', () => {
    expect(apply('ﺍﻟﻜﺘﺎﺏ', 'unshape-letters')).toBe('الكتاب')
  })

  it('expands the lam-alef ligature into two letters', () => {
    expect(apply('ﻻ', 'unshape-letters')).toBe('لا')
  })

  it('does not leave the decomposition space inside a word', () => {
    // U+FE76 decomposes to SPACE + fatha; after a letter, the space is not the writer's.
    expect(apply('كﹶ', 'unshape-letters')).toBe('كَ')
  })

  it('leaves ﷽ and the Presentation Forms-A symbols alone', () => {
    expect(apply('﷽', 'unshape-letters')).toBe('﷽')
  })
})

describe('Arabic punctuation', () => {
  it('swaps the three marks Arabic writes its own way', () => {
    expect(apply('نعم, لا; كيف?', 'arabic-punctuation')).toBe('نعم، لا؛ كيف؟')
  })

  it('leaves a thousands separator alone — 1,500 is a number, not a comma', () => {
    expect(apply('عدد 1,500 كتاب', 'arabic-punctuation')).toBe('عدد 1,500 كتاب')
  })

  it('leaves the full stop, the colon and the exclamation mark, which Arabic borrows', () => {
    expect(apply('نعم. لا: حقا!', 'arabic-punctuation')).toBe('نعم. لا: حقا!')
  })
})

describe('digit family', () => {
  it('converts Western digits to Arabic-Indic', () => {
    expect(apply('في 2026 سنة', 'digits-arabic-indic')).toBe('في ٢٠٢٦ سنة')
  })

  it('converts Arabic-Indic and Eastern digits back to Western', () => {
    expect(apply('في ٢٠٢٦ و ۲۰۲۶', 'digits-western')).toBe('في 2026 و 2026')
  })

  it('carries the separators with the digits', () => {
    expect(apply('1,500.25', 'digits-arabic-indic')).toBe('١٬٥٠٠٫٢٥')
    expect(apply('١٬٥٠٠٫٢٥', 'digits-western')).toBe('1,500.25')
  })

  it('leaves a digit inside a Latin token alone — H2O, MP4', () => {
    expect(apply('صيغة H2O وملف MP4', 'digits-arabic-indic')).toBe('صيغة H2O وملف MP4')
  })
})

describe('the paragraph gate — a document-wide run never touches Latin prose', () => {
  const mixed = 'Yes, of course?\n\nنعم, بالتأكيد?'

  it('converts only the Arabic paragraph', () => {
    const edits = arabicOperationEditsInArabicProse('arabic-punctuation', mixed)
    expect(applyTextEdits(mixed, edits)).toBe('Yes, of course?\n\nنعم، بالتأكيد؟')
  })

  it('does not gate the operations that are Arabic characters by definition', () => {
    const text = 'Hello\n\nالْكِتَاب'
    const edits = arabicOperationEditsInArabicProse('remove-diacritics', text)
    expect(applyTextEdits(text, edits)).toBe('Hello\n\nالكتاب')
  })

  it('a selection is the writer’s word, so it is not gated', () => {
    const doc = docWith('Yes, of course?')
    const section = doc.sections[0]
    if (!section) throw new Error('section')
    const { doc: next, count } = applyArabicOperation(doc, 'arabic-punctuation', {
      kind: 'selection',
      sectionId: section.id,
      start: 0,
      end: section.body.length,
    })
    expect(count).toBe(2)
    expect(next.sections[0]?.body).toBe('Yes، of course؟')
  })
})

describe('over a document', () => {
  it('changes every section and reports how many places moved', () => {
    const doc = docWith('كتـاب', 'مقـال')
    const { doc: next, count } = applyArabicOperation(doc, 'remove-tatweel')
    expect(count).toBe(2)
    expect(next.sections.map((s) => s.body)).toEqual(['كتاب', 'مقال'])
  })

  it('returns the same document when there is nothing to do', () => {
    const doc = docWith('الكتاب')
    const { doc: next, count } = applyArabicOperation(doc, 'remove-tatweel')
    expect(count).toBe(0)
    expect(next).toBe(doc)
  })

  it('counts without building the result', () => {
    const doc = docWith('كتـاب ومقـال')
    expect(arabicOperationCount(doc, 'remove-tatweel')).toBe(2)
  })

  it('KEEPS a comment attached across the rewrite', () => {
    // The whole reason every edit goes through `updateSection` one at a time.
    const body = 'الْجُمْلَةُ الأولى هنا، والكلمة المعلَّقة هي هذه الكلمة.'
    const doc = docWith(body)
    const section = doc.sections[0]
    if (!section) throw new Error('section')
    const target = 'هذه الكلمة'
    const start = body.indexOf(target)
    const withComment = addRangeComment(doc, section.id, start, start + target.length, 'note', {
      commentId: 'c1',
      anchorId: 'a1',
      now: NOW,
    })
    const { doc: next } = applyArabicOperation(withComment, 'remove-diacritics')
    const comment = next.comments?.[0]
    expect(comment?.anchor.state).toBe('attached')
    expect(comment?.anchor.quote).toBe(target)
    const nextBody = next.sections[0]?.body ?? ''
    expect(nextBody.slice(comment?.anchor.start ?? 0, comment?.anchor.end ?? 0)).toBe(target)
  })
})

describe('the operations answer the findings', () => {
  it('running all six clears every Arabic hygiene finding it is responsible for', () => {
    const body = 'نعم, هذا كتـاب ﺟﻤﻴﻞ فيه 12 صفحة و ٣ فصول?'
    let doc = docWith(body)
    for (const op of ARABIC_OPERATION_IDS) {
      doc = applyArabicOperation(doc, op).doc
    }
    const findings = findArabicHygiene('s', 'Section', doc.sections[0]?.body ?? '')
    const kinds = findings.map((finding) => finding.message)
    expect(kinds.filter((m) => m.includes('tatweel'))).toEqual([])
    expect(kinds.filter((m) => m.includes('presentation-form'))).toEqual([])
    expect(kinds.filter((m) => m.includes('Latin "'))).toEqual([])
    expect(kinds.filter((m) => m.includes('digit'))).toEqual([])
  })
})

describe('a whole vocalised script', () => {
  it('strips a large fully-marked body without falling over', () => {
    const sentence = 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ. '
    const doc = docWith(sentence.repeat(400))
    const started = Date.now()
    const { count } = applyArabicOperation(doc, 'remove-diacritics')
    expect(count).toBeGreaterThan(4000)
    // Not a benchmark, a floor: a one-off command over a long script stays interactive.
    expect(Date.now() - started).toBeLessThan(20000)
  })
})
