import { describe, expect, it } from 'vitest'
import { exportDocument, toMarkdown, toPlainText } from './export'
import { type Section, type StudioDocument } from './document'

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
  it('returns .txt / text/plain content matching toPlainText for format "text"', () => {
    const doc = makeDoc()
    const file = exportDocument(doc, 'text')
    expect(file.mime).toBe('text/plain')
    expect(file.filename).toBe('my-great-piece.txt')
    expect(file.content).toBe(toPlainText(doc))
  })

  it('returns .md / text/markdown content matching toMarkdown for format "markdown"', () => {
    const doc = makeDoc()
    const file = exportDocument(doc, 'markdown')
    expect(file.mime).toBe('text/markdown')
    expect(file.filename).toBe('my-great-piece.md')
    expect(file.content).toBe(toMarkdown(doc))
  })

  it('slugifies the title: lowercase, spaces collapsed to single hyphens', () => {
    const doc = makeDoc({ title: '  My   Great    Piece  ' })
    expect(exportDocument(doc, 'text').filename).toBe('my-great-piece.txt')
  })

  it('strips unsafe/punctuation characters out of the filename', () => {
    const doc = makeDoc({ title: 'Episode #3: The "Big" Reveal! (Draft)' })
    expect(exportDocument(doc, 'text').filename).toBe('episode-3-the-big-reveal-draft.txt')
  })

  it('falls back to "untitled" when the title is empty', () => {
    const doc = makeDoc({ title: '' })
    expect(exportDocument(doc, 'text').filename).toBe('untitled.txt')
  })

  it('falls back to "untitled" when the title is whitespace-only', () => {
    const doc = makeDoc({ title: '   \n\t  ' })
    expect(exportDocument(doc, 'markdown').filename).toBe('untitled.md')
  })

  it('falls back to "untitled" when the title has no safe characters left after stripping', () => {
    const doc = makeDoc({ title: '!!! ??? *** ///' })
    expect(exportDocument(doc, 'text').filename).toBe('untitled.txt')
  })

  it('is deterministic (same input yields identical output every call)', () => {
    const doc = makeDoc()
    expect(exportDocument(doc, 'text')).toEqual(exportDocument(doc, 'text'))
    expect(exportDocument(doc, 'markdown')).toEqual(exportDocument(doc, 'markdown'))
  })
})
