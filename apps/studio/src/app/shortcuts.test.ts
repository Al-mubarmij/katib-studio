/**
 * ONE KEY, ONE COMMAND (F5's walkthrough).
 *
 * `view.toggleSections` ("Show navigator") declared `Mod+B`. So does Bold, through
 * `FORMAT_COMMANDS`. `commandForEvent` walks the registry in order and returns the FIRST
 * match, so Bold won every time and the Navigator's binding was dead — while its menu row
 * went on PRINTING "⌘B" at the writer. Nothing failed, nothing warned: the registry had
 * no rule that a shortcut belongs to one command, so the collision was invisible until
 * somebody pressed the key and watched.
 *
 * That is the shape this project keeps meeting and keeps answering the same way (ADR
 * 0046): a written convention does not hold, an executable one does. `vocabulary.test.ts`
 * pins one meaning per writer-facing word and `patterns.test.ts` one implementation per
 * interactive pattern; this pins one command per keystroke.
 *
 * Two assertions, because the second is the one a writer actually experiences. Uniqueness
 * alone would let a shortcut be declared once and still be unreachable; the dispatch test
 * asks the real question — press this key, do you get the command whose row advertises it?
 *
 * It runs over the REAL registry across several contexts, because a command that only
 * exists once a document is open still competes for the same keyboard.
 */
import { afterEach, describe, expect, it } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { commandForEvent, resolveCommands, type Command, type CommandContext } from './commands'
import { formatShortcut, onMac, parseShortcut } from '@/shared/shortcutLabel'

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

function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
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

/** The registry is not one list: a command can exist only once something is open. */
const CONTEXTS: { name: string; ctx: CommandContext }[] = [
  { name: 'the Library, nothing open', ctx: ctx() },
  { name: 'a project open, no document', ctx: ctx({ view: 'editor', editor: editorBridge() }) },
  {
    name: 'a document open',
    ctx: ctx({
      view: 'editor',
      hasDocument: true,
      documentTitle: 'A script',
      formatLabel: 'Video script',
      editor: editorBridge({ canAddComment: true, heldBeatsDeclared: true }),
    }),
  },
]

const withShortcuts = (context: CommandContext): Command[] =>
  resolveCommands(context).filter((command) => command.shortcut)

/**
 * The keypress a shortcut spec describes. Letters carry `code`, because the registry
 * matches them by PHYSICAL key on purpose so ⌥⌘B still reads as B — a synthetic event
 * without `code` matches nothing at all, which is a trap this project has recorded
 * before (HANDOFF constraint 7).
 */
function eventFor(shortcut: string): KeyboardEvent {
  const spec = parseShortcut(shortcut)
  const letter = /^[a-z]$/i.test(spec.key)
  return new KeyboardEvent('keydown', {
    key: spec.key,
    code: letter ? `Key${spec.key.toUpperCase()}` : spec.key,
    metaKey: spec.mod && onMac(),
    // On a Mac the Control key is its own modifier (⌃), sent when the chord names it.
    ctrlKey: (spec.mod && !onMac()) || spec.ctrl,
    altKey: spec.alt,
    shiftKey: spec.shift,
  })
}

describe('one key, one command', () => {
  it.each(CONTEXTS)('claims each shortcut exactly once in $name', ({ ctx: context }) => {
    const owners = new Map<string, string[]>()
    for (const command of withShortcuts(context)) {
      const key = command.shortcut!
      owners.set(key, [...(owners.get(key) ?? []), command.id])
    }
    const clashes = [...owners.entries()]
      .filter(([, ids]) => ids.length > 1)
      .map(([key, ids]) => `${key} → ${ids.join(' and ')}`)
    // Named in the failure, because "some shortcut is duplicated" is not actionable and
    // the whole point of this guard is that the loser is otherwise silent.
    expect(clashes).toEqual([])
  })

  it.each(CONTEXTS)('runs the command whose own row prints the key, in $name', ({ ctx: context }) => {
    const wrong: string[] = []
    for (const command of withShortcuts(context)) {
      const fired = commandForEvent(eventFor(command.shortcut!), context)
      if (fired?.id !== command.id) {
        wrong.push(`${command.shortcut!} prints on ${command.id} but runs ${fired?.id ?? 'nothing'}`)
      }
    }
    expect(wrong).toEqual([])
  })

  it('is not vacuous — it really does resolve keys, and a free key resolves to nothing', () => {
    const context = CONTEXTS[2]!.ctx
    // A positive control: the guard above would pass trivially if `commandForEvent`
    // returned null for everything, so prove one real key really does reach its command.
    expect(commandForEvent(eventFor('Mod+S'), context)?.id).toBe('file.save')
    // And a chord nothing claims stays unclaimed, so a future binding is free to take it.
    expect(commandForEvent(eventFor('Mod+Shift+Alt+Y'), context)).toBeNull()
  })
})

/**
 * NO MENU ADVERTISES A BROWSER-RESERVED CHORD (A2d, 2026-08-21).
 *
 * The check above catches two commands fighting over one key. It cannot catch the other
 * dead-binding class: a chord the BROWSER eats before the page ever sees it. `File ▸
 * Close` was exactly this — it printed ⌘W, but Chrome and Safari reserve accel+W/T/N for
 * tab and window management and never dispatch them to page content, and `preventDefault()`
 * cannot rescue them (Mozilla bug 1052569; `research/keyboard-and-popover-contracts.md`).
 * So the row advertised a key that could never fire. A2d dropped that key and added this
 * table, so a future command taking a reserved chord fails the build instead of shipping a
 * lie to the writer least able to discover it (the `aria-keyshortcuts` obligation, same
 * research entry).
 *
 * The set is the DEAD chords, not the merely contested ones. `Mod+,` (Preferences) opens
 * Chrome's own settings on macOS and is contested the same way — but it is the
 * platform-standard Preferences chord and the owner's A2d call is to keep it, so it is NOT
 * forbidden here. What IS forbidden is the universally-un-dispatchable accelerator set:
 * `Mod` (with or without `Shift`) + W/T/N. Adding `Option`/`Alt` changes the chord away
 * from the browser's reservation (⌥⌘B is a real, dispatchable studio shortcut), so `alt`
 * lifts the ban.
 */
const BROWSER_RESERVED_KEYS = ['W', 'T', 'N'] // accel + these = the browser's tab/window management

/** Is this chord one the browser keeps for itself and never hands to the page? */
function isBrowserReserved(shortcut: string): boolean {
  const spec = parseShortcut(shortcut)
  return spec.mod && !spec.alt && BROWSER_RESERVED_KEYS.includes(spec.key.toUpperCase())
}

describe('no menu advertises a browser-reserved chord (A2d)', () => {
  it.each(CONTEXTS)('every advertised shortcut is one the browser will dispatch, in $name', ({ ctx: context }) => {
    const dead = withShortcuts(context)
      .filter((command) => isBrowserReserved(command.shortcut!))
      .map((command) => `${command.shortcut!} on ${command.id}`)
    // Named in the failure, because the whole point is that a dead chord is otherwise
    // silent — the menu prints it and the key simply does nothing.
    expect(dead).toEqual([])
  })

  it('catches a reserved chord, lets Option lift the ban, and keeps the contested Preferences chord', () => {
    // Proved by construction, the way vocabulary/patterns prove themselves.
    expect(isBrowserReserved('Mod+W')).toBe(true) // the dead binding A2d removed
    expect(isBrowserReserved('Mod+T')).toBe(true)
    expect(isBrowserReserved('Mod+Shift+N')).toBe(true) // ⌘⇧N (new incognito window) is reserved too
    // Option changes the chord away from the browser's reservation.
    expect(isBrowserReserved('Mod+Alt+W')).toBe(false)
    // The contested-but-kept Preferences chord (owner's A2d call) is not forbidden.
    expect(isBrowserReserved('Mod+,')).toBe(false)
    // And ordinary letter chords are fine — including ⌘⇧X, which A2b takes for strikethrough.
    expect(isBrowserReserved('Mod+Shift+X')).toBe(false)
    expect(isBrowserReserved('Mod+S')).toBe(false)
  })
})

/**
 * A CHORD A MAC SPELLS WITH ITS CONTROL KEY (ADR 0242 §5). Scrivener moves a unit with
 * ⌃⌘↑ and ⌃⌘↓; a keyboard without ⌘ takes the APG's Alt+↑ and Alt+↓. One shortcut string
 * carries both forms, and each platform reads, prints and matches only its own.
 */
describe('moving the section a writer is in, by the chord their platform has', () => {
  const realAgent = navigator.userAgent
  const pretend = (agent: string) =>
    Object.defineProperty(navigator, 'userAgent', { configurable: true, value: agent })
  afterEach(() => pretend(realAgent))

  const inASection = ctx({
    view: 'editor',
    hasDocument: true,
    documentTitle: 'A script',
    formatLabel: 'Video script',
    editor: editorBridge({
      selectedSection: { id: 'two', title: 'Middle', hasContent: true, reel: false },
      previousSection: { id: 'one', title: 'Start' },
      nextSection: { id: 'three', title: 'End' },
    }),
  })
  /** A keydown the way a browser sends it, from inside the writing. */
  function press(init: KeyboardEventInit, keyCode: number): KeyboardEvent {
    const page = document.createElement('div')
    page.contentEditable = 'true'
    const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init })
    Object.defineProperty(event, 'keyCode', { value: keyCode })
    Object.defineProperty(event, 'target', { value: page })
    return event
  }

  it('is ⌃⌘↑ and ⌃⌘↓ on a Mac, printed with the Control glyph, and ⌘↑ alone is not it', () => {
    pretend('Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0)')
    expect(formatShortcut('Ctrl+Mod+ArrowUp | Alt+ArrowUp')).toBe('⌃⌘↑')
    const up = press({ key: 'ArrowUp', code: 'ArrowUp', ctrlKey: true, metaKey: true }, 38)
    expect(commandForEvent(up, inASection)?.id).toBe('edit.moveSectionUp')
    const down = press({ key: 'ArrowDown', code: 'ArrowDown', ctrlKey: true, metaKey: true }, 40)
    expect(commandForEvent(down, inASection)?.id).toBe('edit.moveSectionDown')
    // ⌘↑ goes to the top of the writing on a Mac, and ⌥↑ by paragraph; both stay the page's.
    expect(commandForEvent(press({ key: 'ArrowUp', code: 'ArrowUp', metaKey: true }, 38), inASection)).toBeNull()
    expect(commandForEvent(press({ key: 'ArrowUp', code: 'ArrowUp', altKey: true }, 38), inASection)).toBeNull()
  })

  it('is Alt+↑ and Alt+↓ elsewhere, and reaches the dispatcher from inside the writing', () => {
    pretend('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')
    expect(formatShortcut('Ctrl+Mod+ArrowUp | Alt+ArrowUp')).toBe('Alt+↑')
    const up = press({ key: 'ArrowUp', code: 'ArrowUp', altKey: true }, 38)
    expect(commandForEvent(up, inASection)?.id).toBe('edit.moveSectionUp')
    // Ctrl+↑ moves the caret by paragraph there; the studio does not take it.
    expect(commandForEvent(press({ key: 'ArrowUp', code: 'ArrowUp', ctrlKey: true }, 38), inASection)).toBeNull()
  })

  it('greys each end with its reason', () => {
    const first = ctx({
      view: 'editor',
      hasDocument: true,
      editor: editorBridge({
        selectedSection: { id: 'one', title: 'Start', hasContent: true, reel: false },
        previousSection: null,
        nextSection: { id: 'two', title: 'Middle' },
      }),
    })
    const up = resolveCommands(first).find((command) => command.id === 'edit.moveSectionUp')!
    expect(up.enabled?.(first)).toBe(false)
    expect(up.whyDisabled?.(first)).toBe('This is the first section — there is nothing before it.')
  })
})
