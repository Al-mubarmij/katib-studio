/**
 * Katib core: THE SHEET A PERSON POSTS FROM (ADR 0258 point 14; jobs 28 and 69): the days, in a day its
 * posts by the hour, and each post with its texts, each in a box of its own to be copied whole.
 *
 * WHAT IS ON IT IS NAMED HERE, and everything else a post or its project holds stays off by not being
 * named. A post that may not go out yet is there by its name, its hour and its stage: its words are not
 * on the page at all, so nobody can copy them.
 *
 * It reads from the top to the bottom with no script (a phone's preview of a file runs none). What it does
 * in a browser is `postingSheetPage.ts`'s, which knows this page by its data attributes.
 *
 * WHAT CHANGED is told against what the sheet said the last time it was sent (`SheetMemory`), which the
 * studio that sent it keeps: the words of a box, the hour, the picture, and whether a post that is out
 * says today what it said the day it went.
 *
 * Pure. Fetched with the folder, never at the start (ADR 0129).
 */
import { escapeHtml } from './export'
import { toNumerals, type NumeralSystem } from './numerals'
import type { Day, DayWords } from './posts'
import { momentOnSheet } from './sheetFollow'
import { COPIED_STYLE, linkDigits, linkPage, textAttrs } from './sheetOnALink'
import { aboutLine, sheetWords, type SheetLanguage } from './sheetPage'
import { frameAttrs, pictureHtml, PICTURES_STYLE, type SheetPicture } from './sheetPictures'

export type SheetState = 'ready' | 'held' | 'published'

export interface SheetPost {
  /** The post's own id, which a press on Published is said on; of something to do that is not a post
   *  (`toDo`), a name of its own. */
  on: string
  day: Day
  hour: string | null
  title: string
  /** Where it goes: "X, thread of 6 posts". */
  place: string
  pinned: boolean
  /** The picture or the film, by name and by who makes it. */
  made: string
  state: SheetState
  /** Its stage by name, for one that may not go out yet. */
  stage: string
  /** Each is copied in one piece. None on a post that may not go out. */
  texts: readonly { id: string; name: string; text: string }[]
  /** The pictures that go up, each at its own size, in their order: `key` is its file's, and `file` the name
   *  it is saved under. None on a post that may not go out. */
  pictures?: readonly { key: string; alt: string; file: string; picture?: SheetPicture }[]
}

export interface PostingSheet {
  /** Whose it is: what a phone keeps Published under. */
  id: string
  project: string
  /** The project's own time, by its id and as it is said. */
  zone: { id: string; name: string }
  posts: readonly SheetPost[]
  language: SheetLanguage
  numerals: NumeralSystem
  days: Pick<DayWords, 'day' | 'hour'>
}

/** Something to do on its day that is not a post, a new bio to paste: Done is said on it, and stays with the
 *  sheet, since no page has a stage for it. */
export const toDo = (id: string): string => `do:${id}`
export const isToDo = (on: string): boolean => on.startsWith('do:')

/** The sheet with what has been done on it as done, which only what was sent knows. */
export const withDone = (sheet: PostingSheet, memory: SheetMemory): PostingSheet => ({ ...sheet, posts: sheet.posts.map((post) => (isToDo(post.on) && memory[post.on]?.out !== undefined ? { ...post, state: 'published' } : post)) })

/** This device's own, for a project that has not said. */
export const zoneHere = (): string => Intl.DateTimeFormat().resolvedOptions().timeZone

/** "Riyadh time", «بتوقيت المملكة العربية السعودية»: a browser knows a zone's country in Arabic and not its city. */
export function zoneName(zone: string, arabic: boolean): string {
  if (!arabic) return `${zone.split('/').at(-1)!.replaceAll('_', ' ')} time`
  try {
    const said = new Intl.DateTimeFormat('ar', { timeZone: zone, timeZoneName: 'shortGeneric' }).formatToParts(0).find(({ type }) => type === 'timeZoneName')?.value
    return said ? `ب${said}` : zone
  } catch {
    return zone
  }
}

/** What the sheet said of one post when it was last sent. */
interface Said {
  texts: Record<string, string>
  facts: string
  /** When a text, or the hour and the picture (`facts`), last changed. */
  changed?: Record<string, string>
  added?: string
  /** Its name, where it goes, and the stage that keeps it back. */
  named: string
  /** What its texts were when it went out. */
  out?: string
}
export type SheetMemory = Record<string, Said>

/** How a post stands against the last time. */
export interface SheetNews {
  changed: Record<string, string>
  added: string | null
  /** It is out, and says something else now. */
  late: boolean
  /** Its texts changed with this sending. */
  fresh: boolean
}

const WORDS = {
  en: { pinned: 'pinned', of: (at: string, all: string) => `${at} of ${all}`, changed: 'Changed', added: 'Added', late: 'Changed since it was published', published: 'Published', lateDone: 'Changed since it was done', done: 'Done', picture: 'Picture', comma: ', ' },
  ar: { pinned: 'يُثبَّت', of: (at: string, all: string) => `${at} من ${all}`, changed: 'تغيّر', added: 'أُضيف', late: 'تغيّر بعد نشره', published: 'نُشر', lateDone: 'تغيّر بعد إنجازه', done: 'تم', picture: 'الصورة', comma: '، ' },
}
const wordsIn = ({ dir }: SheetLanguage) => (dir === 'rtl' ? WORDS.ar : WORDS.en)

const textsOf = (post: SheetPost): Record<string, string> => Object.fromEntries(post.texts.map(({ id, text }) => [id, text]))
/** Every text of a post as one, to be held against another day's. */
export const allOf = (texts: Record<string, string>): string => JSON.stringify(Object.entries(texts).sort(([a], [b]) => (a < b ? -1 : 1)))
/** One held back says nothing of its pictures, as of its words. */
const factsOf = ({ day, hour, made, pinned, state, pictures = [] }: SheetPost) => JSON.stringify([day, hour, made, pinned, ...(state === 'held' ? [] : pictures.map(({ key }) => key))])
const namedOf = ({ title, place, state, stage }: SheetPost) => JSON.stringify([title, place, state === 'held' && stage])

/** How many posts read otherwise in the studio than on the sheet: what an Update would take there. One
 *  whose Published came from the sheet itself is there already. */
export function sheetWaits(posts: readonly SheetPost[], memory: SheetMemory): number {
  const now = new Set(posts.map(({ on }) => on))
  const differs = (post: SheetPost) => {
    const was = memory[post.on]
    if (!was || was.facts !== factsOf(post) || was.named !== namedOf(post) || (post.state === 'published') !== (was.out !== undefined)) return true
    return post.state !== 'held' && allOf(was.texts) !== allOf(textsOf(post))
  }
  return posts.filter(differs).length + Object.keys(memory).filter((on) => !now.has(on)).length
}

/** What is new on the sheet at `now` against `before`, and what to remember of it. No `before` is the
 *  first time, when nothing is new. A post held back says no words, so its last ones are kept. */
export function sheetNews(posts: readonly SheetPost[], before: SheetMemory | null, now: string): { memory: SheetMemory; news: Record<string, SheetNews> } {
  const memory: SheetMemory = {}
  const news: Record<string, SheetNews> = {}
  for (const post of posts) {
    const was = before?.[post.on]
    const texts = post.state === 'held' ? (was?.texts ?? {}) : textsOf(post)
    const facts = factsOf(post)
    const changed: Record<string, string> = Object.fromEntries(Object.entries(was?.changed ?? {}).filter(([id]) => id === 'facts' || id in texts))
    let fresh = false
    if (was) {
      const said = Object.keys(was.texts).length > 0
      for (const [id, text] of Object.entries(texts)) if (said && was.texts[id] !== text) [changed[id], fresh] = [now, true]
      if (said && Object.keys(was.texts).some((id) => !(id in texts))) fresh = true
      if (was.facts !== facts) changed.facts = now
    }
    const added = was ? (was.added ?? null) : before ? now : null
    const out = post.state === 'published' ? (was?.out ?? allOf(was?.texts ?? texts)) : undefined
    memory[post.on] = { texts, facts, named: namedOf(post), ...(Object.keys(changed).length > 0 && { changed }), ...(added && { added }), ...(out !== undefined && { out }) }
    news[post.on] = { changed, added, late: post.state === 'published' && out !== allOf(texts), fresh }
  }
  return { memory, news }
}

const STYLE = [
  'h2{font-size:1.4rem;line-height:1.35}',
  '.days section{margin-block-end:2rem;scroll-margin-top:.75rem}',
  '.days h2{padding-block-end:.6rem;border-block-end:1px solid #d9d5c9}',
  '.days ul{list-style:none}',
  '.days a{display:grid;grid-template-columns:3.4rem 1fr auto;gap:0 .75rem;padding-block:.75rem;border-block-end:1px solid #d9d5c9;color:inherit;text-decoration:none}',
  '.hour{color:#5f5b52;font-variant-numeric:tabular-nums}',
  '.name{font-weight:600}',
  '.name small{display:block;font-size:1rem;font-weight:400;color:#5f5b52}',
  '.state{color:#5f5b52}',
  '.is-held .name{color:#5f5b52}',
  '.is-held .state{color:#9c432c}',
  '.state.is-out,.said.is-out{color:#1f6b3a}',
  '.news,.late{font-size:.95rem;color:#8a4b00}',
  '.name .news,.name .late{display:block;font-weight:400}',
  '.top{display:flex;align-items:center;justify-content:space-between;gap:1rem;color:#5f5b52}',
  '.top a{display:flex;align-items:center;min-height:48px;font-weight:600;text-decoration:none}',
  'article{margin-block-end:3rem}',
  '.facts{color:#5f5b52}',
  'article .late{margin-block:.75rem;font-size:1rem;font-weight:600}',
  'article>.state{margin-block-start:1rem;color:#9c432c;font-weight:600}',
  ...COPIED_STYLE,
  ...PICTURES_STYLE,
  '.pictures{display:flex;gap:.75rem;margin-block-start:1rem;overflow-x:auto}',
  '.pictures figure{display:grid;place-items:center;flex:none;box-sizing:border-box;height:16rem;max-width:100%;margin:0;background:#e4e0d5;border-radius:10px}',
  '.pictures .picture{height:100%;object-fit:contain}',
  '.save{margin-block-start:.75rem}',
  '.save:disabled{color:#5f5b52;cursor:default}',
  'h3{font-size:1rem;font-weight:400;color:#5f5b52}',
  '.foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.75rem 1rem;margin-block-start:1.25rem}',
  '.said{font-weight:600}',
  '.said:empty{display:none}',
  '.yes{flex:1 0 100%;min-height:56px}',
]

/** `seen` is the last press the studio had read when it made the page; `script`, for the file, is what
 *  a page on the server has from there. */
export function postingSheetHtml(sheet: PostingSheet, news: Record<string, SheetNews> = {}, { seen = '', script = '' } = {}): string {
  const { language, numerals, zone, days, posts } = sheet
  const words = wordsIn(language)
  const project = sheet.project.trim()
  const own = (text: string) => sheetWords(text, language)
  const shown = (count: number) => toNumerals(String(count), numerals)
  const digits = linkDigits(numerals)
  const when = (word: string, iso: string) => `<span class="news">${word} ${escapeHtml(momentOnSheet(iso, zone.id, language.code, digits))}</span>`
  const inDays = [...new Set(posts.map(({ day }) => day))].map((day) => ({ day, posts: posts.filter((post) => post.day === day) }))
  const idOf = ({ on }: SheetPost) => escapeHtml(`post-${on}`)
  /** Where it goes, read the way the page is though a platform's name comes first, and how it is pinned. */
  const placed = (post: SheetPost) => [`<bdi dir="${language.dir}">${escapeHtml(post.place)}</bdi>`, ...(post.pinned ? [words.pinned] : [])]
  const newsOf = (post: SheetPost) => {
    const { changed = {}, added = null } = news[post.on] ?? {}
    const last = Object.values(changed).sort().at(-1)
    return last ? when(words.changed, last) : added ? when(words.added, added) : ''
  }
  const lateLine = (post: SheetPost, tag: 'p' | 'span') => (post.state === 'held' ? '' : `<${tag} class="late"${news[post.on]?.late ? '' : ' hidden'}>${isToDo(post.on) ? words.lateDone : words.late}</${tag}>`)
  const stateOf = (post: SheetPost) => (post.state === 'published' ? (isToDo(post.on) ? words.done : words.published) : post.state === 'held' ? post.stage : '')
  const attrs = (post: SheetPost) => {
    const { late, fresh } = news[post.on] ?? {}
    return ` data-post="${escapeHtml(post.on)}" data-day="${post.day}" data-state="${post.state}"${late ? ' data-late' : ''}${isToDo(post.on) ? ' data-do' : ''}${fresh ? ' data-fresh' : ''}`
  }

  const picturesOf = (post: SheetPost) => {
    const its = post.state === 'held' ? [] : (post.pictures ?? []).flatMap(({ picture, ...one }) => (picture ? [{ ...one, picture }] : []))
    const nameOf = (at: number) => (its.length > 1 ? `${words.picture} ${words.of(shown(at + 1), shown(its.length))}` : words.picture)
    return its.length === 0 ? '' : `<div class="pictures" data-pictures>${its.map(({ picture, alt, file }, at) => `<figure${frameAttrs(picture)}><span class="wait covered">${escapeHtml(nameOf(at))}</span>${pictureHtml(picture, alt || nameOf(at), file)}</figure>`).join('')}</div>`
  }

  return linkPage({
    title: project,
    language,
    style: STYLE,
    body: { sheet: sheet.id, zone: zone.id, numerals: digits },
    seen,
    script,
    main: [
      '<div class="days" id="days">',
      `<h1>${aboutLine([own(project), own(zone.name)], language.dir)}</h1>`,
      ...inDays.flatMap(({ day, posts: its }) => [
        `<section data-day="${day}"><h2>${escapeHtml(days.day(day))}</h2><ul>`,
        ...its.map(
          (post) =>
            `<li${post.state === 'held' ? ' class="is-held"' : ''}><a href="#${idOf(post)}"><span class="hour">${post.hour ? escapeHtml(days.hour(post.hour)) : ''}</span><span class="name">${own(post.title)}<small>${placed(post).join(words.comma)}</small>${lateLine(post, 'span')}${newsOf(post)}</span><span class="state${post.state === 'published' ? ' is-out' : ''}">${escapeHtml(stateOf(post))}</span></a></li>`,
        ),
        '</ul></section>',
      ]),
      '</div>',
      ...inDays.flatMap(({ day, posts: its }) =>
        its.map((post, at) => {
          const changed = news[post.on]?.changed ?? {}
          const told = changed.facts ? when(words.changed, changed.facts) : news[post.on]?.added && Object.keys(changed).length === 0 ? newsOf(post) : ''
          return [
            `<article id="${idOf(post)}"${attrs(post)} aria-labelledby="${idOf(post)}-name">`,
            `<div class="top"><a href="#days">${escapeHtml(days.day(day))}</a>${its.length > 1 ? `<span>${words.of(shown(at + 1), shown(its.length))}</span>` : ''}</div>`,
            lateLine(post, 'p'),
            `<h2 id="${idOf(post)}-name" tabindex="-1">${own(post.title)}</h2>`,
            `<p class="facts">${aboutLine([...(post.hour ? [escapeHtml(days.hour(post.hour))] : []), ...placed(post)], language.dir)}</p>`,
            post.made ? `<p class="facts">${own(post.made)}</p>` : '',
            told ? `<p>${told}</p>` : '',
            post.state === 'held' ? `<p class="state">${escapeHtml(post.stage)}</p>` : '',
            picturesOf(post),
            ...(post.state === 'held' ? [] : post.texts).map(
              ({ id, name, text }, index) =>
                `<section data-text="${escapeHtml(id)}"><header><div><h3 id="${idOf(post)}-${index}">${escapeHtml(name)}</h3>${changed[id] ? when(words.changed, changed[id]) : ''}</div></header><pre${textAttrs(text, language.code)}>${escapeHtml(text)}</pre></section>`,
            ),
            '</article>',
          ].join('')
        }),
      ),
    ],
  })
}
