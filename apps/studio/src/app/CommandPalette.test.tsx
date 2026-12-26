import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { expectAxeClean } from '@/testA11y'
import { isPaletteShortcut } from './AppShell'
import { commandEnabled, resolveCommands, type CommandContext } from './commands'
import { buildCommandGroups, CommandPalette, fuzzyMatchScore } from './CommandPalette'
import { COMPACT_QUERY } from '@/shared/useCompactShell'
import { lazyViewReady } from '@/testLazyReady'

/**
 * `buildCommandGroups` has no opinion of its own about what a command is — it only
 * searches and groups whatever the REAL registry (`commands.ts`) resolves. So rather
 * than hard-code today's command ids and labels (which would break the moment the
 * registry changes), most assertions are written against the registry's own output:
 * whatever `resolveCommands` + `commandEnabled` say is runnable is exactly what the
 * palette must show. `formats` and `exportEntries` are left empty throughout — they
 * are plain data the caller hands in, not something the registry looks up — so the
 * remaining, deterministic command set is small enough to reason about directly.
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

/** A minimal editor bridge — enough to exercise the section-scoped commands. */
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

describe('fuzzyMatchScore', () => {
  it('matches everything, first, on an empty query', () => {
    expect(fuzzyMatchScore('', 'Save current layout')).toBe(0)
  })

  it('has no match when a queried letter never appears in order', () => {
    expect(fuzzyMatchScore('sz', 'Save current layout')).toBeNull()
  })

  it('ranks a prefix match ahead of a word-boundary match', () => {
    const prefix = fuzzyMatchScore('save', 'Save current layout')
    const wordBoundary = fuzzyMatchScore('current', 'Save current layout')
    expect(prefix).not.toBeNull()
    expect(wordBoundary).not.toBeNull()
    expect(prefix as number).toBeLessThan(wordBoundary as number)
  })

  it('ranks a word-boundary match ahead of a mid-word substring match', () => {
    const wordBoundary = fuzzyMatchScore('current', 'Save current layout')
    const midWord = fuzzyMatchScore('urrent', 'Save current layout')
    expect(midWord).not.toBeNull()
    expect(wordBoundary as number).toBeLessThan(midWord as number)
  })

  it('ranks a substring match ahead of a scattered subsequence match', () => {
    const substring = fuzzyMatchScore('urrent', 'Save current layout')
    const subsequence = fuzzyMatchScore('svcl', 'Save current layout')
    expect(subsequence).not.toBeNull()
    expect(substring as number).toBeLessThan(subsequence as number)
  })

  it('is case-insensitive', () => {
    expect(fuzzyMatchScore('SAVE', 'save current layout')).toBe(0)
  })
})

describe('portable output promises', () => {
  it('labels Project copy and Add-a-Copy distinctly from Save, content export, and Deliverables', () => {
    const commands = resolveCommands(libraryCtx())
    expect(commands.find((command) => command.id === 'file.save')?.label).toBe('Save')
    expect(commands.find((command) => command.id === 'file.exportProject')?.label).toBe('Download a copy (.ktb)…')
    expect(commands.find((command) => command.id === 'file.importProject')?.label).toBe('Add a Project Copy (.ktb)…')
  })
})

describe('buildCommandGroups', () => {
  it('puts the best match first, before one whose letters are only scattered in it', () => {
    const rows = buildCommandGroups(libraryCtx({ view: 'editor', hasDocument: true, editor: editorBridge({}) }), 'find').flatMap((group) => group.rows)
    expect(rows[0]!.label).toMatch(/^Find/)
    const scores = rows.map((row) => fuzzyMatchScore('find', row.label) ?? 1000).filter((score) => score < 1000)
    expect(scores).toEqual([...scores].sort((a, b) => a - b))
  })

  it('routes Add comment through the shared Edit command and command palette registry', () => {
    const addComment = vi.fn()
    const ctx = libraryCtx({ view: 'editor', hasDocument: true, editor: editorBridge({ addComment, canAddComment: true }) })
    const command = resolveCommands(ctx).find((item) => item.id === 'edit.addComment')
    expect(command?.shortcut).toBe('Mod+Alt+M')
    expect(buildCommandGroups(ctx, 'add comment').flatMap((group) => group.rows).map((row) => row.command.id)).toContain('edit.addComment')
    command?.run(ctx)
    expect(addComment).toHaveBeenCalledOnce()
    expect(commandEnabled(command!, libraryCtx({ view: 'editor', hasDocument: true, editor: editorBridge() }))).toBe(false)
  })

  it('carries ⌥⌘R on Add breath mark — the insert-family chord (ADR 0091 addendum)', () => {
    // Beside ⌥⌘M above: Word/Docs pair a menu insert action with a Ctrl+Alt/⌥⌘ chord,
    // and the breath mark's is R (bReath — B itself is the Navigator's ⌥⌘B).
    const ctx = libraryCtx({ view: 'editor', hasDocument: true, editor: editorBridge() })
    const command = resolveCommands(ctx).find((item) => item.id === 'edit.addBreathMark')
    expect(command?.shortcut).toBe('Mod+Alt+R')
  })

  it('routes Link source passage through the shared registry and respects selection eligibility', () => {
    const run = vi.fn()
    const ctx = libraryCtx({
      view: 'editor', hasDocument: true,
      editor: editorBridge({ canLinkSourcePassage: true, linkSourcePassage: run }),
    })
    const command = resolveCommands(ctx).find((item) => item.id === 'edit.linkSourcePassage')
    expect(commandEnabled(command!, ctx)).toBe(true)
    command?.run(ctx)
    expect(run).toHaveBeenCalledOnce()
    expect(commandEnabled(command!, libraryCtx({ view: 'editor', hasDocument: true, editor: editorBridge() }))).toBe(false)
  })
  it('opens Version history, where picking a version is the comparison (S-7)', () => {
    // "Compare selected versions" compared two ticked saves; Version history replaced the
    // ticks with picking a version, whose page shows what changed since the one before.
    const versionHistory = vi.fn()
    const ctx = libraryCtx({ view: 'editor', hasDocument: true, editor: editorBridge({ versionHistory }) })
    expect(resolveCommands(ctx).find((item) => item.id === 'file.compareVersions')).toBeUndefined()
    const command = resolveCommands(ctx).find((item) => item.id === 'file.versionHistory')!
    expect(commandEnabled(command, ctx)).toBe(true)
    command.run(ctx)
    expect(versionHistory).toHaveBeenCalledOnce()
  })

  /**
   * VIEW ▸ MARKS and VIEW ▸ EDITOR WIDTH (N1). Both are registry commands beside the
   * existing `view.*` family, so the menu row, the palette and any later context menu
   * are three handles on one switch — never a control that only one surface has.
   */
  it('offers Marks as All / None plus one checkbox per anchored kind, all shown by default', () => {
    const setAllMarks = vi.fn()
    const toggleMark = vi.fn()
    const ctx = libraryCtx({
      view: 'editor',
      hasDocument: true,
      editor: editorBridge({ setAllMarks, toggleMark }),
    })
    const rows = resolveCommands(ctx).filter((command) => command.menu[1] === 'Marks')
    // Comments are not a row here: they have View ▸ Comments of their own (ADR 0237 C-4),
    // three states rather than a switch, checked below.
    expect(rows.map((command) => command.id)).toEqual([
      'view.marks.all',
      'view.marks.none',
      'view.marks.sourceLinks',
      'view.marks.screenNotes',
      'view.marks.shotPassages',
      'view.marks.doNotTranslate',
    ])
    // Every kind starts SHOWN — every tool that ships this switch opens that way.
    for (const command of rows.filter((row) => row.checked)) {
      expect(command.checked?.(ctx)).toBe(true)
    }
    rows.find((command) => command.id === 'view.marks.none')?.run(ctx)
    expect(setAllMarks).toHaveBeenCalledWith(false)
    rows.find((command) => command.id === 'view.marks.sourceLinks')?.run(ctx)
    expect(toggleMark).toHaveBeenCalledWith('sourceLinks')
    // The fourth kind (ADR 0054): its toggle flips exactly its own key, and its label
    // is the PACK's word for the shot list, read off the bridge — never a string of
    // this menu's own.
    rows.find((command) => command.id === 'view.marks.shotPassages')?.run(ctx)
    expect(toggleMark).toHaveBeenCalledWith('shotPassages')
    const shotRow = rows.find((command) => command.id === 'view.marks.shotPassages')
    expect(typeof shotRow?.label === 'function' ? shotRow.label(ctx) : shotRow?.label).toBe('Shot list')
    // The fifth kind (LEX-037, ADR 0072): its toggle flips its own key, and its label is
    // the studio's universal word, hardcoded like Comments/Source links above it.
    rows.find((command) => command.id === 'view.marks.doNotTranslate')?.run(ctx)
    expect(toggleMark).toHaveBeenCalledWith('doNotTranslate')
    const dntRow = rows.find((command) => command.id === 'view.marks.doNotTranslate')
    expect(typeof dntRow?.label === 'function' ? dntRow.label(ctx) : dntRow?.label).toBe('Kept as-is')
  })

  it('offers three named editor widths, with the studied default checked', () => {
    const setEditorWidth = vi.fn()
    const ctx = libraryCtx({
      view: 'editor',
      hasDocument: true,
      editor: editorBridge({ setEditorWidth }),
    })
    const rows = resolveCommands(ctx).filter((command) => command.menu[1] === 'Editor width')
    expect(rows.map((command) => command.label)).toEqual(['Standard', 'Wide', 'Full'])
    expect(rows[0]?.checked?.(ctx)).toBe(true)
    expect(rows[1]?.checked?.(ctx)).toBe(false)
    rows[1]?.run(ctx)
    expect(setEditorWidth).toHaveBeenCalledWith('wide')
  })

  it('routes Add section through the editor, so the new one is revealed however it was asked for', () => {
    const addSection = vi.fn()
    const ctx = libraryCtx({
      view: 'editor',
      hasDocument: true,
      // The shell hands the editor's own add through as `ctx.addSection` while the
      // editor is open (AppShell), so the registry row reaches the revealing route.
      addSection,
      editor: editorBridge({ selectedSection: { id: 's1', title: 'Hook', hasContent: false, reel: false } }),
    })
    const command = resolveCommands(ctx).find((item) => item.id === 'edit.addSection')
    command?.run(ctx)
    expect(addSection).toHaveBeenCalledWith('s1')
  })

  it('does not expose the retired canvas preview command', () => {
    const ids = resolveCommands(libraryCtx({ view: 'editor', editor: editorBridge() })).map(
      (command) => command.id,
    )
    expect(ids).not.toContain('view.previewCanvas')
  })

  it('shows exactly the commands the registry resolves as enabled and listed', () => {
    const ctx = libraryCtx()
    const expected = resolveCommands(ctx).filter(
      (c) => c.menu.length > 0 && commandEnabled(c, ctx),
    )
    const shown = buildCommandGroups(ctx, '').flatMap((g) => g.rows)
    expect(shown).toHaveLength(expected.length)
    expect(new Set(shown.map((r) => r.command.id))).toEqual(new Set(expected.map((c) => c.id)))
  })

  it('groups every row under its command menu path', () => {
    // canUndo/canRedo pull in Edit's rows alongside File's, without needing a real
    // editor bridge — enough variety to prove grouping, not just a single bucket.
    const ctx = libraryCtx({ canUndo: true, canRedo: true })
    const groups = buildCommandGroups(ctx, '')
    expect(groups.length).toBeGreaterThan(1)
    for (const group of groups) {
      for (const row of group.rows) {
        expect(row.command.menu.join(' > ')).toBe(group.path)
      }
    }
  })

  it('narrows to rows that actually match the query', () => {
    const ctx = libraryCtx()
    const all = buildCommandGroups(ctx, '').flatMap((g) => g.rows)
    // Query from a real, currently-runnable command's own label, so the test can't
    // quietly go stale into asserting nothing.
    const sample = all[0]
    if (!sample) throw new Error('expected at least one enabled command to sample a query from')
    const query = sample.label.slice(0, 3)
    const narrowed = buildCommandGroups(ctx, query).flatMap((g) => g.rows)
    expect(narrowed.length).toBeGreaterThan(0)
    expect(narrowed.length).toBeLessThanOrEqual(all.length)
    for (const row of narrowed) {
      const path = row.command.menu.join(' > ')
      expect(fuzzyMatchScore(query, `${path} ${row.label}`)).not.toBeNull()
    }
  })

  it('returns nothing for a query that matches no command', () => {
    const groups = buildCommandGroups(libraryCtx(), 'zzzzqqqqxxxx-not-a-command')
    expect(groups.flatMap((g) => g.rows)).toHaveLength(0)
  })

  it('drops a command the moment it becomes disabled', () => {
    // file.save is enabled only when dirty && !saving — a real, always-present gate
    // in the registry, not a hypothetical one, so this exercises the actual contract.
    const whenClean = buildCommandGroups(libraryCtx({ dirty: false }), 'save').flatMap(
      (g) => g.rows,
    )
    const whenDirty = buildCommandGroups(libraryCtx({ dirty: true }), 'save').flatMap(
      (g) => g.rows,
    )
    expect(whenDirty.length).toBeGreaterThan(whenClean.length)
  })

  it('lists View ▸ Show shelf and Edit ▸ Add take once an editor is open', () => {
    const ctx = libraryCtx({
      view: 'editor',
      editor: editorBridge({
        selectedSection: { id: 'sec-1', title: 'Cold open', hasContent: true, reel: false },
      }),
    })
    const groups = buildCommandGroups(ctx, '')
    const rows = groups.flatMap((g) => g.rows)

    const shelfRow = rows.find((r) => r.command.id === 'view.toggleShelf')
    expect(shelfRow?.label).toBe('Show shelf')

    const addTakeRow = rows.find((r) => r.command.id === 'edit.addTake')
    expect(addTakeRow?.label).toBe('Add take to "Cold open"')
  })

  it('routes Add Held Beat through the one registry command used by menu and palette', () => {
    const addHeldBeat = vi.fn()
    const ctx = libraryCtx({
      view: 'editor',
      hasDocument: true,
      editor: editorBridge({
        selectedSection: { id: 'sec-1', title: 'Cold open', hasContent: false, reel: false },
        heldBeatsDeclared: true,
        addHeldBeat,
      }),
    })
    const command = resolveCommands(ctx).find((item) => item.id === 'edit.addHeldBeat')
    expect(command).toBeDefined()
    expect(commandEnabled(command!, ctx)).toBe(true)
    expect(buildCommandGroups(ctx, 'held beat').flatMap((group) => group.rows).map((row) => row.command.id))
      .toContain('edit.addHeldBeat')
    command?.run(ctx)
    expect(addHeldBeat).toHaveBeenCalledOnce()

    const undeclared = { ...ctx, editor: editorBridge({
      selectedSection: { id: 'sec-1', title: 'Cold open', hasContent: false, reel: false },
      heldBeatsDeclared: false,
      addHeldBeat,
    }) }
    expect(commandEnabled(command!, undeclared)).toBe(false)
  })

  it('drops Edit ▸ Add take when the selected section has no words yet', () => {
    const ctx = libraryCtx({
      view: 'editor',
      editor: editorBridge({
        selectedSection: { id: 'sec-1', title: 'Cold open', hasContent: false, reel: false },
      }),
    })
    const rows = buildCommandGroups(ctx, '').flatMap((g) => g.rows)
    expect(rows.find((r) => r.command.id === 'edit.addTake')).toBeUndefined()
  })

  // Promises (ADR 0015). Both rows act on the section the writer is in, and the
  // payoff row must SAY which promise it closes rather than leaving it a guess.
  it('names the section in Edit ▸ Mark as a setup', () => {
    const ctx = libraryCtx({
      view: 'editor',
      editor: editorBridge({
        selectedSection: { id: 'sec-1', title: 'Cold open', hasContent: true, reel: false },
        promisesDeclared: true,
      }),
    })
    const rows = buildCommandGroups(ctx, '').flatMap((g) => g.rows)
    expect(rows.find((r) => r.command.id === 'edit.markPromiseSetup')?.label).toBe(
      'Mark "Cold open" as a setup',
    )
  })

  it('drops the payoff row while nothing has been promised, and names it once something has', () => {
    const editor = editorBridge({
      selectedSection: { id: 'sec-2', title: 'The turn', hasContent: true, reel: false },
      promisesDeclared: true,
    })
    const none = buildCommandGroups(libraryCtx({ view: 'editor', editor }), '').flatMap(
      (g) => g.rows,
    )
    expect(none.find((r) => r.command.id === 'edit.markPromisePayoff')).toBeUndefined()

    const withOpen = buildCommandGroups(
      libraryCtx({
        view: 'editor',
        editor,
        openPromises: [{ id: 'p1', text: 'the gun on the mantel' }],
      }),
      '',
    ).flatMap((g) => g.rows)
    expect(withOpen.find((r) => r.command.id === 'edit.markPromisePayoff')?.label).toBe(
      'Mark as the payoff for "the gun on the mantel"',
    )
  })

  it('closes the most recent open promise, and says so', () => {
    const marked: string[] = []
    const ctx = libraryCtx({
      view: 'editor',
      editor: editorBridge({
        selectedSection: { id: 'sec-3', title: 'The turn', hasContent: true, reel: false },
        promisesDeclared: true,
      }),
      openPromises: [
        { id: 'p1', text: 'the older promise' },
        { id: 'p2', text: 'the newer promise' },
      ],
      markPromisePayoff: (promiseId, sectionId) => marked.push(`${promiseId}:${sectionId}`),
    })
    const row = buildCommandGroups(ctx, '')
      .flatMap((g) => g.rows)
      .find((r) => r.command.id === 'edit.markPromisePayoff')
    expect(row?.label).toBe('Mark as the payoff for "the newer promise"')
    row?.command.run(ctx)
    expect(marked).toEqual(['p2:sec-3'])
  })

  it('drops both promise rows when nothing is selected', () => {
    const ctx = libraryCtx({
      view: 'editor',
      editor: editorBridge({ selectedSection: null }),
      openPromises: [{ id: 'p1', text: 'the gun on the mantel' }],
    })
    const rows = buildCommandGroups(ctx, '').flatMap((g) => g.rows)
    expect(rows.find((r) => r.command.id === 'edit.markPromiseSetup')).toBeUndefined()
    expect(rows.find((r) => r.command.id === 'edit.markPromisePayoff')).toBeUndefined()
  })
})

/**
 * `isPaletteShortcut` used to check `event.code === 'KeyK'` — a PHYSICAL-key match
 * that only fires when the dispatcher also sets `code`. A plain synthetic dispatch
 * (`new KeyboardEvent('keydown', { key: 'k', metaKey: true })`, exactly what a
 * scripted "press ⌘K" leaves `code` unset for) left `code` at its default `''`,
 * so the shortcut silently never matched no matter how it was dispatched — on
 * `window`, on `document`, trusted or synthetic. These tests dispatch REAL
 * `KeyboardEvent`s through REAL `window`/`document` listeners (jsdom's actual DOM
 * event system, not a mocked one) to prove the fix works at the level the bug was
 * reported at, not just as a function call.
 *
 * `onMac()` reads `navigator.userAgent`; jsdom's default UA never contains "Mac" (it
 * reports the host platform, e.g. "darwin", not "Macintosh"), so the default here is
 * the non-Mac path (Ctrl is "mod"). `withUserAgent` forces the Mac path for the
 * tests that need it, and always restores the original value.
 */
describe('isPaletteShortcut (⌘K / Ctrl+K DOM wiring)', () => {
  // jsdom exposes `userAgent` as a GETTER on `Navigator.prototype`, not an own
  // property of `navigator` itself — so there is no own descriptor to save and
  // restore. `withUserAgent` shadows it with an own property; undoing that means
  // deleting the shadow so the prototype getter shows through again, every time.
  afterEach(() => {
    Reflect.deleteProperty(window.navigator, 'userAgent')
  })

  function withUserAgent(userAgent: string): void {
    Object.defineProperty(window.navigator, 'userAgent', { value: userAgent, configurable: true })
  }

  /** Listens on `window`, records whether the palette shortcut fired, then cleans up. */
  function captureOnWindow(): { seen: boolean[]; stop: () => void } {
    const seen: boolean[] = []
    const onKeyDown = (event: KeyboardEvent) => seen.push(isPaletteShortcut(event))
    window.addEventListener('keydown', onKeyDown)
    return { seen, stop: () => window.removeEventListener('keydown', onKeyDown) }
  }

  it('matches a bare key:"k"+ctrlKey synthetic event dispatched on window (non-Mac)', () => {
    // No `code` in the init dict at all — the exact shape a scripted "press Ctrl+K"
    // produces, and the exact shape that used to fail against `event.code === 'KeyK'`.
    const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true })
    expect(event.code).toBe('') // sanity: this synthetic event never set `code`
    const { seen, stop } = captureOnWindow()
    window.dispatchEvent(event)
    stop()
    expect(seen).toEqual([true])
  })

  it('still matches when dispatched on document instead of window (bubbles up)', () => {
    const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true })
    const { seen, stop } = captureOnWindow()
    document.dispatchEvent(event)
    stop()
    expect(seen).toEqual([true])
  })

  it('matches metaKey+k on a Mac user agent, and ctrlKey+k no longer counts there', () => {
    withUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36')
    const meta = new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true, cancelable: true })
    const ctrl = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true })
    expect(isPaletteShortcut(meta)).toBe(true)
    expect(isPaletteShortcut(ctrl)).toBe(false)
  })

  it('is case-insensitive on the key (a scripted "K" still counts)', () => {
    const event = new KeyboardEvent('keydown', { key: 'K', ctrlKey: true, bubbles: true, cancelable: true })
    expect(isPaletteShortcut(event)).toBe(true)
  })

  it('does not fire on isTrusted alone — untrusted dispatches are honoured, not filtered', () => {
    const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true })
    expect(event.isTrusted).toBe(false) // dispatchEvent-created events are never trusted
    expect(isPaletteShortcut(event)).toBe(true)
  })

  it('does not match plain "k" with no modifier held', () => {
    const event = new KeyboardEvent('keydown', { key: 'k' })
    expect(isPaletteShortcut(event)).toBe(false)
  })

  it('does not match with Shift or Alt also held', () => {
    expect(isPaletteShortcut(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, shiftKey: true }))).toBe(
      false,
    )
    expect(isPaletteShortcut(new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, altKey: true }))).toBe(
      false,
    )
  })

  it('does not match with both mod keys held at once', () => {
    const event = new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, metaKey: true })
    expect(isPaletteShortcut(event)).toBe(false)
  })

  it('does not match a different letter', () => {
    const event = new KeyboardEvent('keydown', { key: 'j', ctrlKey: true })
    expect(isPaletteShortcut(event)).toBe(false)
  })
})

/** Type into a React-controlled input the way a real keystroke would (`ProjectBar.test.tsx`'s own helper). */
function type(input: HTMLInputElement, value: string) {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(input, value)
  input.dispatchEvent(new Event('input', { bubbles: true }))
}

describe('CommandPalette (ADR 0123 — runtime axe)', () => {
  let root: Root | null = null
  let host: HTMLDivElement | null = null

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root?.unmount())
    host?.remove()
    host = null
    root = null
    globalThis.IS_REACT_ACT_ENVIRONMENT = false
  })

  it('is axe-clean, open with results showing', async () => {
    // A context with real, currently-runnable commands, so the panel actually lists rows
    // rather than starting from the empty state this file checks separately below.
    const ctx = libraryCtx({ canUndo: true, canRedo: true })
    await act(async () => {
      root?.render(<CommandPalette open ctx={ctx} onClose={() => {}} />)
      await Promise.resolve()
    })
    await expectAxeClean(host!)
  })

  it('is axe-clean, open with a query that matches nothing', async () => {
    const ctx = libraryCtx()
    await act(async () => {
      root?.render(<CommandPalette open ctx={ctx} onClose={() => {}} />)
      await Promise.resolve()
    })
    act(() => type(host!.querySelector<HTMLInputElement>('.cmdk-input')!, 'zzzzqqqqxxxx-not-a-command'))
    // The empty-listbox override is gone (ADR 0123 addendum, 2026-08-26): the listbox
    // is now `hidden` while empty and the "No matching commands" note lives outside it,
    // so this proves the fix with the real axe defaults rather than an override.
    await expectAxeClean(host!)
  })
})

/**
 * The shared focus trap (ADR 0124). Live-browser recon (chromium, the built bundle,
 * 2026-08-26) found two Tab presses walking focus input → the listbox's own
 * browser-assigned scrollable-region tab stop → `<body>`, clean out of an open
 * `aria-modal` dialog — a real, reproduced defect, not a code-read hypothesis.
 *
 * The palette has exactly ONE real tab stop inside `.cmdk-panel` (the input; the
 * result rows are deliberately not focusable, APG combobox-style — `focusableWithin`
 * never selects them), so `useFocusTrap`'s wrap is a degenerate case: first and last
 * are the same element, and "wrapping" means Tab/Shift+Tab both keep the keyboard on
 * it. jsdom has no native Tab-advance to watch fail (HANDOFF blindness 6/7), so the
 * observable proof the trap intercepted the key is `defaultPrevented` — the same
 * "assert the invariant, not an outcome jsdom cannot show" rule HANDOFF states for
 * every other harness-blind fact.
 */
describe('CommandPalette (ADR 0124 — the shared focus trap)', () => {
  let root: Root | null = null
  let host: HTMLDivElement | null = null

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root?.unmount())
    host?.remove()
    host = null
    root = null
    globalThis.IS_REACT_ACT_ENVIRONMENT = false
  })

  it('traps Tab and Shift+Tab on the input, its own only real tab stop, rather than letting either leave the panel', async () => {
    const ctx = libraryCtx({ canUndo: true, canRedo: true })
    await act(async () => {
      root?.render(<CommandPalette open ctx={ctx} onClose={() => {}} />)
      await Promise.resolve()
    })
    const input = host!.querySelector<HTMLInputElement>('.cmdk-input')!
    expect(document.activeElement).toBe(input)

    let tab!: KeyboardEvent
    act(() => {
      tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })
      input.dispatchEvent(tab)
    })
    expect(tab.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input)

    let shiftTab!: KeyboardEvent
    act(() => {
      shiftTab = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      })
      input.dispatchEvent(shiftTab)
    })
    expect(shiftTab.defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(input)
  })

  it('gives the keyboard back to wherever it came from when it closes (already correct before this unit; verified here for the first time)', async () => {
    const opener = document.createElement('button')
    document.body.append(opener)
    opener.focus()
    const onClose = vi.fn()
    const ctx = libraryCtx()
    await act(async () => {
      root?.render(<CommandPalette open ctx={ctx} onClose={onClose} />)
      await Promise.resolve()
    })
    expect(document.activeElement).not.toBe(opener)
    act(() => {
      host!
        .querySelector('.cmdk-input')!
        .dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
    })
    expect(onClose).toHaveBeenCalledOnce()
    // The restore is deferred one frame (ADR 0126: the target sits inside the `inert`
    // shell until the close re-render commits) — flush that frame before asserting.
    await act(async () => new Promise((resolve) => requestAnimationFrame(() => resolve(undefined))))
    expect(document.activeElement).toBe(opener)
    opener.remove()
  })
})

/**
 * THE PALETTE ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mock 81): the same
 * registry and search as the phone's window sheet. The bar is the field, with Cancel last; the
 * results are rows in cards under their menu paths, no keys printed; the commands no phone More
 * offers are left out; a tap runs its command and closes the palette.
 */
describe('CommandPalette on a phone (Part 8, mock 81)', () => {
  let root: Root | null = null
  let host: HTMLDivElement | null = null

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === COMPACT_QUERY,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      })),
    )
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
  })

  afterEach(() => {
    act(() => root?.unmount())
    host?.remove()
    host = null
    root = null
    vi.unstubAllGlobals()
    globalThis.IS_REACT_ACT_ENVIRONMENT = false
  })

  async function openOnAPhone(ctx: CommandContext, onClose = () => {}) {
    act(() => root?.render(<CommandPalette open ctx={ctx} onClose={onClose} />))
    await lazyViewReady(() => document.body, '.phone-window--palette')
  }
  const field = () => document.querySelector<HTMLInputElement>('.phone-window--palette .phone-sheet__head input')!
  const rowLabels = () => [...document.querySelectorAll('.phone-window--palette .phone-item__line1')].map((row) => row.textContent)

  it('is a window whose bar is the field, focused, with Cancel last; rows in cards under their paths, no keys', async () => {
    await openOnAPhone(libraryCtx({ canUndo: true, canRedo: true }))
    expect(field().getAttribute('aria-label')).toBe('Command palette')
    expect(field().placeholder).toBe('Type a command…')
    expect(document.activeElement).toBe(field())
    expect([...document.querySelectorAll('.phone-sheet__head button')].map((button) => button.textContent)).toEqual(['Cancel'])
    expect(document.querySelector('[role="combobox"], [role="listbox"]')).toBeNull()
    expect(document.querySelectorAll('.phone-window--palette .phone-group__heading').length).toBeGreaterThan(0)
    expect(rowLabels()).toContain('Preferences…')
    expect(document.querySelector('.phone-window--palette kbd, .phone-window--palette .w-kbd')).toBeNull()
    await expectAxeClean(document.querySelector('.phone-sheet-layer')!)
  })

  it('leaves out what no phone More offers: Back up now, Show navigator', async () => {
    const ctx = libraryCtx({ view: 'editor', hasDocument: true, projectTitle: 'The Andalus episode', documentTitle: 'Script', editor: editorBridge() })
    await openOnAPhone(ctx)
    const desk = buildCommandGroups(ctx, '')
      .flatMap((group) => group.rows)
      .filter((row) => row.command.id === 'file.backupNow' || row.command.id === 'view.toggleSections')
      .map((row) => row.label)
    expect(desk).toEqual(['Back up now', 'Show navigator'])
    expect(rowLabels().filter((label) => desk.includes(label ?? ''))).toEqual([])
    expect(rowLabels()).toContain('Preferences…')
  })

  it('narrows as it is typed, says so when nothing matches, and a tap runs the command and closes', async () => {
    const openPreferences = vi.fn()
    const onClose = vi.fn()
    await openOnAPhone(libraryCtx({ openPreferences }), onClose)
    act(() => type(field(), 'zzzzqqqqxxxx-not-a-command'))
    expect(document.querySelector('.phone-window__empty')?.textContent).toBe('No matching commands')
    act(() => type(field(), 'Preferences'))
    const row = [...document.querySelectorAll<HTMLElement>('.phone-window--palette .phone-item__main')].find(
      (button) => button.textContent === 'Preferences…',
    )
    act(() => row?.click())
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(openPreferences).toHaveBeenCalledTimes(1)
  })
})
