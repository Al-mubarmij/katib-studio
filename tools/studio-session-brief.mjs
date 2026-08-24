#!/usr/bin/env node
/**
 * The EXECUTABLE session launcher (ADR 0109, second addendum). The SessionStart hook
 * prints this into every session's context, so the cold-start ritual no longer depends
 * on anyone — owner or session — remembering it: HEAD and tree state (so Git claims
 * start from truth), the two window records to read, and the §A owner-queue so nothing
 * waiting on the owner can slip to the end of a session again.
 *
 * Two hard rules for this file: output stays SMALL (the whole point of ADR 0109 was to
 * cut session-start bloat — titles and pointers, never content), and it NEVER breaks a
 * session start (any failure prints nothing and exits 0).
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

  const openQuestions = readFileSync(resolve(root, 'docs/studio/OPEN-QUESTIONS.md'), 'utf8')
  // Only §A is the owner-queue — a row moved to §C keeps its "### A9." heading as
  // history, and listing it here would resurrect a closed question (caught on first run).
  const sectionA = openQuestions.split(/^## A\. /m)[1]?.split(/^## /m)[0] ?? ''
  const ownerQueue = [...sectionA.matchAll(/^### (A\d+\. .+)$/gm)].map((m) => m[1])

  const lines = [
    'STUDIO SESSION BRIEF (SessionStart hook; the ritual itself is ADR 0109):',
    `- HEAD: ${head}`,
    `- Tree: ${dirty ? `DIRTY (${dirty.split('\n').length} paths) — land or explain before new work` : 'clean'}`,
    '- Read docs/studio/HANDOFF.md then docs/studio/NOW.md before any work.',
  ]
  if (ownerQueue.length > 0) {
    lines.push('- Waiting on the owner (OPEN-QUESTIONS §A — raise these EARLY, not at session end):')
    for (const row of ownerQueue.slice(0, 15)) lines.push(`    ${row}`)
    if (ownerQueue.length > 15) lines.push(`    …and ${ownerQueue.length - 15} more in the file.`)
  }
  console.log(lines.join('\n'))
} catch {
  // A brief that breaks the session start would be worse than no brief at all.
}
