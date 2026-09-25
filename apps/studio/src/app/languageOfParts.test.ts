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
 * THE `dir="auto"` CENSUS — every passage says which language it is in (ADR 0240 §5).
 *
 * ── WHY THIS EXISTS ────────────────────────────────────────────────────────────
 *
 * `dir="auto"` is how this studio has always written "the writer's words go here": it
 * lets an Arabic line run right to left inside English chrome. That is direction, what a
 * reader SEES. A screen reader picks its pronunciation from `lang` (WCAG 2.2 SC 3.1.2,
 * Language of Parts, level A), and 146 of those elements said nothing about it, so an
 * Arabic title in the Inspector was read out with English phonetics. ADR 0164 fixed the
 * hand-off page; ADR 0240 §5 fixed the rest by giving every such element the pair at
 * once: `{...autoDir(text)}` from `@katib/ui`, or `<Bidi>`, or `translationDir` for a
 * translation's cells.
 *
 * A bare `dir="auto"` is one word shorter than the fix and is what every developer's
 * fingers already know, so it is the shape that comes back. This guard fails on it: a
 * `.tsx` file under the studio's source that writes `dir="auto"` (or `dir={'auto'}`) as a
 * literal attribute, outside `packages/ui/src/bidi.tsx`, which is the one place the pair
 * is made. The same shape as `titleAttribute.test.ts` and `patterns.test.ts` beside it
 * (ADR 0046): the remaining sites are DATA, each with its reason, and a row whose element
 * is gone is stale and fails too.
 *
 * ── WHAT THIS GUARD CANNOT SEE (stated, not discovered later) ──────────────────
 *
 * A computed `dir` (`dir={line.dir ?? 'auto'}`, the prompter's and the preview's own
 * paragraph direction) cannot be read from the source; those two sites carry
 * `lang={passageLang(line.text)}` beside it, by hand. An element that holds the writer's
 * words with no `dir` at all is not seen either. And a `dir` set from plain DOM code (the
 * canvas's markers in `sectionTools.ts`) is not JSX; those markers are interface words
 * and say the page's language outright (`speaksTheInterface`).
 */

interface Kept {
  /** The file, relative to the repository root. */
  path: RegExp
  /** The element, as `tag.class` — its tag and one of its literal class names. */
  element: string
  /** Why it still carries a bare `dir="auto"`. */
  why: string
}

const KEPT: readonly Kept[] = [
  // ── Lines whose writer text is all in marked runs ──────────────────────────────
  // A `lang` on the line would be WRONG here, not just redundant: each run inside says
  // its language against the page, so a run in the page's own language says nothing and
  // would inherit the line's. The line keeps `dir="auto"` for its direction only.
  {
    path: /^apps\/studio\/src\/pages\/editor\/AdCardLens\.tsx$/,
    element: 'p.ad-card__url',
    why: 'The search card’s path line: a grey domain bar and up to two display paths, each the writer’s words in its own slot `<Bidi>`, which carries that path’s `lang`. The line itself holds no words, only the slash between them.',
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/AdCardLens\.tsx$/,
    element: 'p.ad-card__headline',
    why: 'The search card’s headline line: several headlines, each a slot `<Bidi>` with its own `lang`, joined by the frame’s separator. Two headlines can be in two languages, so the line must not claim one.',
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/AdCardLens\.tsx$/,
    element: 'p.ad-card__description',
    why: 'The search card’s description line, the headline line’s shape: each description a slot `<Bidi>` with its own `lang`, joined by a space.',
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/deliverables\/HandoffView\.tsx$/,
    element: 'dd',
    why: 'The shot list’s passage cell: the writer’s passage is a `<Bidi>` with its own `lang`, and the “(detached; check the line)” after it is the page’s own words, which a `lang` on the cell would mark as the passage’s language.',
  },
  // ── Not yet converted: files another builder held while G-5 ran ────────────────
  {
    path: /^apps\/studio\/src\/pages\/share\/ShareWindow\.tsx$/,
    element: 'textarea.share-note',
    why: 'NOT YET CONVERTED, not exempt: the note sent with an invitation is the writer’s own words. `pages/share/` belonged to another builder while G-5 ran (ADR 0240 §5), so the file was left alone; the conversion is `{...autoDir(note)}`, and this row goes with it.',
  },
  {
    path: /^apps\/studio\/src\/pages\/share\/ShareWindow\.tsx$/,
    element: 'span.w-value',
    why: 'NOT YET CONVERTED, not exempt: a person’s name in the access requests and the people list. Left alone for the same reason as the note above; the conversion is `{...autoDir(request.name)}` and `{...autoDir(row.name)}`.',
  },
  {
    path: /^apps\/studio\/src\/pages\/share\/NoAccessWindow\.tsx$/,
    element: 'textarea.acct-field',
    why: 'NOT YET CONVERTED, not exempt: the note sent with a request for access is the writer’s own words. Left alone for the same reason as ShareWindow above; the conversion is `{...autoDir(note)}`.',
  },
]

/** The trees this guard covers — every tree that can put markup on a writer's screen. */
const ROOTS = ['apps/studio/src', 'packages/ui/src']

/** The one place `dir` and `lang` are made together. */
const HOME = /^packages\/ui\/src\/bidi\.tsx$/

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
    if (/\.(test|spec)\.tsx$/.test(entry)) continue
    out.push(full)
  }
  return out
}

interface Site {
  relativePath: string
  line: number
  tag: string
  classes: string[]
}

/** The literal text of a JSX attribute value, or null when it is computed. */
function literalValue(attribute: ts.JsxAttribute): string | null {
  const init = attribute.initializer
  if (!init) return null
  if (ts.isStringLiteral(init)) return init.text
  if (ts.isJsxExpression(init) && init.expression) {
    const inner = init.expression
    if (ts.isStringLiteral(inner) || ts.isNoSubstitutionTemplateLiteral(inner)) return inner.text
  }
  return null
}

/** Every element in this file that writes `dir="auto"` as a literal attribute. */
function bareAutoSites(file: string, relativePath: string): Site[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found: Site[] = []
  const walk = (node: ts.Node): void => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const attributes = node.attributes.properties.filter(ts.isJsxAttribute)
      const dir = attributes.find((a) => ts.isIdentifier(a.name) && a.name.text === 'dir')
      if (dir && literalValue(dir) === 'auto') {
        const className = attributes.find((a) => ts.isIdentifier(a.name) && a.name.text === 'className')
        found.push({
          relativePath,
          line: source.getLineAndCharacterOfPosition(dir.getStart(source)).line + 1,
          tag: node.tagName.getText(source),
          classes: (className ? literalValue(className) ?? '' : '').split(/\s+/).filter(Boolean),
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
      const relativePath = relative(root, file).split('\\').join('/')
      if (HOME.test(relativePath)) continue
      sites.push(...bareAutoSites(file, relativePath))
    }
  }
  return sites
}

function keptBy(row: Kept, site: Site): boolean {
  const [tag, className] = row.element.split('.')
  return row.path.test(site.relativePath) && site.tag === tag && (!className || site.classes.includes(className))
}

describe('every passage says which language it is in (ADR 0240 §5)', () => {
  it('no element holds the writer’s words with a bare dir="auto"', () => {
    const undeclared = everySite()
      .filter((site) => !KEPT.some((row) => keptBy(row, site)))
      .map(
        (site) =>
          `${site.relativePath}:${site.line} — <${site.tag} dir="auto">. Direction without language: a screen reader reads the writer's Arabic with English rules. Write {...autoDir(text)} from @katib/ui (or <Bidi>, or translationDir for a translation's text), which gives dir="auto" and the lang the text needs. If this element truly holds no writer text, add a row to KEPT saying why.`,
      )
    expect([...new Set(undeclared)]).toEqual([])
  })

  it('every kept row still has an element to excuse', () => {
    const sites = everySite()
    const stale = KEPT.filter((row) => !sites.some((site) => keptBy(row, site))).map(
      (row) => `${row.path.source} ${row.element} — kept because: ${row.why}`,
    )
    expect(stale).toEqual([])
  })

  it('every kept row says why, in a real sentence', () => {
    for (const row of KEPT) {
      expect(row.why.length, `${row.path.source} ${row.element} needs a real reason, not a shrug`).toBeGreaterThan(40)
    }
  })

  it('sees what it guards: the census is not empty because it read nothing', () => {
    // The positive control. `bidi.tsx` is excused as the home, and the kept rows are
    // real sites, so the walk must find at least those.
    expect(everySite().length).toBeGreaterThanOrEqual(KEPT.length)
  })
})
