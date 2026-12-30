import { readdirSync, readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import ts from 'typescript'

// It reads the whole source tree, as `languageOfParts.test.ts` beside it does.
vi.setConfig({ testTimeout: 60_000 })

/**
 * THE OLD WAYS THAT BROKE ARABIC, WHICH MAY NOT BE WRITTEN AGAIN (ADR 0243, "What holds it").
 *
 * Each law is one cause of the Arabic faults found on 2026-12-29: 75 of 151 places had one, and each
 * cause had been mended in some places and written again in others. A law reads every file of the
 * studio's source for the old way, names the file, the line and what to write in its place. `KEPT`
 * holds the few places where it is right, each with its reason; a row with nothing left to keep fails.
 *
 * What stands in a stylesheet is held by `arabicStyles.test.ts`.
 */
interface Law {
  name: string
  instead: string
  /** What of this node breaks the law, or null. */
  broken: (node: ts.Node) => string | null
  kept: readonly { path: string; has: string; why: string }[]
}

const tagOf = (node: ts.Node): string | null => (ts.isJsxElement(node) ? node.openingElement.tagName.getText() : ts.isJsxSelfClosingElement(node) ? node.tagName.getText() : null)
const attributeOf = (node: ts.JsxElement | ts.JsxSelfClosingElement, name: string) =>
  (ts.isJsxElement(node) ? node.openingElement : node).attributes.properties.find((one): one is ts.JsxAttribute => ts.isJsxAttribute(one) && one.name.getText() === name)
const drawn = (node: ts.JsxElement | ts.JsxFragment) => node.children.filter((child) => !(ts.isJsxText(child) && child.text.trim() === '') && !(ts.isJsxExpression(child) && !child.expression))
const calls = (node: ts.Node, names: RegExp): boolean => ts.isCallExpression(node) && names.test(node.expression.getText().split('.').at(-1)!)
/** What sets a name apart in a sentence, and what already has none of the writer's words in it. */
const APART = /^(isolateAuto|isolateLtr|isolateNoticeText|quoted|listed|apart|chromeCount|toNumerals|when|dayShort)$/
/** Said to a screen reader and not drawn, where one word's direction moves no other. */
const heardOnly = (node: ts.Node): boolean => {
  for (let up = node.parent; up; up = up.parent) {
    if (ts.isJsxAttribute(up)) return /^(aria-.*|label|title|alt|key|className|placeholder|id|value)$/.test(up.name.getText()) && up.name.getText() !== 'title'
    if (ts.isJsxElement(up) || ts.isBlock(up)) return false
  }
  return false
}

/** Put straight into markup, and not through a part or a function that sets the names in it apart. */
const isShownBare = (node: ts.Node): boolean => {
  for (let up = node.parent, from = node; up; from = up, up = up.parent) {
    if (ts.isCallExpression(up) && up.expression !== from) return !/^(quotesApart|factsLine|withPathSeparators)$/.test(up.expression.getText()) && /^(filter|map)$/.test(up.expression.getText().split('.').at(-1)!) && isShownBare(up)
    if (ts.isJsxExpression(up)) return ts.isJsxElement(up.parent) || ts.isJsxFragment(up.parent)
    if (ts.isJsxAttribute(up) || ts.isStatement(up) || ts.isPropertyAssignment(up) || ts.isArrowFunction(up)) return false
  }
  return false
}

const LAWS: readonly Law[] = [
  {
    name: 'a line of the writer’s words is a box with a direction of its own (point 8)',
    instead: '<Words as="p" className="…">{text}</Words>. A <Bidi> alone in a box keeps the letters in order and leaves the box at the left; a table’s cell takes dir={sideOf(the column)}',
    broken: (node) => {
      if (!ts.isJsxElement(node) || !/^[a-z]/.test(tagOf(node)!) || attributeOf(node, 'dir')) return null
      // A name in a row that has a side of its own (`dir={sideOf(…)}`) stands on the row's.
      for (let up = node.parent; ts.isJsxElement(up) || ts.isJsxExpression(up); up = up.parent) if (ts.isJsxElement(up) && attributeOf(up, 'dir')) return null
      const [only, ...more] = drawn(node)
      return only && more.length === 0 && tagOf(only) === 'Bidi' ? `<${tagOf(node)}> holds one <Bidi> and nothing else` : null
    },
    kept: [
      { path: 'publish/PublishView.tsx', has: '<p>', why: 'The project’s name under the page’s own heading, on the heading’s side (point 8).' },
    ],
  },
  {
    name: 'a box for a number takes the Arabic figures (point 10)',
    instead: '<NumberField> of shared/NumberField.tsx: the browser’s own number box answers nothing to ٢٥',
    broken: (node) => {
      const type = ts.isJsxSelfClosingElement(node) || ts.isJsxElement(node) ? attributeOf(node, 'type') : undefined
      return type?.initializer?.getText() === '"number"' ? 'type="number"' : ts.isPropertyAssignment(node) && node.name.getText() === 'type' && node.initializer.getText() === "'number'" && /inputMode/.test(node.parent.getText()) ? "type: 'number'" : null
    },
    kept: [],
  },
  {
    name: 'the writer’s words are looked for as Find looks for them (point 9)',
    instead: 'holdsTyped or sameName of shared/words.ts, or findSearchSpans where the place found is drawn',
    broken: (node) =>
      ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && /^(includes|indexOf|startsWith)$/.test(node.expression.name.text) && ts.isCallExpression(node.expression.expression) && /^to(Locale)?LowerCase$/.test(node.expression.expression.expression.getText().split('.').at(-1)!)
        ? node.getText()
        : ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken && [node.left, node.right].every((side) => calls(side, /^to(Locale)?LowerCase$/))
          ? node.getText()
          : null,
    kept: [
      { path: 'app/commands.ts', has: 'event.key.toLowerCase()', why: 'The keyboard’s own name of a key.' },
      { path: 'sharing/askToShare.ts', has: 'address.toLowerCase()', why: 'Two email addresses, which hold no Arabic.' },
      { path: 'account/AccountWindow.tsx', has: 'email.toLowerCase()', why: 'Two email addresses, which hold no Arabic.' },
      { path: 'editor/MentionField.tsx', has: 'person.email.toLowerCase()', why: 'Two email addresses, which hold no Arabic.' },
      { path: 'shared/importDocx.ts', has: 'toLowerCase()', why: 'Two colours of a Word file, in hexadecimal.' },
    ],
  },
  {
    name: 'an alphabetical order is the language’s own (point 9)',
    instead: 'alphabetical(all the texts) of shared/words.ts',
    // A day or an id is no text: its letters are in order in every language.
    broken: (node) => ((calls(node, /^localeCompare$/) && !/At(Of)?\b|[iI]d\b|^written/.test(node.getText())) || (ts.isNewExpression(node) && node.expression.getText() === 'Intl.Collator') ? node.getText() : null),
    kept: [
      { path: 'library/projectsView.ts', has: 'right.localeCompare(left)', why: 'Two moments, as they are kept: the last worked on first.' },
    ],
  },
  {
    name: 'names in a row each stand apart (point 6)',
    instead: 'apart(names) of shared/words.ts',
    broken: (node) => {
      if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression) || node.expression.name.text !== 'join') return null
      const between = node.arguments[0]
      return between && ts.isStringLiteral(between) && (/^[,;،؛] $| and $/.test(between.text) || (/^ · $/.test(between.text) && isShownBare(node))) && !heardOnly(node) ? node.getText() : null
    },
    kept: [
      { path: 'session/StudioProvider.tsx', has: 'isolateNoticeText', why: 'Each name is set apart by isolateNoticeText before it is joined.' },
      { path: 'session/detachedRecords.ts', has: 'join(', why: 'Counted kinds of note in the studio’s own words.' },
      { path: 'answers/bringHome.ts', has: 'said.join', why: 'Counts in the studio’s own words.' },
      { path: 'answers/inBrackets.ts', has: 'isolateAuto(one)', why: 'Each stands in its own marks and is set apart there.' },
      { path: 'calendar/postsToApprove.ts', has: 'what.join', why: 'What changed, in the studio’s own words.' },
      { path: 'calendar/slidesFile.ts', has: 'in ${language}', why: 'Counts, in the studio’s own words.' },
      { path: 'catchUp/catchUpWords.ts', has: 'all.slice(0, -1)', why: 'Set apart in the line over it: the last name takes “and”.' },
      { path: 'find/shared.tsx', has: '[where, row, by]', why: 'Copied to paste somewhere else, where a mark that cannot be seen is a fault.' },
      { path: 'find/useKnown.ts', has: 'isolateAuto(', why: 'Each stands in its own marks and is set apart there.' },
      { path: 'editor/findingsModel.ts', has: 'join(', why: 'The names of the studio’s own checks.' },
      { path: 'gigs/NightsCard.tsx', has: 'join(', why: 'Days and marks in the studio’s own words.' },
      { path: 'packaging/CharacterCount.tsx', has: 'counts.map', why: 'Counts, in the studio’s own words.' },
      { path: 'publish/Handing.tsx', has: 'join(', why: 'A day and an hour, and counts, in the studio’s own words.' },
      { path: 'terms/termActs.tsx', has: '[...facts]', why: 'Drawn with quotesApart where it is returned.' },
      { path: 'help/helpContent.ts', has: 'sources', why: 'The studio’s own names of its document types.' },
      { path: 'share/ShareWindow.tsx', has: 'invite.join', why: 'Email addresses put back in a field.' },
      { path: 'share/limits.tsx', has: 'keptForAll', why: 'A count and the studio’s own names of what is kept.' },
      { path: 'shared/accessibleName.ts', has: 'button', why: 'A selector, which nobody reads.' },
    ],
  },
  {
    name: 'a name in quotation marks in a sentence stands apart (point 6)',
    instead: '“${isolateAuto(name)}” in a string, “<Bidi>{name}</Bidi>” in an element',
    broken: (node) => {
      if (ts.isTemplateSpan(node)) {
        const spans = (node.parent).templateSpans
        const at = spans.indexOf(node)
        const before = at === 0 ? (node.parent).head.text : spans[at - 1]!.literal.text
        // The words of the line and nothing else are the line's own box's. A label, a notice and a row are
        // drawn with quotesApart (`saidApart.test.tsx`), so what is left is a sentence put straight into markup.
        return /[“«"]$/.test(before) && isShownBare(node.parent) && !(spans.length === 1 && before.length === 1 && node.literal.text.length === 1) && !calls(node.expression, APART) ? `${before.slice(-12)}\${${node.expression.getText()}}` : null
      }
      if (!ts.isJsxExpression(node) || !node.expression || !ts.isJsxElement(node.parent)) return null
      const beside = node.parent.children
      const before = beside[beside.indexOf(node) - 1]
      const words = drawn(node.parent)
      return before && ts.isJsxText(before) && /[“«"]$/.test(before.text) && !(words.length === 3 && words.every((one) => one === node || /^\s*[“”«»]\s*$/.test(one.getText()))) && !calls(node.expression, APART) ? `“${node.getText()}` : null
    },
    kept: [
      { path: 'canvas/AtMenu.tsx', has: 'open.char', why: 'The one sign typed, @ or #.' },
    ],
  },
  {
    name: 'what a check or a file says is a sentence of the studio’s (point 6)',
    instead: '{quotesApart(finding.message)}, with outsideQuotes(finding.message) for the side of its line',
    broken: (node) => (ts.isJsxExpression(node) && node.expression && (ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent)) && /\.message$/.test(node.expression.getText()) ? node.getText() : null),
    kept: [],
  },
  {
    name: 'a name in a sentence stands apart (point 6)',
    instead: 'Paid off in <Bidi>{name}</Bidi>',
    broken: (node) => {
      if (!ts.isJsxExpression(node) || !node.expression || !(ts.isJsxElement(node.parent) || ts.isJsxFragment(node.parent)) || heardOnly(node)) return null
      const beside = node.parent.children
      const at = beside.indexOf(node)
      const words = [beside[at - 1], beside[at + 1]].some((one) => one && ts.isJsxText(one) && /\p{L}{2}/u.test(one.text))
      const said = node.expression.getText()
      return words && (/^[\w.!?]*(title|name|text|label)$/i.test(said) || /^\w*(name|title|label)\(/i.test(said)) ? `{${said}} in ${node.parent.getText()}` : null
    },
    kept: [
      { path: 'editor/FindingsPanel.tsx', has: '{screenNoteKindLabel(note.kind)}', why: 'The studio’s own name of a kind of note.' },
      { path: 'deliverables/DeliverablesView.tsx', has: '{languageName}', why: 'The studio’s own name of a language.' },
      { path: 'packaging/PackagingView.tsx', has: '{showing.label}', why: 'The studio’s own name of a title kept beside another.' },
    ],
  },
  {
    name: 'words are cut at the end of a word, by whole letters (point 3)',
    instead: 'cutAtWord(text, most) of @katib/core: a vowel mark is no letter, and an Arabic word cut in two reads as another',
    broken: (node) => {
      if (!ts.isTemplateSpan(node) || !node.literal.text.startsWith('…')) return null
      const end = ts.isCallExpression(node.expression) && /^trim(End)?$/.test(node.expression.expression.getText().split('.').at(-1)!) ? (node.expression.expression as ts.PropertyAccessExpression).expression : node.expression
      return calls(end, /^(slice|substring|substr)$/) ? node.expression.getText() : null
    },
    kept: [
      { path: 'editor/exactQuotes.tsx', has: 'lastIndexOf', why: 'It is cut at the space before.' },
      { path: 'core/src/searchNormalization.ts', has: 'past.index', why: 'The one way itself.' },
    ],
  },
  {
    name: 'a field goes the way of the words typed in it (point 8)',
    instead: '{...fieldDir(value)}: without it the browser’s own ✖ stands on the first letter, and a long line is cut at the wrong end',
    broken: (node) => {
      if ((!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) || !/^(input|textarea)$/.test(node.tagName.getText())) return null
      const said = node.attributes.getText()
      return /\bfieldDir\(|\bdir=|\{\.\.\.|\btype="(?!text|search)/.test(said) || (node.tagName.getText() === 'input' && /\btype=\{/.test(said)) ? null : said
    },
    kept: [
      { path: 'account/AccountWindow.tsx', has: 'Delete account', why: 'The studio’s own two words, typed to delete the account.' },
      { path: 'account/EmailCodeStep.tsx', has: 'one-time-code', why: 'The six figures of a code.' },
      { path: 'share/ShareWindow.tsx', has: 'inputMode="email"', why: 'Email addresses, which hold no Arabic.' },
      { path: 'phone/commentsSheet.tsx', has: 'aria-disabled', why: 'A box nothing can be typed in.' },
    ],
  },
  {
    name: 'an empty box goes the way of the words in it (point 6)',
    instead: '{...fieldDir(value, placeholder)}: an Arabic example in an empty box starts at the right',
    broken: (node) => {
      if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return null
      const of = (name: string) => node.attributes.properties.find((one): one is ts.JsxAttribute => ts.isJsxAttribute(one) && one.name.getText() === name)
      const example = of('placeholder')?.initializer
      const side = node.attributes.properties.find((one) => ts.isJsxSpreadAttribute(one) && calls(one.expression, /^fieldDir$/))
      return example && ts.isJsxExpression(example) && side && ((side as ts.JsxSpreadAttribute).expression as ts.CallExpression).arguments.length === 1 ? `placeholder=${example.getText()} with ${side.getText()}` : null
    },
    kept: [],
  },
  {
    name: 'an example is given to fieldDir as one, and not as words typed (point 6)',
    instead: 'fieldDir(value, example): given as typed, the field never asks which way it runs',
    broken: (node) => (calls(node, /^fieldDir$/) && /\|\|/.test((node as ts.CallExpression).arguments[0]!.getText()) ? node.getText() : null),
    kept: [],
  },
  {
    name: 'a tanween stands on the letter before its alef',
    instead: '«أولًا»: the studio spells it one way',
    broken: (node) => ((ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) && node.text.includes('\u0627\u064B') ? node.text : null),
    kept: [],
  },
]

const root = resolve(process.cwd(), '../..')
const files = (dir: string): string[] =>
  readdirSync(resolve(root, dir), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(`${dir}/${entry.name}`) : /\.tsx?$/.test(entry.name) && !/\.(test|spec|proof)\.|\.d\.ts$|\/(words\.ts)$/.test(`/${entry.name}`) ? [`${dir}/${entry.name}`] : [],
  )

function read(path: string, text = readFileSync(resolve(root, path), 'utf8')) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const found: { law: Law; path: string; line: number; what: string }[] = []
  const walk = (node: ts.Node): void => {
    for (const law of LAWS) {
      const what = law.broken(node)
      if (what !== null) found.push({ law, path, line: source.getLineAndCharacterOfPosition(node.getStart()).line + 1, what: what.replace(/\s+/g, ' ').slice(0, 170) })
    }
    ts.forEachChild(node, walk)
  }
  walk(source)
  return found
}

/** The functions of other files that make such a sentence, found first. */
const makers = new Set<string>()
/** A sentence with a name in quotation marks, bare: a string made here, whichever branch makes it. */
const quoting = (node: ts.Node | undefined): boolean => {
  if (!node) return false
  if (ts.isParenthesizedExpression(node)) return quoting(node.expression)
  if (ts.isConditionalExpression(node)) return quoting(node.whenTrue) || quoting(node.whenFalse)
  if (ts.isBinaryExpression(node)) return quoting(node.left) || quoting(node.right)
  if (ts.isCallExpression(node)) return ts.isIdentifier(node.expression) && makers.has(node.expression.text)
  // The words in their marks and nothing else are the line's own box's.
  return ts.isTemplateExpression(node) && !/^`[“«]\$\{[^{}]*\}[”»]`$/.test(node.getText()) && (/[“«"]\$\{(?!isolate|quoted|apart|beside)/.test(node.getText()) || (/ · /.test(node.getText()) && node.templateSpans.some(({ expression }) => /(title|name|label|Title|Name|Label)\b/.test(expression.getText()) && !calls(expression, APART))) || node.templateSpans.some((span) => quoting(span.expression)))
}
const returned = (node: ts.FunctionLikeDeclaration): boolean => {
  if (node.body && !ts.isBlock(node.body)) return quoting(node.body)
  const walk = (inner: ts.Node): boolean => (ts.isReturnStatement(inner) ? quoting(inner.expression) : !ts.isFunctionLike(inner) && Boolean(ts.forEachChild(inner, (child) => walk(child) || undefined)))
  return Boolean(node.body && walk(node.body))
}
/** What holds such a sentence in a file, and the block that knows it by that name. */
function sentencesOf(source: ts.SourceFile): { name: string; called: boolean; within: ts.Node; out: boolean }[] {
  const found: ReturnType<typeof sentencesOf> = []
  const walk = (node: ts.Node, within: ts.Node): void => {
    if (ts.isFunctionDeclaration(node) && node.name && returned(node)) found.push({ name: node.name.text, called: true, within, out: /^export /.test(node.getText()) })
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const made = node.initializer
      if (ts.isArrowFunction(made) ? returned(made) : quoting(made)) found.push({ name: node.name.text, called: ts.isArrowFunction(made), within, out: /^export /.test(node.parent.parent.getText()) })
    }
    ts.forEachChild(node, (child) => walk(child, ts.isBlock(node) || ts.isSourceFile(node) ? node : within))
  }
  walk(source, source)
  return found
}
const parsed = (path: string) => ts.createSourceFile(path, readFileSync(resolve(root, path), 'utf8'), ts.ScriptTarget.Latest, true, path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)

describe('a sentence made in one place and drawn in another (point 6)', () => {
  it('is drawn with the name in its quotation marks set apart', () => {
    const sources = files('apps/studio/src').map(parsed)
    for (const source of sources) for (const { name, called, out } of sentencesOf(source)) if (called && out) makers.add(name)
    const all = new Map(sources.map((source) => [source, sentencesOf(source)] as const))
    const bare = sources.filter(({ fileName }) => fileName.endsWith('x')).flatMap((source) => {
      const own = all.get(source)!
      const found: string[] = []
      const walk = (node: ts.Node): void => {
        // The one sign typed, @ or #, is no name.
        if (ts.isTemplateExpression(node) && quoting(node) && isShownBare(node) && !node.getText().includes('open.char')) found.push(`${source.fileName}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}: {${node.getText()}}. Draw it with quotesApart(…), or factsLine(…) where a dot parts it.`)
        if (ts.isIdentifier(node) && !(ts.isPropertyAccessExpression(node.parent) && node.parent.name === node)) {
          const called = ts.isCallExpression(node.parent) && node.parent.expression === node
          const said = called ? node.parent : node
          if (((called && makers.has(node.text)) || own.some((one) => one.name === node.text && one.called === called && node.pos >= one.within.pos && node.end <= one.within.end)) && isShownBare(said)) found.push(`${source.fileName}:${source.getLineAndCharacterOfPosition(node.getStart()).line + 1}: {${node.text}} holds a name in quotation marks. Draw it with quotesApart(…).`)
        }
        ts.forEachChild(node, walk)
      }
      walk(source)
      return found
    })
    expect(bare).toEqual([])
  })
})

const readAll = (dirs: string[]) => dirs.flatMap(files).flatMap((path) => read(relative(root, resolve(root, path))))
/** What core says is put in its order there, and drawn here: of core, only how it cuts words. */
const everywhere = [...readAll(['apps/studio/src', 'packages/ui/src', 'packages/packs/src']), ...readAll(['packages/core/src']).filter(({ law }) => law.name.startsWith('words are cut'))]

describe.each(LAWS)('$name', (law) => {
  const here = everywhere.filter((one) => one.law === law)
  it('is not written the old way', () => {
    expect(here.filter(({ path, what }) => !law.kept.some((row) => path.endsWith(row.path) && what.includes(row.has))).map(({ path, line, what }) => `${path}:${line}: ${what}. Write ${law.instead}.`)).toEqual([])
  })
  it('keeps no row that keeps nothing', () => {
    expect(law.kept.filter((row) => !here.some(({ path, what }) => path.endsWith(row.path) && what.includes(row.has)))).toEqual([])
  })
})
