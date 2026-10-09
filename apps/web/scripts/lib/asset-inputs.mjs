/**
 * What the site's pictures are made from, and the one number that says whether they are
 * still true (ADR 0151, row web-4).
 *
 * A picture of the studio is stale the moment the studio changes what it draws. So the
 * inputs of the capture are the studio's own source (the app, the three packages it
 * imports, its public files), the capture and crop scripts that take the pictures, and
 * the server helper they run on. `inputsDigest()` hashes every one of those files, paths
 * and contents, into one string. The capture writes it into `src/assets/shots/manifest.json`;
 * `check-assets.mjs` computes it again and, when the two differ, prints a note with the
 * pictures' age and the files that moved since the commit they were taken at. It never
 * fails the gate on this: the studio changes many times a day.
 *
 * What is NOT an input: tests, end-to-end specs, records and READMEs. A test does not
 * change a pixel the writer sees. The dev tools under `apps/studio/tools` are build
 * helpers, not the app.
 *
 * Zero dependencies, on purpose: the check runs inside the site's gate.
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
export const WEB_ROOT = resolve(HERE, '../..')
export const REPO_ROOT = resolve(WEB_ROOT, '../..')

/** The roots whose files are inputs, relative to the repository. */
const SHOT_ROOTS = [
  'apps/studio/src',
  'apps/studio/public',
  'apps/studio/index.html',
  'apps/studio/vite.config.ts',
  'apps/studio/package.json',
  'packages/core/src',
  'packages/packs/src',
  'packages/ui/src',
  'apps/web/scripts/capture-screenshots.mjs',
  'apps/web/scripts/crop-shots.mjs',
  'apps/web/scripts/shots',
  'apps/web/scripts/lib/studio-server.mjs',
]

/** The OG card's inputs: the template, the faces it sets, the mark it embeds. */
const OG_ROOTS = [
  'apps/web/scripts/build-og-images.mjs',
  'apps/web/scripts/lib/og-card.mjs',
  'apps/web/scripts/lib/og-rtl.mjs',
  'apps/web/scripts/lib/sfnt-rename.mjs',
  'apps/web/scripts/og-assets',
  'apps/web/public/fonts',
  'brand/identity/masters/symbol/katib-symbol-accent-ink.svg',
]

const SKIP_DIRS = new Set(['node_modules', 'dist', '.vite', 'e2e', 'e2e-shots', 'test-results'])
const SKIP_FILE = /(\.(test|spec)\.[cm]?[jt]sx?$)|(\.md$)|(\/test[A-Z][A-Za-z]*\.[jt]sx?$)|(\.golden\.png$)/

function walk(abs, out) {
  const stat = statSync(abs)
  if (stat.isDirectory()) {
    for (const entry of readdirSync(abs).sort()) {
      if (SKIP_DIRS.has(entry)) continue
      walk(join(abs, entry), out)
    }
  } else if (stat.isFile()) {
    out.push(abs)
  }
}

/** Every input file under `roots`, as repository-relative paths, sorted. */
export function inputFiles(roots) {
  const files = []
  for (const root of roots) {
    const abs = resolve(REPO_ROOT, root)
    if (!existsSync(abs)) throw new Error(`an input is missing: ${root}`)
    walk(abs, files)
  }
  return files
    .map((file) => relative(REPO_ROOT, file).split(sep).join('/'))
    .filter((file) => !SKIP_FILE.test(`/${file}`))
    .sort()
}

function digestOf(files) {
  const hash = createHash('sha256')
  for (const file of files) {
    hash.update(file)
    hash.update('\0')
    hash.update(createHash('sha256').update(readFileSync(resolve(REPO_ROOT, file))).digest())
  }
  return `sha256:${hash.digest('hex')}`
}

export const shotInputsDigest = () => digestOf(inputFiles(SHOT_ROOTS))
export const ogInputsDigest = () => digestOf(inputFiles(OG_ROOTS))
export const shotInputFiles = () => inputFiles(SHOT_ROOTS)
export const ogInputFiles = () => inputFiles(OG_ROOTS)
