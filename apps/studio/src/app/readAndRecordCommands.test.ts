import { describe, expect, it, vi } from 'vitest'
import { TEXT_MARK_KINDS } from '@katib/core'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import {
  CLEAR_TEXT_FORMATTING_LABEL,
  FORMAT_MARK_WHY,
  SINGLE_SECTION_SELECTION_WHY,
} from '@/shared/commandFacts'
import {
  buildMenus,
  commandEnabled,
  commandForEvent,
  resolveCommands,
  type CommandContext,
} from './commands'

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

describe('the six formatting rows (ADR 0035 §7 + addendum)', () => {
  it('has one row per kind, built from core’s own declared order', () => {
    const rows = resolveCommands(editorCtx()).filter((command) => command.id.startsWith('edit.mark.'))
    expect(rows.map((row) => row.id)).toEqual(TEXT_MARK_KINDS.map((kind) => `edit.mark.${kind}`))
  })

  it('carries ⌘B/⌘I/⌘U and strikethrough’s ⌘⇧X, and gives highlight and colour no key', () => {
    const shortcut = (kind: string) => byId(editorCtx(), `edit.mark.${kind}`)?.shortcut
    expect(shortcut('bold')).toBe('Mod+B')
    expect(shortcut('italic')).toBe('Mod+I')
    expect(shortcut('underline')).toBe('Mod+U')
    // Strikethrough took ⌘⇧X — the owner’s A2b choice (ADR 0062). Highlight and colour
    // stay keyless: a bare chord would have to pick a swatch for the writer.
    expect(shortcut('strikethrough')).toBe('Mod+Shift+X')
    expect(shortcut('highlight')).toBeUndefined()
    expect(shortcut('color')).toBeUndefined()
  })

  it('lives in Edit, because the menu bar is capped at six (ADR 0033)', () => {
    const menus = buildMenus(editorCtx()).map((menu) => menu.label)
    expect(menus).toHaveLength(6)
    expect(menus).not.toContain('Format')
    const edit = buildMenus(editorCtx()).find((menu) => menu.label === 'Edit')
    const labels = JSON.stringify(edit)
    for (const word of ['Bold', 'Italic', 'Underline', 'Strikethrough', 'Highlight', 'Text colour']) {
      expect(labels).toContain(word)
    }
  })

  /*
   * CHANGED BY F5. `canFormat` used to mean "some words are selected"; it now means
   * "there is a place in the writing", because ⌘B at a caret arms the mark for whatever
   * is typed next. The greyed/live contract is unchanged — only what turns the flag on.
   * The flag itself comes from the canvas, and `ProseCanvas` hands the SAME value to the
   * toolbar, which is what keeps the key and the button from disagreeing.
   */
  it('is GREYED, never hidden, when there is nowhere in the writing to format', () => {
    const off = editorCtx({ canFormat: false })
    const on = editorCtx({ canFormat: true })
    expect(byId(off, 'edit.mark.bold')).toBeDefined()
    expect(commandEnabled(byId(off, 'edit.mark.bold')!, off)).toBe(false)
    expect(commandEnabled(byId(on, 'edit.mark.bold')!, on)).toBe(true)
  })

  it('no longer asks for a SELECTION in its greyed sentence — a caret is enough (F5)', () => {
    const off = editorCtx({ canFormat: false })
    const why = byId(off, 'edit.mark.bold')!.whyDisabled?.(off)
    expect(why).toBe(FORMAT_MARK_WHY)
    // The old sentence was "Select some words first.", which is now untrue: pressing ⌘B
    // with only a caret really does something. The two ANCHORED actions keep their own
    // stricter sentence, and that one still says "select" — so this asserts the words,
    // not merely that they changed.
    expect(why).not.toMatch(/select/i)
    expect(SINGLE_SECTION_SELECTION_WHY).toMatch(/select/i)
  })

  it('is greyed in the library, where there is no writing at all', () => {
    const library = libraryCtx()
    expect(commandEnabled(byId(library, 'edit.mark.bold')!, library)).toBe(false)
  })

  it('runs the ONE toggle the persistent toolbar runs', () => {
    const toggleFormatMark = vi.fn()
    const context = editorCtx({ canFormat: true, toggleFormatMark })
    byId(context, 'edit.mark.highlight')!.run(context)
    expect(toggleFormatMark).toHaveBeenCalledWith('highlight')
  })
})

describe('Clear text formatting, the row after the seven marks (ADR 0245 §3)', () => {
  it('sits in Edit, in the formatting group right after the marks, worded and keyed from the record', () => {
    const rows = resolveCommands(editorCtx())
    const at = rows.findIndex((command) => command.id === 'edit.clearTextFormatting')
    expect(at).toBeGreaterThan(0)
    expect(rows[at - 1]?.id).toBe('edit.mark.color')
    const row = rows[at]!
    expect(row.label).toBe(CLEAR_TEXT_FORMATTING_LABEL)
    expect(row.label).toBe('Clear text formatting')
    expect(row.menu).toEqual(['Edit'])
    expect(row.group).toBe('formatting')
    expect(row.shortcut).toBe('Mod+\\')
  })

  it('is greyed, never hidden, where there is nowhere in the writing, with the marks’ own sentence', () => {
    const off = editorCtx({ canFormat: false })
    const on = editorCtx({ canFormat: true })
    const row = byId(off, 'edit.clearTextFormatting')!
    expect(commandEnabled(row, off)).toBe(false)
    expect(row.whyDisabled?.(off)).toBe(FORMAT_MARK_WHY)
    expect(commandEnabled(byId(on, 'edit.clearTextFormatting')!, on)).toBe(true)
    const library = libraryCtx()
    expect(commandEnabled(byId(library, 'edit.clearTextFormatting')!, library)).toBe(false)
  })

  it('runs the canvas’s own clear, from the menu row and from ⌘\\ on a Mac and Ctrl+\\ elsewhere', () => {
    const clearTextFormatting = vi.fn()
    const context = editorCtx({ canFormat: true, clearTextFormatting })
    byId(context, 'edit.clearTextFormatting')!.run(context)
    expect(clearTextFormatting).toHaveBeenCalledTimes(1)

    const agent = vi.spyOn(navigator, 'userAgent', 'get')
    try {
      const press = (modifiers: { metaKey?: boolean; ctrlKey?: boolean }) =>
        new KeyboardEvent('keydown', { key: '\\', code: 'Backslash', keyCode: 220, bubbles: true, ...modifiers })
      agent.mockReturnValue('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')
      expect(commandForEvent(press({ metaKey: true }), context)?.id).toBe('edit.clearTextFormatting')
      expect(commandForEvent(press({ ctrlKey: true }), context)).toBeNull()
      agent.mockReturnValue('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')
      expect(commandForEvent(press({ ctrlKey: true }), context)?.id).toBe('edit.clearTextFormatting')
      expect(commandForEvent(press({ metaKey: true }), context)).toBeNull()
    } finally {
      agent.mockRestore()
    }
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

describe('the promise markers follow the format’s declared lanes (ADR 0149 phase 2b)', () => {
  const section = { id: 's1', title: 'Hook', hasContent: false, reel: false }

  it('greys "Mark as setup", never hidden, when the format does not declare promises', () => {
    const off = editorCtx({ selectedSection: section, promisesDeclared: false })
    const on = editorCtx({ selectedSection: section, promisesDeclared: true })
    const setupOff = byId(off, 'edit.markPromiseSetup')
    expect(setupOff).toBeDefined()
    expect(commandEnabled(setupOff!, off)).toBe(false)
    expect(setupOff!.whyDisabled?.(off)).toMatch(/does not use promises/i)
    // A Format that DOES declare the lane keeps the row live.
    expect(commandEnabled(byId(on, 'edit.markPromiseSetup')!, on)).toBe(true)
  })

  it('greys "Mark as the payoff" when promises are not declared, even with an open promise', () => {
    const off: CommandContext = {
      ...editorCtx({ selectedSection: section, promisesDeclared: false }),
      openPromises: [{ id: 'p1', text: 'a promise' }],
    }
    const on: CommandContext = {
      ...editorCtx({ selectedSection: section, promisesDeclared: true }),
      openPromises: [{ id: 'p1', text: 'a promise' }],
    }
    const payoffOff = byId(off, 'edit.markPromisePayoff')!
    expect(commandEnabled(payoffOff, off)).toBe(false)
    expect(payoffOff.whyDisabled?.(off)).toMatch(/does not use promises/i)
    expect(commandEnabled(byId(on, 'edit.markPromisePayoff')!, on)).toBe(true)
  })
})

describe('the spoken and shot instruments follow the format (ADR 0169)', () => {
  it('greys "Add pronunciation guide" on a format nobody reads aloud', () => {
    // Its own gate used to be "a selection exists", on a premise the code stated: "always
    // true for every current project type". A Newsletter, Thread or Article is a sibling
    // document in a video project (ADR 0038), and nobody reads one aloud.
    const written = editorCtx({ canAddPronunciation: true, spokenSurface: false })
    const spoken = editorCtx({ canAddPronunciation: true, spokenSurface: true })
    const row = byId(written, 'edit.addPronunciation')
    expect(row, 'the row must still exist — greyed, never hidden').toBeDefined()
    // A live selection is in place on BOTH, so only the surface can be the difference.
    expect(commandEnabled(row!, written)).toBe(false)
    expect(row!.whyDisabled?.(written)).toMatch(/does not use pronunciation guides/i)
    expect(commandEnabled(byId(spoken, 'edit.addPronunciation')!, spoken)).toBe(true)
  })

  it('greys the two anchored-mark rows on a format carrying no such deliverable', () => {
    const written = editorCtx({ deliverableNodeIds: ['deliverable.translations', 'deliverable.handoff'] })
    const video = editorCtx({
      deliverableNodeIds: ['deliverable.shot-list', 'deliverable.on-screen-text', 'deliverable.quote-cards'],
    })
    for (const [id, why] of [
      ['view.marks.screenNotes', /no screen notes/i],
      ['view.marks.shotPassages', /no shot list/i],
    ] as const) {
      const row = byId(written, id)
      expect(row, `${id} must still exist`).toBeDefined()
      expect(commandEnabled(row!, written), `${id} should grey`).toBe(false)
      expect(row!.whyDisabled?.(written)).toMatch(why)
      expect(commandEnabled(byId(video, id)!, video), `${id} should be live on a script`).toBe(true)
    }
  })
})

describe('the Short mark follows the format’s reel capability (ADR 0149 phase 2b)', () => {
  const section = { id: 's1', title: 'Hook', hasContent: false, reel: false }
  const marked = { id: 's1', title: 'Hook', hasContent: false, reel: true }

  it('greys "Mark as a Short", never hidden, on a format that is not reel-capable', () => {
    const off = editorCtx({ selectedSection: section, reelCapable: false })
    const on = editorCtx({ selectedSection: section, reelCapable: true })
    const reelOff = byId(off, 'edit.toggleReel')
    expect(reelOff).toBeDefined()
    expect(commandEnabled(reelOff!, off)).toBe(false)
    expect(reelOff!.whyDisabled?.(off)).toMatch(/does not use Shorts/i)
    expect(commandEnabled(byId(on, 'edit.toggleReel')!, on)).toBe(true)
  })

  it('greys Promote-to-Short on a non-reel-capable format even when a section carries a stale reel mark', () => {
    const off: CommandContext = {
      ...editorCtx({ selectedSection: marked, reelCapable: false }),
      shortPromotion: { action: 'Make this a Short document', alreadyPromoted: () => false },
    }
    const promoteOff = byId(off, 'edit.promoteShort')!
    expect(commandEnabled(promoteOff, off)).toBe(false)
    expect(promoteOff.whyDisabled?.(off)).toMatch(/does not use Shorts/i)
  })
})
