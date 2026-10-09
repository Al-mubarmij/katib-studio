/**
 * WHAT CORE'S CAPTION SPLITTER IS HANDED, read off a production's declared caption norms.
 *
 * Every surface that shows or exports the caption draft used to build this object for
 * itself, from the same two numbers. It is built here once, so the Deliverables view, the
 * hand-off, the preview and the exported file split by the same rules and cannot drift.
 * The abbreviation list rides with the numbers (ADR 0251): a caption is a sentence, and
 * «قال د. أحمد» is one of them.
 *
 * Arabic's own rules ride with them too (ADR 0255): a production that declares caption
 * norms declares Arabic's beside its own, from the Arabic specification's data in core,
 * and core reads them for a caption whose words are mostly Arabic. A production with no
 * caption norms hands over none.
 */
import { ARABIC_CAPTION_NORMS, type CaptionRules } from '@katib/core'
import type { CaptionNorms } from './deliverableSpecs'
import { SENTENCE_ABBREVIATIONS } from './sentenceAbbreviations'

export function captionRulesOf(norms: CaptionNorms): CaptionRules {
  return {
    charactersPerLine: norms.charactersPerLine.value,
    linesPerCaption: norms.linesPerCaption.value,
    sentenceAbbreviations: SENTENCE_ABBREVIATIONS,
    arabic:
      norms.linesPerCaption.value > 0
        ? {
            charactersPerLine: ARABIC_CAPTION_NORMS.charactersPerLine.value,
            linesPerCaption: ARABIC_CAPTION_NORMS.linesPerCaption.value,
            lineTreatment: ARABIC_CAPTION_NORMS.lineTreatment.value,
          }
        : undefined,
  }
}
