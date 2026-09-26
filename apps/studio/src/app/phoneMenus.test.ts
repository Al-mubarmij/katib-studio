/**
 * EACH PHONE SCREEN'S MORE, FROM THE ONE REGISTRY (ADR 0247 point 2;
 * `journeys/every-command-on-a-phone.md`).
 *
 * The phone splits the desk's six menus by screen and task, command by command, and reads
 * each command's scope: a row that can never run on a screen belongs to another screen's
 * More, not dimmed in this one (`the-overflow-menu.md`). Words, availability and the act
 * stay the registry's; no row prints a desk shortcut; the desk-only families stay on the
 * desk.
 */
import { describe, expect, it, vi } from 'vitest'
import type { MenuBarAction, MenuBarItem, MenuBarSubmenu } from '@/pages/editor/MenuBar'
import { commandUnavailableReason, resolveCommands, type CommandContext } from './commands'
import { DESK_ONLY, PHONE_DESTRUCTIVE, SCOPE_REASONS, buildPhoneBarActs, buildPhoneMore } from './phoneMenus'

function context(overrides: Partial<CommandContext> = {}): CommandContext {
  const noop = () => {}
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'The Andalus episode',
    formatLabel: 'Video script',
    formatId: 'format.long-video',
    sourceRoleLabel: 'Script',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: [{ id: 'format.long-video', label: 'Video script' }],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'The Andalus episode',
    exportEntries: [],
    editor: {
      selectedSection: { id: 's1', title: 'Hook', hasContent: true, reel: false },
      showSections: true,
      showProperties: true,
      showShelf: false,
      hasSavedLayout: false,
      focusLens: false,
      skimLens: false,
      reelsLens: false,
      prompterLens: false,
      previewLens: false,
      sideBySideLens: false,
      coverageLens: false,
      marks: { comments: true, sourceLinks: true, screenNotes: true, shotPassages: true, doNotTranslate: true },
      shotListLabel: 'Shot list',
      setAllMarks: noop,
      toggleMark: noop,
      editorWidth: 'standard',
      setEditorWidth: noop,
      textSize: 'standard',
      setTextSize: noop,
      addSection: noop,
      toggleSections: noop,
      toggleProperties: noop,
      toggleShelf: noop,
      manuscriptOnScreen: true,
      back: { label: 'Library', accessibleName: 'Back to the Library', go: noop },
      toggleFocusLens: noop,
      toggleSkimLens: noop,
      toggleReelsLens: noop,
      togglePrompterLens: noop,
      togglePreviewLens: noop,
      toggleSideBySideLens: noop,
      toggleCoverageLens: noop,
      defaultLayout: noop,
      hidePanels: noop,
      saveLayout: noop,
      restoreLayout: noop,
      rename: noop,
      review: noop,
      versionHistory: noop,
      lockDraft: noop,
      findReplace: noop,
      heldBeatsDeclared: true,
      addHeldBeat: noop,
      canAddComment: true,
      addComment: noop,
      canLinkSourcePassage: true,
      linkSourcePassage: noop,
      readBeside: noop,
      toggleBesidePane: noop,
      besidePaneOpen: false,
      addOnScreenText: noop,
      addQuoteCard: noop,
      canAddScreenNote: true,
      addShotRow: noop,
      canAddShotRow: true,
      canPublish: true,
      publish: noop,
    },
    openNewProjectWindow: noop,
    addDocument: noop,
    save: noop,
    deleteDocument: noop,
    close: noop,
    exportProject: noop,
    backupNow: noop,
    importProject: noop,
    openBackCatalogueImport: noop,
    showDeletedDocuments: noop,
    exportFile: noop,
    addSection: noop,
    removeSection: noop,
    addTake: noop,
    toggleReel: noop,
    promoteShort: noop,
    shortPromotion: null,
    saveLine: noop,
    openPromises: [],
    markPromiseSetup: noop,
    markPromisePayoff: noop,
    keepPromiseFromElsewhere: noop,
    materials: [],
    linkMaterial: noop,
    removeMaterial: noop,
    undo: noop,
    redo: noop,
    openPalette: noop,
    openPreferences: noop,
    openHelp: noop,
    openTutorial: noop,
    openAbout: noop,
    accountsShown: false,
    openShare: noop,
    ...overrides,
  }
}

const LIBRARY = () =>
  context({ view: 'library', hasDocument: false, documentTitle: null, formatLabel: null, formatId: null, projectTitle: null, editor: null })

/** Every action row, at any depth, with the path of group labels above it. */
function actions(items: readonly MenuBarItem[], path: string[] = []): { path: string[]; row: MenuBarAction }[] {
  return items.flatMap((item) =>
    item.kind === 'action'
      ? [{ path, row: item }]
      : item.kind === 'submenu'
        ? actions(item.items, [...path, item.label])
        : [],
  )
}

const labels = (items: readonly MenuBarItem[]) =>
  items.filter((item) => item.kind !== 'separator').map((item) => item.label)

describe("the library's More (every-command-on-a-phone.md, Library)", () => {
  it('holds the two ways to bring work in, Preferences and Help, in the desk\'s words', () => {
    expect(labels(buildPhoneMore('library', LIBRARY()))).toEqual([
      'Add a Project Copy (.ktb)…',
      'Import older writing (.txt, .md, .docx)…',
      'Preferences…',
      'Command palette',
      'Studio help',
      'Open the tutorial project',
      'About Katib Studio',
    ])
  })

  it('leaves out a row whose scope is an open project, rather than dimming it (Back up now, the document\'s)', () => {
    const ids = actions(buildPhoneMore('library', LIBRARY())).map(({ row }) => row.id)
    expect(ids).not.toContain('file.backupNow')
    const backup = resolveCommands(LIBRARY()).find((command) => command.id === 'file.backupNow')
    expect(backup && commandUnavailableReason(backup, LIBRARY())).toBe(SCOPE_REASONS.library)
  })

  it('runs the registry\'s own act', () => {
    const openPreferences = vi.fn()
    const row = actions(buildPhoneMore('library', context({ ...LIBRARY(), openPreferences }))).find(
      ({ row }) => row.id === 'file.preferences',
    )
    row?.row.run()
    expect(openPreferences).toHaveBeenCalledOnce()
  })
})

describe("the document's More (every-command-on-a-phone.md, Document)", () => {
  it('holds the document\'s commands, then View and Export as groups, the palette and help, and Delete last', () => {
    const more = buildPhoneMore('document', context())
    const top = labels(more)
    for (const row of ['Rename…', 'Find and replace', 'Version history', 'Name this draft…', 'Back up now', 'Preferences…', 'Command palette', 'Studio help']) {
      expect(top).toContain(row)
    }
    const view = more.find((item): item is MenuBarSubmenu => item.kind === 'submenu' && item.label === 'View')
    expect(view).toBeDefined()
    expect(labels(view?.items ?? [])).toContain('Show shelf')
    // The project's copy is the title menu's, not the document's (`a-document-menu-in-the-title.md`).
    expect(actions(more).map(({ row }) => row.id)).not.toContain('file.exportProject')
    const last = more.filter((item) => item.kind !== 'separator').at(-1)
    expect(last?.id).toBe('file.delete')
    expect(PHONE_DESTRUCTIVE).toContain('file.delete')
  })

  it('prints no desk shortcut on any row', () => {
    for (const screen of ['library', 'project', 'document'] as const) {
      const ctx = screen === 'library' ? LIBRARY() : context()
      for (const { row } of actions(buildPhoneMore(screen, ctx))) expect(row.shortcut).toBeUndefined()
    }
  })

  it('keeps the desk-only families on the desk', () => {
    const everywhere = [
      ...actions(buildPhoneMore('library', LIBRARY())),
      ...actions(buildPhoneMore('project', context())),
      ...actions(buildPhoneMore('document', context())),
    ].map(({ row }) => row.id)
    for (const id of everywhere) {
      expect(DESK_ONLY.some((desk) => (desk.endsWith('.') ? id.startsWith(desk) : id === desk))).toBe(false)
    }
    expect(DESK_ONLY).toEqual(
      expect.arrayContaining(['view.toggleSections', 'view.width.', 'view.defaultLayout', 'view.hidePanels', 'view.saveLayout', 'view.restoreLayout', 'file.close', 'view.back']),
    )
  })

  it('a dimmed row keeps the registry\'s reason, and a row of another screen is left out', () => {
    const more = actions(buildPhoneMore('document', context()))
    for (const { row } of more) {
      if (row.disabled) expect(row.disabledReason).toBeTruthy()
      expect(row.disabledReason).not.toBe(SCOPE_REASONS.editor)
    }
  })
})

describe("the tablet's sidebar and page (every-command-on-a-phone.md, 600-839)", () => {
  it('holds the document\'s More, the project\'s rows as a group, and the editor width, with Delete last', () => {
    const more = buildPhoneMore('sidebar-and-page', context())
    const project = more.find((item): item is MenuBarSubmenu => item.kind === 'submenu' && item.label === 'Project')
    expect(labels(project?.items ?? [])).toEqual(expect.arrayContaining(['Hand off…', 'Download a copy (.ktb)…']))
    const view = more.find((item): item is MenuBarSubmenu => item.kind === 'submenu' && item.label === 'View')
    const width = view?.items.find((item): item is MenuBarSubmenu => item.kind === 'submenu' && item.label === 'Editor width')
    expect(labels(width?.items ?? [])).toEqual(['Standard', 'Wide', 'Full'])
    expect(more.filter((item) => item.kind !== 'separator').at(-1)?.id).toBe('file.delete')
    // The rest of the desk-only families stay on the desk from 600 to 839 too.
    const ids = actions(more).map(({ row }) => row.id)
    for (const id of ['view.toggleSections', 'view.defaultLayout', 'view.hidePanels', 'file.close', 'view.back']) {
      expect(ids).not.toContain(id)
    }
    for (const { row } of actions(more)) expect(row.shortcut).toBeUndefined()
  })

  it('a phone keeps the editor width on the desk', () => {
    const ids = actions(buildPhoneMore('document', context())).map(({ row }) => row.id)
    expect(ids.some((id) => id.startsWith('view.width.'))).toBe(false)
  })
})

describe("the document screen's top bar (every-command-on-a-phone.md, top bar rows)", () => {
  it('holds Undo, Redo, Save and Show properties as the registry\'s own rows', () => {
    const undo = vi.fn()
    const acts = buildPhoneBarActs(context({ canUndo: true, undo, dirty: true }))
    expect(acts?.undo.label).toBe('Undo')
    expect(acts?.redo.label).toBe('Redo')
    expect(acts?.redo.disabled).toBe(true)
    expect(acts?.redo.disabledReason).toBeTruthy()
    expect(acts?.save.label).toBe('Save')
    expect(acts?.save.disabled).toBe(false)
    expect(acts?.properties.label).toBe('Show properties')
    acts?.undo.run()
    expect(undo).toHaveBeenCalledOnce()
  })

  it('Save is never live where the project saves as it changes', () => {
    const acts = buildPhoneBarActs(context({ dirty: true, savesAsItChanges: true }))
    expect(acts?.save.disabled).toBe(true)
  })
})

describe("the project's title menu (a-document-menu-in-the-title.md)", () => {
  it('holds the project\'s own commands in the desk\'s words', () => {
    const top = labels(buildPhoneMore('project', context()))
    for (const row of ['Hand off…', 'Download a copy (.ktb)…', 'Show deleted documents']) expect(top).toContain(row)
  })
})
