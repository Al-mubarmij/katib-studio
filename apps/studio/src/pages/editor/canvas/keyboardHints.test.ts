/**
 * Mobile virtual-keyboard input hints on the manuscript root (ADR 0110 Phase 6a, AC-4.5).
 *
 * The studio hands ProseMirror an `attributes` object for the contenteditable editable node
 * (`CANVAS_EDITOR_ATTRIBUTES`). Phase 6a adds two hints there — `autocapitalize="sentences"`
 * and `enterkeyhint="enter"` — which, per MDN, shape ONLY on-screen keyboards and voice
 * input; a desktop physical keyboard ignores both, so desktop typing is untouched by
 * construction. This guard pins two things: (1) the exact value the app uses carries the
 * mobile hints while PRESERVING the pre-existing class/aria-label, and (2) `spellcheck`/
 * `autocorrect` are NOT set here — those DO change desktop rendering, so their absence is
 * the desktop-untouched guarantee for this surface. A real EditorView mount then confirms
 * ProseMirror actually writes the object onto the editable DOM node.
 */
import { Schema } from 'prosemirror-model'
import { EditorState } from 'prosemirror-state'
import { EditorView } from 'prosemirror-view'
import { afterEach, describe, expect, it } from 'vitest'
import { CANVAS_EDITOR_ATTRIBUTES } from './useProseCanvas'

let view: EditorView | null = null
afterEach(() => {
  view?.destroy()
  view = null
})

describe('the manuscript root carries prose virtual-keyboard hints (AC-4.5)', () => {
  it('sets the two mobile-only hints and keeps the studio’s own class/label', () => {
    expect(CANVAS_EDITOR_ATTRIBUTES.autocapitalize).toBe('sentences')
    expect(CANVAS_EDITOR_ATTRIBUTES.enterkeyhint).toBe('enter')
    // Positive controls: the hints are ADDED, not a replacement of what was already there.
    expect(CANVAS_EDITOR_ATTRIBUTES.class).toBe('pc-editor')
    expect(CANVAS_EDITOR_ATTRIBUTES['aria-label']).toBe('Manuscript')
  })

  it('does NOT touch spellcheck/autocorrect — the desktop-untouched guarantee for this surface', () => {
    // Setting either WOULD change desktop rendering/behaviour (unlike the two hints above,
    // which are virtual-keyboard-only). Their absence here is deliberate and load-bearing.
    expect('spellcheck' in CANVAS_EDITOR_ATTRIBUTES).toBe(false)
    expect('autocorrect' in CANVAS_EDITOR_ATTRIBUTES).toBe(false)
  })

  it('ProseMirror writes the hints onto the editable DOM node', () => {
    // A minimal schema is enough — attribute application is schema-independent; the point
    // is that the studio's real attributes object reaches `view.dom` (the contenteditable).
    const schema = new Schema({ nodes: { doc: { content: 'text*' }, text: {} } })
    const mount = document.createElement('div')
    document.body.append(mount)
    view = new EditorView(mount, {
      state: EditorState.create({ schema }),
      attributes: { ...CANVAS_EDITOR_ATTRIBUTES },
    })
    expect(view.dom.getAttribute('autocapitalize')).toBe('sentences')
    expect(view.dom.getAttribute('enterkeyhint')).toBe('enter')
    expect(view.dom.getAttribute('aria-label')).toBe('Manuscript')
    expect(view.dom.classList.contains('pc-editor')).toBe(true)
    // The two desktop-affecting attributes are not written by us.
    expect(view.dom.hasAttribute('spellcheck')).toBe(false)
    expect(view.dom.hasAttribute('autocorrect')).toBe(false)
    mount.remove()
  })
})
