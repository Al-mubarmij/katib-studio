import { describe, expect, it } from 'vitest'
import { autocueBlocks, escapeHtml, manuscriptBlocks, MARK_HIGHLIGHT_HEX, MARK_HIGHLIGHT_INK_HEX, MARK_TEXT_COLOR_HEX } from './export'
import { exportMenuEntries, exportPresetFacts, fileNameStem, isTextExportPreset, slugify } from './exportPresets'
import { exportFilename } from './fileNames'
import { manuscriptPrintHtml } from './printHtml'
import {
  exportDocument,
  toAutocue,
  toEmailHtml,
  toMarkdown,
  toPlainText,
  toScriptWithSources,
} from './textExports'
import {
  createBreathMark,
  createPronunciationAnchor,
  updateSection,
  withDeliverables,
  type MaterialItem,
  type Section,
  type StudioDocument,
} from './document'
import { deliverablesOf, setPronunciationField } from './documentDeliverables'
import { type Format } from './types'

const NOW = '2026-08-12T00:00:00.000Z'

/**
 * Minimal StudioDocument fixture. `sections` defaults to a small mix (a
 * title+body section, a title-only section, a body-only section) so most
 * tests can just override `title` or `sections`.
 */
function makeDoc(overrides: Partial<StudioDocument> = {}): StudioDocument {
  const sections: Section[] = overrides.sections ?? [
    { id: 's1', title: 'Hook', body: 'Open strong.' },
    { id: 's2', title: 'CTA', body: 'Subscribe now.' },
  ]
  return {
    id: 'doc-1',
    title: 'My Great Piece',
    formatId: 'test-format',
    status: 'draft',
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
    sections,
  }
}

describe('toPlainText', () => {
  it('keeps Held Beats as factual section-associated cues with Bidi intention text', () => {
    const doc = makeDoc({
      heldBeats: [{ id: 'b1', sectionId: 's1', durationSeconds: 4, intention: 'دعها تتنفس', createdAt: NOW }],
    })
    const cue = '[HELD IN THIS SECTION — 4 sec — \u2068دعها تتنفس\u2069]'
    expect(toPlainText(doc)).toContain(cue)
    expect(toMarkdown(doc)).toContain(cue)
    expect(toAutocue(doc)).toContain(cue)
    expect(toEmailHtml(doc)).toContain(cue)
    expect(toScriptWithSources(doc)).toContain(cue)
  })

  it('says a held beat in Arabic in an Arabic script, with the word its number takes', () => {
    const said = (durationSeconds: number, intention?: string) =>
      toPlainText(makeDoc({ title: 'حلقة', sections: [{ id: 's1', title: 'الخطاف', body: 'كلام بالعربية.' }], heldBeats: [{ id: 'b1', sectionId: 's1', durationSeconds, intention, createdAt: NOW }] })).match(/\[.*\]/)?.[0]
    expect([1, 2, 4, 12, 2.5].map((seconds) => said(seconds))).toEqual([
      '[صمت في هذا القسم — ثانية واحدة]',
      '[صمت في هذا القسم — ثانيتان]',
      '[صمت في هذا القسم — ٤ ثوانٍ]',
      '[صمت في هذا القسم — ١٢ ثانية]',
      '[صمت في هذا القسم — ٢٫٥ ثانية]',
    ])
    expect(said(4, 'دعها تتنفس')).toBe('[صمت في هذا القسم — ٤ ثوانٍ — دعها تتنفس]')
    expect(said(4, 'Let it land.')).toContain('\u2068Let it land.\u2069')
  })

  it('renders the title, then each section as title line + body, blank-line separated, with a trailing newline', () => {
    const doc = makeDoc()
    expect(toPlainText(doc)).toBe(
      'My Great Piece\n\nHook\nOpen strong.\n\nCTA\nSubscribe now.\n',
    )
  })

  it('renders a section with only a body (no title) as just the body', () => {
    const doc = makeDoc({ sections: [{ id: 's1', title: '', body: 'Just body text.' }] })
    expect(toPlainText(doc)).toBe('My Great Piece\n\nJust body text.\n')
  })

  it('renders a section with only a title (no body) as just the title', () => {
    const doc = makeDoc({ sections: [{ id: 's1', title: 'Just Title', body: '' }] })
    expect(toPlainText(doc)).toBe('My Great Piece\n\nJust Title\n')
  })

  it('skips a section whose title and body are both empty (or whitespace-only)', () => {
    const doc = makeDoc({
      sections: [
        { id: 's1', title: 'Hook', body: 'Open strong.' },
        { id: 's2', title: '', body: '' },
        { id: 's3', title: '   ', body: '  \n  ' },
        { id: 's4', title: 'CTA', body: 'Subscribe now.' },
      ],
    })
    expect(toPlainText(doc)).toBe(
      'My Great Piece\n\nHook\nOpen strong.\n\nCTA\nSubscribe now.\n',
    )
  })

  it('handles a document with no sections at all', () => {
    const doc = makeDoc({ sections: [] })
    expect(toPlainText(doc)).toBe('My Great Piece\n')
  })

  it('is deterministic (same input yields identical output every call)', () => {
    const doc = makeDoc()
    expect(toPlainText(doc)).toBe(toPlainText(doc))
  })

  it('excludes materials (materials are not the manuscript)', () => {
    const plain = toPlainText(makeDoc())
    const withMaterials = toPlainText(
      makeDoc({
        materials: [
          { id: 'm1', title: 'Secret', sources: [], body: 'private research: do not export this' },
        ],
      }),
    )
    expect(withMaterials).toBe(plain)
    expect(withMaterials).not.toContain('private research')
  })
})

describe('toMarkdown', () => {
  it('renders `# Title` then each section as `## Section title` + body, blank-line separated, trailing newline', () => {
    const doc = makeDoc()
    expect(toMarkdown(doc)).toBe(
      '# My Great Piece\n\n## Hook\n\nOpen strong.\n\n## CTA\n\nSubscribe now.\n',
    )
  })

  it('renders a section with only a body (no title) as just the body, no `##` heading', () => {
    const doc = makeDoc({ sections: [{ id: 's1', title: '', body: 'Just body text.' }] })
    expect(toMarkdown(doc)).toBe('# My Great Piece\n\nJust body text.\n')
  })

  it('renders a section with only a title (no body) as just the `##` heading', () => {
    const doc = makeDoc({ sections: [{ id: 's1', title: 'Just Title', body: '' }] })
    expect(toMarkdown(doc)).toBe('# My Great Piece\n\n## Just Title\n')
  })

  it('skips a section whose title and body are both empty (or whitespace-only)', () => {
    const doc = makeDoc({
      sections: [
        { id: 's1', title: 'Hook', body: 'Open strong.' },
        { id: 's2', title: '', body: '' },
        { id: 's3', title: '   ', body: '  \n  ' },
      ],
    })
    expect(toMarkdown(doc)).toBe('# My Great Piece\n\n## Hook\n\nOpen strong.\n')
  })

  it('handles a document with no sections at all', () => {
    const doc = makeDoc({ sections: [] })
    expect(toMarkdown(doc)).toBe('# My Great Piece\n')
  })

  it('does not escape markdown-special characters in the body', () => {
    const doc = makeDoc({
      sections: [{ id: 's1', title: 'Notes', body: '*bold* _em_ [link](x) # not-a-heading' }],
    })
    expect(toMarkdown(doc)).toBe(
      '# My Great Piece\n\n## Notes\n\n*bold* _em_ [link](x) # not-a-heading\n',
    )
  })
})

describe('exportDocument', () => {
  it('returns .txt / text/plain content matching toPlainText for "export.plaintext"', () => {
    const doc = makeDoc()
    const file = exportDocument(doc, 'export.plaintext')
    expect(file.mime).toBe('text/plain')
    expect(file.filename).toBe('my-great-piece.txt')
    expect(file.content).toBe(toPlainText(doc))
  })

  it('returns .md / text/markdown content matching toMarkdown for "export.markdown"', () => {
    const doc = makeDoc()
    const file = exportDocument(doc, 'export.markdown')
    expect(file.mime).toBe('text/markdown')
    expect(file.filename).toBe('my-great-piece.md')
    expect(file.content).toBe(toMarkdown(doc))
  })

  it('returns .txt / text/plain content matching toAutocue for "export.autocue"', () => {
    const doc = makeDoc()
    const file = exportDocument(doc, 'export.autocue')
    expect(file.mime).toBe('text/plain')
    expect(file.filename).toBe('my-great-piece.txt')
    expect(file.content).toBe(toAutocue(doc))
  })

  it('returns .html / text/html content matching toEmailHtml for "export.email-html"', () => {
    const doc = makeDoc()
    const file = exportDocument(doc, 'export.email-html')
    expect(file.mime).toBe('text/html')
    expect(file.filename).toBe('my-great-piece.html')
    expect(file.content).toBe(toEmailHtml(doc))
  })

  it('returns .md / text/markdown content matching toScriptWithSources for "export.script-sources"', () => {
    const doc = makeDoc({
      materials: [{ id: 'm1', title: 'Study', sources: [{ id: 's1', text: 'example.com' }], body: 'A finding.' }],
    })
    const file = exportDocument(doc, 'export.script-sources')
    expect(file.mime).toBe('text/markdown')
    expect(file.filename).toBe('my-great-piece.md')
    expect(file.content).toBe(toScriptWithSources(doc))
  })

  it('slugifies the title: lowercase, spaces collapsed to single hyphens', () => {
    const doc = makeDoc({ title: '  My   Great    Piece  ' })
    expect(exportDocument(doc, 'export.plaintext').filename).toBe('my-great-piece.txt')
  })

  it('strips unsafe/punctuation characters out of the filename', () => {
    const doc = makeDoc({ title: 'Episode #3: The "Big" Reveal! (Draft)' })
    expect(exportDocument(doc, 'export.plaintext').filename).toBe('episode-3-the-big-reveal-draft.txt')
  })

  it('falls back to "untitled" when the title is empty', () => {
    const doc = makeDoc({ title: '' })
    expect(exportDocument(doc, 'export.plaintext').filename).toBe('untitled.txt')
  })

  it('falls back to "untitled" when the title is whitespace-only', () => {
    const doc = makeDoc({ title: '   \n\t  ' })
    expect(exportDocument(doc, 'export.markdown').filename).toBe('untitled.md')
  })

  it('falls back to "untitled" when the title has no safe characters left after stripping', () => {
    const doc = makeDoc({ title: '!!! ??? *** ///' })
    expect(exportDocument(doc, 'export.plaintext').filename).toBe('untitled.txt')
  })

  it('keeps an Arabic title Arabic in the file name, marks and digits included (ADR 0243 §5)', () => {
    expect(exportDocument(makeDoc({ title: 'لماذا انفجر تشيرنوبل' }), 'export.markdown').filename).toBe(
      'لماذا-انفجر-تشيرنوبل.md',
    )
    expect(exportFilename(makeDoc({ title: 'الحلقة ٣: مُفاعِل RBMK' }), 'export.docx')).toBe('الحلقة-٣-مُفاعِل-rbmk.docx')
    // Arabic punctuation goes the way ASCII punctuation does.
    expect(exportFilename(makeDoc({ title: 'لماذا؟ الجزء، الأول' }), 'export.pdf')).toBe('لماذا-الجزء-الأول.pdf')
  })

  it('names a title with no Arabic in it exactly as slugify always has', () => {
    for (const title of ['My Great Piece', 'Episode #3: The "Big" Reveal! (Draft)', 'Café au lait', '']) {
      expect(fileNameStem(title)).toBe(slugify(title))
    }
  })

  it('writes one set of bytes for one title, however it was typed (NFC)', () => {
    // ALEF WITH HAMZA ABOVE, precomposed and decomposed.
    expect(fileNameStem('\u0623\u0628')).toBe(fileNameStem('\u0627\u0654\u0628'))
  })

  it('is deterministic (same input yields identical output every call)', () => {
    const doc = makeDoc()
    expect(exportDocument(doc, 'export.plaintext')).toEqual(exportDocument(doc, 'export.plaintext'))
    expect(exportDocument(doc, 'export.markdown')).toEqual(exportDocument(doc, 'export.markdown'))
  })
})

describe('toAutocue', () => {
  it('splits each section body into one sentence per line under a bracketed cue header', () => {
    const doc = makeDoc({
      sections: [
        { id: 's1', title: 'Hook', body: 'Open strong. Stay sharp!' },
        { id: 's2', title: 'CTA', body: 'Subscribe now.' },
      ],
    })
    expect(toAutocue(doc)).toBe('[Hook]\nOpen strong.\nStay sharp!\n\n[CTA]\nSubscribe now.\n')
  })

  it('collapses internal newlines/whitespace so each thought lands on its own line', () => {
    const doc = makeDoc({
      sections: [{ id: 's1', title: 'Beat', body: 'First thought.\n\n  Second   thought?  Third.' }],
    })
    expect(toAutocue(doc)).toBe('[Beat]\nFirst thought.\nSecond thought?\nThird.\n')
  })

  it('ends a line at a paragraph that has no full stop, and not at a soft break', () => {
    const doc = makeDoc({
      sections: [{ id: 's1', title: 'Points', body: 'Three years of\ncooking\n\nالطبخة الأولى\n \nOne pot' }],
    })
    expect(toAutocue(doc)).toBe('[Points]\nThree years of cooking\nالطبخة الأولى\nOne pot\n')
  })

  it('keeps a domain, a decimal and an abbreviation on the line they belong to', () => {
    // The presenter reads this file out loud on the day. The old private splitter broke
    // on every full stop, so a sponsor read reached them as "…free at curiomaps." /
    // "com/roads, link in the description." (walkthrough, 2026-08-16).
    const doc = makeDoc({
      sections: [
        {
          id: 's1',
          title: 'Sponsor read',
          body:
            'The first month is free at curiomaps.com/roads, link in the description. ' +
            'It shaved 3.5 hours off the route.',
        },
      ],
    })
    expect(toAutocue(doc)).toBe(
      '[Sponsor read]\n' +
        'The first month is free at curiomaps.com/roads, link in the description.\n' +
        'It shaved 3.5 hours off the route.\n',
    )
  })

  it('uses the section role as the cue header when there is no title', () => {
    const doc = makeDoc({
      sections: [{ id: 's1', role: 'cold-open', title: '', body: 'Go.' }],
    })
    expect(toAutocue(doc)).toBe('[cold-open]\nGo.\n')
  })

  it('renders a title-only section as just its cue header, and a body-only section as just its lines', () => {
    const doc = makeDoc({
      sections: [
        { id: 's1', title: 'Turn', body: '' },
        { id: 's2', title: '', body: 'Land it.' },
      ],
    })
    expect(toAutocue(doc)).toBe('[Turn]\n\nLand it.\n')
  })

  it('skips empty sections and returns "" for a document with nothing to say', () => {
    const doc = makeDoc({ sections: [{ id: 's1', title: '   ', body: '  \n ' }] })
    expect(toAutocue(doc)).toBe('')
  })

  it('excludes materials (the spoken script is the manuscript only)', () => {
    const bare = toAutocue(makeDoc())
    const withMaterials = toAutocue(
      makeDoc({ materials: [{ id: 'm1', title: 'Secret', sources: [], body: 'private research' }] }),
    )
    expect(withMaterials).toBe(bare)
    expect(withMaterials).not.toContain('private research')
  })
})

describe('autocueBlocks surfaces inline pronunciation guides in the prompter (ADR 0073)', () => {
  // Two sentences; "Chernobyl" is the FIRST word of the SECOND sentence (offsets 26–35).
  const body = 'The reactor was unstable. Chernobyl was the site.'
  function anchored(respelling = 'chur-NOH-bil', variant?: string): StudioDocument {
    let doc = makeDoc({ sections: [{ id: 's1', title: 'Hook', body }] })
    doc = createPronunciationAnchor(doc, 's1', 26, 35, { termId: 'p', anchorId: 'pa', now: NOW })
    doc = withDeliverables(doc, setPronunciationField(deliverablesOf(doc), 'p', 'respelling', respelling))
    if (variant) doc = withDeliverables(doc, setPronunciationField(deliverablesOf(doc), 'p', 'variant', variant))
    return doc
  }

  it('attaches the guide to the LINE its anchored word starts on, not another line', () => {
    const [block] = autocueBlocks(anchored('chur-NOH-bil', 'US'))
    expect(block?.lines[0]?.guides).toBeUndefined() // "The reactor was unstable."
    const guide = block?.lines[1]?.guides?.[0] // "Chernobyl was the site."
    expect(guide?.term).toBe('Chernobyl')
    expect(guide?.respelling).toBe('chur-NOH-bil')
    expect(guide?.variant).toBe('US')
  })

  it('draws NO guide for an empty respelling — an empty pronouncer has nothing to show', () => {
    const [block] = autocueBlocks(anchored(''))
    expect(block?.lines.every((line) => line.guides === undefined)).toBe(true)
  })

  it('drops the guide once its anchored word is rewritten (the anchor detaches)', () => {
    const rewritten = updateSection(anchored(), 's1', { body: 'Nothing of the sort remains here now.' })
    const [block] = autocueBlocks(rewritten)
    expect(block?.lines.every((line) => line.guides === undefined)).toBe(true)
  })

  it('keeps the guide OUT of the plain-text .txt prompter — it is chrome, never spoken words', () => {
    expect(toAutocue(anchored())).not.toContain('chur-NOH-bil')
    // The line text itself is unchanged — the word count and export cannot see the guide.
    const [block] = autocueBlocks(anchored())
    expect(block?.lines[1]?.text).toBe('Chernobyl was the site.')
  })

  // ---- where the pronouncer STANDS on the line (ADR 0161) --------------------------

  it('stands in the gap right after its anchored word, not at the end of the line', () => {
    const [block] = autocueBlocks(anchored())
    const line = block?.lines[1]
    const guide = line?.guides?.[0]
    expect(guide?.at).toBe('Chernobyl'.length)
    // Read the position back through the line's own text: everything before the guide is
    // the anchored word itself, and the words after it are still to be read.
    expect(line?.text.slice(0, guide?.at)).toBe('Chernobyl')
    expect(line?.text.slice(guide?.at)).toBe(' was the site.')
  })

  it('stands after the word and BEFORE the sentence-ending punctuation', () => {
    // "Chernobyl" is the last WORD of the line, at offsets 13–22, with the period after it.
    let doc = makeDoc({ sections: [{ id: 's1', title: 'Hook', body: 'The site was Chernobyl.' }] })
    doc = createPronunciationAnchor(doc, 's1', 13, 22, { termId: 'p', anchorId: 'pa', now: NOW })
    doc = withDeliverables(doc, setPronunciationField(deliverablesOf(doc), 'p', 'respelling', 'chur-NOH-bil'))
    const line = autocueBlocks(doc)[0]?.lines[0]
    expect(line?.guides?.[0]?.at).toBe('The site was Chernobyl'.length)
    expect(line?.text.slice(line.guides![0]!.at)).toBe('.')
  })

  it('stands at the very end when its word ends the line', () => {
    let doc = makeDoc({ sections: [{ id: 's1', title: 'Hook', body: 'The site was Chernobyl' }] })
    doc = createPronunciationAnchor(doc, 's1', 13, 22, { termId: 'p', anchorId: 'pa', now: NOW })
    doc = withDeliverables(doc, setPronunciationField(deliverablesOf(doc), 'p', 'respelling', 'chur-NOH-bil'))
    const line = autocueBlocks(doc)[0]?.lines[0]
    expect(line?.guides?.[0]?.at).toBe(line?.text.length)
  })

  it('survives the whitespace collapse: a soft break after the word still places it after the word', () => {
    // The writer's own ⇧⏎ inside the sentence collapses to one space (the line is one
    // thought), and the guide has to land on the collapsed line, not the original offsets.
    let doc = makeDoc({ sections: [{ id: 's1', title: 'Hook', body: 'The site was Chernobyl\n   in 1986.' }] })
    doc = createPronunciationAnchor(doc, 's1', 13, 22, { termId: 'p', anchorId: 'pa', now: NOW })
    doc = withDeliverables(doc, setPronunciationField(deliverablesOf(doc), 'p', 'respelling', 'chur-NOH-bil'))
    const line = autocueBlocks(doc)[0]?.lines[0]
    expect(line?.text).toBe('The site was Chernobyl in 1986.')
    expect(line?.text.slice(0, line?.guides?.[0]?.at)).toBe('The site was Chernobyl')
  })

  it('places an ARABIC term after its own word, in the line\'s own UTF-16 offsets', () => {
    // "تشيرنوبل" (8 characters) sits at offsets 9–17 of an Arabic sentence.
    const arabic = 'كان موقع تشيرنوبل هو المكان.'
    let doc = makeDoc({ sections: [{ id: 's1', title: 'Hook', body: arabic }] })
    doc = createPronunciationAnchor(doc, 's1', 9, 17, { termId: 'p', anchorId: 'pa', now: NOW })
    doc = withDeliverables(doc, setPronunciationField(deliverablesOf(doc), 'p', 'respelling', 'chur-NOH-bil'))
    const line = autocueBlocks(doc)[0]?.lines[0]
    expect(line?.guides?.[0]?.at).toBe(17)
    expect(line?.text.slice(0, line?.guides?.[0]?.at)).toBe('كان موقع تشيرنوبل')
  })

  it('puts two guides on one line in the order they stand, left to right through the text', () => {
    const body = 'Chernobyl and Fukushima both.'
    let doc = makeDoc({ sections: [{ id: 's1', title: 'Hook', body }] })
    doc = createPronunciationAnchor(doc, 's1', 14, 23, { termId: 'p2', anchorId: 'pa2', now: NOW })
    doc = createPronunciationAnchor(doc, 's1', 0, 9, { termId: 'p1', anchorId: 'pa1', now: NOW })
    doc = withDeliverables(doc, setPronunciationField(deliverablesOf(doc), 'p1', 'respelling', 'chur-NOH-bil'))
    doc = withDeliverables(doc, setPronunciationField(deliverablesOf(doc), 'p2', 'respelling', 'foo-koo-SHEE-mah'))
    const guides = autocueBlocks(doc)[0]?.lines[0]?.guides ?? []
    expect(guides.map((guide) => guide.at)).toEqual(['Chernobyl'.length, 'Chernobyl and Fukushima'.length])
    expect(guides.map((guide) => guide.term)).toEqual(['Chernobyl', 'Fukushima'])
  })
})

describe('autocueBlocks surfaces breath marks in the prompter (ADR 0091 piece 2)', () => {
  const body = 'Hello world today.'
  function withBreathAt(position: number): StudioDocument {
    const doc = makeDoc({ sections: [{ id: 's1', title: 'Hook', body }] })
    return createBreathMark(doc, 's1', position, { id: 'br1' })
  }

  it('places the mark at the LOCAL gap inside the line, mid-sentence', () => {
    // Position 5 is the gap right after "Hello" — before the space.
    const [block] = autocueBlocks(withBreathAt(5))
    expect(block?.lines[0]?.breaths).toEqual([{ id: 'br1', at: 5 }])
  })

  it('places a mark at the very end of the line at the line text length', () => {
    const [block] = autocueBlocks(withBreathAt(body.length))
    expect(block?.lines[0]?.breaths).toEqual([{ id: 'br1', at: body.length }])
  })

  it('draws NO breath on a line it does not belong to', () => {
    const doc = makeDoc({
      sections: [{ id: 's1', title: 'Hook', body: 'One sentence here. Another one there.' }],
    })
    // Position 5 sits inside the FIRST sentence only.
    const marked = createBreathMark(doc, 's1', 5, { id: 'br1' })
    const [block] = autocueBlocks(marked)
    expect(block?.lines[0]?.breaths?.length).toBe(1)
    expect(block?.lines[1]?.breaths).toBeUndefined()
  })

  it('keeps the mark OUT of the plain-text .txt prompter — furniture, never spoken words', () => {
    const marked = withBreathAt(5)
    expect(toAutocue(marked)).toBe(toAutocue(makeDoc({ sections: [{ id: 's1', title: 'Hook', body }] })))
    const [block] = autocueBlocks(marked)
    expect(block?.lines[0]?.text).toBe(body)
  })

  it('drops the mark once its section is rewritten out from under it (the point detaches)', () => {
    const rewritten = updateSection(withBreathAt(5), 's1', { body: 'Completely different words now.' })
    const [block] = autocueBlocks(rewritten)
    expect(block?.lines.every((line) => line.breaths === undefined)).toBe(true)
  })
})

describe('toEmailHtml', () => {
  it('renders the title as an inline-styled <h1>, section titles as <h2>, bodies as <p>', () => {
    const html = toEmailHtml(makeDoc())
    expect(html).toContain('<h1 style="')
    expect(html).toContain('My Great Piece</h1>')
    expect(html).toContain('<h2 style="')
    expect(html).toContain('>Hook</h2>')
    expect(html).toContain('<p style="')
    expect(html).toContain('>Open strong.</p>')
  })

  it('carries INLINE styles on every element (email clients strip external/embedded CSS)', () => {
    const html = toEmailHtml(makeDoc())
    // No <style> block and no external stylesheet — styling rides on style="" only.
    expect(html).not.toContain('<style')
    expect(html).not.toContain('<link')
    expect(html).toContain('style=')
  })

  it('escapes HTML-special characters in the title and body', () => {
    const doc = makeDoc({
      title: 'A & B <live>',
      sections: [{ id: 's1', title: 'Q & A', body: 'Use <b> & "quotes".' }],
    })
    const html = toEmailHtml(doc)
    expect(html).toContain('A &amp; B &lt;live&gt;')
    expect(html).toContain('Q &amp; A')
    expect(html).toContain('Use &lt;b&gt; &amp; &quot;quotes&quot;.')
    // The escaped body must not leak a raw, unintended tag into the markup.
    expect(html).not.toContain('Use <b>')
  })

  it('splits a body on blank lines into separate <p> paragraphs', () => {
    const doc = makeDoc({
      sections: [{ id: 's1', title: 'Dek', body: 'First para.\n\nSecond para.' }],
    })
    const html = toEmailHtml(doc)
    expect(html).toContain('>First para.</p>')
    expect(html).toContain('>Second para.</p>')
  })

  it('excludes materials', () => {
    const html = toEmailHtml(
      makeDoc({ materials: [{ id: 'm1', title: 'Secret', sources: [], body: 'private research' }] }),
    )
    expect(html).not.toContain('private research')
  })
})

describe('toScriptWithSources', () => {
  const materials: MaterialItem[] = [
    { id: 'm1', title: 'The 2020 Report', sources: [{ id: 's1', text: 'https://example.com/report' }], body: 'Growth was 12%.' },
    { id: 'm2', title: 'Interview', sources: [], body: '' },
  ]
  /** A coarse Material↔Section link, the "used" the tree's note reads (ADR 0026). */
  const usedBy = (...materialIds: string[]) =>
    materialIds.map((materialId, index) => ({ id: `l${index}`, materialId, sectionId: 's1', createdAt: NOW }))

  it('is the manuscript markdown PLUS a trailing ## Sources list of the materials the writing uses', () => {
    const doc = makeDoc({ materials, links: usedBy('m1', 'm2') })
    const out = toScriptWithSources(doc)
    expect(out.startsWith(toMarkdown(doc))).toBe(true)
    expect(out).toContain('\n## Sources\n\n')
    expect(out).toContain('- **The 2020 Report** — https://example.com/report\n')
    expect(out).toContain('- **Interview**')
  })

  /**
   * ADR 0244 §7: the recipe's note says "Your notes on those sources are not in it.", and
   * the file used to write each material's whole body on its line, a 3,000-word paste as a
   * 3,000-word bullet. The body is never in the hand-off's sources.
   */
  it('credits a source by its title and where it came from, and never writes its body', () => {
    const doc = makeDoc({
      materials: [{ id: 'm1', title: 'Note', sources: [{ id: 's1', text: 'Archive, box 4' }], body: 'line one\n\nline   two' }],
      links: usedBy('m1'),
    })
    const out = toScriptWithSources(doc)
    expect(out).toContain('- **Note** — Archive, box 4')
    expect(out).not.toContain('line one')
    expect(out).not.toContain('line two')
  })

  /**
   * A bibliography lists "the citations in the document" (Zotero): a material the writing
   * does not use is not a source of it (`journeys/materials-at-the-hand-off.md`,
   * Differences row 3). The serializer used to list every material.
   */
  it('lists only the materials the writing uses, by a section link or an attached passage link', () => {
    const doc = makeDoc({
      materials: [
        ...materials,
        { id: 'm3', title: 'Quoted once', sources: [], body: 'The line the script quotes.' },
      ],
      links: usedBy('m1'),
      passageLinks: [
        {
          id: 'p1',
          createdAt: NOW,
          material: { id: 'pa1', materialId: 'm3', start: 4, end: 8, quote: 'line', prefix: 'The ', suffix: ' the script quotes.', state: 'attached' },
          manuscript: { id: 'pa2', sectionId: 's1', start: 0, end: 4, quote: 'Open', prefix: '', suffix: ' strong.', state: 'attached' },
        },
      ],
    })
    const out = toScriptWithSources(doc)
    expect(out).toContain('- **The 2020 Report**')
    expect(out).toContain('- **Quoted once**')
    expect(out).not.toContain('Interview')
  })

  it('omits empty parts of a source line and drops a used material with nothing to credit', () => {
    const doc = makeDoc({
      materials: [
        { id: 'm1', title: '', sources: [{ id: 's1', text: 'just-a-source.com' }], body: '' },
        { id: 'm2', title: '', sources: [], body: 'only a body' },
      ],
      links: usedBy('m1', 'm2'),
    })
    const out = toScriptWithSources(doc)
    expect(out).toContain('- just-a-source.com')
    // Only the one line with something to credit is present.
    expect(out.match(/^- /gm)?.length).toBe(1)
  })

  it('equals toMarkdown when the writing uses no material', () => {
    expect(toScriptWithSources(makeDoc({ materials }))).toBe(toMarkdown(makeDoc({ materials })))
  })

  it('equals toMarkdown when there are no materials (additive, nothing forced)', () => {
    const doc = makeDoc({ materials: [] })
    expect(toScriptWithSources(doc)).toBe(toMarkdown(doc))
    const noField = makeDoc()
    delete (noField as Partial<StudioDocument>).materials
    expect(toScriptWithSources(noField)).toBe(toMarkdown(noField))
  })

  it('keeps materials OUT of the plain .txt and .md exports (only script-sources includes them)', () => {
    const doc = makeDoc({ materials })
    expect(toPlainText(doc)).not.toContain('The 2020 Report')
    expect(toMarkdown(doc)).not.toContain('## Sources')
    expect(toMarkdown(doc)).not.toContain('The 2020 Report')
  })
})

describe('exportMenuEntries (format-aware Export menu)', () => {
  function makeFormat(shipPresets: string[]): Format {
    return {
      id: 'format.test',
      family: 'test',
      label: 'Test',
      lengthUnit: 'words',
      editorSurface: 'prose',
      structureTemplate: [],
      timelineLanes: ['sections'],
      previewLenses: [],
      shipPresets,
      repurposeTargets: [],
      methodTags: [],
    }
  }

  it('resolves a long-video format to autocue + a disabled captions row + the universals', () => {
    const entries = exportMenuEntries(
      makeFormat(['export.autocue', 'export.captions-srt', 'export.plaintext']),
    )
    expect(entries.map((e) => e.id)).toEqual([
      'export.autocue',
      'export.captions-srt',
      'export.plaintext',
      'export.markdown',
      'export.script-sources',
    ])
    const captions = entries.find((e) => e.id === 'export.captions-srt')
    expect(captions?.disabled).toBe(true)
    expect(captions?.preset).toBeUndefined()
    expect(captions?.label.toLowerCase()).toContain('later')
    // Every non-captions row is runnable (has a preset) and enabled.
    for (const e of entries) {
      if (e.id === 'export.captions-srt') continue
      expect(e.preset).toBe(e.id)
      expect(e.disabled).toBeFalsy()
    }
  })

  it('resolves a newsletter format to email-html + the universals (no captions)', () => {
    const entries = exportMenuEntries(makeFormat(['export.email-html', 'export.plaintext']))
    expect(entries.map((e) => e.id)).toEqual([
      'export.email-html',
      'export.plaintext',
      'export.markdown',
      'export.script-sources',
    ])
    expect(entries.every((e) => e.disabled !== true)).toBe(true)
  })

  it('never lists a universal preset twice even when shipPresets repeats it', () => {
    const entries = exportMenuEntries(makeFormat(['export.plaintext', 'export.markdown']))
    expect(entries.map((e) => e.id)).toEqual([
      'export.plaintext',
      'export.markdown',
      'export.script-sources',
    ])
  })

  it('ignores unknown/dangling shipPreset ids', () => {
    const entries = exportMenuEntries(makeFormat(['export.made-up', 'export.autocue']))
    expect(entries.map((e) => e.id)).toEqual([
      'export.autocue',
      'export.plaintext',
      'export.markdown',
      'export.script-sources',
    ])
  })

  it('offers just the universals when there is no format', () => {
    expect(exportMenuEntries(null).map((e) => e.id)).toEqual([
      'export.plaintext',
      'export.markdown',
      'export.script-sources',
    ])
    expect(exportMenuEntries(undefined).map((e) => e.id)).toEqual([
      'export.plaintext',
      'export.markdown',
      'export.script-sources',
    ])
  })
})

describe('escapeHtml', () => {
  it('escapes the five characters OWASP names for HTML element content', () => {
    expect(escapeHtml(`& < > " '`)).toBe('&amp; &lt; &gt; &quot; &#x27;')
  })

  it('leaves Arabic, emoji and ordinary punctuation alone', () => {
    expect(escapeHtml('لماذا انفجرت — 1) نعم 🎬')).toBe('لماذا انفجرت — 1) نعم 🎬')
  })

  it('escapes the ampersand first, so an escape is never double-escaped', () => {
    expect(escapeHtml('<b>&amp;</b>')).toBe('&lt;b&gt;&amp;amp;&lt;/b&gt;')
  })
})

/* ---- PDF + Word: the manuscript as blocks, and the two new presets (ADR 0143) ---- */

const AR_TITLE = 'لماذا انفجرت بيروت'
const AR_BODY = 'هذه هي القصة الكاملة لما حدث في ذلك اليوم.'

describe('manuscriptBlocks — the one shape both new destinations render (ADR 0143)', () => {
  it('walks the document in reading order: title, then each section title and its paragraphs', () => {
    const doc = makeDoc({
      title: 'Beirut',
      sections: [
        { id: 's1', title: 'Hook', body: 'Open strong.\n\nThen keep going.' },
        { id: 's2', title: 'CTA', body: 'Subscribe now.' },
      ],
    })
    expect(manuscriptBlocks(doc).map((block) => [block.kind, block.text])).toEqual([
      ['title', 'Beirut'],
      ['section-title', 'Hook'],
      ['paragraph', 'Open strong.'],
      ['paragraph', 'Then keep going.'],
      ['section-title', 'CTA'],
      ['paragraph', 'Subscribe now.'],
    ])
  })

  it('skips an empty title and an empty section, exactly as toPlainText does', () => {
    const doc = makeDoc({
      title: '   ',
      sections: [
        { id: 's1', title: '', body: '' },
        { id: 's2', title: 'Only a title', body: '   ' },
      ],
    })
    expect(manuscriptBlocks(doc).map((block) => block.kind)).toEqual(['section-title'])
  })

  it('carries a held beat as its own cue block, after the section it belongs to', () => {
    const doc = makeDoc({
      sections: [{ id: 's1', title: 'Hook', body: 'Words.' }],
      heldBeats: [
        { id: 'h1', sectionId: 's1', durationSeconds: 3, intention: 'let it land', createdAt: NOW },
      ],
    })
    const blocks = manuscriptBlocks(doc)
    const cue = blocks.find((block) => block.kind === 'cue')
    expect(cue?.text).toContain('HELD IN THIS SECTION')
    expect(blocks.indexOf(cue!)).toBeGreaterThan(
      blocks.findIndex((block) => block.text === 'Words.'),
    )
  })

  it('keeps the writer’s own formatting as runs, never as characters in the text', () => {
    const doc = makeDoc({
      sections: [
        { id: 's1', title: '', body: 'Say it loud.', marks: [{ kind: 'bold', start: 4, end: 8 }] },
      ],
    })
    const paragraph = manuscriptBlocks(doc).find((block) => block.kind === 'paragraph')
    expect(paragraph?.text).toBe('Say it loud.')
    expect(paragraph?.runs.map((run) => [run.text, run.marks.map((mark) => mark.kind)])).toEqual([
      ['Say ', []],
      ['it l', ['bold']],
      ['oud.', []],
    ])
  })
})

describe('manuscriptBlocks — direction is decided per block, not per document', () => {
  it('an English script is left-to-right throughout', () => {
    expect(manuscriptBlocks(makeDoc()).every((block) => !block.rtl)).toBe(true)
  })

  it('an Arabic script is right-to-left throughout', () => {
    const doc = makeDoc({ title: AR_TITLE, sections: [{ id: 's1', title: 'المقدمة', body: AR_BODY }] })
    expect(manuscriptBlocks(doc).every((block) => block.rtl)).toBe(true)
  })

  it('an English paragraph inside an Arabic script stays left-to-right', () => {
    const doc = makeDoc({
      title: AR_TITLE,
      sections: [
        { id: 's1', title: 'المقدمة', body: `${AR_BODY}\n\nA quote in English, kept as written.` },
      ],
    })
    const blocks = manuscriptBlocks(doc)
    expect(blocks.map((block) => block.rtl)).toEqual([true, true, true, false])
  })

  it('a block with no letters at all inherits the document’s own direction rather than guessing', () => {
    const doc = makeDoc({
      title: AR_TITLE,
      sections: [{ id: 's1', title: '2026', body: AR_BODY }],
    })
    const heading = manuscriptBlocks(doc).find((block) => block.text === '2026')
    expect(heading?.rtl).toBe(true)
  })
})

/* ---- The note that travels into the Word file and the PDF (ADR 0209) ---- */

const NOTED = makeDoc({
  title: 'Beirut',
  sections: [
    { id: 's1', title: 'Hook', body: 'Open strong.', handoffNote: 'Runs above the fold.' },
    { id: 's2', title: 'CTA', body: 'Subscribe now.' },
  ],
})
const NOTES = { sectionNote: { label: 'Notes' } }

describe('manuscriptBlocks — the note goes out only when the recipe declares it (ADR 0209)', () => {
  it('prints nothing at all when no note is declared, however many notes the document holds', () => {
    expect(manuscriptBlocks(NOTED).some((block) => block.kind === 'note')).toBe(false)
  })

  it('is byte for byte the old export for a production kind whose recipe declares no note', () => {
    const stripped = makeDoc({
      title: 'Beirut',
      sections: [
        { id: 's1', title: 'Hook', body: 'Open strong.' },
        { id: 's2', title: 'CTA', body: 'Subscribe now.' },
      ],
    })
    expect(manuscriptBlocks(NOTED)).toEqual(manuscriptBlocks(stripped))
    expect(manuscriptPrintHtml(NOTED)).toBe(manuscriptPrintHtml(stripped))
  })

  it('puts the note after the copy it belongs to, in the deck’s own words', () => {
    expect(manuscriptBlocks(NOTED, NOTES).map((block) => [block.kind, block.text])).toEqual([
      ['title', 'Beirut'],
      ['section-title', 'Hook'],
      ['paragraph', 'Open strong.'],
      ['note', 'Notes: Runs above the fold.'],
      ['section-title', 'CTA'],
      ['paragraph', 'Subscribe now.'],
    ])
  })

  it('says the same words the deck says, so the two files cannot disagree', () => {
    const note = manuscriptBlocks(NOTED, NOTES).find((block) => block.kind === 'note')
    expect(toMarkdown(NOTED, NOTES)).toContain(note?.text)
  })

  it('comes after the held-beat cues, the last thing in its section', () => {
    const doc = makeDoc({
      sections: [{ id: 's1', title: 'Hook', body: 'Words.', handoffNote: 'Keep it short.' }],
      heldBeats: [
        { id: 'h1', sectionId: 's1', durationSeconds: 3, intention: 'let it land', createdAt: NOW },
      ],
    })
    const kinds = manuscriptBlocks(doc, NOTES).map((block) => block.kind)
    expect(kinds.slice(-2)).toEqual(['cue', 'note'])
  })

  it('marks the label bold and leaves the writer’s own words unmarked', () => {
    const note = manuscriptBlocks(NOTED, NOTES).find((block) => block.kind === 'note')
    expect(note?.runs).toEqual([
      { text: 'Notes: ', marks: [{ kind: 'bold', start: 0, end: 7 }] },
      { text: 'Runs above the fold.', marks: [] },
    ])
  })

  it('skips a section whose note is only whitespace, and one with no note at all', () => {
    const doc = makeDoc({
      sections: [
        { id: 's1', title: 'Hook', body: 'Words.', handoffNote: '   ' },
        { id: 's2', title: 'CTA', body: 'More words.' },
      ],
    })
    expect(manuscriptBlocks(doc, NOTES).some((block) => block.kind === 'note')).toBe(false)
  })

  it('reads the direction off the writer’s own note, not the English label in front of it', () => {
    const doc = makeDoc({
      title: 'Beirut',
      sections: [{ id: 's1', title: 'Hook', body: 'Open strong.', handoffNote: AR_BODY }],
    })
    const note = manuscriptBlocks(doc, NOTES).find((block) => block.kind === 'note')
    expect(note?.rtl).toBe(true)
    expect(manuscriptBlocks(doc, NOTES).find((b) => b.kind === 'paragraph')?.rtl).toBe(false)
  })
})

describe('manuscriptPrintHtml — the note on paper (ADR 0209)', () => {
  it('prints it as its own paragraph, labelled, in the block’s own direction', () => {
    expect(manuscriptPrintHtml(NOTED, NOTES)).toContain(
      '<p class="pr-note" dir="ltr"><strong>Notes: </strong>Runs above the fold.</p>',
    )
  })

  it('prints an Arabic note right-to-left', () => {
    const doc = makeDoc({
      title: AR_TITLE,
      sections: [{ id: 's1', title: 'المقدمة', body: AR_BODY, handoffNote: AR_BODY }],
    })
    expect(manuscriptPrintHtml(doc, NOTES)).toContain(
      `<p class="pr-note" dir="rtl" lang="ar"><strong>Notes: </strong>${AR_BODY}</p>`,
    )
  })

  it('escapes a note exactly as it escapes everything else it hands somebody', () => {
    const doc = makeDoc({
      sections: [{ id: 's1', title: 'Hook', body: 'Words.', handoffNote: '<script>alert(1)</script>' }],
    })
    const html = manuscriptPrintHtml(doc, NOTES)
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(html).not.toContain('<script>')
  })
})

describe('manuscriptPrintHtml — the print sheet’s own body (ADR 0143)', () => {
  it('gives each block kind its own element, class and explicit direction', () => {
    const doc = makeDoc({ title: 'Beirut', sections: [{ id: 's1', title: 'Hook', body: 'Words.' }] })
    expect(manuscriptPrintHtml(doc)).toBe(
      [
        '<h1 class="pr-title" dir="ltr">Beirut</h1>',
        '<h2 class="pr-section" dir="ltr">Hook</h2>',
        '<p class="pr-line" dir="ltr">Words.</p>',
      ].join('\n'),
    )
  })

  it('states dir="rtl" on an Arabic block, so the page needs no new RTL mechanism', () => {
    const doc = makeDoc({ title: AR_TITLE, sections: [] })
    expect(manuscriptPrintHtml(doc)).toBe(`<h1 class="pr-title" dir="rtl" lang="ar">${AR_TITLE}</h1>`)
  })

  it('escapes the writer’s own characters, so the string is safe to set as innerHTML', () => {
    const doc = makeDoc({ title: '<script>alert(1)</script>', sections: [] })
    expect(manuscriptPrintHtml(doc)).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(manuscriptPrintHtml(doc)).not.toContain('<script>')
  })

  it('draws a mark as the same markup and the same colour the email export uses', () => {
    const doc = makeDoc({
      title: '',
      sections: [
        {
          id: 's1',
          title: '',
          body: 'Loud and yellow.',
          marks: [
            { kind: 'bold', start: 0, end: 4 },
            { kind: 'highlight', start: 9, end: 15, value: 'yellow' },
          ],
        },
      ],
    })
    const html = manuscriptPrintHtml(doc)
    expect(html).toContain('<strong>Loud</strong>')
    expect(html).toContain(`background-color:${MARK_HIGHLIGHT_HEX.yellow};`)
  })

  it('writes a highlight with its own text ink, and a Text colour word inside it takes that ink', () => {
    // ADR 0087, 2026-09-25 addendum: the fill is solid, so the words on it are drawn in
    // the ink made for it. An inline colour on the inner span would otherwise win.
    const doc = makeDoc({
      title: '',
      sections: [
        {
          id: 's1',
          title: '',
          body: 'Lit red, plain red.',
          marks: [
            { kind: 'highlight', start: 0, end: 7, value: 'green' },
            { kind: 'color', start: 4, end: 7, value: 'red' },
            { kind: 'color', start: 15, end: 18, value: 'red' },
          ],
        },
      ],
    })
    const html = manuscriptPrintHtml(doc)
    expect(html).toContain(`background-color:${MARK_HIGHLIGHT_HEX.green};color:${MARK_HIGHLIGHT_INK_HEX};`)
    // Inside the highlight the colour mark keeps its class and takes the highlight's ink…
    expect(html).toContain(`<span class="w-mark-color-red" style="color:${MARK_HIGHLIGHT_INK_HEX};">red</span>`)
    // …and outside one it keeps the writer's own colour.
    expect(html).toContain(`<span class="w-mark-color-red" style="color:${MARK_TEXT_COLOR_HEX.red};">red</span>`)
    expect(toEmailHtml(doc)).toContain(`style="color:${MARK_HIGHLIGHT_INK_HEX};">red</span>`)
  })

  it('keeps a soft line break inside a paragraph as a <br>, as the email export does', () => {
    const doc = makeDoc({ title: '', sections: [{ id: 's1', title: '', body: 'One\nTwo' }] })
    expect(manuscriptPrintHtml(doc)).toBe('<p class="pr-line" dir="ltr">One<br>Two</p>')
  })
})

describe('toEmailHtml — direction (an Arabic newsletter opens right-to-left, not English/LTR)', () => {
  it('an English document is <html lang="en" dir="ltr">, and every block carries dir="ltr"', () => {
    const html = toEmailHtml(makeDoc())
    expect(html).toContain('<html lang="en" dir="ltr">')
    expect(html).toContain('dir="ltr">My Great Piece</h1>')
    expect(html).toContain('dir="ltr">Hook</h2>')
    expect(html).toContain('dir="ltr">Open strong.</p>')
  })

  it('an Arabic document is <html lang="ar" dir="rtl">, and every block carries dir="rtl"', () => {
    const doc = makeDoc({ title: AR_TITLE, sections: [{ id: 's1', title: 'المقدمة', body: AR_BODY }] })
    const html = toEmailHtml(doc)
    expect(html).toContain('<html lang="ar" dir="rtl">')
    expect(html).toContain(`dir="rtl">${AR_TITLE}</h1>`)
    expect(html).toContain('dir="rtl">المقدمة</h2>')
    expect(html).toContain(`dir="rtl">${AR_BODY}</p>`)
  })

  it('a mixed document keeps each block’s own direction, English paragraph included', () => {
    const doc = makeDoc({
      title: AR_TITLE,
      sections: [
        { id: 's1', title: 'المقدمة', body: `${AR_BODY}\n\nA quote in English, kept as written.` },
      ],
    })
    const html = toEmailHtml(doc)
    // The document as a whole is predominantly Arabic (the section body's Arabic share
    // exceeds 0.5), so the page itself opens right-to-left …
    expect(html).toContain('<html lang="ar" dir="rtl">')
    expect(html).toContain(`dir="rtl">${AR_TITLE}</h1>`)
    expect(html).toContain('dir="rtl">المقدمة</h2>')
    expect(html).toContain(`dir="rtl">${AR_BODY}</p>`)
    // … but the English quotation stays left-to-right, exactly as `manuscriptBlocks` reads it.
    expect(html).toContain('dir="ltr" lang="en">A quote in English, kept as written.</p>')
  })

  it('an Arabic paragraph that opens on a digit stays dir="rtl" rather than flipping', () => {
    const doc = makeDoc({
      title: AR_TITLE,
      sections: [{ id: 's1', title: 'المقدمة', body: `2026 ${AR_BODY}` }],
    })
    expect(toEmailHtml(doc)).toContain(`dir="rtl">2026 ${AR_BODY}</p>`)
  })

  it('an Arabic paragraph that opens on a Latin brand name stays dir="rtl" rather than flipping', () => {
    const doc = makeDoc({
      title: AR_TITLE,
      sections: [{ id: 's1', title: 'المقدمة', body: `Netflix ${AR_BODY}` }],
    })
    expect(toEmailHtml(doc)).toContain(`dir="rtl">Netflix ${AR_BODY}</p>`)
  })

  it('a writer’s own paragraph-direction override wins over the share reading, same as manuscriptBlocks', () => {
    const doc = makeDoc({
      sections: [
        {
          id: 's1',
          title: 'Hook',
          body: AR_BODY,
          paragraphDirections: [{ start: 0, end: AR_BODY.length, dir: 'ltr' }],
        },
      ],
    })
    expect(toEmailHtml(doc)).toContain(`dir="ltr">${AR_BODY}</p>`)
  })
})

describe('the PDF and Word presets are DATA at the one shipped seam (ADR 0143)', () => {
  it('PDF goes out through the print dialog — a route, not a serializer', () => {
    expect(exportPresetFacts('export.pdf')).toEqual({
      extension: 'pdf',
      mime: 'application/pdf',
      label: 'PDF (.pdf)',
      route: 'print',
    })
    expect(isTextExportPreset('export.pdf')).toBe(false)
  })

  it('Word goes out as real OOXML bytes, encoded outside core', () => {
    expect(exportPresetFacts('export.docx')).toEqual({
      extension: 'docx',
      mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      label: 'Microsoft Word (.docx)',
      route: 'docx',
    })
    expect(isTextExportPreset('export.docx')).toBe(false)
  })

  it('every preset that ever produced a string still says so', () => {
    for (const preset of [
      'export.plaintext',
      'export.markdown',
      'export.autocue',
      'export.email-html',
      'export.script-sources',
    ] as const) {
      expect(isTextExportPreset(preset)).toBe(true)
      expect(exportPresetFacts(preset).route).toBe('text')
    }
  })

  it('names the two new files exactly as every other single-file export is named', () => {
    const doc = makeDoc()
    expect(exportFilename(doc, 'export.pdf')).toBe('my-great-piece.pdf')
    expect(exportFilename(doc, 'export.docx')).toBe('my-great-piece.docx')
    expect(exportFilename(doc, 'export.markdown')).toBe('my-great-piece.md')
  })

  it('refuses to be serialized as text, so a wrong route fails loudly rather than silently', () => {
    // The type already forbids this; the cast is what a JavaScript caller could do.
    expect(() =>
      exportDocument(makeDoc(), 'export.docx' as unknown as Parameters<typeof exportDocument>[1]),
    ).toThrow(/does not produce text/)
  })

  it('reaches the Export menu only through a Format that declares it', () => {
    const format = (shipPresets: string[]): Format => ({
      id: 'format.test',
      family: 'test',
      label: 'Test',
      lengthUnit: 'words',
      editorSurface: 'prose',
      structureTemplate: [],
      timelineLanes: ['sections'],
      previewLenses: [],
      shipPresets,
      repurposeTargets: [],
      methodTags: [],
    })
    const withThem = exportMenuEntries(format(['export.docx', 'export.pdf']))
    expect(withThem.slice(0, 2).map((entry) => entry.id)).toEqual(['export.docx', 'export.pdf'])
    expect(withThem[0]?.label).toBe('Microsoft Word (.docx)')

    const withoutThem = exportMenuEntries(format(['export.plaintext']))
    expect(withoutThem.map((entry) => entry.id)).not.toContain('export.pdf')
    expect(withoutThem.map((entry) => entry.id)).not.toContain('export.docx')
  })
})
