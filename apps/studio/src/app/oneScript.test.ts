import { describe, expect, it } from 'vitest'
import {
  BLANK_PROJECT_TYPE,
  LONG_VIDEO_PROJECT_TYPE,
  formatsAtDocumentLimit,
  listFormats,
} from '@katib/packs'
import {
  commandEnabled,
  commandUnavailableReason,
  resolveCommands,
  type CommandContext,
} from './commands'

/**
 * ONE PROJECT IS ONE VIDEO'S JOB (ADR 0029 — D1), the enforcement half.
 *
 * A YouTube video project holds exactly one Script. The job around it is wider — a short,
 * a newsletter version, a draft all belong in the same project — so every OTHER Format
 * stays offered, and the Script row is GREYED rather than hidden, which is the command
 * registry's own rule for a command that does not apply (ADR 0013).
 */

const SCRIPT = 'format.long-video'
// The Script Format's real label, so the Duplicate tests mirror production: AppShell sets
// `formatLabel` from the open document's own Format, which is the same label the Add row
// prints — hardcoding it here would let the two drift apart in the test but not in the app.
const SCRIPT_LABEL = listFormats().find((format) => format.id === SCRIPT)?.label ?? SCRIPT

function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Script',
    formatLabel: null,
    formatId: null,
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: listFormats().map((format) => ({ id: format.id, label: format.label })),
    projectTypes: [],
    formatsAtLimit: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'Why Chernobyl Exploded',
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
    backupNow: () => {},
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

describe('File ▸ Add document offers the job, never a second Script', () => {
  it('offers every Format while the project has no Script yet', () => {
    const rows = addDocumentRows(ctx())
    expect(rows.length).toBeGreaterThan(1)
    expect(rows.every((row) => row.enabled)).toBe(true)
  })

  it('greys the Script row once the project holds one, and leaves the rest alone', () => {
    const rows = addDocumentRows(ctx({ formatsAtLimit: [SCRIPT] }))
    const script = rows.find((row) => row.id === SCRIPT)
    expect(script?.enabled).toBe(false)
    // The row is still THERE — greyed, never hidden, so the writer can see the limit
    // rather than wonder where the row went.
    expect(script).toBeDefined()
    expect(rows.filter((row) => row.id !== SCRIPT).every((row) => row.enabled)).toBe(true)
  })

  it('greys every Add document row in the library, cap or no cap', () => {
    const rows = addDocumentRows(ctx({ view: 'library' }))
    expect(rows.every((row) => !row.enabled)).toBe(true)
  })
})

/**
 * File ▸ Duplicate obeys the SAME cap (A2f, 2026-08-20).
 *
 * N3 put the one-Script limit on the two SURFACES that make a document — Add document and
 * Move to — but Duplicate makes another document of the open one's Format and read neither
 * seam, so it minted a second Script freely (the owner found three `Video script` documents
 * in one project). Duplicate now reads the SAME `formatsAtLimit` the Add rows read, against
 * the open document's own Format, and greys with the Add row's own sentence. No new
 * decision — ADR 0029 already made it.
 */
function commandNamed(context: CommandContext, id: string) {
  const command = resolveCommands(context).find((entry) => entry.id === id)
  if (!command) throw new Error(`no command ${id} resolved`)
  return command
}

describe('File ▸ Duplicate refuses a second Script exactly where Add document does (A2f)', () => {
  const scriptOpen = { hasDocument: true, formatId: SCRIPT, formatLabel: SCRIPT_LABEL } as const

  it('greys Duplicate when the project already holds its one Script — the same state, the same sentence as Add document', () => {
    const context = ctx({ ...scriptOpen, formatsAtLimit: [SCRIPT] })
    const duplicate = commandNamed(context, 'file.duplicate')
    const addScript = commandNamed(context, `file.addDocument.${SCRIPT}`)
    // Duplicate refuses exactly where Add refuses…
    expect(commandEnabled(duplicate, context)).toBe(false)
    expect(commandEnabled(addScript, context)).toBe(false)
    // …in the Add row's OWN words, so the two can never drift to two sentences.
    expect(commandUnavailableReason(duplicate, context)).toBe(
      commandUnavailableReason(addScript, context),
    )
    expect(commandUnavailableReason(duplicate, context)).toContain(SCRIPT_LABEL)
  })

  it('leaves Duplicate enabled for a document whose Format the project does NOT cap, even while the Script is at its limit', () => {
    // The open document is a Short; the project's one-Script cap is full, but a Short is
    // not what would be duplicated. This is the whole reason Duplicate checks the OPEN
    // document's own Format rather than "is anything in this project at its limit".
    const context = ctx({
      hasDocument: true,
      formatId: 'format.short-video',
      formatLabel: 'Short',
      formatsAtLimit: [SCRIPT],
    })
    const duplicate = commandNamed(context, 'file.duplicate')
    expect(commandEnabled(duplicate, context)).toBe(true)
    expect(commandUnavailableReason(duplicate, context)).toBeNull()
  })

  it('leaves Duplicate enabled for a Script in a project type that caps nothing', () => {
    const context = ctx({ ...scriptOpen, formatsAtLimit: [] })
    expect(commandEnabled(commandNamed(context, 'file.duplicate'), context)).toBe(true)
  })

  it('greys Duplicate with the plain reason when there is no document to copy', () => {
    const context = ctx({ hasDocument: false, formatId: null, formatLabel: null })
    const duplicate = commandNamed(context, 'file.duplicate')
    expect(commandEnabled(duplicate, context)).toBe(false)
    expect(commandUnavailableReason(duplicate, context)).toBe('Open a document first.')
  })
})
