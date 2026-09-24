import { describe, expect, it } from 'vitest'
import {
  BLANK_PROJECT_TYPE,
  TUTORIAL_PROJECT_TYPE,
  listFormats,
  listOfferedProjectTypes,
  listProjectTypes,
  projectTypeFor,
} from '@katib/packs'
import { buildMenus, type CommandContext } from './commands'

/**
 * WHAT `File ▸ New project` OFFERS — and what it deliberately does not.
 *
 * The studio's front door names PRODUCTIONS. Two registered types are not productions,
 * and both are `hidden` for that reason rather than deleted:
 *
 *  · **the tutorial** (N6) — a thing to read, offered from Help;
 *  · **the blank type** (ADR 0023 §3) — the RESOLVER'S FALLBACK. Every project with no
 *    stored type, and every project whose stored id belongs to a pack that is not
 *    installed, resolves to it. Deleting it would orphan them.
 *
 * Which leaves two rows: **YouTube video** and **Campaign** (ADR 0158, roadmap row 0 —
 * the first production kind that is not a video). That is a real state of the product,
 * not a placeholder, and it is pinned here in both directions — a type quietly un-hidden
 * turns up in the menu and fails, and a type quietly hidden disappears from it and fails.
 * The list grows when the next production kind ships; growing it means changing this one
 * line ON PURPOSE, which is the whole point of pinning it.
 *
 * The menu is checked through `buildMenus` rather than by reading the pack, because a row
 * a writer reads is built from the command registry — the pack list and the menu could in
 * principle disagree, and this is the test that says they may not.
 */

/** The types the studio offers today, in pack order. A stored id NEVER moves (ADR 0023 §2). */
const OFFERED = [
  { id: 'project.long-video', label: 'YouTube video' },
  { id: 'project.campaign', label: 'Campaign' },
]

function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'library',
    hasDocument: false,
    documentTitle: '',
    formatLabel: null,
    formatId: null,
    sourceRoleLabel: 'Script',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: listFormats().map((format) => ({ id: format.id, label: format.label })),
    // Exactly what `AppShell` hands the registry: the OFFERED types, in pack order.
    projectTypes: listOfferedProjectTypes().map((type) => ({ id: type.id, label: type.label })),
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'Writing',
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

/** The rows a writer actually reads under File ▸ New project, after grouping. */
function newProjectRows(context: CommandContext): string[] {
  const file = buildMenus(context).find((menu) => menu.label === 'File')
  expect(file).toBeDefined()
  const rows: string[] = []
  for (const item of file!.items) {
    if (item.kind !== 'submenu') continue
    if (item.label !== 'New project') continue
    // `item.items` is `MenuBarItem[]` (a submenu's own row can now be a further
    // submenu — ADR 0135's 2026-08-27 addendum), so a separator is filtered rather
    // than assumed absent; "New project" never actually carries one.
    rows.push(...item.items.flatMap((row) => (row.kind === 'separator' ? [] : [row.label])))
  }
  return rows
}

describe('File ▸ New project offers exactly the non-hidden types', () => {
  it('offers two production kinds today, and names them', () => {
    expect(listOfferedProjectTypes().map((type) => ({ id: type.id, label: type.label }))).toEqual(
      OFFERED,
    )
  })

  it('puts exactly those rows in the menu, so pack and menu can never disagree', () => {
    expect(newProjectRows(ctx())).toEqual(OFFERED.map((type) => type.label))
  })

  it('withholds the two types that are not productions', () => {
    const offered = listOfferedProjectTypes().map((type) => type.id)
    expect(offered).not.toContain(BLANK_PROJECT_TYPE.id)
    expect(offered).not.toContain(TUTORIAL_PROJECT_TYPE.id)
    // `hidden` is a display rule and nothing else — this is the half that says so.
    expect(BLANK_PROJECT_TYPE.hidden).toBe(true)
    expect(TUTORIAL_PROJECT_TYPE.hidden).toBe(true)
  })

  it('keeps the blank type REGISTERED, because it is what untyped projects resolve to', () => {
    // Hiding it must never become deleting it: every project written before types
    // existed, and every project whose pack is no longer installed, lands here
    // (ADR 0023 §3). A deleted blank type would orphan all of them.
    expect(listProjectTypes().map((type) => type.id)).toContain(BLANK_PROJECT_TYPE.id)
    expect(projectTypeFor(undefined).id).toBe(BLANK_PROJECT_TYPE.id)
    expect(projectTypeFor(null).id).toBe(BLANK_PROJECT_TYPE.id)
    expect(projectTypeFor('project.from-a-pack-nobody-installed').id).toBe(BLANK_PROJECT_TYPE.id)
    // And it still resolves to a real, working type — its nodes and nothing behind
    // anything it does not have. The two reference lists (ADR 0186, ADR 0229) are there
    // because the things behind them are the writer's own list and the keywords already
    // on their sections, both of which a project with no type still holds.
    expect(projectTypeFor(undefined).rootNodes).toEqual([
      'documents',
      'materials',
      'terms',
      'keywords',
    ])
  })

  it('offers a SECOND production kind that declares no video anything (ADR 0158)', () => {
    // Roadmap row 0's whole point: a project type that is not a video, so every place
    // that quietly assumed one has to show itself. What it declares, and what it
    // deliberately does not, is the assertion — a Packaging node would mean YouTube's
    // limits had leaked into a production nobody publishes to YouTube.
    const campaign = projectTypeFor('project.campaign')
    expect(campaign.label).toBe('Campaign')
    expect(campaign.documents.map((seed) => seed.formatId)).toEqual(['format.message'])
    expect(campaign.briefProfileId).toBe('brief.campaign')
    expect(campaign.publishRecipeId).toBe('publish.campaign')
    expect(campaign.packagingProfileId).toBeUndefined()
    // It DOES declare a deliverables profile, and its own (ADR 0213): a campaign hands
    // over the languages it runs in, and none of the video's shoot paperwork. ADR 0158
    // left this undeclared, which meant a Campaign had no Deliverables view at all and
    // the Arabic of a copy job could be written nowhere. The profile's own contents are
    // pinned in `deliverablesProfileData.test.ts`.
    expect(campaign.deliverablesProfileId).toBe('deliverables.campaign')
    // It capped the Message at one until ADR 0231. Nothing is capped now: a job holds
    // every alternative the writer wrote, and the fact the cap was standing in for —
    // which Format the one handed-over document is — is declared on its own.
    expect(campaign.singleDocumentFormatIds).toBeUndefined()
    expect(campaign.liveDocumentFormatId).toBe('format.message')
  })

  it('keeps the stored id of the renamed type, because every project on disk carries it', () => {
    // ADR 0049's rename is LABEL-ONLY, the same shape as ADR 0023 §2's
    // `format.long-video` → "Video script". `metadata.projectTypeId` holds this string.
    expect(projectTypeFor('project.long-video').label).toBe('YouTube video')
    expect(projectTypeFor('project.long-video').packagingProfileId).toBe('packaging.youtube')
  })
})
