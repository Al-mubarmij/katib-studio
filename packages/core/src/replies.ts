/**
 * Katib core: REPLIES READY TO SEND (ADR 0258 point 18; job 32): what people write, and under it each
 * wording to answer with, in a box of its own to be copied whole. What the writer put in a part's Notes,
 * who is called for the hard ones and by when, stands between the two.
 *
 * It reads from the top to the bottom with no script. The search and the Copy are `repliesPage.ts`'s.
 *
 * Pure. Fetched with the folder, never at the start (ADR 0129).
 */
import { escapeHtml } from './export'
import { toNumerals, type NumeralSystem } from './numerals'
import { COPIED_STYLE, linkPage, textAttrs } from './sheetOnALink'
import { sheetWords, type SheetLanguage } from './sheetPage'

export interface Reply {
  id: string
  /** What people write. */
  title: string
  wordings: readonly string[]
  notes: string
}

export interface Replies {
  project: string
  language: SheetLanguage
  numerals: NumeralSystem
  /** Page by page. */
  replies: readonly Reply[]
}

const STYLE = [
  'h1{margin-block-end:.75rem}',
  '.find{position:sticky;inset-block-start:0;z-index:1;margin-inline:-1.25rem;padding:.5rem 1.25rem .75rem;background:#fbfaf6}',
  '.find input{box-sizing:border-box;width:100%;min-height:48px;padding:.5rem 1rem;font:inherit;color:#1b1a17;background:#fff;border:1px solid #8a857a;border-radius:10px}',
  '.none{margin-block-start:1rem;color:#5f5b52}',
  '[data-reply]{margin-block:1.25rem 2rem;scroll-margin-top:5rem}',
  'h2{font-size:1.2rem;line-height:1.45}',
  '.notes{color:#9c432c;font-weight:600;white-space:pre-wrap}',
  ...COPIED_STYLE,
  '[data-text]{margin-block-start:.75rem}',
  'h3{font-size:1rem;font-weight:400;color:#5f5b52}',
]

export function repliesHtml({ project, language, numerals, replies }: Replies, { script = '' } = {}): string {
  const own = (text: string) => sheetWords(text, language)
  return linkPage({
    title: project,
    language,
    style: STYLE,
    body: { replies: '' },
    script,
    main: [
      `<h1>${own(project)}</h1>`,
      ...replies.map(({ id, title, wordings, notes }) => {
        const at = escapeHtml(`reply-${id}`)
        return [
          `<section data-reply="${escapeHtml(id)}" aria-labelledby="${at}">`,
          `<h2 id="${at}">${own(title)}</h2>`,
          notes ? `<p class="notes"${textAttrs(notes, language.code)}>${escapeHtml(notes)}</p>` : '',
          ...wordings.map((text, index) => `<div data-text="${index}"><header><h3 id="${at}-${index}">${toNumerals(String(index + 1), numerals)}</h3></header><pre${textAttrs(text, language.code)}>${escapeHtml(text)}</pre></div>`),
          '</section>',
        ].join('')
      }),
    ],
  })
}
