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
 * THE `title=` CENSUS — the other half of the tooltip guard (ADR 0142).
 *
 * ── WHY THIS EXISTS ────────────────────────────────────────────────────────────
 *
 * The 2026-08-27 craft audit's largest single finding (G23, owner register row 44) was
 * a COUNT: 52 native `title=` attributes on real DOM elements across the studio, and
 * no tooltip component anywhere. `patterns.test.ts` now guards the positive half — a
 * tooltip comes from `shared/Tooltip.tsx` and nowhere else. This file guards the
 * negative half, which is the one that actually decays: the native attribute is one
 * word long, it is what every developer's fingers already know, and it fails silently
 * in exactly the way that is hardest to notice — it simply never appears for a keyboard
 * user, and never appears on touch at all.
 *
 * So the remaining `title=` sites are DATA, the same shape as the vocabulary, pattern
 * and precedent tables beside this one. Each row names the file and says why the plain
 * attribute is still the right answer there. A file that is not in the table and grows
 * one fails the build; a row whose file no longer carries one is stale and fails too,
 * so an excuse cannot outlive the code it excuses.
 *
 * ── WHERE THE LINE IS DRAWN, AND WHY THERE ─────────────────────────────────────
 *
 * Everything migrated to `Tooltip` is a CONTROL: something you press, whose name or
 * whose greyed reason was living in the tooltip. Everything kept is INERT FURNITURE —
 * a glyph, a stamp, a bar in a graphic, a clipped label — where the `title` adds a
 * detail beside content that is already on screen and reachable another way.
 *
 * Two of the kept rows are honest deferrals rather than settled answers, and say so:
 * the derived-value stamps (`ReelsLens`, `InspectorTab`, `EditorPage`'s clocks,
 * `MaterialReader`'s stamps) are `BasisCard`'s business, not a tooltip's — ADR 0079
 * exists precisely because a basis hidden behind hover is the wrong shape, and moving
 * them to a nicer hover would re-bless the shape that ADR rejected. Promoting them is
 * that line of work's job, not this one's.
 *
 * ── WHAT THIS GUARD CANNOT SEE (stated, not discovered later) ──────────────────
 *
 * It sees a literal `title=` attribute on a lowercase JSX tag. It does not see a title
 * set through `setAttribute`, spread in from an object, or passed down as a prop that
 * some other component eventually lands on an element — and one real, shipped site is
 * outside its reach by NATURE rather than by oversight: the comment mark's own
 * `⌘-click to open` hint is written by ProseMirror's `toDOM`, inside the document, where
 * there is no React element to wrap and no component to reach it with (`e2e/marks.spec.ts`
 * asserts it directly). It is named here so the next reader does not mistake its absence
 * from the table for a miss.
 *
 * It also, deliberately, does not count `title` on a CAPITALISED tag: that is a
 * component's own prop, and in this codebase it almost always means a heading
 * (`<Head title=…>`, `<StudioWindow title=…>`, `<SectionCard title=…>`). That one
 * exclusion is why the audit's raw grep said 76 and the real number was 52 — two thirds
 * of a grep for `title=` in a React codebase is not the HTML attribute at all.
 */

interface KeptTitle {
  /** The file, relative to the repository root. */
  path: RegExp
  /** Why the plain attribute is still right here. */
  why: string
}

const KEPT: readonly KeptTitle[] = [
  {
    path: /^apps\/studio\/src\/pages\/editor\/TeleprompterLens\.tsx$/,
    why: 'Two inert glyphs INSIDE the script the prompter is reading: the breath mark and a pronunciation guide chip. Neither is a control, both already carry their own visible mark and accessible name, and the extra word is a detail for a pointer that happens to rest there — not a name that would otherwise be missing.',
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/CraftTab\.tsx$/,
    why: 'The section ruler\'s spans — segments of a graphic whose whole shape already carries one `role="img"` accessible name saying how many sections and acts it holds. The per-span title is a pointer-only extra over a bar that is not a control.',
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/RhythmTab\.tsx$/,
    why: 'The sentence-rhythm bars, the same shape as the ruler above: one bar per sentence inside a named graphic, with the word count as a pointer-only detail.',
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/ProjectBar\.tsx$/,
    why: "The project's own name where it is clipped. This is the browser's overflow idiom — the full text of text that did not fit — and not a hint about a control; the name is already visible, already the page's subject, and already editable in place.",
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/EditorPage\.tsx$/,
    why: "The status bar's two clock readouts, whose title is the METHOD sentence behind a derived number. A derived value's basis belongs in a BasisCard disclosure (ADR 0079), not in any hover — moving these to a nicer hover would re-bless the shape that ADR rejected. Promoting them is that line of work, not this one.",
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/InspectorTab\.tsx$/,
    why: 'The estimated-position stamp — a derived value whose title is its method sentence. Same deferral as the status-bar clocks above (ADR 0079).',
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/ReelsLens\.tsx$/,
    why: 'The same estimated-position stamp on the Shorts lens, with the same sentence and the same deferral (ADR 0079).',
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/materials\/MaterialReader\.tsx$/,
    why: 'The used/unused and expiry stamps beside a source — derived stamps carrying their own method sentence, the same family as the two rows above (ADR 0079).',
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/deliverables\/DeliverablesView\.tsx$/,
    why: "One Shorts field's help text on a text `<input>`. A field's help is not tooltip work: the conventions this studio follows put it in visible prose the field points at with `aria-describedby`, and a hover bubble over a field the writer is typing into would sit on top of what they are typing. Named here as the follow-up it is, rather than converted into a nicer version of the wrong pattern.",
  },
]

/** The trees this guard covers — every tree that can put markup on a writer's screen. */
const ROOTS = ['apps/studio/src', 'packages/ui/src']

function repoRoot(): string {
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
    if (/\.(test|spec)\.tsx$/.test(entry)) continue
    out.push(full)
  }
  return out
}

interface Site {
  relativePath: string
  line: number
  tag: string
}

/** Every literal `title=` on a lowercase (real DOM element) JSX tag in this file. */
function titleSites(file: string, relativePath: string): Site[] {
  const text = readFileSync(file, 'utf8')
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found: Site[] = []
  const walk = (node: ts.Node): void => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      ts.isIdentifier(node.tagName) &&
      /^[a-z]/.test(node.tagName.text)
    ) {
      for (const attribute of node.attributes.properties) {
        if (!ts.isJsxAttribute(attribute)) continue
        if (!ts.isIdentifier(attribute.name)) continue
        if (attribute.name.text !== 'title') continue
        found.push({
          relativePath,
          line: source.getLineAndCharacterOfPosition(attribute.getStart(source)).line + 1,
          tag: node.tagName.text,
        })
      }
    }
    ts.forEachChild(node, walk)
  }
  walk(source)
  return found
}

function everySite(): Site[] {
  const root = repoRoot()
  const sites: Site[] = []
  for (const relativeRoot of ROOTS) {
    for (const file of sourceFiles(join(root, relativeRoot))) {
      sites.push(...titleSites(file, relative(root, file).split('\\').join('/')))
    }
  }
  return sites
}

const isKept = (relativePath: string): boolean => KEPT.some((row) => row.path.test(relativePath))

describe('the native title= census (ADR 0142)', () => {
  it('no control hides its name or its reason in a native title', () => {
    const undeclared = everySite()
      .filter((site) => !isKept(site.relativePath))
      .map(
        (site) =>
          `${site.relativePath}:${site.line} — <${site.tag} title=…>. A control's name, hint or greyed reason belongs in <Tooltip label="…"> (shared/Tooltip.tsx): a native title never appears on keyboard focus and never appears on touch. If this really is inert furniture rather than a control, add a row to KEPT saying why.`,
      )
    expect([...new Set(undeclared)]).toEqual([])
  })

  it('every kept row still has a title to excuse', () => {
    const carrying = new Set(everySite().map((site) => site.relativePath))
    const stale = KEPT.filter((row) => ![...carrying].some((path) => row.path.test(path))).map(
      (row) => `${row.path.source} — kept because: ${row.why}`,
    )
    expect(stale).toEqual([])
  })

  it('every kept row says why, in a real sentence', () => {
    for (const row of KEPT) {
      expect(row.why.length, `${row.path.source} needs a real reason, not a shrug`).toBeGreaterThan(40)
    }
  })
})
