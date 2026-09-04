import {
  briefFromPassages,
  labelledPassages,
  prepareBackCatalogueWordFile,
  sectionsFromBlocks,
  sectionsFromTextFile,
  type BackCataloguePreparation,
  type Brief,
  type BriefImportField,
  type BriefImportResult,
  type PrepareBackCatalogueOptions,
  type Section,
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

/** The fallback heading for a file with no title of its own. Never shown as a field. */
function briefTitle(filename: string): string {
  return filename.replace(/^.*[\\/]/u, '')
}
