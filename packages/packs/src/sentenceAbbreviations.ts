/**
 * THE ABBREVIATIONS A SENTENCE DOES NOT END AT, as the studio declares them (ADR 0251).
 *
 * The lists are data in core, one per language, each form from a published source
 * (`sentenceAbbreviations.ts` there). This is the seam that says which of them the studio
 * splits with, so core's splitter is handed a list and never picks one. Arabic's is the
 * only one declared: a second language's list is added to this line and nowhere else.
 */
import { ARABIC_SENTENCE_ABBREVIATIONS, type SentenceAbbreviation } from '@katib/core'

export const SENTENCE_ABBREVIATIONS: readonly SentenceAbbreviation[] = ARABIC_SENTENCE_ABBREVIATIONS
