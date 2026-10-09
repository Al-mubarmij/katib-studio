/**
 * Katib core — an UNTIMED caption draft, derived from the script (ADR 0025).
 *
 * WHAT THIS REFUSES TO DO, first, because it is the point of the file. It does not
 * produce WebVTT or SRT. Both of those formats are, structurally, timecodes with text
 * hanging off them, and a timecode is a measurement of recorded audio. There is no
 * recorded audio here. The studio could multiply words by a speaking rate and emit a
 * plausible-looking `00:01:23,400 --> 00:01:27,900`, and it would be a fabrication
 * wearing the costume of a measurement — precisely the thing ADR 0004 exists to
 * prevent. So this produces the text, split the way captions are split, and says in
 * its own header that it is untimed.
 *
 * That is not a dead end: it is a real, documented hand-off. YouTube's transcript
 * upload takes plain untimed text and syncs it to the video itself, and it treats a
 * BLANK LINE as the start of a new caption — so writing the draft as blank-line
 * separated blocks means the way it is split here survives into the timed result.
 *
 * WHERE THE SPLITTING RULES COME FROM. All of them are somebody else's, and the ones
 * this file does NOT implement matter as much as the ones it does:
 *
 *  implemented — language-independent and unambiguous:
 *   · one caption per sentence where a sentence fits (BBC §3.2; §3.9 prefers
 *     segmentation at clause boundaries and warns that "random segmentation must
 *     certainly be avoided");
 *   · never break inside a word (BBC §3.4: "line breaks within a word are especially
 *     disruptive to the reading process");
 *   · keep it on ONE line unless it exceeds the character limit (Netflix);
 *   · break at punctuation when a comma, dash or colon is available in range — the
 *     BBC's "ideal line-break" (§3.4);
 *   · never strand a single word alone on the second line (Netflix), and prefer the
 *     longer line at the bottom.
 *
 *  NOT implemented, on purpose: the part-of-speech rules — do not split an article
 *   from its noun, a preposition from its phrase, a conjunction from what follows.
 *   They are real and they are published (BBC §3.4, Netflix, DCMP all agree), and
 *   applying them needs a closed function-word list per language. Half the writing
 *   here is Arabic, and no published source gives that list for Arabic. Inventing one
 *   would be inventing linguistics. So the draft breaks where it can be certain, and
 *   the writer-facing text carries the BBC's own warning that "implementers should
 *   avoid automatic line breaking" — this is a starting draft, to be read over.
 *
 * Counting is in GRAPHEME CLUSTERS, as everywhere else in the studio. No published
 * caption standard says how to count an Arabic character, so this is our choice and
 * it is the same one the packaging counters make: count what a reader sees.
 */
import { type StudioDocument } from './document'
import { splitSentences } from './sentences'
import { splitSentencesKeeping, type SentenceAbbreviation } from './sentenceAbbreviations'
import { countGraphemes } from './textRange'

/** The limits a caption line is split to. Passed in, so core never imports a pack. */
export interface CaptionRules {
  /** Characters a line, in grapheme clusters. */
  charactersPerLine: number
  /** How many lines one caption may use. */
  linesPerCaption: number
  /**
   * The abbreviations a sentence does not end at (ADR 0251), so «قال د. أحمد» stays one
   * caption. With none handed over, a sentence ends wherever `splitSentences` ends it.
   */
  sentenceAbbreviations?: readonly SentenceAbbreviation[]
}

/** One caption — the unit that would later get one pair of timecodes. */
export interface CaptionCue {
  /** 1-based position in the whole draft. SRT's sequence number, if it ever gets one. */
  index: number
  /** The section it came from, so a row can jump back to the writing. */
  sectionId: string
  /** This caption's lines, one to `linesPerCaption`. */
  lines: string[]
}

/** Punctuation the BBC names as an ideal place to break a line inside a sentence. */
const BREAK_PUNCTUATION = /[,;:،؛—–]/

/*
 * One caption per sentence starts with splitting into sentences, and that now lives in
 * `sentences.ts` — this file's version was the only correct one of the three the studio
 * had grown, so it became the shared one rather than being copied a fourth time. The
 * rule it kept ("break only on terminator + whitespace", which is what protects
 * "youtube.com/watch") is unchanged and is documented there. The abbreviations a sentence
 * does not end at are handed in with the rules and read by `sentenceAbbreviations.ts`.
 */

/** The words of a piece of text, with runs of whitespace collapsed. */
function words(text: string): string[] {
  return text.trim().split(/\s+/).filter((word) => word !== '')
}

/**
 * Greedily wrap words into lines of at most `max` graphemes, breaking only at spaces.
 *
 * A single word longer than the limit gets a line to itself rather than being cut —
 * an over-long line is a caption a human will fix, while a word sliced in half is
 * damage, and the BBC names breaking inside a word as the worst case.
 *
 * When a line COULD end at a comma or dash without falling below half the limit, it
 * does: that is the BBC's "ideal line-break will be at a piece of punctuation".
 */
function wrapWords(source: readonly string[], max: number): string[] {
  const lines: string[] = []
  let line: string[] = []
  let lastPunctuation = -1

  const flush = (upTo: number = line.length): void => {
    const taken = line.slice(0, upTo)
    if (taken.length > 0) lines.push(taken.join(' '))
    line = line.slice(upTo)
    lastPunctuation = -1
    for (const [index, word] of line.entries()) {
      if (BREAK_PUNCTUATION.test(word.charAt(word.length - 1))) lastPunctuation = index
    }
  }

  for (const word of source) {
    const candidate = [...line, word]
    if (line.length > 0 && countGraphemes(candidate.join(' ')) > max) {
      // Prefer an earlier break at punctuation, but never one that wastes half a line.
      const atPunctuation = lastPunctuation + 1
      const half = countGraphemes(line.slice(0, atPunctuation).join(' ')) >= max / 2
      flush(atPunctuation > 0 && half ? atPunctuation : line.length)
    }
    line.push(word)
    if (BREAK_PUNCTUATION.test(word.charAt(word.length - 1))) lastPunctuation = line.length - 1
  }
  flush()
  return lines
}

/**
 * Netflix: never leave a single word alone on the second line, and prefer the longer
 * line at the bottom. Moving one word DOWN satisfies both at once — but only when it
 * still fits, so the fix can never create an over-long line.
 */
function balancePair(lines: string[], max: number): string[] {
  if (lines.length !== 2) return lines
  const [first, second] = lines
  if (!first || !second || words(second).length !== 1) return lines
  const firstWords = words(first)
  if (firstWords.length < 2) return lines
  const moved = firstWords[firstWords.length - 1]
  if (moved === undefined) return lines
  const nextSecond = `${moved} ${second}`
  if (countGraphemes(nextSecond) > max) return lines
  return [firstWords.slice(0, -1).join(' '), nextSecond]
}

/**
 * The caption cues for a set of section bodies, IN THE ORDER GIVEN — the one deriver, so
 * the script's captions and a translation's captions (de-personalization #6) are split
 * by identical rules and can never diverge.
 *
 * Section TITLES are not captions — they are the writer's outline, not words anybody
 * says — so only bodies are read. A section with no prose contributes nothing rather
 * than an empty caption, which is also how an untranslated section drops out of a
 * translation's caption draft.
 */
export function captionsFromSections(
  sections: readonly { id: string; body: string }[],
  rules: CaptionRules,
): CaptionCue[] {
  const max = Math.max(1, Math.floor(rules.charactersPerLine))
  const perCue = Math.max(1, Math.floor(rules.linesPerCaption))
  const cues: CaptionCue[] = []
  for (const section of sections) {
    const sentences = rules.sentenceAbbreviations
      ? splitSentencesKeeping(section.body, rules.sentenceAbbreviations)
      : splitSentences(section.body)
    for (const sentence of sentences) {
      const lines = wrapWords(words(sentence), max)
      for (let index = 0; index < lines.length; index += perCue) {
        const group = balancePair(lines.slice(index, index + perCue), max)
        if (group.length === 0) continue
        cues.push({ index: cues.length + 1, sectionId: section.id, lines: group })
      }
    }
  }
  return cues
}

/** The caption draft for the script itself: every section's prose, wrapped to size. */
export function derivedCaptions(doc: StudioDocument, rules: CaptionRules): CaptionCue[] {
  return captionsFromSections(doc.sections, rules)
}

/**
 * The draft as a file: one caption per block, blocks separated by a blank line.
 *
 * That shape is not arbitrary — it is YouTube's documented transcript format, where a
 * blank line means "start a new caption". So the splitting above is not thrown away
 * when the transcript is timed; it is what the timing is applied to.
 *
 * No header, no speaker markers, no `[sound]` brackets: those are things the writer
 * adds if their service wants them, and 3Play's alignment explicitly wants them gone.
 */
export function captionTranscript(cues: readonly CaptionCue[]): string {
  if (cues.length === 0) return ''
  return `${cues.map((cue) => cue.lines.join('\n')).join('\n\n')}\n`
}

/** How many characters the longest line in the draft has — a plain fact for the header. */
export function longestCaptionLine(cues: readonly CaptionCue[]): number {
  let longest = 0
  for (const cue of cues) {
    for (const line of cue.lines) longest = Math.max(longest, countGraphemes(line))
  }
  return longest
}
