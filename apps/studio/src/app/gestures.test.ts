import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import ts from 'typescript'

// A guard that reads the whole source tree takes seconds when other work shares the
// machine, and the suite's 5-second limit is for tests of behaviour, not for a walk of
// every file (the inefficiency audit of 2026-09-25, findings 4 and 5). This file alone
// gets a longer limit; no other test's limit changes.
vi.setConfig({ testTimeout: 30_000 })

/**
 * ONE PRESS, ONE MEANING — a second click gesture never rides on a control that already
 * acts on the first click.
 *
 * ── WHY THIS EXISTS ────────────────────────────────────────────────────────────
 *
 * The Library card's heading button carried `onClick={onOpen}` and
 * `onDoubleClick={rename.start}` side by side from ADR 0138 until ADR 0204, with a
 * comment beside it saying "Double-click keeps the rename gesture". It never could. The
 * first click opened the project, the studio navigated, and the card was gone before a
 * second click could land — so renaming from the front door existed only in the ⋯ menu,
 * and the one comment a reader would check said otherwise. Nobody had to be careless for
 * that to ship: the two handlers read as complementary, and nothing in the build could
 * tell that one of them was dead.
 *
 * This is the shape ADR 0039, ADR 0044 and ADR 0046 all answer the same way, and the
 * reason is in ADR 0046's own words: written conventions did not hold in this repository
 * and executable ones did. So the rule is a test rather than a sentence in a comment.
 *
 * ── THE RULE ───────────────────────────────────────────────────────────────────
 *
 * A JSX element may not carry `onDoubleClick` when the same element already ACTS on a
 * single press. "Acts" is read from the source, not guessed:
 *
 *   · it carries an `onClick` handler, or
 *   · it is an `<a>` with an `href` — a link navigates on one press by definition.
 *
 * Everything else is untouched, which is deliberate: the studio's two WORKING
 * double-click renames (`ProjectBar.tsx`, `MaterialReader.tsx`) both sit on a plain
 * `<span>` that does nothing on a single click, and that is exactly the house rule this
 * guard leaves room for — a double-click renames a name that has no other job.
 *
 * The evidenced alternative for a name that DOES have another job is in
 * `docs/studio/research/rename-on-a-single-click-opens-surface.md`: a menu row plus F2,
 * transcribed from VS Code's own Explorer, whose list opens on a single click for the
 * same reason this card does.
 *
 * ── WHAT IT DELIBERATELY DOES NOT SEE ──────────────────────────────────────────
 *
 * Three honest limits, stated rather than hidden. A handler attached through a ref or
 * `addEventListener` never appears as a JSX attribute and is not seen. A `dblclick`
 * listener on an ANCESTOR of the activating control is the same defect one level up and
 * is not seen, because "is this element inside a clickable one" is not answerable from
 * one element's attributes. And a handler spread in from an object (`{...handlers}`) is
 * not seen. What it does catch is the shape this repository actually shipped, twice over
 * in one element: two click gestures written next to each other on one control.
 */

/** Where the studio's own components live. Same two roots the pattern guard walks. */
const ROOTS = ['apps/studio/src', 'packages/ui/src']

function repoRoot(): string {
  // Vitest runs with `apps/studio` as its root; the repo is two levels up.
  return resolve(process.cwd(), '../..')
}

function sourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      out.push(...sourceFiles(full))
      continue
    }
    if (!/\.tsx$/.test(entry)) continue
    out.push(full)
  }
  return out
}

/**
 * Test files are skipped. A fixture may legitimately build a control with both handlers
 * in order to assert on it — including the fixture this guard's own unit test would need
 * — and a test's markup is never a surface a writer presses.
 */
function isTestFile(relativePath: string): boolean {
  return /\.test\.tsx$/.test(relativePath)
}

interface Offence {
  relativePath: string
  line: number
  element: string
  because: string
}

/**
 * Surfaces that carry the shape WITHOUT being a defect, each with its reason.
 *
 * The rule is against a second press that never lands, because the first took the control away. A
 * control whose first press only selects it is still there for the second: a file in a folder, and a
 * post in a month. Each row names the browser check that makes the second press.
 */
const EXCEPTIONS: readonly { path: string; reason: string }[] = [
  {
    path: 'apps/studio/src/pages/editor/calendar/DeskCalendar.tsx',
    reason: "one press selects a post and shows its facts, and the card stays; a second opens it (ADR 0258). Return and the card's menu open it too. `e2e/calendar.spec.ts` makes the second press.",
  },
  {
    path: 'apps/studio/src/pages/editor/calendar/WholePost.tsx',
    reason: 'the same press on the same post, drawn whole in Feed: it selects, and the post stays (ADR 0258). `e2e/sameIdea.spec.ts` makes the second press.',
  },
  {
    path: 'apps/studio/src/pages/editor/find/PlaceRowView.tsx',
    reason: 'one press selects a place found and shows it beside the list, and the row stays; a second goes to it, as Return does (ADR 0258). `e2e/findInProject.spec.ts` makes the second press.',
  },
]

function offencesIn(file: string, relativePath: string): Offence[] {
  const text = readFileSync(file, 'utf8')
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found: Offence[] = []

  function lineOf(node: ts.Node): number {
    return source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1
  }

  function inspect(opening: ts.JsxOpeningLikeElement): void {
    const names = new Set<string>()
    for (const attribute of opening.attributes.properties) {
      if (!ts.isJsxAttribute(attribute)) continue
      names.add(attribute.name.getText(source))
    }
    if (!names.has('onDoubleClick')) return

    const tag = opening.tagName.getText(source)
    const because = names.has('onClick')
      ? 'it also carries onClick, which runs on the FIRST press'
      : tag === 'a' && names.has('href')
        ? 'it is a link with an href, which navigates on the FIRST press'
        : null
    if (because === null) return

    found.push({ relativePath, line: lineOf(opening), element: `<${tag}>`, because })
  }

  function walk(node: ts.Node): void {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) inspect(node)
    ts.forEachChild(node, walk)
  }
  walk(source)
  return found
}

function everyOffence(): Offence[] {
  const root = repoRoot()
  const found: Offence[] = []
  for (const relativeRoot of ROOTS) {
    for (const file of sourceFiles(join(root, relativeRoot))) {
      const relativePath = relative(root, file)
      if (isTestFile(relativePath)) continue
      if (EXCEPTIONS.some((exception) => exception.path === relativePath)) continue
      found.push(...offencesIn(file, relativePath))
    }
  }
  return found
}

describe('one press, one meaning (ADR 0204)', () => {
  it('no control answers a double-click when its first click already acts', () => {
    // The failure names the file, the line, the element and WHY the gesture is dead —
    // so whoever trips it reads the answer instead of re-deriving it, and knows where
    // the evidenced alternative is written down.
    expect(
      everyOffence().map(
        (offence) =>
          `${offence.relativePath}:${offence.line} — ${offence.element} answers onDoubleClick, but ${offence.because}, so the second click never lands. ` +
          'A deliberate act on such a control belongs on its menu and on a key: see docs/studio/research/rename-on-a-single-click-opens-surface.md.',
      ),
    ).toEqual([])
  })

  it('every exception still carries the shape it was written for', () => {
    // An excuse cannot outlive the code it excuses (ADR 0046's own mechanic). A row
    // whose file no longer pairs the two gestures is stale and must go.
    const root = repoRoot()
    const stale = EXCEPTIONS.filter(
      (exception) => offencesIn(join(root, exception.path), exception.path).length === 0,
    )
    expect(stale.map((exception) => `${exception.path} — ${exception.reason}`)).toEqual([])
  })
})
