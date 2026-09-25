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
const LOWER_RUNGS = ['.pc-comment', '.pc-comment--resolved', '.pc-source-passage', '.pc-screen-note', '.pc-shot-passage', '.pc-do-not-translate']

describe('the marks ladder', () => {
  it('states an explicit priority rule for every rung the find hit must beat', () => {
    for (const rung of LOWER_RUNGS) {
      // A COMPOUND selector (specificity 0,2,0), so it beats a single-class rung wherever
      // either is written — not "later in the file", which is what failed before.
      expect(marks).toContain(`.pc-find-current${rung}`)
    }
  })

  it('keeps the find hit ahead of the underline PAIRS and the TRIPLE too (ADR 0054)', () => {
    // The pair rules below are themselves (0,2,0), the same specificity as
    // `.pc-find-current.pc-source-passage` — so without these longer compounds, file
    // order would decide find-vs-pair on a doubly-marked span, the exact pathology the
    // single-class table was written to end.
    expect(marks).toContain('.pc-find-current.pc-source-passage.pc-screen-note')
    expect(marks).toContain('.pc-find-current.pc-source-passage.pc-shot-passage')
    expect(marks).toContain('.pc-find-current.pc-screen-note.pc-shot-passage')
    expect(marks).toContain('.pc-find-current.pc-source-passage.pc-screen-note.pc-shot-passage')
  })

  it('states a winner for every co-resident underline pair, and for the triple', () => {
    // ProseMirror merges overlapping inline decorations' classes onto ONE span, so the
    // three underline kinds really do meet on one element. Each pairing gets a stated
    // winner at compound specificity: the higher rung's underline draws.
    const pairSourceScreen = marks.match(/\.pc-source-passage\.pc-screen-note[^{]*\{([^}]*)\}/)
    const pairSourceShot = marks.match(/\.pc-source-passage\.pc-shot-passage\s*\{([^}]*)\}/)
    // The two source-wins pairs are one grouped rule; both selectors must be present
    // and the block draws the source link's SOLID voice.
    expect(pairSourceScreen?.[1]).toContain('text-decoration-style: solid')
    expect(pairSourceShot?.[1] ?? pairSourceScreen?.[1]).toContain('text-decoration-style: solid')
    expect(marks).toContain('.pc-source-passage.pc-shot-passage')
    // Screen note beats shot passage: the DOTTED voice draws.
    const pairScreenShot = marks.match(/\.pc-screen-note\.pc-shot-passage\s*\{([^}]*)\}/)
    expect(pairScreenShot?.[1]).toContain('text-decoration-style: dotted')
    // And the triple has its OWN rule at (0,3,0): on a triply-marked span the two pair
    // rules tie at (0,2,0), so without this, file order would decide again.
    const triple = marks.match(/\.pc-source-passage\.pc-screen-note\.pc-shot-passage\s*\{([^}]*)\}/)
    expect(triple?.[1]).toContain('text-decoration-style: solid')
  })

  it('gives every anchored kind its own voice, and no two of them the same one', () => {
    // A comment is a FILL. A source link is a SOLID underline. A screen-note anchor is a
    // DOTTED one. A shot passage is a DASHED one (ADR 0054, closing B9(1)). Told apart
    // by treatment first, so they read apart without colour.
    expect(marks).toMatch(/\.pc-comment \{[^}]*background-color/)
    expect(marks).toMatch(/\.pc-source-passage \{[^}]*text-decoration-style: solid/)
    expect(marks).toMatch(/\.pc-screen-note \{[^}]*text-decoration-style: dotted/)
    expect(marks).toMatch(/\.pc-shot-passage \{[^}]*text-decoration-style: dashed/)
    // …and the source link carries no fill, which is what made it erase the find ring.
    expect(marks).not.toMatch(/\.pc-source-passage \{[^}]*background/)
  })

  it('draws the shot passage in a categorical token that is neither the accent nor a red', () => {
    const rung = marks.match(/\.pc-shot-passage\s*\{([^}]*)\}/)?.[1] ?? ''
    // `--w-chart-3`: chart-1 is the accent's own hex (the find ring already wears it)
    // and chart-5 is a red, which under text reads as a verdict (ADR 0004).
    expect(rung).toContain('text-decoration-color: var(--w-chart-3)')
    expect(rung).toContain('text-decoration-thickness: 1px')
    expect(rung).not.toContain('currentcolor')
  })

  it('draws the do-not-translate rung dashed and thicker than the shot, in a token no other underline claims (ADR 0072)', () => {
    // The fifth anchored rung shares the shot passage's dashed STYLE — the three underline
    // styles are spent. Colour alone is not enough to tell the two apart (WCAG 1.4.1,
    // contrast audit 2026-09-25 §3.11), so it is 2px to the shot's 1px, and its colour is
    // `--w-chart-4`, the comment's token, which no UNDERLINE uses. Never the Text colour
    // teal `--w-chart-1`, never the shot's `--w-chart-3`, never the verdict red `--w-chart-5`.
    const rung = marks.match(/\.pc-do-not-translate\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(rung).toContain('text-decoration-style: dashed')
    expect(rung).toContain('text-decoration-color: var(--w-chart-4)')
    expect(rung).toContain('text-decoration-thickness: 2px')
    const shot = marks.match(/\.pc-shot-passage\s*\{([^}]*)\}/)?.[1] ?? ''
    expect(shot).toContain('text-decoration-style: dashed')
    expect(shot).toContain('text-decoration-thickness: 1px')
    expect(rung).not.toContain('var(--w-chart-1)')
    expect(rung).not.toContain('var(--w-chart-3)')
    expect(rung).not.toContain('var(--w-chart-5)')
    expect(rung).not.toContain('currentcolor')
  })

  it('makes the do-not-translate rung the LOWEST underline — every higher rung wins on a shared span', () => {
    // On a span the do-not-translate mark shares with a higher underline, that higher one
    // draws and the dashed line stands down. Each pairing has a stated winner at compound
    // specificity (0,2,0), never file order — the same discipline the S/N/H table uses.
    // Anchored on a line start (`\n`) and spanning any grouped selectors up to the `{`, so
    // a pairing that shares a rule block with longer compounds still resolves to its block.
    const pair = (a: string, b: string): string =>
      marks.match(new RegExp(`\\n\\.pc-${a}\\.pc-${b}[^{]*\\{([^}]*)\\}`))?.[1] ?? ''
    // source link (solid) beats it.
    expect(pair('source-passage', 'do-not-translate')).toContain('text-decoration-style: solid')
    // screen note (dotted) beats it.
    expect(pair('screen-note', 'do-not-translate')).toContain('text-decoration-style: dotted')
    // shot passage (dashed chart-3) beats it — the dashed line that draws is the shot's.
    const shotPair = pair('shot-passage', 'do-not-translate')
    expect(shotPair).toContain('text-decoration-style: dashed')
    expect(shotPair).toContain('text-decoration-color: var(--w-chart-3)')
    // The quad has its own rule at (0,4,0), so the four-way span does not fall to file order.
    expect(marks).toContain('.pc-source-passage.pc-screen-note.pc-shot-passage.pc-do-not-translate')
    // And the find hit still beats even the four-way span.
    expect(marks).toContain('.pc-find-current.pc-source-passage.pc-screen-note.pc-shot-passage.pc-do-not-translate')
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

  it('draws strikethrough as a line-through in the text’s own ink, apart from every underline', () => {
    // The one and only line-through in the studio (ADR 0035 addendum), so — unlike the
    // writer's underline — it needs no special weight to stay clear of the anchor rungs,
    // which are all UNDERlines. It is the writer's own words, so it is untinted.
    const own = marks.match(/\.w-mark-strikethrough\s*\{[^}]*\}/)?.[0] ?? ''
    expect(own).toContain('text-decoration-line: line-through')
    expect(own).toContain('text-decoration-color: currentcolor')
    // No rung above is a line-through, so nothing can erase it — and the writer's own
    // underline stays an UNDERline, never a strike.
    const underline = marks.match(/\.w-mark-underline\s*\{[^}]*\}/)?.[0] ?? ''
    expect(underline).toContain('text-decoration-line: underline')
    expect(underline).not.toContain('line-through')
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

/**
 * THE HEADING'S LEADING RULE (N10) — structure is not conditional.
 *
 * The short rule that leads a section heading used to be `.pc-marker::before`, so it
 * existed only when a marker did. A marker is suppressed whenever a section's title
 * already matches its role label (otherwise the line reads "— HOOK Hook"), so whether a
 * heading got its structural mark was decided by an accident of naming: every heading in
 * a Script was bare, because every beat there is titled after its role, while every
 * heading in the Newsletter seeded from that same script had one, because those beats'
 * role is `section` and their titles are not.
 *
 * This is guarded in the stylesheet rather than in a render for the same reason the ladder
 * above is: jsdom applies no stylesheet, so a rendered assertion would pass whatever the
 * CSS said.
 */
describe('the section heading’s leading rule', () => {
  it('hangs off the HEADING, so every section has one', () => {
    expect(canvas).toMatch(/\.pc-heading::before\s*\{/)
  })

  it('is not the marker’s any more — a label may not own the structure beside it', () => {
    expect(canvas).not.toMatch(/\.pc-marker::before\s*\{/)
  })

  it('keeps the accent for a heading whose beat has a NAMED ROLE, and only that one', () => {
    // `:has()` rather than a second element or a class the canvas would have to set:
    // ProseMirror strips `class` from its own nodes (the ADR 0023 finding), so a rule
    // that asked the canvas to mark the heading could not survive a re-render.
    const accent = canvas.match(/\.pc-heading:has\(\.pc-marker\)::before\s*\{([^}]*)\}/)
    expect(accent?.[1]).toContain('--w-accent-nile')
    // And the plain one is a hairline, so the colour still means "this beat is named"
    // rather than being sprayed down every page (ADR 0004's posture for colour).
    const plain = canvas.match(/\.pc-heading::before\s*\{([^}]*)\}/)
    expect(plain?.[1]).toContain('--w-line-strong')
  })
})
