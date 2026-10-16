import {
  backCatalogueFailureMessage,
  briefFromPassages,
  labelledPassages,
  prepareBackCatalogueFile,
  prepareBackCatalogueWordFile,
  sectionsFromBlocks,
  sectionsFromTextFile,
  type BackCataloguePreparation,
  type Brief,
  type BriefImportField,
  type BriefImportResult,
  type PrepareBackCatalogueOptions,
  type DocumentVersion,
  type Section,
  type StudioDocument,
} from '@katib/core'
import { readWordFile } from './importDocx'

/**
 * EVERY WAY A FILE THE WRITER PICKED BECOMES SOMETHING (ADR 0179, ADR 0182).
 *
 * Two acts share this module — an old draft becoming a DOCUMENT, and a brief that
 * arrived becoming the BRIEF'S FIELDS — and they share it on purpose. Both reach the
 * same Word reader, both build the same sections, and putting them together means the
 * whole file-reading path is ONE lazily-loaded chunk rather than three: not the ZIP
 * reader, not the OOXML walker, not core's section builders and not the brief matcher
 * sit in the entry bundle, which is this studio's tightest budget (ADR 0129). A writer
 * who never imports anything loads none of it — the same seam the Word ENCODER already
 * sits behind (ADR 0130, ADR 0143 §2).
 *
 * A third act reads through the same door: a file a material keeps has its text read
 * here, where the studio has a reader for its kind (ADR 0244 §1).
 */

/* ---- an old draft becomes a document (ADR 0179) --------------------------- */

export interface WordDocumentImport {
  prepared: BackCataloguePreparation
  left: readonly string[]
}

export async function importWordDocument(
  file: File,
  options: PrepareBackCatalogueOptions,
): Promise<WordDocumentImport> {
  const reading = await readWordFile(new Uint8Array(await file.arrayBuffer()))
  return {
    prepared: prepareBackCatalogueWordFile({ filename: file.name, blocks: reading.blocks }, options),
    left: reading.left,
  }
}

/* ---- old drafts, kept in the library one by one (ADR 0179) ---------------- */

export interface BackCatalogueFileResult {
  filename: string
  imported: boolean
  reason?: string
  /**
   * What a Word file brought no home for, in plain words (ADR 0174). Present only when
   * something really was left behind, so an ordinary import says nothing extra — and
   * NEVER silent when something was lost, which is the whole point of carrying it.
   */
  left?: readonly string[]
}

/** The small persistence seam is injectable so every failure point can be proved. */
export interface BackCataloguePersistence {
  saveDocument: (document: StudioDocument) => Promise<void>
  getDocument: (id: string) => Promise<StudioDocument | undefined>
  deleteDocument: (id: string) => Promise<void>
  makeInitialVersion: (document: StudioDocument) => DocumentVersion
  appendVersion: (version: DocumentVersion) => void | Promise<void>
  listVersions: (docId: string) => DocumentVersion[] | Promise<DocumentVersion[]>
  clearVersions: (docId: string) => void | Promise<void>
}

/**
 * Read each file and keep it as a document with its first History version, in order.
 * Deliberately sequential: a large older archive must report exactly which file made it
 * through. This is not a transaction across browser stores; if verification fails it
 * tries to remove the just-written document, but says it may remain if that rollback
 * itself cannot be confirmed.
 *
 * It sits here, in the chunk that reads the files, rather than in the provider that
 * calls it, so none of it is in the entry (ADR 0129, addendum of 2026-10-16).
 */
export async function importBackCatalogueFiles(
  files: readonly File[],
  options: () => PrepareBackCatalogueOptions,
  persistence: BackCataloguePersistence,
): Promise<BackCatalogueFileResult[]> {
  const results: BackCatalogueFileResult[] = []
  for (const file of files) {
    const each = options()
    // A Word file is a ZIP of XML, so it is read as BYTES and parsed; everything else
    // this route takes is text. One route, two readers (ADR 0174).
    let prepared: BackCataloguePreparation
    let left: readonly string[] = []
    if (file.name.toLowerCase().endsWith('.docx')) {
      try {
        const done = await importWordDocument(file, each)
        left = done.left
        prepared = done.prepared
      } catch {
        results.push({ filename: file.name, imported: false, reason: backCatalogueFailureMessage('unreadable-file') })
        continue
      }
    } else {
      const text = await file.text().catch(() => null)
      if (text === null) {
        results.push({ filename: file.name, imported: false, reason: backCatalogueFailureMessage('unreadable-file') })
        continue
      }
      prepared = prepareBackCatalogueFile({ filename: file.name, text }, each)
    }
    if (prepared.kind === 'rejected') {
      results.push({ filename: file.name, imported: false, reason: backCatalogueFailureMessage(prepared.reason) })
      continue
    }
    const persisted = await persistBackCatalogueDocument(prepared.document, persistence)
    results.push({ filename: file.name, ...persisted, ...(persisted.imported && left.length > 0 ? { left } : {}) })
  }
  return results
}


async function rollbackBackCatalogueDocument(
  document: StudioDocument,
  persistence: BackCataloguePersistence,
): Promise<boolean> {
  // Both durable stores are attempted even if the other cleanup fails. A result only
  // calls rollback complete after fresh reads prove both are empty.
  try { await persistence.clearVersions(document.id) } catch { /* verify below */ }
  try { await persistence.deleteDocument(document.id) } catch { /* verify below */ }
  try {
    const [stored, versions] = await Promise.all([
      persistence.getDocument(document.id), persistence.listVersions(document.id),
    ])
    return stored === undefined && versions.length === 0
  } catch {
    return false
  }
}

function rollbackReason(action: string, rolledBack: boolean): string {
  return rolledBack
    ? `${action} The saved document and its History version were removed.`
    : `${action} Imported data may remain.`
}

/** Persist one prepared import with a verified document plus initial History pair. */
export async function persistBackCatalogueDocument(
  document: StudioDocument,
  persistence: BackCataloguePersistence,
): Promise<{ imported: boolean; reason?: string }> {
  try {
    await persistence.saveDocument(document)
  } catch {
    return {
      imported: false,
      reason: rollbackReason('Could not save this file.', await rollbackBackCatalogueDocument(document, persistence)),
    }
  }

  try {
    const stored = await persistence.getDocument(document.id)
    if (JSON.stringify(stored) !== JSON.stringify(document)) {
      return {
        imported: false,
        reason: rollbackReason('Could not verify it after saving.', await rollbackBackCatalogueDocument(document, persistence)),
      }
    }
  } catch {
    return {
      imported: false,
      reason: rollbackReason('Could not verify it after saving.', await rollbackBackCatalogueDocument(document, persistence)),
    }
  }

  try {
    const version = persistence.makeInitialVersion(document)
    await persistence.appendVersion(version)
    const versions = await persistence.listVersions(document.id)
    if (!versions.some((stored) => stored.id === version.id)) throw new Error('initial version missing')
    return { imported: true }
  } catch {
    return {
      imported: false,
      reason: rollbackReason(
        'Could not create or verify its initial History version.',
        await rollbackBackCatalogueDocument(document, persistence),
      ),
    }
  }
}

/* ---- a brief that arrived becomes the brief's fields (ADR 0182) ----------- */

export interface BriefFileReading {
  sections: Section[]
  /** What a Word file carried that has no home here — shown, never swallowed. */
  left: readonly string[]
  /** The fill itself, against a brief. On the reading rather than at the caller so the
   *  matcher rides this lazy chunk instead of the entry bundle. */
  fill: (into: Brief) => BriefImportResult
}

/** A brief file this route cannot read at all. The surface turns it into one sentence. */
export class UnreadableBriefFileError extends Error {}

export async function readBriefFile(
  file: File,
  fields: readonly BriefImportField[],
): Promise<BriefFileReading> {
  let index = 0
  const newId = () => `brief-import-${index++}`

  if (file.name.toLowerCase().endsWith('.docx')) {
    try {
      const reading = await readWordFile(new Uint8Array(await file.arrayBuffer()))
      return oneReading(sectionsFromBlocks(reading.blocks, briefTitle(file.name), newId).sections, reading.left, fields)
    } catch {
      throw new UnreadableBriefFileError(file.name)
    }
  }

  let text: string
  try {
    text = await file.text()
  } catch {
    throw new UnreadableBriefFileError(file.name)
  }
  const content = sectionsFromTextFile({ filename: file.name, text }, newId)
  if (!content) throw new UnreadableBriefFileError(file.name)
  return oneReading(content.sections, [], fields)
}

function oneReading(
  sections: Section[],
  left: readonly string[],
  fields: readonly BriefImportField[],
): BriefFileReading {
  return { sections, left, fill: (into) => briefFromPassages(labelledPassages(sections, fields), fields, into) }
}

/* ---- a file a material keeps: its text, where the studio can read it (ADR 0244 §1) ---- */

const TEXT_FILE = /\.(txt|md|markdown)$/u

/**
 * The text of a file a material keeps: a Word file's paragraphs, a blank line between
 * each, and a text or Markdown file as it was written. `null` for any other kind (a PDF,
 * an image) and for a Word file that cannot be opened: the studio has no reader for it,
 * and the file is kept all the same.
 */
export async function readMaterialText(file: File): Promise<string | null> {
  const name = file.name.toLowerCase()
  try {
    if (name.endsWith('.docx')) {
      const reading = await readWordFile(new Uint8Array(await file.arrayBuffer()))
      return reading.blocks
        .map((block) => block.runs.map((run) => run.text).join(''))
        .filter((text) => text.trim() !== '')
        .join('\n\n')
    }
    if (TEXT_FILE.test(name)) return (await file.text()).replace(/\r\n?/gu, '\n')
  } catch {
    return null
  }
  return null
}

/** The fallback heading for a file with no title of its own. Never shown as a field. */
function briefTitle(filename: string): string {
  return filename.replace(/^.*[\\/]/u, '')
}
