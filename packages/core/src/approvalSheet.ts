/**
 * Katib core: THE POSTS SOMEBODY APPROVES (ADR 0258 point 15): each post of a campaign on its day, as its
 * readers will see it, with an answer of its own, on a page read on a phone by a person with no account.
 * Its page is the posting sheet's own (`sheetOnALink.ts`), and what it does is `approvalSheetPage.ts`'s.
 *
 * WHAT LEAVES IS WHAT IS IN `ApprovalSheet`, and nothing is added here: the words of the post, in the parts
 * a reader meets them, and where it goes and when. The Brief, a note, a meaning written for the designer,
 * a comment of the team and a post that was not chosen are in no field of it.
 *
 * WHICH WORDS WERE ANSWERED. Each post has a mark, "7", and each wording of it that was sent has one of its
 * own, "7.2" for the second. An answer says which wording it was given to (`Asked`), so a yes to words
 * that have changed since is known for one by the page and by the studio alike, and words put back have
 * their yes again.
 *
 * Drawn from `reference/social-media-in-the-campaign-2026-12-26/08-an-answer-on-each-post.png`. Fetched
 * with the window that sends it, never at the start (ADR 0129). Pure.
 */
import type { Asked } from './answers'
import { sameWords, type Covered } from './document'
import { escapeHtml } from './export'
import { toNumerals, type NumeralSystem } from './numerals'
import { COPIED_STYLE, linkDigits, linkPage, textAttrs } from './sheetOnALink'
import { aboutLine, sheetWords, type SheetLanguage } from './sheetPage'
import { frameAttrs, pictureHtml, PICTURES_STYLE, type SheetPicture } from './sheetPictures'

/** A part's words, by the part's own id, so that some of them can be commented on. */
export interface ApprovalText {
  id: string
  /** What it is called, where the page does not say it by where it stands. */
  name?: string
  text: string
  /** It is in the picture, and is read only while that is not here. */
  covered?: true
  /** The picture that goes out under these words. */
  picture?: SheetPicture
}

/** What a post is made of, in the order it is read. */
export type ApprovalLook =
  /** The picture, or until there is one the words on it and what it shows. Several are a carousel's slides.
   *  `name` is what one with no words is called, a film's cover. */
  | { plates: readonly { on: readonly ApprovalText[]; shows: readonly ApprovalText[]; picture?: SheetPicture; alt?: string; name?: string }[] }
  /** A film's shots or a day's stories: when each starts or its number, and what is seen, read and said. */
  | { rows: readonly { head: string; parts: readonly ApprovalText[]; picture?: SheetPicture }[] }
  | { texts: readonly ApprovalText[] }
  | { picture: { src: string; alt: string } }

export interface ApprovalThing {
  /** The mark of this wording. */
  on: string
  /** "Thursday 4 March, 20:00". */
  when: string
  /** "Instagram, post". */
  place: string
  title: string
  /** Its name stands over it while it is read, for one that no day and no picture tell apart. */
  named?: true
  /** It is where its readers are. */
  out?: true
  look: readonly ApprovalLook[]
}

export interface ApprovalSheet {
  /** The project's name, how many posts and between which days, and who sends them. */
  project: string
  about: readonly string[]
  zone: string
  language: SheetLanguage
  numerals: NumeralSystem
  things: readonly ApprovalThing[]
  /** What is said over them all, with nothing to answer: `seen` is what must be, `copied` what is taken whole. */
  told?: readonly (ApprovalText & { seen?: boolean; copied?: boolean })[]
}

/** The post a mark is of, whichever of its wordings. */
export const thingOf = (on: string): string => on.split('.')[0]!

const sameCovers = (a: readonly Covered[], b: readonly Covered[]) => a.length === b.length && a.every((part) => b.some((other) => other.id === part.id && sameWords(part, other)))
/** The same pictures in the same places. */
const samePlaces = (a: Asked['pictures'] = [], b: Asked['pictures'] = []) => a.length === b.length && a.every(({ on, key }) => b.some((other) => other.on === on && other.key === key))
const isOf = (a: Omit<Asked, 'on'>, b: Omit<Asked, 'on'>) => a.documentId === b.documentId && a.materialId === b.materialId

/** The mark of each thing's words as they are now, and every wording there has been: a new one is added,
 *  and one the page has said before has the mark it had. */
export function marksOfWordings(things: readonly Omit<Asked, 'on'>[], before: readonly Asked[] = []): { at: string[]; asks: Asked[] } {
  const asks = [...before]
  let last = Math.max(0, ...before.map(({ on }) => Number(thingOf(on))))
  const at = things.map((thing) => {
    const wordings = asks.filter((asked) => isOf(asked, thing))
    const same = wordings.find((was) => sameCovers(was.covers, thing.covers) && samePlaces(was.pictures, thing.pictures))
    if (same) return same.on
    const on = wordings.length === 0 ? String((last += 1)) : `${thingOf(wordings[0]!.on)}.${wordings.length + 1}`
    asks.push({ on, ...thing })
    return on
  })
  return { at, asks }
}

const WORDS = { en: { of: (at: string, all: string) => `${at} of ${all}`, slides: 'Slides', picture: 'Picture' }, ar: { of: (at: string, all: string) => `${at} من ${all}`, slides: 'الشرائح', picture: 'الصورة' } }

const STYLE = [
  'h1{line-height:1.5}',
  '.counts{display:flex;flex-wrap:wrap;gap:0 min(1.5rem,4vw);margin-block:.5rem .75rem}',
  '.counts button{min-width:0;min-height:48px;padding:.25rem 0;font-weight:400;color:#5f5b52;background:none;border:0;border-block-end:3px solid transparent;border-radius:0}',
  '.counts button[aria-pressed=true]{font-weight:600;color:#1b1a17;border-color:#9c432c}',
  '.counts button:disabled{cursor:default}',
  '@media(max-width:22rem){.counts button{font-size:1rem}}',
  'main>article{padding-block:1rem 1.25rem;border-block-end:1px solid #d9d5c9;scroll-margin-top:.25rem}',
  '.when{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0 1rem;font-size:1rem;color:#5f5b52}',
  'h2{font-size:1.25rem;line-height:1.4}',
  '.fold{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0 1rem;width:100%;min-height:48px;padding:.25rem 0;font-size:1.1rem;text-align:start;background:none;border:0;border-radius:0}',
  '.fold .state{font-size:1rem;color:#8a4b00}',
  '.fold .is-yes{color:#1f6b3a}',
  '.changed{margin-block:.25rem;font-weight:600;color:#8a4b00}',
  // Safari puts the space a line breaks at in front of an English line in an Arabic text; so none is kept.
  '.look pre{white-space:pre-line}',
  '.look>*{margin-block-start:.5rem}',
  '.slides{position:relative;display:flex;gap:.75rem;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;border-radius:10px}',
  '.slides::-webkit-scrollbar{display:none}',
  '.slides>.plate{flex:0 0 100%;scroll-snap-align:center;scroll-snap-stop:always}',
  '.plate{box-sizing:border-box;display:flex;flex-direction:column;align-items:center;min-height:min(20rem,85vw);padding:1.25rem;text-align:center;background:#e4e0d5;border-radius:10px}',
  '.plate .on{margin-block:auto;font:500 1.75rem/1.6 ui-serif,"New York","Noto Naskh Arabic","Geeza Pro",Georgia,serif}',
  '.plate .shows,.plate .at{margin-block-start:auto;font-size:1rem;color:#5b574c}',
  '.plate .on~.shows,.plate .shows~.at{margin-block-start:.75rem}',
  '.plate pre{text-align:center}',
  ...PICTURES_STYLE,
  '.plate[data-frame]{min-height:auto}',
  '.plate[data-shown]{display:block;padding:0}',
  '.plate[data-shown]>.at{position:absolute;inset-block-start:.75rem;inset-inline-end:.75rem;margin:0;padding:.1rem .6rem;color:#1b1a17;background:#fff;border-radius:99px}',
  '.under[data-frame]{display:grid;place-items:center;margin-block-start:.75rem;background:#e4e0d5;border-radius:10px}',
  '.rows [data-shown] .picture{width:auto;max-height:80vh;margin-block-start:.35rem;border-radius:10px}',
  '.texts pre,.rows pre{font-size:1.2rem;line-height:1.7}',
  'h3{margin-block-start:.75rem;font-size:1rem;font-weight:400;color:#5f5b52}',
  '.rows{margin:0;padding:0;list-style:none}',
  '.rows li{padding-block:.75rem}',
  '.rows li+li{border-block-start:1px solid #e4e0d5}',
  '.rows .head{font-weight:600;font-variant-numeric:tabular-nums}',
  '.rows h3{margin-block-start:.35rem}',
  '.look img{display:block;max-width:100%;height:auto;border-radius:10px}',
  '.asked{margin-block-start:1rem;padding-inline-start:.75rem;border-inline-start:3px solid #8a4b00;white-space:pre-wrap}',
  '.foot{margin-block-start:1.25rem}',
  '.acts{display:flex;gap:1rem}',
  '.acts button{flex:1 1 auto;min-width:0;min-height:56px;padding-inline:.75rem}',
  'label{display:block;margin-block-end:.75rem;font-weight:600}',
  'input,textarea{display:block;box-sizing:border-box;width:100%;min-height:48px;margin-block-start:.25rem;padding:.6rem .75rem;font:inherit;font-weight:400;color:inherit;background:#fff;border:2px solid #9c432c;border-radius:10px}',
  '.failed:not(:empty){margin-block-end:.75rem;color:#a3210f}',
]
const TOLD_STYLE = ['.told{padding-block-end:.5rem}', '.told section{margin-block-start:1.25rem}', '.told .seen pre{font-weight:600}', ...COPIED_STYLE, '.told [data-text]{margin-block-start:.35rem;padding-block-end:.75rem}', '.told [data-text] header{margin:0}', '.told [data-text] h2{font-size:1rem;font-weight:400;color:#5f5b52}']

export function approvalSheetHtml(sheet: ApprovalSheet): string {
  const { language, numerals, things, told = [] } = sheet
  const words = language.dir === 'rtl' ? WORDS.ar : WORDS.en
  const own = (text: string) => sheetWords(text, language)
  const shown = (count: number) => toNumerals(String(count), numerals)
  const waits = (name: string) => `<p class="wait covered">${escapeHtml(name)}</p>`
  const part = ({ id, name, text, covered }: ApprovalText, className = covered ? 'covered' : '', level = 3) =>
    `<section${className && ` class="${className}"`} data-section-id="${escapeHtml(id)}">${name ? `<h${level}>${escapeHtml(name)}</h${level}>` : ''}<pre class="script"${textAttrs(text, language.code)}>${escapeHtml(text)}</pre></section>`

  const toldPart = ({ seen, copied, ...text }: (typeof told)[number]) =>
    copied
      ? `<section data-section-id="${escapeHtml(text.id)}" data-text><header><h2 id="told-${escapeHtml(text.id)}">${escapeHtml(text.name ?? '')}</h2></header><pre class="script"${textAttrs(text.text, language.code)}>${escapeHtml(text.text)}</pre></section>`
      : part(text, seen ? 'seen' : '', 2)

  const under = (picture: SheetPicture) => `<div class="under"${frameAttrs(picture)}>${waits(words.picture)}${pictureHtml(picture, words.picture)}</div>`

  const look = (one: ApprovalLook): string => {
    if ('picture' in one) return `<img src="${escapeHtml(one.picture.src)}" alt="${escapeHtml(one.picture.alt)}">`
    if ('texts' in one) return `<div class="texts">${one.texts.map((text) => (text.text ? part(text) : '') + (text.picture ? under(text.picture) : '')).join('')}</div>`
    if ('rows' in one) return `<ol class="rows">${one.rows.map(({ head, parts, picture }) => `<li${picture ? frameAttrs(picture, false) : ''}><p class="head">${escapeHtml(head)}</p>${picture ? pictureHtml(picture, '') : ''}${parts.map((text) => part(text)).join('')}</li>`).join('')}</ol>`
    const { plates } = one
    const plate = ({ on, shows, picture, alt = '', name = words.picture }: (typeof plates)[number], at: number) =>
      `<div class="plate"${picture ? frameAttrs(picture) : ''}>${on.map((text) => part(text, picture ? 'on covered' : 'on')).join('')}${shows.map((text) => part(text, picture ? 'shows covered' : 'shows')).join('')}${picture ? `${on.length + shows.length === 0 ? waits(name) : ''}${pictureHtml(picture, alt || (on.length + shows.length === 0 ? name : ''))}` : ''}${plates.length > 1 ? `<p class="at">${words.of(shown(at + 1), shown(plates.length))}</p>` : ''}</div>`
    return plates.length > 1 ? `<div class="slides" role="group" aria-label="${words.slides}" tabindex="0">${plates.map(plate).join('')}</div>` : plates.map(plate).join('')
  }

  return linkPage({
    title: sheet.project.trim(),
    language,
    style: told.length > 0 ? [...STYLE, ...TOLD_STYLE] : STYLE,
    body: { approve: '', zone: sheet.zone, numerals: linkDigits(numerals) },
    main: [
      `<h1>${aboutLine([sheet.project.trim(), ...sheet.about].filter(Boolean).map(own), language.dir)}</h1>`,
      ...(told.length > 0 ? [`<div class="told">${told.map(toldPart).join('')}</div>`] : []),
      ...things.map(({ on, when, place, title, named, out, look: looks }) => {
        const id = `post-${escapeHtml(thingOf(on))}`
        return [
          `<article id="${id}" data-of="${escapeHtml(thingOf(on))}" data-on="${escapeHtml(on)}"${out ? ' data-out' : ''} aria-labelledby="${id}-name">`,
          when || place ? `<p class="when"><span>${escapeHtml(when)}</span><span>${escapeHtml(place)}</span></p>` : '',
          `<h2 id="${id}-name"${named ? '' : ' class="only-heard"'}>${own(title)}</h2>`,
          `<div class="look" data-pictures>${looks.map(look).join('')}</div>`,
          '</article>',
        ].join('')
      }),
    ],
  })
}
