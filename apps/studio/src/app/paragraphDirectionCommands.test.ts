import { describe, expect, it, vi } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { PARAGRAPH_DIRECTION_WHY } from '@/shared/commandFacts'
import {
  commandEnabled,
  commandLabel,
  commandUnavailableReason,
  resolveCommands,
  type CommandContext,
} from './commands'

/**
 * THE TWO PARAGRAPH-DIRECTION ROWS (ADR 0175), against the REAL registry.
 *
 * The bar's two buttons and these two rows must be one command each, or the writer meets
 * a menu row that does something slightly different from the button beside it. So the
 * claims here are about the REGISTRY's own answers:
 *
 *  1. Both rows resolve, sit in Edit beside the seven marks, and reach the page through
 *     the bridge with the direction they name.
 *  2. Pressing the row for the direction the paragraph ALREADY carries sends `null` —
 *     second press goes home, the only way back to auto.
 *  3. They grey on having a BODY paragraph in reach, not on has-Arabic-content: a
 *     bilingual writer sets an English pull-quote left-to-right inside an Arabic script
 *     as often as the reverse.
 *  4. Neither carries a chord, because the only pair two products share is a Windows
 *     RichEdit-level Ctrl+Right/Left Shift that this studio cannot print or bind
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

const ROWS = [
  { id: 'edit.paragraphDirection.rtl', dir: 'rtl' as const, label: 'Right-to-left text direction' },
  { id: 'edit.paragraphDirection.ltr', dir: 'ltr' as const, label: 'Left-to-right text direction' },
]

describe('the two rows exist and reach the canvas', () => {
  it('both resolve, named the way the toolbar names them', () => {
    const context = editorCtx({ canSetParagraphDirection: true })
    for (const row of ROWS) {
      const command = byId(context, row.id)
      expect(command, `${row.id} should exist`).toBeDefined()
      expect(commandLabel(command!, context)).toBe(row.label)
    }
  })

  it('sits in Edit, beside the seven marks rather than in a submenu of its own', () => {
    const context = editorCtx({ canSetParagraphDirection: true })
    for (const row of ROWS) expect(byId(context, row.id)?.menu).toEqual(['Edit'])
  })

  it('sets the direction it names on a paragraph that carries none', () => {
    const setParagraphDirection = vi.fn()
    const context = editorCtx({
      canSetParagraphDirection: true,
      paragraphDirection: null,
      setParagraphDirection,
    })
    for (const row of ROWS) byId(context, row.id)?.run(context)
    expect(setParagraphDirection.mock.calls.map((call) => String(call[0]))).toEqual([
      'rtl',
      'ltr',
    ])
  })

  it('sends null for the direction the paragraph already carries — second press goes home', () => {
    const setParagraphDirection = vi.fn()
    const context = editorCtx({
      canSetParagraphDirection: true,
      paragraphDirection: 'rtl',
      setParagraphDirection,
    })
    byId(context, 'edit.paragraphDirection.rtl')?.run(context)
    byId(context, 'edit.paragraphDirection.ltr')?.run(context)
    expect(setParagraphDirection.mock.calls.map((call) => String(call[0]))).toEqual([
      'null',
      'ltr',
    ])
  })
})

describe('what greys them, and what it says', () => {
  it('a caret in a body paragraph makes both live', () => {
    const context = editorCtx({ canSetParagraphDirection: true })
    for (const row of ROWS) {
      expect(commandEnabled(byId(context, row.id)!, context), row.id).toBe(true)
      expect(commandUnavailableReason(byId(context, row.id)!, context)).toBeNull()
    }
  })

  it('no paragraph in reach greys them, and the sentence names the real condition', () => {
    const context = editorCtx({ canSetParagraphDirection: false })
    for (const row of ROWS) {
      expect(commandEnabled(byId(context, row.id)!, context), row.id).toBe(false)
      expect(commandUnavailableReason(byId(context, row.id)!, context)).toBe(
        PARAGRAPH_DIRECTION_WHY,
      )
    }
  })

  it('an older bridge that never heard of the field greys them rather than offering them', () => {
    const context = editorCtx({})
    for (const row of ROWS) {
      expect(commandEnabled(byId(context, row.id)!, context), row.id).toBe(false)
    }
  })

  it('with no project open at all, the reason is the one every editor row gives', () => {
    const context = libraryCtx()
    for (const row of ROWS) {
      expect(commandEnabled(byId(context, row.id)!, context), row.id).toBe(false)
      expect(commandUnavailableReason(byId(context, row.id)!, context)).toBe(
        'Open a project first.',
      )
    }
  })
})

describe('no chord', () => {
  it('neither row advertises a keyboard shortcut', () => {
    const context = editorCtx({ canSetParagraphDirection: true })
    for (const row of ROWS) expect(byId(context, row.id)?.shortcut).toBeUndefined()
  })
})
