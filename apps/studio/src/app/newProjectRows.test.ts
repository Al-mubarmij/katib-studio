import { describe, expect, it, vi } from 'vitest'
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
 * WHAT NEW PROJECT OFFERS — and what it deliberately does not.
 *
 * The studio's front door names PRODUCTIONS. Two registered types are not productions,
 * and both are `hidden` for that reason rather than deleted:
 *
 *  · **the tutorial** (N6) — a thing to read, offered from Help;
 *  · **the blank type** (ADR 0023 §3) — the RESOLVER'S FALLBACK. Every project with no
 *    stored type, and every project whose stored id belongs to a pack that is not
 *    installed, resolves to it. Deleting it would orphan them.
 *
 * Which leaves four rows: **YouTube video**, **Campaign** (ADR 0158, roadmap row 0 —
 * the first production kind that is not a video), **Podcast** (ADR 0238) and **Count it yourself**
 * (ADR 0261, under Start from material). That is a real state of the product,
 * not a placeholder, and it is pinned here in both directions — a type quietly un-hidden
 * turns up in the offer and fails, and a type quietly hidden disappears from it and fails.
 * The list grows when the next production kind ships; growing it means changing this one
 * line ON PURPOSE, which is the whole point of pinning it.
 *
 * The kinds are chosen in the New project window (ADR 0243), which reads this same list
 * (`listOfferedProjectTypes`); `LibraryFrontDoor.test.tsx` pins the window's rows against
 * it. What the menu holds is one row, File ▸ New project…, that opens the window.
 */

/** The types the studio offers today, in pack order. A stored id NEVER moves (ADR 0023 §2). */
const OFFERED = [
  { id: 'project.long-video', label: 'YouTube video' },
  { id: 'project.campaign', label: 'Campaign' },
  { id: 'project.podcast', label: 'Podcast' },
  { id: 'project.stand-up', label: 'Stand-up' },
  { id: 'project.count', label: 'Count it yourself' },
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
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'Writing',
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

/** The File menu's New project rows, after grouping: its own row, and any submenu of that name. */
function fileMenu(context: CommandContext) {
  const file = buildMenus(context).find((menu) => menu.label === 'File')
  expect(file).toBeDefined()
  return file!.items
}

describe('New project offers exactly the non-hidden types', () => {
  it('offers four kinds today, and names them', () => {
    expect(listOfferedProjectTypes().map((type) => ({ id: type.id, label: type.label }))).toEqual(
      OFFERED,
    )
  })

  it('puts one row in the menu, File ▸ New project…, which opens the window that offers them', () => {
    const items = fileMenu(ctx())
    // No submenu of kinds any more: the kinds are the window's (ADR 0243).
    expect(items.some((item) => item.kind === 'submenu' && item.label === 'New project')).toBe(false)
    const row = items.find((item) => item.kind === 'action' && item.id === 'file.newProject')
    expect(row && row.kind === 'action' ? row.label : null).toBe('New project…')
    const openNewProjectWindow = vi.fn()
    const live = fileMenu(ctx({ openNewProjectWindow })).find((item) => item.kind === 'action' && item.id === 'file.newProject')
    if (live?.kind === 'action') live.run()
    expect(openNewProjectWindow).toHaveBeenCalledOnce()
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
