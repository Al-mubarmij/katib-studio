/**
 * Katib core — ABBREVIATIONS A SENTENCE DOES NOT END AT (ADR 0251, roadmap row AR3).
 *
 * `sentences.ts` breaks wherever sentence-ending punctuation is followed by whitespace,
 * and says in its own header what that costs: «قال د. أحمد» arrives as two sentences,
 * «قال د.» and «أحمد». The fix it names is a per-language abbreviation list. This file is
 * that fix: the mechanism, and the Arabic list.
 *
 * THE MECHANISM is the one Unicode publishes. CLDR's segmentation data carries, per
 * language, a list of `<suppression>` strings («Mr.», «L.P.»), and ICU's filtered break
 * iterator refuses a sentence break that falls right after one of them, or inside one
 * that is written in several parts. Two rules, both copied:
 *  · a break after a whole abbreviation is not a break;
 *  · a break inside an abbreviation is not a break when the rest of it follows.
 * An abbreviation is only recognised standing on its own: the character before it must
 * not be a letter, a mark or a digit. That is what keeps «عاد. ثم» two sentences, since
 * its «د.» is the end of a word.
 *
 * THE LIST IS PASSED IN, never read from here by the splitter: the same contract
 * `CaptionRules` states in `captions.ts`. The studio's list is declared in the packs
 * (`sentenceAbbreviations.ts` there), which is where a second language's would go.
 *
 * WHAT THE ARABIC LIST HOLDS, and why it is short. Arabic abbreviates little: Unbabel's
 * Arabic guidelines open the subject with "As a rule, Arabic does not use acronyms and
 * abbreviations", and CLDR ships no Arabic suppression list at all (its `common/segments`
 * has de, el, en, es, fr, it, ja, pt, ru and zh; read 2026-10-09). So every entry below
 * is a form an Arabic style guide prescribes, written the way that guide writes it, with
 * the guide named beside it. Nothing here is collected from usage.
 *
 * LEFT OUT, each for a stated reason (the full account is ADR 0251):
 *  · «م.» for مهندس and «أ.» for أستاذ alone: no guide read prescribes either. Aramco's
 *    names the titles and abbreviates only دكتور and أستاذ دكتور.
 *  · «إلخ.»: it ends sentences more often than not, in both guides' own prose.
 *  · Microsoft's «م.» «خ.» «ت. د.» «إ. م.»: its guide gives them for button and option
 *    names where space is short, not for prose.
 *  · the forms the guides write WITHOUT a full stop (ص for a page, ط for an edition, هـ,
 *    كلم, سم): no full stop, so no break to refuse.
 *  · pragmatic_segmenter's 21 Arabic forms: a segmenter's own list, with no source named.
 *
 * LIMITS, stated in the tests rather than left to be found:
 *  · an abbreviation that really does end a sentence joins it to the next one
 *    («السعر 500 ر. س. ثم ارتفع»). CLDR's lists make the same trade.
 *  · an attached prefix hides it: «ود. أحمد» is not recognised.
 *  · the bare-alef spelling «ا. د.» is not the guide's and is not recognised.
 */
import { splitSentences } from './sentences'

/** One abbreviation whose full stop does not end a sentence. */
export interface SentenceAbbreviation {
  /** The form as its source writes it, full stops and spaces included. */
  readonly written: string
  /** What it stands for. */
  readonly stands: string
  /** The published source that prescribes it. */
  readonly source: string
}

const ARAMCO =
  'دليل التحرير العربي لأرامكو السعودية (2019), aramco.com/-/media/publications/books/arabic_style-guide-v-3.pdf'
const ACRPS =
  'المركز العربي للأبحاث ودراسة السياسات، دليل التحرير, dohainstitute.org/ar/Lists/ACRPS-PDFDocumentLibrary/ACRPS-Editing-Guide.pdf'

/**
 * The Arabic list. Six forms, from two published Arabic editing guides, both read whole
 * on 2026-10-09 (`research/arabic-sentence-abbreviations.md`).
 */
export const ARABIC_SENTENCE_ABBREVIATIONS: readonly SentenceAbbreviation[] = [
  // «ويمكن اختصار لقب «دكتور» بـ «د.» ولقب «أستاذ دكتور» بـ «أ. د.»» — ألقاب المخاطبة.
  { written: 'د.', stands: 'دكتور', source: `${ARAMCO}, ألقاب المخاطبة` },
  { written: 'أ. د.', stands: 'أستاذ دكتور', source: `${ARAMCO}, ألقاب المخاطبة` },
  // «يمكن اختصار العُملة الرسمية للمملكة، وهي الريال السعودي، على النحو الآتي «ر. س.»».
  { written: 'ر. س.', stands: 'ريال سعودي', source: `${ARAMCO}, ضوابط عامة: العُملة` },
  // «تكتب الاختصارات التالية: [د.م.] لعبارة: من دون مكان، [د.ن.] لعبارة: من دون اسم
  // الناشر، [د.ت.] لعبارة: من دون تاريخ نشر», and «يوضع فراغ بين الرموز التالية
  // [د. م.] [د. ن.] [د. ت.]».
  { written: 'د. م.', stands: 'من دون مكان', source: `${ACRPS}, بيانات النشر` },
  { written: 'د. ن.', stands: 'من دون اسم الناشر', source: `${ACRPS}, بيانات النشر` },
  { written: 'د. ت.', stands: 'من دون تاريخ نشر', source: `${ACRPS}, بيانات النشر` },
]

/** A letter, a mark or a digit: what an abbreviation must NOT be attached to. */
const WORD_CHARACTER = '[\\p{L}\\p{M}\\p{N}]'

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

interface Suppression {
  /** The text before the break ends with this much of the abbreviation. */
  readonly before: RegExp
  /** And the text after it starts with the rest; null when nothing is left. */
  readonly after: RegExp | null
}

/**
 * Every place a break can fall after part of an abbreviation: after the whole of it, and
 * after each earlier part when the remainder follows. The space between two parts is
 * optional on both sides, because the guides write «د. م.» and «د.م.» alike.
 */
function suppressionsOf(abbreviations: readonly SentenceAbbreviation[]): Suppression[] {
  const out: Suppression[] = []
  for (const { written } of abbreviations) {
    const parts = written.trim().split(/\s+/).filter((part) => part !== '').map(escapeRegExp)
    for (let taken = 1; taken <= parts.length; taken += 1) {
      const rest = parts.slice(taken)
      out.push({
        before: new RegExp(`(?<!${WORD_CHARACTER})${parts.slice(0, taken).join('\\s*')}$`, 'u'),
        after: rest.length > 0 ? new RegExp(`^${rest.join('\\s*')}`, 'u') : null,
      })
    }
  }
  return out
}

/** Built once per list: the lists are constants, and a splitter runs per section. */
const SUPPRESSIONS = new WeakMap<readonly SentenceAbbreviation[], Suppression[]>()

/**
 * `splitSentences`, except that a break is refused after an abbreviation from the list
 * and inside one. Everything else is that function's rule and its output: it is called
 * for the pieces, so there is one definition of where a sentence can end, and two pieces
 * are joined again with the writer's own characters between them. A line the writer
 * broke is still a boundary.
 */
export function splitSentencesKeeping(
  text: string,
  abbreviations: readonly SentenceAbbreviation[],
): string[] {
  let suppressions = SUPPRESSIONS.get(abbreviations)
  if (!suppressions) {
    suppressions = suppressionsOf(abbreviations)
    SUPPRESSIONS.set(abbreviations, suppressions)
  }
  const rules = suppressions
  const held = (before: string, after: string): boolean =>
    rules.some((rule) => rule.before.test(before) && (rule.after?.test(after) ?? true))

  const sentences: string[] = []
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    let current = ''
    // Where `current` ends in `line`, so the gap before the next piece can be read back.
    let end = 0
    for (const piece of splitSentences(line)) {
      const start = line.indexOf(piece, end)
      if (current && held(current, piece)) {
        current += line.slice(end, start) + piece
      } else {
        if (current) sentences.push(current)
        current = piece
      }
      end = start + piece.length
    }
    if (current) sentences.push(current)
  }
  return sentences
}
