/**
 * Katib core — splitting prose into SENTENCES, in one place.
 *
 * This operation had three separate hand-rolled implementations: the caption chunker's
 * (correct), the teleprompter export's, and the Rhythm strip's (both naive, both
 * splitting on every `.` regardless of what followed). A real sponsor read reading
 * "The first month is free at curiomaps.com/roads" therefore reached the presenter's
 * teleprompter file broken across two lines — "The first month is free at curiomaps."
 * then "com/roads" — and made Shelf ▸ Rhythm report four sentences in a paragraph a
 * person counts three of (walkthrough, 2026-08-16). The fix for that exact failure
 * already existed in the codebase; two siblings had simply never inherited it. So it
 * lives here now, and the three call sites share it.
 *
 * THE RULE: break only where sentence-ending punctuation is FOLLOWED BY WHITESPACE.
 * That one condition is what keeps "3.5 seconds", "youtube.com/watch", "U.S.-made" and
 * "e.g.," in one piece, and it is why a run like "?!" or "..." stays together — the
 * break happens after the last of them. A hard line break the writer typed is also a
 * boundary: they put it there, and neither a caption nor a teleprompter line should run
 * their two lines together. (A caller that wants the opposite collapses its own
 * whitespace first — the teleprompter does.) A trailing fragment with no terminator is
 * still a sentence, because unfinished writing is normal writing.
 *
 * The Arabic question mark (U+061F ؟) and full stop (U+06D4 ۔) are in the terminator
 * set: Arabic prose using them would otherwise arrive as one unbroken block.
 *
 * What this deliberately is NOT is a sentence tokeniser. An abbreviation whose final
 * stop IS followed by a space still breaks here ("Dr. Ali", "J. R. R.", "3. Then"), and
 * the only fix is a per-language abbreviation list. That fix is `sentenceAbbreviations.ts`
 * (ADR 0251): `splitSentencesKeeping` is this function with a list passed in, and the
 * Arabic list is there, each form from a published Arabic editing guide. English has no
 * list declared yet, so its limit stays recorded in a test. This function is the one the
 * studio's start carries, so it stays as small as it is (ADR 0129), and that one calls it
 * rather than repeating its rule.
 */

/** Sentence-ending punctuation, Latin and Arabic. */
const TERMINATORS = /(?<=[.!?…؟۔])\s+/

/**
 * Split prose into sentences. Trailing punctuation stays with the sentence it ends,
 * which is what makes each piece read as a complete thought rather than orphaning a
 * full stop onto the next one. Empty pieces are dropped; nothing else is altered, so
 * the writer's own characters survive the round trip.
 */
export function splitSentences(text: string): string[] {
  const sentences: string[] = []
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    for (const part of line.split(TERMINATORS)) {
      const sentence = part.trim()
      if (sentence) sentences.push(sentence)
    }
  }
  return sentences
}
