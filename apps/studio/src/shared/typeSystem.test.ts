import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * THE TYPE SYSTEM's own contract (2026-08-17): `packages/ui/src/type.css` names one
 * role per kind of text, and `app/controls.css` (with `editor.css` for the chip) names the
 * shared interactive shapes (`.ed-control` / `.ed-link` / `.ed-chip` / `.ed-input` /
 * `.ed-menuitem`) a role sits inside. Two stylelint plugins (`no-control-font-size`, `panel-type-role`) stop a
 * COMPONENT from going around a role — they say nothing about the role file being
 * internally sound. That's what this pins, the same way `projectTreeLayout.test.ts`
 * pins `projectTree.css`'s arithmetic: jsdom applies no stylesheet at all, so a
 * rendered assertion would pass whatever the CSS says. Reading the stylesheet text is
 * the only thing that can catch a role that leaves its weight unsaid — which is the
 * exact bug type.css's own header names: a `<th>`'s browser-default bold, and the
 * project tree's own "current row" bold, both silently inherited by a role that never
 * stated its own weight.
 */

function readCss(path: string): string {
  return readFileSync(resolve(process.cwd(), path), 'utf8')
    // Comments carry the reasoning and would otherwise match as declarations/selectors.
    .replace(/\/\*[\s\S]*?\*\//g, '')
}

interface Rule {
  selectors: string[]
  declarations: Record<string, string>
}

/** Every top-level rule block in the sheet, selectors split and declarations parsed. */
function rules(css: string): Rule[] {
  const out: Rule[] = []
  for (const [, selectorList = '', body = ''] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const declarations: Record<string, string> = {}
    for (const declaration of body.split(';')) {
      const colon = declaration.indexOf(':')
      if (colon === -1) continue
      declarations[declaration.slice(0, colon).trim()] = declaration.slice(colon + 1).trim()
    }
    out.push({
      selectors: selectorList.split(',').map((s) => s.trim()).filter(Boolean),
      declarations,
    })
  }
  return out
}

/** Every rule whose selector list contains this EXACT selector (not a state, not a
 * variant, not a descendant — the bare role/shape class on its own). */
function rulesFor(all: Rule[], selector: string): Rule[] {
  return all.filter((rule) => rule.selectors.includes(selector))
}

const TYPE_CSS = readCss('../../packages/ui/src/type.css')
const TYPE_RULES = rules(TYPE_CSS)

/** A role's own bare class selector, one dot deep (`.w-note`, `.w-note--loud`, …) —
 * excludes state selectors like `.w-note:hover`, which this file has none of. */
const ROLE_SELECTOR = /^\.w-[\w-]+$/

const roleSelectorNames = TYPE_RULES.flatMap((rule) => rule.selectors).filter((selector) =>
  ROLE_SELECTOR.test(selector),
)

describe('type.css: one role, one class, defined once', () => {
  it('names exactly the roles the file documents itself as owning', () => {
    // The full roster from type.css's own header/table — a change here is a change to
    // the studio's type system and must be a deliberate edit to this list, not a
    // silent rename or removal.
    expect(new Set(roleSelectorNames)).toEqual(
      new Set([
        '.w-page-title',
        '.w-card-title',
        '.w-sub',
        '.w-row-title',
        '.w-view-title',
        '.w-subject',
        '.w-label',
        '.w-value',
        '.w-prose',
        '.w-meta',
        '.w-note',
        '.w-note--loud',
        '.w-stamp',
        '.w-stamp--accent',
        '.w-empty',
      ]),
    )
  })

  it('never defines the same role name twice — a repeat would silently pick a winner', () => {
    // Roles may share a SETTING on purpose (the file says so) — what must never happen
    // is two rule blocks for the same NAME, which is a duplicate-definition bug, not a
    // shared setting.
    const seen = new Set<string>()
    for (const name of roleSelectorNames) {
      expect(seen.has(name)).toBe(false)
      seen.add(name)
    }
  })

  // The "full" roles: the ones that set type from scratch rather than only overriding
  // an ink on top of a sibling (`--loud`, `--accent` variants).
  const fullRoles = roleSelectorNames.filter((name) => !name.includes('--'))

  it.each(fullRoles)('%s states its own size, weight and ink — none is left to inherit', (name) => {
    const declarations = rulesFor(TYPE_RULES, name)[0]?.declarations ?? {}
    // A role that leaves weight unsaid inherits whatever sits above it — a `<th>`'s
    // browser-default bold, or the project tree's own "current row" bold — which is
    // the exact bug this file's header names as already having happened once.
    expect(declarations['font-weight']).toBeDefined()
    expect(declarations['font-size']).toBeDefined()
    expect(declarations.color).toBeDefined()
  })

  it('states weight as a token, never the browser default left implicit', () => {
    for (const name of fullRoles) {
      const weight = rulesFor(TYPE_RULES, name)[0]?.declarations['font-weight']
      expect(weight).toMatch(/^var\(--w-weight-[\w-]+\)$/)
    }
  })

  it('sets case only on the two roles documented as the studio’s uppercase ones', () => {
    // `.w-card-title` is "the only uppercase style in the studio's chrome" (its own
    // comment); `.w-stamp` is the other named exception. Every other role must leave
    // `text-transform` unset rather than silently picking one up.
    const uppercase = fullRoles.filter(
      (name) => rulesFor(TYPE_RULES, name)[0]?.declarations['text-transform'] === 'uppercase',
    )
    expect(new Set(uppercase)).toEqual(new Set(['.w-card-title', '.w-stamp']))
  })

  it('spends no raw px, rem or hex literal — every sized/inked value is a --w-* token', () => {
    // Letter-spacing is deliberately not part of this claim (`.w-card-title` and
    // `.w-stamp` both carry a literal `em` tracking value) — only px/rem sizes and hex
    // colors are banned, the same two literal families `no-raw-color-literal` bans for
    // color and this file's own header claims for size.
    expect(TYPE_CSS).not.toMatch(/\d*\.?\d+(px|rem)\b/i)
    expect(TYPE_CSS).not.toMatch(/#[0-9a-f]{3,8}\b/i)
  })
})

// The shapes live in two sheets since ADR 0236's row T1: the four every window and the
// library wear (`app/controls.css`, loaded with the studio) and the chip, which only the
// editor draws (`editor.css`). Read together, each is still defined exactly once.
const CONTROLS_RULES = rules(readCss('src/app/controls.css'))
const EDITOR_RULES = rules(readCss('src/pages/editor/editor.css'))
const SHAPE_RULES = [...CONTROLS_RULES, ...EDITOR_RULES]

describe('controls.css and editor.css: the shared interactive shapes are each defined exactly once', () => {
  // Each shape's BASE selector — never its state pseudo-classes (`:hover`, `:disabled`,
  // `:focus-visible`) or its own variants (`--accent`, `--well`, `--outline`, …), which
  // are legitimately separate rule blocks layered on top of the one base definition.
  it.each(['.ed-control', '.ed-link', '.ed-chip', '.ed-input', '.ed-menuitem'])(
    '%s carries its type and box in exactly one rule block',
    (selector) => {
      const matches = rulesFor(SHAPE_RULES, selector)
      expect(matches).toHaveLength(1)
    },
  )

  it('keeps the four window controls in the sheet that loads with the studio', () => {
    for (const selector of ['.ed-control', '.ed-link', '.ed-input', '.ed-menuitem']) {
      expect(rulesFor(CONTROLS_RULES, selector)).toHaveLength(1)
      expect(rulesFor(EDITOR_RULES, selector)).toHaveLength(0)
    }
  })

  it('fills the primary control only while it can be pressed, so a greyed one keeps the base look (ADR 0236, row T1)', () => {
    const primary = CONTROLS_RULES.filter((rule) => rule.selectors.some((selector) => selector.startsWith('.ed-control--primary')))
    expect(primary.length).toBeGreaterThan(0)
    for (const rule of primary) {
      const fills = ['background-color', 'border-color', 'color'].some((property) => property in rule.declarations)
      if (fills) for (const selector of rule.selectors) expect(selector).toContain(':not(:disabled)')
    }
    expect(EDITOR_RULES.some((rule) => rule.selectors.some((selector) => selector.startsWith('.ed-control--primary')))).toBe(false)
  })

  it('gives every shape its own font-size, so no control is left to inherit the page’s 16px', () => {
    for (const selector of ['.ed-control', '.ed-link', '.ed-chip', '.ed-input', '.ed-menuitem']) {
      const declarations = rulesFor(SHAPE_RULES, selector)[0]?.declarations ?? {}
      expect(declarations['font-size']).toBeDefined()
      expect(declarations['font-size']).toMatch(/^var\(--w-text-[\w-]+\)$/)
    }
  })
})
