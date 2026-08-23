import { describe, expect, it } from 'vitest'
import {
  autocueBlocks,
  escapeHtml,
  exportDocument,
  exportMenuEntries,
  toAutocue,
  toEmailHtml,
  toMarkdown,
  toPlainText,
  toScriptWithSources,
} from './export'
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
    const cue = '[HELD IN THIS SECTION — 4 sec — دعها تتنفس]'
    expect(toPlainText(doc)).toContain(cue)
    expect(toMarkdown(doc)).toContain(cue)
    expect(toAutocue(doc)).toContain(cue)
    expect(toEmailHtml(doc)).toContain(cue)
    expect(toScriptWithSources(doc)).toContain(cue)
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
          { id: 'm1', title: 'Secret', source: '', body: 'private research: do not export this' },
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
      materials: [{ id: 'm1', title: 'Study', source: 'example.com', body: 'A finding.' }],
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
      makeDoc({ materials: [{ id: 'm1', title: 'Secret', source: '', body: 'private research' }] }),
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
      makeDoc({ materials: [{ id: 'm1', title: 'Secret', source: '', body: 'private research' }] }),
    )
    expect(html).not.toContain('private research')
  })
})

describe('toScriptWithSources', () => {
  const materials: MaterialItem[] = [
    { id: 'm1', title: 'The 2020 Report', source: 'https://example.com/report', body: 'Growth was 12%.' },
    { id: 'm2', title: 'Interview', source: '', body: '' },
  ]

  it('is the manuscript markdown PLUS a trailing ## Sources list built from materials', () => {
    const doc = makeDoc({ materials })
    const out = toScriptWithSources(doc)
    expect(out.startsWith(toMarkdown(doc))).toBe(true)
    expect(out).toContain('\n## Sources\n\n')
    expect(out).toContain('- **The 2020 Report** — https://example.com/report — Growth was 12%.')
    expect(out).toContain('- **Interview**')
  })

  it('omits empty parts of a source line and drops a wholly-empty material', () => {
    const doc = makeDoc({
      materials: [
        { id: 'm1', title: '', source: 'just-a-source.com', body: '' },
        { id: 'm2', title: '', source: '', body: '' },
      ],
    })
    const out = toScriptWithSources(doc)
    expect(out).toContain('- just-a-source.com')
    // Only the one non-empty source line is present.
    expect(out.match(/^- /gm)?.length).toBe(1)
  })

  it('collapses newlines/whitespace inside a source body onto one bullet line', () => {
    const doc = makeDoc({
      materials: [{ id: 'm1', title: 'Note', source: '', body: 'line one\n\nline   two' }],
    })
    expect(toScriptWithSources(doc)).toContain('- **Note** — line one line two')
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
