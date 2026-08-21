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
import { describe, expect, it } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { commandForEvent, resolveCommands, type Command, type CommandContext } from './commands'
import { onMac, parseShortcut } from '@/shared/shortcutLabel'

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
    marks: { comments: true, sourceLinks: true, screenNotes: true, shotPassages: true },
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
    moveTargets: [],
    moveDocumentTo: () => {},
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
    ctrlKey: spec.mod && !onMac(),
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
