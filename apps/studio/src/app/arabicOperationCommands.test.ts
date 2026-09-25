import { describe, expect, it, vi } from 'vitest'
import { ARABIC_OPERATION_IDS } from '@katib/core'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { ARABIC_OPERATION_LABELS, noArabicTextWhy } from '@/shared/commandFacts'
import {
  commandEnabled,
  commandLabel,
  commandUnavailableReason,
  resolveCommands,
  type CommandContext,
} from './commands'

/**
 * THE SIX ARABIC OPERATIONS AS REAL COMMANDS (ADR 0174), against the REAL registry.
 *
 * The defect this closes, in the owner's own words: the Arabic work shipped as findings
 * and display toggles, so a writer told about eleven stray tatweels had to delete eleven
 * characters by hand. These rows are the doing half, and the claims below are the ones
 * that make them trustworthy rather than merely present:
 *
 *  1. All six resolve, live under one menu path, and reach the page through the bridge.
 *  2. They grey on has-Arabic-CONTENT — the real condition — and say so, rather than on
 *     a project type or a pack declaration (CLAUDE.md's feature-availability rule).
 *  3. They carry no keyboard chord, because no shipping product assigns one
 *     (`research/arabic-invocable-operations.md`).
 */

/** A library-view context with nothing open — the floor every screen falls back to. */
function libraryCtx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'library',
    hasDocument: false,
    documentTitle: null,
    formatLabel: null,
    formatId: null,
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
    // ADR 0167 made the source-role label required; the spread above is a Partial.
    sourceRoleLabel: overrides.sourceRoleLabel ?? 'Script',
  }
}

/** A minimal editor bridge — enough to exercise the view commands. */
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
    addHeldBeat: () => {},
    addComment: () => {},
    canAddComment: false,
    ...overrides,
  }
}

/** An EDITOR context whose project type declares all three views (the YouTube shape). */
function editorCtx(bridge: Partial<EditorCommandBridge> = {}): CommandContext {
  return libraryCtx({
    view: 'editor',
    hasDocument: true,
    documentTitle: 'A script',
    formatLabel: 'Video script',
    editor: editorBridge({
      projectViews: { brief: true, packaging: true, deliverables: true },
      ...bridge,
    }),
  })
}

const byId = (context: CommandContext, id: string) =>
  resolveCommands(context).find((command) => command.id === id)

const ARABIC_IDS = ARABIC_OPERATION_IDS.map((op) => `edit.arabic.${op}`)

describe('the six Arabic operations are commands', () => {
  it('every one resolves, and is named the way commandFacts names it', () => {
    const context = editorCtx({ hasArabic: true })
    for (const op of ARABIC_OPERATION_IDS) {
      const row = byId(context, `edit.arabic.${op}`)
      expect(row, `edit.arabic.${op} should exist`).toBeDefined()
      expect(commandLabel(row!, context)).toBe(ARABIC_OPERATION_LABELS[op])
    }
  })

  it('all six live under ONE menu path, so they are one group and not six loose rows', () => {
    const context = editorCtx({ hasArabic: true })
    for (const id of ARABIC_IDS) {
      expect(byId(context, id)?.menu).toEqual(['Edit', 'Arabic'])
    }
  })

  it('runs through the bridge, carrying its own operation id', () => {
    const runArabicOperation = vi.fn()
    const context = editorCtx({ hasArabic: true, runArabicOperation })
    for (const op of ARABIC_OPERATION_IDS) {
      byId(context, `edit.arabic.${op}`)?.run(context)
    }
    const ran = runArabicOperation.mock.calls.map((call) => String(call[0]))
    expect(ran).toEqual([...ARABIC_OPERATION_IDS])
  })
})

describe('what greys them, and what it says', () => {
  it('a script with Arabic in it makes every row live', () => {
    const context = editorCtx({ hasArabic: true })
    for (const id of ARABIC_IDS) {
      expect(commandEnabled(byId(context, id)!, context), id).toBe(true)
      expect(commandUnavailableReason(byId(context, id)!, context)).toBeNull()
    }
  })

  it('a script with no Arabic greys them, and the sentence names the real condition', () => {
    const context = editorCtx({ hasArabic: false })
    for (const id of ARABIC_IDS) {
      expect(commandEnabled(byId(context, id)!, context), id).toBe(false)
      expect(commandUnavailableReason(byId(context, id)!, context)).toBe(noArabicTextWhy("script"))
    }
  })

  it('an older bridge that never heard of Arabic greys them rather than offering them', () => {
    const context = editorCtx({})
    for (const id of ARABIC_IDS) {
      expect(commandEnabled(byId(context, id)!, context), id).toBe(false)
    }
  })

  it('the library greys them for the ordinary reason, not the Arabic one', () => {
    const library = libraryCtx()
    for (const id of ARABIC_IDS) {
      expect(commandUnavailableReason(byId(library, id)!, library)).toBe('Open a project first.')
    }
  })
})

describe('no chord', () => {
  it('carries no keyboard shortcut, because no product this was grounded in assigns one', () => {
    const context = editorCtx({ hasArabic: true })
    for (const id of ARABIC_IDS) {
      expect(byId(context, id)?.shortcut).toBeUndefined()
    }
  })
})
