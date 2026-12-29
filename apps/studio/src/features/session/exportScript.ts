/**
 * THE SCRIPT AS A FILE: every route of File ▸ Export (ADR 0143), fetched with the first export
 * (ADR 0129). The provider hands it the open document, its project and where a notice is said.
 */
import type { Dispatch, SetStateAction } from 'react'
import { exportFilename, exportPresetFacts, isTextExportPreset, projectTypeIdOf, type ExportPresetId, type Project, type StudioDocument } from '@katib/core'
import { findPublishRecipe, projectLanguageChoiceFor, projectTypeFor, scriptVarietyOf } from '@katib/packs'
import { downloadBytes, downloadFile } from '@/shared/download'
import { errorNotice, progressNotice, type Notice } from './notice'

/**
 * How long a lazily-loaded export may take before the studio says anything (ADR 0143).
 *
 * 300 ms is the studio's own already-cited delay-before-spinner constant — Excalidraw's
 * shipped value, recorded in `research/code-splitting-and-bundle-budgets.md` as the
 * threshold below which a loading message reads as a flicker rather than as
 * information. A warm cache finishes the Word encoder well inside it and the writer
 * sees nothing at all, which is correct; a cold first click over a slow connection gets
 * an honest line rather than a menu row that appears to do nothing.
 */
const LAZY_EXPORT_SPINNER_DELAY_MS = 300

/**
 * THE NOTE'S OWN DECLARATION for the document being exported (ADR 0209).
 *
 * `PublishRecipe.sectionNote` is where ADR 0195 put the note's existence and its word,
 * because the note exists FOR the hand-off — so the two manuscript destinations read it
 * from the same place the deck does, through the project's TYPE, rather than growing a
 * second idea of which kinds carry a note (ADR 0002: availability is pack data). A
 * project whose type declares no recipe, or whose recipe declares no note, returns
 * `undefined` here and its Word file and PDF are byte for byte what they always were.
 *
 * The recipe's OWN word is used, not the Arabic overlay: File ▸ Export has no packet
 * language to choose one with — the hand-off's language chooser is the surface that
 * does (`publishRecipeFor`, ADR 0101/0102) — and the studio's chrome is English
 * (FR-U216). The writer's own note is untouched in whichever language they wrote it.
 */
function sectionNoteSpecOf(project: Project | null): { label: string } | undefined {
  return findPublishRecipe(projectTypeFor(project ? projectTypeIdOf(project) : null).publishRecipeId)?.sectionNote
}

/**
 * `File > Export > …` — every route, in one place (ADR 0143).
 *
 * Three destinations, and only one of them is still the old "serialize a string, hand
 * it to the browser" shape:
 *
 *  · TEXT (`.txt`, `.md`, the teleprompter script, the email page): the serializers
 *    are `@katib/core/textExports`, fetched by `import()` on the first text export
 *    (ADR 0129, addendum of 2026-10-16). They are a few kilobytes the service worker
 *    has already cached, so there is no loading line: the file arrives as it did when
 *    they sat in the start.
 *  · PRINT (`.pdf`) — the page renders the manuscript print-ready and calls
 *    `window.print()`; the writer's own print dialog makes the PDF. The studio writes
 *    no bytes and cannot know what the dialog did, so it claims nothing.
 *  · WORD (`.docx`) — the `docx` encoder is DOWNLOADED HERE, on the click, through a
 *    dynamic `import()` (ADR 0130's own lazy seam). A writer who never exports Word
 *    never pays for it.
 *
 * The loading line follows the studio's own delay-before-spinner precedent
 * (`research/code-splitting-and-bundle-budgets.md`, Excalidraw's shipped constant):
 * a warm cache finishes in well under the delay and the writer sees nothing at all,
 * which is the point — a flash of "Preparing…" for a file that is already there reads
 * as slowness the studio invented. A cold first click, several hundred kilobytes over
 * a bad connection, gets an honest line instead of a dead menu.
 *
 * Never throws: a failure is a notice the writer must see (ADR 0128), never a silent
 * nothing.
 */
export async function exportScript(
  open: StudioDocument,
  project: Project | null,
  preset: ExportPresetId,
  setNotice: Dispatch<SetStateAction<Notice | null>>,
): Promise<void> {
  // Each Arabic paragraph in a dialect says so in the file, and its numbers go out as the writer
  // chose (ADR 0257 VD-18, VD-19). The file's own name is the typed title's.
  // And words that have a last day are in the notes, with the ones that come after (ADR 0259 point 8).
  const written = async () => {
    const [{ inItsVariety }, { inShownNumerals, outgoingOf }, { withUntilNotes }] = await Promise.all([import('@katib/core/passageVariety'), import('@katib/core/shownNumerals'), import('@/shared/untilNotes')])
    const { document, sectionNote } = withUntilNotes(open, project, 'en', sectionNoteSpecOf(project))
    return { document: inShownNumerals(inItsVariety(document, scriptVarietyOf(projectLanguageChoiceFor(project))), outgoingOf(project).numerals), sectionNote }
  }
  const { route, mime } = exportPresetFacts(preset)

  if (isTextExportPreset(preset)) {
    try {
      const { exportDocument } = await import('@katib/core/textExports')
      downloadFile({ ...exportDocument((await written()).document, preset), filename: exportFilename(open, preset) })
    } catch {
      setNotice(errorNotice('Sorry, that file could not be made.'))
    }
    return
  }

  if (route === 'print') {
    try {
      const { printScript } = await import('@/shared/printScript')
      const { document, sectionNote } = await written()
      printScript(document, { sectionNote, fileTitle: open.title })
    } catch {
      // A browser that refuses to open a print dialog (or has none) must say so
      // rather than leave a menu row that visibly does nothing.
      setNotice(errorNotice('Sorry, this browser could not open its print dialog.'))
    }
    return
  }

  const preparing = progressNotice('Preparing the Word file…')
  const spinner = window.setTimeout(() => setNotice(preparing), LAZY_EXPORT_SPINNER_DELAY_MS)
  try {
    const { scriptDocxBytes } = await import('@/shared/exportDocx')
    const { document, sectionNote } = await written()
    const bytes = await scriptDocxBytes(document, { sectionNote })
    downloadBytes({ filename: exportFilename(open, preset), mime, bytes })
    window.clearTimeout(spinner)
    // Clear the loading line — but only if it is still the line on screen, so an
    // unrelated notice that arrived while the encoder downloaded is left alone.
    setNotice((current) => (current === preparing ? null : current))
  } catch {
    window.clearTimeout(spinner)
    setNotice(errorNotice('Sorry, the Word file could not be made.'))
  }
}
