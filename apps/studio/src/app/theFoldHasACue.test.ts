import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * THE FOLD HAS A CUE — one rule for every panel that scrolls (F6, C-047 + siblings).
 *
 * ── THE DEFECT ────────────────────────────────────────────────────────────────
 *
 * Content continued below the visible area of the Inspector, of the Navigator's tree
 * and of the Brief with nothing on screen saying so, and the Transcripts view could not
 * scroll AT ALL — 703px of it unreachable at 1280×720 with both transcripts empty,
 * because `.tr-view` was the one project view with no `overflow`, no padding and no page
 * background, and no ancestor of it scrolls either.
 *
 * The signalling half of that has a name — the ILLUSION OF COMPLETENESS (Tognazzini
 * 1998; NN/g) — and `docs/studio/research/the-fold-and-scroll-cues.md` carries what the
 * published guidance actually recommends: PEEKING, CUT-OFF CONTENT. Not a gradient: the
 * scroll-shadow technique is real and old but no design system in that pass publishes it
 * as a rule, and inventing one is the thing this project does not do. Not the scrollbar
 * either: macOS's default setting hides it on a trackpad.
 *
 * ── WHY THIS IS A TEST AND NOT A PARAGRAPH ────────────────────────────────────
 *
 * Because the rule is a COMPARISON, and a comparison decays silently. The cue is that
 * the space at the end of the content is bigger than any space inside it; widen one
 * panel's `gap` by one step in six months and the cue is gone with nothing on fire.
 * jsdom has no layout engine, so — like `projectTreeLayout.test.ts` and
 * `materialsPaneLayout.test.ts` before it — this reads the real stylesheets as text and
 * pins the arithmetic the layout rests on.
 *
 * The exceptions are DATA for the reason ADR 0039 gives: a guard written for the
 * surfaces that happened to be broken can only ever catch those surfaces. A new project
 * view that scrolls must join the rule or write down why it does not.
 */

const read = (path: string): string => readFileSync(resolve(process.cwd(), path), 'utf8')

/** A stylesheet with its comments removed — they carry the reasoning, including the
 *  very declarations being argued about, and would otherwise match as code. */
const strip = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '')

const SCROLLPORT = strip(read('src/app/scrollport.css'))
const SCROLLBARS = read('src/app/scrollbars.css')

/** Every declaration under one EXACT selector, merged in source order. */
function declarationsIn(css: string, selector: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [, selectors = '', body = ''] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(',').some((one) => one.trim() === selector)) continue
    for (const declaration of body.split(';')) {
      const colon = declaration.indexOf(':')
      if (colon === -1) continue
      out[declaration.slice(0, colon).trim()] = declaration.slice(colon + 1).trim()
    }
  }
  return out
}

/* ── the spacing scale, read rather than retyped ─────────────────────────────── */

const TOKENS = readFileSync(
  resolve(process.cwd(), '../../packages/ui/src/tokens/warraq.css'),
  'utf8',
)

/** `var(--w-space-6)` or a bare `12px`, in pixels. Throws on anything else, on purpose:
 *  a gap this guard cannot measure is a gap it cannot honestly compare. */
function pixels(value: string): number {
  const token = /^var\((--w-space-[\w-]+)\)$/.exec(value.trim())
  if (token) {
    const declared = new RegExp(`${token[1]}:\\s*(\\d+)px`).exec(TOKENS)
    if (!declared) throw new Error(`no such spacing token: ${token[1]}`)
    return Number(declared[1])
  }
  const raw = /^(\d+)px$/.exec(value.trim())
  if (raw) return Number(raw[1])
  throw new Error(`cannot measure "${value}" in pixels`)
}

/* ── the table ────────────────────────────────────────────────────────────────── */

interface Scrollport {
  /** How it is written in `scrollport.css`'s selector list. */
  listed: string
  /** The exact selector its OWN stylesheet declares, which may be narrower. */
  own: string
  sheet: string
  /**
   * The rule whose `gap` sets this panel's mid-list rhythm — the space the trailing
   * space has to beat. Omitted where a panel has no single top-level gap; the reason
   * is then in `note`, never left blank.
   */
  gapRule?: string
  note?: string
}

const SCROLLPORTS: Scrollport[] = [
  {
    listed: '.ed-tabpanel:not(.is-flush)',
    own: '.ed-tabpanel',
    sheet: 'src/pages/editor/properties.css',
    gapRule: '.ed-insp',
  },
  {
    listed: '.ed-binder-list',
    own: '.ed-binder-list',
    sheet: 'src/pages/editor/editor.css',
    gapRule: '.ed-binder-list',
  },
  {
    listed: '.ed-nav-section__body',
    own: '.ed-nav-section__body',
    sheet: 'src/pages/editor/projectTree.css',
    note:
      'The tree\'s rows are contiguous — measured 0px between them and 32px tall — so ' +
      'there is no gap to beat, only a row: the trailing space must exceed a whole row, ' +
      'which the assertion below states directly.',
  },
  {
    listed: '.br-view',
    own: '.br-view',
    sheet: 'src/pages/editor/brief/brief.css',
    gapRule: '.br-fields',
  },
  {
    listed: '.pk-view',
    own: '.pk-view',
    sheet: 'src/pages/editor/packaging/packaging.css',
    gapRule: '.pk-fields',
  },
  {
    listed: '.dl-view',
    own: '.dl-view',
    sheet: 'src/pages/editor/deliverables/deliverables.css',
    note:
      'Deliverables is a page of unlike sections rather than one rhythmic list, so it ' +
      'has no single top-level gap to compare against; what it shares with the family ' +
      'is the padding rule, which is asserted for it like every other member.',
  },
  {
    listed: '.tr-view',
    own: '.tr-view',
    sheet: 'src/pages/editor/transcripts/transcripts.css',
    gapRule: '.tr-view',
  },
  {
    listed: '.mr-view',
    own: '.mr-view',
    sheet: 'src/pages/editor/materials/materials.css',
    gapRule: '.mr-view',
  },
]

/**
 * Scrolling surfaces deliberately OUTSIDE the rule, each with the reason it is out.
 * Omitting a surface is not an option: the completeness test below fails on a project
 * view that is in neither list.
 */
const EXCEPTIONS: Record<string, string> = {
  '.pb-view':
    'File ▸ Hand off. Its action bar is `position: sticky` and owns the block-end edge ' +
    '(ADR 0050); it already sets `padding-block-end: 0` and reserves its own ' +
    '`scroll-padding-block-end`. A trailing space here would open a gap UNDER a pinned bar.',
}

/* ── the rule itself ──────────────────────────────────────────────────────────── */

describe('the scrollport rule is declared once, in one place', () => {
  it('states both halves — no block-end padding, and a trailing space on the last child', () => {
    expect(SCROLLPORT).toMatch(/padding-block-end:\s*0/)
    expect(SCROLLPORT).toMatch(/>\s*:last-child\s*\{\s*margin-block-end:\s*var\(--w-space-12\)/)
  })

  it('applies to exactly the surfaces the table names, in both halves', () => {
    // Bracket-COUNTED rather than matched with a non-greedy regex: one entry on the list
    // is `.ed-tabpanel:not(.is-flush)`, and `[\s\S]*?\)` would end inside its `:not(`
    // and silently check a third of the list. (`menubar.test.ts` reads `scrollbars.css`
    // that way and gets away with it only because that list holds no functional
    // selectors; a comment there says so, and now so does the sheet.)
    const lists = [...SCROLLPORT.matchAll(/:is\(/g)].map((match) => {
      let depth = 1
      let index = match.index + match[0].length
      const start = index
      while (depth > 0 && index < SCROLLPORT.length) {
        if (SCROLLPORT[index] === '(') depth += 1
        else if (SCROLLPORT[index] === ')') depth -= 1
        index += 1
      }
      return SCROLLPORT.slice(start, index - 1)
        .split(',')
        .map((one) => one.trim())
        .filter(Boolean)
    })
    // One `:is()` for each half. Neither may quietly drift from the other.
    expect(lists).toHaveLength(2)
    const expected = SCROLLPORTS.map((port) => port.listed)
    for (const list of lists) expect(list).toEqual(expected)
  })

  it('is imported app-wide, beside the scrollbar convention it is a sibling of', () => {
    expect(read('src/app/styles.css')).toContain("@import './scrollport.css'")
  })

  it('paints nothing — no gradient, no scroll shadow, no fade (the research said so)', () => {
    // `the-fold-and-scroll-cues.md`: the fade is a widely-implemented TECHNIQUE that no
    // design system publishes as a RULE. The cue here is layout, and stays layout.
    for (const invented of ['linear-gradient', 'background-attachment', 'box-shadow', 'mask-image']) {
      expect(SCROLLPORT).not.toContain(invented)
    }
  })
})

describe('every scrollport reserves no block-end padding of its own', () => {
  it.each(SCROLLPORTS)('$own does not take back what the rule states', (port) => {
    const rule = declarationsIn(strip(read(port.sheet)), port.own)
    expect(Object.keys(rule).length).toBeGreaterThan(0)
    // `scrollport.css` is imported from `app/styles.css`, i.e. BEFORE every scoped
    // sheet, so at equal specificity a scoped `padding` here would silently win. The
    // fix is that no scoped sheet states one, and this is what holds that.
    expect(rule['padding-block-end']).toBeUndefined()
    expect(rule['padding-block']).toBeUndefined()
    expect(rule['padding']).toBeUndefined()
    // It still has to be padded on the other three sides, or the rule has been "obeyed"
    // by deleting the panel's inset instead of moving it.
    expect(rule['padding-inline'] ?? rule['padding-inline-start']).toBeDefined()
  })
})

describe('the end of the content is spaced unlike the middle of it', () => {
  const trailing = pixels(
    /margin-block-end:\s*(var\(--w-space-\w+\))/.exec(SCROLLPORT)?.[1] ?? '',
  )

  it.each(SCROLLPORTS.filter((port) => port.gapRule))(
    '$own: the trailing space beats its own $gapRule gap',
    (port) => {
      const gap = declarationsIn(strip(read(port.sheet)), port.gapRule as string)['gap']
      expect(gap).toBeDefined()
      // STRICTLY larger. Equal is the defect this whole file exists for: measured before
      // the fix, the Inspector's blank-at-the-true-end and its gap-between-cards were
      // both 16px, and the Brief's were both 24px — pixel-identical, so the true bottom
      // and a mid-scroll fold looked the same.
      expect(trailing).toBeGreaterThan(pixels(gap as string))
    },
  )

  it('the tree: the trailing space is more than a whole row of blank', () => {
    // Rows are contiguous (0px between them), so the thing that could be mistaken for
    // the end is a row-sized piece of blank. Row height measured at 32px: 4px of block
    // padding each side plus a 14px/1.6 line.
    const row = declarationsIn(strip(read('src/pages/editor/projectTree.css')), '.pt-row')
    const rowHeight = pixels(row['padding-block'] as string) * 2 + Math.round(14 * 1.6)
    expect(trailing).toBeGreaterThan(rowHeight)
  })
})

describe('nothing scrolls in this studio without an answer to the fold', () => {
  /** Every `.xx-view` root in the editor's stylesheets that declares `overflow: auto`. */
  function scrollingProjectViews(): { selector: string; sheet: string }[] {
    const found: { selector: string; sheet: string }[] = []
    const root = resolve(process.cwd(), 'src/pages/editor')
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry)
        if (statSync(path).isDirectory()) walk(path)
        else if (entry.endsWith('.css')) {
          const css = strip(readFileSync(path, 'utf8'))
          for (const [, selectors = '', body = ''] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
            const selector = selectors.trim()
            if (!/^\.[a-z]{2}-view$/.test(selector)) continue
            if (!/overflow:\s*auto/.test(body)) continue
            found.push({ selector, sheet: relative(process.cwd(), path) })
          }
        }
      }
    }
    walk(root)
    return found
  }

  it('every scrolling project view is either in the rule or has a written exception', () => {
    const listed = new Set(SCROLLPORTS.map((port) => port.listed))
    const unanswered = scrollingProjectViews().filter(
      (view) => !listed.has(view.selector) && !(view.selector in EXCEPTIONS),
    )
    expect(
      unanswered,
      `these scroll but say nothing at the fold — add them to scrollport.css, or write ` +
        `their exception into EXCEPTIONS with the reason:\n` +
        unanswered.map((view) => `  ${view.selector}  (${view.sheet})`).join('\n'),
    ).toEqual([])
  })

  it('found the views at all, so an empty pass cannot be mistaken for a green one', () => {
    expect(scrollingProjectViews().length).toBeGreaterThanOrEqual(5)
  })

  it('each exception still says why, in words', () => {
    for (const [selector, reason] of Object.entries(EXCEPTIONS)) {
      expect(reason.length, `${selector} needs a reason, not a blank`).toBeGreaterThan(40)
    }
  })
})

/* ── the Transcripts view, made a citizen ─────────────────────────────────────── */

describe('the Transcripts view scrolls like every other project view (C-047, member 4)', () => {
  const TRANSCRIPTS = strip(read('src/pages/editor/transcripts/transcripts.css'))
  const view = declarationsIn(TRANSCRIPTS, '.tr-view')

  it('scrolls at all — the defect was that it did not, and nothing above it does either', () => {
    // Measured before the fix at 1280×720 with both transcripts EMPTY: scrollHeight
    // 1293px inside a 590px stage, `overflow: visible`, and `.ed-project-stage`,
    // `.ed-body` visible with `.ed-root` hidden above them. 703px unreachable.
    expect(view['overflow']).toBe('auto')
    expect(view['min-block-size']).toBe('0')
    expect(view['min-inline-size']).toBe('0')
  })

  it('wears the same page surface, padding and query container as its siblings', () => {
    for (const sibling of [
      'src/pages/editor/brief/brief.css',
      'src/pages/editor/packaging/packaging.css',
      'src/pages/editor/deliverables/deliverables.css',
    ]) {
      const selector = /\.(?:br|pk|dl)-view/.exec(read(sibling))?.[0] as string
      const rule = declarationsIn(strip(read(sibling)), selector)
      expect(view['background-color']).toBe(rule['background-color'])
      expect(view['container-type']).toBe(rule['container-type'])
    }
    expect(view['padding-block-start']).toBeDefined()
    expect(view['padding-inline']).toBeDefined()
  })

  it('caps the reading measure on its CONTENT, never on the scrollport', () => {
    // A scrollport capped at 56rem leaves the rest of the stage as bare, unclickable
    // background — the `.mr-view > *` precedent puts the measure on the children.
    expect(view['max-inline-size']).toBeUndefined()
    expect(declarationsIn(TRANSCRIPTS, '.tr-view > *')['max-inline-size']).toBe('56rem')
  })

  it('joins the app-wide quiet-scrollbar lists, both of them, now that it is a scroller', () => {
    // Same check `menubar.test.ts` makes for `.ed-menubar`, and for the same reason: a
    // name in only one of the two lists is either permanently invisible or never revealed.
    const blocks = [...SCROLLBARS.matchAll(/\.ed-ms-scroll,[\s\S]*?\)/g)].map((m) => m[0])
    expect(blocks).toHaveLength(2)
    for (const block of blocks) {
      expect(block).toMatch(/\.tr-view\b/)
      expect(block).toMatch(/\.tr-text\b/)
    }
  })
})
