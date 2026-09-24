import { afterEach, describe, expect, it, vi } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import {
  buildMenus,
  commandEnabled,
  commandForEvent,
  commandLabel,
  commandUnavailableReason,
  resolveCommands,
  type CommandContext,
} from './commands'
import { formatShortcut } from '@/shared/shortcutLabel'

/**
 * CUT, COPY, PASTE, PASTE WITHOUT FORMATTING, DELETE, SELECT ALL (ADR 0237) — the Edit
 * menu's own six rows, transcribed from `reference/patterns/the-edit-menu.md` rows 3-8,
 * against the REAL registry. Same idiom `paragraphDirectionCommands.test.ts` uses for
 * its own pair.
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

/** A minimal editor bridge — enough to exercise the Edit menu's clipboard rows. */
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

/** An EDITOR context, a document open. */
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

const CLIPBOARD_IDS = [
  'edit.cut',
  'edit.copy',
  'edit.paste',
  'edit.pasteWithoutFormatting',
  'edit.delete',
  'edit.selectAll',
]

describe('the six rows exist, in Edit, named the record\'s own way', () => {
  it('all six resolve, in the Edit menu', () => {
    const context = editorCtx({ hasSelection: true, canPaste: true })
    for (const id of CLIPBOARD_IDS) {
      const command = byId(context, id)
      expect(command, `${id} should exist`).toBeDefined()
      expect(command?.menu).toEqual(['Edit'])
    }
  })

  it('carries the record\'s own words', () => {
    const context = editorCtx({ hasSelection: true, canPaste: true })
    const labels: Record<string, string> = {
      'edit.cut': 'Cut',
      'edit.copy': 'Copy',
      'edit.paste': 'Paste',
      'edit.pasteWithoutFormatting': 'Paste without formatting',
      'edit.delete': 'Delete',
      'edit.selectAll': 'Select All',
    }
    for (const [id, label] of Object.entries(labels)) {
      expect(commandLabel(byId(context, id)!, context)).toBe(label)
    }
  })

  it('sits right after Redo and right before Find and replace, in the record\'s order — one group (a separator opens it, after Redo\'s own "undo" group, and one closes it, before Find\'s own "find" group)', () => {
    const context = editorCtx({ hasSelection: true, canPaste: true })
    const menu = buildMenus(context).find((m) => m.label === 'Edit')!
    const ids = menu.items.map((item) => (item.kind === 'action' ? item.id : item.kind))
    const redoAt = ids.indexOf('edit.redo')
    const findAt = ids.indexOf('edit.findReplace')
    expect(ids.slice(redoAt + 1, findAt)).toEqual(['separator', ...CLIPBOARD_IDS, 'separator'])
  })
})

describe('each acts on the selection, through the editor bridge', () => {
  it('cut, copy, delete and select all call their own bridge method', () => {
    const cut = vi.fn()
    const copy = vi.fn()
    const deleteSelection = vi.fn()
    const selectAll = vi.fn()
    const context = editorCtx({ hasSelection: true, cut, copy, deleteSelection, selectAll })
    byId(context, 'edit.cut')!.run(context)
    byId(context, 'edit.copy')!.run(context)
    byId(context, 'edit.delete')!.run(context)
    byId(context, 'edit.selectAll')!.run(context)
    expect(cut).toHaveBeenCalledTimes(1)
    expect(copy).toHaveBeenCalledTimes(1)
    expect(deleteSelection).toHaveBeenCalledTimes(1)
    expect(selectAll).toHaveBeenCalledTimes(1)
  })

  it('paste keeps the formatting and paste without formatting asks for text only', () => {
    const paste = vi.fn()
    const context = editorCtx({ canPaste: true, paste })
    byId(context, 'edit.paste')!.run(context)
    byId(context, 'edit.pasteWithoutFormatting')!.run(context)
    expect(paste).toHaveBeenNthCalledWith(1)
    expect(paste).toHaveBeenNthCalledWith(2, true)
  })
})

describe('the greyed states (ADR 0236 §2a: greyed with its reason, never hidden)', () => {
  it('cut, copy and delete grey on an empty selection', () => {
    const context = editorCtx({ hasSelection: false })
    for (const id of ['edit.cut', 'edit.copy', 'edit.delete']) {
      expect(commandEnabled(byId(context, id)!, context), id).toBe(false)
      expect(commandUnavailableReason(byId(context, id)!, context)).toBe('Select some words first.')
    }
  })

  it('cut, copy and delete are live over a real selection', () => {
    const context = editorCtx({ hasSelection: true })
    for (const id of ['edit.cut', 'edit.copy', 'edit.delete']) {
      expect(commandEnabled(byId(context, id)!, context), id).toBe(true)
      expect(commandUnavailableReason(byId(context, id)!, context)).toBeNull()
    }
  })

  it('paste and paste without formatting grey where this browser exposes no readable clipboard', () => {
    const context = editorCtx({ canPaste: false })
    for (const id of ['edit.paste', 'edit.pasteWithoutFormatting']) {
      expect(commandEnabled(byId(context, id)!, context), id).toBe(false)
      expect(commandUnavailableReason(byId(context, id)!, context)).toBe(
        'Most browsers will not let a menu read the clipboard. Use the keyboard shortcut.',
      )
    }
  })

  it('paste and paste without formatting are live where the API exists', () => {
    const context = editorCtx({ canPaste: true })
    for (const id of ['edit.paste', 'edit.pasteWithoutFormatting']) {
      expect(commandEnabled(byId(context, id)!, context), id).toBe(true)
    }
  })

  it('select all needs only an open project, not a selection', () => {
    const context = editorCtx({ hasSelection: false })
    expect(commandEnabled(byId(context, 'edit.selectAll')!, context)).toBe(true)
  })

  it('with no project open, every one of the six gives the one sentence every editor row gives', () => {
    const context = libraryCtx()
    for (const id of CLIPBOARD_IDS) {
      expect(commandEnabled(byId(context, id)!, context), id).toBe(false)
      expect(commandUnavailableReason(byId(context, id)!, context)).toBe('Open a project first.')
    }
  })

  it('an older bridge that never heard of hasSelection/canPaste greys the five rows that read them (Select All needs neither — only an open project)', () => {
    const context = editorCtx({})
    for (const id of ['edit.cut', 'edit.copy', 'edit.paste', 'edit.pasteWithoutFormatting', 'edit.delete']) {
      expect(commandEnabled(byId(context, id)!, context), id).toBe(false)
    }
    expect(commandEnabled(byId(context, 'edit.selectAll')!, context)).toBe(true)
  })
})

describe('the shortcuts print on the row, on both platforms, and claim no key', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  const PRINTED: Record<string, { mac: string; other: string }> = {
    'edit.cut': { mac: '⌘X', other: 'Ctrl+X' },
    'edit.copy': { mac: '⌘C', other: 'Ctrl+C' },
    'edit.paste': { mac: '⌘V', other: 'Ctrl+V' },
    'edit.pasteWithoutFormatting': { mac: '⇧⌘V', other: 'Ctrl+Shift+V' },
    'edit.selectAll': { mac: '⌘A', other: 'Ctrl+A' },
  }

  it('prints the record\'s own chord on a Mac', () => {
    vi.stubGlobal('navigator', { userAgent: 'Macintosh' })
    const context = editorCtx({ hasSelection: true, canPaste: true })
    const menu = buildMenus(context).find((m) => m.label === 'Edit')!
    for (const [id, text] of Object.entries(PRINTED)) {
      const item = menu.items.find((row) => row.kind === 'action' && row.id === id)
      expect(item?.kind === 'action' ? item.shortcut : undefined, id).toBe(text.mac)
    }
  })

  it('prints the record\'s own chord on Windows/Linux', () => {
    vi.stubGlobal('navigator', { userAgent: 'Windows' })
    const context = editorCtx({ hasSelection: true, canPaste: true })
    const menu = buildMenus(context).find((m) => m.label === 'Edit')!
    for (const [id, text] of Object.entries(PRINTED)) {
      const item = menu.items.find((row) => row.kind === 'action' && row.id === id)
      expect(item?.kind === 'action' ? item.shortcut : undefined, id).toBe(text.other)
    }
  })

  it('Delete prints no shortcut at all (the record\'s own row 7: none beyond the Delete key itself)', () => {
    const context = editorCtx({ hasSelection: true })
    const menu = buildMenus(context).find((m) => m.label === 'Edit')!
    const item = menu.items.find((row) => row.kind === 'action' && row.id === 'edit.delete')
    expect(item?.kind === 'action' ? item.shortcut : undefined).toBeUndefined()
  })

  it('none of the six is claimed by this app\'s own keyboard dispatch — pressing the chord runs whatever else (or nothing) owns it, never these rows', () => {
    const context = editorCtx({ hasSelection: true, canPaste: true })
    for (const id of CLIPBOARD_IDS) {
      const command = byId(context, id)!
      expect(command.shortcut, id).toBeUndefined()
    }
    // Proved by construction: commandForEvent can never return one of these six, because
    // commandForEvent only ever matches a command's `shortcut`, not `displayShortcut`.
    const mod = { metaKey: true, ctrlKey: false } as const
    for (const key of ['x', 'c', 'v', 'a']) {
      const event = new KeyboardEvent('keydown', { key, code: `Key${key.toUpperCase()}`, ...mod })
      const fired = commandForEvent(event, context)
      expect(CLIPBOARD_IDS.includes(fired?.id ?? ''), key).toBe(false)
    }
  })

  it('formatShortcut itself renders the record\'s five chords correctly on both platforms (the pure check underneath the above)', () => {
    const chords: Record<string, { mod: string; mac: string; other: string }> = {
      cut: { mod: 'Mod+X', mac: '⌘X', other: 'Ctrl+X' },
      copy: { mod: 'Mod+C', mac: '⌘C', other: 'Ctrl+C' },
      paste: { mod: 'Mod+V', mac: '⌘V', other: 'Ctrl+V' },
      pasteWithoutFormatting: { mod: 'Mod+Shift+V', mac: '⇧⌘V', other: 'Ctrl+Shift+V' },
      selectAll: { mod: 'Mod+A', mac: '⌘A', other: 'Ctrl+A' },
    }
    vi.stubGlobal('navigator', { userAgent: 'Macintosh' })
    for (const { mod, mac } of Object.values(chords)) expect(formatShortcut(mod)).toBe(mac)
    vi.stubGlobal('navigator', { userAgent: 'Windows' })
    for (const { mod, other } of Object.values(chords)) expect(formatShortcut(mod)).toBe(other)
  })
})
