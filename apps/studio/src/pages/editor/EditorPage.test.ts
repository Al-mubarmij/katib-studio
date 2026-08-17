import { describe, expect, it } from 'vitest'
import { isCurrentPassageTarget, parseSavedLayout } from './EditorPage'
import { createDocument } from '@katib/core'
import { listFormats } from '@katib/packs'

describe('saved workspace compatibility', () => {
  it('accepts the old binder and preview fields while restoring only the live layout', () => {
    const restored = parseSavedLayout({
      showBinder: false,
      showProperties: true,
      showShelf: true,
      leftWidth: 250,
      rightWidth: 340,
      shelfHeight: 220,
      // The Navigator's four tabs became one tree plus two panels (ADR 0023). A layout
      // saved by an older build still names a TAB, and it must be read forward.
      navigatorTab: 'materials',
      propertiesTab: 'history',
      shelfTab: 'rhythm',
      previewCanvas: false,
    })

    expect(restored).toEqual({
      showNavigator: false,
      showProperties: true,
      showShelf: true,
      leftWidth: 250,
      rightWidth: 340,
      shelfHeight: 220,
      navigatorPanel: 'materials',
      propertiesTab: 'history',
      shelfTab: 'rhythm',
      // A layout saved before View ▸ Editor width existed simply has no width in it, so
      // it reads as the studied default rather than being thrown away (N1) — the same
      // read-forward rule the shelf and the tabs already had.
      editorWidth: 'standard',
    })
    expect(restored).not.toHaveProperty('previewCanvas')
  })

  it('carries the writer\'s chosen editor width, and refuses one it does not have', () => {
    const base = {
      showProperties: true,
      leftWidth: 250,
      rightWidth: 340,
      shelfHeight: 220,
      propertiesTab: 'inspector',
      shelfTab: 'findings',
    }
    expect(parseSavedLayout({ ...base, editorWidth: 'wide' })?.editorWidth).toBe('wide')
    expect(parseSavedLayout({ ...base, editorWidth: 'full' })?.editorWidth).toBe('full')
    expect(parseSavedLayout({ ...base, editorWidth: 'enormous' })?.editorWidth).toBe('standard')
  })
})

describe('pending passage target validity', () => {
  it('invalidates a target when its owner disappears or its exact manuscript words change', () => {
    const document = createDocument(listFormats()[0]!, { id: 'doc' })
    document.sections[0]!.body = 'before rainfall after'
    const target = { sectionId: document.sections[0]!.id, start: 7, end: 15, quote: 'rainfall' }
    expect(isCurrentPassageTarget(document, target)).toBe(true)

    const edited = structuredClone(document)
    edited.sections[0]!.body = 'before snowfall after'
    expect(isCurrentPassageTarget(edited, target)).toBe(false)

    const removed = { ...document, sections: document.sections.slice(1) }
    expect(isCurrentPassageTarget(removed, target)).toBe(false)
  })
})

describe('the Navigator tabs read forward into the tree (ADR 0023)', () => {
  const base = { showProperties: true, leftWidth: 250, rightWidth: 340 }

  it('keeps the two tabs that kept a panel', () => {
    expect(parseSavedLayout({ ...base, navigatorTab: 'materials' })?.navigatorPanel).toBe('materials')
    expect(parseSavedLayout({ ...base, navigatorTab: 'cuts' })?.navigatorPanel).toBe('cuts')
  })

  it('opens with the tree alone for the two the tree absorbed', () => {
    // Sections became the tree's own outline rows and Clips became "Shorts to cut",
    // so neither has a panel to restore — and neither is an error.
    expect(parseSavedLayout({ ...base, navigatorTab: 'sections' })?.navigatorPanel).toBeNull()
    expect(parseSavedLayout({ ...base, navigatorTab: 'clips' })?.navigatorPanel).toBeNull()
  })

  it('prefers a layout saved by this build, and ignores a junk value', () => {
    expect(
      parseSavedLayout({ ...base, navigatorPanel: 'cuts', navigatorTab: 'materials' })?.navigatorPanel,
    ).toBe('cuts')
    expect(parseSavedLayout({ ...base, navigatorPanel: 'nonsense' })?.navigatorPanel).toBeNull()
  })
})
