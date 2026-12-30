/**
 * FACTS SENT TO BE ANSWERED, ONE AFTER ANOTHER (ADR 0259 points 3 and 5): the page a lawyer reads with
 * no account. Each fact as it is said in both languages, when only it is true, what proves it and the
 * sentence round it in every place that says it, with Approve and Request a change under it.
 *
 * WHAT LEAVES IS NAMED HERE: the project's name, who sends it, and of each chosen fact its words, its
 * condition, the words of its proof, and each sentence with the name of its page. What it is called in the
 * studio, how it was said before, who settled it and why, its answers, its questions and the name of the
 * material that proves it stay off by not being named (`factsPage.test.ts` puts a word in each).
 *
 * An answer covers the words and the condition, as they read then (`pageOfFact`).
 *
 * Pure. Fetched with the window that sends it (ADR 0129).
 */
import { coveredNow, type Asked } from './answers'
import { formAfter } from './countedNouns'
import { beside, langAttr } from './deliveredWords'
import type { StudioDocument } from './document'
import { blockDirection, escapeHtml, linesToHtml } from './export'
import type { FactPlace } from './factPlaces'
import { pageOfFact, type Fact } from './projectFacts'
import { ANSWERS_STYLE } from './pagesTogether'
import { inShownNumerals, type Outgoing } from './shownNumerals'

export interface FactsPage {
  project: string
  /** Who sends it, where the studio knows. */
  from?: string
  language: { code: string; dir: 'ltr' | 'rtl' }
  numerals?: Outgoing['numerals']
  /** Each with its places, in the project's order, and what each page is called. */
  facts: readonly { fact: Fact; places: readonly { page: string; place: FactPlace }[] }[]
}

/** The places of a page that somebody who answers for a fact sees: all that say it, those that still say it as it
 *  was among them, but not one the writer said is so on purpose. */
export const placesShown = (places: readonly FactPlace[], fact: Fact): FactPlace[] => places.filter((place) => place.fact === fact && !(place.old && place.ignored))

/** What each mark on the page stands for. Two facts are two marks, whatever they say. */
export const asksOfFacts = (facts: readonly Fact[]): Asked[] =>
  facts.map((fact, index) => ({ on: String(index + 1), documentId: fact.id, covers: coveredNow(pageOfFact(fact), { page: true }) }))

const FEW = { one: 'ادعاء للمراجعة', many: 'ادعاءً للمراجعة', few: 'ادعاءات للمراجعة' }
/** «11 ادعاءً للمراجعة», "1 claim to review". */
export function claimsToReview(count: number, arabic: boolean): string {
  if (!arabic) return count === 1 ? '1 claim to review' : `${count} claims to review`
  if (count === 1) return 'ادعاء واحد للمراجعة'
  if (count === 2) return 'ادعاءان للمراجعة'
  return `${count} ${FEW[formAfter(count) ?? 'one']}`
}

/** The sentence of its line that says the fact, and where in it. */
export function sentenceRound({ line, shown }: Pick<FactPlace, 'line' | 'shown'>): { text: string; at: number; end: number } {
  let [from, to] = [line.length, 0]
  for (const { segment, index } of new Intl.Segmenter(undefined, { granularity: 'sentence' }).segment(line)) {
    if (index < shown.end && index + segment.length > shown.at) [from, to] = [Math.min(from, index), Math.max(to, index + segment.length)]
  }
  const raw = line.slice(from, to)
  const lead = raw.length - raw.trimStart().length
  return { text: raw.trim(), at: shown.at - from - lead, end: Math.min(shown.end - from - lead, raw.trim().length) }
}

const STYLE = [
  ANSWERS_STYLE,
  '.said{font-size:1.25rem;line-height:1.5;margin:0 0 .5rem}',
  '.small{font-size:.95rem;margin:0 0 .25rem;color:#5f5b52}',
  '.proof{margin:1rem 0;padding:.75rem 1rem;background:#fff;border:1px solid #d9d5c9;border-radius:8px}',
  '.proof p,.places p{margin:0}',
  '.places{list-style:none;margin:1rem 0 0;padding:0}',
  '.places li{border-top:1px solid #d9d5c9;padding:.6rem 0}',
  '.places mark{background:none;color:inherit;font-weight:700}',
].join('')

/** The page. `asks` marks each fact, in `asksOfFacts`'s order. */
export function factsPageHtml({ project, from, language, numerals, facts }: FactsPage, asks: readonly Asked[] = asksOfFacts(facts.map(({ fact }) => fact))): string {
  const rtl = language.dir === 'rtl'
  const attrs = (words: string) => ` dir="${blockDirection(rtl, words)}"${langAttr(words, language.code)}`
  const shown = (body: string): string => inShownNumerals({ id: '', title: '', formatId: '', status: 'draft', createdAt: '', updatedAt: '', sections: [{ id: '1', title: '', body }] } satisfies StudioDocument, numerals).sections[0]!.body
  const lines = (body: string) => body.split('\n').filter((line) => line.trim() !== '').map(shown)
  const small = (words: string) => `<p class="small">${escapeHtml(words)}</p>`
  const say = rtl ? { from: 'من', only: 'فقط إذا', proof: 'الإثبات', of: 'من' } : { from: 'From', only: 'Only if', proof: 'Proof', of: 'of' }
  const title = claimsToReview(facts.length, rtl)
  const bdi = (words: string) => `<bdi${attrs(words)}>${escapeHtml(words)}</bdi>`
  // The page's own word before a name runs the page's way, whichever letters the name is in.
  const above = [...(project.trim() ? [bdi(project.trim())] : []), ...(from?.trim() ? [`${say.from} ${bdi(from.trim())}`] : [])]

  return [
    '<!doctype html>',
    `<html lang="${escapeHtml(language.code)}"${rtl ? ' dir="rtl"' : ''}>`,
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>${escapeHtml(project.trim() ? `${title} · ${beside(project.trim(), language.dir)}` : title)}</title>`,
    `<style>${STYLE}</style>`,
    '</head>',
    '<body>',
    ...(above.length > 0 ? [`<p class="from">${above.join(' · ')}</p>`] : []),
    `<h1${attrs(title)}>${escapeHtml(title)}</h1>`,
    ...facts.flatMap(({ fact, places }, index) => {
      const mark = asks[index]?.on
      const { sections } = pageOfFact(fact)
      const words = sections.filter(({ id }) => !id.endsWith('/condition'))
      // The page's own language first.
      if (rtl) words.reverse()
      const condition = sections.find(({ id }) => id.endsWith('/condition'))
      const seen = new Set<string>()
      const said = places.flatMap(({ page, place }) => {
        const { text, at, end } = sentenceRound(place)
        const key = JSON.stringify([page, text])
        if (seen.has(key)) return []
        seen.add(key)
        const out = shown(text)
        const inside = out.length === text.length && at >= 0 ? `${escapeHtml(out.slice(0, at))}<mark>${escapeHtml(out.slice(at, end))}</mark>${escapeHtml(out.slice(end))}` : escapeHtml(out)
        return [`<li><p class="small"${attrs(page)}>${escapeHtml(page)}</p><p${attrs(text)}>${inside}</p></li>`]
      })
      return [
        `<article${mark === undefined ? '' : ` data-answer="${escapeHtml(mark)}"`} aria-label="${escapeHtml(words[0]?.body ?? '')}">`,
        ...(facts.length > 1 ? [small(`${index + 1} ${say.of} ${facts.length}`)] : []),
        ...words.map(({ id, body }) => `<section data-section-id="${escapeHtml(id)}"><pre class="script said"${attrs(body)}>${escapeHtml(shown(body))}</pre></section>`),
        ...(condition ? [`<section data-section-id="${escapeHtml(condition.id)}">${small(say.only)}<pre class="script"${attrs(condition.body)}>${linesToHtml(shown(condition.body))}</pre></section>`] : []),
        ...(fact.proof?.quote.trim() ? [`<div class="proof">${small(say.proof)}${lines(fact.proof.quote).map((line) => `<p${attrs(line)}>${escapeHtml(line)}</p>`).join('')}</div>`] : []),
        ...(said.length > 0 ? [`<ul class="places">${said.join('')}</ul>`] : []),
        '</article>',
      ]
    }),
    '</body>',
    '</html>',
    '',
  ].join('\n')
}
