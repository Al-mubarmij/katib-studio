import { describe, expect, it, vi } from 'vitest'
import { TEXT_MARK_KINDS } from '@katib/core'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { buildMenus, commandEnabled, resolveCommands, type CommandContext } from './commands'

/**
 * N7's two registry additions (ADR 0035 §7, ADR 0036 §1), against the REAL registry.
 *
 * The point of testing them here rather than only through the UI is the phase's own
 * lesson from N3: a surface that exists in the storage, on the bar and in the stylesheet
 * can quietly go missing from the menu, and nothing notices until a writer does.
 */

/** A library-view context with nothing open — the floor every screen falls back to. */
function libraryCtx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'library',
    hasDocument: false,
    documentTitle: null,
    formatLabel: null,
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: [],
    projectTypes: [],
    formatsAtLimit: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: null,
    exportEntries: [],
    editor: null,
    newDocument: () => {},
    newProjectOfType: () => {},
    addDocument: () => {},
    save: () => {},
    duplicate: () => {},
    deleteDocument: () => {},
    close: () => {},
    exportProject: () => {},
    importProject: () => {},
    openBackCatalogueImport: () => {},
    exportFile: () => {},
    addSection: () => {},
    removeSection: () => {},
    addTake: () => {},
    toggleReel: () => {},
    promoteShort: () => {},
    shortPromotion: null,
    saveLine: () => {},
    openPromises: [],
    markPromiseSetup: () => {},
    markPromisePayoff: () => {},
    materials: [],
    linkMaterial: () => {},
    removeMaterial: () => {},
    undo: () => {},
    redo: () => {},
    openPalette: () => {},
    openPreferences: () => {},
    openHelp: () => {},
    openTutorial: () => {},
    ...overrides,
  }
}

/** A minimal editor bridge — enough to exercise the section-scoped commands. */
function editorBridge(overrides: Partial<EditorCommandBridge> = {}): EditorCommandBridge {
  return {
    selectedSection: null,
    showSections: false,
    showProperties: false,
    showShelf: false,
    hasSavedLayout: false,
    focusLens: false,
    skimLens: false,
    reelsLens: false,
    prompterLens: false,
    coverageLens: false,
    marks: { comments: true, sourceLinks: true, screenNotes: true },
    setAllMarks: () => {},
    toggleMark: () => {},
    editorWidth: 'standard',
    setEditorWidth: () => {},
    addSection: () => {},
    toggleSections: () => {},
    toggleProperties: () => {},
    toggleShelf: () => {},
    toggleFocusLens: () => {},
    toggleSkimLens: () => {},
    toggleReelsLens: () => {},
    togglePrompterLens: () => {},
    toggleCoverageLens: () => {},
    defaultLayout: () => {},
    hidePanels: () => {},
    saveLayout: () => {},
    restoreLayout: () => {},
    rename: () => {},
    review: () => {},
    versionHistory: () => {},
    lockDraft: () => {},
    findReplace: () => {},
    heldBeatsDeclared: false,
    addHeldBeat: () => {},
    addComment: () => {},
    canAddComment: false,
    ...overrides,
  }
}

/** An EDITOR context, which is the only place formatting exists. */
function editorCtx(bridge: Partial<EditorCommandBridge> = {}): CommandContext {
  return libraryCtx({
    view: 'editor',
    hasDocument: true,
    documentTitle: 'A script',
    formatLabel: 'Video script',
    editor: editorBridge(bridge),
  })
}

const byId = (context: CommandContext, id: string) =>
  resolveCommands(context).find((command) => command.id === id)

describe('the five formatting rows (ADR 0035 §7)', () => {
  it('has one row per kind, built from core’s own declared order', () => {
    const rows = resolveCommands(editorCtx()).filter((command) => command.id.startsWith('edit.mark.'))
    expect(rows.map((row) => row.id)).toEqual(TEXT_MARK_KINDS.map((kind) => `edit.mark.${kind}`))
  })

  it('carries ⌘B, ⌘I and ⌘U, and gives the two valued kinds no key', () => {
    const shortcut = (kind: string) => byId(editorCtx(), `edit.mark.${kind}`)?.shortcut
    expect(shortcut('bold')).toBe('Mod+B')
    expect(shortcut('italic')).toBe('Mod+I')
    expect(shortcut('underline')).toBe('Mod+U')
    expect(shortcut('highlight')).toBeUndefined()
    expect(shortcut('color')).toBeUndefined()
  })

  it('lives in Edit, because the menu bar is capped at six (ADR 0033)', () => {
    const menus = buildMenus(editorCtx()).map((menu) => menu.label)
    expect(menus).toHaveLength(6)
    expect(menus).not.toContain('Format')
    const edit = buildMenus(editorCtx()).find((menu) => menu.label === 'Edit')
    const labels = JSON.stringify(edit)
    for (const word of ['Bold', 'Italic', 'Underline', 'Highlight', 'Text colour']) {
      expect(labels).toContain(word)
    }
  })

  it('is GREYED, never hidden, when there is nothing selected to format', () => {
    const off = editorCtx({ canFormat: false })
    const on = editorCtx({ canFormat: true })
    expect(byId(off, 'edit.mark.bold')).toBeDefined()
    expect(commandEnabled(byId(off, 'edit.mark.bold')!, off)).toBe(false)
    expect(commandEnabled(byId(on, 'edit.mark.bold')!, on)).toBe(true)
  })

  it('is greyed in the library, where there is no writing at all', () => {
    const library = libraryCtx()
    expect(commandEnabled(byId(library, 'edit.mark.bold')!, library)).toBe(false)
  })

  it('runs the ONE toggle the contextual bar runs', () => {
    const toggleFormatMark = vi.fn()
    const context = editorCtx({ canFormat: true, toggleFormatMark })
    byId(context, 'edit.mark.highlight')!.run(context)
    expect(toggleFormatMark).toHaveBeenCalledWith('highlight')
  })
})

describe('the teleprompter row (ADR 0036 §1)', () => {
  it('sits with the other lenses in View, and ticks when the lens is up', () => {
    const off = editorCtx()
    const row = byId(off, 'view.lens.teleprompter')
    expect(row?.label).toBe('Teleprompter')
    expect(row?.menu).toEqual(['View'])
    expect(row?.group).toBe('lenses')
    expect(row?.checked?.(off)).toBe(false)
    const on = editorCtx({ prompterLens: true })
    expect(byId(on, 'view.lens.teleprompter')!.checked?.(on)).toBe(true)
  })

  it('takes no shortcut — a lens you reach for between passes, like Shorts and Coverage', () => {
    expect(byId(editorCtx(), 'view.lens.teleprompter')?.shortcut).toBeUndefined()
    expect(byId(editorCtx(), 'view.lens.reels')?.shortcut).toBeUndefined()
  })

  it('is greyed in the library rather than hidden', () => {
    const library = libraryCtx()
    expect(commandEnabled(byId(library, 'view.lens.teleprompter')!, library)).toBe(false)
  })
})
