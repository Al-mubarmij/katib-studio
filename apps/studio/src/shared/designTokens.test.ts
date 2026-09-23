import { readFileSync, readdirSync } from 'node:fs'
import { extname, join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * THE DESIGN TOKENS' OWN CONTRACT — every `var(--w-…)` a stylesheet reaches for must be
 * a token that exists.
 *
 * ── WHY THIS TEST EXISTS ────────────────────────────────────────────────────────
 *
 * CSS custom properties fail SILENTLY. An undefined property with no fallback resolves
 * to the guaranteed-invalid value, which makes the whole declaration compute to its
 * INITIAL value — so `gap: var(--w-space-5)` is not an error and is not a warning, it is
 * simply no gap at all, and `block-size: var(--w-space-7)` is simply `auto`. Nothing in
 * the toolchain says a word: the build succeeds, stylelint passes (it lints syntax, not
 * resolution), and jsdom applies no stylesheet at all, so no rendered assertion can see
 * it either.
 *
 * That is exactly how 16 references to four tokens that had never existed
 * (`--w-space-5/7/9/10`) shipped across six sheets and survived several phases with the
 * defect recorded but not caught. The recorded count was 18 because two of the hits were
 * comments ABOUT the finding — which is its own small lesson about counting by grep.
 *
 * ── WHY IT IS A TEST AND NOT A LINT RULE ───────────────────────────────────────
 *
 * A stylelint rule sees one file at a time. Whether `--w-space-6` exists is a question
 * about the WHOLE token set — it is defined in `packages/ui/src`, referenced in
 * `apps/studio/src`, and redefined per theme inside media queries and `[data-theme]`
 * blocks. Only a pass over every sheet at once can answer it. Same reason
 * `typeSystem.test.ts` and `projectTreeLayout.test.ts` read stylesheet TEXT: it is the
 * only place these rules can be checked at all.
 *
 * ── THE BOUNDARY, AND WHY IT IS DRAWN THERE ────────────────────────────────────
 *
 * It governs `--w-*` ONLY: the studio's shared design tokens, which are always declared
 * in CSS. Component-local properties (`--ed-*`, `--pc-*`, `--dl-*`) are deliberately out,
 * because several are set from JavaScript — the `--ed-right-w` width `EditorPage.tsx`
 * sets on its grid is a real one — and a CSS-only scan would report them as missing and
 * be wrong. Narrowing to the tokens catches the whole bug class with no false alarm.
 *
 * A reference WITH a fallback — `var(--w-thing, 8px)` — is allowed by design: that is the
 * author saying out loud what happens when the token is absent, which is the opposite of
 * the silent failure this guards.
 */

const ROOTS = ['apps/studio/src', 'packages/ui/src']

/** The repository root, from this file rather than from the runner's working directory. */
const REPO = resolve(__dirname, '../../../..')

function cssFilesUnder(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...cssFilesUnder(path))
    else if (extname(entry.name) === '.css') out.push(path)
  }
  return out
}

const SHEETS = ROOTS.flatMap((root) => cssFilesUnder(resolve(REPO, root)))

/** Comments carry the reasoning — including, in two places, the name of this very bug. */
function body(path: string): string {
  return readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
}

/** Every `--w-…` token DECLARED anywhere: `:root`, a theme block, a media query. */
function declaredTokens(): Set<string> {
  const declared = new Set<string>()
  for (const sheet of SHEETS) {
    for (const [, name] of body(sheet).matchAll(/(--w-[a-z0-9-]+)\s*:/g)) {
      if (name) declared.add(name)
    }
  }
  return declared
}

interface Reference {
  sheet: string
  token: string
  /** `var(--w-x, 8px)` says out loud what happens when the token is absent. */
  hasFallback: boolean
}

function references(): Reference[] {
  const out: Reference[] = []
  for (const sheet of SHEETS) {
    for (const [, token = '', after = ''] of body(sheet).matchAll(/var\(\s*(--w-[a-z0-9-]+)\s*(,?)/g)) {
      out.push({ sheet: relative(REPO, sheet), token, hasFallback: after === ',' })
    }
  }
  return out
}

describe('the design tokens resolve', () => {
  it('finds the stylesheets at all, so a silent zero-file pass cannot look green', () => {
    // A guard that walks nothing passes everything. This is the guard's own guard.
    expect(SHEETS.length).toBeGreaterThan(10)
    expect(declaredTokens().size).toBeGreaterThan(50)
  })

  it('never reaches for a --w-* token that does not exist', () => {
    const declared = declaredTokens()
    const missing = references()
      .filter((reference) => !reference.hasFallback && !declared.has(reference.token))
      // One line per distinct token per sheet: the failure should read like a fix list.
      .map((reference) => `${reference.sheet} → ${reference.token}`)

    expect([...new Set(missing)].sort()).toEqual([])
  })

  it('keeps the spacing scale STEPPED, so a missing rung is a real answer and not an oversight', () => {
    /**
     * The scale is 0 · 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64, named by quarter-rem index:
     * `--w-space-1` … `--w-space-16`. It SKIPS 5, 7, 9, 10, 11, 13, 14 and 15 on purpose —
     * a stepped scale is a design decision, and the skipped numbers are the whole point of
     * having one.
     *
     * This is pinned because the obvious "fix" for the failure above is the wrong one:
     * adding `--w-space-5` would make every past mistake compile and would quietly turn a
     * chosen scale into a continuous one. The rung a reference wants is the nearest rung
     * that exists, and the test above names the sheet so the author has to pick it.
     */
    const declared = declaredTokens()
    const scale = [...declared]
      .filter((token) => /^--w-space-\d+$/.test(token))
      .map((token) => Number(token.replace('--w-space-', '')))
      .sort((a, b) => a - b)

    expect(scale).toEqual([0, 1, 2, 3, 4, 6, 8, 12, 16])
  })
})
