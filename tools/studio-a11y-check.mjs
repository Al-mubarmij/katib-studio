#!/usr/bin/env node
/**
 * THE ACCESSIBILITY CHECK — run after any edit that could break one.
 *
 * The studio has two executable accessibility guards, and both are useless if nobody
 * runs them between the edit and the commit:
 *
 *   1. eslint-plugin-jsx-a11y, at `strict`, wired into `apps/studio/eslint.config.js`.
 *   2. The pattern-reuse table, `apps/studio/src/app/patterns.test.ts` — one
 *      interactive pattern, one implementation (ADR 0044).
 *
 * This script is what a PostToolUse hook calls after every write under `apps/studio`
 * or `packages/ui`, so a broken state cannot sit in the tree unnoticed. It is also
 * runnable by hand: `pnpm run studio:a11y [files...]`.
 *
 * It is scoped ON PURPOSE. Linting one changed file takes about two seconds where
 * linting the whole app takes ten, and a guard that is slow enough to resent is a
 * guard someone eventually switches off. The pattern table always runs in full,
 * because it is a whole-tree question by nature and costs about a second.
 *
 * Exit codes: 0 clean or nothing to do, 2 a guard failed (the hook contract's
 * "blocking error", which feeds the output back rather than failing silently).
 */
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const STUDIO = join(REPO, 'apps', 'studio')

/** The trees whose markup either guard has anything to say about. */
const WATCHED = [join(REPO, 'apps', 'studio'), join(REPO, 'packages', 'ui')]

const targets = process.argv
  .slice(2)
  .map((arg) => resolve(REPO, arg))
  .filter((path) => WATCHED.some((dir) => path === dir || path.startsWith(`${dir}/`)))

if (targets.length === 0) process.exit(0)

/**
 * A change to the lint config, the plugin set or the guard table itself is not a
 * one-file question — it changes what every other file is judged by. Those get the
 * whole tree rather than the single file that moved.
 */
const WIDE = [
  join(STUDIO, 'eslint.config.js'),
  join(STUDIO, 'package.json'),
  join(STUDIO, 'src', 'app', 'patterns.test.ts'),
]
const wide = targets.some((path) => WIDE.includes(path))

// Only `apps/studio` is inside the ESLint project; `packages/ui` is linted by the
// package that consumes it, so a change there runs the pattern table alone.
const lintable = targets.filter(
  (path) => path.startsWith(`${STUDIO}/`) && /\.(ts|tsx)$/.test(path) && existsSync(path),
)

const steps = []
if (wide || lintable.length > 0) {
  const files = wide ? ['.'] : lintable.map((path) => relative(STUDIO, path))
  steps.push({
    name: wide ? 'jsx-a11y (whole app — a config change judges every file)' : 'jsx-a11y',
    command: 'pnpm',
    args: ['exec', 'eslint', '--max-warnings', '0', ...files],
  })
}
steps.push({
  name: 'one pattern, one implementation',
  command: 'pnpm',
  args: ['exec', 'vitest', 'run', 'src/app/patterns.test.ts'],
})

const failures = []
for (const step of steps) {
  const run = spawnSync(step.command, step.args, { cwd: STUDIO, encoding: 'utf8' })
  if (run.status === 0) continue
  const output = `${run.stdout ?? ''}${run.stderr ?? ''}`.trim()
  failures.push(`── ${step.name} ──\n${output || `exited ${String(run.status)}`}`)
}

if (failures.length === 0) process.exit(0)

// stderr, not stdout: the hook contract feeds stderr back on exit 2, which is how the
// failure reaches whoever made the edit instead of being swallowed.
process.stderr.write(
  `Accessibility guard failed after editing:\n  ${targets
    .map((path) => relative(REPO, path))
    .join('\n  ')}\n\n${failures.join('\n\n')}\n`,
)
process.exit(2)
