import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { exportMenuEntries, type ExportPresetId } from '@katib/core'
import {
  ARTICLE_FORMAT,
  LONG_VIDEO_FORMAT,
  NEWSLETTER_FORMAT,
  SHORT_VIDEO_FORMAT,
  THREAD_FORMAT,
} from '@katib/packs'
import { MESSAGE_FORMAT } from '@katib/packs/campaign'
import { commandEnabled, resolveCommands, type CommandContext } from './commands'

// A guard that reads the whole source tree takes seconds when other work shares the
// machine, and the suite's 5-second limit is for tests of behaviour, not for a walk of
// every file (the inefficiency audit of 2026-09-25, findings 4 and 5). This file alone
// gets a longer limit; no other test's limit changes.
vi.setConfig({ testTimeout: 30_000 })

/**
 * THE SCRIPT LEAVES AS PDF AND WORD (ADR 0143) — the DATA half, and the budget the
 * Word encoder is held to.
 *
 * The behaviour of each route is pinned where it lives (`shared/printScript.test.ts`,
 * `shared/exportDocx.test.ts`) and in core (`export.test.ts`). What is pinned HERE is
 * what neither of those can see: that availability really is pack data (ADR 0002) and
 * not a hardcoded pair of rows every Format inherits, that the rows reach the File menu
 * enabled, and that the on-demand chunk is still measured after being taken out of the
 * always-loaded total.
 */

const HERE = dirname(fileURLToPath(import.meta.url))
const STUDIO = resolve(HERE, '../..')

describe('PDF and Word are declared per Format, never assumed (ADR 0002)', () => {
  it('the two spoken Formats declare both — a script is what gets read on paper', () => {
    for (const format of [LONG_VIDEO_FORMAT, SHORT_VIDEO_FORMAT]) {
      expect(format.shipPresets, format.label).toContain('export.docx')
      expect(format.shipPresets, format.label).toContain('export.pdf')
    }
  })

  it('the three video-job written Formats do NOT — adding them is a data edit, not a code one', () => {
    for (const format of [NEWSLETTER_FORMAT, THREAD_FORMAT, ARTICLE_FORMAT]) {
      expect(format.shipPresets, format.label).not.toContain('export.docx')
      expect(format.shipPresets, format.label).not.toContain('export.pdf')
    }
  })

  it('the Message DOES, because the trade hands over a Word file (ADR 0158)', () => {
    // The proof that the row above is a per-Format DECISION and not a rule about text.
    // A Message is written, never spoken, and it still declares both — because what a
    // copywriter physically hands the client is a Word document
    // (`research/copywriting-deliverables-and-tools.md` §1). A campaign's copy that
    // cannot leave as `.docx` has not been handed over.
    expect(MESSAGE_FORMAT.shipPresets).toContain('export.docx')
    expect(MESSAGE_FORMAT.shipPresets).toContain('export.pdf')
    // And nothing spoken rides along with them.
    expect(MESSAGE_FORMAT.shipPresets).not.toContain('export.autocue')
    expect(MESSAGE_FORMAT.editorSurface).toBe('prose')
  })

  it('puts the two runnable rows ahead of the greyed captions row in the Export menu', () => {
    const ids = exportMenuEntries(LONG_VIDEO_FORMAT).map((entry) => entry.id)
    expect(ids.indexOf('export.docx')).toBeLessThan(ids.indexOf('export.captions-srt'))
    expect(ids.indexOf('export.pdf')).toBeLessThan(ids.indexOf('export.captions-srt'))
  })
})

describe('the File menu really runs them', () => {
  function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
    return {
      view: 'editor',
      hasDocument: true,
      documentTitle: 'Script',
      formatLabel: LONG_VIDEO_FORMAT.label,
      formatId: LONG_VIDEO_FORMAT.id,
      sourceRoleLabel: 'Script',
      dirty: false,
      saving: false,
      canUndo: false,
      canRedo: false,
      formats: [],
      formatsAtLimit: [],
      standaloneFormatIds: [],
      repurposeTargets: [],
      newFromScript: () => {},
      projectTitle: 'A project',
      exportEntries: exportMenuEntries(LONG_VIDEO_FORMAT),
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

  it.each([
    ['file.export.pdf', 'export.pdf', 'PDF (.pdf)'],
    ['file.export.docx', 'export.docx', 'Microsoft Word (.docx)'],
  ])('%s is a live File > Export row that runs its preset', (id, preset, label) => {
    const exportFile = vi.fn()
    const context = ctx({ exportFile })
    const row = resolveCommands(context).find((command) => command.id === id)
    expect(row, `${id} is missing from the registry`).toBeDefined()
    expect(row?.label).toBe(label)
    expect(row?.menu).toEqual(['File', 'Export'])
    expect(commandEnabled(row!, context)).toBe(true)
    row?.run(context)
    expect(exportFile).toHaveBeenCalledWith(preset as ExportPresetId)
  })

  it('greys both with the same honest sentence when no document is open', () => {
    const closed = ctx({ hasDocument: false })
    for (const id of ['file.export.pdf', 'file.export.docx']) {
      const row = resolveCommands(closed).find((command) => command.id === id)
      expect(commandEnabled(row!, closed)).toBe(false)
      expect(row?.whyDisabled?.(closed)).toBe('Open a document first.')
    }
  })
})

describe('the Word encoder stays out of the always-loaded budget, and keeps one of its own', () => {
  const budget = JSON.parse(readFileSync(join(STUDIO, '.size-limit.json'), 'utf8')) as {
    name: string
    path: string | string[]
    limit: string
  }[]

  const row = (name: string) => budget.find((entry) => entry.name === name)

  it('keeps every on-demand chunk out of the total a writer loads by using the studio', () => {
    // ADR 0143 wrote this row as “every chunk, minus the ones we name”. ADR 0188 turned it
    // the other way up: the row now NAMES the chunks a writer downloads before choosing
    // anything. The list of on-demand chunks had grown to seven, and a subtraction of
    // seven is a list somebody eventually forgets to add to — a forgotten `!` silently
    // charges the always-loaded total for a chunk nobody fetches. What kept the old shape
    // honest is kept here: no on-demand chunk may appear in that row, each is measured by
    // a row of its own, and one row now sums every chunk so nothing escapes measurement.
    // Which modules may be in those always-loaded chunks is `startupChunks.test.ts`.
    const paths = row('all JS a writer loads (gzip)')?.path
    const list = Array.isArray(paths) ? paths : [paths]
    expect(list).not.toContain('dist/assets/*.js')
    const onDemand = budget.filter((entry) => entry.name.includes('on demand'))
    expect(onDemand.length).toBeGreaterThan(0)
    for (const chunk of onDemand) {
      expect(list, `${chunk.name} is on demand and may not be in the always-loaded row`)
        .not.toContain(String(chunk.path))
      expect(chunk.limit, `${chunk.name} has no limit — excluded is not unwatched`).toBeDefined()
    }
    // The sum of every chunk starts from every chunk; what it leaves out, the shared
    // projects' on-demand family (S-6a, `sharedProjectsBudget.test.ts`) and the comments'
    // and Find's on-demand chunks (C-4), is gated on rows of its own
    // (`startupChunks.test.ts`).
    const every = row('every JS chunk (gzip)')?.path
    expect(Array.isArray(every) ? every[0] : every).toBe('dist/assets/*.js')
  })

  it('measures the Craft tab in its own right too (ADR 0187, ADR 0188)', () => {
    // The drawer is the one Properties tab a writer opens on purpose, so its surfaces
    // and `craft.css` load with it rather than with the editor. Vite names the chunk
    // after the module the dynamic import reaches; if `CraftTab.tsx` is renamed, or the
    // dock goes back to importing it eagerly, fail HERE rather than measure nothing.
    expect(row('Craft tab chunk (gzip, on demand)')?.path).toBe('dist/assets/CraftTab-*.js')
    const dock = readFileSync(join(STUDIO, 'src/pages/editor/PropertiesPanel.tsx'), 'utf8')
    expect(dock).toContain("lazy(() => import('./CraftTab')")
    expect(dock).not.toContain("import { CraftTab } from './CraftTab'")
    // And the stylesheet really does travel inside it, not in the always-loaded sheet:
    // the CSS row a writer is charged for names index and EditorPage, and nothing else.
    const drawer = readFileSync(join(STUDIO, 'src/pages/editor/CraftTab.tsx'), 'utf8')
    expect(drawer).toContain("import './craft.css'")
    expect(row('CSS a writer loads (gzip)')?.path).not.toContain('dist/assets/CraftTab-*.css')
  })

  it('measures the Arabic stem list in its own right too (ADR 0173)', () => {
    const chunk = row('Arabic stem list chunk (gzip, on demand)')
    expect(chunk?.path).toBe('dist/assets/arabicStems.data-*.js')
    expect(chunk?.limit).toBeDefined()
    // Vite names the chunk after the module the dynamic import reaches, so the glob is
    // only right while that module keeps its name — fail here rather than measure nothing.
    expect(() => readFileSync(join(STUDIO, 'src/shared/arabicStems.data.ts'), 'utf8')).not.toThrow()
    const loader = readFileSync(join(STUDIO, 'src/shared/arabicStems.ts'), 'utf8')
    expect(loader).toContain("await import('./arabicStems.data')")
  })

  it('measures the file-reading chunk in its own right too (ADR 0179, ADR 0182)', () => {
    const chunk = row('File import chunk (gzip, on demand)')
    expect(chunk?.path).toBe('dist/assets/fileImports-*.js')
    expect(chunk?.limit).toBeDefined()
    // Both file acts — a Word document into the library, a brief file into the Brief page
    // — go through the one module, so the reader it imports rides in the same chunk.
    // Vite names that chunk after the module the dynamic import reaches, so the glob is
    // right only while these modules keep their names.
    for (const module of ['src/shared/importDocx.ts', 'src/shared/fileImports.ts']) {
      expect(() => readFileSync(join(STUDIO, module), 'utf8')).not.toThrow()
    }
    const provider = readFileSync(join(STUDIO, 'src/features/session/StudioProvider.tsx'), 'utf8')
    expect(provider).toContain("await import('@/shared/fileImports')")
    // And they are reached ONLY that way. A static import from anywhere in the app would
    // put the OOXML walker — and core's Word-only block conversion behind it — back in
    // the entry bundle.
    expect(provider).not.toContain("from '@/shared/importDocx'")
    // A `import type { … } from '@/shared/fileImports'` is fine — TypeScript erases it and
    // the bundler never sees an edge. A VALUE import is the one that would undo the split.
    for (const line of provider.split('\n')) {
      if (!line.includes("from '@/shared/fileImports'")) continue
      expect(line.trim().startsWith('import type '), `${line.trim()} is a value import of the file-reading module`).toBe(true)
    }
    expect(provider).not.toContain('prepareBackCatalogueWordFile')
  })

  it('measures that chunk in its own right, so "excluded" never means "unwatched"', () => {
    const chunk = row('Word export chunk (gzip, on demand)')
    expect(chunk?.path).toBe('dist/assets/exportDocx-*.js')
    expect(chunk?.limit).toBeDefined()
  })

  it('names the chunk after the module that really is the split point', () => {
    // Vite names a dynamic chunk after its own entry module, so the two globs above are
    // only correct while `shared/exportDocx.ts` is the module the import() reaches. If
    // that file is ever renamed, this fails HERE rather than silently measuring nothing.
    expect(() => readFileSync(join(STUDIO, 'src/shared/exportDocx.ts'), 'utf8')).not.toThrow()
    const provider = readFileSync(join(STUDIO, 'src/features/session/StudioProvider.tsx'), 'utf8')
    expect(provider).toContain("await import('@/shared/exportDocx')")
  })

  it('keeps the encoder out of every eagerly-imported module', () => {
    // The one static `docx` import in the app must be the lazily-reached module itself.
    // Anything else importing it would pull the whole package into the entry bundle and
    // undo the split — the failure ADR 0130's own unit exists to prevent.
    const importers = eagerImportersOfDocx(join(STUDIO, 'src'))
    expect(importers).toEqual(['shared/exportDocx.ts'])
  })

  function eagerImportersOfDocx(dir: string): string[] {
    const out: string[] = []
    const walk = (at: string) => {
      for (const entry of readdirSync(at, { withFileTypes: true })) {
        const path = join(at, entry.name)
        if (entry.isDirectory()) walk(path)
        else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
          // A STATIC import always reads `from 'docx'`; a dynamic one reads
          // `import('docx')` and never matches, which is the distinction that matters.
          if (/from 'docx'/.test(readFileSync(path, 'utf8'))) {
            out.push(path.slice(join(dir, '/').length))
          }
        }
      }
    }
    walk(dir)
    return out.sort()
  }
})
