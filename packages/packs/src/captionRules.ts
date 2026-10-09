/**
 * WHAT CORE'S CAPTION SPLITTER IS HANDED, read off a production's declared caption norms.
 *
 * Every surface that shows or exports the caption draft used to build this object for
 * itself, from the same two numbers. It is built here once, so the Deliverables view, the
 * hand-off, the preview and the exported file split by the same rules and cannot drift.
 * The abbreviation list rides with the numbers (ADR 0251): a caption is a sentence, and
 * «قال د. أحمد» is one of them.
 */
import type { CaptionRules } from '@katib/core'
import type { CaptionNorms } from './deliverableSpecs'
import { SENTENCE_ABBREVIATIONS } from './sentenceAbbreviations'

export function captionRulesOf(norms: CaptionNorms): CaptionRules {
  return {
    charactersPerLine: norms.charactersPerLine.value,
    linesPerCaption: norms.linesPerCaption.value,
    sentenceAbbreviations: SENTENCE_ABBREVIATIONS,
  }
}
