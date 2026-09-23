import { describe, expect, it, vi } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { commandEnabled, commandUnavailableReason, resolveCommands, type CommandContext } from './commands'

/**
 * `File ▸ Write together…` (ADR 0235, T1-4) against the REAL registry.
 *
 * Availability is the real condition alone (ADR 0222 §7): a document open in the
 * canvas, the same `NEEDS_DOCUMENT` precondition every other document-level File row
 * already shares — never a pack field, never a per-project-type check.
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
    projectTypes: [],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: null,
    exportEntries: [],
    editor: null,
    newProjectOfType: () => {},
    addDocument: () => {},
    save: () => {},
    deleteDocument: () => {},
    close: () => {},
    exportProject: () => {},
    backupNow: () => {},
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
    openWriteTogether: () => {},
    accountsShown: false,
    openShare: () => {},
    ...overrides,
  }
}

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
    previewLens: false,
    sideBySideLens: false,
    coverageLens: false,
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
    toggleSkimLens: () => {},
    toggleReelsLens: () => {},
    togglePrompterLens: () => {},
    togglePreviewLens: () => {},
    toggleSideBySideLens: () => {},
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
    promisesDeclared: false,
    threadsDeclared: false,
    addHeldBeat: () => {},
    addComment: () => {},
    canAddComment: false,
    ...overrides,
  }
}

function findCommand(ctx: CommandContext) {
  const command = resolveCommands(ctx).find((c) => c.id === 'file.writeTogether')
  if (!command) throw new Error('file.writeTogether is missing from the registry')
  return command
}

describe('File ▸ Write together… (ADR 0235, T1-4)', () => {
  it('is in the File menu', () => {
    const command = findCommand(libraryCtx())
    expect(command.menu).toEqual(['File'])
  })

  it('is greyed in the Library, with the registry’s own reason', () => {
    const ctx = libraryCtx()
    const command = findCommand(ctx)
    expect(commandEnabled(command, ctx)).toBe(false)
    expect(commandUnavailableReason(command, ctx)).toBe('Open a document first.')
  })

  it('is greyed with a project open but no document', () => {
    const ctx = libraryCtx({ view: 'editor', editor: editorBridge() })
    const command = findCommand(ctx)
    expect(commandEnabled(command, ctx)).toBe(false)
    expect(commandUnavailableReason(command, ctx)).toBe('Open a document first.')
  })

  it('is enabled the instant a document is open — universal, gated on the real condition alone', () => {
    const ctx = libraryCtx({
      view: 'editor',
      hasDocument: true,
      documentTitle: 'A script',
      formatLabel: 'Video script',
      editor: editorBridge(),
    })
    const command = findCommand(ctx)
    expect(commandEnabled(command, ctx)).toBe(true)
  })

  it('runs `openWriteTogether` and nothing else', () => {
    const openWriteTogether = vi.fn()
    const ctx = libraryCtx({
      view: 'editor',
      hasDocument: true,
      editor: editorBridge(),
      openWriteTogether,
    })
    findCommand(ctx).run(ctx)
    expect(openWriteTogether).toHaveBeenCalledTimes(1)
  })
})

/**
 * `File ▸ Share…` (S-5), its sibling in the same File group of rows about sharing, against the
 * same registry and the same fixtures. The one row the studio hides rather than greys: it is
 * not there at all until accounts are shown (S-4's rule), and then follows the house rule.
 */
describe('File ▸ Share… (S-5)', () => {
  const share = (ctx: CommandContext) => resolveCommands(ctx).find((c) => c.id === 'file.share')

  it('is not in the menus at all while accounts are not shown', () => {
    expect(share(libraryCtx({ view: 'editor', editor: editorBridge() }))).toBeUndefined()
  })

  it('is in the File menu once they are, greyed in the Library with the registry’s own reason', () => {
    const ctx = libraryCtx({ accountsShown: true })
    const command = share(ctx)!
    expect(command.menu).toEqual(['File'])
    expect(command.label).toBe('Share…')
    expect(commandEnabled(command, ctx)).toBe(false)
    expect(commandUnavailableReason(command, ctx)).toBe('Open a project first.')
  })

  it('runs `openShare` inside a project', () => {
    const openShare = vi.fn()
    const ctx = libraryCtx({ view: 'editor', editor: editorBridge(), accountsShown: true, openShare })
    const command = share(ctx)!
    expect(commandEnabled(command, ctx)).toBe(true)
    command.run(ctx)
    expect(openShare).toHaveBeenCalledTimes(1)
  })
})
