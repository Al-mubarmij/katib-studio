/**
 * Katib core — the `.ktb` v1 portable project file (ADR 0012).
 *
 * `.ktb` is a portable project *file* — for save-a-copy / backup / move-between-
 * machines / hand-off / interchange — NEVER the live editing surface (that stays
 * IndexedDB, ADR 0011). v1 is a SINGLE JSON file: zero new dependencies,
 * human-diffable, validated by `ktbFormatVersion`. The v2 ZIP bundle arrives only
 * when binary assets land (Phase 3) and is deliberately OUT OF SCOPE here.
 *
 * PURE: no `Date`, no DOM, no fs. Timestamps and `appVersion` arrive inside the
 * objects; the browser I/O (File System Access / download) is wired in the UI
 * layer later. These functions only turn a bundle into a string and back.
 */
import { type MaterialItem, type StudioDocument } from './document'
import { type Project } from './project'
import { type DocumentVersion } from './version'

/** The only `.ktb` format version this build reads/writes. v2 (ZIP) is a later step. */
export const KTB_FORMAT_VERSION = 1
/** The v1 (single-JSON) media type. v2 will be `application/vnd.katib.project+zip`. */
export const KTB_MIME = 'application/vnd.katib.project+json'
/** The file extension for a saved project. */
export const KTB_EXTENSION = '.ktb'

/**
 * The whole portable project, self-describing and format-versioned. `documents`
 * are in project order; `versions` is keyed by document id (each doc's version
 * history travels inside the file). `materials` is the project-shared bag.
 */
export interface KtbBundle {
  ktbFormatVersion: 1
  app: 'katib-studio'
  /** The Katib version that wrote the file — informational; carried through untouched. */
  appVersion: string
  project: Project
  documents: StudioDocument[]
  materials: MaterialItem[]
  versions: Record<string, DocumentVersion[]>
  /**
   * The GROUPING inside the file: the writer's own projects, so a round-trip brings
   * back the same shelves and not one undifferentiated pile. Each document says which
   * one it belongs to through its own `projectId`, so this list only needs to carry
   * the NAMES (and their order).
   *
   * OPTIONAL, and read tolerantly: a `.ktb` written before projects existed simply has
   * no `projects`, and every document in it lands in the default project — the same
   * rule the live library already applies to a document with no `projectId`. `parseKtb`
   * always fills this in (with `[]` when it is absent), so readers need no guard.
   */
  projects?: Project[]
}

/**
 * Thrown when text handed to `parseKtb` is not a valid `.ktb` v1 file — not JSON,
 * the wrong (or missing) `ktbFormatVersion`, or missing the `project`/`documents`.
 * A typed error so callers can tell "bad file" from an unexpected crash.
 */
export class KtbFormatError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'KtbFormatError'
  }
}

/**
 * Recursively rebuild `value` with every object's keys sorted, leaving arrays in
 * place (their order is meaningful — documentIds, sections, versions). This makes
 * the serialized output STABLE: two value-equal bundles produce byte-identical
 * text regardless of the order their keys were inserted in — so `.ktb` files diff
 * cleanly.
 */
function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep)
  if (value !== null && typeof value === 'object') {
    const source = value as Record<string, unknown>
    const out: Record<string, unknown> = {}
    for (const key of Object.keys(source).sort()) {
      out[key] = sortKeysDeep(source[key])
    }
    return out
  }
  return value
}

/**
 * Serialize a bundle to the `.ktb` v1 file text — deterministic, stable
 * (key-sorted) and pretty-printed with a 2-space indent. Pure: no clock, no I/O.
 */
export function serializeKtb(bundle: KtbBundle): string {
  return JSON.stringify(sortKeysDeep(bundle), null, 2)
}

/** True for a plain (non-array, non-null) object. */
function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/**
 * Parse + VALIDATE `.ktb` v1 file text into a `KtbBundle`. Throws `KtbFormatError`
 * on: text that is not JSON; a top level that is not an object; a
 * `ktbFormatVersion` that is missing or not exactly `1` (the forward-compat gate —
 * an unknown FUTURE version is rejected, never silently accepted); a missing
 * `project` or `documents`. The optional arrays are tolerant: an absent
 * `materials` defaults to `[]`, an absent `versions` to `{}`, and an absent
 * `projects` to `[]` (an older file with no grouping — everything in it belongs to
 * the default project).
 */
export function parseKtb(text: string): KtbBundle {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new KtbFormatError('Not a valid .ktb file: the contents are not valid JSON.')
  }
  if (!isPlainObject(raw)) {
    throw new KtbFormatError('Not a valid .ktb file: expected a JSON object at the top level.')
  }
  if (raw.ktbFormatVersion !== KTB_FORMAT_VERSION) {
    throw new KtbFormatError(
      `Unsupported .ktb format version: this build reads version ${KTB_FORMAT_VERSION}, ` +
        `but the file says ${JSON.stringify(raw.ktbFormatVersion)}.`,
    )
  }
  if (!isPlainObject(raw.project)) {
    throw new KtbFormatError('Invalid .ktb file: it is missing the "project".')
  }
  if (!Array.isArray(raw.documents)) {
    throw new KtbFormatError('Invalid .ktb file: it is missing the "documents" list.')
  }

  return {
    ktbFormatVersion: KTB_FORMAT_VERSION,
    app: 'katib-studio',
    appVersion: typeof raw.appVersion === 'string' ? raw.appVersion : '',
    project: raw.project as unknown as Project,
    documents: raw.documents as unknown as StudioDocument[],
    materials: Array.isArray(raw.materials) ? (raw.materials as unknown as MaterialItem[]) : [],
    versions: isPlainObject(raw.versions)
      ? (raw.versions as unknown as Record<string, DocumentVersion[]>)
      : {},
    projects: Array.isArray(raw.projects) ? (raw.projects as unknown as Project[]) : [],
  }
}
