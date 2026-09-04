#!/usr/bin/env node
/**
 * ADR number guard (ADR 0185).
 *
 * Two halves, because they answer two different questions.
 *
 * The TREE half needs nothing but the checkout: a filename agrees with its heading, no two
 * ADRs in one tree carry the same number, every ADR has a row in `decisions/README.md` and the
 * rows climb, and every ADR from `FLOOR` up carries the Numbering line that says its number was
 * claimed. It runs under `--tree-only` inside the studio test suite, so a mistyped number fails
 * in seconds rather than in CI.
 *
 * The REFS half needs the remote: a number standing on two DIFFERENT filenames anywhere across
 * origin's branches is the collision this whole mechanism exists to end, and an ADR at or above
 * `FLOOR` whose number is not claimed for this branch on the `adr-numbers` ledger skipped the
 * claim. Numbers below `FLOOR` predate the ledger, so a duplicate there is reported and not
 * failed — those branches were written under the old rule and are not at fault.
 *
 *   node tools/check-adr-numbers.mjs              → both halves (the gate)
 *   node tools/check-adr-numbers.mjs --tree-only  → the checkout half alone, no network
 */
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

/** The first number the ledger governs. Everything below it was numbered by hand (ADR 0185). */
export const FLOOR = 185

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const DECISIONS = 'docs/studio/decisions/'
const LEDGER_REF = 'refs/remotes/origin/adr-numbers'
const ADR_FILE = /^(\d{4})-[a-z0-9]+(-[a-z0-9]+)*\.md$/
const pad = (n) => String(n).padStart(4, '0')

function git(args) {
  try {
    return execFileSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  } catch {
    return null
  }
}

/** Every check that reads only the checkout. Returns a list of failure sentences. */
export function treeFindings() {
  const dir = resolve(REPO_ROOT, DECISIONS)
  const names = readdirSync(dir).filter((name) => name.endsWith('.md') && name !== 'README.md')
  const readme = readFileSync(resolve(dir, 'README.md'), 'utf8')
  const problems = []
  const byNumber = new Map()

  for (const name of names.sort()) {
    const match = ADR_FILE.exec(name)
    if (!match) {
      problems.push(`${DECISIONS}${name} is not named NNNN-kebab-title.md.`)
      continue
    }
    const number = Number(match[1])
    byNumber.set(number, [...(byNumber.get(number) ?? []), name])
    const text = readFileSync(resolve(dir, name), 'utf8')
    // Both shipped forms count: `# NNNN — Title` (0001–0173) and `# ADR NNNN — Title` (0174 on).
    const heading = /^#\s*(?:ADR\s*)?(\d{4})\b/m.exec(text)
    if (!heading) problems.push(`${DECISIONS}${name} has no "# NNNN — Title" or "# ADR NNNN — Title" heading.`)
    else if (Number(heading[1]) !== number) {
      problems.push(`${DECISIONS}${name} is filed as ${match[1]} and headed ADR ${heading[1]}. One of the two is a typo.`)
    }
    if (!readme.includes(`](${name})`)) {
      problems.push(`${DECISIONS}${name} has no row in decisions/README.md. Add "- [${match[1]}](${name}) — title".`)
    }
    if (number >= FLOOR) {
      const numbering = /^-?\s*\*\*Numbering:\*\*\s*(\d{4})([\s\S]*?)(?=\n-\s\*\*|\n##|\n\n)/m.exec(text)
      if (!numbering) {
        problems.push(
          `${DECISIONS}${name} carries no "- **Numbering:** NNNN, claimed on the \`adr-numbers\` ledger …" line. ` +
            'From ADR 0185 on, that line is where an ADR says its number was claimed rather than guessed.',
        )
      } else if (Number(numbering[1]) !== number) {
        problems.push(`${DECISIONS}${name} has a Numbering line reading ${numbering[1]}.`)
      } else if (!/adr-numbers/.test(numbering[2])) {
        problems.push(`${DECISIONS}${name}'s Numbering line does not name the \`adr-numbers\` ledger the number came from.`)
      }
    }
  }

  for (const [number, files] of byNumber) {
    if (files.length > 1) problems.push(`ADR ${pad(number)} is on ${files.length} files in this tree: ${files.join(', ')}.`)
  }

  const rows = [...readme.matchAll(/^-\s\[(\d{4})\]\((\d{4}-[a-z0-9-]+\.md)\)/gm)]
  let previous = 0
  for (const [, label, target] of rows) {
    const number = Number(label)
    if (number <= previous) problems.push(`decisions/README.md lists ${label} after ${pad(previous)}; the index is in numeric order.`)
    previous = number
    if (!target.startsWith(label)) problems.push(`decisions/README.md's row ${label} links to ${target}; the label and the target disagree.`)
    if (!names.includes(target)) problems.push(`decisions/README.md links to ${target}, which is not in ${DECISIONS}.`)
  }
  return problems
}

/** ADR filenames per number, per ref, across origin and the working tree. */
function numbersAcrossRefs() {
  const refs = (git(['for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin']) ?? '')
    .split('\n')
    .filter((ref) => ref && !ref.endsWith('/HEAD') && ref !== 'origin/adr-numbers')
  const seen = new Map()
  const record = (number, file, where) => {
    const entry = seen.get(number) ?? new Map()
    entry.set(file, [...(entry.get(file) ?? []), where])
    seen.set(number, entry)
  }
  for (const ref of refs) {
    for (const m of (git(['ls-tree', '--name-only', ref, DECISIONS]) ?? '').matchAll(/(\d{4})-[a-z0-9-]+\.md$/gm)) {
      record(Number(m[1]), m[0].split('/').pop(), ref)
    }
  }
  for (const m of (git(['ls-files', DECISIONS]) ?? '').matchAll(/(\d{4})-[a-z0-9-]+\.md$/gm)) {
    record(Number(m[1]), m[0].split('/').pop(), 'this branch')
  }
  return seen
}

function ledgerRows() {
  const raw = git(['show', `${LEDGER_REF}:ADR-NUMBERS.tsv`])
  if (raw === null) return null
  return raw
    .split('\n')
    .filter((line) => line.trim() && !line.startsWith('number\t'))
    .map((line) => {
      const [number, slug, branch, claimed, status] = line.split('\t')
      return { number: Number(number), slug, branch, claimed, status: status || 'claimed' }
    })
}

function refFindings() {
  git(['fetch', '--quiet', '--prune', 'origin'])
  git(['fetch', '--quiet', 'origin', `+refs/heads/adr-numbers:${LEDGER_REF}`])
  const problems = []
  const notices = []
  const branch = process.env.GITHUB_HEAD_REF || git(['rev-parse', '--abbrev-ref', 'HEAD'])
  const onMain = branch === 'main' || branch === 'HEAD'
  const rows = ledgerRows()

  // The ledger arbitrates a collision, which is the whole point of holding one: the branch whose
  // claim is on record is not at fault and its build stays green, and the branch that took the
  // number without claiming is the one that fails. Failing both would punish the holder for
  // someone else's push, on a branch it must not touch.
  for (const [number, files] of [...numbersAcrossRefs()].sort((a, b) => a[0] - b[0])) {
    if (files.size < 2) continue
    const where = [...files].map(([file, refs]) => `${file} (${refs.join(', ')})`).join('\n      ')
    const line = `ADR ${pad(number)} is on two different files:\n      ${where}`
    if (number < FLOOR) {
      notices.push(`${line}\n    Both predate the ledger (ADR 0185), so this is reported, not failed: the later claimant renumbers.`)
      continue
    }
    const holder = rows?.find((row) => row.number === number && row.status === 'claimed')
    if (holder && holder.branch === branch) {
      notices.push(
        `${line}\n    ${pad(number)} is claimed on the ledger by this branch, so this branch keeps it. ` +
          'The other one claims a new number and renumbers; this build is not failed for it.',
      )
    } else if (holder) {
      problems.push(`${line}\n    ${pad(number)} is claimed on the ledger by ${holder.branch}. This branch claims a new number and renumbers.`)
    } else {
      problems.push(`${line}\n    Neither branch claimed it on the ledger, so both renumber: pnpm run studio:adr-claim <slug>.`)
    }
  }

  const merged = new Set(
    [...((git(['ls-tree', '--name-only', 'origin/main', DECISIONS]) ?? '').matchAll(/(\d{4})-/g))].map((m) => Number(m[1])),
  )
  const added = [...((git(['ls-files', DECISIONS]) ?? '').matchAll(/(\d{4})-[a-z0-9-]+\.md$/gm))]
    .map((m) => ({ number: Number(m[1]), file: m[0].split('/').pop() }))
    .filter((adr) => adr.number >= FLOOR && !merged.has(adr.number))

  if (!onMain && added.length > 0) {
    if (rows === null) {
      const message =
        'The adr-numbers ledger could not be read, so this branch\'s claim cannot be verified. ' +
        'Fetch it with: git fetch origin adr-numbers'
      if (process.env.CI) problems.push(message)
      else notices.push(message)
    } else {
      for (const adr of added) {
        const row = rows.find((r) => r.number === adr.number && r.status === 'claimed')
        if (!row) problems.push(`${DECISIONS}${adr.file} holds a number nothing claimed on the ledger. Run: pnpm run studio:adr-claim <slug>`)
        else if (row.branch !== branch) {
          problems.push(`${DECISIONS}${adr.file}: ${pad(adr.number)} is claimed on the ledger by ${row.branch}, not by ${branch}.`)
        }
      }
    }
  }
  return { problems, notices }
}

const treeOnly = process.argv.includes('--tree-only')
const problems = treeFindings()
const notices = []
if (!treeOnly) {
  const refs = refFindings()
  problems.push(...refs.problems)
  notices.push(...refs.notices)
}

for (const notice of notices) process.stdout.write(`  note: ${notice}\n`)
if (problems.length > 0) {
  process.stderr.write(`\nADR numbers (ADR 0185) — ${problems.length} problem(s):\n\n`)
  for (const problem of problems) process.stderr.write(`  - ${problem}\n`)
  process.stderr.write('\n')
  process.exit(1)
}
process.stdout.write(`ADR numbers: ${treeOnly ? 'tree' : 'tree and every remote ref'} clean.\n`)
