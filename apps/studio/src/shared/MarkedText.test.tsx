import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { type TextMark } from '@katib/core'
import { MarkedText } from './MarkedText'

const render = (text: string, marks: readonly TextMark[]) =>
  renderToStaticMarkup(<MarkedText text={text} marks={marks} />)

describe('MarkedText draws the writer’s formatting with semantic elements', () => {
  /**
   * Accessibility audit finding — every mark kind rendered as a `<span>`, so bold and
   * italic text (a real semantic distinction, not just a style) was invisible to a
   * screen reader everywhere this component is used: the prompter and every read-only
   * preview. `runsToHtml` (the exported HTML file) already got this right; the fix
   * reuses its exact per-kind decision (`markSemanticTag`) rather than a second guess.
   */
  it('renders bold as <strong>, not a styled span', () => {
    const html = render('bold word', [{ kind: 'bold', start: 0, end: 4 }])
    expect(html).toContain('<strong>bold</strong>')
    expect(html).not.toContain('span')
  })

  it('renders italic as <em>, underline as <u>, strikethrough as <s>', () => {
    expect(render('slanted', [{ kind: 'italic', start: 0, end: 7 }])).toBe('<em>slanted</em>')
    expect(render('lined', [{ kind: 'underline', start: 0, end: 5 }])).toBe('<u>lined</u>')
    // `<s>`, never `<del>`: a strikethrough mark strikes text that is still present, not
    // a tracked deletion (ADR 0035 addendum).
    expect(render('struck', [{ kind: 'strikethrough', start: 0, end: 6 }])).toBe('<s>struck</s>')
  })

  it('still renders highlight and colour as a named-class span, never a raw style', () => {
    const html = render('green', [{ kind: 'highlight', start: 0, end: 5, value: 'green' }])
    expect(html).toBe('<span class="w-mark-highlight-green">green</span>')
  })

  it('nests a value-carrying span inside a semantic element for overlapping marks', () => {
    const html = render('both', [
      { kind: 'bold', start: 0, end: 4 },
      { kind: 'highlight', start: 0, end: 4, value: 'blue' },
    ])
    expect(html).toBe('<strong><span class="w-mark-highlight-blue">both</span></strong>')
  })

  it('returns the plain string untouched when there are no marks', () => {
    expect(render('plain text', [])).toBe('plain text')
  })
})
