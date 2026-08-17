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
