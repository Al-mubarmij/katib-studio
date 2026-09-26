/**
 * Recipient-neutral Production Packet foundation (ADR 0021).
 *
 * This module owns deterministic input projection, registry validation, source
 * stamps, preflight facts and fail-closed assembly. It deliberately owns no UI,
 * persistence, transport, recipient recipe, or first-party deliverable set.
 */
import {
  documentTwoClocks,
  documentWordCount,
  heldBeatIntegrity,
  isValidIsoTimestamp,
  materialPassageLinkIntegrity,
  reelRuntimeMinutes,
  reelSections,
  reelWordCount,
  speakingClockBasis,
  type StudioDocument,
} from './document'
// The writer's studio-wide pace (ADR 0042 §3): threaded through so a handed-off
// packet's runtime numbers can never disagree with the screen they were read on.
import { type PaceDefaults } from './pace'
import type { Format } from './types'

export const PRODUCTION_INPUT_IDS = [
  'manuscript',
  'structure',
  'reels',
  'sources',
  'runtime',
  'document',
] as const
export type ProductionInputId = (typeof PRODUCTION_INPUT_IDS)[number]

export type ProductionInputProjection =
  | { id: 'manuscript'; value: unknown }
  | { id: 'structure'; value: unknown }
  | { id: 'reels'; value: unknown }
  | { id: 'sources'; value: unknown }
  | { id: 'runtime'; value: unknown }
  | { id: 'document'; value: unknown }

export interface DeliverableSetDefinition {
  id: string
  label: string
  revision: string
  artifactIds: readonly string[]
}

export interface ProductionArtifactFile {
  filename: string
  mime: string
  content: string | Uint8Array
}

export interface ProductionArtifactContext {
  /** Only the inputs declared by this artifact are present. */
  inputs: Readonly<Partial<Record<ProductionInputId, unknown>>>
}

export interface ProductionArtifactDefinition {
  id: string
  label: string
  revision: string
  inputs: readonly ProductionInputId[]
  build: (
    context: ProductionArtifactContext,
  ) => ProductionArtifactFile | Promise<ProductionArtifactFile>
}

export interface ProductionPacketRegistry {
  definitions: readonly DeliverableSetDefinition[]
  artifacts: readonly ProductionArtifactDefinition[]
}

export type ProductionIssueSeverity = 'error' | 'warning'

export type ProductionIssueCode =
  | 'registry.invalid-registry'
  | 'registry.invalid-definition'
  | 'registry.duplicate-definition'
  | 'registry.invalid-artifact'
  | 'registry.duplicate-artifact'
  | 'registry.duplicate-artifact-reference'
  | 'registry.unknown-artifact-reference'
  | 'registry.unknown-definition'
  | 'registry.definition-not-declared'
  | 'input.empty-manuscript'
  | 'input.invalid-material-id'
  | 'input.duplicate-material-id'
  | 'input.invalid-section-id'
  | 'input.duplicate-section-id'
  | 'input.invalid-lineage-id'
  | 'input.duplicate-lineage-id'
  | 'input.duplicate-lineage-pair'
  | 'input.invalid-lineage-timestamp'
  | 'input.dangling-lineage-material'
  | 'input.dangling-lineage-section'
  | 'input.passage-link-integrity'
  | 'input.detached-material-passage'
  | 'input.detached-manuscript-passage'
  | 'input.held-beat-integrity'
  | 'packet.invalid-generated-at'
  | 'packet.format-mismatch'
  | 'packet.invalid-invocation'
  | 'packet.invalid-digest'
  | 'artifact.build-failed'
  | 'artifact.invalid-file'
  | 'artifact.unsafe-filename'
  | 'artifact.empty-output'
  | 'artifact.duplicate-filename'

export interface ProductionPreflightIssue {
  /** Stable machine identity: code plus a stable record/definition scope. */
  id: string
  code: ProductionIssueCode
  severity: ProductionIssueSeverity
  message: string
}

export interface ProductionSourceStamp {
  schemaVersion: 1
  generatedAt: string
  documentId: string
  formatId: string
  definitionId: string
  definitionRevision: string
  definitionDigest: string
  builders: readonly { id: string; revision: string; digest: string }[]
  inputs: readonly { id: ProductionInputId; digest: string }[]
  digest: string
}

export interface ProductionPacketArtifact extends ProductionArtifactFile {
  id: string
  label: string
  revision: string
  digest: string
}

export interface ProductionPacketOutputManifest {
  schemaVersion: 1
  artifacts: readonly {
    id: string
    filename: string
    mime: string
    digest: string
  }[]
  digest: string
}

export interface ProductionPacket {
  definitionId: string
  definitionLabel: string
  source: ProductionSourceStamp
  artifacts: readonly ProductionPacketArtifact[]
  output: ProductionPacketOutputManifest
}

export type ProductionPacketAssembly =
  | { ok: true; packet: ProductionPacket; issues: readonly ProductionPreflightIssue[] }
  | { ok: false; packet: null; issues: readonly ProductionPreflightIssue[] }

/** The environment supplies SHA-256; core stays independent of Node/browser crypto APIs. */
export type Sha256Digest = (canonicalValue: string) => string | Promise<string>

export interface AssembleProductionPacketOptions {
  document: StudioDocument
  format: Format
  definitionId: string
  registry: ProductionPacketRegistry
  generatedAt: string
  sha256: Sha256Digest
  /**
   * The writer's studio-wide pace (ADR 0042 §3), reaching the `'runtime'` input family
   * exactly as it reaches every in-app surface. Optional and absent by default, so a
   * caller that never had a pace to hand in — including every recipe declaring no
   * `'runtime'` artifact — behaves exactly as before.
   */
  pace?: PaceDefaults
}

/** An input's place in `PRODUCTION_INPUT_IDS`. Read there each time, never built when the
 *  module loads: a statement that runs at load keeps this whole module in the studio's start
 *  though only the Publish view uses it (ADR 0129's method, as `arabicSpelling.ts`). */
function inputOrder(id: ProductionInputId): number {
  const at = PRODUCTION_INPUT_IDS.indexOf(id)
  return at === -1 ? Number.MAX_SAFE_INTEGER : at
}

function sortedInputIds(ids: readonly ProductionInputId[]): ProductionInputId[] {
  return [...new Set(ids)].sort((left, right) => inputOrder(left) - inputOrder(right))
}

function isProductionInputId(value: unknown): value is ProductionInputId {
  return typeof value === 'string' && (PRODUCTION_INPUT_IDS as readonly string[]).includes(value)
}

function clone<T>(value: T): T {
  return structuredClone(value)
}

function manuscriptProjection(document: StudioDocument): unknown {
  return {
    documentId: document.id,
    title: document.title,
    status: document.status,
    sections: document.sections.map(({ id, title, body }) => ({ id, title, body })),
  }
}

function structureProjection(document: StudioDocument, format: Format): unknown {
  return {
    sections: document.sections.map((section) => ({
      id: section.id,
      role: section.role ?? null,
      title: section.title,
    })),
    template: format.structureTemplate.map((slot) => ({
      role: slot.role,
      label: slot.label,
      min: slot.min ?? null,
      max: slot.max ?? null,
      hint: slot.hint ?? null,
    })),
  }
}

function reelsProjection(document: StudioDocument): unknown {
  return {
    sections: reelSections(document).map((section) => ({
      id: section.id,
      role: section.role ?? null,
      title: section.title,
      body: section.body,
    })),
  }
}

function sourcesProjection(document: StudioDocument): unknown {
  return {
    materials: clone(document.materials ?? []),
    links: clone(document.links ?? []),
    passageLinks: clone(document.passageLinks ?? []),
  }
}

function runtimeProjection(
  document: StudioDocument,
  format: Format,
  pace: PaceDefaults | undefined = undefined,
): unknown {
  const clocks = documentTwoClocks(document, format, pace)
  const heldBeats = format.timelineLanes.includes('held-beats')
    ? clone(document.heldBeats ?? [])
    : []
  // The honest clock (ADR 0042 §1/§3): the SAME resolved wpm and basis sentence every
  // in-app surface renders, carried alongside the numbers so a recipient-neutral
  // artifact can state why the number is what it is. `speaking.wpm` always equals
  // `clocks.speakingWpm` above — both come from the same writer-pace-then-Format-clock
  // resolution — so the two can never disagree inside one projection.
  const speaking = speakingClockBasis(document, format, pace)
  return {
    format: {
      id: format.id,
      lengthUnit: format.lengthUnit,
      tempoWpm: format.tempoWpm ?? null,
      hardCap: format.hardCap ? clone(format.hardCap) : null,
      timelineLanes: [...format.timelineLanes],
    },
    documentWordCount: documentWordCount(document),
    clocks,
    speakingBasis: {
      wpm: speaking.wpm,
      rung: speaking.rung,
      sentence: speaking.sentence,
      caution: speaking.caution,
    },
    reels: {
      wordCount: reelWordCount(document),
      runtimeMinutes: reelRuntimeMinutes(document, clocks.speakingWpm, format),
    },
    heldBeats,
  }
}

/**
 * The whole document, detached — the WIDEST declaration a builder can make, and a
 * deliberate one (ADR 0027).
 *
 * The five families above are narrow projections built for artifacts that read one
 * aspect of a document. Publish's artifacts are the document's OWN serializers
 * (`export.ts`, `deliverableExports.ts`, `packaging.ts`), which were written long
 * before this engine and take a `StudioDocument`. There were two ways to run them
 * here, and only one of them is honest:
 *
 *  · declare a narrow family and let the builder close over the live document —
 *    the source stamp would then record digests of things the builder does not read
 *    and miss the packaging, deliverables and brief records that it does, so
 *    `productionFreshness` would say a packet is current when it is not;
 *  · declare that the artifact reads the whole document, and stamp the whole
 *    document. That is this family.
 *
 * It is wide on purpose and it is not the default: an artifact that needs only the
 * manuscript still declares `manuscript` and still cannot see the writer's research.
 * What this buys is that the stamp says exactly what was read.
 */
function documentProjection(document: StudioDocument): unknown {
  return clone(document)
}

/**
 * Build detached, deterministic projections for exactly the declared families.
 *
 * `pace` is the writer's studio-wide pace (ADR 0042 §3), threaded through to the
 * `'runtime'` family only — the one projection that states a pace at all. It is
 * optional and defaults to absent, so every existing caller (declaring anything but
 * `'runtime'`, or declaring it with no pace of the writer's own) is unchanged.
 */
export function projectProductionInputs(
  document: StudioDocument,
  format: Format,
  declaredInputs: readonly ProductionInputId[],
  pace: PaceDefaults | undefined = undefined,
): ProductionInputProjection[] {
  return sortedInputIds(declaredInputs).map((id) => {
    switch (id) {
      case 'manuscript': return { id, value: manuscriptProjection(document) }
      case 'structure': return { id, value: structureProjection(document, format) }
      case 'reels': return { id, value: reelsProjection(document) }
      case 'sources': return { id, value: sourcesProjection(document) }
      case 'runtime': return { id, value: runtimeProjection(document, format, pace) }
      case 'document': return { id, value: documentProjection(document) }
    }
  })
}

function canonicalize(value: unknown): unknown {
  if (value instanceof Uint8Array) return { bytes: [...value] }
  if (Array.isArray(value)) return value.map(canonicalize)
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>)
        .filter(([, entry]) => entry !== undefined)
        .sort(([left], [right]) => compareCodeUnits(left, right))
        .map(([key, entry]) => [key, canonicalize(entry)]),
    )
  }
  return value
}

function compareCodeUnits(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0
}

/** Stable JSON: object keys sort recursively; array order remains meaningful. */
export function canonicalProductionJson(value: unknown): string {
  return JSON.stringify(canonicalize(value))
}

function issue(
  code: ProductionIssueCode,
  scope: string,
  severity: ProductionIssueSeverity,
  message: string,
): ProductionPreflightIssue {
  return { id: `${code}:${scope}`, code, severity, message }
}

function sortIssues(issues: readonly ProductionPreflightIssue[]): ProductionPreflightIssue[] {
  return [...new Map(issues.map((entry) => [entry.id, entry])).values()]
    .sort((left, right) => compareCodeUnits(left.id, right.id))
}

function nonempty(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

interface NormalizedRegistry {
  registry: ProductionPacketRegistry
  issues: ProductionPreflightIssue[]
}

/** Copy registry metadata/arrays and capture builder references without awaiting. */
function normalizeProductionPacketRegistry(value: unknown): NormalizedRegistry {
  const issues: ProductionPreflightIssue[] = []
  if (value === null || typeof value !== 'object') {
    return {
      registry: { definitions: [], artifacts: [] },
      issues: [issue('registry.invalid-registry', 'registry', 'error', 'The packet registry must be an object.')],
    }
  }
  const raw = value as { definitions?: unknown; artifacts?: unknown }
  const rawDefinitions = Array.isArray(raw.definitions) ? raw.definitions : []
  const rawArtifacts = Array.isArray(raw.artifacts) ? raw.artifacts : []
  if (!Array.isArray(raw.definitions)) {
    issues.push(issue('registry.invalid-registry', 'definitions', 'error', 'The deliverable definitions registry must be an array.'))
  }
  if (!Array.isArray(raw.artifacts)) {
    issues.push(issue('registry.invalid-registry', 'artifacts', 'error', 'The artifact registry must be an array.'))
  }

  const definitions: DeliverableSetDefinition[] = rawDefinitions.map((entry, index) => {
    if (entry === null || typeof entry !== 'object') {
      issues.push(issue('registry.invalid-definition', `index-${index}`, 'error', 'A deliverable set definition must be an object.'))
      return { id: '', label: '', revision: '', artifactIds: [] }
    }
    const candidate = entry as Partial<DeliverableSetDefinition>
    if (!Array.isArray(candidate.artifactIds)) {
      issues.push(issue('registry.invalid-definition', nonempty(candidate.id) ? candidate.id : `index-${index}`, 'error', 'A deliverable set artifactIds value must be an array.'))
    }
    return {
      id: typeof candidate.id === 'string' ? candidate.id : '',
      label: typeof candidate.label === 'string' ? candidate.label : '',
      revision: typeof candidate.revision === 'string' ? candidate.revision : '',
      artifactIds: Array.isArray(candidate.artifactIds)
        ? candidate.artifactIds.map((artifactId) => typeof artifactId === 'string' ? artifactId : '')
        : [],
    }
  })
  const artifacts: ProductionArtifactDefinition[] = rawArtifacts.map((entry, index) => {
    if (entry === null || typeof entry !== 'object') {
      issues.push(issue('registry.invalid-artifact', `index-${index}`, 'error', 'An artifact definition must be an object.'))
      return { id: '', label: '', revision: '', inputs: [], build: null as unknown as ProductionArtifactDefinition['build'] }
    }
    const candidate = entry as Partial<ProductionArtifactDefinition>
    if (!Array.isArray(candidate.inputs)) {
      issues.push(issue('registry.invalid-artifact', nonempty(candidate.id) ? candidate.id : `index-${index}`, 'error', 'An artifact input declaration must be an array.'))
    } else if (!candidate.inputs.every(isProductionInputId)) {
      issues.push(issue('registry.invalid-artifact', nonempty(candidate.id) ? candidate.id : `index-${index}`, 'error', 'An artifact declares an unknown input family.'))
    }
    return {
      id: typeof candidate.id === 'string' ? candidate.id : '',
      label: typeof candidate.label === 'string' ? candidate.label : '',
      revision: typeof candidate.revision === 'string' ? candidate.revision : '',
      inputs: Array.isArray(candidate.inputs)
        ? candidate.inputs.filter(isProductionInputId)
        : [],
      build: candidate.build as ProductionArtifactDefinition['build'],
    }
  })
  return { registry: { definitions, artifacts }, issues }
}

/** Validate both registries and their cross-references before any builder can run. */
export function validateProductionPacketRegistry(
  registry: ProductionPacketRegistry,
): ProductionPreflightIssue[] {
  const normalized = normalizeProductionPacketRegistry(registry)
  const safeRegistry = normalized.registry
  const issues: ProductionPreflightIssue[] = [...normalized.issues]
  const definitions = new Map<string, DeliverableSetDefinition>()
  const artifacts = new Map<string, ProductionArtifactDefinition>()

  for (const definition of safeRegistry.definitions) {
    const id = nonempty(definition?.id) ? definition.id : '<missing>'
    if (
      !nonempty(definition?.id) || !nonempty(definition.label) || !nonempty(definition.revision) ||
      !Array.isArray(definition.artifactIds) || definition.artifactIds.length === 0 ||
      definition.artifactIds.some((artifactId) => !nonempty(artifactId))
    ) {
      issues.push(issue('registry.invalid-definition', id, 'error', 'Deliverable set metadata is incomplete.'))
    }
    if (definitions.has(id)) {
      issues.push(issue('registry.duplicate-definition', id, 'error', `Deliverable set id “${id}” is duplicated.`))
    } else definitions.set(id, definition)
    const seen = new Set<string>()
    for (const artifactId of definition.artifactIds ?? []) {
      if (seen.has(artifactId)) {
        issues.push(issue('registry.duplicate-artifact-reference', `${id}/${artifactId}`, 'error', `Deliverable set “${id}” repeats artifact “${artifactId}”.`))
      }
      seen.add(artifactId)
    }
  }

  for (const artifact of safeRegistry.artifacts) {
    const id = nonempty(artifact?.id) ? artifact.id : '<missing>'
    const validInputs = Array.isArray(artifact?.inputs) && artifact.inputs.every(isProductionInputId)
    if (
      !nonempty(artifact?.id) || !nonempty(artifact.label) || !nonempty(artifact.revision) ||
      typeof artifact.build !== 'function' || !validInputs || new Set(artifact.inputs).size !== artifact.inputs.length
    ) {
      issues.push(issue('registry.invalid-artifact', id, 'error', 'Artifact metadata, input declarations, or builder are invalid.'))
    }
    if (artifacts.has(id)) {
      issues.push(issue('registry.duplicate-artifact', id, 'error', `Artifact id “${id}” is duplicated.`))
    } else artifacts.set(id, artifact)
  }

  for (const definition of safeRegistry.definitions) {
    for (const artifactId of definition.artifactIds ?? []) {
      if (!artifacts.has(artifactId)) {
        issues.push(issue('registry.unknown-artifact-reference', `${definition.id}/${artifactId}`, 'error', `Deliverable set “${definition.id}” references unknown artifact “${artifactId}”.`))
      }
    }
  }
  return sortIssues(issues)
}

/** Preflight only the document families the selected artifacts declared. */
export function preflightProductionInputs(
  document: StudioDocument,
  format: Format,
  declaredInputs: readonly ProductionInputId[],
): ProductionPreflightIssue[] {
  const declared = new Set<ProductionInputId>(declaredInputs)
  // Declaring the whole document declares every aspect of it, so it must face every
  // check the narrow families face. Reading more than `manuscript` and being preflighted
  // for less than `manuscript` is exactly the hole a wide declaration could open.
  if (declared.has('document')) {
    for (const id of PRODUCTION_INPUT_IDS) declared.add(id)
  }
  const issues: ProductionPreflightIssue[] = []
  if (declared.size > 0) {
    const seenSectionIds = new Set<string>()
    for (const [index, section] of document.sections.entries()) {
      const scope = nonempty(section.id) ? section.id : `index-${index}`
      if (!nonempty(section.id)) {
        issues.push(issue('input.invalid-section-id', scope, 'error', 'A manuscript Section has a blank id.'))
      } else if (seenSectionIds.has(section.id)) {
        issues.push(issue('input.duplicate-section-id', section.id, 'error', `Section id “${section.id}” is duplicated.`))
      }
      if (nonempty(section.id)) seenSectionIds.add(section.id)
    }
  }
  if (declared.has('manuscript') && !document.sections.some((section) => section.body.trim().length > 0)) {
    issues.push(issue('input.empty-manuscript', document.id, 'error', 'The manuscript has no written body text.'))
  }
  if (declared.has('sources')) {
    const sourceIssueStart = issues.length
    const sectionIdentityInvalid = issues.some((entry) =>
      entry.code === 'input.invalid-section-id' || entry.code === 'input.duplicate-section-id'
    )
    const seenMaterialIds = new Set<string>()
    for (const [index, material] of (document.materials ?? []).entries()) {
      const scope = nonempty(material.id) ? material.id : `index-${index}`
      if (!nonempty(material.id)) {
        issues.push(issue('input.invalid-material-id', scope, 'error', 'A source Material has a blank id.'))
      } else if (seenMaterialIds.has(material.id)) {
        issues.push(issue('input.duplicate-material-id', material.id, 'error', `Material id “${material.id}” is duplicated.`))
      }
      if (nonempty(material.id)) seenMaterialIds.add(material.id)
    }
    const sectionIds = new Set(document.sections.map((section) => section.id))
    const materialIds = new Set((document.materials ?? []).map((material) => material.id))
    const seenLinkIds = new Set<string>()
    const seenPairs = new Set<string>()
    for (const [index, link] of (document.links ?? []).entries()) {
      const scope = nonempty(link.id) ? link.id : `index-${index}`
      if (!nonempty(link.id)) {
        issues.push(issue('input.invalid-lineage-id', scope, 'error', 'A coarse source link has a blank id.'))
      } else if (seenLinkIds.has(link.id)) {
        issues.push(issue('input.duplicate-lineage-id', link.id, 'error', `Coarse source link id “${link.id}” is duplicated.`))
      }
      if (nonempty(link.id)) seenLinkIds.add(link.id)
      const pair = `${link.materialId}\0${link.sectionId}`
      if (seenPairs.has(pair)) {
        issues.push(issue('input.duplicate-lineage-pair', `${link.materialId}/${link.sectionId}`, 'error', 'A coarse Material-to-Section pair is duplicated.'))
      }
      seenPairs.add(pair)
      if (!isValidIsoTimestamp(link.createdAt)) {
        issues.push(issue('input.invalid-lineage-timestamp', scope, 'error', `Coarse source link “${scope}” has an invalid timestamp.`))
      }
      if (!materialIds.has(link.materialId)) {
        issues.push(issue('input.dangling-lineage-material', scope, 'error', `Source link “${scope}” points to a missing material.`))
      }
      if (!sectionIds.has(link.sectionId)) {
        issues.push(issue('input.dangling-lineage-section', scope, 'error', `Source link “${scope}” points to a missing section.`))
      }
    }
    // Do not construct exact-link owner maps after base source identity has become
    // ambiguous or structurally invalid. The packet already fails closed on those facts.
    if (!sectionIdentityInvalid && !issues.slice(sourceIssueStart).some((entry) => entry.severity === 'error')) {
      for (const problem of materialPassageLinkIntegrity(document)) {
        const link = (document.passageLinks ?? [])[problem.index]
        const scope = `${link?.id ?? `index-${problem.index}`}/${problem.endpoint}/${problem.reason}`
        issues.push(issue('input.passage-link-integrity', scope, 'error', `Passage link ${problem.index + 1} has a ${problem.endpoint} ${problem.reason} problem.`))
      }
      for (const [index, link] of (document.passageLinks ?? []).entries()) {
        const scope = link.id || `index-${index}`
        if (link.material?.state === 'detached') {
          issues.push(issue('input.detached-material-passage', scope, 'warning', `Passage link “${scope}” has a detached source passage.`))
        }
        if (link.manuscript?.state === 'detached') {
          issues.push(issue('input.detached-manuscript-passage', scope, 'warning', `Passage link “${scope}” has a detached manuscript passage.`))
        }
      }
    }
  }
  if (declared.has('runtime') && format.timelineLanes.includes('held-beats')) {
    for (const problem of heldBeatIntegrity(document)) {
      const scope = `${problem.id ?? `index-${problem.index}`}/${problem.reason}`
      issues.push(issue('input.held-beat-integrity', scope, 'error', `Held Beat ${problem.index + 1} has a ${problem.reason} problem.`))
    }
  }
  return sortIssues(issues)
}

async function checkedDigest(value: unknown, sha256: Sha256Digest): Promise<string | null> {
  try {
    const digest = await sha256(canonicalProductionJson(value))
    return /^[a-f\d]{64}$/i.test(digest) ? digest.toLowerCase() : null
  } catch {
    return null
  }
}

async function createSourceStamp(
  document: StudioDocument,
  format: Format,
  definition: DeliverableSetDefinition,
  artifacts: readonly ProductionArtifactDefinition[],
  generatedAt: string,
  sha256: Sha256Digest,
  pace: PaceDefaults | undefined,
): Promise<ProductionSourceStamp | null> {
  const definitionDigest = await checkedDigest({
    id: definition.id,
    label: definition.label,
    revision: definition.revision,
    artifactIds: [...definition.artifactIds],
  }, sha256)
  if (!definitionDigest) return null

  const builders: { id: string; revision: string; digest: string }[] = []
  for (const artifact of artifacts) {
    const digest = await checkedDigest({
      id: artifact.id,
      label: artifact.label,
      revision: artifact.revision,
      inputs: sortedInputIds(artifact.inputs),
    }, sha256)
    if (!digest) return null
    builders.push({ id: artifact.id, revision: artifact.revision, digest })
  }

  const declared = sortedInputIds(artifacts.flatMap((artifact) => [...artifact.inputs]))
  const projections = projectProductionInputs(document, format, declared, pace)
  const inputs: { id: ProductionInputId; digest: string }[] = []
  for (const projection of projections) {
    const digest = await checkedDigest(projection.value, sha256)
    if (!digest) return null
    inputs.push({ id: projection.id, digest })
  }
  const digest = await checkedDigest({
    schemaVersion: 1,
    documentId: document.id,
    formatId: format.id,
    definitionDigest,
    builders,
    inputs,
  }, sha256)
  if (!digest) return null
  return {
    schemaVersion: 1,
    generatedAt,
    documentId: document.id,
    formatId: format.id,
    definitionId: definition.id,
    definitionRevision: definition.revision,
    definitionDigest,
    builders,
    inputs,
    digest,
  }
}

interface AssemblySnapshot extends AssembleProductionPacketOptions {
  registryIssues: readonly ProductionPreflightIssue[]
}

function snapshotAssemblyInvocation(options: AssembleProductionPacketOptions):
  | { ok: true; value: AssemblySnapshot }
  | { ok: false; issues: ProductionPreflightIssue[] } {
  try {
    // Read every caller-owned value, copy all data, and capture function references
    // before the async function reaches its first await.
    const document = clone(options.document)
    const format = clone(options.format)
    const definitionId = options.definitionId
    const generatedAt = options.generatedAt
    const sha256 = options.sha256
    const pace = options.pace ? clone(options.pace) : undefined
    const normalized = normalizeProductionPacketRegistry(options.registry)
    const issues = [...normalized.issues]
    if (typeof sha256 !== 'function' || !nonempty(definitionId)) {
      issues.push(issue('packet.invalid-invocation', 'options', 'error', 'Packet invocation metadata or SHA-256 function is invalid.'))
    }
    if (
      format.deliverableSetIds !== undefined &&
      (!Array.isArray(format.deliverableSetIds) || !format.deliverableSetIds.every(nonempty))
    ) {
      issues.push(issue('packet.invalid-invocation', 'format-deliverable-sets', 'error', 'Format deliverableSetIds must be an array of non-empty ids.'))
    }
    return {
      ok: true,
      value: {
        document,
        format,
        definitionId,
        registry: normalized.registry,
        generatedAt,
        sha256,
        pace,
        registryIssues: issues,
      },
    }
  } catch {
    return {
      ok: false,
      issues: [issue('packet.invalid-invocation', 'snapshot', 'error', 'Packet inputs could not be captured safely.')],
    }
  }
}

function safeLeafFilename(filename: string): boolean {
  const reservedDevice = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:[. ]|$)/iu
  return filename === filename.trim() && filename !== '.' && filename !== '..' &&
    !/[<>:"/\\|?*\u0000-\u001f\u007f]/u.test(filename) &&
    !/[. ]$/u.test(filename) && !reservedDevice.test(filename)
}

/** Validate, preflight, stamp, build, and validate outputs; any error returns no packet. */
export async function assembleProductionPacket(
  options: AssembleProductionPacketOptions,
): Promise<ProductionPacketAssembly> {
  const captured = snapshotAssemblyInvocation(options)
  if (!captured.ok) return { ok: false, packet: null, issues: sortIssues(captured.issues) }
  const snapshot = captured.value
  const registryIssues = [
    ...snapshot.registryIssues,
    ...validateProductionPacketRegistry(snapshot.registry),
  ]
  const matchingDefinitions = snapshot.registry.definitions.filter((entry) => entry.id === snapshot.definitionId)
  if (matchingDefinitions.length === 0) {
    registryIssues.push(issue('registry.unknown-definition', snapshot.definitionId, 'error', `Deliverable set “${snapshot.definitionId}” is not registered.`))
  }
  if (snapshot.document.formatId !== snapshot.format.id) {
    registryIssues.push(issue('packet.format-mismatch', `${snapshot.document.formatId}/${snapshot.format.id}`, 'error', 'The document Format does not match the supplied Format definition.'))
  }
  if (!(snapshot.format.deliverableSetIds ?? []).includes(snapshot.definitionId)) {
    // The writer's own names, never the internal ids (2026-09-25 fix, surface audit
    // "bugs found in passing") — `publishPreflight` (publish.ts) states the same
    // refusal ahead of time with "same id, same sentence", so this is the other half
    // of that one pair. The set's label comes off the registry's own definition
    // (`matchingDefinitions`, just above) when one was found; if the id is not even
    // registered, `registry.unknown-definition` already says so and there is no
    // friendlier name to fall back to but the id itself.
    const setLabel = matchingDefinitions[0]?.label ?? snapshot.definitionId
    registryIssues.push(issue('registry.definition-not-declared', `${snapshot.format.id}/${snapshot.definitionId}`, 'error', `Format “${snapshot.format.label}” does not declare Deliverable Set “${setLabel}”.`))
  }
  if (!isValidIsoTimestamp(snapshot.generatedAt)) {
    registryIssues.push(issue('packet.invalid-generated-at', snapshot.generatedAt || '<missing>', 'error', 'The packet timestamp is not a valid ISO timestamp.'))
  }
  if (registryIssues.some((entry) => entry.severity === 'error')) {
    return { ok: false, packet: null, issues: sortIssues(registryIssues) }
  }

  const definition = matchingDefinitions[0]
  if (!definition) return { ok: false, packet: null, issues: sortIssues(registryIssues) }
  const artifactsById = new Map(snapshot.registry.artifacts.map((entry) => [entry.id, entry]))
  const artifactDefinitions = definition.artifactIds.map((id) => artifactsById.get(id)).filter(
    (entry): entry is ProductionArtifactDefinition => entry !== undefined,
  )
  const declaredInputs = sortedInputIds(artifactDefinitions.flatMap((entry) => [...entry.inputs]))
  const issues = [...registryIssues, ...preflightProductionInputs(snapshot.document, snapshot.format, declaredInputs)]
  if (issues.some((entry) => entry.severity === 'error')) {
    return { ok: false, packet: null, issues: sortIssues(issues) }
  }

  const source = await createSourceStamp(
    snapshot.document,
    snapshot.format,
    definition,
    artifactDefinitions,
    snapshot.generatedAt,
    snapshot.sha256,
    snapshot.pace,
  )
  if (!source) {
    issues.push(issue('packet.invalid-digest', definition.id, 'error', 'The injected SHA-256 digest did not return a 64-character hexadecimal value.'))
    return { ok: false, packet: null, issues: sortIssues(issues) }
  }

  const projections = new Map(
    projectProductionInputs(snapshot.document, snapshot.format, declaredInputs, snapshot.pace)
      .map((projection) => [projection.id, projection.value]),
  )
  const built: ProductionPacketArtifact[] = []
  for (const definitionEntry of artifactDefinitions) {
    const inputs = Object.fromEntries(
      sortedInputIds(definitionEntry.inputs).map((id) => [id, clone(projections.get(id))]),
    ) as Partial<Record<ProductionInputId, unknown>>
    let file: ProductionArtifactFile
    try {
      file = await definitionEntry.build({ inputs: Object.freeze(inputs) })
    } catch {
      issues.push(issue('artifact.build-failed', definitionEntry.id, 'error', `Artifact “${definitionEntry.id}” could not be built.`))
      continue
    }
    if (!file || !nonempty(file.filename) || !nonempty(file.mime) || !('content' in file)) {
      issues.push(issue('artifact.invalid-file', definitionEntry.id, 'error', `Artifact “${definitionEntry.id}” returned invalid file metadata.`))
      continue
    }
    if (!safeLeafFilename(file.filename)) {
      issues.push(issue('artifact.unsafe-filename', definitionEntry.id, 'error', `Artifact “${definitionEntry.id}” returned a filename that is not a safe leaf name.`))
      continue
    }
    const empty = typeof file.content === 'string'
      ? file.content.trim().length === 0
      : !(file.content instanceof Uint8Array) || file.content.byteLength === 0
    if (empty) {
      issues.push(issue('artifact.empty-output', definitionEntry.id, 'error', `Artifact “${definitionEntry.id}” returned an empty file.`))
      continue
    }
    built.push({
      id: definitionEntry.id,
      label: definitionEntry.label,
      revision: definitionEntry.revision,
      filename: file.filename,
      mime: file.mime,
      content: clone(file.content),
      digest: '',
    })
  }

  const seenFilenames = new Map<string, string>()
  for (const artifact of built) {
    const collisionKey = artifact.filename.normalize('NFC').toLowerCase()
    const owner = seenFilenames.get(collisionKey)
    if (owner) {
      issues.push(issue('artifact.duplicate-filename', collisionKey, 'error', `Artifacts “${owner}” and “${artifact.id}” use colliding filenames.`))
    } else seenFilenames.set(collisionKey, artifact.id)
  }
  if (issues.some((entry) => entry.severity === 'error')) {
    return { ok: false, packet: null, issues: sortIssues(issues) }
  }

  for (const artifact of built) {
    const digest = await checkedDigest({
      id: artifact.id,
      filename: artifact.filename,
      mime: artifact.mime,
      content: artifact.content,
    }, snapshot.sha256)
    if (!digest) {
      issues.push(issue('packet.invalid-digest', `artifact/${artifact.id}`, 'error', `Artifact “${artifact.id}” output could not be SHA-256 stamped.`))
      continue
    }
    artifact.digest = digest
  }
  if (issues.some((entry) => entry.severity === 'error')) {
    return { ok: false, packet: null, issues: sortIssues(issues) }
  }
  const manifestArtifacts = built.map(({ id, filename, mime, digest }) => ({ id, filename, mime, digest }))
  const outputDigest = await checkedDigest({ schemaVersion: 1, artifacts: manifestArtifacts }, snapshot.sha256)
  if (!outputDigest) {
    issues.push(issue('packet.invalid-digest', 'output-manifest', 'error', 'The packet output manifest could not be SHA-256 stamped.'))
    return { ok: false, packet: null, issues: sortIssues(issues) }
  }
  return {
    ok: true,
    packet: {
      definitionId: definition.id,
      definitionLabel: definition.label,
      source,
      artifacts: built,
      output: { schemaVersion: 1, artifacts: manifestArtifacts, digest: outputDigest },
    },
    issues: sortIssues(issues),
  }
}

export type ProductionFreshnessReason =
  | { kind: 'document-changed'; previous: string; current: string }
  | { kind: 'format-changed'; previous: string; current: string }
  | { kind: 'deliverable-set-changed'; previous: string; current: string }
  | { kind: 'definition-changed'; previous: string; current: string }
  | { kind: 'builder-changed'; artifactId: string; previousRevision: string | null; currentRevision: string | null }
  | { kind: 'input-changed'; inputId: ProductionInputId; previous: string | null; current: string | null }
  | { kind: 'source-digest-changed'; previous: string; current: string }

export interface ProductionFreshness {
  current: boolean
  reasons: readonly ProductionFreshnessReason[]
}

/** Compare recorded facts only; callers decide policy and lifecycle. */
export function productionFreshness(
  previous: ProductionSourceStamp,
  current: ProductionSourceStamp,
): ProductionFreshness {
  const reasons: ProductionFreshnessReason[] = []
  if (previous.documentId !== current.documentId) reasons.push({ kind: 'document-changed', previous: previous.documentId, current: current.documentId })
  if (previous.formatId !== current.formatId) reasons.push({ kind: 'format-changed', previous: previous.formatId, current: current.formatId })
  if (previous.definitionId !== current.definitionId) reasons.push({ kind: 'deliverable-set-changed', previous: previous.definitionId, current: current.definitionId })
  if (previous.definitionDigest !== current.definitionDigest) reasons.push({ kind: 'definition-changed', previous: previous.definitionDigest, current: current.definitionDigest })

  const previousBuilders = new Map(previous.builders.map((entry) => [entry.id, entry]))
  const currentBuilders = new Map(current.builders.map((entry) => [entry.id, entry]))
  for (const id of [...new Set([...previousBuilders.keys(), ...currentBuilders.keys()])].sort()) {
    const before = previousBuilders.get(id) ?? null
    const after = currentBuilders.get(id) ?? null
    if (before?.digest !== after?.digest) reasons.push({
      kind: 'builder-changed',
      artifactId: id,
      previousRevision: before?.revision ?? null,
      currentRevision: after?.revision ?? null,
    })
  }
  const previousInputs = new Map(previous.inputs.map((entry) => [entry.id, entry.digest]))
  const currentInputs = new Map(current.inputs.map((entry) => [entry.id, entry.digest]))
  for (const id of PRODUCTION_INPUT_IDS) {
    const before = previousInputs.get(id) ?? null
    const after = currentInputs.get(id) ?? null
    if (before !== after) reasons.push({ kind: 'input-changed', inputId: id, previous: before, current: after })
  }
  if (previous.digest !== current.digest && reasons.length === 0) {
    reasons.push({ kind: 'source-digest-changed', previous: previous.digest, current: current.digest })
  }
  return { current: reasons.length === 0, reasons }
}
