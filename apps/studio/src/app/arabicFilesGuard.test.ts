import { readdirSync, readFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import ts from 'typescript'

vi.setConfig({ testTimeout: 60_000 })

/**
 * THE OLD WAYS OF WRITING ARABIC IN WHAT LEAVES THE STUDIO, REFUSED (ADR 0243, "What holds it"; the owner,
 * 2026-12-30: "not only fix the arabic but ensure they never happen again").
 *
 * Each row is a cause that put a fault in a file, a page or an email, found in the source by what it looks like
 * there: the sources are parsed, as in `vocabulary.test.ts`, so a comment is never a fault. The failure names
 * the file and the line, and says what to use. `allowed` is each place that has a reason, by how many it has; a
 * number there goes down and never up. What the files then read as is `everyFileInArabic.test.ts`'s.
 */
const ROOT = join(process.cwd(), '../..')
const HANDS_OVER = ['packages/core/src', 'packages/packs/src', 'apps/share/src']
const ALL = [...HANDS_OVER, 'apps/studio/src']

interface Source {
  path: string
  file: ts.SourceFile
}
const sources: Source[] = ALL.flatMap((dir) =>
  readdirSync(join(ROOT, dir), { recursive: true, encoding: 'utf8' })
    .filter((path) => /\.tsx?$/.test(path) && !/\.(test|seed|d)\.|testSupport/.test(path))
    .map((path) => {
      const at = join(ROOT, dir, path)
      return { path: relative(ROOT, at), file: ts.createSourceFile(at, readFileSync(at, 'utf8'), ts.ScriptTarget.Latest, true, at.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS) }
    }),
)

/** The words of a string or a template, a value put in as one `\0`. */
const wordsOf = (node: ts.Node): string | null =>
  ts.isStringLiteralLike(node) ? node.text : ts.isTemplateExpression(node) ? [node.head.text, ...node.templateSpans.map(({ literal }) => literal.text)].join('\0') : null
const isListComma = (node: ts.Node | undefined): boolean => node !== undefined && ts.isStringLiteral(node) && /^[,،;؛]\s*$/.test(node.text)

interface Rule {
  cause: string
  use: string
  /** Where it is looked for; everywhere where nothing is said. */
  in?: readonly string[]
  is: (node: ts.Node) => boolean
  allowed: Readonly<Record<string, readonly [count: number, why: string]>>
}

const AN_ERROR = 'said to whoever builds the studio, with an id in it'
const RULES: readonly Rule[] = [
  {
    cause: 'a Word paragraph with a side of its own: Word turns `left` and `right` round where the paragraph runs from the right',
    use: 'nothing: `bidirectional` alone starts it at the right (`exportDocx.ts`)',
    is: (node) => ts.isPropertyAssignment(node) && /^(alignment|justification)$/.test(node.name.getText()),
    allowed: {},
  },
  {
    cause: 'a Word file made outside the one place that gives a paragraph its way',
    use: '`blocksDocxBytes`, `tableDocxBytes` or `scriptDocxBytes` of `@/shared/exportDocx`',
    is: (node) => (ts.isImportDeclaration(node) && node.moduleSpecifier.getText().slice(1, -1) === 'docx') || (ts.isCallExpression(node) && node.expression.kind === ts.SyntaxKind.ImportKeyword && wordsOf(node.arguments[0]!) === 'docx'),
    allowed: { 'apps/studio/src/shared/exportDocx.ts': [1, 'the one place'] },
  },
  {
    cause: "somebody's words put straight into a quote of the studio's: the quote is English round Arabic, and the sentence loses its order",
    use: '`inQuotes(words)`, or `nameInQuotes(words)` for a name, of `@katib/core/deliveredWords`',
    in: HANDS_OVER,
    // A quote straight before a value: not an attribute's, and not a data file's.
    is: (node) => ts.isTemplateExpression(node) && /[“«]\0|(?:^|[^=\w(,[{:"\0])"\0/.test(wordsOf(node)!),
    allowed: {
      'packages/core/src/deliveredWords.ts': [2, 'the one place'],
      'packages/core/src/checks.ts': [1, 'two numbers, each kept apart by `isolateLtr`'],
      'packages/core/src/compareVersions.ts': [1, AN_ERROR],
      'packages/core/src/csv.ts': [1, "a table's own quotes round a cell"],
      'packages/core/src/deliverables.ts': [20, AN_ERROR],
      'packages/core/src/ktb.ts': [1, AN_ERROR],
      'packages/core/src/sharedProject/orderKey.ts': [1, AN_ERROR],
      'packages/core/src/publish.ts': [5, "a refusal on the studio's own screen, round a word of the studio's in English"],
      'packages/core/src/publishArchive.ts': [2, AN_ERROR],
      'packages/core/src/zip.ts': [1, AN_ERROR],
      'packages/packs/src/deliverables.ts': [2, AN_ERROR],
      'packages/packs/src/projectLanguages.ts': [1, AN_ERROR],
    },
  },
  {
    cause: 'a comma written for a language: a Latin comma stood between Arabic names',
    use: '`listComma(language)` of `@katib/core/listComma`',
    is: (node) => ts.isStringLiteral(node) && /^[،؛]\s*$/.test(node.text),
    allowed: { 'packages/core/src/listComma.ts': [2, 'the one place'], 'packages/core/src/arabicText.ts': [2, 'the signs as they are typed, for the keyboard check'], 'packages/core/src/approvalSheetPage.ts': [1, 'a script that a page carries as its own text, which can import nothing'], 'packages/core/src/postingSheetPage.ts': [1, 'the same'], 'packages/core/src/sheetFollow.ts': [1, 'the same'] },
  },
  {
    cause: 'a list joined with a Latin comma or semicolon in words that may be Arabic',
    use: '`.join(listComma(language))`, or `listSemicolon`',
    in: HANDS_OVER,
    is: (node) => ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'join' && isListComma(node.arguments[0]) && / $/.test((node.arguments[0] as ts.StringLiteral).text),
    allowed: {
      'packages/core/src/markerList.ts': [1, 'the words of one marker put back as they were typed'],
      'packages/core/src/packagingInstrument.ts': [1, 'a sentence of the review, which is in English'],
      'packages/core/src/room.ts': [1, 'a sentence of the review, which is in English'],
      'apps/share/src/pageSecurityHeaders.ts': [1, 'a header, which a browser reads'],
    },
  },
  {
    cause: 'an Arabic count worked out by hand: «من ٢ مستندات»',
    use: '`counted(count, language, forms)` of `@katib/core/listWords`, which asks `Intl.PluralRules`',
    is: (node) => ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PercentToken && node.right.getText() === '100',
    allowed: {
      'packages/core/src/countedNouns.ts': [2, 'the hundreds of a number written in words'],
      'packages/core/src/xlsxRead.ts': [1, "a year's last two digits"],
    },
  },
  {
    cause: 'a file named by hand: a long Arabic name is more bytes than a disk takes, and the file is not made',
    use: '`fileNamed(title, ending)`, or `cutName` for one part of a path (`@katib/core`)',
    is: (node) =>
      ts.isTemplateExpression(node) &&
      /\0[^\0/]*\.(html|csv|txt|docx|md|zip|ktb|ttml|xml|psc)$/.test(wordsOf(node)!) &&
      !(ts.isCallExpression(node.parent) && /^(fileNamed|cutName)$/.test(node.parent.expression.getText())),
    allowed: {
      'packages/core/src/dubbingScript.ts': [1, "a language's own short name (`LANGUAGE_BYTES`), and the packet cuts what it is put in"],
      'packages/core/src/publish.ts': [2, "a language's own short name, and an archive's name, which is cut before its day"],
      'apps/share/src/pagesCore.ts': [1, "a page's id"],
      'apps/studio/src/features/session/campaignTutorial.ts': [1, "the tutorial's own material"],
      'apps/studio/src/pages/account/accountExport.ts': [1, 'cut by `cutName` before its ending'],
    },
  },
  {
    cause: 'two times round an arrow: the arrow points the wrong way in Arabic, and the later time comes first',
    use: "`windowStamp(start, end, language)`, which says «إلى» in the order they are read",
    in: HANDS_OVER,
    is: (node) => /\0\s*[→←–]\s*\0/.test(wordsOf(node) ?? ''),
    allowed: {},
  },
  {
    cause: 'a time, a number or an address whose whole cell or line runs from the left: it stands at the other edge from its head in Arabic',
    use: '`<bdi dir="ltr">` round the words alone',
    in: HANDS_OVER,
    is: (node) => /<(?:td|th|p|h[1-6]|li|dt|dd|div)\b[^>]* dir="(?:ltr|rtl)"/.test(wordsOf(node) ?? ''),
    allowed: { 'apps/share/src/pageBanner.ts': [1, 'the whole banner, which is in Arabic'], 'apps/share/src/signInCodeEmail.ts': [1, "the code by itself, on the edge of the email's language"] },
  },
  {
    cause: 'a fixed-width face with no Arabic face named after it',
    use: '`MONO` of `@katib/core/sheetPage`',
    in: HANDS_OVER,
    is: (node) => /monospace/.test(wordsOf(node) ?? ''),
    allowed: { 'packages/core/src/sheetPage.ts': [1, 'the one place'] },
  },
]

describe('what put a fault in Arabic is not written again', () => {
  it.each(RULES)('$cause', ({ is, use, allowed, in: dirs = ALL }) => {
    const found = new Map<string, string[]>()
    for (const { path, file } of sources) {
      if (!dirs.some((dir) => path.startsWith(`${dir}/`))) continue
      const walk = (node: ts.Node): void => {
        if (is(node)) found.set(path, [...(found.get(path) ?? []), `${path}:${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1}  ${node.getText(file).replace(/\s+/g, ' ').slice(0, 120)}`])
        ts.forEachChild(node, walk)
      }
      walk(file)
    }
    const over = [...found].flatMap(([path, at]) => (at.length > (allowed[path]?.[0] ?? 0) ? at : []))
    expect(over, `Use ${use}`).toEqual([])
    const stale = Object.entries(allowed).filter(([path, [count]]) => (found.get(path)?.length ?? 0) < count).map(([path, [count]]) => `${path}: ${found.get(path)?.length ?? 0} of ${count}`)
    expect(stale, 'fewer than are allowed: lower the number, or take the line off').toEqual([])
  })
})
