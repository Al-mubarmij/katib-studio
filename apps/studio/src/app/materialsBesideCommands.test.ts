import { describe, expect, it, vi } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { buildMenus, commandEnabled, commandLabel, commandUnavailableReason, resolveCommands, type CommandContext } from './commands'

/**
 * THE REGISTRY'S TWO ADR 0040 ROWS, against the REAL registry: `view.materialsBeside`
 * (the pane, opened or closed) and the per-material `view.readBeside.*` rows (the one
 * material it shows, ADR 0244 §3).
 * Tested here rather than only through the UI for the same reason N7's own rows are
 * (`readAndRecordCommands.test.ts`): a surface that exists in state, on a chip and in a
 * dock button can still go missing from the menu, and nothing notices until a writer
 * does.
 */

/** A library-view context with nothing open — the floor every screen falls back to. */
function libraryCtx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'library',
    hasDocument: false,
    documentTitle: null,
    formatLabel: null,
    formatId: null,
    sourceRoleLabel: 'Script',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: [],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: null,
    exportEntries: [],
    editor: null,
    openNewProjectWindow: () => {},
    addDocument: () => {},
    save: () => {},
    deleteDocument: () => {},
    close: () => {},
    exportProject: () => {},
    backupNow: () => {},
    importProject: () => {},
    openBackCatalogueImport: () => {},
    showDeletedDocuments: () => {},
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
  keepPromiseFromElsewhere: () => {},
    materials: [],
    linkMaterial: () => {},
    removeMaterial: () => {},
    undo: () => {},
    redo: () => {},
    openPalette: () => {},
    openPreferences: () => {},
    openHelp: () => {},
    openTutorial: () => {},
    openAbout: () => {},
    accountsShown: false,
    openShare: () => {},
    ...overrides,
  }
}

/** A minimal editor bridge — enough to exercise the pane's two commands. */
function editorBridge(overrides: Partial<EditorCommandBridge> = {}): EditorCommandBridge {
  return {
    selectedSection: null,
    showSections: false,
    showProperties: false,
    showShelf: false,
    hasSavedLayout: false,
    focusLens: false,
    outlineLens: false,
    reelsLens: false,
    prompterLens: false,
    previewLens: false,
    sideBySideLens: false,
    marks: { comments: true, sourceLinks: true, screenNotes: true, shotPassages: true, doNotTranslate: true },
    shotListLabel: 'Shot list',
    setAllMarks: () => {},
    toggleMark: () => {},
    editorWidth: 'standard',
    setEditorWidth: () => {},
    textSize: 'standard',
    setTextSize: () => {},
    addSection: () => {},
    toggleSections: () => {},
    toggleProperties: () => {},
    toggleShelf: () => {},
    manuscriptOnScreen: true,
    back: { label: 'Library', accessibleName: 'Back to the Library', go: () => {} },
    toggleFocusLens: () => {},
    toggleOutlineLens: () => {},
    toggleReelsLens: () => {},
    togglePrompterLens: () => {},
    togglePreviewLens: () => {},
    toggleSideBySideLens: () => {},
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

function editorCtx(bridge: Partial<EditorCommandBridge> = {}, materials: { id: string; title: string }[] = []): CommandContext {
  return libraryCtx({
    view: 'editor',
    hasDocument: true,
    documentTitle: 'A script',
    formatLabel: 'Video script',
    editor: editorBridge(bridge),
    materials,
  })
}

const byId = (context: CommandContext, id: string) =>
  resolveCommands(context).find((command) => command.id === id)

describe('View ▸ Materials beside the script (ADR 0040 §4)', () => {
  it('lives in View, and ticks with the pane', () => {
    const off = editorCtx({ besidePaneOpen: false })
    const row = byId(off, 'view.materialsBeside')
    // The document's word comes from the kind of project (ADR 0002), so the label reads
    // the context — through the one resolver every surface uses.
    expect(commandLabel(row!, off)).toBe('Materials beside the script')
    expect(row?.menu).toEqual(['View'])
    expect(row?.checked?.(off)).toBe(false)
    const on = editorCtx({ besidePaneOpen: true })
    expect(byId(on, 'view.materialsBeside')!.checked?.(on)).toBe(true)
  })

  it('runs the same wholesale toggle the chip runs', () => {
    const toggleBesidePane = vi.fn()
    const context = editorCtx({ toggleBesidePane })
    byId(context, 'view.materialsBeside')!.run(context)
    expect(toggleBesidePane).toHaveBeenCalled()
  })

  it('is greyed in the library, never hidden', () => {
    const library = libraryCtx()
    expect(byId(library, 'view.materialsBeside')).toBeDefined()
    expect(commandEnabled(byId(library, 'view.materialsBeside')!, library)).toBe(false)
  })

  it('is greyed for somebody with some pages who has no material and may add none, with why', () => {
    const context = { ...editorCtx({ toggleBesidePane: undefined }), projectRole: 'commenter' as const }
    for (const id of ['view.materialsBeside', 'view.readBeside.none']) {
      expect(commandEnabled(byId(context, id)!, context)).toBe(false)
      expect(commandUnavailableReason(byId(context, id)!, context)).toBe('You can comment on this project but not change it.')
    }
  })

  it('sits in the menu bar\'s View menu', () => {
    const menus = buildMenus(editorCtx())
    const view = menus.find((menu) => menu.label === 'View')!
    const labels = JSON.stringify(view)
    expect(labels).toContain('Materials beside the script')
  })
})

describe('View ▸ Read beside — one material\'s row (ADR 0031, N4; ADR 0040)', () => {
  const materials = [{ id: 'm1', title: 'INSAG-7 report' }, { id: 'm2', title: 'Interview transcript' }]

  it('ticks the one row for the material the pane shows (ADR 0244 §3)', () => {
    const closed = editorCtx({ besidePaneOpen: false, isBeside: () => false }, materials)
    expect(byId(closed, 'view.readBeside.m1')!.checked?.(closed)).toBe(false)
    expect(byId(closed, 'view.readBeside.m2')!.checked?.(closed)).toBe(false)

    const showingFirst = editorCtx({ besidePaneOpen: true, isBeside: (id: string) => id === 'm1' }, materials)
    expect(byId(showingFirst, 'view.readBeside.m1')!.checked?.(showingFirst)).toBe(true)
    expect(byId(showingFirst, 'view.readBeside.m2')!.checked?.(showingFirst)).toBe(false)
  })

  it('one row per material, DATA-driven — adding a source adds a row with no code change', () => {
    const context = editorCtx({}, materials)
    const rows = resolveCommands(context).filter((command) => command.id.startsWith('view.readBeside.'))
    expect(rows.map((row) => row.label)).toEqual(['INSAG-7 report', 'Interview transcript'])
  })

  it('runs the per-material toggle, not the wholesale one', () => {
    const readBeside = vi.fn()
    const context = editorCtx({ readBeside }, materials)
    byId(context, 'view.readBeside.m2')!.run(context)
    expect(readBeside).toHaveBeenCalledWith('m2')
  })

  it('offers a disabled placeholder row, never an empty submenu, with no materials', () => {
    const context = editorCtx({}, [])
    const row = byId(context, 'view.readBeside.none')
    expect(row?.label).toBe('No materials yet')
    expect(commandEnabled(row!, context)).toBe(false)
  })
})

/**
 * THE THREE GENERIC "ACTS ON THE PICKED MATERIAL" ROWS (ADR 0040 second addendum) —
 * what the tree's `tree-material` context menu resolves to (`contextMenus.test.ts`'s
 * parity guard already checks they have a menu-bar home). Unlike `view.readBeside.*`
 * above, there is one of each — not one per material — because they act on whichever
 * material a right-click just picked, exactly the way `edit.removeSection` acts on
 * `editor.selectedSection` rather than growing a dynamic id per section.
 */
describe('Edit ▸ Open/Remove material, View ▸ Read beside material (ADR 0040 second addendum)', () => {
  const material = { id: 'm1', title: 'INSAG-7 report' }

  it('greys out with nothing picked, and names what is picked once something is', () => {
    const none = editorCtx({ selectedMaterial: null })
    expect(commandEnabled(byId(none, 'edit.openMaterial')!, none)).toBe(false)
    expect(commandEnabled(byId(none, 'edit.removeMaterial')!, none)).toBe(false)
    expect(commandEnabled(byId(none, 'view.readBesideMaterial')!, none)).toBe(false)
    expect(commandLabel(byId(none, 'edit.openMaterial')!, none)).toBe('Open material')
    expect(commandLabel(byId(none, 'edit.removeMaterial')!, none)).toBe('Remove material')
    expect(commandLabel(byId(none, 'view.readBesideMaterial')!, none)).toBe('Read beside the script')

    const picked = editorCtx({ selectedMaterial: material })
    expect(commandEnabled(byId(picked, 'edit.openMaterial')!, picked)).toBe(true)
    expect(commandLabel(byId(picked, 'edit.openMaterial')!, picked)).toBe('Open "INSAG-7 report"')
    expect(commandLabel(byId(picked, 'edit.removeMaterial')!, picked)).toBe('Remove "INSAG-7 report"')
    expect(commandLabel(byId(picked, 'view.readBesideMaterial')!, picked)).toBe(
      'Read "INSAG-7 report" beside the script',
    )
  })

  it('Open runs the editor\'s own openMaterial with the picked id', () => {
    const openMaterial = vi.fn()
    const context = editorCtx({ selectedMaterial: material, openMaterial })
    byId(context, 'edit.openMaterial')!.run(context)
    expect(openMaterial).toHaveBeenCalledWith('m1')
  })

  it('Remove calls the top-level provider action, not a bridge one — the same shape removeSection uses', () => {
    const removeMaterial = vi.fn()
    const context = { ...editorCtx({ selectedMaterial: material }), removeMaterial }
    byId(context, 'edit.removeMaterial')!.run(context)
    expect(removeMaterial).toHaveBeenCalledWith('m1')
  })

  it('Delete for good is there for whoever may, naming the material, and for nobody else (C9-4)', () => {
    const deleteForGood = vi.fn()
    const owner = editorCtx({ selectedMaterial: material, deleteForGood })
    expect(commandLabel(byId(owner, 'edit.deleteMaterialForGood')!, owner)).toBe('Delete "INSAG-7 report" for good…')
    byId(owner, 'edit.deleteMaterialForGood')!.run(owner)
    expect(deleteForGood).toHaveBeenCalledWith('m1')
    const editor = editorCtx({ selectedMaterial: material })
    expect(byId(editor, 'edit.deleteMaterialForGood')).toBeUndefined()
  })

  it('Read beside runs the SAME toggle the per-material submenu row runs, and ticks the same way', () => {
    const readBeside = vi.fn()
    const context = editorCtx({
      selectedMaterial: material,
      readBeside,
      besidePaneOpen: true,
      isBeside: (id: string) => id === 'm1',
    })
    expect(byId(context, 'view.readBesideMaterial')!.checked?.(context)).toBe(true)
    byId(context, 'view.readBesideMaterial')!.run(context)
    expect(readBeside).toHaveBeenCalledWith('m1')
  })

  it('sits in the menu bar (Edit and View), so it is reachable without a right-click', () => {
    const menus = buildMenus(editorCtx({ selectedMaterial: material }))
    const edit = menus.find((menu) => menu.label === 'Edit')!
    const view = menus.find((menu) => menu.label === 'View')!
    const labelFor = (menu: typeof edit, id: string) =>
      menu.items.find((item) => item.kind === 'action' && item.id === id) as
        | { label: string }
        | undefined
    expect(labelFor(edit, 'edit.openMaterial')?.label).toBe('Open "INSAG-7 report"')
    expect(labelFor(edit, 'edit.removeMaterial')?.label).toBe('Remove "INSAG-7 report"')
    expect(labelFor(view, 'view.readBesideMaterial')?.label).toBe(
      'Read "INSAG-7 report" beside the script',
    )
  })
})
