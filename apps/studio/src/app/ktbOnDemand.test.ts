import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * THE PROJECT FILE ARRIVES WHEN A FILE IS BEING MADE OR READ (ADR 0190).
 *
 * `.ktb` is the studio's largest single body of code — the reader, the writer, the
 * validator and the additive-import remap. None of it is needed to open the studio
 * and write, so it is fetched at the moment a writer exports, imports, or has a
 * backup written. What this file pins is the part a person cannot see by reading the
 * diff: that nothing has quietly imported it back onto the page.
 *
 * Two things make that easy to undo by accident, and each has an assertion here.
 * One: a single `import { … } from '…/ktbArchive'` anywhere on the startup path
 * puts the whole module back. Two: a module is assigned to a chunk WHOLE, so one
 * eager import of `KtbFormatError` — three lines of class — used to drag the entire
 * reader with it, which is why the declarations now live in `core/src/ktbFormat.ts`.
 */

const HERE = dirname(fileURLToPath(import.meta.url))
const STUDIO_SRC = resolve(HERE, '..')
const CORE_SRC = resolve(HERE, '../../../../packages/core/src')

function sourceFiles(root: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const full = join(root, entry.name)
    if (entry.isDirectory()) {
      out.push(...sourceFiles(full))
    } else if (/\.tsx?$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name)) {
      out.push(full)
    }
  }
  return out
}

/** Static `import … from '<spec>'` and `export … from '<spec>'` only — never `import(`. */
function staticSpecifiers(source: string): string[] {
  const out: string[] = []
  const pattern = /(?:^|\n)\s*(?:import|export)\b[^;\n]*?from\s*'([^']+)'/g
  let match: RegExpExecArray | null
  while ((match = pattern.exec(source)) !== null) out.push(match[1]!)
  const bare = /(?:^|\n)\s*import\s*'([^']+)'/g
  while ((match = bare.exec(source)) !== null) out.push(match[1]!)
  return out
}

describe('the .ktb archive is reached only through import() (ADR 0190)', () => {
  const studioFiles = sourceFiles(STUDIO_SRC)

  it('has no static importer anywhere in the app', () => {
    const importers = studioFiles.filter((file) => {
      if (file.endsWith(join('shared', 'persistence', 'ktbArchive.ts'))) return false
      return staticSpecifiers(readFileSync(file, 'utf8')).some((spec) => spec.endsWith('/ktbArchive'))
    })
    expect(importers.map((file) => relative(STUDIO_SRC, file))).toEqual([])
  })

  it('is reached by a real dynamic import from the provider that owns those commands', () => {
    const provider = readFileSync(join(STUDIO_SRC, 'features/session/StudioProvider.tsx'), 'utf8')
    expect(provider).toContain("await import('@/shared/persistence/ktbArchive')")
    const backups = readFileSync(join(STUDIO_SRC, 'shared/persistence/backupFolderStore.ts'), 'utf8')
    expect(backups).toContain("await import('./ktbArchive')")
  })

  it('asks the one-key question before fetching the rollback code', () => {
    // Startup must still finish an interrupted Add-a-Copy (ADR 0141). It reads the
    // journal key first so the ordinary open — no journal — never fetches the archive.
    const provider = readFileSync(join(STUDIO_SRC, 'features/session/StudioProvider.tsx'), 'utf8')
    expect(provider).toContain('if (hasPendingKtbImport()) {')
    const journal = readFileSync(join(STUDIO_SRC, 'shared/persistence/ktbImportJournal.ts'), 'utf8')
    expect(staticSpecifiers(journal).filter((spec) => spec.endsWith('/ktbArchive'))).toEqual([])
  })

  it('keeps the reader and writer out of the module the app names a bad file with', () => {
    // `KtbFormatError`, the constants and the bundle shape are declarations; `parseKtb`,
    // `serializeKtb` and `validateKtbAggregate` are the thousand lines. They must not
    // share a module, or importing the first brings the second (ADR 0190's own cause).
    const format = readFileSync(join(CORE_SRC, 'ktbFormat.ts'), 'utf8')
    expect(format).toContain('export class KtbFormatError')
    expect(format).not.toContain('export function parseKtb')
    expect(format).not.toContain('export function serializeKtb')
    expect(format).not.toContain('export function validateKtbAggregate')
    expect(staticSpecifiers(format).filter((spec) => spec.endsWith('/ktb'))).toEqual([])
  })

  it('lets an eager module keep naming a bad file, from the light module', () => {
    const reader = readFileSync(join(CORE_SRC, 'ktb.ts'), 'utf8')
    expect(reader).toContain("from './ktbFormat'")
    expect(reader).toContain('export function parseKtb')
  })
})
