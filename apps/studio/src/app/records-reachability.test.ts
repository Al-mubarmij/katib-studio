/**
 * Reachability guard (ADR 0154 rule 5): no file is written without a reader, so every
 * markdown file under `docs/studio` must be reachable within TWO hops from somewhere a
 * session actually starts — an entry file, a code comment naming an ADR or a path, or an
 * index (`INDEX.md` / `README.md`), which counts as a root the moment it is itself reached.
 *
 * Why this exists: on 2026-09-02 ADR 0154 measured 80 of 120 reference files and 45 ADRs
 * that no start file reached, and on 2026-09-03 the owner had to point a session at a
 * cluster map no entry file named. A written rule did not hold; this one is executable.
 *
 * What a failure means, and the only two honest answers: the file has a reader — then link
 * it from the file that reader opens (an entry file, an ADR, an index); or it is history —
 * then move it to `docs/_archive/<date>/` with `git mv`. Never answer by adding the file to
 * a list here: there is no exception table, on purpose.
 *
 * A link counts in three shapes: a markdown link `](path.md)`, a backticked `path.md`, or a
 * bare `dir/file.md` token — resolved relative to the citing file, then to `docs/studio`,
 * then to the repo root, then by unique basename. `ADR NNNN` in any doc or source file
 * reaches `decisions/NNNN-*.md`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { basename, dirname, join, normalize, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const HOPS = 2

/** The files a session starts from (CLAUDE.md, the studio's own records, the Charter). */
const ENTRY_FILES = [
  'CLAUDE.md',
  'docs/README.md',
  'docs/studio/NOW.md',
  'docs/studio/HANDOFF.md',
  'docs/studio/LOG.md',
  'docs/studio/roadmap.md',
  'docs/studio/OPEN-QUESTIONS.md',
  'docs/studio/FEATURE-REGISTER.md',
  'docs/studio/STUDIO-IDEA-ATLAS.md',
  'docs/studio/product/CHARTER.md',
]

/**
 * The launcher chain ADR 0154 retired. These six stay on disk only because the NOW archive
 * cites them; they leave with it. A SEVENTH launcher-pattern filename fails the build: the
 * chain is the exact failure this guard closes (each file superseding the last, none read).
 */
const REMAINING_LAUNCHERS = [
  'next-session-launcher-2026-08-27.md',
  'next-session-launcher-2026-08-27b.md',
  'next-session-launcher-2026-08-28.md',
  'next-session-launcher-2026-08-29.md',
  'next-session-launcher-2026-08-30b.md',
  'next-session-launcher-2026-08-31.md',
]

function walk(dir: string, keep: (file: string) => boolean): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!/^(node_modules|dist|\.git|\.claude)$/.test(entry.name)) out.push(...walk(full, keep))
    } else if (keep(full)) {
      out.push(full)
    }
  }
  return out
}

const rel = (file: string) => relative(REPO_ROOT, file)
const DOC_FILES = walk(resolve(REPO_ROOT, 'docs/studio'), (f) => f.endsWith('.md')).map(rel).sort()
const DOC_SET = new Set(DOC_FILES)
const ADR_BY_NUMBER = new Map<string, string>()
const BY_BASENAME = new Map<string, string[]>()
for (const file of DOC_FILES) {
  const adr = file.match(/^docs\/studio\/decisions\/(\d{4})-/)
  if (adr) ADR_BY_NUMBER.set(adr[1]!, file)
  BY_BASENAME.set(basename(file), [...(BY_BASENAME.get(basename(file)) ?? []), file])
}

/** Every docs/studio file a piece of text points at. */
function referencesIn(text: string, fromDir: string): Set<string> {
  const out = new Set<string>()
  const tryResolve = (rawPath: string) => {
    const raw = rawPath.replace(/#.*$/, '').replace(/[)`'"*,;:]+$/, '')
    if (!raw.endsWith('.md')) return
    for (const candidate of [
      normalize(join(fromDir, raw)),
      normalize(join('docs/studio', raw)),
      normalize(raw),
    ]) {
      if (DOC_SET.has(candidate)) {
        out.add(candidate)
        return
      }
    }
    const byName = BY_BASENAME.get(basename(raw))
    if (byName && byName.length === 1) out.add(byName[0]!)
  }
  for (const m of text.matchAll(/\]\(([^)\s]+\.md)[^)]*\)/g)) tryResolve(m[1]!)
  for (const m of text.matchAll(/`([^`\s]+\.md)`/g)) tryResolve(m[1]!)
  for (const m of text.matchAll(/(?:^|[\s(])((?:[\w.-]+\/)*[\w.-]+\.md)/gm)) tryResolve(m[1]!)
  for (const m of text.matchAll(/ADR\s?(\d{4})/g)) {
    const adr = ADR_BY_NUMBER.get(m[1]!)
    if (adr) out.add(adr)
  }
  return out
}

function read(file: string): string {
  return readFileSync(resolve(REPO_ROOT, file), 'utf8')
}

/** Multi-source search: entries at 0, code-cited files at 1, an index reset to 0 when reached. */
function reachable(): Map<string, string> {
  const distance = new Map<string, number>()
  const via = new Map<string, string>()
  const queue: string[] = []
  const seed = (file: string, d: number, from: string) => {
    const known = distance.get(file)
    if (known !== undefined && known <= d) return
    distance.set(file, d)
    via.set(file, from)
    queue.push(file)
  }
  for (const entry of ENTRY_FILES) seed(entry, 0, 'entry')
  const sourceFiles = ['apps', 'packages', 'tools'].flatMap((dir) =>
    walk(resolve(REPO_ROOT, dir), (f) => /\.(ts|tsx|mjs|css|json|md)$/.test(f)),
  )
  for (const source of sourceFiles) {
    for (const target of referencesIn(readFileSync(source, 'utf8'), dirname(rel(source)))) {
      seed(target, 1, rel(source))
    }
  }
  while (queue.length > 0) {
    const file = queue.shift()!
    let d = distance.get(file)!
    if (/(^|\/)(INDEX|README)\.md$/.test(file) && d > 0) {
      d = 0
      distance.set(file, 0)
    }
    if (d >= HOPS || !existsSync(resolve(REPO_ROOT, file))) continue
    for (const target of referencesIn(read(file), dirname(file))) seed(target, d + 1, file)
  }
  return via
}

describe('every record has a reader (ADR 0154 rule 5)', () => {
  it('every docs/studio markdown file is reachable within two hops of an entry file, an index, or code', () => {
    const via = reachable()
    const orphans = DOC_FILES.filter((file) => !via.has(file))
    expect(
      orphans,
      `${orphans.length} file(s) under docs/studio can be reached from no entry file, index or code comment within ${HOPS} hops. ` +
        'Link each from the file its reader opens, or move it to docs/_archive/<date>/ with git mv:\n  ' +
        orphans.join('\n  '),
    ).toEqual([])
  })

  it('every research entry has a line in research/INDEX.md', () => {
    const index = read('docs/studio/research/INDEX.md')
    const missing = DOC_FILES.filter(
      (file) => file.startsWith('docs/studio/research/') && !file.endsWith('/INDEX.md') && !index.includes(`(${basename(file)})`),
    )
    expect(missing, 'add one line per entry to research/INDEX.md (the finding itself lives in the entry)').toEqual([])
  })

  it('every ADR has a line in decisions/README.md', () => {
    const readme = read('docs/studio/decisions/README.md')
    const missing = [...ADR_BY_NUMBER.entries()].filter(([, file]) => !readme.includes(`(${basename(file)})`)).map(([, file]) => file)
    expect(missing, 'add `- [NNNN](file) — title` to decisions/README.md').toEqual([])
  })

  it('no new launcher-pattern file joins the retired chain', () => {
    const launchers = DOC_FILES.filter((file) => /next-session-launcher/.test(basename(file))).map((file) => basename(file))
    const newcomers = launchers.filter((name) => !REMAINING_LAUNCHERS.includes(name))
    expect(newcomers, 'NOW.md §3 is the one next-unit record; a launcher file is the chain ADR 0154 retired').toEqual([])
    const gone = REMAINING_LAUNCHERS.filter((name) => !launchers.includes(name))
    expect(gone, 'a listed launcher left; remove it from REMAINING_LAUNCHERS so the list stays true').toEqual([])
  })

  it('the archive is outside the guard on purpose', () => {
    expect(statSync(resolve(REPO_ROOT, 'docs/_archive')).isDirectory()).toBe(true)
    expect(DOC_FILES.some((file) => file.startsWith('docs/_archive/'))).toBe(false)
  })
})
