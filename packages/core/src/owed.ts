/**
 * Katib core: WHICH KINDS OF PIECE OWE A LINE, as the writer ticked them (ADR 0259 point 6; `owes.ts` says what
 * follows from it). Apart from what reads the pages for it, so that a tick needs none of the checks (ADR 0129).
 * Pure.
 */
import type { ProjectMetadata } from './project'
import type { PieceKind } from './types'

/** Lines by their own words, each with the kinds that owe it. */
export type Owed = Readonly<Record<string, readonly string[]>>
export interface Holds {
  metadata?: ProjectMetadata
}
export function owedOf(project: Holds | null | undefined): Owed {
  const held = project?.metadata?.owed
  if (typeof held !== 'object' || held === null) return {}
  return Object.fromEntries(Object.entries(held as Record<string, unknown>).filter((entry): entry is [string, string[]] => Array.isArray(entry[1]) && entry[1].every((id) => typeof id === 'string')))
}
export function withOwed<T extends Holds>(project: T, owed: Owed): T {
  const { owed: _before, ...metadata } = project.metadata ?? {}
  return { ...project, metadata: Object.keys(owed).length > 0 ? { ...metadata, owed } : metadata }
}

const byDefault = (kinds: readonly PieceKind[]) => kinds.filter(({ owes }) => owes).map(({ id }) => id)
/** The kinds that owe this line, in the Brief's order. */
export const kindsOwing = (line: string, kinds: readonly PieceKind[], owed: Owed): string[] => {
  const ids = Object.hasOwn(owed, line) ? owed[line]! : byDefault(kinds)
  return kinds.filter(({ id }) => ids.includes(id)).map(({ id }) => id)
}
/** A line owed by this kind, or not any more. The same project where nothing changed. */
export function setOwing<T extends Holds>(project: T, line: string, kind: string, owes: boolean, kinds: readonly PieceKind[]): T {
  const owed = owedOf(project)
  const now = kindsOwing(line, kinds, owed)
  if (now.includes(kind) === owes) return project
  const next = kinds.filter(({ id }) => (id === kind ? owes : now.includes(id))).map(({ id }) => id)
  const { [line]: _line, ...others } = owed
  return withOwed(project, next.join() === byDefault(kinds).join() ? others : { ...others, [line]: next })
}
