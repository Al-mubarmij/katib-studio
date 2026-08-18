/**
 * THE MARKS LADDER, guarded (N1).
 *
 * `marks.css` is a declaration, and a declaration nobody checks drifts. These tests read
 * the stylesheet itself, because what they are protecting is exactly the thing a unit
 * test of the code cannot see: which rule WINS when two marks land on the same words.
 *
 * The collision this exists for was real and was nobody's decision. `.pc-find-current`
 * and `.pc-source-passage` both set `background-color` and `box-shadow`, both were
 * single-class selectors of equal specificity, and the source rule happened to be
 * written later in `canvas.css` — so an attached source passage that was also the
 * current search hit swallowed the "you are here" ring, purely by declaration order
 * (`reference/canvas-markup-conventions-2026-08-17.md`, collision 1). Reordering a file
 * must never be able to do that again.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

// Read from the app root (Vitest's own cwd) rather than from `import.meta.url`, which
// the jsdom environment does not hand back as a file URL.
const read = (name: string): string =>
  readFileSync(resolve(process.cwd(), 'src/pages/editor/canvas', name), 'utf8')

/** The RULES alone. Both files explain themselves at length, and a comment saying what
 *  the ladder refuses ("wavy is the browser's error language") must not read as the
 *  refusal being broken. */
const rulesOf = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '')

const marks = rulesOf(read('marks.css'))
const canvas = rulesOf(read('canvas.css'))

/** Every rung the current find hit has to beat where they land on the same words. */
const LOWER_RUNGS = ['.pc-comment', '.pc-comment--resolved', '.pc-source-passage', '.pc-screen-note']

describe('the marks ladder', () => {
  it('states an explicit priority rule for every rung the find hit must beat', () => {
    for (const rung of LOWER_RUNGS) {
      // A COMPOUND selector (specificity 0,2,0), so it beats a single-class rung wherever
      // either is written — not "later in the file", which is what failed before.
      expect(marks).toContain(`.pc-find-current${rung}`)
    }
  })

  it('gives every anchored kind its own voice, and no two of them the same one', () => {
    // A comment is a FILL. A source link is a SOLID underline. A screen-note anchor is a
    // DOTTED one. Told apart by treatment first, so they read apart without colour.
    expect(marks).toMatch(/\.pc-comment \{[^}]*background-color/)
    expect(marks).toMatch(/\.pc-source-passage \{[^}]*text-decoration-style: solid/)
    expect(marks).toMatch(/\.pc-screen-note \{[^}]*text-decoration-style: dotted/)
    // …and the source link carries no fill, which is what made it erase the find ring.
    expect(marks).not.toMatch(/\.pc-source-passage \{[^}]*background/)
  })

  it('has no wavy underline anywhere — that is the browser\'s error language', () => {
    // A comment read as a spellcheck squiggle in the app's accent colour (QA 6). The
    // reading convention is Google Docs' and Word's: a quiet background tint.
    expect(marks).not.toContain('wavy')
    expect(canvas).not.toContain('wavy')
  })

  it('keeps the marks out of canvas.css, so there is one place to read them', () => {
    for (const rung of [...LOWER_RUNGS, '.pc-find-hit', '.pc-find-current']) {
      expect(canvas).not.toContain(`${rung} {`)
    }
  })

  it('takes its colours from tokens, never a literal — including the tinted rungs', () => {
    expect(marks).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(marks).not.toMatch(/\brgba?\(/)
    // The categorical palette, not the status one: these say WHICH KIND, never a
    // verdict (ADR 0004).
    expect(marks).toContain('--w-chart-')
    expect(marks).not.toContain('--w-status-')
  })
})

/**
 * RUNG 6 — the writer's own formatting (ADR 0035), guarded for the same reason as the
 * rungs above it: the ladder assigns one voice per kind, and this one has to stay apart
 * from two rungs that are ALSO underlines.
 */
describe('the writer’s formatting, on the ladder', () => {
  it('draws the writer’s underline apart from the two anchor underlines', () => {
    // A source passage is 1px SOLID in an accent; a screen-note anchor is 1px DOTTED in
    // another. The writer's own is thicker, tight to the baseline, and in the TEXT'S OWN
    // colour rather than a tint — treatment first, colour second (ADR 0035 §4).
    const own = marks.match(/\.w-mark-underline\s*\{[^}]*\}/)?.[0] ?? ''
    expect(own).toContain('text-decoration-thickness: 2px')
    expect(own).toContain('text-decoration-color: currentcolor')
    const passage = marks.match(/\.pc-source-passage\s*\{[^}]*\}/)?.[0] ?? ''
    const screenNote = marks.match(/\.pc-screen-note\s*\{[^}]*\}/)?.[0] ?? ''
    expect(passage).toContain('text-decoration-thickness: 1px')
    expect(screenNote).toContain('text-decoration-style: dotted')
    // And neither of the two anchor voices uses the text's own colour, which is what
    // makes the writer's the only untinted one.
    expect(passage).not.toContain('currentcolor')
    expect(screenNote).not.toContain('currentcolor')
  })

  it('never reaches for the status palette — a coloured word is not a verdict (ADR 0004)', () => {
    const rung = marks.slice(marks.indexOf('.w-mark-bold'))
    expect(rung).not.toContain('--w-status-')
    // Every swatch resolves to the categorical family instead.
    expect(rung).toContain('--w-chart-')
  })

  it('styles a mark by its CLASS, never by the element it happens to sit on', () => {
    // The canvas emits <strong>/<em>/<u>/<mark> so a copy lands elsewhere as what it was;
    // the prompter lens and the handoff preview emit <span>. Keying a rule off the tag
    // would have styled one and not the other (found in N7's walkthrough).
    for (const tag of ['strong.w-mark', 'em.w-mark', 'u.w-mark', 'mark.w-mark', 'span.w-mark']) {
      expect(marks).not.toContain(tag)
    }
  })

  it('gives the delivery marker a voice of its own, and never paints it over the prose', () => {
    // R3's whole finding: a delivery cue is structurally apart from the spoken words.
    const marker = marks.match(/\.ed-delivery-marker\s*\{[^}]*\}/)?.[0] ?? ''
    expect(marker).toContain('background: transparent')
    expect(marker).not.toContain('--w-status-')
  })
})
