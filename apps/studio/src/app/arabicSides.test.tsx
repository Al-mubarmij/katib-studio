import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { startPulse } from '@/pages/editor/pulse'

/**
 * WHAT STANDS AT A SIDE OF ARABIC WORDS AND IS NOT WORDS (ADR 0243, "What holds it"): the bar that
 * flashes on a section, the two arrows beside a month, and what stands with a name on its side.
 */
afterEach(() => vi.restoreAllMocks())

describe('the bar that flashes on a section', () => {
  const flashed = (html: string) => {
    const section = Object.assign(document.createElement('div'), { innerHTML: html })
    document.body.append(section)
    const animate = vi.fn<(frames: Keyframe[]) => Animation>()
    section.animate = animate
    vi.spyOn(window, 'getComputedStyle').mockImplementation((of) => ({ direction: (of as HTMLElement).closest<HTMLElement>('[dir]')?.dir ?? 'ltr', getPropertyValue: (name: string) => (name.endsWith('tint') ? 'pale' : 'red') }) as unknown as CSSStyleDeclaration)
    startPulse(section)
    section.remove()
    return animate.mock.calls[0]![0].map(({ boxShadow }) => boxShadow)
  }
  it('stands where the words begin, at the right of an Arabic section, and off their first letter', () => {
    expect(flashed('<h2 dir="rtl">السوق</h2><p dir="ltr">One</p>')).toEqual(Array(3).fill('4px 0 0 pale, 6px 0 0 red'))
    expect(flashed('<h2 dir="ltr">The market</h2>')).toEqual(Array(3).fill('-4px 0 0 pale, -6px 0 0 red'))
  })
})

describe('the arrows beside a month', () => {
  const root = resolve(process.cwd(), 'src')
  const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((path) => path.endsWith('.tsx') && !path.includes('.test.'))
  const months = files.map((path) => [path, readFileSync(resolve(root, path), 'utf8')] as const).filter(([, text]) => /['"]Previous month['"]/.test(text))
  it.each(months)('%s: they go the way its days run', (_, text) => {
    expect(text, 'the days of an Arabic month run to the left: turn the two icons by `words.rtl`').toMatch(/words\.rtl \? (\[ChevronRightIcon, ChevronLeftIcon\]|-left)/)
  })
  it('there are two, the desk’s and the phone’s', () => expect(months).toHaveLength(2))
})

describe('what stands with a name stands on the name’s side', () => {
  const root = resolve(process.cwd(), 'src')
  /** The boxes that hold a name and the studio's own words about it: each says its side itself. */
  const ONE_SIDE: Readonly<Record<string, number>> = {
    // A project's card in the Library: its name, its menu and the facts under it.
    'project-card': 2,
    // The name of a section over its rows, in the Shot list and the Dubbing script.
    'dl-shot-group__head': 2,
    // A section's name in Shorts view, with its marks.
    'ed-reels-heading': 1,
  }
  const found = new Map<string, string[]>()
  const bare: string[] = []
  for (const path of readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((one) => one.endsWith('.tsx') && !one.includes('.test.'))) {
    const text = readFileSync(resolve(root, path), 'utf8')
    const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    const walk = (node: ts.Node): void => {
      if (ts.isJsxOpeningElement(node)) {
        const of = (name: string) => node.attributes.properties.find((one) => ts.isJsxAttribute(one) && one.name.getText() === name)?.getText()
        const name = Object.keys(ONE_SIDE).find((one) => new RegExp(`["' ]${one}["' ]`).test(of('className') ?? ''))
        if (name) {
          found.set(name, [...(found.get(name) ?? []), path])
          if (!of('dir')) bare.push(`${path}: <${node.tagName.getText()} className="${name}"> has no side. Write dir={directionOfText(the name) ?? undefined}`)
        }
        // A column's head over words the writer typed stands on their side (`sideOf`).
        if (node.tagName.getText() === 'th' && !of('dir') && /columns\.(passage|speaker|visual|source|notes)|heads\.map/.test(node.parent.getText().split('</th>')[0]!)) bare.push(`${path}: a head with no side: ${node.parent.getText().slice(0, 90)}`)
      }
      ts.forEachChild(node, walk)
    }
    walk(source)
  }
  it('each says its side', () => expect(bare).toEqual([]))
  it('and each is where this file thinks it is', () => expect(Object.fromEntries([...found].map(([name, at]) => [name, at.length]))).toEqual(ONE_SIDE))
  it('the time under a take of the hook', () => {
    expect(readFileSync(resolve(root, 'pages/editor/packaging/HookTakes.tsx'), 'utf8')).toContain('className="pk-option__field" dir={directionOfText(take.text)')
  })
  it('the line under what changed since it was approved, and the one over a page that was sent', () => {
    const at = (path: string) => readFileSync(resolve(root, path), 'utf8')
    expect(at('pages/editor/answers/page.ts')).toContain('card.dir = side')
    expect(at('pages/editor/went/wentParts.tsx')).toContain('dir: line.dir, textContent: said')
  })
  const rule = (path: string, selector: string) => { const css = readFileSync(resolve(root, `pages/editor/${path}`), 'utf8'); const at = css.indexOf(`\n${selector} {`); return css.slice(at, css.indexOf('}', at)) }
  it('a caption’s lines fill their row, so each starts at the side of the page', () => {
    expect(rule('deliverables/deliverables.css', '.dl-cue__lines')).toMatch(/flex: 1;/)
  })
  it('a section’s name is in sight in a table wider than its box', () => {
    expect(rule('deliverables/deliverables.css', '.dl-shot-group__section')).toMatch(/position: sticky;\s+inset-inline:/)
  })
  it('no line at the foot of Hand off ends with the dot before the folder’s name', () => {
    expect(rule('publish/publish.css', '.pb-run__facts')).toContain('overflow: clip')
    expect(rule('publish/publish.css', '.pb-run__name::before')).toMatch(/content: '·';[^]*margin-inline-start: calc\(-1/)
    expect(readFileSync(resolve(root, 'pages/editor/publish/PublishView.tsx'), 'utf8')).toContain('<span className="pb-run__name">')
  })
  it('the words a fact still has somewhere go to a line of their own before they are broken', () => {
    expect(rule('facts/facts.css', '.fc-still .fact-quote')).toContain('display: inline-block')
    for (const path of ['facts/FactsView.tsx', 'facts/PhoneFacts.tsx']) expect(readFileSync(resolve(root, `pages/editor/${path}`), 'utf8'), path).toContain('fc-still')
  })
})
