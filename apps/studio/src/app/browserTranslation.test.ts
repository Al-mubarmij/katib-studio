/**
 * A browser's page translation is kept off the studio (blindspots 2026-10-09, finding 2).
 *
 * Translation swaps each text node for `<font>` elements. React then acts on nodes that
 * have left the page (facebook/react#11538), and ProseMirror reads a rewritten page as
 * typing, so the translated words would become the writer's document. Two things hold it
 * off, and this file pins both by reading what ships:
 *
 *  - `index.html` carries the three marks browsers read: the HTML standard's
 *    `translate="no"`, and Google's `notranslate` class and `google` meta.
 *  - the page ProseMirror builds from the studio's own attributes is `translate="no"`
 *    (ProseMirror's default since prosemirror-view 1.19.0, which an `attributes` prop can
 *    override), with the browser's spelling check left as the browser has it.
 *
 * The real-browser half is `e2e/browserTranslation.spec.ts`.
 */
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, it } from 'vitest'
import { Schema } from 'prosemirror-model'
import { EditorState } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { CANVAS_EDITOR_ATTRIBUTES } from '../pages/editor/canvas/useProseCanvas'

const HERE = dirname(fileURLToPath(import.meta.url))
const indexHtml = readFileSync(resolve(HERE, '../../index.html'), 'utf8')

let view: EditorView | null = null
afterEach(() => {
  view?.destroy()
  view = null
})

describe('a browser is told not to translate the studio', () => {
  it('index.html carries the attribute, the class and the meta', () => {
    const html = indexHtml.match(/<html\b[^>]*>/)?.[0] ?? ''
    expect(html).toMatch(/\stranslate="no"/)
    expect(html).toMatch(/\sclass="(?:[^"]*\s)?notranslate(?:\s[^"]*)?"/)
    expect(indexHtml).toMatch(/<meta name="google" content="notranslate" \/>/)
  })

  it('the page the writer types on is marked too, and its spelling check is the browser’s own', () => {
    const schema = new Schema({ nodes: { doc: { content: 'text*' }, text: {} } })
    const mount = document.createElement('div')
    document.body.append(mount)
    view = new EditorView(mount, {
      state: EditorState.create({ schema }),
      attributes: { ...CANVAS_EDITOR_ATTRIBUTES },
    })
    expect(view.dom.getAttribute('translate')).toBe('no')
    expect(view.dom.hasAttribute('spellcheck')).toBe(false)
    mount.remove()
  })
})
