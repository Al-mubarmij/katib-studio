/**
 * Katib core: WHAT CHANGED SINCE THE LAST ONE (ADR 0259 point 9). The pages as somebody has them beside the
 * pages as they go out now: a part whose words are others, one that is new, one that is gone, and one that only
 * moved. A part is the same one by its id, so another heading or another place does not make it new.
 *
 * The start page prints it (`startPage.ts`) and Hand off shows it. Pure.
 */
import type { Held, OutPage, OutPart, OutUntil } from './handOver'
import { longestDown } from './levelRows'

/** One language of a part, before and now; one side is absent where it was not there. */
export interface WordsChange {
  language: string
  was?: string
  now?: string
}
export interface PartChange {
  id: string
  kind: 'changed' | 'new' | 'gone' | 'moved'
  label: string
  key?: string
  /** The name it went out by before, where it has another. */
  keyWas?: string
  /** Only the languages that differ; of a part that moved, its words. */
  words: readonly WordsChange[]
  note?: { was?: string; now?: string }
  /** Its words that have a last day: then, and now. */
  until?: { was?: readonly OutUntil[]; now?: readonly OutUntil[] }
  /** It goes with another picture. */
  picture?: true
  /** The words it had then were deleted for good. */
  letGo?: true
}
export interface PageChange {
  page: string
  title: string
  /** Its title then, where it was another. */
  titleWas?: string
  /** `left`: they have it, and it is not in this folder. `unkept`: the words from then are no longer here. */
  kind: 'new' | 'changed' | 'same' | 'gone' | 'left' | 'unkept'
  language?: string
  /** When they were last given it. */
  at?: string
  parts: readonly PartChange[]
  /** How many parts are as they were. */
  same: number
}

const sides = (language: string, was: string | undefined, now: string | undefined): WordsChange[] =>
  (was ?? '') === (now ?? '') ? [] : [{ language, ...(was && { was }), ...(now && { now }) }]

const untilsOver = (was: OutPart['until'], now: OutPart['until']) => (JSON.stringify(was ?? []) === JSON.stringify(now ?? []) ? {} : { until: { ...(was && { was }), ...(now && { now }) } })

function partChange(was: OutPart, now: OutPart, language: string, moved: boolean): PartChange | null {
  const words = was.letGo
    ? sides(language, undefined, now.words)
    : [...sides(language, was.words, now.words), ...[...new Set([...Object.keys(was.in ?? {}), ...Object.keys(now.in ?? {})])].flatMap((into) => sides(into, was.in?.[into], now.in?.[into]))]
  const differs = {
    ...(was.key !== undefined && now.key !== undefined && was.key !== now.key && { keyWas: was.key }),
    ...((was.note ?? '') !== (now.note ?? '') && !was.letGo && { note: { ...(was.note && { was: was.note }), ...(now.note && { now: now.note }) } }),
    ...(!was.letGo && untilsOver(was.until, now.until)),
    ...((was.picture ?? '') !== (now.picture ?? '') && { picture: true as const }),
    ...(was.letGo && !now.letGo && { letGo: true as const }),
  }
  const of = { id: now.id, label: now.label, ...(now.key !== undefined && { key: now.key }) }
  if (words.length > 0 || Object.keys(differs).length > 0) return { ...of, kind: 'changed', words, ...differs }
  return moved ? { ...of, kind: 'moved', words: [{ language, now: now.words }] } : null
}

const whole = (part: OutPart, language: string, kind: 'new' | 'gone'): PartChange => {
  const side = kind === 'new' ? 'now' : 'was'
  return {
    id: part.id,
    kind,
    label: part.label,
    ...(part.key !== undefined && { key: part.key }),
    words: part.letGo ? [] : [{ language, [side]: part.words }, ...Object.entries(part.in ?? {}).map(([into, words]) => ({ language: into, [side]: words }))],
    ...(part.note && { note: { [side]: part.note } }),
    ...(part.until && { until: { [side]: part.until } }),
    ...(part.letGo && { letGo: true }),
  }
}

/** Two states of one page. What is gone stands where it stood, after the part it followed. */
function pageParts(was: readonly OutPart[], now: readonly OutPart[], language: string): { parts: PartChange[]; same: number } {
  const before = new Map(was.map((part, at) => [part.id, { part, at }]))
  const here = new Set(now.map(({ id }) => id))
  const inPlace = longestDown(now.flatMap(({ id }) => before.get(id)?.at ?? []))
  const goneAfter = new Map<string, PartChange[]>()
  let last = ''
  for (const part of was) {
    if (here.has(part.id)) last = part.id
    else goneAfter.set(last, [...(goneAfter.get(last) ?? []), whole(part, language, 'gone')])
  }
  let same = 0
  const parts = now.flatMap((part) => {
    const held = before.get(part.id)
    const change = held ? partChange(held.part, part, language, !inPlace.has(held.at)) : whole(part, language, 'new')
    if (!change) same += 1
    return [...(change ? [change] : []), ...(goneAfter.get(part.id) ?? [])]
  })
  return { parts: [...(goneAfter.get('') ?? []), ...parts], same }
}

/**
 * Each page of this folder against what they have of it, then each they have that is not in it. `here` says
 * whether a page is still in the project. Null where they were never given anything.
 */
export function changesSince(held: ReadonlyMap<string, Held>, now: readonly OutPage[], here: (page: string) => boolean): PageChange[] | null {
  if (held.size === 0) return null
  const going = new Set(now.map(({ page }) => page))
  return [
    ...now.map(({ page, title, in: language = '', parts = [] }): PageChange => {
      const has = held.get(page)
      const of = { page, title, language }
      if (!has) return { ...of, kind: 'new', parts: parts.map((part) => whole(part, language, 'new')), same: 0 }
      if (!has.state?.parts) return { ...of, kind: 'unkept', at: has.at, parts: [], same: 0 }
      const { parts: changed, same } = pageParts(has.state.parts, parts, language)
      const titleWas = has.state.title === title ? {} : { titleWas: has.state.title }
      return { ...of, ...titleWas, kind: changed.length > 0 || 'titleWas' in titleWas ? 'changed' : 'same', at: has.at, parts: changed, same }
    }),
    ...[...held].flatMap(([page, { at, state }]): PageChange[] => {
      if (going.has(page)) return []
      const kind = here(page) ? 'left' : 'gone'
      const language = state?.in ?? ''
      return [{ page, title: state?.title ?? '', language, kind, at, parts: kind === 'gone' ? (state?.parts ?? []).map((part) => whole(part, language, 'gone')) : [], same: 0 }]
    }),
  ]
}

/** How many parts are changed, new, gone or moved. */
export const countOf = (changes: readonly PageChange[], kind: PartChange['kind']): number => changes.reduce((sum, { parts }) => sum + parts.filter((part) => part.kind === kind).length, 0)

/** The parts of a page that somebody has in other words than it has now: what a corrected fact asks. */
export function staleFor(held: Held, now: OutPage): Set<string> {
  return new Set(held.state?.parts ? pageParts(held.state.parts, now.parts ?? [], now.in ?? '').parts.filter(({ kind }) => kind === 'changed' || kind === 'gone').map(({ id }) => id) : [])
}
