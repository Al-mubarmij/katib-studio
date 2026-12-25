import { describe, expect, it } from 'vitest'
import { createDocument, manuscriptPrintHtml, setHandoffNote, type StudioDocument } from '@katib/core'
import { LONG_VIDEO_PROJECT_TYPE, findPublishRecipe, landingSeed } from '@katib/packs'
import { CAMPAIGN_PROJECT_TYPE, MESSAGE_FORMAT } from '@katib/packs/campaign'

/**
 * THE NOTE TRAVELS INTO THE EXPORTED FILES (ADR 0209, following ADR 0195).
 *
 * ADR 0195 put the writer's per-section note in the hand-off folder and on the hand-off
 * page, and named the gap it was leaving: the trade hands over a Word file, and
 * `File ▸ Export ▸ Word` and `▸ PDF` did not carry the note. This is that gap closed, and
 * these are the questions a writer would ask about it:
 *
 *  1. Does the Word file and the PDF I export from a Campaign carry the note I wrote?
 *  2. Does a project type that has no such note export exactly what it always exported?
 *  3. Is that difference DATA — the hand-off recipe's own declaration (ADR 0002) — rather
 *     than a rule written into the exporter about which kinds of project get a note?
 *
 * The route those two destinations share is `manuscriptBlocks`, so the print sheet is
 * asserted here as the readable half of the pair; the `.docx` bytes are asserted on the
 * bytes themselves in `shared/exportDocx.test.ts`.
 */

const NOW = '2026-09-05T09:00:00.000Z'
const NOTE = 'Runs above the fold; the picture sits to its right.'
const AR_NOTE = 'يظهر هذا فوق الطية.'

/**
 * The declaration exactly as `exportActiveDocument` resolves it: the project's TYPE names
 * a hand-off recipe, and the recipe either declares the note or does not.
 */
function sectionNoteOf(publishRecipeId: string | undefined) {
  return findPublishRecipe(publishRecipeId)?.sectionNote
}

/** A real Campaign Message, with a note on its second section. */
function aNotedMessage(note = NOTE): StudioDocument {
  const seed = landingSeed(CAMPAIGN_PROJECT_TYPE)!
  const message = createDocument(MESSAGE_FORMAT, { id: 'msg-1', title: seed.title, now: NOW })
  message.sections[0]!.body = 'Bread worth the walk.'
  message.sections[1]!.title = 'Baked the same morning'
  message.sections[1]!.body = 'Every loaf leaves the oven before seven.'
  return setHandoffNote(message, message.sections[1]!.id, note)
}

describe('which project types carry a note out is pack data, not a rule in the exporter', () => {
  it('the campaign declares one, and it is the word the deck and the Inspector already use', () => {
    expect(sectionNoteOf(CAMPAIGN_PROJECT_TYPE.publishRecipeId)?.label).toBe('Notes')
  })

  it('the video project declares none, so nothing anywhere in its export knows about notes', () => {
    expect(sectionNoteOf(LONG_VIDEO_PROJECT_TYPE.publishRecipeId)).toBeUndefined()
  })
})

describe('File ▸ Export ▸ PDF carries the note (ADR 0209)', () => {
  it('prints it under the section it belongs to, labelled with the recipe’s own word', () => {
    const html = manuscriptPrintHtml(aNotedMessage(), {
      sectionNote: sectionNoteOf(CAMPAIGN_PROJECT_TYPE.publishRecipeId),
    })
    expect(html).toContain(`<strong>Notes: </strong>${NOTE}`)
    // Under its own section, not at the end of the file.
    expect(html.indexOf('Every loaf leaves the oven before seven.')).toBeLessThan(html.indexOf(NOTE))
  })

  it('prints an Arabic note right-to-left, with the English label the chrome keeps (FR-U216)', () => {
    const html = manuscriptPrintHtml(aNotedMessage(AR_NOTE), {
      sectionNote: sectionNoteOf(CAMPAIGN_PROJECT_TYPE.publishRecipeId),
    })
    expect(html).toContain(`<p class="pr-note" dir="rtl" lang="ar"><strong>Notes: </strong>${AR_NOTE}</p>`)
  })

  it('a video project’s sheet is byte for byte the sheet it always was', () => {
    // The same document, the same notes on it — and the video recipe's own declaration,
    // which is nothing at all. The bytes must match a sheet built with no note asked for.
    const noted = aNotedMessage()
    expect(
      manuscriptPrintHtml(noted, { sectionNote: sectionNoteOf(LONG_VIDEO_PROJECT_TYPE.publishRecipeId) }),
    ).toBe(manuscriptPrintHtml(noted))
    expect(manuscriptPrintHtml(noted)).not.toContain(NOTE)
  })
})
