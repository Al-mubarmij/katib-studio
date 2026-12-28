import { describe, expect, it } from 'vitest'
import { CAMPAIGN_PAGES } from '@katib/packs/posts'
import {
  BLANK_PROJECT_TYPE,
  LONG_VIDEO_PROJECT_TYPE,
  formatsAtDocumentLimit,
  listFormats,
  standaloneFormatsFor,
} from '@katib/packs'
import { CAMPAIGN_PROJECT_TYPE } from '@katib/packs/campaign'
import { TYPE_DATA as PODCAST_DATA } from '@katib/packs/podcast'
import {
  commandEnabled,
  commandUnavailableReason,
  resolveCommands,
  type CommandContext,
} from './commands'

/**
 * ONE PROJECT IS ONE VIDEO'S JOB (ADR 0029 — D1), the enforcement half.
 *
 * A YouTube video project holds exactly one Script, and (since ADR 0135) only the
 * documents RELATED to that one video's job. Two seams enforce it here:
 *
 *  1. The cap is pack DATA (`singleDocumentFormatIds` → `formatsAtDocumentLimit`), and
 *     a capped Format the project already holds is GREYED rather than hidden on any
 *     creation row that offers it (ADR 0013's own rule).
 *  2. From-scratch creation itself is pack DATA (`standaloneCreation`, ADR 0135): only
 *     a Format that declares it gets a blank-add row at all. The old generic
 *     `Add document ▸ <every format>` list — where the Script row was the one this
 *     file originally greyed — is gone; a Format with no declaration has NO creation
 *     row, which is a data fact, not a disabled state.
 *
 * (`File ▸ Duplicate` read the same cap seam until ADR 0135 cut the act itself — its
 * A2f pins died with it and are recorded there.)
 */

const SCRIPT = 'format.long-video'
const SHORT = 'format.short-video'
const NAMING = 'format.naming'
const MICROCOPY = 'format.microcopy'
/** The Campaign's pages beside its posts (ADR 0258). */
const PAGES = CAMPAIGN_PAGES.map(({ id }) => id)
const MESSAGE = 'format.message'
const COUNT = 'format.count'
// The Short Format's real label, so these tests mirror production: the collapsed row's
// label is built from the pack's own label ("Add a Short"), and hardcoding it here
// would let the two drift apart in the test but not in the app.
const SHORT_LABEL = listFormats().find((format) => format.id === SHORT)?.label ?? SHORT

function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Script',
    formatLabel: null,
    formatId: null,
    sourceRoleLabel: 'Script',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: listFormats().map((format) => ({
      id: format.id,
      label: format.label,
      ...(format.standaloneCreation === true ? { standaloneCreation: true } : {}),
    })),
    formatsAtLimit: [],
    // Read from the pack exactly as the shell reads it (ADR 0207), so these rows are the
    // real ones a YouTube video project offers rather than a list written here.
    standaloneFormatIds: standaloneFormatsFor(LONG_VIDEO_PROJECT_TYPE, listFormats()),
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'Why Chernobyl Exploded',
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

function addDocumentRows(context: CommandContext): { id: string; enabled: boolean }[] {
  return resolveCommands(context)
    .filter((command) => command.id.startsWith('file.addDocument.'))
    .map((command) => ({
      id: command.id.slice('file.addDocument.'.length),
      enabled: commandEnabled(command, context),
    }))
}

describe('the limit is pack DATA, not a rule in the code', () => {
  it('the YouTube video type caps its Script Format, and the blank type caps nothing', () => {
    expect(LONG_VIDEO_PROJECT_TYPE.singleDocumentFormatIds).toEqual([SCRIPT])
    expect(BLANK_PROJECT_TYPE.singleDocumentFormatIds).toBeUndefined()
  })

  it('the type still SEEDS exactly one Script, which is what the cap makes enforceable', () => {
    const scripts = LONG_VIDEO_PROJECT_TYPE.documents.filter((seed) => seed.formatId === SCRIPT)
    expect(scripts).toHaveLength(1)
    expect(scripts[0]?.landing).toBe(true)
  })

  it('names a Format only once the project actually holds one', () => {
    expect(formatsAtDocumentLimit(LONG_VIDEO_PROJECT_TYPE, [])).toEqual([])
    expect(formatsAtDocumentLimit(LONG_VIDEO_PROJECT_TYPE, [SCRIPT])).toEqual([SCRIPT])
    // Another Format in the project changes nothing about the Script's own count.
    expect(formatsAtDocumentLimit(LONG_VIDEO_PROJECT_TYPE, ['format.short-video'])).toEqual([])
    // A project made before the cap existed and holding TWO keeps both — the cap is on
    // what is OFFERED, never applied backwards to what is on disk (ADR 0023's rule).
    expect(formatsAtDocumentLimit(LONG_VIDEO_PROJECT_TYPE, [SCRIPT, SCRIPT])).toEqual([SCRIPT])
    // A type with no cap is untouched by any of it.
    expect(formatsAtDocumentLimit(BLANK_PROJECT_TYPE, [SCRIPT, SCRIPT])).toEqual([])
  })
})

describe('the from-scratch add is a pack declaration (ADR 0135)', () => {
  it('offers a row only where BOTH halves declare it — the Format and the type (ADR 0207)', () => {
    // The Format's half: which Formats can be born blank at all.
    const canBeBornBlank = listFormats()
      .filter((format) => format.standaloneCreation === true)
      .map((format) => format.id)
    // The MESSAGE joined them in ADR 0231: a second Message is a whole alternative
    // written from the same brief, born blank rather than cut from the first.
    // A show's episodes and pages are each begun blank (ADR 0238); a guest has the type's own New guest.
    expect(canBeBornBlank).toEqual([SHORT, MESSAGE, NAMING, MICROCOPY, ...PAGES, ...PODCAST_DATA.formats.map(({ id }) => id).filter((id) => id !== 'format.podcast-guest'), COUNT])
    // The type's half: which of them THIS job offers. A video project offers the Short
    // and not the campaign's naming sheet; a campaign offers the reverse. Before ADR 0207
    // the generator read the Format's half alone, so a Campaign showed "Add a Short".
    // That half is what keeps the Message out of a video's menu now that the Format's
    // own flag no longer does.
    expect(standaloneFormatsFor(LONG_VIDEO_PROJECT_TYPE, listFormats())).toEqual([SHORT, COUNT])
    expect(standaloneFormatsFor(CAMPAIGN_PROJECT_TYPE, listFormats())).toEqual([
      MESSAGE,
      NAMING,
      MICROCOPY,
      ...PAGES,
      COUNT,
    ])
    // A type that declares nothing offers nothing, rather than inheriting every Format
    // that declares the capability.
    expect(standaloneFormatsFor(BLANK_PROJECT_TYPE, listFormats())).toEqual([])

    const rows = addDocumentRows(ctx())
    expect(rows.map((row) => row.id)).toEqual([SHORT, COUNT])
    expect(rows.every((row) => row.enabled)).toBe(true)
    // The Script (and every other derive-only Format) has NO blank-add row at all —
    // that is a data fact of the pack, not a greyed state (ADR 0135).
    expect(rows.some((row) => row.id === SCRIPT)).toBe(false)
    // And none of the campaign's own from-scratch documents leaks into a video's menu.
    expect(rows.some((row) => row.id === NAMING)).toBe(false)
    expect(rows.some((row) => row.id === MICROCOPY)).toBe(false)
    expect(rows.some((row) => row.id === MESSAGE)).toBe(false)
  })

  it('offers the campaign its two sheets, its second Message and its pages, and the video none of them', () => {
    const rows = addDocumentRows(
      ctx({ standaloneFormatIds: standaloneFormatsFor(CAMPAIGN_PROJECT_TYPE, listFormats()) }),
    )
    expect(rows.map((row) => row.id)).toEqual([MESSAGE, NAMING, MICROCOPY, ...PAGES, COUNT])
    expect(rows.every((row) => row.enabled)).toBe(true)
  })

  it('offers nothing where the type names a Format that does not declare the capability', () => {
    // The two halves must AGREE. A type naming the Script — which is derive-only — buys
    // no row, so a pack cannot offer a creation route the Format itself refuses.
    expect(
      standaloneFormatsFor({ ...LONG_VIDEO_PROJECT_TYPE, standaloneFormatIds: [SCRIPT] }, listFormats()),
    ).toEqual([])
  })

  it('names the leaf row for the thing it makes, from the pack\'s own label', () => {
    // Nested one level inside "Add document ▸" since ADR 0135's 2026-08-27 addendum
    // (owner register row 31) — a direct, named leaf row beside the still-nested "Add
    // document from Script ▸" sibling, never a further submenu of its own.
    const command = resolveCommands(ctx()).find((entry) => entry.id === `file.addDocument.${SHORT}`)
    expect(command).toBeDefined()
    expect(command?.label).toBe(`Add a ${SHORT_LABEL}`)
    expect(command?.menu).toEqual(['File', 'Add document'])
  })

  it('greys a declared Format its project type caps and already holds, in the Add row\'s own sentence', () => {
    // The cap seam (`formatsAtLimit`) still guards the surviving row: no type caps the
    // Short today, but the check is DATA, so a pack that ever does gets the greying free.
    const context = ctx({ formatsAtLimit: [SHORT] })
    const rows = addDocumentRows(context)
    const short = rows.find((row) => row.id === SHORT)
    expect(short).toBeDefined()
    expect(short?.enabled).toBe(false)
    const command = resolveCommands(context).find((entry) => entry.id === `file.addDocument.${SHORT}`)
    expect(commandUnavailableReason(command!, context)).toBe(
      `This project already has its ${SHORT_LABEL}.`,
    )
  })

  it('greys the row in the library, where there is no project to add into', () => {
    const rows = addDocumentRows(ctx({ view: 'library' }))
    expect(rows.length).toBeGreaterThan(0)
    expect(rows.every((row) => !row.enabled)).toBe(true)
  })
})
