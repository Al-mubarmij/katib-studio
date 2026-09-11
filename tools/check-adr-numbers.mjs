#!/usr/bin/env node
/**
 * ADR number guard (ADR 0185).
 *
 * Two halves, because they answer two different questions.
 *
 * The TREE half needs nothing but the checkout: a filename agrees with its heading, no two
 * ADRs in one tree carry the same number, every ADR has a row in `decisions/README.md` and the
 * rows climb, every ADR from `FLOOR` up carries the Numbering line that says its number was
 * claimed, and an ADR that says it supersedes another is named back in that other ADR's Status
 * (ADR 0221 rule 2). It runs under `--tree-only` inside the studio test suite, so a mistyped
 * number fails in seconds rather than in CI.
 *
 * The REFS half needs the remote: a number standing on two DIFFERENT filenames anywhere across
 * origin's branches is the collision this whole mechanism exists to end, and an ADR at or above
 * `FLOOR` whose number is not claimed for this branch on the `adr-numbers` ledger skipped the
 * claim. Numbers below `FLOOR` predate the ledger, so a duplicate there is reported and not
 * failed — those branches were written under the old rule and are not at fault.
 *
 *   node tools/check-adr-numbers.mjs              → both halves (the gate)
 *   node tools/check-adr-numbers.mjs --tree-only  → the checkout half alone, no network
 *   node tools/check-adr-numbers.mjs --no-fetch    → both halves against the refs already here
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

/** An ADR's head: everything above its first `## ` section, where Status and Supersedes live. */
const headOf = (text) => text.split(/^##\s/m)[0]

/**
 * The numbers an ADR's head declares superseded.
 *
 * The heads say it two ways, so this reads two ways. A `**Supersedes:**` label introduces a
 * list, so its whole first sentence counts; what comes after that sentence is the
 * "everything else stands" note, which names the records the ADR left ALONE, and reading
 * numbers out of it would ask an untouched ADR to record a supersession that never happened.
 * The word used mid-sentence governs its own clause only, bounded by the sentence around it
 * or, when it sits inside a parenthesis, by that parenthesis and the words that opened it.
 *
 * "Supersedes nothing" declares none, and "Supersedes / relates" is a different label some
 * ADRs use for a relation that is not a supersession.
 */
export function supersededNumbers(text) {
  const head = headOf(text)
  const numbers = new Set()
  const boundary = /\.(?=\s)|;|\n\n/g
  for (const match of head.matchAll(/\*\*Supersedes:?\*\*|\bsupersedes\b/gi)) {
    const from = match.index
    const to = from + match[0].length
    if (/^\s*\/\s*relates/i.test(head.slice(to))) continue
    if (/^[\s:*]*nothing\b/i.test(head.slice(to))) continue

    let clause
    if (match[0].startsWith('**')) {
      clause = head.slice(to).split(/\.(?=\s|$)/)[0]
    } else {
      let start = 0
      boundary.lastIndex = 0
      for (let hit = boundary.exec(head); hit && hit.index < from; hit = boundary.exec(head)) {
        start = hit.index + hit[0].length
      }
      const opened = [...head.slice(start, to)].reduce((depth, c) => depth + (c === '(') - (c === ')'), 0)
      let end = head.length
      if (opened > 0) {
        let depth = opened
        for (let i = to; i < head.length && depth > 0; i += 1) {
          if (head[i] === '(') depth += 1
          else if (head[i] === ')') depth -= 1
          if (depth === 0) end = i
        }
      } else {
        boundary.lastIndex = to
        end = boundary.exec(head)?.index ?? head.length
      }
      clause = head.slice(start, end)
    }
    for (const found of clause.matchAll(/\bADR\s*(\d{4})\b/g)) numbers.add(Number(found[1]))
  }
  return [...numbers].sort((a, b) => a - b)
}

/**
 * An ADR's Status block: the Status line and the lines under it, up to the next labelled
 * bullet or paragraph. All three shipped head shapes put it there — the `- **Status:**`
 * bullet list of 0001 on, the `**Status:**` paragraph some ADRs use instead, and the
 * unbolded `- Status:` of the 0064–0090 run.
 */
export function statusBlock(text) {
  const head = headOf(text)
  const start = /^-?\s*(?:\*\*)?Status:?(?:\*\*)?/m.exec(head)
  if (!start) return null
  const rest = head.slice(start.index + start[0].length)
  const next = /\n(?:-\s*)?(?:\*\*)?[A-Z][^*\n:]{1,40}:(?:\*\*)?\s/.exec(rest)
  return next ? rest.slice(0, next.index) : rest
}

/** Every check that reads only the checkout. Returns a list of failure sentences. */
export function treeFindings() {
  const dir = resolve(REPO_ROOT, DECISIONS)
  const names = readdirSync(dir).filter((name) => name.endsWith('.md') && name !== 'README.md')
  const readme = readFileSync(resolve(dir, 'README.md'), 'utf8')
  const problems = []
  const byNumber = new Map()
  const fileOf = new Map()
  const claims = []

  for (const name of names.sort()) {
    const match = ADR_FILE.exec(name)
    if (!match) {
      problems.push(`${DECISIONS}${name} is not named NNNN-kebab-title.md.`)
      continue
    }
    const number = Number(match[1])
    byNumber.set(number, [...(byNumber.get(number) ?? []), name])
    const text = readFileSync(resolve(dir, name), 'utf8')
    fileOf.set(number, { name, text })
    for (const older of supersededNumbers(text)) claims.push({ number, name, older })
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

  // ADR 0221 rule 2: "Supersession is written back. An ADR whose head says 'Supersedes NNNN'
  // fails the gate unless NNNN's Status line names it." Written forward only, a reader who
  // opens the old ADR alone builds something the studio no longer has — the audit of
  // 2026-09-10 found six of those.
  for (const { number, name, older } of claims) {
    const target = fileOf.get(older)
    if (!target) {
      problems.push(`${DECISIONS}${name} says it supersedes ADR ${pad(older)}, which is not in ${DECISIONS}.`)
      continue
    }
    const status = statusBlock(target.text)
    if (status === null) {
      problems.push(`${DECISIONS}${target.name} has no "**Status:**" line, so the supersession by ADR ${pad(number)} has nowhere to go.`)
      continue
    }
    if (!new RegExp(`\\b0*${number}\\b`).test(status)) {
      problems.push(
        `${DECISIONS}${name} says it supersedes ADR ${pad(older)}, but ${DECISIONS}${target.name}'s Status line ` +
          `does not name ${pad(number)}. ADR 0221 rule 2: supersession is written back — say in ${pad(older)}'s Status ` +
          `what ${pad(number)} superseded, which part, and on what date, keeping the rest of the Status.`,
      )
    }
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

/**
 * Is this ADR file the ledger HOLDER'S OWN file, carried here unchanged?
 *
 * A branch based on another branch legitimately carries its base's ADR — a stack is how
 * this repository builds a unit that needs an unmerged seam, and the base's ADR is not on
 * `main` yet, so `added` above sees it and the ownership rule failed every stacked branch
 * for a number nobody was fighting over (found by C4, ADR 0212, stacked on ADR 0207's).
 *
 * The narrow question that separates inheriting from taking: does the holder's own ref
 * carry this exact path at this exact blob? If it does, both branches hold ONE file and
 * the ledger is right about whose it is; the file leaves this diff when the holder merges
 * and this branch takes `main`. If the blob differs, or the holder does not carry the path
 * at all, this branch really is holding the number against the ledger and still fails.
 */
function inheritedFrom(holderBranch, file) {
  if (!holderBranch) return false
  const path = `${DECISIONS}${file}`
  const theirs = git(['rev-parse', `--verify`, `--quiet`, `origin/${holderBranch}:${path}`])
  if (!theirs) return false
  const mine = git(['rev-parse', '--verify', '--quiet', `HEAD:${path}`])
  return !!mine && mine === theirs
}

function refFindings({ fetch = true } = {}) {
  if (fetch) {
    git(['fetch', '--quiet', '--prune', 'origin'])
    git(['fetch', '--quiet', 'origin', `+refs/heads/adr-numbers:${LEDGER_REF}`])
  }
  const problems = []
  const notices = []
  const branch = process.env.GITHUB_HEAD_REF || git(['rev-parse', '--abbrev-ref', 'HEAD'])
  const onMain = branch === 'main' || branch === 'HEAD'
  const rows = ledgerRows()

  // A collision fails exactly one build: the branch that has to move. Everyone else is told and
  // stays green, because nobody can fix a number on a branch they must not touch — and `main`
  // least of all, where a red gate would block every later merge for something unfixable there.
  // So a duplicate is this build's failure only when THIS ref carries one of the colliding files
  // and the ledger does not say the number is its own.
  for (const [number, files] of [...numbersAcrossRefs()].sort((a, b) => a[0] - b[0])) {
    if (files.size < 2) continue
    const where = [...files].map(([file, refs]) => `${file} (${refs.join(', ')})`).join('\n      ')
    const line = `ADR ${pad(number)} is on two different files:\n      ${where}`
    if (number < FLOOR) {
      notices.push(`${line}\n    Both predate the ledger (ADR 0185), so this is reported, not failed: the later claimant renumbers.`)
      continue
    }
    const holder = rows?.find((row) => row.number === number && row.status === 'claimed')
    const mine = [...files.values()].some((refs) => refs.includes('this branch'))
    if (!mine) {
      notices.push(`${line}\n    Neither file is on this branch, so this build is not failed for it; the branch that must move is failed on its own.`)
    } else if (holder && holder.branch === branch) {
      notices.push(
        `${line}\n    ${pad(number)} is claimed on the ledger by this branch, so this branch keeps it. ` +
          'The other one claims a new number and renumbers; this build is not failed for it.',
      )
    } else if (holder) {
      problems.push(`${line}\n    ${pad(number)} is claimed on the ledger by ${holder.branch}. This branch claims a new number and renumbers.`)
    } else {
      problems.push(`${line}\n    Nothing claimed it on the ledger, so this branch renumbers: pnpm run studio:adr-claim <slug>.`)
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
        else if (row.branch === branch) continue
        else if (inheritedFrom(row.branch, adr.file)) {
          notices.push(
            `${DECISIONS}${adr.file}: ${pad(adr.number)} is ${row.branch}'s, and this branch carries that ` +
              'branch\'s own file unchanged, so it is INHERITED rather than taken — this build is not ' +
              'failed for it. It leaves this diff when that branch merges and this one takes main.',
          )
        } else {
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
  const refs = refFindings({ fetch: !process.argv.includes('--no-fetch') })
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
