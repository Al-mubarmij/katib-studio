/**
 * Katib core: WHAT CHANGED SINCE, AS THE START PAGE PRINTS IT (ADR 0259 point 9). A table for each page that
 * changed, a row for each part of it, the old words struck through over the new ones and only what differs
 * marked; then the pages that are as they were, by name. A page that is new or gone is a line: its words are in
 * the folder, or were in the last one.
 *
 * Precedent: Figma's Compare changes, side by side in a table as drawing `06` has it. Pure.
 */
import { bothReadings, type Stretch } from './answers'
import { escapeHtml } from './export'
import type { OutUntil } from './handOver'
import type { PageChange, PartChange } from './outChanges'
import { anchorOf, wayOf } from './outFiles'
import { inLanguageOrder } from './outPages'
import { dayIn, goneOutWords, momentIn, outWordsFor } from './folderWords'
import { languageNameIn, listComma } from './listWords'
import { localizeDigits, type PublishLanguage } from './publishChrome'
import { aboutLine, sheetWords } from './sheetPage'

export interface ChangesOptions {
  language: PublishLanguage
  /** When the person was last given anything. */
  since: string
  /** Who said yes to a page as it is, and when, in the folder's words. */
  approvedOf: (page: string) => string | null
  /** The page as it is called in the folder, where its numbers are shown another way. */
  titleOf: (page: string, typed: string) => string
  /** The pages are in the folder as a page, so a name can lead to its place. */
  linked: boolean
  /** A seeded heading as this folder's language has it. */
  labelIn: (page: string, label: string) => string
  /** Words that have a last day, both wordings and the day in one line. */
  untilIn: (until: OutUntil) => string
}

const marked = (stretches: readonly Stretch[], tag: 'del' | 'ins') => stretches.map(({ text, changed }) => (changed ? `<${tag}>${escapeHtml(text)}</${tag}>` : escapeHtml(text))).join('')
const lines = (html: string) => html.replace(/\n/g, '<br>')

/** The two readings of some words, or the one there is. */
export function readingsHtml(was: string | undefined, now: string | undefined, dir: 'ltr' | 'rtl', lang: string): string {
  const attrs = ` dir="${dir}"${lang ? ` lang="${escapeHtml(lang)}"` : ''}`
  if (was !== undefined && now !== undefined) {
    const { before, after } = bothReadings(was, now)
    return `<p class="was"${attrs}>${lines(marked(before, 'del'))}</p><p${attrs}>${lines(marked(after, 'ins'))}</p>`
  }
  return was !== undefined ? `<p class="was"${attrs}><del>${lines(escapeHtml(was))}</del></p>` : now !== undefined ? `<p${attrs}><ins>${lines(escapeHtml(now))}</ins></p>` : ''
}

export function changesHtml(changes: readonly PageChange[], { language, since, approvedOf, titleOf, linked, labelIn, untilIn }: ChangesOptions): string[] {
  const words = outWordsFor(language)
  const own = { code: language.code, dir: language.dir }
  const named = (change: PageChange, plain = false) => {
    const title = sheetWords(titleOf(change.page, change.title), own)
    return linked && !plain && change.kind !== 'gone' && change.kind !== 'left' ? `<a href="pages.html#${anchorOf(change.page)}">${title}</a>` : title
  }
  const [changed, same, left] = (['changed', 'same', 'left'] as const).map((kind) => changes.filter((change) => change.kind === kind))
  const others = changes.filter(({ kind }) => kind === 'new' || kind === 'gone' || kind === 'unkept')
  const rows = (change: PageChange) => {
    // What is said of the page itself, its day or who gets it, is in no language of its words.
    const ofPage = (part: PartChange) => part.id.startsWith('@')
    const codes = inLanguageOrder(change.parts.filter((part) => !ofPage(part)).flatMap(({ words: said }) => said.map((one) => one.language)))
    const notes = change.parts.some(({ note, until }) => note ?? until)
    const head = (part: PartChange) => {
      const label = words.facts[part.id as keyof typeof words.facts] ?? labelIn(change.page, part.label)
      const kind = part.kind === 'changed' ? '' : words[part.kind]
      return [
        ...(label ? [sheetWords(label, own)] : []),
        ...(part.key === undefined || part.key === label ? [] : [`<code dir="ltr">${escapeHtml(part.key)}</code>`]),
        ...(part.keyWas === undefined ? [] : [`<small>${escapeHtml(words.was('')).trim()} <code dir="ltr">${escapeHtml(part.keyWas)}</code></small>`]),
        ...[kind, part.picture ? words.picture : '', part.letGo && part.kind !== 'gone' ? words.letGo : ''].filter(Boolean).map((said) => `<small>${escapeHtml(said)}</small>`),
      ].join('<br>')
    }
    const say = (part: PartChange, text: string | undefined) => (text !== undefined && part.id === '@out' ? goneOutWords(text, words).word : text !== undefined && part.id === '@day' ? dayIn(text, language) : text !== undefined && part.id === '@hour' ? localizeDigits(text, language) : text)
    const facts = (part: PartChange) => part.words.map(({ was, now }) => readingsHtml(say(part, was), say(part, now), part.id === '@leadsTo' ? 'ltr' : language.dir, '')).join('')
    const cell = (part: PartChange, code: string) => {
      const said = part.words.find((one) => one.language === code)
      if (!said) return ''
      return part.kind === 'moved' ? `<p dir="${wayOf(code)}">${lines(escapeHtml(said.now ?? ''))}</p>` : readingsHtml(said.was, said.now, wayOf(code), code === language.code ? '' : code)
    }
    const cells = (part: PartChange) =>
      ofPage(part) || codes.length === 0
        ? `<td${codes.length > 1 ? ` colspan="${codes.length}"` : ''}>${facts(part)}</td>`
        : codes.map((code) => `<td dir="${wayOf(code)}" data-head="${escapeHtml(languageNameIn(code, language.code))}">${cell(part, code)}</td>`).join('')
    const untils = (of: readonly OutUntil[] | undefined) => of?.map(untilIn).join('\n')
    const beside = ({ note, until }: PartChange) => [note, until && { was: untils(until.was), now: untils(until.now) }].map((one) => (one ? readingsHtml(one.was, one.now, language.dir, '') : '')).join('')
    return [
      '<table>',
      `<thead><tr><th scope="col">${escapeHtml(words.section)}</th>${codes.map((code) => `<th scope="col" dir="${wayOf(code)}">${escapeHtml(languageNameIn(code, language.code))}</th>`).join('') || '<td></td>'}${notes ? `<th scope="col">${escapeHtml(words.notes)}</th>` : ''}</tr></thead>`,
      '<tbody>',
      ...change.parts.map(
        (part) =>
          `<tr><th scope="row">${head(part)}</th>${cells(part)}${notes ? `<td data-head="${escapeHtml(words.notes)}">${beside(part)}</td>` : ''}</tr>`,
      ),
      '</tbody></table>',
    ]
  }
  const list = (of: readonly PageChange[], said: string) => (of.length === 0 ? [] : [`<p class="note">${escapeHtml(said)}: ${of.map((change) => named(change)).join(listComma(language.code))}</p>`])
  return [
    `<h2>${escapeHtml(words.since(momentIn(since, language)))}</h2>`,
    ...(changed!.length + others.length + left!.length === 0 ? [`<p class="note">${escapeHtml(words.nothing)}</p>`] : []),
    ...changed!.flatMap((change) => {
      const yes = approvedOf(change.page)
      const said = [...(change.titleWas === undefined ? [] : [words.was(change.titleWas)]), ...(yes ? [yes] : [])]
      return [`<h3>${named(change)}</h3>`, ...(said.length > 0 ? [`<p class="note" dir="auto">${escapeHtml(aboutLine(said, language.dir))}</p>`] : []), ...(change.parts.length > 0 ? rows(change) : [])]
    }),
    ...(['new', 'gone', 'unkept'] as const).flatMap((kind) => list(others.filter((change) => change.kind === kind), words[kind])),
    ...list(left!, words.left),
    ...list(same!, words.same),
  ]
}

export const CHANGES_STYLE = [
  'h3{font-size:1rem;margin:1.75rem 0 .25rem}',
  'del{color:#8f2d12;text-decoration-thickness:1px}',
  'ins{color:#1d5c36;text-decoration:none}',
  'p.was{margin:0 0 .25rem}',
  'td p{margin:0;text-align:start}',
  'small{color:#555}',
]
