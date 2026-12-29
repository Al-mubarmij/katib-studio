/**
 * Katib core: WHAT WENT OUT, TO WHOM AND WHEN (ADR 0259 point 9). Each hand-over keeps the words that went, so
 * that the next one can say what changed since, and a corrected fact who still has the old words.
 *
 * WHAT IS STORED, on the project, each a record of its own in a shared one. A hand-over (`HandOver`) names a
 * person, a moment, what was ticked, and for each page the state of it that went. A state (`OutPage`) is that
 * page's title and words, kept once however many people have it: two people who hand the same page over at
 * once write the same state, since its id is made from what is in it. Neither is ever edited.
 *
 * HOW MUCH. For each person the last three hand-overs, and any older one that is still the last to have given
 * them some page: `LAST_KEPT`. A state no hand-over names goes. Over `MOST_WORDS` characters in one project the
 * words of the oldest states are let go, never those just handed over: who had the page and when stays, and
 * the next hand-over says that the words from then are no longer kept.
 *
 * WORDS DELETED FOR GOOD (`deleteForGood.ts`) are not kept alive here: a part whose words rested on a material
 * names it (`from`), and lets go of its words with it. A page deleted for good takes all of its own.
 *
 * Words with a last day (ADR 0259 point 8) are kept with both wordings and the day (`OutPart.until`).
 *
 * Pure. Fetched with Hand off, a fact or an ad (ADR 0129).
 */
import type { Project } from './project'

/** Words that stand until a day or an hour of it (`lastDay.ts`), and those that come after them. */
export interface OutUntil {
  ends: string
  now: string
  words: string
}

/** One part of a page, as it went. A fact of the page, its day or its address, is a part whose id starts with
 *  `@`. */
export interface OutPart {
  id: string
  label: string
  words: string
  /** The name it goes by where it is built in (`strings.csv`). */
  key?: string
  /** The page's own translations of it, by language. */
  in?: Readonly<Record<string, string>>
  /** The writer's note for whoever builds from it. */
  note?: string
  /** The file of the picture it goes with. */
  picture?: string
  /** The materials its words rest on. */
  from?: readonly string[]
  /** Its words were let go, with the material they came from. */
  letGo?: true
  /** Its words that have a last day. */
  until?: readonly OutUntil[]
}

/** A page as it went. `parts` is absent once its words were let go. */
export interface OutPage {
  id: string
  page: string
  title: string
  /** The language the page is in. */
  in?: string
  parts?: readonly OutPart[]
}

export interface HandOver {
  id: string
  at: string
  /** For whom, as the writer named them; '' where nobody was named. */
  for: string
  /** What was ticked, and the folder's language: the next one for the same person starts from them. */
  items: readonly string[]
  language: string
  /** The pages chosen, where not all of them were. */
  only?: readonly string[]
  /** Each page that went, by its id, and the state of it. */
  pages: Readonly<Record<string, string>>
}

type Carrier = Pick<Project, 'handOvers' | 'wentOut'>

/** For each person, so many are kept whole. */
export const LAST_KEPT = 3
/** Characters of words in one project, about twice what a campaign of forty-five pages holds. */
export const MOST_WORDS = 400_000

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
export const isHandOver = (value: unknown): value is HandOver =>
  isRecord(value) && typeof value.id === 'string' && typeof value.at === 'string' && typeof value.for === 'string' && isRecord(value.pages) && Array.isArray(value.items)
export const isOutPage = (value: unknown): value is OutPage =>
  isRecord(value) && typeof value.id === 'string' && typeof value.page === 'string' && typeof value.title === 'string' && (value.parts === undefined || (Array.isArray(value.parts) && value.parts.every((part) => isRecord(part) && typeof part.id === 'string' && typeof part.words === 'string')))

/** The hand-overs, the last first. */
export const handOversOf = (project: Carrier | null | undefined): HandOver[] =>
  (project?.handOvers ?? []).filter(isHandOver).sort((a, b) => (a.at === b.at ? (a.id < b.id ? 1 : -1) : a.at < b.at ? 1 : -1))
const statesOf = (project: Carrier | null | undefined): Map<string, OutPage> => new Map((project?.wentOut ?? []).filter(isOutPage).map((state) => [state.id, state]))

/** The people something was handed to, the last first. */
export const handedTo = (project: Carrier | null | undefined): string[] => [...new Set(handOversOf(project).map((one) => one.for))].filter(Boolean)

/** One name however it is typed. */
export const samePerson = (a: string, b: string): boolean => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase()
export const handOversFor = (project: Carrier | null | undefined, person: string): HandOver[] => handOversOf(project).filter((one) => samePerson(one.for, person))

export interface Held {
  at: string
  /** The page as it went, or null where it is not here. */
  state: OutPage | null
}
/** What a person has of each page, by the page: the last state they were given, as of `since` where one of
 *  their hand-overs is named. */
export function heldBy(project: Carrier | null | undefined, person: string, since?: string): Map<string, Held> {
  const states = statesOf(project)
  const theirs = handOversFor(project, person)
  const from = since === undefined ? 0 : theirs.findIndex(({ id }) => id === since)
  const held = new Map<string, Held>()
  for (const { at, pages } of theirs.slice(from < 0 ? 0 : from))
    for (const [page, state] of Object.entries(pages)) if (!held.has(page)) held.set(page, { at, state: states.get(state) ?? null })
  return held
}

export interface Holder {
  who: string
  at: string
  state: OutPage | null
}
/** Who has a page, and as what, the last to be given it first. */
export const holdersOf = (project: Carrier | null | undefined, page: string): Holder[] =>
  ['', ...handedTo(project)]
    .flatMap((who) => {
      const held = heldBy(project, who).get(page)
      return held ? [{ who, ...held }] : []
    })
    .sort((a, b) => (a.at < b.at ? 1 : -1))

/** The names of those who have a page, for the row of it in the Trash. */
export const namesOfHolders = (project: Carrier | null | undefined, page: string): string[] => holdersOf(project, page).flatMap(({ who }) => (who ? [who] : []))

/** 53 bits of what is in it (cyrb53): two states of one page are the same only where their words are. */
function digest(text: string): string {
  let [a, b] = [0xdeadbeef, 0x41c6ce57]
  for (let at = 0; at < text.length; at += 1) {
    const code = text.charCodeAt(at)
    a = Math.imul(a ^ code, 2654435761)
    b = Math.imul(b ^ code, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36)
}
export const outPage = (page: string, title: string, language: string, parts: readonly OutPart[]): OutPage => ({ id: `${page}:${digest(JSON.stringify([title, language, parts]))}`, page, title, in: language, parts })

const sizeOf = ({ title, parts = [] }: OutPage): number =>
  title.length + parts.reduce((sum, { label, words, note = '', in: into, until = [] }) => sum + label.length + words.length + note.length + until.reduce((all, one) => all + one.now.length + one.words.length, 0) + Object.values(into ?? {}).reduce((all, text) => all + text.length, 0), 0)

const withoutWords = ({ parts: _words, ...state }: OutPage): OutPage => state

/** Characters of words the project keeps of what went out. */
export const keptWords = (project: Carrier | null | undefined): number => (project?.wentOut ?? []).filter(isOutPage).reduce((sum, state) => sum + (state.parts ? sizeOf(state) : 0), 0)

/** What is still needed of them, with the words of the oldest let go where there is too much. */
export function withoutTheOldest<T extends Carrier>(project: T, most = MOST_WORDS): T {
  const seen = new Map<string, number>()
  const has = new Set<string>()
  const kept = handOversOf(project).filter((one) => {
    const who = one.for.trim().toLocaleLowerCase()
    const before = seen.get(who) ?? 0
    seen.set(who, before + 1)
    const fresh = Object.keys(one.pages).filter((page) => !has.has(`${who}\n${page}`))
    for (const page of fresh) has.add(`${who}\n${page}`)
    return before < LAST_KEPT || fresh.length > 0
  })
  const states = statesOf(project)
  const named: string[] = [...new Set(kept.flatMap(({ pages }) => Object.values(pages)))].filter((id) => states.has(id))
  const last = new Set(Object.values(kept[0]?.pages ?? {}))
  let held = 0
  const wentOut = named.map((id) => {
    const state = states.get(id)!
    held += sizeOf(state)
    return held <= most || last.has(id) || !state.parts ? state : withoutWords(state)
  })
  const ids = new Set(kept.map(({ id }) => id))
  return put(project, (project.handOvers ?? []).filter(({ id }) => ids.has(id)), wentOut)
}

const { stringify } = JSON
function put<T extends Carrier>(project: T, handOvers: readonly HandOver[], wentOut: readonly OutPage[]): T {
  const { handOvers: before, wentOut: held, ...rest } = project
  const same = <V>(now: readonly V[], was: readonly V[] | undefined) => (was && now.length === was.length && now.every((one, at) => one === was[at] || stringify(one) === stringify(was[at])) ? was : now)
  const [over, out] = [same(handOvers, before), same(wentOut, held)]
  if (over === before && out === held) return project
  return { ...(rest as T), ...(over.length > 0 && { handOvers: over as HandOver[] }), ...(out.length > 0 && { wentOut: out as OutPage[] }) }
}

/** This hand-over kept, with the words that went. */
export function withHandOver<T extends Carrier>(project: T, over: Omit<HandOver, 'pages'>, pages: readonly OutPage[], most?: number): T {
  const here = statesOf(project)
  return withoutTheOldest(
    {
      ...project,
      handOvers: [...(project.handOvers ?? []), { ...over, for: over.for.trim(), pages: Object.fromEntries(pages.map(({ page, id }) => [page, id])) }],
      wentOut: [...(project.wentOut ?? []).filter(({ id }) => !pages.some((one) => one.id === id && !here.get(id)?.parts)), ...pages.filter(({ id }) => !here.get(id)?.parts)],
    },
    most,
  )
}

/** One taken back: the folder was made and never sent. */
export const withoutHandOver = <T extends Carrier>(project: T, id: string): T =>
  (project.handOvers ?? []).some((one) => one.id === id) ? withoutTheOldest({ ...project, handOvers: project.handOvers!.filter((one) => one.id !== id) }) : project

/** The words of pages deleted for good let go. Who had them and when stays. */
export function withoutPagesWords<T extends Carrier>(project: T, pages: ReadonlySet<string>): T {
  if (!(project.wentOut ?? []).some(({ page, parts }) => parts && pages.has(page))) return project
  return { ...project, wentOut: project.wentOut!.map((state) => (pages.has(state.page) ? withoutWords(state) : state)) }
}

/** What came back about an ad, by the ad and a day or a name (`adSheet.ts`). */
export const REFUSED = 'refused'
export const FIGURES = 'adFigures'

type NewId = (id: string) => string | undefined
/** The same in an opened file, whose pages, parts and materials have new ids. */
export function withOutIds<T extends Carrier & Named>(from: T, ids: { page: NewId; part: NewId; material: NewId }): T {
  /** `page`, `page:translation`, `page day` or `page figure`. */
  const ofPage: NewId = (id) => {
    const [, page = '', rest] = /^([^ :]*)(.*)$/s.exec(id)!
    const now = ids.page(page)
    return now && now + rest
  }
  const metadata = { ...from.metadata }
  for (const [which, again] of [[KEYS, ids.part], [AD_NAMES, ofPage], [REFUSED, ofPage], [FIGURES, ofPage]] as const) {
    const held = metadata[which]
    if (!isRecord(held)) continue
    const now = Object.entries(held).flatMap(([id, said]) => (again(id) === undefined ? [] : [[again(id)!, said] as const]))
    if (now.length > 0) metadata[which] = Object.fromEntries(now)
    else delete metadata[which]
  }
  const project = from.metadata ? { ...from, metadata } : from
  if (!project.handOvers && !project.wentOut) return project
  const states = new Map<string, string>()
  const wentOut = (project.wentOut ?? []).filter(isOutPage).map((state) => {
    const page = ids.page(state.page) ?? state.page
    const id = `${page}:${state.id.slice(state.page.length + 1)}`
    states.set(state.id, id)
    const parts = state.parts?.map((part) => ({ ...part, id: ids.part(part.id) ?? part.id, ...(part.from && { from: part.from.map((one) => ids.material(one) ?? one) }) }))
    return { ...state, id, page, ...(parts && { parts }) }
  })
  return put(
    project,
    (project.handOvers ?? []).filter(isHandOver).map((over) => ({ ...over, ...(over.only && { only: over.only.map((page) => ids.page(page) ?? page) }), pages: Object.fromEntries(Object.entries(over.pages).map(([page, state]) => [ids.page(page) ?? page, states.get(state) ?? state])) })),
    wentOut,
  )
}

/** A duplicate of the project: nobody has its words yet. */
export function asNobodys<T extends Carrier & Named>({ handOvers: _over, wentOut: _out, ...project }: T): T {
  const { [KEYS]: _keys, [AD_NAMES]: _names, [REFUSED]: _refused, [FIGURES]: _figures, ...metadata } = project.metadata ?? {}
  return { ...project, ...(project.metadata && { metadata }) } as T
}

/** The names that went out: a string's, by its part, and an ad's. On the project and not on the part, so a
 *  version put back, or a part moved to another page, does not change what somebody built with. */
export const KEYS = 'outKeys'
export const AD_NAMES = 'adNames'
type Named = Pick<Project, 'metadata'>
export function namesOut(project: Named | null | undefined, which: typeof KEYS | typeof AD_NAMES): Readonly<Record<string, string>> {
  const held = project?.metadata?.[which]
  return isRecord(held) ? (held as Record<string, string>) : {}
}
/** The names of what is handed over now (`outPages.ts` gives one already out its own). */
export function withNamesOut<T extends Named>(project: T, which: typeof KEYS | typeof AD_NAMES, names: Readonly<Record<string, string>>): T {
  const held = namesOut(project, which)
  const fresh = Object.entries(names).filter(([id, name]) => held[id] !== name)
  return fresh.length === 0 ? project : { ...project, metadata: { ...project.metadata, [which]: { ...held, ...Object.fromEntries(fresh) } } }
}
