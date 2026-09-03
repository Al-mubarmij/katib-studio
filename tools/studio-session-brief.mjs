#!/usr/bin/env node
/**
 * The EXECUTABLE session launcher (ADR 0109, second addendum; shape ADR 0154). The
 * SessionStart hook prints this into every session's context, so the cold start does not
 * depend on anyone remembering it. It prints, in this order: the DESTINATION and the gap
 * against it (NOW.md §1–§3, verbatim, so no session can optimise the one shipped type
 * without seeing what the product is), then HEAD and tree state, then the §A owner-queue.
 *
 * Two hard rules for this file: output stays SMALL (NOW.md §1–§3 plus pointers, never
 * more), and it NEVER breaks a session start (any failure prints nothing and exits 0).
 */
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

try {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
  const git = (cmd) => execSync(cmd, { cwd: root, encoding: 'utf8', timeout: 5000 }).trim()

  const head = git('git log -1 --oneline')
  const dirty = git('git status --porcelain')

  // NOW.md §1–§3: the destination, the gap, the next unit. Sections are split on their
  // "## N. " headings; the intro blockquote before §1 is not printed.
  const now = readFileSync(resolve(root, 'docs/studio/NOW.md'), 'utf8')
  const sections = now.split(/^## (?=\d\. )/m).slice(1)
  const lead = sections
    .filter((s) => /^[123]\. /.test(s))
    .map((s) => '## ' + s.trim())
    .join('\n\n')

  // §A has its own file since 2026-09-04 (ADR 0168): the owner queue and the
  // left-open-on-purpose registry have different lifetimes, and under one byte budget the
  // second was starving the first — which is this one, the one every session must read.
  const openQuestions = readFileSync(
    resolve(root, 'docs/studio/open-questions/A-waiting-on-the-owner.md'),
    'utf8',
  )
  // Only §A is the owner-queue — a row moved to §C keeps its "### A9." heading as
  // history, and listing it here would resurrect a closed question (caught on first run).
  const sectionA = openQuestions.split(/^## A\. /m)[1]?.split(/^## /m)[0] ?? ''
  const ownerQueue = [...sectionA.matchAll(/^### (A\d+\. .+)$/gm)].map((m) => m[1])

  const lines = ['STUDIO SESSION BRIEF (SessionStart hook; ADR 0109 + ADR 0154):']
  if (lead) lines.push('', lead, '')
  lines.push(
    `- HEAD: ${head}`,
    `- Tree: ${dirty ? `DIRTY (${dirty.split('\n').length} paths) — land or explain before new work` : 'clean'}`,
    '- Then read docs/studio/NOW.md §4–§6 and docs/studio/HANDOFF.md before any work.',
  )
  if (ownerQueue.length > 0) {
    lines.push('- Waiting on the owner (OPEN-QUESTIONS §A — raise these EARLY, not at session end):')
    for (const row of ownerQueue.slice(0, 15)) lines.push(`    ${row}`)
    if (ownerQueue.length > 15) lines.push(`    …and ${ownerQueue.length - 15} more in the file.`)
  }
  console.log(lines.join('\n'))
} catch {
  // A brief that breaks the session start would be worse than no brief at all.
}
