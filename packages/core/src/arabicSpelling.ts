/**
 * Katib core — the two Arabic spelling questions a word list can actually answer.
 *
 * Precedent: research/arabic-lexical-resources-and-licences.md — AyaSpell, the Hunspell
 * dictionary every free-software Arabic spellchecker has run on for fifteen years.
 *
 * WHAT THIS ANSWERS, AND WHY IT IS ONLY TWO THINGS. A writer typing Arabic makes four
 * classes of orthographic slip: a final ة written as ه, a final ى written as ي, a hamza
 * on the wrong seat, and ض for ظ. This answers the first two and refuses the others, and
 * the refusal is measured rather than assumed (ADR 0173).
 *
 * A stem list holds STEMS; writers write WORDS. Ask it about hamza seats and three
 * structural collisions follow — the definite ال colliding with the rare stem أل
 * (العامة → ألعامة), the enclitic ه colliding with ة (قوله → قولة), and accusative tanwin
 * written as bare alef colliding with hamza-on-alef (يوما → يومأ). Measured over 184
 * million tokens of Arabic Wikipedia and 66 million of Tashkeela, that check speaks about
 * one word in a hundred and its commonest fires are wrong. Narrowed to a word-FINAL,
 * BINARY, single-position decision it speaks about one word in three thousand and was not
 * observed wrong on any of the 954,264 pairs in Ghalatawi's error corpus.
 *
 * SO THE RULES BELOW ARE ALL REFUSALS, and each one is load-bearing:
 *  · shorter than three letters — say nothing;
 *  · the word, or the word with any proclitic or enclitic removed, is in the list — say
 *    nothing (this is what keeps كتابه, "his book", quiet);
 *  · reseating any bare alef makes it known — say nothing, because that is a hamza
 *    question and this does not answer hamza;
 *  · two list words fold onto it — say nothing rather than choose (373 such cases in the
 *    whole error corpus);
 *  · anything differs but the last letter — say nothing.
 * What is left is one observation: this word is not in the list, and one word that is
 * differs from it only in its last letter. It never rewrites (ADR 0008) and never grades
 * (ADR 0004).
 *
 * The list itself is passed in, so core never owns the data and never imports a pack —
 * the same contract `CaptionRules` states in `captions.ts`.
 */
import { ARABIC_SCRIPT } from './searchNormalization'
import { stripArabicDiacritics, TATWEEL } from './arabicText'

/** The stem list, as the check needs to read it. The studio loads it on demand. */
export interface ArabicStemLexicon {
  /** Is this exact written form one of the list's stems? */
  has(stem: string): boolean
  /** Every stem that folds onto this key, or undefined when none does. */
  foldedTo(key: string): readonly string[] | undefined
}

/** Fold the two decisions this check answers, and nothing else. */
export function foldFinalLetters(word: string): string {
  return word.replaceAll('ة', 'ه').replaceAll('ى', 'ي')
}

/**
 * The proclitics, longest first. Transcribed from Ghalatawi's own shipped shape
 * `(و|ف|)(ك|ب|ل|)(ال|)stem` — see `arabicText.ts` §8, which carries the citation.
 *
 * Built the first time a word is read, not when the module loads: a list computed at load
 * is work the bundler must keep wherever the module is imported, and the package's index
 * imports every module, so it held this whole file in the studio's start (ADR 0129). Read
 * on first use, the file goes with the checks that use it.
 */
let proclitics: readonly string[] | undefined
function procliticsLongestFirst(): readonly string[] {
  proclitics ??= [
    ...new Set(
      ['', 'و', 'ف'].flatMap((a) => ['', 'ب', 'ك', 'ل', 'س'].flatMap((b) => ['', 'ال'].map((c) => a + b + c))),
    ),
  ]
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
  return proclitics
}

/** The enclitics — the attached pronouns, which is what makes كتابه look misspelled. */
const ENCLITICS: readonly string[] = ['ها', 'هم', 'هن', 'كم', 'كن', 'نا', 'ه', 'ك', 'ي']

/** The shortest word this will speak about. Two letters are almost all function words. */
const MINIMUM_LETTERS = 3

/** How many bare alefs a word may carry before the reseating test gives up (3^4 forms). */
const MAX_ALEFS_TO_RESEAT = 4

/** Every form of a word with its clitics taken off, the word itself excluded. */
function withoutClitics(word: string): string[] {
  const bases = [word]
  for (const proclitic of procliticsLongestFirst()) {
    if (word.startsWith(proclitic) && word.length - proclitic.length >= 2) {
      bases.push(word.slice(proclitic.length))
    }
  }
  const out = new Set<string>()
  for (const base of bases) {
    out.add(base)
    for (const enclitic of ENCLITICS) {
      if (base.endsWith(enclitic) && base.length - enclitic.length >= 2) {
        out.add(base.slice(0, base.length - enclitic.length))
      }
    }
  }
  out.delete(word)
  return [...out]
}

/** Known as written, or known once a clitic comes off. */
export function isKnownArabicWord(word: string, lexicon: ArabicStemLexicon): boolean {
  if (lexicon.has(word)) return true
  return withoutClitics(word).some((form) => lexicon.has(form))
}

/** Every way of putting a hamza back on the word's bare alefs. */
function alefReseatings(word: string): string[] {
  const positions: number[] = []
  for (let i = 0; i < word.length; i++) if (word[i] === 'ا') positions.push(i)
  if (positions.length === 0 || positions.length > MAX_ALEFS_TO_RESEAT) return []
  const out: string[] = []
  const walk = (index: number, current: string): void => {
    if (index === positions.length) {
      if (current !== word) out.push(current)
      return
    }
    walk(index + 1, current)
    const at = positions[index] ?? 0
    for (const seat of ['أ', 'إ', 'آ']) {
      walk(index + 1, current.slice(0, at) + seat + current.slice(at + 1))
    }
  }
  walk(0, word)
  return out
}

/**
 * The one word this check would name for a written word, or null for every case above.
 * Exported so a test can put a word to it without building a document.
 */
export function arabicSpellingSuggestion(
  written: string,
  lexicon: ArabicStemLexicon,
): string | null {
  if (written.length < MINIMUM_LETTERS) return null
  if (isKnownArabicWord(written, lexicon)) return null
  for (const reseated of alefReseatings(written)) if (isKnownArabicWord(reseated, lexicon)) return null
  const folded = lexicon.foldedTo(foldFinalLetters(written))
  if (folded === undefined || folded.length !== 1) return null
  const only = folded[0]
  if (only === undefined || only === written || only.length !== written.length) return null
  // Last letter only: anything else differing is a decision this check does not make.
  for (let i = 0; i < written.length - 1; i++) if (written[i] !== only[i]) return null
  return only
}

/** Words of Arabic script in the text, with the offset each one starts at. */
function arabicWords(text: string): { word: string; start: number }[] {
  const out: { word: string; start: number }[] = []
  for (const match of text.matchAll(/[\p{L}\p{M}]+/gu)) {
    const raw = match[0]
    if (!ARABIC_SCRIPT.test(raw)) continue
    out.push({ word: stripArabicDiacritics(raw).split(TATWEEL).join(''), start: match.index })
  }
  return out
}

/** One word this check speaks about, with where it sits in the writer's own text. */
export interface ArabicSpellingHit {
  readonly written: string
  readonly suggestion: string
  readonly start: number
  readonly end: number
}

/** Every word in the text this check would speak about. */
export function findArabicSpellingHits(
  text: string,
  lexicon: ArabicStemLexicon,
): ArabicSpellingHit[] {
  if (!text.trim()) return []
  const out: ArabicSpellingHit[] = []
  for (const { word, start } of arabicWords(text)) {
    const suggestion = arabicSpellingSuggestion(word, lexicon)
    if (suggestion === null) continue
    out.push({ written: word, suggestion, start, end: start + word.length })
  }
  return out
}

/** Build the lexicon interface over a plain list of stems. */
export function stemLexicon(stems: Iterable<string>): ArabicStemLexicon {
  const known = new Set<string>()
  const byFold = new Map<string, string[]>()
  for (const stem of stems) {
    known.add(stem)
    const key = foldFinalLetters(stem)
    const bucket = byFold.get(key)
    if (bucket === undefined) byFold.set(key, [stem])
    else if (!bucket.includes(stem)) bucket.push(stem)
  }
  return {
    has: (stem) => known.has(stem),
    foldedTo: (key) => byFold.get(key),
  }
}

/** Read the front-coded stem list back into plain words. Six lines, as designed. */
export function decodeFrontCodedStems(blob: string): string[] {
  if (!blob) return []
  const lines = blob.split('\n')
  const out = new Array<string>(lines.length)
  let previous = ''
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? ''
    const shared = line.charCodeAt(0) - 48
    const word = previous.slice(0, shared) + line.slice(1)
    out[i] = word
    previous = word
  }
  return out
}

/**
 * The stem list PLUS the words this project spells its own way (ADR 0186).
 *
 * The check's whole posture is refusal — it speaks only about a word no list knows — so
 * the one thing a writer's own name needs is for the list to know it. Composition rather
 * than a second parameter threaded through every function: `arabicSpellingSuggestion`
 * asks its lexicon two questions and neither of them needs to care where an answer came
 * from, which is also why a caller with no own-words simply does not call this.
 *
 * `foldedTo` MERGES rather than shadowing, and that is worth the extra line in both
 * directions. A writer who has told the studio that خديجة is how this project spells the
 * name gets it offered back when they type خديجه — the suggestion is their own word, not
 * a dictionary's. And where an own word folds onto a stem the list already holds, the two
 * candidates make the fold ambiguous, so the check goes silent: exactly the refusal rule
 * it already applies to two dictionary words (ADR 0173), reached without a special case.
 *
 * The words are expected to arrive as the text does — `arabicTokenKey`'d by the caller,
 * because the tokens this is asked about have had their diacritics and tatweel taken off
 * and a word stored with a fatha would never match one of them.
 */
export function lexiconWithOwnWords(
  base: ArabicStemLexicon,
  words: Iterable<string>,
): ArabicStemLexicon {
  const own = stemLexicon(words)
  return {
    has: (stem) => base.has(stem) || own.has(stem),
    foldedTo: (key) => {
      const fromBase = base.foldedTo(key)
      const fromOwn = own.foldedTo(key)
      if (fromOwn === undefined) return fromBase
      if (fromBase === undefined) return fromOwn
      return [...new Set([...fromBase, ...fromOwn])]
    },
  }
}
