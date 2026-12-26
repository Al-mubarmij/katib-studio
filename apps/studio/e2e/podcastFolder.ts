/** The episode's folder, as it lands on the writer's disk, for the podcast's checks (P-3c, ADR
 *  0238). Not a `.spec` file. */
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Download } from '@playwright/test'
import { extractZip } from './helpers'

export interface Folder {
  /** The .zip's own name. */
  name: string
  /** The folder at the top. */
  root: string
  /** Every file, by its path under the folder at the top; of a Word file, its words. */
  files: Map<string, string>
  /** The one whose path matches. */
  file: (path: RegExp) => string
}

export async function readFolder(download: Download): Promise<Folder> {
  const dir = mkdtempSync(join(tmpdir(), 'episode-'))
  const zip = join(dir, 'folder.zip')
  await download.saveAs(zip)
  extractZip(zip, join(dir, 'out'))
  const files = new Map(
    readdirSync(join(dir, 'out'), { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile())
      .map((entry) => [join(entry.parentPath, entry.name).slice(join(dir, 'out').length + 1).split('/').slice(1).join('/').normalize('NFC'), readFileSync(join(entry.parentPath, entry.name), 'utf8')] as const),
  )
  for (const path of files.keys()) {
    if (!path.endsWith('.docx')) continue
    const top = readdirSync(join(dir, 'out'))[0]!
    const real = readdirSync(join(dir, 'out', top), { recursive: true, encoding: 'utf8' }).find((each) => each.normalize('NFC') === path)!
    extractZip(join(dir, 'out', top, real), join(dir, 'word'))
    files.set(path, readFileSync(join(dir, 'word/word/document.xml'), 'utf8'))
  }
  const root = readdirSync(join(dir, 'out'))[0]?.normalize('NFC') ?? ''
  rmSync(dir, { recursive: true })
  return { name: download.suggestedFilename().normalize('NFC'), root, files, file: (path) => [...files].find(([at]) => path.test(at))?.[1] ?? '' }
}
