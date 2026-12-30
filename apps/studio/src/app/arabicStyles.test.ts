import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import ts from 'typescript'

/**
 * WHAT A STYLESHEET MAY NOT SAY TO ARABIC (ADR 0243, "What holds it"). `arabicLaws.test.ts` reads the
 * code for the old ways; this reads every stylesheet of the studio, and names the file, the line and
 * what to write in its place.
 */
interface Rule {
  path: string
  line: number
  selector: string
  body: string
}
const root = resolve(process.cwd(), '../..')
const sheets = (dir: string): string[] =>
  readdirSync(resolve(root, dir), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? sheets(`${dir}/${entry.name}`) : entry.name.endsWith('.css') ? [`${dir}/${entry.name}`] : []))
function rulesOf(path: string): Rule[] {
  const plain = readFileSync(resolve(root, path), 'utf8').replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, ''))
  return [...plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((rule) => ({
    path,
    line: plain.slice(0, rule.index + rule[1]!.length).split('\n').length,
    selector: rule[1]!.trim().replace(/\s+/g, ' '),
    body: rule[2]!,
  }))
}
const all = ['apps/studio/src', 'packages/ui/src'].flatMap(sheets).flatMap(rulesOf)
const base = 'packages/ui/src/base.css'
const say = (rules: Rule[], instead: string) => rules.map(({ path, line, selector }) => `${path}:${line}: ${selector}. ${instead}`)

/** Put at the left whatever language it is in: a label before its value, a name after its mark, an address. */
const AT_THE_LEFT: Record<string, string> = {
  '.phone-choice:not(.phone-choice--below) .phone-choice__label': 'a label, with its value across from it',
  '.w-stamp + .ed-findings-msg[dir]': 'a name after its stamp',
  '.phone-material__address': 'an address',
  '.phone-material__address-field': 'an address',
  '.tv-under': 'the studio’s own line, under an English or an Arabic part',
}

/** Read by its width and never by its letters: a time, a count, a key, an address. */
const FIXED_WIDTH: Record<string, string> = {
  code: 'a piece of code',
  '.cmdk-row-shortcut': 'the keys of a command',
  '.pw-keys-key': 'the keys of a command',
  '.w-kbd': 'a key',
  '.ed-menu-shortcut': 'the keys of a command',
  '.at-menu__shortcut': 'the sign that opens a menu',
  '.library__section-count': 'a count',
  '.ed-findings-chip-count': 'a count',
  '.ed-find-count': 'a count',
  '.pk-count': 'a count against a limit',
  '.pk-fold__marker': 'a count against a limit',
  '.ed-statusbar': 'counts, times and when it was saved',
  '.ed-timeline-held-duration': 'a length',
  '.ed-reels-readout': 'a time',
  '.ed-reels-clock': 'a time',
  '.ed-reels-position': 'a time',
  '.pk-chapter__stamp, .pk-chapter__length': 'a time',
  '.pk-thumb__badge': 'a length',
  '.dl-short__clock': 'a time',
  '.dl-sframe__badge': 'a length',
}

describe('letters whole and joined (point 3)', () => {
  it('one line is cut at its end, and not above and under its letters', () => {
    expect(say(all.filter(({ body }) => /text-overflow:\s*ellipsis/.test(body) && /overflow(-y|-block)?:\s*(hidden|clip)/.test(body)), 'Write overflow-x: clip; min-inline-size: 0: `overflow: hidden` takes the dots of «ي» and the hamza of «أ».')).toEqual([])
  })

  it('one line is cut with each name and number of the other language whole', () => {
    expect(say(all.filter(({ body }) => /text-overflow:\s*ellipsis/.test(body) && !/--w-run:\s*inline-block/.test(body) && !/display:\s*var\(--w-run/.test(body)), 'Write --w-run: inline-block; beside it: the browser cuts an Arabic line at its left edge, where an English word begins, and «Riyadh» is left as "adh…".')).toEqual([])
    expect(say(all.filter(({ body }) => /--w-run:\s*inline-block/.test(body) && !/text-overflow:\s*ellipsis/.test(body)), 'It is for a line that is cut.')).toEqual([])
    // The box that is cut to several lines breaks between words, and Safari ends one that holds such a piece in "…" when nothing was cut.
    expect(all.find(({ selector }) => selector === '.w-cut.w-cut')!.body).toMatch(/--w-run:\s*inline;/)
    // One rule draws the pieces: whole, or cut at its own end where the line has no room for it.
    const [piece, ...more] = all.filter(({ body }) => /display:\s*var\(--w-run/.test(body))
    expect(more).toEqual([])
    expect(piece!.selector).toMatch(/^:where\(\.w-run, .*bdi:dir\(rtl\).*bdi:dir\(ltr\)\)$/)
    expect(piece!.body).toMatch(/max-inline-size:\s*max\(50%/)
  })

  it('and the element that is cut draws its words so', () => {
    const cut = new Set(all.filter(({ body }) => /--w-run:\s*inline-block/.test(body)).flatMap(({ selector }) => selector.split(',').flatMap((one) => one.trim().match(/\.([\w-]+)[^\s>+~.]*$/)?.[1] ?? [])))
    expect(cut.size).toBeGreaterThan(80)
    const src = resolve(root, 'apps/studio/src')
    const bare = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((path) => path.endsWith('.tsx') && !path.includes('.test.')).flatMap((path) => {
      const source = ts.createSourceFile(path, readFileSync(resolve(src, path), 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
      const found: string[] = []
      const walk = (node: ts.Node, ways: string[], cutHere: boolean): void => {
        if (ts.isJsxElement(node)) {
          const opening = node.openingElement
          const said = opening.attributes.properties.flatMap((one) => (ts.isJsxSpreadAttribute(one) ? [...one.expression.getText().matchAll(/\b(?:autoDir|ownDirection)\(([^()]*(?:\([^()]*\))*[^()]*)\)/g)].map((call) => call[1]!) : []))
          const named = opening.attributes.properties.find((one) => ts.isJsxAttribute(one) && one.name.getText() === 'className')?.getText() ?? ''
          const here = !/\bw-cut\b/.test(named) && (cutHere || (named.match(/[\w-]+/g) ?? []).some((one) => cut.has(one)))
          // <Words> and <Bidi> draw theirs so themselves.
          if (!/^(Words|Bidi)$/.test(opening.tagName.getText())) for (const child of node.children) walk(child, [...ways, ...said], here)
          return
        }
        if (ts.isJsxExpression(node) && node.expression) {
          const text = node.expression.getText()
          if (cutHere && ways.some((way) => way === text || way.split(/ \?\? | \|\| /).includes(text))) found.push(`${path}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}: {${text}}. Draw it with whole(…), or make its element a <Words>.`)
        }
        ts.forEachChild(node, (child) => walk(child, ways, cutHere))
      }
      walk(source, [], false)
      return found
    })
    expect(bare).toEqual([])
  })

  it('two lines or more are cut by the one rule, whose Arabic line is as tall as its letters', () => {
    const cuts = all.filter(({ body }) => /line-clamp/.test(body))
    expect(readdirSync(resolve(root, 'apps/studio/src'), { recursive: true, encoding: 'utf8' }).filter((path) => /\.tsx?$/.test(path) && !path.includes('.test.') && readFileSync(resolve(root, 'apps/studio/src', path), 'utf8').includes('LineClamp')), 'Put className="w-cut" on it.').toEqual([])
    expect(say(cuts.filter(({ path }) => path !== base), 'Put className="w-cut" on it, and --lines where they are not two.')).toEqual([])
    expect(cuts).toHaveLength(1)
    const tall = all.find(({ selector, body }) => /\.w-cut\b.*:lang\(ar\)/.test(selector) && body.includes('var(--w-leading-cut)'))
    // Everything the one rule cuts has the tall line.
    for (const cut of cuts[0]!.selector.split(', ').map((one) => one.match(/\.[\w-]+$/)![0])) expect(tall!.selector).toContain(cut)
    // An English line with an Arabic name in it has it too.
    expect(tall!.selector).toContain(':has(:lang(ar))')
  })

  it('words with a wash and a line under it keep the line to their own ends, by the one rule', () => {
    const lined = all.filter(({ body }) => /background/.test(body) && /box-shadow:\s*inset 0 -\dpx 0 var\(--w-(accent-nile|comment-edge)\)/.test(body))
    const kept = all.find(({ path, body }) => path === base && /[^-]box-decoration-break:\s*clone/.test(body))!.selector.split(/,\s*/)
    expect(say(lined.filter(({ selector }) => selector.split(/,\s*/).some((one) => !kept.includes(one))), 'Add its class to the rule of base.css.')).toEqual([])
    expect(lined.flatMap(({ selector }) => selector.split(/,\s*/)).sort()).toEqual([...kept].sort())
    // Round an Arabic run with figures in it Firefox draws an outline in pieces.
    expect(say(all.filter(({ path, body, selector }) => path.endsWith('canvas/marks.css') && /outline:\s*\d/.test(body) && !/focus/.test(selector)), 'Give the marked words a border.')).toEqual([])
  })

  it('words lit in a line have the colour over a tanween, by the one rule', () => {
    const lit = all.filter(({ selector, body }) => /-lit(,|$)/.test(selector) && /background/.test(body))
    expect(say(lit.filter(({ path }) => path !== base), 'Add its class to the rule of base.css.')).toEqual([])
    expect(lit.map(({ body }) => /padding: 2px 2px 0/.test(body))).toEqual([true])
  })

  it('spacing is taken off Arabic in one place, over whatever a class says', () => {
    const [rule, ...more] = all.filter(({ selector, body }) => /:lang\(ar\)|\[lang\|?=['"]?ar|dir=['"]?rtl|:dir\(rtl\)/.test(selector) && /letter-spacing|text-transform/.test(body))
    expect(rule?.selector).toBe(':lang(ar)')
    expect(rule?.body).toMatch(/letter-spacing:\s*0 !important/)
    expect(say(more, 'Take it out: `:lang(ar)` in base.css is over every class.')).toEqual([])
    expect(say(all.filter(({ body }) => /letter-spacing:[^;]*!important/.test(body) && !/letter-spacing:\s*0 !important/.test(body)), 'Without !important, or it is over the rule for Arabic.')).toEqual([])
  })
})

describe('a face with Arabic letters (point 3)', () => {
  it('every family the studio sets has one', () => {
    const families = all.flatMap((rule) => [...rule.body.matchAll(/(--w-font-[\w-]+|font-family):\s*([^;]+)/g)].map((found) => ({ rule, name: found[1]!, family: found[2]!.trim() })))
    const tokens = families.filter(({ name }) => name.startsWith('--w-font-'))
    expect(tokens.length).toBeGreaterThan(2)
    expect(say(tokens.filter(({ family }) => !/Arabic/.test(family) && !/^var\(/.test(family)).map(({ rule }) => rule), 'Name an Arabic face of fonts.css after the Latin one.')).toEqual([])
    expect(say(families.filter(({ name, family, rule }) => name === 'font-family' && !/^(var\(--w-font-[\w-]+\)|inherit)|Arabic/.test(family) && !rule.selector.includes('@font-face')).map(({ rule }) => rule), 'Use a --w-font token.')).toEqual([])
  })

  it('fixed width stands on times, counts and keys, and on nothing the writer writes', () => {
    const fixed = all.filter(({ body }) => /font-family:\s*var\(--w-font-mono\)/.test(body))
    expect(say(fixed.filter(({ selector }) => !(selector in FIXED_WIDTH)), 'Use var(--w-font-ui), or give its reason in FIXED_WIDTH if it is a time, a count or a key.')).toEqual([])
    expect(Object.keys(FIXED_WIDTH).filter((selector) => !fixed.some((rule) => rule.selector === selector))).toEqual([])
  })
})

describe('a heading beside its labels (point 3)', () => {
  it('is never narrower than its longest word, and its labels go to a line of their own', () => {
    const of = (selector: string) => all.filter((rule) => rule.path.endsWith('canvas/canvas.css') && rule.selector.split(', ').includes(selector)).map(({ body }) => body).join('')
    expect(of('.pc-heading-line')).toMatch(/flex-wrap:\s*wrap/)
    for (const heading of ['.pc-heading', '.pc-heading-text']) expect(of(heading), heading).toMatch(/min-inline-size:\s*min-content/)
    // A podcast's title is as wide as its words, for the note beside it. Words that asked for 12rem in it
    // left their role's word alone on the line above.
    expect(of('.pc-heading:has(+ .pc-heading-note)')).toMatch(/flex:\s*initial/)
    expect(of('.pc-heading:has(+ .pc-heading-note) > .pc-heading-text')).toMatch(/flex:\s*initial/)
    // On a phone the line is a column, where a basis of 12rem is a height of 192px.
    expect(of('.ed-root--compact .pc-heading-line')).toMatch(/flex-direction:\s*column/)
    expect(of('.ed-root--compact .pc-heading')).toMatch(/flex:\s*none/)
  })
})

describe('a box with a direction of its own (point 8)', () => {
  it('stands at the right by `right`, and has a gap on one side from what it stands beside: its own end is the left', () => {
    const src = resolve(root, 'apps/studio/src')
    const worn = readdirSync(src, { recursive: true, encoding: 'utf8' }).filter((path) => path.endsWith('.tsx') && !path.includes('.test.')).flatMap((path) => [...readFileSync(resolve(src, path), 'utf8').matchAll(/<(?:Words\b|\w+(?=[^<>]*\{\.\.\.autoDir\())[^>]*className=(?:"([^"]*)"|\{cn\(([^)]*)\))/g)].flatMap((found) => (found[1] ?? found[2])!.match(/[\w-]+/g) ?? []))
    expect(worn.length).toBeGreaterThan(200)
    const turns = new Set(worn)
    const wrong = all.filter(({ selector, body }) => /text-align:\s*end|margin-inline-(start|end):\s*(?!0(px)?\s*[;}])[^;\s]/.test(body) && selector.split(',').some((one) => turns.has(one.trim().match(/\.([\w-]+)[^\s>+~]*$/)?.[1]?.replace(/^w-.*/, '') ?? '')))
    expect(say(wrong, 'Write text-align: right, and put the gap on the row it stands in, or on both its sides.')).toEqual([])
  })

  it('is put at the left by nothing that is not named here: a title in a row stays on its own side', () => {
    expect(say(all.filter(({ selector, body }) => /text-align:\s*left/.test(body) && !AT_THE_LEFT[selector]), 'Leave the writer’s words their own side.')).toEqual([])
  })
})
