import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * THE PANE'S LAYOUT CONTRACT — a regression guard for the 0px root (ADR 0040 §2).
 *
 * The 2026-08-18 production run measured the read-beside pane rendering its own
 * 28,235-character body at 0px computed height, with no scrollbar and no error (C-001).
 * The cause was pure flex arithmetic: `.mr-pane .mr-body` carried `flex: 1;
 * min-block-size: 0` while every sibling around it (the header, the source line, the
 * quotation, the links) kept `min-block-size: auto` — so the moment they outgrew the
 * pane, the flexbox took the WHOLE shortfall out of the one shrinkable child, which was
 * the document the pane exists to show.
 *
 * jsdom has no layout engine (every box it reports is 0×0 whether the CSS is right or
 * wrong), so this cannot be caught by rendering — the same reason
 * `projectTreeLayout.test.ts` reads its stylesheet as text rather than measuring a
 * mounted tree. This does the same for `materials.css`: it pins the declarations the
 * arithmetic rests on, so the exact pairing that produced the 0px body can never come
 * back in silence. The visible result (a 28k-character material actually showing, full
 * height, in a real browser) is the fresh-browser walkthrough's job; this is what stops
 * it regressing between walkthroughs.
 */
const CSS = readFileSync(
  resolve(process.cwd(), 'src/pages/editor/materials/materials.css'),
  'utf8',
  // Comments carry the reasoning (including the very words "flex: 1" while explaining
  // why it must never come back) and would otherwise match as declarations.
).replace(/\/\*[\s\S]*?\*\//g, '')

/** Every declaration under one exact selector, merged in source order, from `source`. */
function declarationsIn(source: string, selector: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [, selectors = '', body = ''] of source.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(',').some((one) => one.trim() === selector)) continue
    for (const declaration of body.split(';')) {
      const colon = declaration.indexOf(':')
      if (colon === -1) continue
      out[declaration.slice(0, colon).trim()] = declaration.slice(colon + 1).trim()
    }
  }
  return out
}

const declarationsFor = (selector: string): Record<string, string> => declarationsIn(CSS, selector)

/**
 * `CSS` with the narrow-stage `@media`/`@container` blocks removed entirely (however
 * many rules each one holds), so a base-rule check (the side-by-side layout) cannot be
 * satisfied by the STACKED override instead — the two intentionally disagree on
 * `max-block-size` (`100%` beside the manuscript, `60%` of the stage stacked beneath
 * it), and `declarationsFor`'s plain source-order merge would otherwise silently read
 * the later, narrower one back as if it were the base rule.
 */
const BASE_CSS = CSS.replace(/@(?:media|container)[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, '')
const baseDeclarationsFor = (selector: string): Record<string, string> => declarationsIn(BASE_CSS, selector)

describe('the pane never re-competes for its own body\'s height (ADR 0040 §2)', () => {
  it('declares no `.mr-pane .mr-body` rule at all — the exact selector the 0px bug lived on', () => {
    // The fix is not a smaller shrink; it is that nothing in the pane shrinks the body.
    // The selector that used to carry `flex: 1; min-block-size: 0` is gone outright.
    expect(CSS).not.toMatch(/\.mr-pane\s+\.mr-body\s*\{/)
  })

  it('keeps no text box and no accordion section in the stylesheet (ADR 0244 §3)', () => {
    // The body is a page now, and the pane holds one material: the `<textarea>`'s own
    // rules and the accordion's sections are gone with the markup they styled.
    expect(CSS).not.toMatch(/\.mr-text\b/)
    expect(CSS).not.toMatch(/\.mr-pane-section/)
  })

  it('lets the page grow to its whole text: it never scrolls itself, shrinks, or caps its height', () => {
    // The one scroller is the pane's body; a page with its own overflow, a fixed height
    // or a shrink floor would put a second scroll area inside it (ADR 0244 §4).
    for (const selector of ['.mr-page', '.w-prose.mr-page', '.mr-pane .mr-page']) {
      const decl = declarationsFor(selector)
      for (const property of ['overflow', 'overflow-y', 'block-size', 'max-block-size', 'flex', 'resize']) {
        expect(decl[property], `${selector} must not set ${property}`).toBeUndefined()
      }
      expect(decl['min-block-size'] === '0' && decl.flex === '1').toBe(false)
    }
  })

  it('keeps the header, and a link while it waits, out of the one scroll area: the pane never scrolls, its body does (ADR 0244 §4)', () => {
    // The owner's report: the header and the divider scrolled away with the content,
    // because the pane itself was the scroller with its `<header>` inside it. The frame
    // is now the docks' own: a dock's `flex: none` header (`.ed-dock-head`, on the same
    // element) over ONE scrolling body.
    const pane = baseDeclarationsFor('.mr-pane')
    expect(pane.overflow).toBe('hidden')
    expect(pane['overflow-y']).toBeUndefined()
    expect(pane.display).toBe('flex')
    expect(pane['flex-direction']).toBe('column')
    expect(declarationsFor('.mr-pane__head')['flex-wrap']).toBe('nowrap')
    // The band a waiting link stands in stays in view with it; no bar stands there
    // otherwise, since the acts on words are at the words (`.mr-selection-acts`).
    expect(declarationsFor('.mr-pane__link').flex).toBe('none')
    expect(CSS).not.toMatch(/\.mr-pane__bar\b/)
    expect(CSS).not.toMatch(/\.mr-mark-selection\b/)
    const body = declarationsFor('.mr-pane__body')
    expect(body['overflow-y']).toBe('auto')
    // The docks' scroller pairing (`.ed-ms-scroll`): the one child that grows, so it
    // takes exactly what the header leaves and scrolls what it holds.
    expect(body.flex).toBe('1')
    expect(body['min-block-size']).toBe('0')
  })

  it('truncates a long title on one line, never breaking a word across two', () => {
    // "Materia / ls" was the wrapping header's own report (materials audit).
    const title = declarationsFor('.mr-pane__title')
    expect(title['white-space']).toBe('nowrap')
    expect(title['text-overflow']).toBe('ellipsis')
    expect(title['overflow-x']).toBe('clip')
    // The title's column is the one thing in the row that gives up width.
    expect(declarationsFor('.mr-pane__titles')['min-inline-size']).toBe('0')
    for (const selector of ['.mr-pane__open', '.mr-pane__close', '.mr-menu']) {
      expect(declarationsFor(selector).flex, selector).toBe('none')
    }
  })
})

describe('the width the divider sets is the width drawn (ADR 0244 §3, the-window-splitter.md)', () => {
  it('holds its width: a basis that cannot shrink, read from the saved-layout custom property', () => {
    // `flex: 0 1` let the writing's 34rem floor shrink the pane under any width the
    // divider set; `0 0` means the pane is drawn at `--ed-beside-w`, which `EditorPage`
    // holds inside the room the stage has (`besideWidth.ts`).
    const pane = baseDeclarationsFor('.mr-pane')
    expect(pane.flex).toBe('0 0 var(--ed-beside-w, 26rem)')
  })

  it('keeps its floor, and its ceiling is the room above the writing\'s floor, never a share of the stage', () => {
    const pane = baseDeclarationsFor('.mr-pane')
    expect(pane['min-inline-size']).toBe('18rem')
    // The same rule `besideMaxOnStage` computes, in CSS for the first paint.
    expect(pane['max-inline-size']).toBe('calc(100% - min(100%, 34rem))')
    expect(CSS).not.toMatch(/max-inline-size:\s*50%/)
  })

  it('the divider is the pane\'s own child, never inside the scrolling body', () => {
    // A `.mr-pane__body .ed-resizer` rule would mean the divider moved into the scroller.
    expect(CSS).not.toMatch(/\.mr-pane__body\s+\.ed-resizer/)
  })

  it('drops that ceiling once stacked on a phone, so a full-width row really is full width (C-051)', () => {
    // Measured live before the fix: the stacked rule set `flex-basis: 100%` and the base
    // rule's `max-inline-size: 50%` clamped it anyway, so the "full-width row under the
    // manuscript" the comment described rendered 363px wide in a 726px stage. A width
    // ceiling means nothing in a stack, and leaving it in place made the rule a lie.
    const pane = declarationsFor('.mr-pane')
    expect(pane['max-inline-size']).toBe('none')
  })
})

describe('the flex-wrap trap (found live verifying ADR 0040 §3, not in any spec sentence)', () => {
  // `.ed-stage { flex-wrap: wrap }` — restored only inside the narrow breakpoint below,
  // F1's own fix — is what lets the pane drop below the manuscript when their two floors
  // no longer fit side by side. That rule has a cost jsdom cannot see (it has no layout
  // engine at all): `flex-wrap: wrap` hands cross-axis sizing to `align-content`, which
  // GROWS a line to fill spare room but never SHRINKS one that is already taller than
  // the stage. A single long document was enough to trip it with no materials pane
  // involved — the manuscript measured taller than the stage and neither it nor
  // `.ed-ms-scroll` inside it ever received a bounded height to scroll within, so the
  // page grew past the window instead of scrolling, silently. Verified live: adding one
  // 5,000-character material and expanding it reproduced the exact same escape for the
  // pane. `max-block-size: 100%` is the cap `align-content` does not supply on its own,
  // on BOTH flex children of `.ed-stage`.
  const EDITOR_CSS = readFileSync(
    resolve(process.cwd(), 'src/pages/editor/editor.css'),
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//g, '')

  it('caps the manuscript to the stage\'s own height, not just its content', () => {
    const manuscript = declarationsIn(EDITOR_CSS, '.ed-stage > .ed-manuscript')
    expect(manuscript['max-block-size']).toBe('100%')
  })

  it('caps the pane the same way (its base rule, not the narrower stacked override)', () => {
    // The stacked `@media`/`@container` overrides deliberately disagree (`60%`) — this
    // pins the SIDE-BY-SIDE rule specifically, so a source-order merge across both never
    // reads the narrower one back as if it were satisfying the base case.
    const pane = baseDeclarationsFor('.mr-pane')
    expect(pane['max-block-size']).toBe('100%')
  })

  it('narrows to 60% of the STAGE once stacked, never 60% of the window (C-051)', () => {
    // `60vh` was the wrong box to measure by: with both docks and the shelf in play the
    // stage and the window differ by hundreds of pixels, and the pane has to fit inside
    // the stage. As a share of the stage it also guarantees the manuscript the other
    // 40%, which no viewport unit can.
    const pane = declarationsFor('.mr-pane')
    expect(pane['max-block-size']).toBe('60%')
    expect(CSS).not.toMatch(/max-block-size:\s*60vh/)
  })
})

describe('the pane is never a strip under the writing on the desk (ADR 0244 §3, the rework)', () => {
  // The stack below 52rem gave a source three lines at 1315×837 with both docks open
  // (the owner: "it's fucking unreadable"). A side dock gives way instead
  // (`besideWidth.ts` `docksGivingWay`), and only the phone keeps the stack, as the phone
  // work's until its sheet is built.
  it('has no desk breakpoint that stacks the pane, and no container query that could', () => {
    expect(CSS).not.toMatch(/max-width:\s*52rem/)
    expect(CSS).not.toMatch(/@container/)
    expect(CSS).toMatch(/@media \(width < 37\.5rem\), \(height < 30rem\)/)
  })

  it('lets the writing yield below its floor beside the pane when even that is short, never the pane under it', () => {
    // Apple's `holdingPriority` (`the-window-splitter.md` row 8): the pane holds its
    // floor, the writing gives.
    const writing = declarationsFor('.ed-centre .ed-stage:has(> .mr-pane) > .ed-manuscript')
    expect(writing['min-inline-size']).toBe('min(100% - 18rem, 34rem)')
  })

  it('never reintroduces the old floor-plus-default-width constant', () => {
    expect(CSS).not.toMatch(/max-width:\s*60rem/)
  })
})

describe('the pane actually SHRINKS in the 52–60rem zone, not wraps early (found verifying F1 live)', () => {
  // Changing the breakpoint's NUMBER alone was not enough — confirmed live in a real
  // browser, not from a spec reading. `flex-wrap: wrap` decides whether two items fit
  // ONE line using their HYPOTHETICAL sizes (each item's own flex-basis, clamped to its
  // min/max), never the smaller size `flex-shrink` would actually resolve them to. The
  // pane's flex-basis is its PERSISTED width, not its 18rem floor, so with `.ed-stage`
  // permanently `wrap` (as `.ed-centre` used to be), the pane kept wrapping onto its own
  // line the moment the manuscript's 34rem floor plus the pane's CURRENT width — 60rem
  // for the studied 26rem default — stopped fitting: the exact 1440×900-both-docks
  // scenario this whole fix exists for, reproducing the defect one rule short of the
  // real fix. `editor.css`'s `.ed-stage` carries `flex-wrap: nowrap` as its base rule for
  // exactly this reason, so shrinking is the only thing that can happen until the two
  // TRUE floors stop fitting, where a side dock gives way instead (`besideWidth.ts`).
  const EDITOR_CSS = readFileSync(
    resolve(process.cwd(), 'src/pages/editor/editor.css'),
    'utf8',
  ).replace(/\/\*[\s\S]*?\*\//g, '')
  const editorBaseDeclarationsFor = (selector: string): Record<string, string> =>
    declarationsIn(EDITOR_CSS.replace(/@(?:media|container)[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}/g, ''), selector)

  it('never wraps by default — shrinking, not a hidden second-line trigger, owns the 52–60rem zone', () => {
    expect(editorBaseDeclarationsFor('.ed-stage')['flex-wrap']).toBe('nowrap')
  })

  it('never restores `wrap` at any width — the stack is a COLUMN (C-051)', () => {
    // Measured live at 1280×720 with both docks open, the ordinary default layout: the
    // stacking breakpoint used to put `flex-wrap` back to `wrap`, and `align-content`
    // sizes each wrapped line from its own content and never shrinks one already taller
    // than its container. The manuscript's line therefore took the fixed-height stage
    // whole (97–687) and the pane was laid out at y=687 — open, `aria-pressed="true"`,
    // and entirely below the visible window. A column has no line-sizing step to get
    // this wrong: the manuscript's `flex: 1` takes what the pane does not, at any
    // stage height.
    // Scoped to the STAGE's own rules: `flex-wrap: wrap` is right and wanted elsewhere
    // in this file (a pane header's chip row, a link list), and a blanket ban would fail
    // the build on code with nothing wrong with it.
    expect(declarationsFor('.ed-centre .ed-stage')['flex-wrap']).toBeUndefined()
    expect(declarationsFor('.ed-centre .ed-stage')['flex-direction']).toBe('column')
    expect(CSS).toMatch(/@media \(width < 37\.5rem\), \(height < 30rem\)\s*\{\s*\.ed-centre \.ed-stage\s*\{\s*flex-direction:\s*column;/)
  })

  it('stacks the pane at its own content height, never at a flex-basis meant for a row', () => {
    // `flex: 0 1 var(--ed-beside-w)` is a WIDTH in the base row; left in place under
    // `flex-direction: column` that same basis would become a HEIGHT. The stacked rule
    // replaces the whole shorthand rather than overriding `flex-basis` alone.
    const pane = declarationsFor('.mr-pane')
    expect(pane.flex).toBe('0 0 auto')
  })

  it('outranks the base rule by SPECIFICITY, not by which file\'s <style> tag lands second', () => {
    // Found live: `editor.css` and `materials.css` are two separate `<style>` tags in
    // dev mode, and Vite does not promise `editor.css` (the base `.ed-stage` rule) loads
    // before `materials.css` (this override) — when it landed second, a bare-class
    // override LOST to the bare base rule on source order alone and the pane silently
    // overflowed instead of stacking. The override has to outrank the base rule on
    // specificity so the result never depends on load order — `.ed-centre .ed-stage`
    // (two classes) beats the base rule's bare `.ed-stage` (one class) regardless of
    // which file's tag the browser inserted last.
    expect(CSS).not.toMatch(/@media \(width < 37\.5rem\), \(height < 30rem\)\s*\{\s*\.ed-stage\s*\{/)
  })

  it('never asks `.ed-centre` to query its own size', () => {
    // The container a `@container` rule can match is always a DESCENDANT of the element
    // declaring `container-type` — never that element itself. A rule written directly
    // against `.ed-centre` inside `.ed-centre`'s own `@container` block would silently
    // never match anything, reproducing this exact defect under a different name.
    expect(EDITOR_CSS).not.toMatch(/@container[^{]*\{[^{}]*\.ed-centre\s*\{/)
  })
})

describe('the room a long material gets to be read in (ADR 0170)', () => {
  // The owner's report was that the margin around a material leaves too little room for
  // a long text. The two surfaces have DIFFERENT causes, measured off this stylesheet in
  // `research/many-sources-on-one-research-item.md` §6c, so they take different fixes:
  // on the full page the margin is the reading cap's own auto margins, and on the pane —
  // which has no cap at all — it really is padding. Both are pinned here for the same
  // reason the rest of this file exists: jsdom has no layout engine, so the declarations
  // are the only thing a test can hold.

  it('caps the full view at View ▸ Editor width, not at a frozen 70ch', () => {
    // The studio already ships the mechanism WCAG 2.1 SC 1.4.8 (AAA) asks for — three
    // named steps riding in on `--ed-column` from `.ed-body` — so this surface joins it
    // rather than growing a second control for the same fact (ADR 0039). The fallback
    // keeps Standard byte-identical to the rule this replaced.
    const row = declarationsFor('.mr-view > *')
    // One length for all that stands in the column (`@property --mr-column`), so the words begin where
    // their name does, whichever face each is set in.
    expect(declarationsFor('.mr-view')['--mr-column']).toBe('var(--ed-column, var(--w-reading-column))')
    expect(row['inline-size']).toBe('min(100%, var(--mr-column))')
    expect(row['margin-inline']).toBe('auto')
    expect(declarationsFor('.mr-page').margin).toBeUndefined()
  })

  it('never re-freezes that cap at the reading column alone', () => {
    // The regression to catch is someone "simplifying" the line back to the constant,
    // which would silently unhook the width control from research again.
    expect(CSS).not.toMatch(/inline-size:\s*min\(100%,\s*var\(--w-reading-column\)\)/)
  })

  it('pads the pane\'s text by 16px, one rung under Material\'s side sheet, so the default holds 45 characters', () => {
    // Material's side sheet asks 24dp at its start and end; at the pane's 416px default
    // that leaves Butterick's 45 characters with nothing over, so the body takes the
    // scale's 16px (Carbon's spacing-05) and `besideWidth.ts` counts it in the pane's
    // reading floor (`PANE_BODY_INLINE_PX`). It sits on the scrolling body, since the
    // pane's own box is the frame (ADR 0244 §4).
    const body = declarationsFor('.mr-pane__body')
    expect(body.padding).toBe('var(--w-space-4)')
    expect(body.gap).toBe('var(--w-space-3)')
    expect(baseDeclarationsFor('.mr-pane').padding).toBeUndefined()
    // The page carries no box of its own inside that padding: no second inset on air.
    expect(declarationsFor('.mr-page').padding).toBeUndefined()
  })
})
