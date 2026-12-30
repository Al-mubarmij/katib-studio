/**
 * Katib core: WHAT THE PAGES A CAMPAIGN SENDS HAVE IN COMMON (ADR 0258 points 3 and 14): the sheet
 * somebody posts from (`postingSheet.ts`), the posts somebody approves (`approvalSheet.ts`) and the replies
 * somebody answers with (`replies.ts`) are one family, read on a phone by a person with no account. The page around them, its sizes and its colours are
 * here, and what an open page does to stay the same as the writer's is `sheetFollow.ts`'s.
 *
 * Pure. Fetched with either, never at the start (ADR 0129).
 */
import { langAttr } from './deliveredWords'
import { escapeHtml } from './export'
import type { NumeralSystem } from './numerals'
import type { SheetLanguage } from './sheetPage'

export const LINK_STYLE = [
  ':root{color-scheme:light}',
  'body{display:flex;flex-direction:column;font:18px/1.6 system-ui,sans-serif;margin:0 auto;max-width:36rem;padding:1.25rem 1.25rem 3rem;color:#1b1a17;background:#fbfaf6;overflow-wrap:anywhere;-webkit-text-size-adjust:100%}',
  '[hidden]{display:none!important}',
  'h1,h2,h3,p,ul{margin:0;padding:0}',
  'h1{font-size:1rem;font-weight:400;color:#5f5b52}',
  'h2:focus{outline:none}',
  'pre{font:inherit;margin:0;white-space:pre-wrap;unicode-bidi:plaintext;text-align:start}',
  // Safari gives a list's rows the page's own side, whatever language stands in them.
  'li{text-align:inherit}',
  'a{color:#9c432c}',
  ':focus-visible{outline:3px solid #1b1a17;outline-offset:2px}',
  'button{min-width:6.5rem;min-height:48px;padding:.5rem 1rem;font:inherit;font-weight:600;color:#1b1a17;background:#fff;border:1px solid #8a857a;border-radius:10px;cursor:pointer;touch-action:manipulation}',
  '.yes{color:#fff;background:#9c432c;border-color:#9c432c}',
  '.yes:disabled{color:#5f5b52;background:#e4e0d5;border-color:#e4e0d5;cursor:default}',
  '.turn{display:flex;justify-content:space-between;margin-block-start:.75rem}',
  '.turn button{min-width:48px;padding-inline:0;color:#9c432c;background:none;border:0}',
  '.turn button:disabled{color:#5f5b52;font-weight:400;cursor:default}',
  '.over{padding:.75rem 1rem;margin-block-end:1rem;border:1px solid #8a857a;border-radius:10px;font-weight:600}',
  '.only-heard{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}',
  '.katib-handoff-banner{order:9;display:flex;flex-wrap:wrap;gap:0 1rem;font-size:.8rem;color:#5f5b52}',
]

/** A text in its box, with the Copy its page's script puts beside its name. */
export const COPIED_STYLE = [
  '[data-text]{margin-block-start:1rem;padding:.75rem 1rem 1rem;background:#fff;border:1px solid #d9d5c9;border-radius:12px}',
  '[data-text] header{display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:48px;margin-block-end:.4rem}',
]

/** A text on its own side and in its own language, for a box whose lines each run their own way: the texts of a
 *  post, which hold a line that would be read wrong already (`postText.ts`). One with no letter in it, a price or an hour, on the page's. */
export const textAttrs = (text: string, code: string): string => `${/\p{L}/u.test(text) ? ' dir="auto"' : ''}${langAttr(text, code)}`

/** The numbers a page's own script writes. */
export const linkDigits = (numerals: NumeralSystem): 'arab' | 'latn' => (numerals === 'arab' ? 'arab' : 'latn')

export interface LinkPage {
  title: string
  language: SheetLanguage
  /** Of this page alone, after the family's. */
  style: readonly string[]
  /** What its script knows it by, each already escaped. */
  body: Readonly<Record<string, string>>
  main: readonly string[]
  seen?: string
  script?: string
}

/** The page: it reads from the top to the bottom with no script. */
export const linkPage = ({ title, language, style, body, main, seen, script }: LinkPage): string =>
  [
    '<!doctype html>',
    `<html lang="${escapeHtml(language.code)}"${language.dir === 'rtl' ? ' dir="rtl"' : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta name="format-detection" content="telephone=no,date=no,address=no,email=no">',
    `<title>${escapeHtml(title)}</title>`,
    `<style>${[...LINK_STYLE, ...style].join('')}</style>`,
    '</head>',
    `<body${Object.entries(body).map(([name, value]) => ` data-${name}="${escapeHtml(value)}"`).join('')}>`,
    `<main${seen === undefined ? '' : ` data-seen="${escapeHtml(seen)}"`}>`,
    ...main,
    '</main>',
    ...(script ? [`<script>${script}</script>`] : []),
    '</body>',
    '</html>',
    '',
  ].join('\n')
