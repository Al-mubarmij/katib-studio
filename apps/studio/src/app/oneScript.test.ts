import { describe, expect, it } from 'vitest'
import {
  BLANK_PROJECT_TYPE,
  LONG_VIDEO_PROJECT_TYPE,
  formatsAtDocumentLimit,
  listFormats,
} from '@katib/packs'
import { commandEnabled, resolveCommands, type CommandContext } from './commands'

/**
 * ONE PROJECT IS ONE VIDEO'S JOB (ADR 0029 — D1), the enforcement half.
 *
 * A YouTube video project holds exactly one Script. The job around it is wider — a short,
 * a newsletter version, a draft all belong in the same project — so every OTHER Format
 * stays offered, and the Script row is GREYED rather than hidden, which is the command
 * registry's own rule for a command that does not apply (ADR 0013).
 */

const SCRIPT = 'format.long-video'

function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Script',
    formatLabel: null,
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
