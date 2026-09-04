import { sectionsFromBlocks, sectionsFromTextFile, type Section } from '@katib/core'

/**
 * READING A BRIEF THAT ARRIVED AS A FILE (ADR 0182).
 *
 * A brief is usually not written here. It is sent — by a client, a producer, an editor
 * — as a Word file, a Markdown file or a plain text one, with its sections headed in
 * the trade's own words. This turns any of those into the SAME sections the document
 * import already builds, so the matcher in core has one shape to read whatever arrived.
 *
 * It adds nothing of its own: `.docx` goes through the Word reader shipped with the
 * document import (ADR 0179) and everything else through core's own text splitter, both
 * reached lazily so a writer who never imports a brief loads neither.
 */
export interface BriefFileReading {
  sections: Section[]
  /** What a Word file carried that has no home here — shown, never swallowed. */
  left: readonly string[]
}

/** A brief file this route cannot read at all. The surface turns it into one sentence. */
export class UnreadableBriefFileError extends Error {}

export async function readBriefFile(file: File): Promise<BriefFileReading> {
  let index = 0
  const newId = () => `brief-import-${index++}`

  if (file.name.toLowerCase().endsWith('.docx')) {
    try {
      const { readWordFile } = await import('./importDocx')
      const reading = await readWordFile(new Uint8Array(await file.arrayBuffer()))
      return { sections: sectionsFromBlocks(reading.blocks, briefTitle(file.name), newId).sections, left: reading.left }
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
  return { sections: content.sections, left: [] }
}

/** The fallback heading for a file with no title of its own. Never shown as a field. */
function briefTitle(filename: string): string {
  return filename.replace(/^.*[\\/]/u, '')
}
