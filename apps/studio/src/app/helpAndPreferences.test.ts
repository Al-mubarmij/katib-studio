/**
 * HELP AND PREFERENCES, AS THE REGISTRY SEES THEM (N6, ADR 0034).
 *
 * Every surface in this studio reads one command list, and this file checks the three
 * rows N6 adds against it — because the alternative is what the comment-discoverability
 * failure taught on 2026-08-15: a capability nobody can find is not a capability. A
 * Preferences window with no menu row, or a Help home reachable only if you already knew
 * to look, would repeat that failure at the exact moment this phase exists to end it.
 *
 * It also pins the tutorial project's ONE deliberate asymmetry: it is a registered,
 * resolvable project type that the New project window must not offer.
 */
import { describe, expect, it, vi } from 'vitest'
import {
  TUTORIAL_PROJECT_TYPE,
  formatFor,
  listOfferedProjectTypes,
  listProjectTypes,
  projectTypeFor,
} from '@katib/packs'
import { createDocument } from '@katib/core'
import {
  buildMenus,
  buildShortcutRows,
  commandEnabled,
  commandLabel,
  resolveCommands,
  type CommandContext,
  type LiveContext,
} from './commands'
import type { MenuBarAction } from '@/pages/editor/MenuBar'

function context(overrides: Partial<CommandContext> = {}): CommandContext {
  const noop = () => {}
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Why Chernobyl Exploded',
    formatLabel: null,
    formatId: null,
    sourceRoleLabel: 'Script',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: [{ id: 'format.long-video', label: 'Video script' }],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'A project',
    exportEntries: [],
    editor: null,
    openNewProjectWindow: noop,
    addDocument: noop,
    save: noop,
    deleteDocument: noop,
    close: noop,
    exportProject: noop,
    backupNow: noop,
    importProject: noop,
    openBackCatalogueImport: noop,
    showDeletedDocuments: noop,
    exportFile: noop,
    addSection: noop,
    removeSection: noop,
    addTake: noop,
    toggleReel: noop,
    promoteShort: noop,
    shortPromotion: null,
    saveLine: noop,
    openPromises: [],
    markPromiseSetup: noop,
    markPromisePayoff: noop,
    keepPromiseFromElsewhere: noop,
    materials: [],
    linkMaterial: noop,
    removeMaterial: noop,
    undo: noop,
    redo: noop,
    openPalette: noop,
    openPreferences: noop,
    openHelp: noop,
    openTutorial: noop,
    openAbout: noop,
    accountsShown: false,
    openShare: noop,
    ...overrides,
  }
}

const find = (ctx: CommandContext, id: string) =>
  resolveCommands(ctx).find((command) => command.id === id)

describe('Preferences is reachable', () => {
  it('has a File-menu row on the conventional key', () => {
    const ctx = context()
    const command = find(ctx, 'file.preferences')
    expect(command).toBeDefined()
    expect(command?.menu).toEqual(['File'])
    // ⌘, — Scrivener for Windows, VS Code and macOS itself all use it, and nothing
    // else in this registry claims it.
    expect(command?.shortcut).toBe('Mod+,')
    const claims = resolveCommands(ctx).filter((other) => other.shortcut === 'Mod+,')
    expect(claims).toHaveLength(1)
  })

  it('works in the LIBRARY as well as the editor — the writer with no project yet', () => {
    // This is the whole reason it is not an editor command: the person who most needs
    // to set a pace or a theme has not made a project.
    const library = context({ view: 'library', editor: null, hasDocument: false })
    expect(commandEnabled(find(library, 'file.preferences')!, library)).toBe(true)
  })

  it('sits in its own separator group, because it acts on the studio', () => {
    const ctx = context()
    const file = buildMenus(ctx).find((menu) => menu.label === 'File')
    const row = find(ctx, 'file.preferences')
    expect(file).toBeDefined()
    expect(row?.group).toBe('preferences')
    // Nothing else shares that group, so a separator is drawn above it.
    const sharing = resolveCommands(ctx).filter((other) => other.group === 'preferences')
    expect(sharing).toHaveLength(1)
  })

  it('is called what every other application calls it', () => {
    expect(commandLabel(find(context(), 'file.preferences')!, context())).toBe('Preferences…')
  })
})

describe('Help is reachable', () => {
  it('is a real row now, not the labelled placeholder N5 shipped', () => {
    const ctx = context()
    const command = find(ctx, 'help.home')
    expect(command).toBeDefined()
    expect(command?.menu).toEqual(['Help'])
    expect(commandLabel(command!, ctx)).toBe('Studio help')
    expect(commandEnabled(command!, ctx)).toBe(true)
    // The placeholder wording must not survive anywhere.
    expect(commandLabel(command!, ctx)).not.toMatch(/later phase/i)
  })

  it('offers the tutorial project from the Help menu, where Scrivener offers its own', () => {
    const ctx = context()
    const command = find(ctx, 'help.tutorial')
    expect(command?.menu).toEqual(['Help'])
    expect(commandEnabled(command!, ctx)).toBe(true)
    expect(commandEnabled(command!, context({ view: 'library', editor: null }))).toBe(true)
  })

  it('runs the tutorial through the ordinary project route, not a route of its own', () => {
    let asked: string | null = null
    const ctx = context({ openTutorial: () => (asked = TUTORIAL_PROJECT_TYPE.id) })
    find(ctx, 'help.tutorial')?.run(ctx)
    expect(asked).toBe('project.tutorial')
  })

  it('keeps the studio at six menus', () => {
    const labels = buildMenus(context()).map((menu) => menu.label)
    expect(labels).toEqual(['File', 'Edit', 'Insert', 'Markers', 'View', 'Help'])
  })
})

describe('the Shortcuts page reads the one registry', () => {
  it('lists every command that has a key, with its menu path and its formatted keys', () => {
    const ctx = context()
    const rows = buildShortcutRows(ctx)
    const save = rows.find((row) => row.id === 'file.save')
    expect(save?.path).toBe('File')
    expect(save?.keys).toMatch(/S$/)
    expect(rows.some((row) => row.id === 'file.preferences')).toBe(true)
  })

  it('lists nothing that has no key — that question is the palette’s', () => {
    const rows = buildShortcutRows(context())
    const withoutKeys = resolveCommands(context())
      .filter((command) => !command.shortcut)
      .map((command) => command.id)
    for (const id of withoutKeys) expect(rows.some((row) => row.id === id)).toBe(false)
  })

  it('cannot claim a key the menus do not have — every row IS a resolved command', () => {
    const ctx = context()
    const ids = new Set(resolveCommands(ctx).map((command) => command.id))
    for (const row of buildShortcutRows(ctx)) expect(ids.has(row.id)).toBe(true)
  })
})

describe('the tutorial project', () => {
  it('is registered and resolvable, so one already on disk keeps working', () => {
    expect(listProjectTypes().map((type) => type.id)).toContain('project.tutorial')
    expect(projectTypeFor('project.tutorial').id).toBe('project.tutorial')
  })

  it('is NOT offered in the New project window — it is not a kind of work', () => {
    expect(listOfferedProjectTypes().map((type) => type.id)).not.toContain('project.tutorial')
    expect(listOfferedProjectTypes().map((type) => type.id)).toContain('project.long-video')
  })

  it('is a YouTube video project in every other respect, so it teaches the real studio', () => {
    expect(TUTORIAL_PROJECT_TYPE.rootNodes).toEqual([
      'brief',
      'documents',
      'materials',
      'terms',
      'keywords',
    ])
    // Packaging and Deliverables hang under each DOCUMENT (ADR 0037 §2), so the
    // tutorial teaches the shape a real job has.
    expect(TUTORIAL_PROJECT_TYPE.documentNodes).toEqual(['packaging', 'deliverables'])
    expect(TUTORIAL_PROJECT_TYPE.packagingProfileId).toBe('packaging.youtube')
    expect(TUTORIAL_PROJECT_TYPE.deliverablesProfileId).toBe('deliverables.long-video')
    expect(TUTORIAL_PROJECT_TYPE.publishRecipeId).toBe('publish.long-video')
    // The same one-script cap a real job has (ADR 0029).
    expect(TUTORIAL_PROJECT_TYPE.singleDocumentFormatIds).toEqual(['format.long-video'])
  })

  it('seeds a REAL document — ordinary records, nothing that marks it as a tutorial', async () => {
    const seed = TUTORIAL_PROJECT_TYPE.documents[0]!
    const doc = createDocument(formatFor(seed.formatId), {
      now: '2026-08-17T00:00:00.000Z',
      title: seed.title,
      content: await seed.loadContent!(),
    })
    expect(doc.formatId).toBe('format.long-video')
    expect(doc.sections.length).toBeGreaterThan(3)
    expect(doc.sections.every((section) => section.body.trim().length > 0)).toBe(true)
    expect(doc.materials).toHaveLength(1)
    expect(doc.brief?.fields['key-message']).toBeTruthy()
    // Not a mode: there is no flag anywhere on the document saying what it is.
    expect(JSON.stringify(doc)).not.toMatch(/"tutorial"/i)
  })

  it('teaches the two languages the studio is for', async () => {
    const bodies = ((await TUTORIAL_PROJECT_TYPE.documents[0]?.loadContent?.())?.sections ?? [])
      .map((section) => `${section.title}\n${section.body}`)
      .join('\n')
    // At least one section is Arabic, so a writer meets a right-to-left paragraph on
    // their first day rather than on a deadline.
    expect(bodies).toMatch(/[؀-ۿ]/)
  })

  it('marks one section as a Short, so the lens and the export are not empty', async () => {
    const sections = (await TUTORIAL_PROJECT_TYPE.documents[0]?.loadContent?.())?.sections ?? []
    expect(sections.filter((section) => section.reel === true)).toHaveLength(1)
  })

  it('widens no record through the SEED itself — the worked-example half is performed by the provider (ADR 0034 addendum 4)', async () => {
    const seed = TUTORIAL_PROJECT_TYPE.documents[0]!
    const doc = createDocument(formatFor(seed.formatId), {
      now: '2026-08-17T00:00:00.000Z',
      title: seed.title,
      content: await seed.loadContent!(),
    })
    // The tutorial is a worked example, but the comments, packaging, deliverables and
    // links are performed AT BIRTH by the provider (`tutorialSeed.ts`), never by widening
    // `DocumentSeedContent` (owner ruling). So the bare seed still carries none of them —
    // which is exactly what proves the DTO was not widened. The performed records
    // themselves are asserted end-to-end in `tutorialPerformsAtBirth.test.tsx`.
    expect(doc.comments ?? []).toHaveLength(0)
    expect(doc.packaging).toBeUndefined()
    expect(doc.deliverables).toBeUndefined()
    expect(doc.passageLinks ?? []).toHaveLength(0)
  })
})

describe("a menu row's run is made once (ADR 0153's first leftover)", () => {
  const row = (ctx: CommandContext, live: LiveContext): MenuBarAction => {
    const file = buildMenus(ctx, live).find((menu) => menu.label === 'File')
    const found = file?.items.find((item) => item.kind === 'action' && item.id === 'file.preferences')
    if (found?.kind !== 'action') throw new Error('File has no Preferences row')
    return found
  }

  it('is the same function from one build to the next, and runs in the context of the moment', () => {
    const first = vi.fn()
    const second = vi.fn()
    const live: LiveContext = { current: context({ openPreferences: first }) }

    const before = row(live.current, live)
    live.current = context({ openPreferences: second, dirty: true })
    const after = row(live.current, live)
    expect(after.run).toBe(before.run)

    // The row drawn before the context changed still acts on what is true now.
    before.run()
    expect(first).not.toHaveBeenCalled()
    expect(second).toHaveBeenCalledOnce()
  })

  it('does nothing once its command is no longer available', () => {
    const save = vi.fn()
    const live: LiveContext = { current: context({ dirty: true, save }) }
    const drawn = buildMenus(live.current, live)
      .flatMap((menu) => menu.items)
      .find((item) => item.kind === 'action' && item.id === 'file.save')
    if (drawn?.kind !== 'action') throw new Error('File has no Save row')
    expect(drawn.disabled).toBe(false)
    live.current = context({ dirty: false, save })
    drawn.run()
    expect(save).not.toHaveBeenCalled()
  })
})
