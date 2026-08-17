/**
 * The manuscript shape, checked (ADR 0014 stage 1). These tests pin the two things the
 * rest of the studio leans on: the document really is `title + sections of heading and
 * paragraphs`, and a section's id survives as a node attribute.
 */
import { describe, expect, it } from 'vitest'
import { DOMSerializer, type Fragment, type Node as PMNode } from 'prosemirror-model'
import { attrString, canvasSchema, PARAGRAPH_BREAK } from './schema'

const { nodes } = canvasSchema

const heading = (text: string, marker = '') =>
  nodes.heading.create({ marker }, text ? canvasSchema.text(text) : null)
const para = (text: string) => nodes.paragraph.create(null, text ? canvasSchema.text(text) : null)

function renderToHtml(node: PMNode): string {
  const host = document.createElement('div')
  host.appendChild(DOMSerializer.fromSchema(canvasSchema).serializeNode(node))
  return host.innerHTML
}

/** The top `doc` node has no DOM of its own — the view renders its CONTENT. */
function renderFragmentToHtml(fragment: Fragment): string {
  const host = document.createElement('div')
  host.appendChild(DOMSerializer.fromSchema(canvasSchema).serializeFragment(fragment))
  return host.innerHTML
}

describe('canvas schema', () => {
  it('describes a document as one title followed by sections', () => {
    expect(nodes.doc.spec.content).toBe('title section+')
    expect(nodes.section.spec.content).toBe('heading paragraph+')
  })

  it('keeps a section id and role as node attributes', () => {
    const section = nodes.section.create({ id: 'sec-1', role: 'hook' }, [heading('Hook'), para('')])
    expect(attrString(section, 'id')).toBe('sec-1')
    expect(attrString(section, 'role')).toBe('hook')
  })

  it('defaults a paragraph separator to one blank line', () => {
    expect(attrString(para('x'), 'sep')).toBe(PARAGRAPH_BREAK)
  })

  it('refuses a section without a heading — the shape is the guard', () => {
    expect(() => nodes.section.createChecked({ id: 'x' }, [para('body')])).toThrow()
  })

  it('renders the section id into the DOM, so the binder can still find it', () => {
    const section = nodes.section.create({ id: 'sec-42' }, [heading('Cold open'), para('Words.')])
    expect(renderToHtml(section)).toContain('data-section-id="sec-42"')
  })

  it('marks every text node dir="auto", so Arabic flows right-to-left on its own', () => {
    const html = renderFragmentToHtml(
      nodes.doc.create(null, [
        nodes.title.create(null, canvasSchema.text('عنوان')),
        nodes.section.create({ id: 's' }, [heading('مشهد'), para('نص عربي')]),
      ]).content,
    )
    expect(html).toContain('<h1 class="pc-title" dir="auto">')
    expect(html).toContain('<span class="pc-heading-text" dir="auto">')
    expect(html).toContain('<p class="pc-para" dir="auto">')
  })

  it('prints the scene marker beside the heading, and nothing when there is none', () => {
    const html = renderToHtml(heading('The turn', 'HOOK'))
    expect(html).toContain('class="pc-marker"')
    expect(html).toContain('>HOOK</button>')
    expect(renderToHtml(heading('The turn'))).not.toContain('pc-marker')
  })

  it('makes the marker a real button — the way in to the section\'s role (N1)', () => {
    const html = renderToHtml(heading('The Reveal', 'PAYOFF BEAT'))
    expect(html).toContain('<button')
    expect(html).toContain('contenteditable="false"')
    // Off the Tab path through the writing, and named for what pressing it does.
    expect(html).toContain('tabindex="-1"')
    expect(html).toContain('aria-label="PAYOFF BEAT — change this section')
  })
})
