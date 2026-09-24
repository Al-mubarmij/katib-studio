/**
 * ADR 0146 — pressed/down is its own named state, distinct from hover (Adobe
 * Spectrum's states registry; the audit in `research/interaction-craft-and-polish.md`
 * found the app's three pre-existing `:active` rules disagreeing with each other, one
 * of them identical to hover). The fix is a token family in warraq.css — the shape
 * `--w-motion-*` already uses — consumed by every `:active` rule in the app:
 *   `--w-press-shift`    the 1px down-stroke (library.css's own shipped press, promoted)
 *   `--w-press-surface`  the pressed ground for rows (the accent tint the app's
 *                        `aria-pressed` idiom already wears — NOT the hover sunken)
 *   `--w-press-line`     the pressed strength of an accent-lit seam (the splitter)
 *
 * This file is the census, in `teleprompterReducedMotion.test.ts`'s shape (read the
 * stylesheets as TEXT — jsdom has no layout, but a convention this easy to silently
 * lose needs a guard that reads the real CSS): it walks EVERY stylesheet in
 * apps/studio/src and packages/ui/src, so a future hand-rolled press recipe fails in
 * any file, including one that does not exist yet. It also pins the drag-cursor facts
 * a real browser cannot honestly prove mid-drag: browsers largely ignore a CSS cursor
 * override during an active native HTML5 drag (Firefox/Safari/Edge reliably, Chrome
 * inconsistently), so the `grabbing` rules are asserted HERE at the stylesheet level,
 * and only the rest-state `grab` is asserted in a real browser
 * (`e2e/dragCursor.spec.ts`) — per the grounding spec
 * (`reference/continuation-grounding-2026-08-27.md` §Q1e).
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const ROOTS = [resolve(process.cwd(), 'src'), resolve(process.cwd(), '../../packages/ui/src')]

function cssFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) out.push(...cssFiles(path))
    else if (entry.name.endsWith('.css')) out.push(path)
  }
  return out
}

const stripComments = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '')

interface Rule {
  selector: string
  body: string
}

/** Every selector { body } pair, media-query preludes excluded by construction. */
function rules(css: string): Rule[] {
  const out: Rule[] = []
  for (const [, selector = '', body = ''] of stripComments(css).matchAll(
    /([^{}]+)\{([^{}]*)\}/g,
  )) {
    out.push({ selector: selector.trim(), body })
  }
  return out
}

const allFiles = ROOTS.flatMap((root) =>
  cssFiles(root).map((path) => ({
    path,
    name: relative(resolve(process.cwd(), '../..'), path),
    css: readFileSync(path, 'utf8'),
  })),
)

const warraq = allFiles.find((f) => f.name.endsWith('tokens/warraq.css'))
const editor = allFiles.find((f) => f.name.endsWith('editor/editor.css'))
const projectTree = allFiles.find((f) => f.name.endsWith('editor/projectTree.css'))

/** The files the sweep pressed (ADR 0146). Each must keep at least one `:active`
 * rule, so the census cannot rot into a green pass over nothing. */
const PRESSED_FILES = [
  'apps/studio/src/app/controls.css',
  'apps/studio/src/app/styles.css',
  'apps/studio/src/pages/editor/canvas/canvas.css',
  'apps/studio/src/pages/editor/clips.css',
  'apps/studio/src/pages/editor/coverage.css',
  'apps/studio/src/pages/editor/craft.css',
  'apps/studio/src/pages/editor/deliverables/deliverables.css',
  'apps/studio/src/pages/editor/editor.css',
  'apps/studio/src/pages/editor/materials/materials.css',
  'apps/studio/src/pages/editor/menubar.css',
  'apps/studio/src/pages/editor/mobileMenu.css',
  'apps/studio/src/pages/editor/mobileTabBar.css',
  'apps/studio/src/pages/editor/projectTree.css',
  'apps/studio/src/pages/editor/properties.css',
  'apps/studio/src/pages/editor/takes.css',
  'apps/studio/src/pages/editor/teleprompter.css',
  'apps/studio/src/pages/editor/tension.css',
  'apps/studio/src/pages/library/library.css',
  'apps/studio/src/shared/noticeToast.css',
  'apps/studio/src/shared/studioWindow.css',
]

describe('every press state consumes the shared --w-press-* tokens (ADR 0146)', () => {
  it('found the stylesheets at all, so a green pass cannot be a pass over nothing', () => {
    expect(allFiles.length).toBeGreaterThan(20)
    expect(warraq).toBeDefined()
    expect(editor).toBeDefined()
    expect(projectTree).toBeDefined()
  })

  it('the token family is declared in warraq.css, and the pressed ground is not the hover ground', () => {
    const css = warraq?.css ?? ''
    expect(css).toContain('--w-press-shift:')
    expect(css).toContain('--w-press-surface:')
    expect(css).toContain('--w-press-line:')
    const surface = /--w-press-surface:\s*([^;]+);/.exec(css)?.[1] ?? ''
    // A press that looks identical to hover communicates nothing: the pressed ground
    // must never be defined as the hover recipe's own value.
    expect(surface).not.toContain('--w-surface-sunken')
    expect(surface.trim().length).toBeGreaterThan(0)
  })

  it('every :active rule in every stylesheet references a --w-press-* token', () => {
    const offenders = allFiles.flatMap((file) =>
      rules(file.css)
        .filter((rule) => rule.selector.includes(':active'))
        .filter((rule) => !rule.body.includes('var(--w-press-'))
        .map((rule) => `${file.name}: ${rule.selector}`),
    )
    expect(offenders).toEqual([])
  })

  it('no :active rule reuses the hover ground, and no press literal survives outside the token', () => {
    const hoverPress = allFiles.flatMap((file) =>
      rules(file.css)
        .filter(
          (rule) =>
            rule.selector.includes(':active') && rule.body.includes('--w-surface-sunken'),
        )
        .map((rule) => `${file.name}: ${rule.selector}`),
    )
    expect(hoverPress).toEqual([])
    const literals = allFiles
      .filter((file) => /translateY\(\s*1px\s*\)/.test(stripComments(file.css)))
      .map((file) => file.name)
    expect(literals).toEqual([])
  })

  it('the swept files each keep at least one press rule, so the census cannot rot', () => {
    const withPress = new Set(
      allFiles
        .filter((file) => rules(file.css).some((rule) => rule.selector.includes(':active')))
        .map((file) => file.name),
    )
    const missing = PRESSED_FILES.filter((name) => !withPress.has(name))
    expect(missing).toEqual([])
  })
})

describe('drag cursors (ADR 0146) — the stylesheet-level half of the claim', () => {
  const rule = (file: { css: string } | undefined, selector: string): string =>
    rules(file?.css ?? '').find((r) => r.selector === selector)?.body ?? ''

  it('a reorderable tree row wears grab at rest; the binder grip keeps its own', () => {
    expect(rule(projectTree, ".pt-row[draggable='true']")).toContain('cursor: grab')
    expect(rule(editor, '.ed-grip')).toContain('cursor: grab')
  })

  it('both dragging rules declare grabbing — a best-effort claim the comment beside each records honestly', () => {
    // Browsers largely ignore this mid-drag (native HTML5 DnD); asserted here as a
    // stylesheet fact, never as a computed style during a simulated drag, which
    // could pass in a harness while showing something else on a real screen.
    expect(rule(projectTree, '.pt-row.is-dragging')).toContain('cursor: grabbing')
    expect(rule(editor, '.ed-row.is-dragging')).toContain('cursor: grabbing')
  })
})
