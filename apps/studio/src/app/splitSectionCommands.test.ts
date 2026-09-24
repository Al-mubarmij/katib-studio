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
import { describe, expect, it } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import {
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

function rowsFor(editor: EditorCommandBridge | null) {
  const context: CommandContext = {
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
  }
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
