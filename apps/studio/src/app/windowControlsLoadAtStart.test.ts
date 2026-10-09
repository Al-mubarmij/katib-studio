/**
 * THE WINDOWS' CONTROLS LOAD WITH THE STUDIO (ADR 0236, row T1).
 *
 * What it stops, found by the owner on the live sign-in window (2026-09-24): "there's no
 * button after writing the code, things look highly invented." The studio's button and
 * field (`.ed-control`, `.ed-input`) were styled only in `pages/editor/editor.css`, which
 * loads with the editor's lazy chunk (ADR 0130). Every window the library can open wore
 * them, so until the editor had loaded once, the code field had no fill and "Sign in",
 * "Send it again" and "Continue" read as plain words. The builder of S-4 named the risk and
 * nothing checked it. Now something does.
 *
 * THE RULE. Every class a window uses, and every class the library's own chrome uses (the
 * files in `CHECKED` below), that some stylesheet styles on its own must be styled so in a
 * sheet that is already loaded when that file renders: a sheet the studio loads at start
 * (`main.tsx`'s own stylesheets, everything they `@import`, and every sheet imported by a
 * module the entry reaches by plain static imports), or one the file's own static imports
 * bring with it. "On its own" means the class alone or with a state: `.ed-control`,
 * `.ed-control:hover:not(:disabled)`, `.ed-menuitem[aria-disabled='true']`. A class styled
 * only in a sheet of the editor's chunk, or of any other chunk fetched later, fails, naming
 * the file, the class and the sheet.
 *
 * It reads the SOURCE, the way `startupChunks.test.ts` walks the startup graph (its regexes
 * and its type-only rule, copied), and parses each checked file with the TypeScript compiler
 * API the way `standingProse.test.ts` does, because vitest runs with no `dist/` (ADR 0129)
 * and jsdom applies no stylesheet: a rendered test would pass whatever the CSS says.
 *
 * STATED LIMIT. It sees `className` strings the source spells out (literals, template
 * text, the arms of a `cn(...)` or a `? :`); a class computed at run time is not seen. A
 * class styled only inside a context (a rule such as `.a-row > .ed-control`) is not a
 * definition of that class, so it is neither required nor counted. It checks that the rule
 * is LOADED, not that it draws well: that is the look pass.
 *
 * PROVING IT. Put `.ed-control`'s base rule back in `pages/editor/editor.css` alone (or
 * add `className="ed-chip"` to a window), run this file, watch it fail naming the class,
 * then undo it.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'
import { describe, expect, it } from 'vitest'

const STUDIO_SRC = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const STUDIO_ROOT = resolve(STUDIO_SRC, '..')
const REPO_ROOT = resolve(STUDIO_ROOT, '../..')
const ENTRY = join(STUDIO_SRC, 'main.tsx')

/**
 * The files checked. The windows first — every one the library can open, and the shell
 * they share (the brief's own list, with About, which opens from Help ▸ About on either
 * screen). Then the chrome the library shows around them, which wears the same controls:
 * the library itself, the account corner and the Share button, the right-click menu, and
 * the two menu bars (the desktop one draws while the editor's chunk is still arriving).
 */
const CHECKED: readonly string[] = [
  'pages/account',
  'pages/share',
  'pages/preferences',
  'pages/help',
  'pages/about',
  'shared/StudioWindow.tsx',
  'pages/library',
  'features/account/react',
  'features/sharing/react',
  'pages/editor/ContextMenu.tsx',
  'pages/editor/MenuBar.tsx',
]

const stripCssComments = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '')

/** Comments can hold example imports; the bundler does not read them and neither do we. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
}

/** `@katib/ui/base.css` and its siblings, through the package's own `exports` map. */
const UI_PACKAGE = join(REPO_ROOT, 'packages/ui')
const UI_EXPORTS = (JSON.parse(readFileSync(join(UI_PACKAGE, 'package.json'), 'utf8')) as {
  exports: Record<string, string>
}).exports

function resolveSpecifier(specifier: string, fromFile: string): string | null {
  if (specifier.endsWith('.css')) {
    if (specifier.startsWith('@katib/ui/')) {
      const mapped = UI_EXPORTS[`./${specifier.slice('@katib/ui/'.length)}`]
      return mapped ? join(UI_PACKAGE, mapped) : null
    }
    if (specifier.startsWith('@/')) return join(STUDIO_SRC, specifier.slice(2))
    if (specifier.startsWith('.')) return resolve(dirname(fromFile), specifier)
    return null
  }
  let base: string
  if (specifier.startsWith('@katib/')) {
    base = join(REPO_ROOT, 'packages', specifier.slice('@katib/'.length), 'src/index')
  } else if (specifier.startsWith('@/')) {
    base = join(STUDIO_SRC, specifier.slice(2))
  } else if (specifier.startsWith('.')) {
    base = resolve(dirname(fromFile), specifier)
  } else {
    return null // a package from node_modules
  }
  for (const candidate of [`${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx'), base]) {
    if (existsSync(candidate) && statSync(candidate).isFile() && /\.(ts|tsx)$/.test(candidate)) return candidate
  }
  return null
}

const STATIC_FROM = /(?:^|[\s;}])(?:import|export)\s+([\s\S]*?)\s*from\s*['"]([^'"]+)['"]/g
const SIDE_EFFECT = /(?:^|[\s;}])import\s*['"]([^'"]+)['"]/g

/** A clause that binds only types is erased by TypeScript, so the bundler never sees it. */
function clauseHasValueBinding(clause: string): boolean {
  const trimmed = clause.trim()
  if (trimmed.startsWith('type ') || trimmed === 'type') return false
  const braced = trimmed.match(/^\{([\s\S]*)\}$/)
  if (!braced) return true
  return braced[1]!
    .split(',')
    .map((specifier) => specifier.trim())
    .filter((specifier) => specifier.length > 0)
    .some((specifier) => !specifier.startsWith('type '))
}

/** Every stylesheet an `@import` chain brings in, the start file included. */
function withImports(sheet: string, into: Set<string>): void {
  if (into.has(sheet) || !existsSync(sheet)) return
  into.add(sheet)
  for (const match of stripCssComments(readFileSync(sheet, 'utf8')).matchAll(/@import\s+['"]([^'"]+)['"]/g)) {
    if (match[1]!.startsWith('.')) withImports(resolve(dirname(sheet), match[1]!), into)
  }
}

/** What one module statically pulls in, read once. `sheetsReachedFrom` is asked about
 *  every checked file and each ask walks the whole import graph from it, so without this
 *  every file in the graph was read, stripped and scanned once per ask: about 60 times
 *  over, which is what took the walk past 30 seconds on a busy machine. */
const linksOf = new Map<string, { modules: string[]; sheets: string[] }>()

function staticLinks(file: string): { modules: string[]; sheets: string[] } {
  const known = linksOf.get(file)
  if (known) return known
  const links = { modules: [] as string[], sheets: [] as string[] }
  const source = stripComments(readFileSync(file, 'utf8'))
  const follow = (specifier: string) => {
    const target = resolveSpecifier(specifier, file)
    if (!target) return
    if (target.endsWith('.css')) links.sheets.push(target)
    else links.modules.push(target)
  }
  for (const match of source.matchAll(STATIC_FROM)) if (clauseHasValueBinding(match[1]!)) follow(match[2]!)
  for (const match of source.matchAll(SIDE_EFFECT)) follow(match[1]!)
  linksOf.set(file, links)
  return links
}

/** The stylesheets these modules pull in by plain static imports, stopping at every
 *  `import()`, as the bundler does. */
function sheetsReachedFrom(roots: readonly string[]): Set<string> {
  const seen = new Set<string>()
  const sheets = new Set<string>()
  const queue = [...roots]
  while (queue.length > 0) {
    const file = queue.pop()
    if (!file || seen.has(file)) continue
    seen.add(file)
    const links = staticLinks(file)
    for (const sheet of links.sheets) withImports(sheet, sheets)
    queue.push(...links.modules)
  }
  return sheets
}

function cssFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...cssFiles(path))
    else if (entry.name.endsWith('.css')) out.push(path)
  }
  return out
}

/** A selector that styles ONE class on its own: the class, then only states. */
const OWN_RULE = /^\.([\w-]+)(?:::?[\w-]+(?:\([^)]*\))?|\[[^\]]*\])*$/

/** Which sheets give each class a rule of its own. */
function ownRules(sheets: readonly string[]): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>()
  for (const sheet of sheets) {
    for (const [, selectorList = ''] of stripCssComments(readFileSync(sheet, 'utf8')).matchAll(/([^{}]+)\{[^{}]*\}/g)) {
      for (const selector of selectorList.split(',')) {
        const own = OWN_RULE.exec(selector.trim())
        if (!own) continue
        const where = out.get(own[1]!) ?? new Set<string>()
        where.add(sheet)
        out.set(own[1]!, where)
      }
    }
  }
  return out
}

function sourceFiles(path: string): string[] {
  const full = join(STUDIO_SRC, path)
  if (statSync(full).isFile()) return [full]
  return readdirSync(full)
    .filter((name) => /\.tsx$/.test(name) && !/\.test\.tsx$/.test(name))
    .map((name) => join(full, name))
}

/** Every string the source spells out inside a `className={…}` or `className="…"`. */
function classNamesIn(file: string): Set<string> {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const names = new Set<string>()
  const addText = (text: string) => {
    for (const token of text.split(/\s+/)) if (/^[a-z][\w-]*$/i.test(token)) names.add(token)
  }
  const strings = (node: ts.Node): void => {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) addText(node.text)
    else if (ts.isTemplateExpression(node)) {
      addText(node.head.text)
      for (const span of node.templateSpans) {
        strings(span.expression)
        addText(span.literal.text)
      }
    } else ts.forEachChild(node, strings)
  }
  const visit = (node: ts.Node): void => {
    if (ts.isJsxAttribute(node) && node.name.getText(source) === 'className' && node.initializer) strings(node.initializer)
    ts.forEachChild(node, visit)
  }
  visit(source)
  return names
}

const rel = (path: string): string => relative(STUDIO_ROOT, path)

describe("the windows' controls load with the studio, not with the editor (ADR 0236, row T1)", () => {
  const startSheets = sheetsReachedFrom([ENTRY])
  const allSheets = [...cssFiles(STUDIO_SRC), ...cssFiles(join(UI_PACKAGE, 'src'))]
  const definitions = ownRules(allSheets)
  const checked = CHECKED.flatMap(sourceFiles)

  it('found the sheets and the files it is meant to be reading', () => {
    // A walk that resolved nothing would pass every check below.
    expect(startSheets.has(join(STUDIO_SRC, 'app/styles.css'))).toBe(true)
    expect(startSheets.has(join(STUDIO_SRC, 'app/controls.css'))).toBe(true)
    expect(startSheets.has(join(UI_PACKAGE, 'src/type.css'))).toBe(true)
    expect(startSheets.has(join(STUDIO_SRC, 'pages/library/library.css'))).toBe(true)
    // …and the editor's own sheet really is outside it, so the rule has teeth.
    expect(startSheets.has(join(STUDIO_SRC, 'pages/editor/editor.css'))).toBe(false)
    expect(checked.map(rel)).toContain('src/pages/account/SignInWindow.tsx')
    expect(checked.length).toBeGreaterThan(15)
    expect(definitions.get('ed-control')?.size).toBeGreaterThan(0)
    expect(definitions.get('ed-input')?.size).toBeGreaterThan(0)
  })

  it('every class a window or the library wears is styled by a sheet already loaded when it renders', () => {
    const offenders: string[] = []
    for (const file of checked) {
      const loaded = new Set([...startSheets, ...sheetsReachedFrom([file])])
      for (const name of classNamesIn(file)) {
        const where = definitions.get(name)
        if (!where) continue
        if ([...where].some((sheet) => loaded.has(sheet))) continue
        offenders.push(`${rel(file)}: .${name} is styled only in ${[...where].map(rel).join(', ')}`)
      }
    }
    expect(
      offenders,
      'These classes are styled only in a sheet that loads later (the editor\'s chunk, or another on-demand one), so the surface draws them bare until it arrives. Move the rule to a sheet the studio loads at start: app/controls.css for a shared control.',
    ).toEqual([])
  })
})
