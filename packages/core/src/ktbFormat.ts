/**
 * ktbFormat — what the `.ktb` v1 file IS: its version, media type and extension,
 * the shape of a bundle, and the typed error a bad file raises (ADR 0012).
 *
 * Split out of `ktb.ts` by ADR 0190 for a bundling reason with a plain cause: a
 * module is assigned to a chunk whole, so the studio importing `KtbFormatError` to
 * name a bad file pulled the entire reader and writer — over a thousand lines of
 * validation — onto the page a writer sees on open. The declarations live here; the
 * code that READS and WRITES the format stays in `ktb.ts` and arrives with it.
 *
 * PURE, like its parent: no `Date`, no DOM, no fs.
 */
import type { HeldBeat, MaterialItem, MaterialPassageLink, RangeComment, Section, StudioDocument } from './document'
import type { BreathMark } from './breathMarks'
import type { Deliverables } from './documentDeliverables'
import type { SavedLine } from './craft'
import type { Project } from './project'
import type { DocTakes } from './takes'
import type { DocumentVersion } from './version'
import type { Lineage } from './lineage'

/** The newest `.ktb` format this build reads. 2 is a file with a link across pages, 3 one
 *  with a line's other takes or a set in it, 4 one with a night in it, 5 one with a fact in it, and 6 one with words
 *  that stand until a day (`materialsInAFile.ts`); every
 *  other file says 1. */
export const KTB_FORMAT_VERSION = 6
/** The v1 (single-JSON) media type. v2 will be `application/vnd.katib.project+zip`. */
export const KTB_MIME = 'application/vnd.katib.project+json'
/** The file extension for a saved project. */
export const KTB_EXTENSION = '.ktb'

/**
 * A section kept in the Cuts tray. The live store owns its retention policy; the
 * portable format only needs the durable record so an archive can bring it back.
 */
export interface KtbCut {
  id: string
  docId: string
  section: Section
  title: string
  preview: string
  cutAt: string
  /** Held Beats owned by the removed Section, preserved and restored with it. */
  heldBeats?: HeldBeat[]
  comments?: RangeComment[]
  /** Breath marks owned by the removed Section (ADR 0091 piece 2), preserved and restored with it. */
  breathMarks?: BreathMark[]
  links?: Lineage[]
  passageLinks?: MaterialPassageLink[]
  /** The section's own deliverables, kept so a restore brings them back (ADR 0025). */
  deliverables?: Deliverables
}

/**
 * The bytes of one file a material keeps (ADR 0244 §1), carried in the JSON as base64,
 * the encoding `exportDocx.ts` already writes images in. The `.ktb` is one JSON file with
 * no binary entries, so this is the one way bytes can travel in it.
 */
export interface KtbMaterialFile {
  type: string
  /** The bytes, base64-encoded. */
  data: string
}

/**
 * The whole portable project, self-describing and format-versioned. `documents`
 * are in project order; `versions` is keyed by document id (each doc's version
 * history travels inside the file). `materials` is the project-shared bag.
 */
export interface KtbBundle {
  ktbFormatVersion: 1 | 2 | 3 | 4 | 5 | 6
  app: 'katib-studio'
  /** The Katib version that wrote the file — informational; carried through untouched. */
  appVersion: string
  project: Project
  documents: StudioDocument[]
  materials: MaterialItem[]
  versions: Record<string, DocumentVersion[]>
  /**
   * Optional v1 additions. Older readers ignore these keys, and older files read as
   * empty records, so archive completeness can improve without breaking v1 files.
   */
  cuts?: Record<string, KtbCut[]>
  takes?: Record<string, DocTakes>
  savedLines?: SavedLine[]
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
  /**
   * The bytes of every file the materials in this file keep, by the key each material's
   * `file` names (ADR 0244 §1). OPTIONAL like the other v1 additions: a file written
   * before materials kept files has none, and a material whose bytes did not travel still
   * reads, with its text and its file's name.
   */
  materialFiles?: Record<string, KtbMaterialFile>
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
