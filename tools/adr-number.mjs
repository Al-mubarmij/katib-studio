#!/usr/bin/env node
/**
 * Claim an ADR number (ADR 0185).
 *
 * The number is claimed by PUSHING a row to the `adr-numbers` branch BEFORE the ADR is
 * written, not by scanning for a free one at commit time. A push that creates or advances a
 * branch ref is a compare-and-swap: git rejects it when the ref has moved, so two threads
 * cannot both leave with the same number — the loser is told, re-reads, and takes the next.
 * That is the whole mechanism; everything else here is reading and reporting.
 *
 * Usage, from a working clone on the unit's own branch:
 *   node tools/adr-number.mjs claim <kebab-slug>   → claims the next number, prints it
 *   node tools/adr-number.mjs list                 → prints the ledger
 *   node tools/adr-number.mjs release <number>     → gives a claimed number back
 *
 * `pnpm run studio:adr-claim <slug>` is the same thing.
 */
import { execFileSync } from 'node:child_process'

const LEDGER_BRANCH = 'adr-numbers'
const LEDGER_FILE = 'ADR-NUMBERS.tsv'
const LEDGER_REF = `refs/remotes/origin/${LEDGER_BRANCH}`
const DECISIONS = 'docs/studio/decisions/'
const MAX_ATTEMPTS = 25

const LEDGER_README = `# ADR numbers

This orphan branch is the Katib Studio ADR number ledger (ADR 0185). It carries no code and
never merges anywhere. One row per claimed number, in \`${LEDGER_FILE}\`.

A thread claims a number with \`pnpm run studio:adr-claim <slug>\` from a working clone. The
claim is a push to this branch, so it is visible to every other thread the moment it is taken
— which is the one thing scanning for a free number could never do.
`

function git(args, { allowFail = false } = {}) {
  try {
    return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
  } catch (error) {
    if (allowFail) return null
    const stderr = typeof error.stderr === 'string' ? error.stderr.trim() : ''
    throw new Error(`git ${args.join(' ')} failed:\n${stderr || error.message}`)
  }
}

function die(message) {
  process.stderr.write(`\n${message}\n\n`)
  process.exit(1)
}

const pad = (n) => String(n).padStart(4, '0')

/** Numbers already spelled by an ADR filename on a ref. `null` ref means the working tree. */
function numbersOnRef(ref) {
  const listing = ref
    ? git(['ls-tree', '--name-only', ref, DECISIONS], { allowFail: true })
    : git(['ls-files', DECISIONS], { allowFail: true })
  if (!listing) return []
  return [...listing.matchAll(/(\d{4})-[a-z0-9-]+\.md$/gm)].map((m) => Number(m[1]))
}

function remoteHeads() {
  const refs = git(['for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin'], { allowFail: true })
  return (refs ?? '').split('\n').filter((ref) => ref && !ref.endsWith('/HEAD') && ref !== `origin/${LEDGER_BRANCH}`)
}

/** The ledger, as rows. Missing branch → an empty ledger, which is the pre-bootstrap state. */
function readLedger() {
  const raw = git(['show', `${LEDGER_REF}:${LEDGER_FILE}`], { allowFail: true })
  if (raw === null) return { exists: false, rows: [] }
  const rows = raw
    .split('\n')
    .filter((line) => line.trim() && !line.startsWith('number\t'))
    .map((line) => {
      const [number, slug, branch, claimed, status] = line.split('\t')
      return { number: Number(number), slug, branch, claimed, status: status || 'claimed' }
    })
  return { exists: true, rows }
}

function serialiseLedger(rows) {
  const header = 'number\tslug\tbranch\tclaimed\tstatus'
  const body = [...rows]
    .sort((a, b) => a.number - b.number)
    .map((row) => [pad(row.number), row.slug, row.branch, row.claimed, row.status].join('\t'))
  return `${[header, ...body].join('\n')}\n`
}

function fetchAll() {
  const heads = git(['fetch', '--quiet', '--prune', 'origin'], { allowFail: true })
  if (heads === null) die('Could not fetch origin. A claim has to be pushed, so it needs the network — fix the connection and run again.')
  git(['fetch', '--quiet', 'origin', `+refs/heads/${LEDGER_BRANCH}:${LEDGER_REF}`], { allowFail: true })
}

/** Every number any ref has spent: merged ADRs, ADRs on branches, and live ledger claims. */
function takenNumbers(ledgerRows) {
  const taken = new Set()
  for (const ref of ['origin/main', ...remoteHeads()]) for (const n of numbersOnRef(ref)) taken.add(n)
  for (const n of numbersOnRef(null)) taken.add(n)
  for (const row of ledgerRows) if (row.status === 'claimed') taken.add(row.number)
  return taken
}

function currentBranch() {
  const branch = process.env.GITHUB_HEAD_REF || git(['rev-parse', '--abbrev-ref', 'HEAD'])
  if (branch === 'HEAD') die('This clone is on a detached HEAD. Check out the unit\'s branch first.')
  if (branch === 'main') die('Claim from the unit\'s own branch, never from main.')
  return branch
}

/** Write the ledger onto the ledger branch and push it. Returns false when the ref moved. */
function pushLedger(rows, message) {
  const write = (content) =>
    execFileSync('git', ['hash-object', '-w', '--stdin'], { input: content, encoding: 'utf8' }).trim()
  const tree = execFileSync('git', ['mktree'], {
    input: `100644 blob ${write(serialiseLedger(rows))}\t${LEDGER_FILE}\n100644 blob ${write(LEDGER_README)}\tREADME.md\n`,
    encoding: 'utf8',
  }).trim()
  const parent = git(['rev-parse', LEDGER_REF], { allowFail: true })
  const commitArgs = ['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', message]
  const commit = git(commitArgs)
  const pushed = git(['push', 'origin', `${commit}:refs/heads/${LEDGER_BRANCH}`], { allowFail: true })
  return pushed !== null
}

function claim(slug) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug ?? '')) {
    die('Give the ADR\'s kebab-case slug, without the number:\n  node tools/adr-number.mjs claim the-thing-decided')
  }
  const branch = currentBranch()
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    fetchAll()
    const { rows } = readLedger()
    const taken = takenNumbers(rows)
    const number = Math.max(0, ...taken) + 1
    const row = { number, slug, branch, claimed: new Date().toISOString().slice(0, 10), status: 'claimed' }
    if (pushLedger([...rows, row], `claim ${pad(number)} ${slug} (${branch})`)) {
      process.stdout.write(
        [
          '',
          `ADR ${pad(number)} is yours.`,
          '',
          `  file      docs/studio/decisions/${pad(number)}-${slug}.md`,
          `  heading   # ADR ${pad(number)} — <Title>`,
          `  numbering - **Numbering:** ${pad(number)}, claimed on the \`adr-numbers\` ledger before this ADR was`,
          `              written (ADR 0185), so no other branch can hold it.`,
          '',
          `Claimed on attempt ${attempt}. Give it back with: node tools/adr-number.mjs release ${pad(number)}`,
          '',
        ].join('\n'),
      )
      return
    }
    process.stderr.write(`another thread claimed ${pad(number)} first; re-reading (attempt ${attempt})\n`)
  }
  die(`Could not claim a number in ${MAX_ATTEMPTS} attempts. That many threads racing is itself worth reporting.`)
}

function release(raw) {
  const number = Number(raw)
  if (!Number.isInteger(number) || number <= 0) die('Give the number to release: node tools/adr-number.mjs release 0185')
  const branch = currentBranch()
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    fetchAll()
    const { rows } = readLedger()
    const held = rows.find((row) => row.number === number && row.status === 'claimed')
    if (!held) die(`${pad(number)} is not claimed on the ledger, so there is nothing to release.`)
    if (held.branch !== branch) die(`${pad(number)} is claimed by ${held.branch}, not by this branch. Only the holder releases it.`)
    const next = rows.map((row) => (row.number === number ? { ...row, status: 'released' } : row))
    if (pushLedger(next, `release ${pad(number)} (${branch})`)) {
      process.stdout.write(`\n${pad(number)} released. It stays a hole in the sequence; say so in the ADR that skips it.\n\n`)
      return
    }
  }
  die('Could not release: the ledger kept moving.')
}

function list() {
  fetchAll()
  const { exists, rows } = readLedger()
  if (!exists) {
    process.stdout.write(`\nThe ${LEDGER_BRANCH} branch does not exist yet; the first claim creates it.\n\n`)
    return
  }
  process.stdout.write(`\n${serialiseLedger(rows)}\n`)
}

const [command, argument] = process.argv.slice(2)
if (command === 'claim') claim(argument)
else if (command === 'release') release(argument)
else if (command === 'list') list()
else die('Usage: node tools/adr-number.mjs claim <slug> | list | release <number>')
