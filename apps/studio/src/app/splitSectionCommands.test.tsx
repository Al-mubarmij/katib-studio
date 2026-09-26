/**
 * THE THREE SECTION-DIVIDING ROWS, AND WHEN EACH IS OFFERED (ADR 0166).
 *
 * The acts themselves are proved in `packages/core/src/sectionSplit.test.ts` (what moves
 * where) and in `pages/editor/SplitSection.integration.test.tsx` (one undo step, and the
 * refusal's own sentence). What is pinned here is the part a writer READS: a row that
 * names the section it will divide and the one it will take in, and that greys out with
 * a reason rather than acting on nothing.
 *
 * It lives in `app/` beside the registry it reads, because a page may not import from
 * `app/` (FSD layering, ADR 0002) — the same reason `shortcuts.test.ts` sits here.
 */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { describe, expect, it } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { MenuBar, type MenuBarAction } from '@/pages/editor/MenuBar'
import {
  buildMenus,
  commandEnabled,
  commandLabel,
  commandUnavailableReason,
  resolveCommands,
  type Command,
  type CommandContext,
} from './commands'
import { parseShortcut } from '@/shared/shortcutLabel'

/* ---- the three rows, and when each is offered ------------------------------- */

function editorBridge(overrides: Partial<EditorCommandBridge>): EditorCommandBridge {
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

function contextFor(editor: EditorCommandBridge | null, over: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Script',
    formatLabel: 'Video script',
    formatId: 'format.long-video',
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
    projectTitle: 'A job',
    exportEntries: [],
    editor,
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
    ...over,
  }
}

function rowsFor(editor: EditorCommandBridge | null) {
  const context = contextFor(editor)
  const byId = new Map(resolveCommands(context).map((command) => [command.id, command]))
  /** One row, as a menu would render it — label, greyed state and its reason. */
  const row = (id: string) => {
    const command: Command | undefined = byId.get(id)
    if (!command) throw new Error(`No "${id}" row in the registry`)
    return {
      label: commandLabel(command, context),
      enabled: commandEnabled(command, context),
      why: commandUnavailableReason(command, context),
      shortcut: command.shortcut,
      menu: command.menu,
    }
  }
  return row
}

const IN_A_SECTION = { id: 'one', title: 'The long one', hasContent: true, reel: false }

describe('the three rows say what they will do, and grey out when they cannot', () => {
  it('names the section it will divide, and the one it will take in', () => {
    const row = rowsFor(
      editorBridge({
        selectedSection: IN_A_SECTION,
        nextSection: { id: 'two', title: 'What follows' },
      }),
    )
    expect(row('edit.splitSection').label).toBe('Split "The long one" here')
    expect(row('edit.insertSectionHere').label).toBe('Insert a section here')
    expect(row('edit.joinSectionWithNext').label).toBe('Join with "What follows"')
    // All three keep a menu-bar home, so none is reachable only by right-click.
    expect(row('edit.splitSection').menu).toEqual(['Insert'])
    expect(row('edit.insertSectionHere').menu).toEqual(['Insert'])
    expect(row('edit.joinSectionWithNext').menu).toEqual(['Insert'])
  })

  it('falls back to naming the place when there is no title to name', () => {
    const row = rowsFor(
      editorBridge({ selectedSection: IN_A_SECTION, nextSection: { id: 'two', title: '' } }),
    )
    expect(row('edit.joinSectionWithNext').label).toBe('Join with the next section')
  })

  it('greys the pair with no place in the writing, and the join on the last section', () => {
    const nowhere = rowsFor(editorBridge({ selectedSection: null, nextSection: null }))
    expect(nowhere('edit.splitSection').enabled).toBe(false)
    expect(nowhere('edit.splitSection').why).toBe('Put the cursor where the new section should start.')
    expect(nowhere('edit.insertSectionHere').enabled).toBe(false)
    expect(nowhere('edit.joinSectionWithNext').enabled).toBe(false)
    expect(nowhere('edit.joinSectionWithNext').why).toBe('Put the cursor in a section first.')

    const lastSection = rowsFor(editorBridge({ selectedSection: IN_A_SECTION, nextSection: null }))
    expect(lastSection('edit.splitSection').enabled).toBe(true)
    expect(lastSection('edit.joinSectionWithNext').enabled).toBe(false)
    expect(lastSection('edit.joinSectionWithNext').why).toBe(
      'This is the last section — there is nothing after it to join.',
    )
  })

  it('carries the split chord the corpus grounds, and writes the join as its inverse', () => {
    const row = rowsFor(
      editorBridge({ selectedSection: IN_A_SECTION, nextSection: { id: 'two', title: 'Next' } }),
    )
    expect(row('edit.splitSection').shortcut).toBe('Mod+Alt+K')
    // Shift inverts, the way this registry already writes undo and redo — so the join is
    // the split's own chord plus Shift, and a writer who knows one knows the other.
    expect(row('edit.joinSectionWithNext').shortcut).toBe('Mod+Alt+Shift+K')
    const split = parseShortcut(row('edit.splitSection').shortcut!)
    const join = parseShortcut(row('edit.joinSectionWithNext').shortcut!)
    expect({ ...join, shift: false }).toEqual(split)
  })
})

/* ---- each act's rule, stated once, on its row (ADR 0242 §4) ------------------ */

/** The Insert menu's rows, as the menu bar is handed them. */
function insertRows(editor: EditorCommandBridge | null) {
  const insert = buildMenus(contextFor(editor)).find((menu) => menu.label === 'Insert')
  if (!insert) throw new Error('No Insert menu')
  return new Map(
    insert.items
      .filter((item): item is MenuBarAction => item.kind === 'action')
      .map((item) => [item.id, item]),
  )
}

describe('the split and the join each state their rule once, on their own row', () => {
  it('carries what a split keeps and what a join keeps and drops, in the record’s words', () => {
    const rows = insertRows(
      editorBridge({ selectedSection: IN_A_SECTION, nextSection: { id: 'two', title: 'Next' } }),
    )
    expect(rows.get('edit.splitSection')?.help).toBe(
      'The first part keeps its Held Beats, promise marks, Short mark, takes and translation. The new part gets a copy of the role, unless the role allows one section, and the lanes and Material links. A comment, link or mark goes with its words.',
    )
    expect(rows.get('edit.joinSectionWithNext')?.help).toBe(
      'The first section’s title and role stand, and the second’s are dropped. The second’s takes are re-filed under the joined section. A blank line separates two bodies that were written apart.',
    )
    // A row whose label already says what it does carries no second sentence.
    expect(rows.get('edit.addSection')?.help).toBeUndefined()
    expect(rows.get('edit.removeSection')?.help).toBeUndefined()
  })

  it('shows the rule on the available row and the reason on the greyed one, from the menu bar', () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true
    const host = document.createElement('div')
    document.body.append(host)
    const root = createRoot(host)
    const menus = buildMenus(
      contextFor(editorBridge({ selectedSection: IN_A_SECTION, nextSection: null })),
    )
    act(() => {
      root.render(<MenuBar menus={menus} />)
    })
    const top = [...host.querySelectorAll<HTMLButtonElement>('button')].find((b) => b.textContent === 'Insert')!
    const at = { bubbles: true, cancelable: true, clientX: 5, clientY: 5, button: 0 }
    act(() => {
      top.dispatchEvent(new MouseEvent('mousedown', at))
      top.dispatchEvent(new MouseEvent('mouseup', at))
      top.dispatchEvent(new MouseEvent('click', at))
    })
    const item = (words: string) =>
      [...document.querySelectorAll<HTMLElement>('[role="menuitem"]')].find((el) => el.textContent?.startsWith(words))!
    const tooltip = () => document.querySelector('[role="tooltip"]')?.textContent ?? null

    act(() => item('Split "The long one" here').focus())
    expect(tooltip()).toMatch(/^The first part keeps its Held Beats/)
    act(() => item('Join with the next section').focus())
    expect(tooltip()).toBe('This is the last section — there is nothing after it to join.')

    act(() => root.unmount())
    host.remove()
    globalThis.IS_REACT_ACT_ENVIRONMENT = false
  })
})

/* ---- the words follow the act (ADR 0242 §7) ---------------------------------- */

describe('"Add section at end" adds after the last section', () => {
  function addFrom(editor: EditorCommandBridge | null) {
    const added: (string | undefined)[] = []
    const context = contextFor(editor, { addSection: (afterId) => { added.push(afterId) } })
    const command = resolveCommands(context).find((candidate) => candidate.id === 'edit.addSection')!
    return {
      label: commandLabel(command, context),
      run: () => {
        command.run(context)
        return added
      },
    }
  }

  it('adds at the end when the row says so, even from an untitled section', () => {
    const untitled = addFrom(editorBridge({ selectedSection: { ...IN_A_SECTION, title: '' } }))
    expect(untitled.label).toBe('Add section at end')
    expect(untitled.run()).toEqual([undefined])

    const nowhere = addFrom(editorBridge({ selectedSection: null }))
    expect(nowhere.label).toBe('Add section at end')
    expect(nowhere.run()).toEqual([undefined])
  })

  it('adds after the section it names', () => {
    const named = addFrom(editorBridge({ selectedSection: IN_A_SECTION }))
    expect(named.label).toBe('Add section after "The long one"')
    expect(named.run()).toEqual(['one'])
  })
})
