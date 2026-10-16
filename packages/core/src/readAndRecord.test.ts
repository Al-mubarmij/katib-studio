import { describe, expect, it } from 'vitest'
import {
  countWords,
  createDocument,
  addTranslation,
  captionsFromSections,
  deliverablesOf,
  documentRuntimeMinutes,
  editorHandoffHtml,
  MARK_HIGHLIGHT_HEX,
  MARK_HIGHLIGHT_INK_HEX,
  derivedCaptions,
  findMatches,
  isArabicCode,
  isTranslationsEmpty,
  marksOf,
  createDoNotTranslate,
  createShotRow,
  editShotRow,
  translationCaptionsText,
  markTranslationSectionReviewed,
  removeSection,
  replaceAll,
  setHandoffNote,
  setTranslationNumerals,
  setTranslationRegister,
  setTranslationNote,
  setTranslationSection,
  setTranslatorNote,
  translationStaleness,
  translatorNoteFor,
  translatorNotesOf,
  toNumerals,
  type NumeralSystem,
  type TranslatorNotes,
  shotListCsv,
  splitSentences,
  translationCoverage,
  translationSectionBodies,
  translationsOf,
  updateSection,
  withTranslations,
  type DeliverableExportLabels,
  publishPreflight,
  type Format,
  type PublishContext,
  type PublishRecipe,
  type StudioDocument,
  autocueBlocks,
  collapseWhitespace,
} from './index'
import { toAutocue, toEmailHtml, toMarkdown, toPlainText } from './textExports'

/**
 * N7 — THE READ AND THE RECORD, proved end to end (ADR 0035, ADR 0036).
 *
 * The two round trips this phase promised in as many words, plus the five structural
 * exclusions a delivery mark and a transcript depend on. Each block below is one of the
 * things the phase said it would prove rather than assume.
 */

const NOW = '2026-08-18T00:00:00.000Z'

const FORMAT: Format = {
  id: 'format.long-video',
  family: 'format.long-video',
  label: 'Video script',
  lengthUnit: 'run-min',
  editorSurface: 'teleprompter',
  structureTemplate: [{ role: 'hook', label: 'Hook' }],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: ['export.autocue'],
  repurposeTargets: [],
  // The Format has to VOUCH for the set being assembled (ADR 0021), and the report now
  // says so before the button as well as after it (ADR 0037 §3).
  deliverableSetIds: ['publish.test'],
  methodTags: [],
}

function doc(body: string, title = 'Hook'): StudioDocument {
  const base = createDocument(FORMAT, { now: NOW, id: 'doc-1', title: 'A script' })
  const first = base.sections[0]
  if (!first) throw new Error('the format template gave no section')
  return { ...base, sections: [{ ...first, id: 's1', title, body }] }
}

const LABELS: DeliverableExportLabels = {
  shotColumns: {
    ordinal: '#',
    section: 'Section',
    passage: 'Passage',
    start: 'Start',
    end: 'End',
    visual: 'Visual',
    footageType: 'Footage type',
    source: 'Source',
    notes: 'Notes',
    delivery: 'Delivery',
  },
  footageTypeLabel: (id) => id,
  deliveryMarkLabel: (id) => (id === 'delivery.to-camera-2' ? 'To camera 2' : id),
  hasDeliveryMarks: true,
  screenNoteLabels: () => ({ label: '', primaryLabel: '', secondaryLabel: '', scriptCue: '' }),
  captions: { charactersPerLine: 42, linesPerCaption: 2, untimedNote: '', handoffNote: '' },
  shortColumns: {
    ordinal: '#',
    section: 'Section',
    title: 'Title',
    hook: 'Hook',
    coverLine: 'Cover line',
    caption: 'Caption',
    duration: 'Estimated duration',
    position: 'Appears at',
    end: 'Ends at',
    script: 'Script',
  },
}

/* ---- item 5: the soft line break (ADR 0036 §4) ---------------------------- */

describe('a soft line break is one \\n inside the paragraph', () => {
  const SOFT = 'Two lines that\nbelong together.\n\nA second paragraph.'

  it('survives the stored string untouched — a blank line still means paragraph', () => {
    const d = updateSection(doc(''), 's1', { body: SOFT })
    expect(d.sections[0]?.body).toBe(SOFT)
  })

  it('is whitespace to the word count and the clocks, so no number moves', () => {
    expect(countWords('two lines\nhere')).toBe(countWords('two lines here'))
    const soft = documentRuntimeMinutes(doc('two lines\nhere'), 150)
    const hard = documentRuntimeMinutes(doc('two lines here'), 150)
    expect(soft).toBe(hard)
  })

  it('does NOT fabricate a sentence boundary in the prompter feed', () => {
    // `toAutocue` collapses internal whitespace BEFORE splitting, with the reason
    // written beside it: on a prompter the LINE is the unit of reading.
    const lines = toAutocue(doc('The reactor was\nrunning an experiment. Then it stopped.'))
      .split('\n')
      .filter((line) => line && !line.startsWith('['))
    expect(lines).toEqual(['The reactor was running an experiment.', 'Then it stopped.'])
  })

  it('DOES break a caption there, and that is the documented rule in the other direction', () => {
    // `splitSentences` honours a break the writer typed; the caption chunker does not
    // collapse first. Both behaviours predate this phase and both are now pinned.
    expect(splitSentences('one\ntwo')).toEqual(['one', 'two'])
    const cues = derivedCaptions(doc('The first line\nthe second line.'), LABELS.captions)
    expect(cues.length).toBe(2)
  })

  it('passes through the plain-text and Markdown exports byte for byte', () => {
    const d = doc(SOFT)
    expect(toPlainText(d)).toContain(SOFT)
    expect(toMarkdown(d)).toContain(SOFT)
  })

  it('becomes a <br> in the email HTML, and a blank line still becomes a new <p>', () => {
    const html = toEmailHtml(doc(SOFT))
    expect(html).toContain('Two lines that<br>')
    expect(html.match(/<p /g)?.length).toBe(2)
  })

  it('leaves Find’s offsets alone — a \\n is one ordinary character', () => {
    const d = doc('alpha\nbeta')
    const hits = findMatches(d, 'beta')
    expect(hits[0]?.start).toBe(6)
    expect(d.sections[0]?.body.slice(6, 10)).toBe('beta')
  })

  it('does the same in Arabic', () => {
    const arabic = 'سطران معًا\nفي فقرة واحدة.\n\nفقرة ثانية.'
    const d = updateSection(doc(''), 's1', { body: arabic })
    expect(d.sections[0]?.body).toBe(arabic)
    const lines = toAutocue(d).split('\n').filter((line) => line && !line.startsWith('['))
    expect(lines).toEqual(['سطران معًا في فقرة واحدة.', 'فقرة ثانية.'])
  })
})

/* ---- item 4: formatting marks round-trip (ADR 0035) ------------------------ */

describe('formatting marks ride over the plain string', () => {
  it('the canvas’s own marks are stored as given, and are residue-free when cleared', () => {
    const withMark = updateSection(doc('alpha beta'), 's1', {
      body: 'alpha beta',
      marks: [{ kind: 'bold', start: 0, end: 5 }],
    })
    expect(marksOf(withMark.sections[0]!)).toEqual([{ kind: 'bold', start: 0, end: 5 }])
    const cleared = updateSection(withMark, 's1', { body: 'alpha beta', marks: [] })
    expect('marks' in cleared.sections[0]!).toBe(false)
  })

  it('a body write WITHOUT marks remaps them conservatively — Find and Replace', () => {
    const d = updateSection(doc('alpha beta gamma'), 's1', {
      body: 'alpha beta gamma',
      marks: [{ kind: 'bold', start: 11, end: 16 }],
    })
    const replaced = replaceAll(d, 'beta', 'B')
    expect(replaced.doc.sections[0]?.body).toBe('alpha B gamma')
    const marks = marksOf(replaced.doc.sections[0]!)
    expect(marks).toEqual([{ kind: 'bold', start: 8, end: 13 }])
    expect(replaced.doc.sections[0]?.body.slice(8, 13)).toBe('gamma')
  })

  it('leaves the word count, the clock and Find exactly as they were', () => {
    const plain = doc('alpha beta gamma')
    const marked = updateSection(plain, 's1', {
      body: 'alpha beta gamma',
      marks: [{ kind: 'highlight', start: 0, end: 5, value: 'green' }],
    })
    expect(countWords(marked.sections[0]!.body)).toBe(countWords(plain.sections[0]!.body))
    expect(documentRuntimeMinutes(marked, 150)).toBe(
      documentRuntimeMinutes(plain, 150),
    )
    expect(findMatches(marked, 'gamma')).toEqual(findMatches(plain, 'gamma'))
  })

  it('travels with the section a Cut removes, because a Cut keeps the whole Section', () => {
    const d = updateSection(doc('alpha'), 's1', {
      body: 'alpha',
      marks: [{ kind: 'underline', start: 0, end: 5 }],
    })
    const cut = d.sections[0]!
    const after = removeSection(d, 's1')
    expect(after.sections).toHaveLength(0)
    // The Cut tray holds the Section object itself, so the marks are already in it.
    expect(marksOf(cut)).toEqual([{ kind: 'underline', start: 0, end: 5 }])
  })

  it('is DROPPED, silently, by every plain-text output', () => {
    const d = updateSection(doc('alpha beta'), 's1', {
      body: 'alpha beta',
      marks: [{ kind: 'bold', start: 0, end: 5 }],
    })
    for (const out of [toPlainText(d), toMarkdown(d), toAutocue(d)]) {
      expect(out).not.toContain('**')
      expect(out).not.toContain('<strong')
      expect(out).toContain('alpha beta')
    }
    expect(derivedCaptions(d, LABELS.captions).map((cue) => cue.lines.join(' '))).toEqual([
      'alpha beta',
    ])
  })

  it('IS rendered by the email HTML, as the semantic element', () => {
    const d = updateSection(doc('alpha beta gamma'), 's1', {
      body: 'alpha beta gamma',
      marks: [
        { kind: 'bold', start: 0, end: 5 },
        // Strikethrough rides on the semantic <s> in email too — no inline style needed,
        // the same way underline rides on <u> (ADR 0035 addendum).
        { kind: 'strikethrough', start: 6, end: 10 },
        { kind: 'highlight', start: 11, end: 16, value: 'green' },
      ],
    })
    const html = toEmailHtml(d)
    expect(html).toContain('<strong>alpha</strong>')
    expect(html).toContain('<s>beta</s>')
    expect(html).toContain('w-mark-highlight-green')
  })

  it('IS rendered in the handed-off page, with its own stylesheet and the shared class names', () => {
    const d = updateSection(doc('The reactor was running an experiment.'), 's1', {
      body: 'The reactor was running an experiment.',
      marks: [
        { kind: 'bold', start: 4, end: 11 },
        { kind: 'underline', start: 12, end: 15 },
        // Strikethrough renders as the semantic <s> (ADR 0035 addendum), never <del>.
        { kind: 'strikethrough', start: 16, end: 23 },
        { kind: 'highlight', start: 24, end: 37, value: 'blue' },
      ],
    })
    const page = editorHandoffHtml(d, LABELS).content
    expect(page).toContain('<strong>reactor</strong>')
    expect(page).toContain('<u>was</u>')
    expect(page).toContain('<s>running</s>')
    expect(page).toContain('<span class="w-mark-highlight-blue">an experiment</span>')
    // The page carries its own rule for the class, because a handed-off file has no
    // design tokens: `var(--w-chart-2)` reaches a recipient's browser as nothing.
    expect(page).toContain('.w-mark-highlight-blue{background:')
    // A solid fill with its own text ink, from the same map the other exports read
    // (ADR 0087, 2026-09-25 addendum).
    expect(page).toContain(`.w-mark-highlight-blue{background:${MARK_HIGHLIGHT_HEX.blue};color:${MARK_HIGHLIGHT_INK_HEX}}`)
    expect(page).toContain(`[class*="w-mark-highlight-"] [class*="w-mark-color-"]{color:${MARK_HIGHLIGHT_INK_HEX}}`)
    expect(page).not.toContain('var(--w-chart')
  })

  it('carries a soft line break into the handed-off page as a real line break', () => {
    const page = editorHandoffHtml(doc('One line\nand the next.'), LABELS).content
    // The <pre> keeps it verbatim; `white-space: pre-wrap` is what draws it.
    expect(page).toContain('One line\nand the next.')
    expect(page).toContain('pre.script{white-space:pre-wrap')
  })

  it('reaches the prompter’s own structure as runs, and the .txt as plain text', () => {
    const d = updateSection(doc('alpha beta.'), 's1', {
      body: 'alpha beta.',
      marks: [{ kind: 'bold', start: 0, end: 5 }],
    })
    const line = autocueBlocks(d)[0]?.lines[0]
    expect(line?.text).toBe('alpha beta.')
    expect(line?.runs.map((run) => [run.text, run.marks.map((m) => m.kind)])).toEqual([
      ['alpha', ['bold']],
      [' beta.', []],
    ])
    expect(toAutocue(d)).toContain('alpha beta.')
  })

  it('carries a mark through the prompter’s whitespace collapse, offset by offset', () => {
    const { text, map } = collapseWhitespace('  alpha   beta  ')
    expect(text).toBe('alpha beta')
    expect(map).toHaveLength(text.length)
    expect(map[0]).toBe(2)
    expect(map[6]).toBe(10)
  })
})

/* ---- item 2: delivery marks are excluded by construction (ADR 0036 §2) ----- */

describe('a delivery mark never reaches anything spoken', () => {
  // Delivery rides the ROW (`FR-U264`, ADR 0058 — restoring ADR 0036 §2's own grain):
  // mark a passage, then set how that passage is performed through the one shot-row
  // edit seam every other row field uses.
  const marked = () => {
    const withRow = createShotRow(doc('The reactor was running an experiment.'), 's1', 0, 11, {
      rowId: 'shot-1', anchorId: 'shot-a1', now: NOW,
    })
    return editShotRow(withRow, 'shot-1', 'delivery', 'delivery.to-camera-2')
  }

  it('is stored beside the prose, never inside it', () => {
    const d = marked()
    expect(d.sections[0]?.body).toBe('The reactor was running an experiment.')
    expect(deliverablesOf(d).shots?.[0]?.delivery).toBe('delivery.to-camera-2')
  })

  it('is in none of the word count, the clock, the captions, the autocue or the prompter', () => {
    const d = marked()
    const plain = doc('The reactor was running an experiment.')
    expect(countWords(d.sections[0]!.body)).toBe(countWords(plain.sections[0]!.body))
    expect(documentRuntimeMinutes(d, 150)).toBe(
      documentRuntimeMinutes(plain, 150),
    )
    expect(toAutocue(d)).not.toContain('camera')
    expect(JSON.stringify(autocueBlocks(d))).not.toContain('camera')
    expect(JSON.stringify(derivedCaptions(d, LABELS.captions))).not.toContain('camera')
  })

  it('IS a column in the shot list, before Visual', () => {
    const csv = shotListCsv(marked(), LABELS).content
    const [header, first] = csv.split('\r\n')
    expect(header).toContain('"Delivery","Visual"')
    expect(first).toContain('"To camera 2"')
  })

  it('disappears entirely when the production declares no delivery vocabulary', () => {
    const csv = shotListCsv(marked(), { ...LABELS, hasDeliveryMarks: false }).content
    expect(csv.split('\r\n')[0]).not.toContain('Delivery')
  })
})

/* ---- item 3: translations of the script, by section (de-personalization #6) --- */

describe('translations are not the script', () => {
  // Give a document one language holding text for its one section.
  const withOneLanguage = (script: string, sectionText: string) => {
    const base = doc(script)
    const sectionId = base.sections[0]!.id
    let list = addTranslation([], { id: 't1', language: 'Arabic', sections: {} })
    list = setTranslationSection(list, 't1', sectionId, sectionText)
    return { document: withTranslations(base, list), sectionId }
  }

  it('is residue-free: blanking a section deletes its key, and an empty list keeps no key', () => {
    const { document, sectionId } = withOneLanguage('The script.', 'النص.')
    expect(translationsOf(document)[0]?.sections[sectionId]).toBe('النص.')
    const blanked = withTranslations(document, setTranslationSection(translationsOf(document), 't1', sectionId, ''))
    expect(translationsOf(blanked)[0]?.sections).toEqual({})
    const removed = withTranslations(document, [])
    expect(removed.translations).toBeUndefined()
    expect(isTranslationsEmpty(translationsOf(removed))).toBe(true)
  })

  it('is counted in nothing: not the words, not the clock, not the SCRIPT captions, not the prompter', () => {
    const plain = doc('Only this is the script.')
    const { document: d } = withOneLanguage(
      'Only this is the script.',
      'وهذا نص آخر تمامًا مختلف وأطول بكثير.',
    )
    expect(documentRuntimeMinutes(d, 150)).toBe(documentRuntimeMinutes(plain, 150))
    expect(toAutocue(d)).toBe(toAutocue(plain))
    expect(toPlainText(d)).toBe(toPlainText(plain))
    // The SCRIPT's captions are the script's — a translation does not touch them.
    expect(derivedCaptions(d, LABELS.captions)).toEqual(derivedCaptions(plain, LABELS.captions))
  })

  it('goes OUT in the markdown, under its own language heading (ADR 0203)', () => {
    // This assertion used to read `toMarkdown(d) === toMarkdown(plain)`, beside the four
    // above. "Not counted" and "not handed over" were one line then, and ADR 0203 splits
    // them: a translation is still counted in nothing — the four assertions above are
    // untouched — but a packet that carries only one of two equal languages contradicts
    // the Charter's seventh law, so the markdown now carries both.
    const { document: d } = withOneLanguage('Only this is the script.', 'هذا هو النص.')
    const markdown = toMarkdown(d)
    expect(markdown).toContain('### Arabic')
    expect(markdown).toContain('هذا هو النص.')
    // The script's own words are untouched and still come first.
    expect(markdown.indexOf('Only this is the script.')).toBeLessThan(markdown.indexOf('### Arabic'))
  })

  it('carries the transcreation note beneath the language it is about (ADR 0203)', () => {
    const { document: d, sectionId } = withOneLanguage('Black Friday starts now.', 'الجمعة البيضاء تبدأ الآن.')
    const noted = withTranslations(
      d,
      setTranslationNote(translationsOf(d), 't1', sectionId, 'White Friday, not Black Friday — the region’s own name.'),
    )
    const markdown = toMarkdown(noted)
    expect(markdown).toContain('**Note on this language:** White Friday, not Black Friday')
    expect(markdown.indexOf('الجمعة البيضاء')).toBeLessThan(markdown.indexOf('**Note on this language:**'))
  })

  it('sits below the note the writer wrote for the next person (ADR 0203 with ADR 0195)', () => {
    // The two records met when this branch merged ADR 0195's `sectionNote`. Both print in
    // the same block, and the order is the decision: the hand-off note annotates THIS
    // section's own copy, so it stays with it, and each language carries its own note
    // inside its own block below.
    const { document: d, sectionId } = withOneLanguage('Black Friday starts now.', 'الجمعة البيضاء تبدأ الآن.')
    const noted = setHandoffNote(d, sectionId, 'Sits under the fold, beside the photo.')
    const markdown = toMarkdown(noted, { sectionNote: { label: 'Notes' } })
    expect(markdown).toContain('Notes: Sits under the fold, beside the photo.')
    expect(markdown.indexOf('Notes: Sits under the fold')).toBeLessThan(markdown.indexOf('### Arabic'))
    // And a recipe that does not declare the note prints only the languages.
    expect(toMarkdown(noted)).not.toContain('Sits under the fold')
    expect(toMarkdown(noted)).toContain('### Arabic')
  })

  it('leaves a document with no translated words byte-identical', () => {
    const plain = doc('Only this is the script.')
    // A language added but never written in: the block is gated on there being words.
    const empty = withTranslations(plain, addTranslation([], { id: 't1', language: 'Arabic', sections: {} }))
    expect(toMarkdown(empty)).toBe(toMarkdown(plain))
  })

  it('captions fall out of a language: the same chunker over that language’s section text', () => {
    const { document, sectionId } = withOneLanguage('The reactor was tested.', 'اختُبر المفاعل.')
    const translation = translationsOf(document)[0]!
    const cues = captionsFromSections(translationSectionBodies(document.sections, translation), LABELS.captions)
    expect(cues.length).toBeGreaterThan(0)
    expect(cues[0]?.sectionId).toBe(sectionId)
    expect(cues.map((cue) => cue.lines.join(' ')).join(' ')).toContain('اختُبر المفاعل')
  })
})

describe('addTranslation refuses a duplicate — by id, and by language code (LANG-011)', () => {
  it('refuses a second translation whose code matches an existing one, unchanged', () => {
    const list = addTranslation([], { id: 't1', code: 'ar', language: 'Arabic', sections: {} })
    // Same code, different id — still a duplicate language, so it is refused.
    const again = addTranslation(list, { id: 't2', code: 'ar', language: 'العربية', sections: {} })
    expect(again).toHaveLength(1)
    expect(again[0]?.id).toBe('t1')
    // A code that no existing entry carries is added as normal.
    const french = addTranslation(list, { id: 't3', code: 'fr', language: 'French', sections: {} })
    expect(french).toHaveLength(2)
    expect(french.map((item) => item.code)).toEqual(['ar', 'fr'])
  })

  it('still refuses a duplicate id — the original guard is untouched', () => {
    const list = addTranslation([], { id: 't1', code: 'ar', language: 'Arabic', sections: {} })
    const dupId = addTranslation(list, { id: 't1', code: 'fr', language: 'French', sections: {} })
    expect(dupId).toHaveLength(1)
    expect(dupId[0]?.code).toBe('ar')
  })

  it('never dedupes two code-less (pre-picker) translations against each other', () => {
    // A blank/absent code carries nothing to compare, so two free-text languages both add
    // (ADR 0008: core never invents a code from a name to fabricate a match).
    let list = addTranslation([], { id: 't1', language: 'Levantine', sections: {} })
    list = addTranslation(list, { id: 't2', language: 'Gulf', sections: {} })
    expect(list).toHaveLength(2)
  })
})

/* ---- LANG-011 / LEX-015: language code, register, numerals ---------------- */

describe('a translation carries a language code, register and numeral profile', () => {
  const arabic = () => addTranslation([], { id: 't1', code: 'ar', language: 'Arabic', sections: {} })

  it('reads the new fields tolerantly, and a pre-picker translation round-trips with none of them', () => {
    // A translation written before the picker: only the free-text name, no code/register/
    // numerals — it must read back byte-identical (no key invented from nowhere, ADR 0008).
    const legacy = { id: 't0', language: 'Arabic', sections: {} }
    const read = translationsOf({ translations: [legacy] })[0]!
    expect(read.code).toBeUndefined()
    expect(read.register).toBeUndefined()
    expect(read.numerals).toBeUndefined()
    // A modern one carries them, and a bad numerals value is dropped rather than stored.
    const modern = translationsOf({
      translations: [{ id: 't1', code: 'ar', language: 'Arabic', register: 'arz', numerals: 'arab', sections: {} }],
    })[0]!
    expect(modern.code).toBe('ar')
    expect(modern.register).toBe('arz')
    expect(modern.numerals).toBe('arab')
    expect(translationsOf({ translations: [{ id: 't2', language: 'x', numerals: 'nope', sections: {} }] })[0]?.numerals).toBeUndefined()
    // `latn` is the default and stores no key, so it never round-trips as a value.
    expect(translationsOf({ translations: [{ id: 't3', language: 'x', numerals: 'latn', sections: {} }] })[0]?.numerals).toBeUndefined()
  })

  it('register is residue-free: a value sets the subtag, a blank deletes it', () => {
    let list = setTranslationRegister(arabic(), 't1', 'apc')
    expect(list[0]?.register).toBe('apc')
    list = setTranslationRegister(list, 't1', '')
    expect(list[0]?.register).toBeUndefined()
    expect('register' in list[0]!).toBe(false)
  })

  it('numerals is residue-free: a non-default family stores, latn and junk clear it', () => {
    let list = setTranslationNumerals(arabic(), 't1', 'arab')
    expect(list[0]?.numerals).toBe('arab')
    list = setTranslationNumerals(list, 't1', 'latn') // default clears
    expect(list[0]?.numerals).toBeUndefined()
    list = setTranslationNumerals(setTranslationNumerals(list, 't1', 'arabext'), 't1', 'not-a-system')
    expect(list[0]?.numerals).toBeUndefined()
  })

  it('the Arabic gate is on the code, not on typed text', () => {
    expect(isArabicCode('ar')).toBe(true)
    expect(isArabicCode('arz')).toBe(true) // a variety subtag
    expect(isArabicCode('apc')).toBe(true)
    expect(isArabicCode('ar-EG')).toBe(true) // region subtag ignored
    expect(isArabicCode('fr')).toBe(false)
    expect(isArabicCode('en')).toBe(false)
    expect(isArabicCode(undefined)).toBe(false)
    expect(isArabicCode('')).toBe(false)
    // The gate never reads the display name — a translation literally NAMED "Arabic" but
    // coded French is not Arabic (the whole reason the code, not the text, decides).
    expect(isArabicCode('fr')).toBe(false)
  })
})

describe('toNumerals maps ASCII digits to a family, both directions verified', () => {
  it('latn is the identity map, arab and arabext shift by the CLDR base offset', () => {
    expect(toNumerals('0123456789', 'latn')).toBe('0123456789')
    expect(toNumerals('0123456789', 'arab')).toBe('٠١٢٣٤٥٦٧٨٩')
    expect(toNumerals('0123456789', 'arabext')).toBe('۰۱۲۳۴۵۶۷۸۹')
    // Each digit lands on its family's base codepoint plus the digit — the arithmetic both
    // ways: latn '0' is U+0030, arab '0' is U+0660, arabext '0' is U+06F0.
    for (let d = 0; d <= 9; d++) {
      expect(toNumerals(String(d), 'arab').codePointAt(0)).toBe(0x660 + d)
      expect(toNumerals(String(d), 'arabext').codePointAt(0)).toBe(0x6f0 + d)
    }
  })

  it('leaves every non-ASCII-digit character alone, digits embedded among words included', () => {
    expect(toNumerals('Chapter 3, at 04:10 — الفصل 3', 'arab')).toBe('Chapter ٣, at ٠٤:١٠ — الفصل ٣')
    expect(toNumerals('no digits here', 'arab')).toBe('no digits here')
    expect(toNumerals('', 'arab')).toBe('')
    // Digits already in another family are not ASCII, so they pass through unchanged.
    expect(toNumerals('٥ apples', 'latn')).toBe('٥ apples')
    // The map only ever emits its own family — round-tripping via each keeps ASCII stable.
    const systems: NumeralSystem[] = ['latn', 'arab', 'arabext']
    for (const system of systems) expect(toNumerals(toNumerals('42', 'latn'), system)).toBe(toNumerals('42', system))
  })
})

/* ---- LANG-009: which sections are translated in each language ------------- */

describe('translation coverage is presence, never a score', () => {
  // Three sections, two of them with prose; the third is empty (nothing to translate).
  const threeSections = (): StudioDocument => {
    const base = doc('The hook.', 'Hook')
    const first = base.sections[0]!
    return {
      ...base,
      sections: [
        { ...first, id: 's1', title: 'Hook', body: 'The hook.' },
        { ...first, id: 's2', title: 'Context', body: 'The context.' },
        { ...first, id: 's3', title: 'Empty', body: '   ' },
      ],
    }
  }

  it('counts non-blank sections per language, over only the sections that have prose', () => {
    let ar = addTranslation([], { id: 'ar', language: 'Arabic', sections: {} })
    ar = setTranslationSection(ar, 'ar', 's1', 'الخطاف.')
    // s2 left untranslated; s3 is empty so it is not in the denominator at all.
    const document = withTranslations(threeSections(), ar)
    const coverage = translationCoverage(document.sections, translationsOf(document))

    expect(coverage.sections.map((row) => row.id)).toEqual(['s1', 's2']) // s3 excluded
    expect(coverage.languages).toEqual([{ id: 'ar', language: 'Arabic' }])
    expect(coverage.counts).toEqual({ ar: 1 }) // 1 of 2
    expect(coverage.sections[0]?.translatedIn).toEqual(['ar'])
    expect(coverage.sections[1]?.translatedIn).toEqual([]) // s2 needs Arabic
  })

  it('reports every language a section is translated in, and a blank/whitespace value is untranslated', () => {
    let list = addTranslation([], { id: 'ar', language: 'Arabic', sections: {} })
    list = addTranslation(list, { id: 'fr', language: 'Français', sections: {} })
    list = setTranslationSection(list, 'ar', 's1', 'الخطاف.')
    list = setTranslationSection(list, 'fr', 's1', 'Le hook.')
    list = setTranslationSection(list, 'ar', 's2', '   ') // whitespace only ⇒ not translated
    const document = withTranslations(threeSections(), list)
    const coverage = translationCoverage(document.sections, translationsOf(document))

    expect(coverage.sections[0]?.translatedIn).toEqual(['ar', 'fr']) // s1 in both
    expect(coverage.sections[1]?.translatedIn).toEqual([]) // s2 whitespace-only ⇒ neither
    expect(coverage.counts).toEqual({ ar: 1, fr: 1 })
  })

  it('is empty when there are no languages', () => {
    const coverage = translationCoverage(threeSections().sections, [])
    expect(coverage.languages).toEqual([])
    expect(coverage.counts).toEqual({})
    expect(coverage.sections.every((row) => row.translatedIn.length === 0)).toBe(true)
  })
})

/* ---- LEX-035: source-change staleness, mirroring gettext's "fuzzy" flag --------- */

describe('translation staleness is a plain flag, never a score (LEX-035)', () => {
  const section = (body: string) => ({ id: 's1', body })

  it('is NOT stale both directions: unchanged source stays clean, a changed source flags it', () => {
    let list = addTranslation([], { id: 't1', language: 'Arabic', sections: {} })
    list = setTranslationSection(list, 't1', 's1', 'الخطاف.', 'The hook.')
    const translation = list[0]!

    // Direction 1: the source has not moved since the fingerprint was captured.
    expect(translationStaleness(section('The hook.'), translation)).toBe(false)
    // Direction 2: the writer edited the English afterwards.
    expect(translationStaleness(section('The hook, rewritten.'), translation)).toBe(true)
  })

  it('a translated section with no stored fingerprint is not stale (tolerant migration, ADR 0008)', () => {
    // A translation authored before this feature existed: text but no `reviewedSource`.
    const legacy = addTranslation([], { id: 't1', language: 'Arabic', sections: { s1: 'الخطاف.' } })[0]!
    expect(legacy.reviewedSource).toBeUndefined()
    expect(translationStaleness(section('The hook, rewritten since.'), legacy)).toBe(false)
  })

  it('an untranslated section is never "stale" — LANG-009’s readout already says it needs work', () => {
    const untranslated = addTranslation([], { id: 't1', language: 'Arabic', sections: {} })[0]!
    expect(translationStaleness(section('The hook.'), untranslated)).toBe(false)
  })

  it('reviewedSource is residue-free: set on a translated section, cleared when the text is blanked', () => {
    let list = addTranslation([], { id: 't1', language: 'Arabic', sections: {} })
    list = setTranslationSection(list, 't1', 's1', 'الخطاف.', 'The hook.')
    expect(list[0]?.reviewedSource).toEqual({ s1: 'The hook.' })

    // Blanking the translated text removes the fingerprint too — nothing left to flag.
    list = setTranslationSection(list, 't1', 's1', '', 'The hook.')
    expect(list[0]?.reviewedSource).toBeUndefined()
    expect('reviewedSource' in list[0]!).toBe(false)
  })

  it('setTranslationSection without a sourceBody leaves reviewedSource untouched (backward-compatible callers)', () => {
    let list = addTranslation([], { id: 't1', language: 'Arabic', sections: {} })
    list = setTranslationSection(list, 't1', 's1', 'الخطاف.') // no 5th argument
    expect(list[0]?.reviewedSource).toBeUndefined()
    expect(translationStaleness(section('Anything at all.'), list[0]!)).toBe(false)
  })

  it('"Mark reviewed" re-captures the fingerprint and clears the flag, without touching the translated text', () => {
    let list = addTranslation([], { id: 't1', language: 'Arabic', sections: {} })
    list = setTranslationSection(list, 't1', 's1', 'الخطاف.', 'The hook.')
    // The English changed — the translation is now stale.
    expect(translationStaleness(section('The hook, rewritten.'), list[0]!)).toBe(true)

    list = markTranslationSectionReviewed(list, 't1', 's1', 'The hook, rewritten.')
    expect(list[0]?.sections.s1).toBe('الخطاف.') // the translated text is untouched
    expect(translationStaleness(section('The hook, rewritten.'), list[0]!)).toBe(false)
  })

  it('"Mark reviewed" is a no-op on a section with no translated text', () => {
    const list = addTranslation([], { id: 't1', language: 'Arabic', sections: {} })
    const after = markTranslationSectionReviewed(list, 't1', 's1', 'The hook.')
    expect(after[0]?.reviewedSource).toBeUndefined()
  })

  it('reads a stored reviewedSource map tolerantly, dropping non-string or blank entries', () => {
    const document = {
      translations: [
        {
          id: 't1',
          language: 'Arabic',
          sections: { s1: 'الخطاف.' },
          reviewedSource: { s1: 'The hook.', s2: 42, s3: '' },
        },
      ],
    }
    const translation = translationsOf(document)[0]!
    expect(translation.reviewedSource).toEqual({ s1: 'The hook.' })
  })
})

/* ---- LEX-036: a translator's note, one per section, source-side --------------- */

describe('a translator’s note is a plain string per section, never interpreted (LEX-036)', () => {
  it('is residue-free: a blank note deletes the key, a typed one sets it', () => {
    let notes: TranslatorNotes = {}
    notes = setTranslatorNote(notes, 's1', 'Keep "Chernobyl" as-is — do not localise the name.')
    expect(notes).toEqual({ s1: 'Keep "Chernobyl" as-is — do not localise the name.' })
    notes = setTranslatorNote(notes, 's1', '')
    expect(notes).toEqual({})
    expect('s1' in notes).toBe(false)
  })

  it('a whitespace-only note is treated as blank — nothing is stored', () => {
    const notes = setTranslatorNote({}, 's1', '   ')
    expect(notes).toEqual({})
  })

  it('reads a document’s notes tolerantly, dropping non-string, blank or keyless entries', () => {
    const document = {
      translatorNotes: { s1: 'A real note.', s2: 42, s3: '', '': 'no key' },
    }
    expect(translatorNotesOf(document)).toEqual({ s1: 'A real note.' })
  })

  it('a missing or damaged field reads as no notes, never a reason the document fails to open', () => {
    expect(translatorNotesOf({})).toEqual({})
    expect(translatorNotesOf({ translatorNotes: null })).toEqual({})
    expect(translatorNotesOf({ translatorNotes: 'not a map' })).toEqual({})
    expect(translatorNotesOf({ translatorNotes: ['not', 'a', 'map'] })).toEqual({})
  })

  it('translatorNoteFor reads one section’s note, or the empty string when it has none', () => {
    const notes = setTranslatorNote({}, 's1', 'A note on the hook.')
    expect(translatorNoteFor(notes, 's1')).toBe('A note on the hook.')
    expect(translatorNoteFor(notes, 's2')).toBe('')
  })

  it('appears in the handed-off page for a section that has one, and not for one that does not', () => {
    let d = doc('The reactor was already unstable.', 'Hook')
    d = { ...d, sections: [...d.sections, { id: 's2', title: 'Context', body: 'The test was delayed.' }] }
    d = { ...d, translatorNotes: setTranslatorNote({}, 's1', 'Keep "reactor" as a loanword.') }
    const page = editorHandoffHtml(d, LABELS).content
    expect(page).toContain('Note for the translator:')
    expect(page).toContain('Keep &quot;reactor&quot; as a loanword.')
    // Section 2 (Context) has no note — its own block carries none of this text.
    const sections = page.split('<section class="handoff-section"')
    const contextSection = sections.find((section) => section.includes('Context'))
    expect(contextSection).toBeDefined()
    expect(contextSection).not.toContain('Note for the translator')
  })

  it('never renders for a section whose note is blank or absent', () => {
    const page = editorHandoffHtml(doc('Plain hook, no note.'), LABELS).content
    expect(page).not.toContain('Note for the translator')
  })
})

/* ---- do-not-translate, kept verbatim (LEX-037, ADR 0072) ------------------- */

describe('a do-not-translate passage is kept verbatim in the hand-off and the captions', () => {
  // "The new Nike shoes." — mark "Nike" (offsets 8–12).
  const withDnt = (): StudioDocument =>
    createDoNotTranslate(doc('The new Nike shoes.'), 's1', 8, 12, { markId: 'd1', anchorId: 'da1', now: NOW })

  it('names each kept-as-is passage "[kept as-is]" in the handed-off page', () => {
    const page = editorHandoffHtml(withDnt(), LABELS).content
    expect(page).toContain('Do not translate:')
    expect(page).toContain('Nike')
    expect(page).toContain('[kept as-is]')
  })

  it('renders no do-not-translate line for a section that carries no mark', () => {
    const page = editorHandoffHtml(doc('Plain hook, nothing kept.'), LABELS).content
    expect(page).not.toContain('[kept as-is]')
  })

  it('emits the source phrase VERBATIM in a translation caption where the section is untranslated', () => {
    // One language added, but NO text typed for the section — normally it drops out of the
    // translation captions entirely. Its do-not-translate phrase still appears, verbatim,
    // because a brand reads the same in every language.
    const withLang = withTranslations(withDnt(), addTranslation([], { id: 't1', language: 'Arabic', sections: {} }))
    const translation = translationsOf(withLang)[0]!
    expect(translationCaptionsText(withLang, translation, LABELS).content).toContain('Nike')
  })

  it('uses the writer’s own translated text where the section HAS a translation — nothing woven in', () => {
    let list = addTranslation([], { id: 't1', language: 'Arabic', sections: {} })
    list = setTranslationSection(list, 't1', 's1', 'أحذية نايكي الجديدة.')
    const withLang = withTranslations(withDnt(), list)
    const translation = translationsOf(withLang)[0]!
    const content = translationCaptionsText(withLang, translation, LABELS).content
    expect(content).toContain('أحذية نايكي الجديدة')
    // The English "Nike" is NOT injected on top of a real translation — the translator kept it.
    expect(content).not.toContain('Nike')
  })
})

/* ---- item 6: the report you read BEFORE you hand off (`FR-U059`) ----------- */

describe('the Hand off preflight report (FR-U059, ADR 0036 §5)', () => {
  const CONTEXT = (document: StudioDocument): PublishContext => ({
    document,
    labels: LABELS,
    chapterClock: { speakingWpm: 150 },
    briefFields: [{ id: 'idea', label: 'The one idea' }],
    format: FORMAT,
  })

  const RECIPE: PublishRecipe = {
    id: 'publish.test',
    label: 'Test handoff',
    blurb: '',
    folders: [
      { name: '01-script', label: 'The script' },
      { name: '04-working-notes', label: 'Yours' },
    ],
    items: [
      {
        id: 'script',
        label: 'Script',
        note: '',
        folder: '01-script',
        nature: 'out',
        files: [{ artifactId: 'publish.script.master', filename: 'master.md' }],
      },
      {
        id: 'brief',
        label: 'Brief',
        note: '',
        folder: '04-working-notes',
        nature: 'internal',
        files: [{ artifactId: 'publish.internal.brief', filename: 'brief.txt' }],
      },
    ],
    neverIncluded: [],
  }

  const report = (document: StudioDocument, selection: string[]) =>
    publishPreflight({
      recipe: RECIPE,
      context: CONTEXT(document),
      selection: new Set(selection),
      document,
      format: FORMAT,
    })

  it('says nothing would stop it when nothing would', () => {
    const out = report(doc('The reactor was running an experiment.'), ['script'])
    expect(out.wouldRefuse).toBe(false)
    expect(out.findings).toEqual([])
  })

  it('reports the engine’s OWN refusal, in the engine’s own words, before the button', () => {
    const out = report(doc(''), ['script'])
    expect(out.wouldRefuse).toBe(true)
    expect(out.findings.some((finding) => finding.kind === 'refusal')).toBe(true)
  })

  it('says a document is being taken from its last save, first and without refusing (ADR 0217)', () => {
    // A campaign whose Message had been typed into and never saved read "The manuscript
    // has no written body text" while the pane's own header said the folder was made
    // from what is on screen. Only the OPEN document reaches the packet live, so this
    // sentence is what makes the refusal under it answerable.
    const out = publishPreflight({
      recipe: RECIPE,
      context: CONTEXT(doc('')),
      selection: new Set(['script']),
      document: doc(''),
      format: FORMAT,
      editsNotSaved: true,
    })
    expect(out.findings[0]?.kind).toBe('unsaved')
    expect(out.findings[0]?.message).toBe(
      'This document has edits you have not saved, so the folder holds its last save. Open it, choose Restore, and save.',
    )
    // The refusal it explains is still there, and this sentence did not cause one.
    expect(out.findings.some((finding) => finding.kind === 'refusal')).toBe(true)
    const clean = publishPreflight({
      recipe: RECIPE,
      context: CONTEXT(doc('Words.')),
      selection: new Set(['script']),
      document: doc('Words.'),
      format: FORMAT,
      editsNotSaved: true,
    })
    expect(clean.wouldRefuse).toBe(false)
    expect(clean.findings.map((finding) => finding.kind)).toEqual(['unsaved'])
  })

  it('says nothing about saving when the caller does not say there is anything to say', () => {
    const out = report(doc('Words.'), ['script'])
    expect(out.findings.some((finding) => finding.kind === 'unsaved')).toBe(false)
  })

  it('reports the Format-does-not-declare-the-set refusal BEFORE the button', () => {
    // The one refusal the report could not see until N8. It never mattered while a job
    // handed off one document written in the Format its recipe was named for; it matters
    // the moment a job hands off a Short cut from that script (ADR 0037 §3).
    const out = publishPreflight({
      recipe: RECIPE,
      context: CONTEXT(doc('Words.')),
      selection: new Set(['script']),
      document: doc('Words.'),
      format: { ...FORMAT, deliverableSetIds: [] },
    })
    expect(out.wouldRefuse).toBe(true)
    const refusal = out.findings.find((finding) => finding.kind === 'refusal')
    expect(refusal?.message).toContain('does not declare Deliverable Set')
    // The writer's own names (Format.label, PublishRecipe.label) — never the internal
    // ids the report used to print (2026-09-25 fix, surface audit "bugs found in
    // passing"): FORMAT.id is 'format.long-video' and RECIPE.id is 'publish.test',
    // neither of which a writer chose or would recognise.
    expect(refusal?.message).toBe('Format “Video script” does not declare Deliverable Set “Test handoff”.')
    expect(refusal?.message).not.toContain(FORMAT.id)
    expect(refusal?.message).not.toContain(RECIPE.id)
  })

  it('says so when nothing is ticked, rather than leaving the engine to say it obscurely', () => {
    const out = report(doc('Words.'), [])
    expect(out.wouldRefuse).toBe(true)
    expect(out.findings.map((finding) => finding.kind)).toContain('nothing-selected')
  })

  it('names a ticked item that has nothing in it, and does NOT call that a refusal', () => {
    const out = report(doc('Words.'), ['script', 'brief'])
    const empty = out.findings.find((finding) => finding.kind === 'empty-selected')
    expect(empty?.message).toContain('Brief')
    expect(out.wouldRefuse).toBe(false)
  })

  it('names what is being HELD BACK, as a fact and never as a fault', () => {
    const withBrief: StudioDocument = {
      ...doc('Words.'),
      brief: { fields: { idea: 'Why it exploded' } },
    }
    const out = report(withBrief, ['script'])
    const held = out.findings.find((finding) => finding.kind === 'held-back')
    expect(held?.message).toContain('Brief')
    expect(held?.message).toContain('That is the default')
    expect(out.wouldRefuse).toBe(false)
  })

  it('carries no score, percentage, grade or verdict word anywhere in it (ADR 0004)', () => {
    const out = report(doc(''), ['script', 'brief'])
    const text = out.findings.map((finding) => finding.message).join(' ').toLowerCase()
    for (const banned of ['%', 'score', 'out of', 'ready', 'grade', 'rating', 'pass', 'fail']) {
      expect(text).not.toContain(banned)
    }
  })
})
