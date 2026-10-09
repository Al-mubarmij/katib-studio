/**
 * Jev for the harness, the half that needs no network (ADR 0253).
 *
 * `tools/studio-jev.mjs` asks TypeSafe's Jev narrow questions about short text, and
 * `tools/studio-jev-hook.mjs` runs the measured checks after a write, a commit and a test
 * run. Two promises are pinned here, with Jev switched off so the suite makes no call:
 *
 *  1. Nothing blocks. With Jev off, the hook and the command still exit 0, the rules in code
 *     still answer, and the note says "not answered".
 *  2. Nothing ships unmeasured. Every set that asks Jev names a labelled file of at least
 *     thirty rows and says where its numbers came from.
 */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const OFF = { ...process.env, KATIB_JEV: 'off' }

function run(script: string, args: string[], input: string) {
  const result = spawnSync('node', [`tools/${script}`, ...args], { cwd: REPO_ROOT, input, encoding: 'utf8', env: OFF })
  return { status: result.status, stdout: result.stdout, stderr: result.stderr }
}

function hookNote(input: unknown): { status: number | null; note: string } {
  const result = run('studio-jev-hook.mjs', [], typeof input === 'string' ? input : JSON.stringify(input))
  if (!result.stdout) return { status: result.status, note: '' }
  const parsed = JSON.parse(result.stdout) as { hookSpecificOutput: { additionalContext: string } }
  return { status: result.status, note: parsed.hookSpecificOutput.additionalContext }
}

interface JevSet {
  use: string
  measured?: string
  data?: string
  rule?: string
  questions?: Record<string, { instructions: string; threshold?: number }>
}

// Each check starts node up to four times, so it gets room the suite's load cannot take.
describe('Jev for the harness (ADR 0253)', { timeout: 20_000 }, () => {
  it('the hook never blocks: Jev off, the rule still answers and the note says so', () => {
    const { status, note } = hookNote({
      tool_name: 'Write',
      tool_input: {
        file_path: `${REPO_ROOT}/apps/studio/src/pages/x/Notes.tsx`,
        content: "export const wall = 'Katib Studio needs a larger screen — for now.'\nexport const plain = 'Paste the research document here.'\n",
      },
    })
    expect(status).toBe(0)
    expect(note).toContain('Katib Studio needs a larger screen')
    expect(note).toContain('a long dash')
    expect(note).not.toContain('Paste the research document here')
    expect(note).toContain('not answered (switched off)')
  })

  it('the hook says nothing about a test file, a clean string or input it cannot read', () => {
    const testFile = hookNote({
      tool_name: 'Write',
      tool_input: { file_path: `${REPO_ROOT}/apps/studio/src/a.test.tsx`, content: "const s = 'Katib Studio needs a larger screen — for now.'" },
    })
    expect(testFile).toEqual({ status: 0, note: '' })
    expect(hookNote('not json at all')).toEqual({ status: 0, note: '' })
    expect(hookNote({ tool_name: 'Bash', tool_input: { command: 'ls' }, tool_response: { stdout: 'a b' } })).toEqual({ status: 0, note: '' })
  })

  it('the hook counts the timeouts among failed tests', () => {
    const stdout = [
      ' FAIL  src/a.test.ts > waits for the copy',
      'Error: Test timed out in 5000ms.',
      ' FAIL  src/b.test.ts > counts the words',
      'AssertionError: expected 41 to be 42',
      ' Test Files  2 failed (2)',
    ].join('\n')
    const { status, note } = hookNote({ tool_name: 'Bash', tool_input: { command: 'pnpm --filter @katib/studio test' }, tool_response: { stdout } })
    expect(status).toBe(0)
    expect(note).toContain('1 of 2 failures are timeouts')
    expect(note).toContain('src/a.test.ts > waits for the copy')
    expect(note).not.toContain('counts the words')
  })

  it('the sets graded code answer by their rule, with no call', () => {
    expect(run('studio-jev.mjs', ['form'], 'feat(studio): the outline on a phone (ADR 0247)').stdout).toContain('rule: type(scope): description')
    expect(run('studio-jev.mjs', ['form'], 'studio: round 5').stdout).toContain('rule: no')
    const touched = run('studio-jev.mjs', ['share'], 'apps/studio/src/features/sharing/Share.tsx\napps/share/src/projectRoom.ts\n')
    expect(touched.stdout).toContain('rule: apps/share/src/projectRoom.ts')
    const testsOnly = run('studio-jev.mjs', ['share'], 'apps/share/src/projectRoom.test.ts\napps/studio/src/features/sharing/Share.tsx\n')
    expect(testsOnly.stdout).toContain('rule: no')
  })

  it('a set that asks Jev says "not answered" when Jev is off, and exits 0', () => {
    const result = run('studio-jev.mjs', ['claims'], '{"claim":"Checked in Firefox.","proof":"chromium: 12 passed"}')
    expect(result.status).toBe(0)
    expect(result.stdout).toContain('not answered (switched off)')
  })

  it('every set that asks Jev is measured on at least thirty labelled rows', () => {
    const config = JSON.parse(readFileSync(resolve(REPO_ROOT, 'tools/studio-jev.questions.json'), 'utf8')) as { sets: Record<string, JevSet> }
    for (const [name, set] of Object.entries(config.sets)) {
      expect(['use', 'pre-screen', 'second-opinion', 'code'], `${name} has no grade`).toContain(set.use)
      expect(set.measured, `${name} does not say where its numbers came from`).toBeTruthy()
      if (set.use === 'code') {
        expect(set.rule, `${name} is graded code and names no rule`).toBeTruthy()
        continue
      }
      expect(set.data, `${name} asks Jev and names no labelled file`).toBeTruthy()
      const rows = readFileSync(resolve(REPO_ROOT, 'tools/studio-jev-data', set.data ?? ''), 'utf8').split('\n').filter(Boolean)
      expect(rows.length, `${name} is measured on ${rows.length} rows`).toBeGreaterThanOrEqual(30)
    }
  })
})
