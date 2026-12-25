/**
 * Data-only Deliverable Set registry seam (ADR 0021).
 *
 * It shipped empty on purpose: a real recipient and one real Format had to choose the
 * first recipe before anything could be registered here. That recipient arrived with
 * File ▸ Publish (ADR 0027) — the person the writer hands the work to — so the registry
 * held exactly one set: the long-video publish recipe. Roadmap row 0 adds the second,
 * the campaign's copy-deck recipe (ADR 0158), which is what makes this a registry rather than one
 * hardcoded video hand off.
 *
 * The definition is DERIVED from the recipe rather than written out again, so the list
 * of artifacts a Format vouches for cannot drift away from the list the recipe
 * actually declares.
 */
import { publishSetDefinition, type DeliverableSetDefinition, type Format } from '@katib/core'
import { arrivedTypes, type TypeData } from './lateTypes'
import { LONG_VIDEO_PUBLISH_RECIPE } from './publishRecipes'

export interface DeliverableSetRegistryIssue {
  id: string
  code: 'invalid-definition' | 'duplicate-definition'
  message: string
}

export interface DeliverableSetRegistry {
  list: () => DeliverableSetDefinition[]
  find: (id: string) => DeliverableSetDefinition | undefined
  forFormat: (format: Format) => {
    definitions: DeliverableSetDefinition[]
    unknownIds: string[]
  }
}

export type DeliverableSetRegistryResult =
  | { ok: true; registry: DeliverableSetRegistry; issues: readonly [] }
  | { ok: false; registry: null; issues: readonly DeliverableSetRegistryIssue[] }

function validDefinition(definition: unknown): definition is DeliverableSetDefinition {
  if (definition === null || typeof definition !== 'object') return false
  const candidate = definition as Partial<DeliverableSetDefinition>
  return typeof candidate.id === 'string' && candidate.id.trim().length > 0 &&
    typeof candidate.label === 'string' && candidate.label.trim().length > 0 &&
    typeof candidate.revision === 'string' && candidate.revision.trim().length > 0 &&
    Array.isArray(candidate.artifactIds) && candidate.artifactIds.length > 0 && candidate.artifactIds.every((id) =>
      typeof id === 'string' && id.trim().length > 0
    )
}

/** Build a validated immutable lookup without hiding duplicates behind object assignment. */
export function createDeliverableSetRegistry(
  definitions: readonly DeliverableSetDefinition[],
): DeliverableSetRegistryResult {
  const issues: DeliverableSetRegistryIssue[] = []
  const byId = new Map<string, DeliverableSetDefinition>()
  if (!Array.isArray(definitions)) {
    return {
      ok: false,
      registry: null,
      issues: [{ id: 'invalid-definition:registry', code: 'invalid-definition', message: 'Deliverable Set definitions must be an array.' }],
    }
  }
  for (const [index, definition] of definitions.entries()) {
    const id = definition && typeof definition === 'object' && typeof definition.id === 'string'
      ? definition.id.trim() || `<index-${index}>`
      : `<index-${index}>`
    if (!validDefinition(definition)) {
      issues.push({ id: `invalid-definition:${id}`, code: 'invalid-definition', message: `Deliverable set “${id}” is invalid.` })
      continue
    }
    if (byId.has(id)) {
      issues.push({ id: `duplicate-definition:${id}`, code: 'duplicate-definition', message: `Deliverable set id “${id}” is duplicated.` })
    } else {
      byId.set(id, structuredClone(definition))
    }
  }
  if (issues.length > 0) {
    return { ok: false, registry: null, issues: issues.sort((left, right) => left.id < right.id ? -1 : left.id > right.id ? 1 : 0) }
  }
  const list = (): DeliverableSetDefinition[] => [...byId.values()].map((entry) => structuredClone(entry))
  const find = (id: string): DeliverableSetDefinition | undefined => {
    const entry = byId.get(id)
    return entry ? structuredClone(entry) : undefined
  }
  return {
    ok: true,
    issues: [],
    registry: {
      list,
      find,
      forFormat(format) {
        const definitionsForFormat: DeliverableSetDefinition[] = []
        const unknownIds: string[] = []
        for (const id of Array.isArray(format.deliverableSetIds) ? format.deliverableSetIds : []) {
          const entry = find(id)
          if (entry) definitionsForFormat.push(entry)
          else unknownIds.push(id)
        }
        return { definitions: definitionsForFormat, unknownIds }
      },
    },
  }
}

/**
 * Built on FIRST USE, never at import (ADR 0179).
 *
 * This registry used to be three top-level statements: two `publishSetDefinition(...)`
 * calls, a `createDeliverableSetRegistry(...)` call, and a throw. A call at module
 * scope is a side effect a bundler cannot prove away, so those three lines PINNED the
 * whole hand-off engine — `publish.ts`, and through it `deliverableExports.ts` and
 * `deliverables.ts` — into the studio's startup chunk, for every writer, on every
 * cold load, including the ones who only ever opened the library. Nothing at startup
 * asks this module anything: the only callers are Hand off and the deliverables
 * surfaces, which a writer opens on purpose. Memoised behind a function, the same
 * registry is built once, on the first question, and the engine travels with the
 * surfaces that use it.
 *
 * What moved and what did not: the validation is unchanged and still refuses an
 * invalid first-party registry with the same message — it now refuses on the first
 * question rather than at import. Every caller below is unchanged, so no surface and
 * no test had to learn anything new.
 */
let firstParty: DeliverableSetRegistry | null = null
/** The late types it was built with: when more arrive, it is built again (ADR 0238). */
let builtWith: readonly TypeData[] | null = null

function firstPartyRegistry(): DeliverableSetRegistry {
  if (firstParty && builtWith === arrivedTypes()) return firstParty
  const result = createDeliverableSetRegistry([
    publishSetDefinition(LONG_VIDEO_PUBLISH_RECIPE),
    // A late type's own, the campaign's copy deck first (roadmap row 0, ADR 0158). Derived
    // from its recipe for the same reason the video's is: the artifacts a Format vouches for
    // cannot drift from the ones the recipe declares.
    ...arrivedTypes().flatMap(({ recipe }) => (recipe ? [publishSetDefinition(recipe)] : [])),
  ])
  if (!result.ok) throw new Error('Invalid first-party Deliverable Set registry')
  firstParty = result.registry
  builtWith = arrivedTypes()
  return firstParty
}

export function listDeliverableSets(): DeliverableSetDefinition[] {
  return firstPartyRegistry().list()
}

export function findDeliverableSet(id: string): DeliverableSetDefinition | undefined {
  return firstPartyRegistry().find(id)
}

export function deliverableSetsForFormat(format: Format): {
  definitions: DeliverableSetDefinition[]
  unknownIds: string[]
} {
  return firstPartyRegistry().forFormat(format)
}
