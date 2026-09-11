#!/usr/bin/env node
/**
 * The executable session launcher (ADR 0109 second addendum; shape ADR 0154; the record's
 * hierarchy ADR 0221). The SessionStart hook prints this into every session's context, so
 * the cold start does not depend on anyone remembering it. It prints, in this order:
 * NOW.md whole (the destination, the gap, the active unit), the last ten lines of LOG.md
 * (what landed and what deviated most recently), HEAD and the tree state, then the
 * owner-queue titles from open-questions §A.
 *
 * Two hard rules for this file: output stays small (NOW.md is budgeted at 12,000 bytes and
 * the log tail at ten rows; nothing else is printed), and it never breaks a session start
 * (any failure prints nothing and exits 0). It does not tell the session to re-read what it
 * just printed.
 */
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

try {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const git = (cmd) => execSync(cmd, { cwd: root, encoding: 'utf8', timeout: 5000 }).trim()

  const head = git('git log -1 --oneline').slice(0, 160)
  const dirty = git('git status --porcelain')

  // NOW.md whole, minus the intro blockquote before §1: sections split on "## N. ".
  const now = readFileSync(resolve(root, 'docs/studio/NOW.md'), 'utf8')
  const sections = now.split(/^## (?=\d\. )/m).slice(1)
  const lead = sections.map((s) => '## ' + s.trim()).join('\n\n')

  // The log's last ten rows: the table lines of LOG.md, oldest first, so the newest is last.
  let logTail = ''
  try {
    const log = readFileSync(resolve(root, 'docs/studio/LOG.md'), 'utf8')
    const rows = log.split('\n').filter((line) => /^\| \d{4}-\d{2}-\d{2} \|/.test(line))
    logTail = rows.slice(-10).join('\n')
  } catch {
    logTail = ''
  }

  // §A has its own file since 2026-09-04 (ADR 0168). Only §A is the owner queue: a row moved
  // to §C keeps its "### A9." heading as history, and listing it would resurrect it.
  const openQuestions = readFileSync(
    resolve(root, 'docs/studio/open-questions/A-waiting-on-the-owner.md'),
    'utf8',
  )
  const sectionA = openQuestions.split(/^## A\. /m)[1]?.split(/^## /m)[0] ?? ''
  const ownerQueue = [...sectionA.matchAll(/^### (A\d+\. .+)$/gm)].map((m) => m[1])

  const lines = ['STUDIO SESSION BRIEF (SessionStart hook; ADR 0221):']
  if (lead) lines.push('', lead, '')
  if (logTail) {
    lines.push('## The log, last ten lines (docs/studio/LOG.md)', '', '| Date | Row | Kind | What | ADR | Commit |', '|---|---|---|---|---|---|', logTail, '')
  }
  lines.push(
    `- HEAD: ${head}`,
    `- Tree: ${dirty ? `DIRTY (${dirty.split('\n').length} paths) — land or explain before new work` : 'clean'}`,
    '- The record and its rules are in CLAUDE.md; the checklists for each moment are in docs/studio/HANDOFF.md.',
  )
  if (ownerQueue.length > 0) {
    lines.push('- Waiting on the owner (open-questions §A; raise these early, not at session end):')
    for (const row of ownerQueue.slice(0, 15)) lines.push(`    ${row}`)
    if (ownerQueue.length > 15) lines.push(`    …and ${ownerQueue.length - 15} more in the file.`)
  }
  console.log(lines.join('\n'))
} catch {
  // A brief that breaks the session start would be worse than no brief at all.
}
