import { describe, expect, it } from 'vitest'
import { repurposeTargetsFor, sourceRoleLabelFor } from '@katib/core'
import { formatFor, listFormats } from '@katib/packs'
import { CONTEXT_MENUS, buildContextMenu } from './contextMenus'
import {
  commandEnabled,
  commandLabel,
  deriveSubmenuPath,
  resolveCommands,
  type CommandContext,
} from './commands'

/**
 * N9 — ONE SCRIPT, MANY OUTPUTS (ADR 0038), at the registry.
 *
 * Three things are checked here, and each one is a rule rather than a screenshot: the
 * rows come from PACK DATA and nowhere else, the group is greyed rather than emptied when
 * a document turns into nothing, and the right-click menu on a document row is the File
 * menu's own submenu rather than a second list that could drift from it.
 */

function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Why Chernobyl exploded',
    formatLabel: 'Video script',
    // The Script's own source role, from the pack — the word the derive submenu is named
    // after (ADR 0167). The fixture reads it rather than spelling it, so a pack that
    // renamed the role would move this test with it.
    sourceRoleLabel: sourceRoleLabelFor(formatFor('format.long-video')) ?? '',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: listFormats().map((format) => ({ id: format.id, label: format.label })),
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'Chernobyl',
    exportEntries: [],
    editor: null,
    openNewProjectWindow: () => {},
    addDocument: () => {},
    save: () => {},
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
  keepPromiseFromElsewhere: () => {},
    materials: [],
    linkMaterial: () => {},
    removeMaterial: () => {},
    undo: () => {},
    redo: () => {},
    ...overrides,
  } as CommandContext
}

/** The context a writer is really in: the Script open, with its declared targets. */
function scriptCtx(overrides: Partial<CommandContext> = {}): CommandContext {
  const targets = repurposeTargetsFor(formatFor('format.long-video'), listFormats())
  return ctx({
    repurposeTargets: targets.map((format) => ({ id: format.id, label: format.label })),
    ...overrides,
  })
}

function rowsUnder(context: CommandContext, path: readonly string[]) {
  return resolveCommands(context).filter(
    (command) =>
      (command.menu ?? []).length === path.length &&
      (command.menu ?? []).every((part, i) => part === path[i]),
  )
}

// Nested one level deeper since ADR 0135's 2026-08-27 addendum (owner register row
// 31): the derive submenu now sits inside the File menu's own "Add document ▸" parent
// rather than at the top level. Its last segment is the OPEN document's source role
// since ADR 0167, so the path is resolved from the same context these rows are built
// from — and for a Script that resolves to exactly the row it always read.
const NEW_FROM_SCRIPT = deriveSubmenuPath(ctx())

describe('File ▸ Add document from Script — the rows are pack data', () => {
  it('is one row per Format the open document’s Format declares it turns into', () => {
    const rows = rowsUnder(scriptCtx(), NEW_FROM_SCRIPT)
    expect(rows.map((row) => commandLabel(row, scriptCtx()))).toEqual([
      'Newsletter',
      'Thread',
      'Article',
    ])
  })

  it('is the SAME list the Format declares — nothing in the registry adds to it', () => {
    const declared = repurposeTargetsFor(formatFor('format.long-video'), listFormats())
    const rows = rowsUnder(scriptCtx(), NEW_FROM_SCRIPT)
    expect(rows.map((row) => row.id)).toEqual(
      declared.map((format) => `file.newFromScript.${format.id}`),
    )
  })

  it('does not offer a Short — that is cut from a marked section, not from the whole script', () => {
    const rows = rowsUnder(scriptCtx(), NEW_FROM_SCRIPT)
    expect(rows.some((row) => row.id.includes('short-video'))).toBe(false)
    // And the other route is still there, one menu along.
    expect(resolveCommands(scriptCtx()).some((row) => row.id === 'edit.promoteShort')).toBe(true)
  })

  it('runs the act with the Format id it names', () => {
    const asked: string[] = []
    const context = scriptCtx({ newFromScript: (id) => asked.push(id) })
    const row = rowsUnder(context, NEW_FROM_SCRIPT).find((r) =>
      r.id.endsWith('format.newsletter'),
    )!
    row.run(context)
    expect(asked).toEqual(['format.newsletter'])
  })

  it('is greyed in the library, where there is no document to start from', () => {
    const context = scriptCtx({ view: 'library', hasDocument: false })
    const rows = rowsUnder(context, NEW_FROM_SCRIPT)
    expect(rows).not.toHaveLength(0)
    expect(rows.some((row) => commandEnabled(row, context))).toBe(false)
  })
})

describe('a document that turns into nothing', () => {
  it('keeps the group, with ONE greyed row naming the format — never an empty menu', () => {
    const context = ctx({ repurposeTargets: [], formatLabel: 'Newsletter' })
    const rows = rowsUnder(context, NEW_FROM_SCRIPT)
    expect(rows).toHaveLength(1)
    expect(commandLabel(rows[0]!, context)).toBe('A Newsletter is not made into anything else')
    expect(commandEnabled(rows[0]!, context)).toBe(false)
  })

  it('says so differently when nothing is open at all', () => {
    const context = ctx({ view: 'library', hasDocument: false, formatLabel: null })
    const rows = rowsUnder(context, NEW_FROM_SCRIPT)
    expect(commandLabel(rows[0]!, context)).toBe('Open a document first')
  })
})

describe('the document row’s right-click menu (ADR 0038)', () => {
  it('is the File menu’s own submenu, resolved live', () => {
    const context = scriptCtx()
    const menu = buildContextMenu('tree-document', context)
    const labels = menu.items
      .filter((item) => item.kind === 'action')
      .map((item) => (item.kind === 'action' ? item.label : ''))
    expect(labels.slice(0, 3)).toEqual(['Newsletter', 'Thread', 'Article'])
    // Deriving was the WHOLE menu between ADR 0135 — which cut Duplicate and Move to at
    // every route — and ADR 0231, which put the three cull rows in a group of their own
    // below it. So a separator is back, and it is this menu's own grouping rule drawing
    // it; the derive rows are still the first group, still the File menu's own submenu.
    // Rename… joined last, in a group of its own, when the page stopped drawing the
    // document's name (the owner's ruling, 2026-09-26): the row shows the name, so its own
    // menu renames it there.
    // Move to a folder… (a page that is not its type's own single one) comes from the folders' part, and the
    // delete is last, as in a closed page's menu (ADR 0259 point 12).
    expect(labels.slice(3)).toEqual(['Use this one in the hand-off', 'Set aside', 'Bring back', 'Rename…', 'Delete "Why Chernobyl exploded"'])
    expect(menu.items.findIndex((item) => item.kind === 'separator')).toBe(3)
    expect(menu.items[menu.items.length - 2]?.kind).toBe('separator')
  })

  it('shows the same single greyed row a Format with no targets shows in the menu bar', () => {
    const menu = buildContextMenu('tree-document', ctx({ formatLabel: 'Newsletter' }))
    const first = menu.items[0]
    expect(first?.kind).toBe('action')
    expect(first?.kind === 'action' && first.disabled).toBe(true)
  })

  it('names no command id of its own — a path row cannot become context-menu-only', () => {
    // The rule this whole file is built on (N5): every context-menu row is reachable from
    // the menu bar. A path row is reachable BY CONSTRUCTION, because the path IS the
    // menu-bar home, so it contributes no id for the parity guard to chase.
    const spec = CONTEXT_MENUS['tree-document']
    const paths = spec.rows.flatMap((row) => (typeof row !== 'string' && 'menuPath' in row ? [row] : []))
    expect(paths).toHaveLength(1)
    // The path is RESOLVED from the live context since ADR 0167 — its last segment is the
    // open document's own source role — so what is pinned here is that it resolves to the
    // File menu's derive submenu, not that it is a fixed array.
    const only = paths[0]!
    const resolved =
      typeof only.menuPath === 'function' ? only.menuPath(scriptCtx()) : only.menuPath
    expect(resolved).toEqual(['File', 'Add document', 'Add document from Script'])
  })
})
