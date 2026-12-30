/**
 * Katib core: WHAT A COUNT CAME TO, AS THE PROOF OF A SENTENCE (ADR 0261): the count written out, on the
 * day it goes into a piece, and kept there as one of the piece's materials. What is counted afterwards
 * does not change it.
 *
 * It is written once, as plain words: the question, each pile's number and never without how many were
 * asked, its name, its day, and every example under the answer it was given. Those words are the
 * material's text, so the page beside the writing, a search, the research file and a copy of the studio
 * that has never heard of a count all have them. Beside them is one letter for each line, saying what the
 * line is, and that is all a reader needs to draw the number large and the examples apart. Where the two
 * no longer agree the words are read as words.
 *
 * A list that was counted again is there each time it was, the newest first, as the count's page has it.
 *
 * Every example is there, the No and the Out as well as the Yes, so that somebody else can answer the
 * question again. Two the writer joined stand together.
 *
 * Fetched with a count or a proof, never at the start (ADR 0129). Pure.
 */
import { langAttr } from './deliveredWords'
import type { MaterialItem, StudioDocument } from './document'
import { blockDirection, escapeHtml } from './export'
import { examplesIn, listsOf, pilesOf, safeAddress, tallyOf, yesOnce, type Answer, type Counted } from './count'
import { sheetPage, sheetWords, type SheetLanguage } from './sheetPage'
import { listComma } from './listWords'

/** What each line is: the question, a pile's name, its number, its day, how many without the repeats, the
 *  answer over a list, an example, one that is the same thing as the line before, who it is from, its
 *  address, and an empty line. */
const LINES = {
  question: 'q',
  pile: 'p',
  number: 'n',
  day: 'd',
  once: 'r',
  answer: 'h',
  example: 'e',
  same: 's',
  from: 'f',
  address: 'a',
  empty: '-',
} as const
export type ProofLineKind = keyof typeof LINES
const KIND = Object.fromEntries(Object.entries(LINES).map(([kind, letter]) => [letter, kind])) as Record<string, ProofLineKind>

/** The words of the count's own page, in the language of its question. */
export interface ProofWords {
  yes: string
  no: string
  out: string
  pile: string
  of: (number: string) => string
  once: (number: string) => string
  number: (n: number) => string
  day: (day: string) => string
  wholeDay: (day: string) => string
  lang: string
}

/** The count of a document, written out, with where its first number stands; null where nothing is counted. */
export function proofOf(doc: Pick<StudioDocument, 'title' | 'piles' | 'counted'>, words: ProofWords): (Pick<MaterialItem, 'title' | 'body'> & { proof: string; number: { start: number; end: number } }) | null {
  const piles = listsOf(pilesOf(doc)).flat().flatMap(({ id, name, day }) => (day ? [{ name: name.trim(), day, examples: examplesIn(doc, id) }] : []))
  if (piles.length === 0) return null
  const lines: [ProofLineKind, string][] = []
  const add = (kind: ProofLineKind, text: string | undefined) => {
    const line = text?.replace(/\s+/g, ' ').trim()
    if (line || kind === 'empty') lines.push([kind, line ?? ''])
  }
  const list = (says: string, groups: readonly { one: Counted; with: readonly Counted[] }[]) => {
    if (groups.length === 0) return
    add('empty', '')
    add('answer', says)
    for (const { one, with: same } of groups)
      for (const each of [one, ...same]) {
        add(each === one ? 'example' : 'same', each.text)
        add('from', each.from)
        add('address', each.address)
      }
  }
  add('question', doc.title)
  const came = piles.map(({ name, day, examples }, at) => {
    const { yes, of } = tallyOf(examples)
    const number = `${words.number(yes)} ${words.of(words.number(of))}`
    const once = yesOnce(examples)
    if (at > 0) add('empty', '')
    add('number', number)
    add('pile', name)
    add('day', words.wholeDay(day))
    if (once.length < yes) add('once', words.once(words.number(once.length)))
    const said = (answer: Answer) => examples.filter((one) => one.answer === answer).map((one) => ({ one, with: [] }))
    list(words.yes, once)
    list(words.no, said('no'))
    list(words.out, said('out'))
    return number
  })
  const comma = listComma(words.lang)
  const [day, ...others] = new Set(piles.map((pile) => pile.day))
  const before = lines.slice(0, lines.findIndex(([kind]) => kind === 'number'))
  const start = before.reduce((length, [, text]) => length + text.length + 1, 0)
  return {
    title: [...came, ...(others.length === 0 ? [words.day(day!)] : [])].join(comma),
    body: lines.map(([, text]) => text).join('\n'),
    proof: lines.map(([kind]) => LINES[kind]).join(''),
    number: { start, end: start + came[0]!.length },
  }
}

export interface ProofLine {
  kind: ProofLineKind
  start: number
  end: number
}

/** A material's lines and what each is, or null where it is not a count written out. */
export function proofLines({ body, proof }: Pick<MaterialItem, 'body' | 'proof'>): ProofLine[] | null {
  if (!proof) return null
  const lines = body.split('\n')
  if (lines.length !== proof.length) return null
  let at = 0
  return lines.map((line, index) => {
    const start = at
    at += line.length + 1
    return { kind: KIND[proof[index]!] ?? 'example', start, end: start + line.length }
  })
}

const STYLE = [
  'main{max-width:44rem}',
  'section+section{border-block-start:1px solid #ddd;margin-block-start:2.5rem;padding-block-start:2.5rem}',
  '.number{font-size:3rem;font-weight:600;line-height:1.2;margin-block-start:1rem;font-variant-numeric:tabular-nums}',
  'h3{font-size:1rem;margin:2rem 0 .5rem}',
  'ul{list-style:none;margin:0;padding:0}',
  'li{border-block-end:1px solid #ddd;padding-block:.6rem;break-inside:avoid;overflow-wrap:anywhere}',
]

/** The counts of a piece as one page anybody can open, for whoever wants to check them. */
export function proofPage(proofs: readonly MaterialItem[], name: string, language: SheetLanguage): string {
  const line = (text: string, className = 'about') => {
    const dir = blockDirection(language.dir === 'rtl', text)
    return `<p class="${className}" dir="${dir}"${langAttr(text, language.code)}>${escapeHtml(text)}</p>`
  }
  const sections = proofs.map((material) => {
    const out: string[] = []
    let list = false
    let item: string[] = []
    const closeItem = () => {
      if (item.length > 0) out.push(`<li>${item.join('')}</li>`)
      item = []
    }
    const closeList = () => {
      closeItem()
      if (list) out.push('</ul>')
      list = false
    }
    for (const { kind, start, end } of proofLines(material) ?? []) {
      const text = material.body.slice(start, end)
      if (kind === 'empty') closeList()
      else if (kind === 'question') out.push(`<h2 dir="${blockDirection(language.dir === 'rtl', text)}">${sheetWords(text, language)}</h2>`)
      else if (kind === 'answer') {
        closeList()
        out.push(`<h3 dir="${blockDirection(language.dir === 'rtl', text)}">${sheetWords(text, language)}</h3>`, '<ul>')
        list = true
      } else if (kind === 'example') {
        closeItem()
        item.push(line(text, 'example'))
      } else if (kind === 'same') item.push(line(text, 'example'))
      else if (kind === 'address') {
        const to = safeAddress(text)
        item.push(to ? `<p class="about"><a dir="ltr" href="${escapeHtml(to)}">${escapeHtml(to)}</a></p>` : line(text))
      } else if (list) item.push(line(text))
      else out.push(line(text, kind === 'number' ? 'number' : 'about'))
    }
    closeList()
    return ['<section>', ...out, '</section>']
  })
  return sheetPage(name, language, ['<main>', `<h1>${sheetWords(name, language)}</h1>`, ...sections.flat(), '</main>'], STYLE)
}
