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
      // saved by an older build still names a TAB, and it must be read forward — even
      // one naming 'materials', which ADR 0040's second addendum retired outright (the
      // dock has no Materials panel to restore any more, so it reads forward as none).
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
      navigatorPanels: [],
      navigatorCollapsed: [],
      // Version history is no tab of the dock and is not kept with the layout (S-14): a layout
      // that saved it open reads forward to the Inspector, so a project opens on the dock.
      propertiesTab: 'inspector',
      shelfTab: 'rhythm',
      // A layout saved before View ▸ Editor width existed simply has no width in it, so
      // it reads as the studied default rather than being thrown away (N1) — the same
      // read-forward rule the shelf and the tabs already had.
      editorWidth: 'standard',
      // A layout saved before the materials pane's own width existed (ADR 0040) reads
      // forward the same way.
      besideWidth: 416,
    })
    expect(restored).not.toHaveProperty('previewCanvas')
  })

  it('carries the writer\'s chosen materials-pane width, and reads an older layout forward to the default (ADR 0040)', () => {
    const base = {
      showProperties: true,
      leftWidth: 250,
      rightWidth: 340,
      shelfHeight: 220,
      propertiesTab: 'inspector',
      shelfTab: 'findings',
    }
    expect(parseSavedLayout({ ...base, besideWidth: 500 })?.besideWidth).toBe(500)
    // A layout saved before this field existed simply has no width in it.
    expect(parseSavedLayout(base)?.besideWidth).toBe(416)
    // Clamped to the same bounds the drag itself is clamped to.
    expect(parseSavedLayout({ ...base, besideWidth: 10 })?.besideWidth).toBe(288)
    expect(parseSavedLayout({ ...base, besideWidth: 5000 })?.besideWidth).toBe(640)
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

describe('the Navigator tabs read forward into the stack (ADR 0023 and its addenda)', () => {
  const base = { showProperties: true, leftWidth: 250, rightWidth: 340 }

  it('keeps the one tab that still keeps a panel, as a stack of one', () => {
    expect(parseSavedLayout({ ...base, navigatorTab: 'cuts' })?.navigatorPanels).toEqual(['cuts'])
  })

  it('reads a layout naming the dock\'s own retired Materials panel forward as absent (ADR 0040 second addendum)', () => {
    // Materials stopped being a dock panel outright — not merely an edit-form (the
    // first Addendum's own move) — so a build that still names it opens with the tree
    // alone, the same as any panel this dock never had, rather than crashing or
    // reviving a section that no longer exists.
    expect(parseSavedLayout({ ...base, navigatorTab: 'materials' })?.navigatorPanels).toEqual([])
    expect(parseSavedLayout({ ...base, navigatorPanel: 'materials' })?.navigatorPanels).toEqual([])
    expect(parseSavedLayout({ ...base, navigatorPanels: ['materials'] })?.navigatorPanels).toEqual([])
    // Mixed with a panel that DOES still exist: only the real one survives, in the
    // dock's own order, exactly as an unknown/misspelled entry always has.
    expect(
      parseSavedLayout({ ...base, navigatorPanels: ['materials', 'cuts'] })?.navigatorPanels,
    ).toEqual(['cuts'])
  })

  it('opens with the tree alone for the two the tree absorbed', () => {
    // Sections became the tree's own outline rows and Clips became "Shorts to cut",
    // so neither has a panel to restore — and neither is an error.
    expect(parseSavedLayout({ ...base, navigatorTab: 'sections' })?.navigatorPanels).toEqual([])
    expect(parseSavedLayout({ ...base, navigatorTab: 'clips' })?.navigatorPanels).toEqual([])
  })

  it('reads a single-panel layout forward, newest field first', () => {
    // The ladder is navigatorPanels → navigatorPanel → navigatorTab, so a build that
    // saved either older shape opens showing what the writer left showing.
    expect(
      parseSavedLayout({ ...base, navigatorPanel: 'cuts', navigatorTab: 'materials' })?.navigatorPanels,
    ).toEqual(['cuts'])
    expect(
      parseSavedLayout({ ...base, navigatorPanels: ['cuts'], navigatorPanel: 'materials' })?.navigatorPanels,
    ).toEqual(['cuts'])
    expect(parseSavedLayout({ ...base, navigatorPanel: 'nonsense' })?.navigatorPanels).toEqual([])
  })

  it('restores an open section, and drops a duplicated or unknown one', () => {
    expect(
      parseSavedLayout({ ...base, navigatorPanels: ['cuts', 'nonsense'] })?.navigatorPanels,
    ).toEqual(['cuts'])
    expect(
      parseSavedLayout({ ...base, navigatorPanels: ['cuts', 'cuts'] })?.navigatorPanels,
    ).toEqual(['cuts'])
  })

  it('restores which sections were folded, and refuses a section it does not have', () => {
    expect(
      parseSavedLayout({ ...base, navigatorCollapsed: ['tree', 'cuts', 'shelf'] })?.navigatorCollapsed,
    ).toEqual(['tree', 'cuts'])
    // Nothing collapsed is the honest reading of a layout saved before it existed.
    expect(parseSavedLayout(base)?.navigatorCollapsed).toEqual([])
  })
})
