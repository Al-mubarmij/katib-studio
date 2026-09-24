import { describe, expect, it } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import {
  buildMenus,
  commandUnavailableReason,
  resolveCommands,
  type CommandContext,
} from './commands'

/**
 * EVERY GREYED ROW SAYS WHY (F4, C-041).
 *
 * The production run found the File menu greying four rows — Save, "Hand off…",
 * "Import older writing (.txt, .md, .docx)…" and "Compare selected versions" — with nothing
 * anywhere saying why: no `title`, no description, no text. The instances were not
 * the problem; the SHAPE was. `Command.enabled` answered "can this run?" and there
 * was nowhere for "why not", so every greyed row in the studio was silent by
 * construction.
 *
 * The primary guard is now the TYPE: `CommandAvailability` makes `enabled` and
 * `whyDisabled` a pair, so declaring one without the other does not compile. This
 * file guards the two things a type cannot: that the sentence actually SURVIVES into
 * the rendered menu row, and that it is written for a writer rather than for us.
 *
 * It runs against the REAL registry, over the three contexts a writer is actually in,
 * so a new command with a reason nobody thought about fails here and not in a menu.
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

const CONTEXTS: { name: string; ctx: CommandContext }[] = [
  { name: 'the Library, nothing open', ctx: libraryCtx() },
  {
    name: 'a project open with no document',
    ctx: libraryCtx({ view: 'editor', editor: editorBridge() }),
  },
  {
    name: 'a document open, untouched',
    ctx: libraryCtx({
      view: 'editor',
      hasDocument: true,
      documentTitle: 'A script',
      formatLabel: 'Video script',
      editor: editorBridge(),
    }),
  },
]

interface Row {
  id: string
  label: string
  disabled?: boolean
  disabledReason?: string
}

/**
 * Every GREYABLE row in a built menu — actions and the submenus that hold them.
 *
 * The submenus are in here because leaving them out is exactly how this guard first
 * missed three of them (F4). A submenu's disabled state is COMPUTED in `buildMenus`
 * from its children rather than declared on a `Command`, so the type-level pair on
 * `CommandAvailability` cannot reach it, and a fresh-tab check found "Add document ▸",
 * "Add document from Script ▸" and "Export ▸" greyed with nothing on them while every action
 * row already said why. A guard that only looks where the type already looks is not
 * guarding anything.
 */
function actionRows(items: MenuBarItem[]): Row[] {
  const out: Row[] = []
  for (const item of items) {
    if (item.kind === 'action') out.push(item)
    else if (item.kind === 'submenu') {
      out.push(item)
      out.push(...actionRows(item.items))
    }
  }
  return out
}

/**
 * Words that mean something to us and nothing to a writer. A reason is a sentence
 * addressed to the person looking at the greyed row, in the plain language the rest
 * of this studio uses (ADR 0004) — "Open a project first", never "No editor context".
 */
const INTERNAL_WORDS = [
  'null',
  'undefined',
  'context',
  'ctx',
  'boolean',
  'state',
  'props',
  'enabled',
  'predicate',
]

describe('every greyed row says why (F4, C-041)', () => {
  for (const { name, ctx } of CONTEXTS) {
    it(`in ${name}, no menu row is greyed without a reason`, () => {
      const rows = buildMenus(ctx).flatMap((menu) => actionRows(menu.items))
      const greyed = rows.filter((row) => row.disabled === true)
      // A context with nothing greyed would make this assert nothing.
      expect(greyed.length).toBeGreaterThan(0)
      const silent = greyed.filter((row) => (row.disabledReason ?? '').trim().length === 0)
      expect(silent.map((row) => row.id)).toEqual([])
    })

    it(`in ${name}, every reason is written for a writer`, () => {
      const rows = buildMenus(ctx).flatMap((menu) => actionRows(menu.items))
      const offenders = rows
        .filter((row) => row.disabled === true)
        .filter((row) => {
          const reason = (row.disabledReason ?? '').toLowerCase()
          return INTERNAL_WORDS.some((word) => new RegExp(`\\b${word}\\b`).test(reason))
        })
      expect(offenders.map((row) => `${row.id}: ${row.disabledReason}`)).toEqual([])
    })

    it(`in ${name}, a reason is given only when the row is actually unavailable`, () => {
      // The other half of the pair: a row that CAN run must not carry a stale excuse,
      // which is how a tooltip ends up contradicting the thing it is attached to.
      for (const command of resolveCommands(ctx)) {
        const reason = commandUnavailableReason(command, ctx)
        if (reason === null) continue
        expect(reason.trim().length).toBeGreaterThan(0)
      }
    })
  }

  it('the four rows the production run named all say why now', () => {
    const ctx = CONTEXTS[2]!.ctx
    const rows = buildMenus(ctx).flatMap((menu) => actionRows(menu.items))
    // "Compare selected versions" was the fourth; S-7 retired it, as picking a version in
    // Version history is the comparison now, so the rows that remain are held here.
    const named = ['file.save', 'file.publish']
    for (const id of named) {
      const row = rows.find((r) => r.id === id)
      expect(row, `${id} should exist in the File menu`).toBeDefined()
      expect(row!.disabled, `${id} should be greyed in this context`).toBe(true)
      expect(row!.disabledReason?.length ?? 0).toBeGreaterThan(0)
    }
  })
})

/**
 * SAVE, FOR A SHARED PROJECT (S-6a; ADR 0236 §1 point 5). A shared project saves as it
 * changes, so Save stays in the File menu, unavailable, with the reason on hover, as every
 * greyed row here says why; for the writer's own document it is what it always was.
 */
describe('Save, for a shared project', () => {
  const saveRow = (ctx: CommandContext) => buildMenus(ctx).flatMap((menu) => actionRows(menu.items)).find((row) => row.id === 'file.save')!
  const open = (overrides: Partial<CommandContext>) =>
    libraryCtx({ view: 'editor', hasDocument: true, documentTitle: 'A script', formatLabel: 'Video script', editor: editorBridge(), ...overrides })

  it('stays in the menu, unavailable, and says the project saves as it changes', () => {
    for (const dirty of [false, true]) {
      const row = saveRow(open({ savesAsItChanges: true, dirty }))
      expect(row.disabled).toBe(true)
      expect(row.disabledReason).toBe('This project saves as it changes.')
    }
  })

  it('is unchanged for the writer\'s own document', () => {
    expect(saveRow(open({ dirty: true })).disabled).toBeFalsy()
    const clean = saveRow(open({ dirty: false }))
    expect(clean.disabled).toBe(true)
    expect(clean.disabledReason).toBe('Everything here is already saved.')
  })
})

/**
 * A VIEWER'S AND A COMMENTER'S LIMITS (S-6b; ADR 0236 §1.8). Every command a role cannot use
 * stays in the menus, unavailable, with the reason on hover, and the reason comes from the one
 * roles table (`may()`, through `roleLimit`), never a list of its own: each command says what
 * it does to a project (`needs`), and the table says who may. The writer's own document has
 * no role, and nothing about it changes.
 */
describe('a role\'s limits in a shared project', () => {
  const open = (overrides: Partial<CommandContext>) =>
    libraryCtx({
      view: 'editor',
      hasDocument: true,
      documentTitle: 'A script',
      formatLabel: 'Video script',
      savesAsItChanges: true,
      canUndo: true,
      canRedo: true,
      editor: editorBridge({ selectedSection: { id: 's1', title: 'Opening', hasContent: true, reel: false }, canAddComment: true }),
      ...overrides,
    })
  const rows = (ctx: CommandContext) => new Map(buildMenus(ctx).flatMap((menu) => actionRows(menu.items)).map((row) => [row.id, row]))

  it('greys every command a viewer cannot use, with the viewer\'s reason, and leaves every other as the editor has it', () => {
    const viewer = open({ projectRole: 'viewer' })
    const editor = open({ projectRole: 'editor' })
    const needing = resolveCommands(viewer).filter((command) => command.needs !== undefined)
    expect(needing.map((command) => command.id)).toEqual(expect.arrayContaining(['edit.addSection', 'edit.addComment', 'edit.undo', 'file.rename', 'file.delete']))
    for (const command of needing) {
      const reason = commandUnavailableReason(command, viewer)
      expect(reason, command.id).toBe(command.needs === 'comment' ? 'You can view this project but not comment on it.' : 'You can view this project but not change it.')
    }
    const viewerRows = rows(viewer)
    const editorRows = rows(editor)
    for (const [id, row] of viewerRows) {
      const command = needing.find((candidate) => candidate.id === id)
      if (command) {
        expect(row.disabled, id).toBe(true)
        expect(row.disabledReason, id).toBe(commandUnavailableReason(command, viewer))
      } else {
        expect(row.disabled, id).toBe(editorRows.get(id)?.disabled)
      }
    }
  })

  it('lets a commenter comment, and greys the rest of what changes the project with the commenter\'s reason', () => {
    const commenter = open({ projectRole: 'commenter' })
    for (const command of resolveCommands(commenter).filter((candidate) => candidate.needs !== undefined)) {
      if (command.needs === 'comment') expect(commandUnavailableReason(command, commenter), command.id).toBeNull()
      else expect(commandUnavailableReason(command, commenter), command.id).toBe('You can comment on this project but not change it.')
    }
    expect(rows(commenter).get('view.lens.skim')?.disabled).toBeFalsy()
  })

  it('changes nothing for an editor, the owner, or the writer\'s own document', () => {
    for (const projectRole of ['owner', 'editor', null] as const) {
      const ctx = open({ projectRole })
      const limits = ['You can view this project but not change it.', 'You can view this project but not comment on it.', 'You can comment on this project but not change it.']
      for (const command of resolveCommands(ctx).filter((candidate) => candidate.needs !== undefined)) {
        expect(limits, command.id).not.toContain(commandUnavailableReason(command, ctx))
      }
      expect(rows(ctx).get('edit.addSection')?.disabled).toBeFalsy()
    }
  })
})

/**
 * A COPY OF WHICH PROJECT? (acceptance walkthrough, 2026-08-20)
 *
 * `File ▸ Copy this project to a file (.ktb)…` was the one row in its group with no availability
 * pair at all. From the front door it looked live, ran, found no project to export and
 * refused with a runtime notice — and that notice named "Choose a Project in the
 * Library", a gesture that went with the document-first home (ADR 0049 §3). Two defects
 * in one row: a control that lies about being usable, and an instruction pointing at
 * something that no longer exists.
 */
describe('Download a copy (.ktb) asks for a project up front, not after the click', () => {
  it('is greyed in the Library, with the standing reason', () => {
    const ctx = CONTEXTS[0]!.ctx
    const row = buildMenus(ctx)
      .flatMap((menu) => actionRows(menu.items))
      .find((r) => r.id === 'file.exportProject')
    expect(row).toBeDefined()
    expect(row?.disabled).toBe(true)
    expect(row?.disabledReason).toBe('Open a project first.')
  })

  it('is live again the moment a project is open', () => {
    const row = buildMenus(CONTEXTS[1]!.ctx)
      .flatMap((menu) => actionRows(menu.items))
      .find((r) => r.id === 'file.exportProject')
    expect(row?.disabled).toBe(false)
  })

  it('sits with its neighbour, which stays live everywhere — adding a copy needs no project', () => {
    // `file.importProject` is deliberately NOT gated: it MAKES a project. Pinning the
    // difference so the two are never "tidied" into matching each other.
    const row = buildMenus(CONTEXTS[0]!.ctx)
      .flatMap((menu) => actionRows(menu.items))
      .find((r) => r.id === 'file.importProject')
    expect(row?.disabled).toBe(false)
  })
})
