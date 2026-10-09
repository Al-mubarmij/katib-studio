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
 *
 * A third act reads through the same door: a file a material keeps has its text read
 * here, where the studio has a reader for its kind (ADR 0244 §1).
 */

/* ---- an old draft becomes a document (ADR 0179) --------------------------- */

/** A text or Markdown file, prepared by core; reached here, so it is not in the entry. */
export { prepareBackCatalogueFile } from '@katib/core'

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
