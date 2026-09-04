/**
 * Dependency-update config guard (ADR 0176).
 *
 * ADR 0121 shipped `.github/dependabot.yml` with no guard, on the reasoning that a
 * dormant YAML file has nothing to verify. It is not dormant now: on 2026-09-04 it
 * opened nineteen pull requests in one minute, eleven of which could not pass the gate
 * because they changed a `package.json` without `pnpm-lock.yaml`.
 *
 * The cause was a config shape, so the guard is on the config shape. Same posture as
 * `vocabulary.test.ts` and `patterns.test.ts`: the rules are data, and a change that
 * breaks one has to say so here first.
 */
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..')
const CONFIG_PATH = '.github/dependabot.yml'
const config = readFileSync(resolve(REPO_ROOT, CONFIG_PATH), 'utf8')

/** Lines with comments and blanks removed — the config as Dependabot reads it. */
const lines = config
  .split('\n')
  .map((line) => line.replace(/\s+#.*$/, ''))
  .filter((line) => line.trim() !== '' && !line.trim().startsWith('#'))

const body = lines.join('\n')

describe('dependabot.yml (ADR 0176)', () => {
  it('covers the workspace from the root only, never with a directories list', () => {
    // One lockfile means one directory. `directories` globs would re-open the flood:
    // one pull request per directory, each without the lockfile the gate installs from.
    expect(body).not.toMatch(/^\s*directories:/m)
    expect(body).toMatch(/^\s*directory: "\/"$/m)
    expect(body.match(/^\s*directory: "\/"$/gm)).toHaveLength(2) // npm + github-actions
  })

  it('keeps both ecosystems, each on a weekly schedule', () => {
    expect(body).toMatch(/^\s*- package-ecosystem: npm$/m)
    expect(body).toMatch(/^\s*- package-ecosystem: github-actions$/m)
    expect(body.match(/^\s*interval: weekly$/gm)).toHaveLength(2)
  })

  it('groups every ecosystem, so routine updates arrive as one pull request', () => {
    // Two `groups:` keys — one per ecosystem entry. Without them, five outdated npm
    // packages meant five pull requests and three outdated actions meant three.
    expect(body.match(/^\s*groups:$/gm)).toHaveLength(2)
    expect(body).toMatch(/^\s*npm-patch-and-minor:$/m)
    expect(body).toMatch(/^\s*github-actions:$/m)
  })

  it('keeps the @katib/* group ADR 0121 decided', () => {
    expect(body).toMatch(/^\s*katib-workspace:$/m)
    expect(body).toMatch(/^\s*- "@katib\/\*"$/m)
  })

  it('holds majors out of the routine group, so each gets its own decision', () => {
    // `update-types: [minor, patch]` is what pushes majors out of the group; a major
    // then arrives on its own, with its own gate run. Removing this line would bundle
    // a major into the weekly batch and land it unexamined.
    const routine = body.slice(body.indexOf('npm-patch-and-minor:'))
    expect(routine).toMatch(/^\s*- minor$/m)
    expect(routine).toMatch(/^\s*- patch$/m)
    expect(routine).not.toMatch(/^\s*- major$/m)
  })
})
