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
 * is made. It fails on a bare `<bdi>` for the same reason: `<Bidi>` says the language, and the
 * direction of words in both scripts. The same shape as `titleAttribute.test.ts` and `patterns.test.ts` beside it
 * (ADR 0046): the remaining sites are DATA, each with its reason, and a row whose element
 * is gone is stale and fails too.
 *
 * ── WHAT THIS GUARD CANNOT SEE (stated, not discovered later) ──────────────────
 *
 * A computed `dir` (`dir={line.dir ?? …}`, the prompter's own paragraph direction) cannot be
 * read from the source; such a site carries `lang={passageLang(line.text)}` beside it, by hand. An element that holds the writer's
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
  {
    path: /^apps\/studio\/src\/pages\/editor\/calendar\/DayField\.tsx$/,
    element: 'bdi',
    why: 'A day in the interface’s own words, set apart so its figures keep their order in an Arabic row.',
  },
  {
    path: /^apps\/studio\/src\/pages\/share\/limits\.tsx$/,
    element: 'bdi',
    why: 'The last day a person has the project, in the interface’s own words.',
  },
  {
    path: /^apps\/studio\/src\/pages\/editor\/brief\/PrepSheetView\.tsx$/,
    element: 'bdi',
    why: 'A sentence of the interface about how many places were found; the word in it is isolated by `namesIsolated`.',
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

/** Every element in this file that writes `dir="auto"` as a literal attribute, and every bare `<bdi>`. */
function bareAutoSites(file: string, relativePath: string): Site[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found: Site[] = []
  const walk = (node: ts.Node): void => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const attributes = node.attributes.properties.filter(ts.isJsxAttribute)
      const dir = attributes.find((a) => ts.isIdentifier(a.name) && a.name.text === 'dir')
      const bare = node.tagName.getText(source) === 'bdi' && !dir && !node.attributes.properties.some(ts.isJsxSpreadAttribute)
      if (bare || (dir && literalValue(dir) === 'auto')) {
        const className = attributes.find((a) => ts.isIdentifier(a.name) && a.name.text === 'className')
        found.push({
          relativePath,
          line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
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

/**
 * THE WORDS OF AN ELEMENT THAT READS ITS OWN DIRECTION STAND IN IT, NOT IN AN ISOLATE.
 *
 * `dir="auto"` looks for the first strong letter of the element's own text, and by the HTML
 * standard it skips what is inside a `<bdi>` or an element with a `dir`. So
 * `<p {...autoDir(text)}><Bidi>{text}</Bidi></p>` finds no letter, is left to right, and sets
 * an Arabic paragraph from the left. The element is the isolate already; the `<Bidi>` in it
 * only hides the words. A phone row's line reads its direction the same way, so a line handed
 * in as a bare `<Bidi>` has the same fault: pass the string, or `titleText`/`detailText`.
 *
 * What this cannot see: an isolate drawn by a component inside the element (the search ad's
 * slots), and an element whose direction comes from `unicode-bidi: plaintext` in a stylesheet.
 */
function hiddenWords(file: string, relativePath: string): string[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found: string[] = []
  const isolates = (node: ts.Node): boolean => {
    if (ts.isJsxElement(node)) return /^(Bidi|bdi)$/.test(node.openingElement.tagName.getText(source))
    if (ts.isJsxFragment(node)) return node.children.some(isolates)
    if (ts.isJsxExpression(node)) return node.expression !== undefined && isolates(node.expression)
    if (ts.isParenthesizedExpression(node)) return isolates(node.expression)
    if (ts.isConditionalExpression(node)) return isolates(node.whenTrue) || isolates(node.whenFalse)
    if (ts.isBinaryExpression(node)) return isolates(node.right)
    return false
  }
  const add = (node: ts.Node, what: string) => found.push(`${relativePath}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1} — ${what}`)
  const walk = (node: ts.Node): void => {
    if (ts.isJsxElement(node)) {
      const own = node.openingElement.attributes.properties.some((a) =>
        ts.isJsxSpreadAttribute(a)
          ? /^(autoDir|fieldDir|translationDir|ownDirection)\(/.test(a.expression.getText(source))
          : a.name.getText(source) === 'dir' && literalValue(a) === 'auto',
      )
      if (own && node.children.some(isolates)) add(node, `<${node.openingElement.tagName.getText(source)}> reads its own direction, and a <Bidi> hides its words from it`)
    }
    if (ts.isJsxAttribute(node) && /^(title|detail|extra)$/.test(node.name.getText(source)) && node.initializer && ts.isJsxExpression(node.initializer)) {
      const line = node.initializer.expression
      if (line && ts.isJsxElement(line) && isolates(line)) add(node, `the row’s ${node.name.getText(source)} is a <Bidi>, which hides its words from the line’s own direction`)
    }
    ts.forEachChild(node, walk)
  }
  walk(source)
  return found
}

/**
 * A FIELD KEEPS ITS FIRST LETTER'S DIRECTION; WORDS THAT ARE SHOWN TAKE THE ONE THEY ARE MOSTLY IN
 * (ADR 0243 point 6).
 *
 * Shown words are read whole, so `autoDir`, `<Bidi>` and `<Lines>` count them. In a field that count
 * changes with every word typed, and the line would turn over under the hand: a field spreads
 * `fieldDir`. Neither may be used for the other.
 *
 * What this cannot see: attributes made beside the element and spread from a name
 * (`PhoneField`'s `common`, `AdFacts`' `field`).
 */
const FIELD = /^(input|textarea|MentionField)$/
function fieldsAndWords(file: string, relativePath: string): { fields: number; wrong: string[] } {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const seen = { fields: 0, wrong: [] as string[] }
  const walk = (node: ts.Node): void => {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const names = node.attributes.properties.filter(ts.isJsxAttribute).map((a) => a.name.getText(source))
      const field = FIELD.test(node.tagName.getText(source)) || (names.includes('contentEditable') && !names.includes('aria-readonly'))
      for (const spread of node.attributes.properties.filter(ts.isJsxSpreadAttribute)) {
        const helper = /^(autoDir|fieldDir|translationDir|ownDirection)\(/.exec(spread.expression.getText(source))?.[1]
        if (!helper) continue
        if (field) seen.fields += 1
        if (field === (helper === 'fieldDir')) continue
        const at = `${relativePath}:${source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1}`
        seen.wrong.push(field ? `${at} — a field with ${helper}: its line would turn over while it is typed. Write {...fieldDir(value)}.` : `${at} — fieldDir on words that are shown. Write {...autoDir(text)}, or <Lines> for lines that each run their own way.`)
      }
    }
    ts.forEachChild(node, walk)
  }
  walk(source)
  return seen
}

describe('a field is not turned over while it is typed in (ADR 0243 point 6)', () => {
  it('fields spread fieldDir, and shown words do not', () => {
    const root = repoRoot()
    const seen = ROOTS.flatMap((tree) => sourceFiles(join(root, tree)))
      .filter((file) => !HOME.test(relative(root, file)))
      .map((file) => fieldsAndWords(file, relative(root, file)))
    expect(seen.flatMap(({ wrong }) => wrong)).toEqual([])
    // The positive control: it read the fields there are.
    expect(seen.reduce((sum, { fields }) => sum + fields, 0)).toBeGreaterThan(100)
  })
})

describe('an element that reads its own direction holds its words itself', () => {
  it('no <Bidi> stands between such an element and its words', () => {
    const root = repoRoot()
    expect(ROOTS.flatMap((tree) => sourceFiles(join(root, tree)).flatMap((file) => hiddenWords(file, relative(root, file))))).toEqual([])
  })
})

describe('every passage says which language it is in (ADR 0240 §5)', () => {
  it('no element holds the writer’s words with a bare dir="auto"', () => {
    const undeclared = everySite()
      .filter((site) => !KEPT.some((row) => keptBy(row, site)))
      .map(
        (site) =>
          `${site.relativePath}:${site.line} — <${site.tag}>. Direction without language: a screen reader reads the writer's Arabic with English rules. Write {...autoDir(text)} from @katib/ui (or <Bidi>, or translationDir for a translation's text), which gives the direction and the lang the text needs. If this element truly holds no writer text, add a row to KEPT saying why.`,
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
