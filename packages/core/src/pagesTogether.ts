/**
 * SEVERAL PAGES SENT AS ONE, WITH AN ANSWER UNDER EACH (ADR 0259 point 3; ADR 0235): the page
 * somebody with no account reads to approve what they are asked about, and nothing else.
 *
 * WHAT LEAVES IS NAMED HERE, FIELD BY FIELD: the project's name, who sends it, and of each chosen
 * page its name and its parts' titles and words; of each chosen picture its name and the picture.
 * The Brief, the notes, the comments, the materials, the other pages and who else is on the project
 * stay off by not being named (`pagesTogether.test.ts` puts a word in every field there is).
 *
 * Each thing carries a mark of its own (`data-answer`), which says nothing about it: the studio that
 * sent the page keeps what each stood for and how it read (`asksOf`). Each part carries its id, so
 * its words can be commented on (`handoffPage.ts`).
 *
 * Pure. Fetched with the window that sends it (ADR 0129).
 */
import { writtenSections, type MaterialItem, type StudioDocument } from './document'
import { coveredNow, type Asked } from './answers'
import { langAttr } from './deliveredWords'
import { blockDirection, bodyParagraphRuns, escapeHtml, inlineMarkStyle, runsToHtml } from './export'
import { paragraphDirectionsOf, paragraphSpanAt } from './paragraphDirection'
import { deliverySectionTitle } from './publishChrome'
import { withRowsNamed } from './numberedRows'
import { inShownNumerals, type Outgoing } from './shownNumerals'
import { marksOf, textRuns } from './textMarks'
import type { Format } from './types'


export interface PagesTogether {
  project: string
  /** Who sends it, where the studio knows. */
  from?: string
  language: { code: string; dir: 'ltr' | 'rtl' }
  numerals?: Outgoing['numerals']
  pages: readonly { document: StudioDocument; format: Format | null }[]
  /** `src` is the picture itself, as a data address. */
  pictures: readonly { document: StudioDocument; material: MaterialItem; src: string }[]
}

/** What each mark on the page stands for, in the page's order. */
export function asksOf({ pages, pictures }: Pick<PagesTogether, 'pages' | 'pictures'>): Asked[] {
  const things: Omit<Asked, 'on'>[] = [
    ...pages.map(({ document }) => ({ documentId: document.id, covers: coveredNow(document, { page: true }) })),
    ...pictures.map(({ document, material }) => ({ documentId: document.id, materialId: material.id, covers: coveredNow(document, { materialId: material.id }) })),
  ]
  return things.map((thing, index) => ({ on: String(index + 1), ...thing }))
}

/** How every page with answers looks (`factsPage.ts` is another). */
export const ANSWERS_STYLE = [
  ':root{color-scheme:light}',
  'body{font:18px/1.6 system-ui,sans-serif;margin:0 auto;max-width:42rem;padding:1.5rem 1.25rem 4rem;color:#1b1a17;background:#fbfaf6;overflow-wrap:anywhere}',
  'h1{font-size:1.6rem;line-height:1.3;margin:0 0 1.5rem}',
  'h2{font-size:1.25rem;line-height:1.35;margin:0 0 1rem}',
  'h3{font-size:.9rem;line-height:1.4;margin:0 0 .25rem;color:#5f5b52}',
  '.from{font-size:.95rem;margin:0;color:#5f5b52}',
  'article{padding:0 0 1.5rem}',
  'article+article{border-top:1px solid #d9d5c9;padding-top:1.75rem;margin-top:.5rem}',
  'section{margin:0 0 1.25rem}',
  'pre{font:inherit;margin:0;white-space:pre-wrap;text-align:start}',
  // Safari gives a list's rows the page's own side, whatever language stands in them.
  'li{text-align:inherit}',
  'img{display:block;max-width:100%;height:auto;border-radius:8px}',
  '.katib-handoff-banner{display:flex;flex-wrap:wrap;gap:0 1rem;font-size:.8rem;color:#5f5b52;margin:0 0 1.5rem}',
  '.katib-handoff-banner p{margin:0}',
  '.katib-handoff-banner a{color:inherit}',
  '.katib-answers{margin-top:1.25rem;font:16px/1.5 system-ui,sans-serif}',
  '.katib-answers [hidden]{display:none}',
  '.katib-answered{margin:0 0 .75rem;font-weight:600;color:#1f6b3a}',
  '.katib-answered[data-said=change]{color:#8a4b00}',
  '.katib-answer-buttons{display:flex;gap:.75rem;max-width:26rem}',
  '.katib-answers button{flex:1;min-height:48px;padding:.5rem .75rem;font:inherit;font-weight:600;color:#1b1a17;background:#fff;border:1px solid #8a857a;border-radius:8px;cursor:pointer}',
  '.katib-answers button.katib-answer-yes{color:#fff;background:#9c432c;border-color:#9c432c}',
  '.katib-answers :focus-visible{outline:3px solid #1b1a17;outline-offset:2px}',
  '.katib-answer-form{max-width:26rem}',
  '.katib-answer-form label{display:block;margin:0 0 .75rem;font-weight:600}',
  '.katib-answer-form input,.katib-answer-form textarea{display:block;box-sizing:border-box;width:100%;min-height:48px;margin-top:.25rem;padding:.6rem .75rem;font:inherit;font-weight:400;color:inherit;background:#fff;border:1px solid #8a857a;border-radius:8px}',
  '.katib-answer-failed:not(:empty){margin:0 0 .75rem;color:#a3210f}',
  '.katib-answer-failed:empty{display:none}',
].join('')

/** The page. `asks` marks each thing, in `asksOf`'s order. */
export function pagesTogetherHtml(input: PagesTogether, asks: readonly Asked[] = asksOf(input)): string {
  const { language, numerals, from } = input
  const project = input.project.trim()
  const rtl = language.dir === 'rtl'
  const attrs = (words: string) => ` dir="${blockDirection(rtl, words)}"${langAttr(words, language.code)}`
  const heading = (level: number, words: string) => `<h${level}${attrs(words)}>${escapeHtml(words)}</h${level}>`
  const things = [...input.pages.map((page) => ({ page })), ...input.pictures.map((picture) => ({ picture }))]
  const nameOf = (thing: (typeof things)[number]) => ('page' in thing ? thing.page.document.title : thing.picture.material.title).trim()
  const alone = things.length === 1
  const title = (alone && nameOf(things[0]!)) || project || (things[0] ? nameOf(things[0]) : '')
  const bdi = (words: string) => `<bdi${attrs(words)}>${escapeHtml(words)}</bdi>`
  // The page's own word before a name runs the page's way, whichever letters the name is in.
  const small = [...(alone && project && project !== title ? [bdi(project)] : []), ...(from?.trim() ? [`${rtl ? 'من' : 'From'} ${bdi(from.trim())}`] : [])]

  const words = ({ document, format }: PagesTogether['pages'][number], level: number): string[] => {
    const shown = inShownNumerals(withRowsNamed(document, format), numerals)
    return writtenSections(shown).map((section) => {
      // A part named as its page is has that name over it already.
      const named = deliverySectionTitle(section, format, language).trim()
      const set = paragraphDirectionsOf(section)
      const marks = marksOf(section)
      // One piece of words where the paragraphs run alike, so a comment can hold any of them; one
      // for each where the writer set a paragraph's own way.
      const pieces = set.length === 0
        ? [`<pre class="script"${attrs(section.body)}>${runsToHtml(textRuns(section.body, marks), inlineMarkStyle)}</pre>`]
        : bodyParagraphRuns(section.body, marks).filter(({ text }) => text.trim() !== '').map(({ text, runs, start }) => {
            const span = paragraphSpanAt(set, start)
            return `<pre class="script" dir="${blockDirection(rtl, text, span?.dir)}"${langAttr(text, language.code, span?.lang)}>${runsToHtml(runs, inlineMarkStyle)}</pre>`
          })
      return `<section data-section-id="${escapeHtml(section.id)}">${named && named !== document.title.trim() ? heading(level, named) : ''}${pieces.join('')}</section>`
    })
  }

  return [
    '<!doctype html>',
    `<html lang="${escapeHtml(language.code)}"${rtl ? ' dir="rtl"' : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escapeHtml(title)}</title>`,
    `<style>${ANSWERS_STYLE}</style>`,
    '</head>',
    '<body>',
    ...(small.length > 0 ? [`<p class="from">${small.join(' · ')}</p>`] : []),
    heading(1, title),
    ...things.flatMap((thing, index) => {
      const mark = asks[index]?.on
      const name = nameOf(thing)
      return [
        `<article${mark === undefined ? '' : ` data-answer="${escapeHtml(mark)}"`}${name ? ` aria-label="${escapeHtml(name)}"` : ''}>`,
        ...(alone || !name ? [] : [heading(2, name)]),
        ...('page' in thing ? words(thing.page, alone ? 2 : 3) : [`<img src="${escapeHtml(thing.picture.src)}" alt="${escapeHtml(name)}">`]),
        '</article>',
      ]
    }),
    '</body>',
    '</html>',
    '',
  ].join('\n')
}
