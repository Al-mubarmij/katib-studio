/**
 * WHAT CATCH UP HOLDS NOW (ADR 0259 point 7), worked out in one place while the project is open
 * (`catchingUp.ts`, drawn nowhere) and read by the view, the Inspector, a phone's project screen and Hand
 * off's lines. Kept nowhere: every line is read again from the pages, their suggestions and what the
 * server says of who opened and wrote what (`catchUpServer.ts`).
 */
import { useSyncExternalStore } from 'react'
import type { PageChanged, Question, Waiting } from '@katib/core/catchUp'
import type { StudioDocument } from '@katib/core'
import type { Until } from '@katib/core/lastDay'
import { pageSuggestions, type PageSuggestion } from '@katib/core/sharedProject/suggestions'
import type { Node as PMNode } from 'prosemirror-model'
import type { StudioStorage } from '@/shared/persistence/studioStorage'

export interface Caught {
  projectId: string | null
  /** Its id on the server, or null in a project of the writer's own. */
  sharedId: string | null
  /** By their ids, and the facts somebody said something of, each read as a page is (`pageOfFact`). */
  pages: ReadonlyMap<string, StudioDocument>
  forYou: readonly Waiting[]
  fromOthers: readonly Question[]
  changed: readonly PageChanged[]
  /** What the pages changed since: when this person was last here. */
  since: number | null
  /** The accounts in the project, once the server has said. */
  members: ReadonlySet<string> | null
  /** The places whose words have a last day, on the pages that have not gone out, for whoever may put them back. */
  untils: readonly HeldUntil[]
  /** The last days that are over, by the project's clock. */
  over: ReadonlySet<string>
  /** Every page has been read. */
  ready: boolean
}
export interface HeldUntil {
  page: StudioDocument
  until: Until
}

export const NOTHING: Caught = { projectId: null, sharedId: null, pages: new Map(), forYou: [], fromOthers: [], changed: [], since: null, members: null, untils: [], over: new Set(), ready: false }
let caught = NOTHING
/** The line the Inspector shows, by its key. */
let selected: string | null = null
const listeners = new Set<() => void>()
const listen = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
/** Said by `catchingUp.ts` alone. */
export const set = (next: Caught) => {
  caught = next
  for (const listener of listeners) listener()
}

export const useCaught = () => useSyncExternalStore(listen, () => caught)
export const useSelected = () => useSyncExternalStore(listen, () => selected)
export const select = (key: string | null) => {
  if (key === selected) return
  selected = key
  for (const listener of listeners) listener()
}

const read = new WeakMap<PMNode, readonly PageSuggestion[]>()
/** The suggestions on a page of a shared project, open or not. */
export function suggestionsOn(live: StudioStorage['live'], pageId: string): readonly PageSuggestion[] {
  const doc = live.manuscript(pageId)?.now().doc
  if (!doc) return []
  let found = read.get(doc)
  if (!found) read.set(doc, (found = pageSuggestions(doc)))
  return found
}

/** What waits once their day is over, a line to each: the places that go back in one press, by their last day, and
 *  each one that was written again since, which is the writer's to choose. */
export function dueLines(due: readonly HeldUntil[]): (readonly HeldUntil[])[] {
  const byDay = new Map<string, HeldUntil[]>()
  for (const one of due) if (!isAgain(one)) byDay.set(one.until.ends, [...(byDay.get(one.until.ends) ?? []), one])
  return [...[...byDay].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, held]) => held), ...due.filter(isAgain).map((one) => [one])]
}
/** The places whose day is over. */
export const overIn = ({ untils, over }: Pick<Caught, 'untils' | 'over'>): HeldUntil[] => untils.filter(({ until }) => over.has(until.ends))
/** The words there now are the writer's own since. */
export const isAgain = ({ until }: HeldUntil): boolean => until.changed || until.gone
