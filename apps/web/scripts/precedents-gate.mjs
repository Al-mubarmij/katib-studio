#!/usr/bin/env node
/**
 * The precedents census — ADR 0046's discipline, applied to the site.
 *
 * The rule this enforces: a reader-facing surface's FORM is transcribed from a named
 * real precedent, never composed from taste. The owner's ruling on this site was
 * blunter still — provenance is the acceptance test, not appearance, and "it looks
 * fine" is circular. The first attempt at this site failed exactly here: it was
 * composed first and precedent names were attached afterwards.
 *
 * So every .astro surface must carry a `Precedent:` line in its head comment naming
 * the grounding document that checked it, and that document must EXIST on disk. The
 * guard proves the claim was made and points at something real; only a person
 * reading the precedent beside the shipped surface proves it true. That look is the
 * walkthrough's job, and saying so here is part of the guard being honest about
 * what it can and cannot do.
 *
 * Zero dependencies on purpose.
 */
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, resolve, join, relative } from 'node:path'

const HERE = dirname(fileURLToPath(import.meta.url))
const ROOT = resolve(HERE, '..')
const SRC = resolve(ROOT, 'src')
const REPO = resolve(ROOT, '../..')

/** Surfaces that need a precedent: pages, layouts, components. */
const SURFACE_DIRS = ['pages', 'layouts', 'components']

function astroFiles(dir, acc = []) {
  if (!existsSync(dir)) return acc
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) astroFiles(full, acc)
    else if (entry.endsWith('.astro')) acc.push(full)
  }
  return acc
}

const files = SURFACE_DIRS.flatMap((d) => astroFiles(resolve(SRC, d)))
const problems = []
const cited = new Map()

for (const file of files) {
  const rel = relative(ROOT, file)
  const source = readFileSync(file, 'utf8')

  /* The head comment is the frontmatter's leading block comment. */
  const head = source.slice(0, 4000)
  const line = head.match(/Precedent:\s*(.+)/)
  if (!line) {
    problems.push(`${rel}: no "Precedent:" line in its head comment. Name the grounding document that checked this surface's form.`)
    continue
  }

  /*
   * The line must name at least one path that exists. A citation to a file that is
   * not on disk is the same failure as no citation — it reads as grounded and is not.
   */
  const paths = [...line[1].matchAll(/([\w./-]+\.md)/g)].map((m) => m[1])
  if (paths.length === 0) {
    problems.push(`${rel}: the Precedent line names no document. Cite a .md path under docs/studio/.`)
    continue
  }

  for (const p of paths) {
    const candidates = [
      resolve(REPO, p),
      resolve(REPO, 'docs/studio/reference', p),
      resolve(REPO, 'docs/studio/research', p),
      resolve(REPO, 'docs/studio', p),
    ]
    const found = candidates.find((c) => existsSync(c))
    if (!found) {
      problems.push(`${rel}: cites "${p}", which does not exist on disk.`)
    } else {
      cited.set(rel, [...(cited.get(rel) ?? []), relative(REPO, found)])
    }
  }
}

if (files.length === 0) {
  console.error('No .astro surfaces found — the census has nothing to check, which means it is not guarding anything.')
  process.exit(1)
}

if (problems.length > 0) {
  console.error(`Precedents census FAILED — ${problems.length} problem(s):\n`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}

console.log(`Precedents census: ${files.length} surfaces, every one citing a document that exists on disk.`)
console.log('  (The guard proves the citation is real. Only a person reading the precedent beside the')
console.log('   shipped surface proves the surface actually follows it.)')
