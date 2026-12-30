/**
 * Katib core — the prompter's copy as structure, and the manuscript as blocks.
 *
 * No I/O here: turning a document into a browser download (or a saved file) is wired in
 * the UI layer. This module holds the prompter's blocks, which the Teleprompter and
 * Preview draw (`autocueBlocks`), and the manuscript's blocks and print sheet, which the
 * PDF route draws in the same click. What the Export menu knows of each preset is
 * `exportPresets.ts`, which the start reads and this is not.
 *
 * The string serializers themselves (plain text, Markdown, the teleprompter script, the
 * email page, the script with its sources) are `textExports.ts`, a subpath of their own
 * (`@katib/core/textExports`) that the barrel does not re-export (ADR 0129, addendum of
 * 2026-10-16).
 */
import {
  breathMarksForSection,
  documentIsPredominantlyArabic,
  formatHeldSeconds,
  heldBeatsForSection,
  type HeldBeat,
  type Section,
  type StudioDocument,
} from './document'
import { type BreathMark } from './breathMarks'
import { beside } from './deliveredWords'
import { counted, type CountedForms } from './listWords'
import { handoffNoteOf } from './handoffNotes'
import { deliverablesOf, type PronunciationTerm } from './documentDeliverables'
import {
  paragraphDirectionAt,
  paragraphDirectionsOf,
  paragraphSpanAt,
  type ParagraphDirection,
  type ParagraphDirectionSpan,
  type ParagraphSettings,
} from './paragraphDirection'
import { soundCueLine } from './partNotes'
import { directionOfText, dirOfText } from './passageLanguage'
import { splitSentences } from './sentences'
import { markClassName, markSemanticTag, marksOf, sliceTextMarks, textRuns, type TextMark, type TextRun } from './textMarks'

/* ---- Shared with the string serializers (`textExports.ts`) ---------------- */

const SECONDS: CountedForms = { one: 'ثانية واحدة', two: 'ثانيتان', few: '{count} ثوانٍ', other: '{count} ثانية' }

function heldBeatCue({ intention: written, durationSeconds }: HeldBeat, arabic: boolean): string {
  const intention = written?.trim()
  const held = arabic
    ? `صمت في هذا القسم — ${counted(durationSeconds, 'ar', SECONDS, String(Number(durationSeconds.toFixed(2))))}`
    : `HELD IN THIS SECTION — ${formatHeldSeconds(durationSeconds)}`
  return `[${held}${intention ? ` — ${beside(intention, arabic ? 'rtl' : 'ltr')}` : ''}]`
}

/** A section's held-beat pause cues as lines (ADR 0017), in the script's own language: the print sheet's
 *  and every text export's. */
export function sectionHeldBeatCues(doc: StudioDocument, section: Section): string[] {
  const arabic = documentIsPredominantlyArabic(doc)
  return heldBeatsForSection(doc, section.id).map((beat) => heldBeatCue(beat, arabic))
}

/* ---- Autocue / teleprompter (export.autocue) ----------------------------- */

/**
 * ONE inline pronunciation guide for a prompter line (ADR 0073, placement fixed by ADR
 * 0161) — the pronouncer shown where the presenter reads it, the broadcast/VO
 * at-first-mention convention (`research/pronunciation-guides.md` §A2: the respelling
 * stands in parentheses directly after the word it belongs to, "IZATOOTE
 * (ee-za-TOO-tee)"). It is CHROME beside the words, never spoken words: it is not in
 * `AutocueLine.text`, so the `.txt` export and the word count never pick it up (the same
 * posture the prompter takes toward every delivery mark).
 */
export interface AutocueGuide {
  /** The pronunciation term's id, so the reading surface can open it. */
  id: string
  /** The written word as it appears in the script, for context. */
  term: string
  /** The respelling to show — the pronouncer (caps mark stress; the writer's own). */
  respelling: string
  /** Optional variety/dialect label for this reading. */
  variant?: string
  /**
   * The GAP inside this line's own `text` where the pronouncer stands — right after the
   * anchored word's last character — in the same offset convention `AutocueBreath.at`
   * and every other position in this file use. `0` is before the first character;
   * `text.length` is after the last. It is a position in the line, not in the line's
   * word count: the guide's own characters are never part of `text`.
   */
  at: number
}

/**
 * ONE breath mark standing on a prompter line (ADR 0091 piece 2's teleprompter display) —
 * the point-shaped sibling of `AutocueGuide`, reached through the exact same seam
 * (`AutocueLine` → `TeleprompterLens.tsx`). No term or respelling to carry, since a
 * breath is not anchored to a word — just the mark's own id (so two marks on one line
 * stay distinct) and `at`, the GAP inside this line's own `text` where it falls, in the
 * same offset convention every other position in this file uses.
 */
export interface AutocueBreath {
  /** The breath mark's own id. */
  id: string
  /** A gap inside this line's `text` — `0` is before the first character. */
  at: number
}

/**
 * ONE prompter line — a complete thought, already cut into runs so a renderer that can
 * show the writer's formatting does, and one that cannot ignores it (ADR 0035 §6).
 */
export interface AutocueLine {
  /** The line as plain text. What the `.txt` file writes, verbatim. */
  text: string
  /** The same line as marked runs. The `.txt` writer never looks at these. */
  runs: readonly TextRun[]
  /**
   * Where each character of `text` stands in the section's own body, one offset to a
   * character. The collapse and the cut into sentences make a line a different string from
   * the writer's; this is the way back to their words, for a reader that marks them on the
   * page as it says them (`spokenText.ts`, ADR 0257 VD-7).
   */
  offsets: readonly number[]
  /**
   * The direction the writer set on the PARAGRAPH this line was cut from (ADR 0175), or
   * absent for auto. A prompter line is a sentence, not a paragraph, so the boundary
   * would otherwise be gone by the time anything renders it — and a presenter reading an
   * Arabic line that opens with a Latin brand name would get it laid out the wrong way
   * on the one surface where there is no time to notice. Carried the same way `guides`
   * and `breaths` are: chrome beside the words, never part of `text`, so the `.txt` file
   * is byte-identical either way.
   */
  dir?: ParagraphDirection
  /**
   * The pronunciation guides whose first mention falls on this line (ADR 0073), in the
   * order they stand on it, each carrying the gap it stands in (ADR 0161). Present only
   * when the line has one; chrome beside the words, never part of `text`. A renderer that
   * shows them does; the `.txt` file ignores them.
   */
  guides?: readonly AutocueGuide[]
  /**
   * The breath marks that fall on this line (ADR 0091 piece 2), in order. Present only
   * when the line has one; furniture beside the words, never part of `text`, so the
   * `.txt`/`.md` exports and the word count never see it — the same posture `guides`
   * already takes.
   */
  breaths?: readonly AutocueBreath[]
}

/** One section's worth of prompter copy. */
export interface AutocueBlock {
  sectionId: string
  /** The bracketed cue header — the section's title, falling back to its role. */
  header: string
  lines: readonly AutocueLine[]
  /** The held-beat pause cues, printed as their own lines (ADR 0017). Never formatted. */
  cues: readonly string[]
}

/**
 * The prompter copy, as structure. `toAutocue()` (`textExports.ts`) is this flattened,
 * and the teleprompter lens (ADR 0036 §1) renders the very same value — so the file the
 * presenter is emailed and the view the writer judges it in cannot disagree, because
 * there is one text-generation path rather than two.
 *
 * Materials are not part of the spoken script and are excluded, like every manuscript
 * export. So is every DELIVERY MARK: those live in the deliverables record, never in the
 * prose, which is R3's unanimous convention and the reason this function does not have
 * to filter anything out to honour it.
 */
export function autocueBlocks(doc: StudioDocument): AutocueBlock[] {
  const terms = deliverablesOf(doc).terms ?? []
  const blocks: AutocueBlock[] = []
  for (const section of doc.sections) {
    const header = section.title.trim() || section.role?.trim() || ''
    // The pronunciation guides that belong to THIS section (ADR 0073): anchored to it,
    // still attached, and with a respelling to show — an empty respelling has no pronouncer
    // to draw, so it stays a standing-list row until the writer fills it.
    const guides = terms.filter(
      (term) =>
        term.anchor?.sectionId === section.id &&
        term.anchor.state === 'attached' &&
        term.respelling.trim().length > 0,
    )
    // The section's own breath marks (ADR 0091 piece 2) — teleprompter display only;
    // the delivery-mark exclusion note above is about the shot list's delivery marks
    // (camera/angle), a different family, so it does not apply here.
    const breaths = breathMarksForSection(doc, section.id)
    const lines = autocueLines(
      section.body,
      marksOf(section),
      guides,
      breaths,
      paragraphDirectionsOf(section),
    )
    const cues = sectionHeldBeatCues(doc, section)
    if (!header && lines.length === 0 && cues.length === 0) continue
    blocks.push({ sectionId: section.id, header, lines, cues })
  }
  return blocks
}

/**
 * One thought per line. Internal whitespace and newlines are collapsed to single spaces
 * FIRST — on a teleprompter the line is the unit of reading, so a break the writer
 * happened to type inside a sentence must not become a second cue line — and then the
 * shared splitter cuts it into sentences. A PARAGRAPH always ends a line, with a full stop
 * or without one: points are written as paragraphs of a few words, and two of them read as
 * one sentence are neither (ADR 0262 point 8).
 *
 * That collapse is also what makes ⇧⏎'s SOFT LINE BREAK safe here (ADR 0036 §4): a lone
 * `\n` inside a paragraph becomes a space, so a soft break cannot fabricate a sentence
 * boundary in the presenter's copy. The caption chunker deliberately does the opposite,
 * because it does not collapse first and `splitSentences` honours a break the writer
 * typed; both behaviours are covered by tests.
 *
 * That splitter used to be a private copy here, and a naive one: it broke on every `.`
 * regardless of what followed, so a sponsor read mentioning `curiomaps.com/roads` reached
 * the presenter as two lines with the domain torn in half (walkthrough, 2026-08-16). This
 * is the highest-stakes text the studio writes — somebody reads it out loud on camera —
 * so it uses the one implementation, in `sentences.ts`.
 */
function autocueLines(
  text: string,
  marks: readonly TextMark[],
  guides: readonly PronunciationTerm[] = [],
  breaths: readonly BreathMark[] = [],
  directions: readonly ParagraphDirectionSpan[] = [],
): AutocueLine[] {
  const { text: collapsed, map } = collapseWhitespace(text)
  if (!collapsed) return []
  const lines: AutocueLine[] = []
  let cursor = 0
  for (const sentence of paragraphsOf(text, collapsed, map).flatMap((paragraph) => splitSentences(paragraph))) {
    const at = collapsed.indexOf(sentence, cursor)
    if (at < 0) {
      // Defensive: a splitter that returned something not present verbatim would have
      // rewritten the writer's characters, which it does not. Ship the plain line.
      lines.push({ text: sentence, runs: [{ text: sentence, marks: [] }], offsets: [] })
      continue
    }
    cursor = at + sentence.length
    const lineMap = map.slice(at, cursor)
    const line = withGuides(
      { text: sentence, runs: runsThroughMap(sentence, lineMap, marks), offsets: lineMap },
      lineMap,
      guides,
    )
    // The same map trick again, for the third range-bearing type: the line's first
    // character came from this original offset, so the paragraph containing THAT is the
    // paragraph this line belongs to.
    const from = lineMap[0]
    const dir = from === undefined ? null : paragraphDirectionAt(directions, from)
    const withDir = dir ? { ...line, dir } : line
    lines.push(withBreaths(withDir, lineMap, breaths))
  }
  return lines
}

/**
 * Attach to a prompter line every pronunciation guide whose anchored word starts inside
 * it (ADR 0073). The SAME collapsed-index map that lets a `TextMark` survive the whitespace
 * collapse (`collapseWhitespace`) does the work again for a `RangeAnchor`: a line's map
 * covers the ORIGINAL offsets `[first, last]` its characters came from, and a guide belongs
 * to the line whose original span holds its anchor's start. No second range engine — the
 * one trick, run for a second range-bearing type.
 *
 * Each guide also carries the LOCAL position it stands at (ADR 0161): the gap right after
 * its anchored word's last character, resolved by `localOffset` — the same resolver the
 * breath marks below use, so the two point-shaped records cannot drift apart. An anchor
 * whose end runs past this line (a word split across a sentence boundary the writer
 * created after anchoring) resolves to the line's own end rather than vanishing.
 */
function withGuides(
  line: AutocueLine,
  lineMap: readonly number[],
  guides: readonly PronunciationTerm[],
): AutocueLine {
  if (guides.length === 0 || lineMap.length === 0) return line
  const first = lineMap[0] ?? 0
  const last = lineMap[lineMap.length - 1] ?? first
  const here: AutocueGuide[] = []
  for (const term of guides) {
    const start = term.anchor?.start
    if (start === undefined || start < first || start > last) continue
    const guide: AutocueGuide = {
      id: term.id,
      term: term.term,
      respelling: term.respelling,
      at: localOffset(lineMap, term.anchor?.end ?? start),
    }
    if (term.variant) guide.variant = term.variant
    here.push(guide)
  }
  return here.length > 0 ? { ...line, guides: here.sort((a, b) => a.at - b.at) } : line
}

/**
 * The ONE resolver from an ORIGINAL body offset to a position inside a collapsed prompter
 * line: the first collapsed index whose original offset is at or past `position` — i.e.
 * the gap right before the character that offset belongs to — or the end of the line when
 * none is. A position that lands inside a run of collapsed whitespace at anything other
 * than the run's own first character has no exact collapsed position to snap to; it
 * resolves to the nearest gap on this line rather than guessing further, the same
 * grapheme-level approximation `remapBreathMarks` already accepts elsewhere.
 */
function localOffset(lineMap: readonly number[], position: number): number {
  for (let i = 0; i < lineMap.length; i += 1) {
    if ((lineMap[i] ?? 0) >= position) return i
  }
  return lineMap.length
}

/**
 * Attach to a prompter line every breath mark whose point falls inside it (ADR 0091
 * piece 2's teleprompter display) — the point-shaped sibling of `withGuides`, reading
 * the SAME collapsed-index map. A breath marks a GAP in the original body, not a
 * character, so it belongs to this line when its offset sits anywhere from the line's
 * own leading gap (`first`) through its trailing one (`last + 1`, the gap right after
 * the line's last character — a mark placed at the very end of a sentence, e.g. after
 * its closing punctuation). Two neighbouring lines can never both claim the same mark:
 * `splitSentences` only breaks on whitespace, so there is always at least one collapsed
 * character between one line's `last` and the next line's `first`, keeping their
 * `[first, last + 1]` windows apart.
 *
 * The mark's LOCAL position inside `line.text` comes from `localOffset` above — the one
 * resolver the pronunciation guides read too, so a breath and a pronouncer on the same
 * line are placed by the same arithmetic.
 */
function withBreaths(
  line: AutocueLine,
  lineMap: readonly number[],
  breaths: readonly BreathMark[],
): AutocueLine {
  if (breaths.length === 0 || lineMap.length === 0) return line
  const first = lineMap[0] ?? 0
  const last = lineMap[lineMap.length - 1] ?? first
  const here: AutocueBreath[] = []
  for (const mark of breaths) {
    if (mark.position < first || mark.position > last + 1) continue
    here.push({ id: mark.id, at: localOffset(lineMap, mark.position) })
  }
  return here.length > 0 ? { ...line, breaths: here.sort((a, b) => a.at - b.at) } : line
}

/**
 * `\s+ → ' '`, then trim — byte for byte what this function did before it kept a map —
 * while remembering, for every character of the result, which character of the ORIGINAL
 * it came from. That map is the whole trick that lets formatting survive the collapse:
 * a mark is recorded against the writer's own string, and the prompter line is a
 * different string.
 */
export function collapseWhitespace(text: string): { text: string; map: number[] } {
  let out = ''
  const map: number[] = []
  let i = 0
  while (i < text.length) {
    const ch = text[i] ?? ''
    if (/\s/.test(ch)) {
      const from = i
      while (i < text.length && /\s/.test(text[i] ?? '')) i += 1
      // A leading run is dropped by the trim; anything else becomes one space.
      if (out.length > 0 && i < text.length) {
        out += ' '
        map.push(from)
      }
      continue
    }
    out += ch
    map.push(i)
    i += 1
  }
  return { text: out, map }
}

/** The collapsed text, cut where the original has a blank line. */
function paragraphsOf(text: string, collapsed: string, map: readonly number[]): string[] {
  const paragraphs: string[] = []
  let from = 0
  for (let at = 0; at < collapsed.length; at += 1) {
    if (collapsed[at] !== ' ' || !/\n\s*\n/.test(text.slice(map[at], map[at + 1]))) continue
    paragraphs.push(collapsed.slice(from, at))
    from = at + 1
  }
  return [...paragraphs, collapsed.slice(from)]
}

/** Cut a collapsed line into runs by looking each character back up in the original. */
function runsThroughMap(
  line: string,
  map: readonly number[],
  marks: readonly TextMark[],
): TextRun[] {
  if (marks.length === 0) return line.length > 0 ? [{ text: line, marks: [] }] : []
  const runs: TextRun[] = []
  let current: { key: string; marks: TextMark[]; text: string } | null = null
  for (let i = 0; i < line.length; i += 1) {
    const at = map[i]
    const here = at === undefined ? [] : marks.filter((mark) => mark.start <= at && mark.end > at)
    const key = here.map((mark) => markClassName(mark)).join(' ')
    if (current && current.key === key) current.text += line[i] ?? ''
    else {
      if (current) runs.push({ text: current.text, marks: current.marks })
      current = { key, marks: here, text: line[i] ?? '' }
    }
  }
  if (current) runs.push({ text: current.text, marks: current.marks })
  return runs
}

/* ---- Direction, decided once per block (ADR 0175) ------------------------- */

/**
 * Whether ONE block reads right-to-left: the writer's own paragraph override where
 * they set one (ADR 0175) wins outright; otherwise it is the reading of the block's
 * OWN text (`directionOfText`, what every surface goes by), falling back
 * to the document's own direction (`documentIsPredominantlyArabic`) for a block with
 * no letters at all — a lone number, a timecode. Words that are isolated in it (`isolateAuto`)
 * are not asked, as UAX #9 passes them over (P2): "Until Sunday: “…”." runs its own way.
 *
 * The ONE detector `manuscriptBlocks` (the print sheet and the `.docx`) and
 * `toEmailHtml` both read, so a script's own direction cannot read one way on paper
 * and another way in an inbox.
 */
export function blockDirection(
  documentRtl: boolean,
  text: string,
  override?: ParagraphDirection | null,
): ParagraphDirection {
  if (override === 'rtl' || override === 'ltr') return override
  return directionOfText(text) ?? (documentRtl ? 'rtl' : 'ltr')
}

/**
 * The inline colours the two valued marks need OUTSIDE the app — in an email, on a
 * printed page, inside a `.docx`. Deliberately literal rather than a token: a
 * `var(--w-mark-green)` reaches an inbox, a printer and Word as nothing at all. These
 * are the studio's own dedicated highlight/text-colour palette (ADR 0087), and the names
 * are the colours the tokens really are.
 *
 * The highlight fills are Paper's own (`warraq.css`), Apple's system colours at
 * Increased contrast (light), with white words on them (`MARK_HIGHLIGHT_INK_HEX`). A
 * handed-off page is white, and the pale tints it used to carry stood 1.17–1.64:1 off it,
 * under WCAG 1.4.11's 3:1; these stand 4.54–5.21:1, and white on them reads the same
 * (contrast audit 2026-09-25, §3.2 and Appendix A2; ADR 0087, 2026-09-25 addendum).
 *
 * Exported since ADR 0143 so the print sheet and the Word serializer read the SAME two
 * maps the email export always has — one palette, three destinations, never a second
 * copy that can drift from what "Yellow" means on the canvas.
 */
export const MARK_HIGHLIGHT_HEX: Record<string, string> = {
  red: '#E9152D', // Apple systemRed, Increased contrast (light)
  yellow: '#A16A00', // Apple systemYellow, Increased contrast (light)
  green: '#008932', // Apple systemGreen, Increased contrast (light)
  blue: '#1E6EF4', // Apple systemBlue, Increased contrast (light)
  teal: '#008198', // Apple systemTeal, Increased contrast (light)
  purple: '#B02FC2', // Apple systemPurple, Increased contrast (light)
}
/**
 * The highlight fills this map held before 2026-09-25: pale tints under the body ink. Kept
 * so a Word file exported before then still reads its highlights back to the same swatch
 * (`importDocx.ts`); nothing draws them any more.
 */
export const EARLIER_MARK_HIGHLIGHT_HEX: Record<string, string> = {
  red: '#e4c2bf',
  yellow: '#f9efb3',
  green: '#d5e2d9',
  blue: '#d5deef',
  teal: '#cfe0e1',
  purple: '#dedaee',
}
/**
 * The words on a highlight, and a Text colour word inside one: Paper's `--w-ink-on-mark`.
 * White reads 4.54–5.21:1 on every fill above; a word in its own swatch colour on a fill
 * would not (1.04–2.67:1, contrast audit 2026-09-25, §3.1).
 */
export const MARK_HIGHLIGHT_INK_HEX = '#FFFFFF'
/** The text-colour half of the same palette. See `MARK_HIGHLIGHT_HEX` above. */
export const MARK_TEXT_COLOR_HEX: Record<string, string> = {
  red: '#A6342A',
  yellow: '#6D6100',
  teal: '#0E5F63',
  blue: '#2E5AA8',
  green: '#2E6B3F',
  purple: '#6B5CA8',
}

/**
 * The two valued marks as an inline `style=""` string. The email export has always used
 * it; since ADR 0143 the PRINT sheet uses the very same function, so a highlight prints
 * in the colour it was written in and the two surfaces cannot disagree.
 *
 * `marks` is every mark on the same run. A Text colour word inside a highlight takes the
 * highlight's text ink, as it does on the canvas (`marks.css`); an inline colour on the
 * inner span would otherwise win over the highlight's own.
 */
export function inlineMarkStyle(mark: TextMark, marks: readonly TextMark[] = []): string {
  if (mark.kind === 'highlight') {
    return `background-color:${MARK_HIGHLIGHT_HEX[mark.value ?? ''] ?? MARK_HIGHLIGHT_HEX.yellow};color:${MARK_HIGHLIGHT_INK_HEX};`
  }
  if (mark.kind === 'color') {
    if (marks.some((other) => other.kind === 'highlight')) return `color:${MARK_HIGHLIGHT_INK_HEX};`
    return `color:${MARK_TEXT_COLOR_HEX[mark.value ?? ''] ?? MARK_TEXT_COLOR_HEX.red};`
  }
  return ''
}

/**
 * Exported so every page the studio writes escapes exactly as the email export does.
 *
 * These five characters are OWASP's Rule #1 set for HTML element content, and they
 * are also sufficient for an attribute value on ONE condition the cheat sheet is
 * explicit about: the attribute must always be quoted. Every attribute written by
 * this codebase is. (The cheat sheet's aggressive `&#xHH;` encoding of everything
 * non-alphanumeric exists for UNQUOTED attributes, where a space or a backtick ends
 * the value; that is not a shape produced here.)
 */
/**
 * One piece of text, wrapped in whatever the writer's formatting marks say (ADR 0035
 * §6). `<strong>`, `<em>` and `<u>` are the semantic elements for the three that have
 * one; highlight and colour become a `<span>` with the same class name the studio's own
 * stylesheets use, so a handed-off page and the canvas agree on what "Yellow" means.
 *
 * Text is escaped exactly as everything else in these files is. Marks are the ONLY
 * markup a body ever gains, and only in the HTML outputs — never in a `.txt`, a `.md`,
 * a caption or a CSV cell.
 */
export function runsToHtml(
  runs: readonly TextRun[],
  markStyle?: (mark: TextMark, marks: readonly TextMark[]) => string,
): string {
  return runs
    .map((run) => {
      let html = escapeHtml(run.text)
      // Innermost first, so the declaration order of the kinds reads outermost-last and
      // two runs with the same marks always produce the same bytes.
      for (const mark of [...run.marks].reverse()) {
        const style = markStyle?.(mark, run.marks)
        const attr = style ? ` style="${style}"` : ''
        const tag = markSemanticTag(mark.kind)
        html = tag ? `<${tag}${attr}>${html}</${tag}>` : `<span class="${markClassName(mark)}"${attr}>${html}</span>`
      }
      return html
    })
    .join('')
}

/**
 * Words of several lines in one `<pre>`. Where a line holds both scripts, or two lines run two ways, each stands in
 * an element that says its own direction (`dirOfText`); the page's text is the same to the character, since a comment
 * is held by it.
 */
export function linesToHtml(text: string, marks: readonly TextMark[] = [], markStyle?: Parameters<typeof runsToHtml>[1]): string {
  const lines = text.split(/(?<=\n)/)
  if (lines.every((line) => dirOfText(line) === 'auto') && new Set(lines.map(directionOfText).filter(Boolean)).size < 2) return runsToHtml(textRuns(text, marks), markStyle)
  let end = 0
  return lines.map((line) => `<span dir="${dirOfText(line)}" style="display:block">${runsToHtml(textRuns(line, sliceTextMarks(marks, end, (end += line.length))), markStyle)}</span>`).join('')
}

/** A body's paragraphs as marked runs, keeping each paragraph's own single line breaks. */
export function bodyParagraphRuns(
  body: string,
  marks: readonly TextMark[],
): { text: string; runs: TextRun[]; start: number }[] {
  const out: { text: string; runs: TextRun[]; start: number }[] = []
  let at = 0
  for (const raw of body.split(/(\n\s*\n)/)) {
    const start = at
    at += raw.length
    if (/^\n\s*\n$/.test(raw)) continue
    const trimmedStart = start + (raw.length - raw.trimStart().length)
    const text = raw.trim()
    if (!text) continue
    out.push({ text, runs: textRuns(text, sliceTextMarks(marks, trimmedStart, trimmedStart + text.length)), start: trimmedStart })
  }
  return out
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
}

/* ---- The manuscript as blocks (export.pdf + export.docx) ----------------- */

/**
 * What a manuscript block IS. Five kinds, which between them are the whole
 * single-column script shape `toPlainText` has always printed — the document's title,
 * each section's title, each body paragraph, and the held-beat cues (ADR 0017) that
 * belong to a section — plus the note the writer wrote for the next person, which is
 * printed only when the caller asks for it (`ManuscriptNoteOptions`, ADR 0209).
 */
export type ManuscriptBlockKind = 'title' | 'section-title' | 'paragraph' | 'cue' | 'note'

/** ONE block of the manuscript, ready for a page or a `.docx` paragraph. */
export interface ManuscriptBlock {
  kind: ManuscriptBlockKind
  /** The block's plain words — byte for byte what `toPlainText` prints for it. */
  text: string
  /** The same words cut into the writer's own formatting runs (ADR 0035 §6). */
  runs: readonly TextRun[]
  /**
   * True when this block's own words are predominantly Arabic script — so the page and
   * the `.docx` can each say `dir="rtl"` / `w:bidi` for THIS block rather than for the
   * document as a whole. A block with no letters at all (a lone number, a timecode)
   * inherits the document's own direction rather than guessing.
   */
  rtl: boolean
  /** The dialect it is in, a BCP 47 tag, where the writer said one (ADR 0257 VD-18). */
  lang?: string
  /** The web address the whole block opens: a source's own, on a prep sheet (ADR 0257 VD-20). */
  href?: string
}

/**
 * The one thing a manuscript destination prints that is not the manuscript: the note the
 * writer wrote for the next person, under the section it belongs to (ADR 0209).
 *
 * It is PASSED IN, never read off the document unasked — the same posture `toMarkdown`
 * already takes for the deck (ADR 0195). The note exists FOR the hand-off, so its
 * existence and its word are declared by the hand-off recipe (`PublishRecipe.sectionNote`),
 * and a production kind whose recipe declares none exports exactly the bytes it always
 * did: File ▸ Export ▸ Word and PDF from a video project are byte for byte unchanged,
 * which `export.test.ts` and `exportCarriesTheNote.test.ts` both assert.
 */
export interface ManuscriptNoteOptions {
  /** The recipe's own word for the note, printed in front of it. Absent: no note prints. */
  sectionNote?: { label: string }
}

/**
 * The manuscript, as blocks — the ONE shape both new destinations render (ADR 0143).
 *
 * WHY IT IS A MODEL AND NOT TWO SERIALIZERS. PDF goes out through the browser's print
 * driver (a DOM subtree) and Word goes out through the `docx` package (a paragraph
 * array); they share no output format at all, but they share exactly one question —
 * "what are the blocks of this script, in order, with the writer's formatting and each
 * one's direction?" That question is answered once, here, in pure code core can test,
 * and neither destination gets to answer it differently.
 *
 * THE SHAPE IS THE MANUSCRIPT FORM, not the two-column AV script. The trade really does
 * ship both (video/visual beside audio/narration, one row per synchronized moment —
 * `research/shot-lists-av-scripts-and-paper-edits.md`), and this studio's own default
 * script shape is the plain read-through. The fork is decided here ON PURPOSE rather
 * than by whichever serializer happened to be extended first; the AV variant is a real,
 * named, later option (ADR 0143).
 *
 * Materials are excluded, exactly as every other manuscript export excludes them.
 */
export function manuscriptBlocks(doc: StudioDocument, options?: ManuscriptNoteOptions): ManuscriptBlock[] {
  // The fallback direction for a block that carries no letters of its own. One
  // detector, not two: this is the same Arabic-share reading `documentIsPredominantlyArabic`
  // and the Findings bidi check already use (`searchNormalization.ts`) — and the same
  // `blockDirection` the email export reads too (see its own note, above).
  const documentRtl = documentIsPredominantlyArabic(doc)
  const blocks: ManuscriptBlock[] = []
  const push = (
    kind: ManuscriptBlockKind,
    text: string,
    runs?: readonly TextRun[],
    // The writer's own direction for this block, where they set one (ADR 0175). Given,
    // it WINS over the share reading above: an override exists precisely because the
    // detector got this paragraph wrong.
    // And the dialect it is in, where the writer said one (ADR 0257 VD-18).
    set?: ParagraphSettings,
  ) => {
    if (!text) return
    const rtl = blockDirection(documentRtl, text, set?.dir) === 'rtl'
    blocks.push({ kind, text, runs: runs ?? [{ text, marks: [] }], rtl, ...(set?.lang && { lang: set.lang }) })
  }

  // THE NOTE THAT GOES OUT WITH THIS SECTION (ADR 0209). Same place the deck puts it —
  // after the copy it belongs to, cues and all (`markdownSectionBlock`) — and the same
  // words, `Notes: …`, so the Word file and the PDF read exactly as the deck does. The
  // label wears a bold mark rather than a style of its own, which is how the hand-off
  // page already keeps the recipe's word from being read as the writer's prose
  // (`deliverableExports.ts`'s `<strong>`); both destinations render that mark already.
  const noteLabel = options?.sectionNote?.label
  const pushNote = (section: Section) => {
    if (!noteLabel) return
    const note = handoffNoteOf(section).trim()
    if (!note) return
    const label = `${noteLabel}: `
    blocks.push({
      kind: 'note',
      text: `${label}${note}`,
      runs: [
        { text: label, marks: [{ kind: 'bold', start: 0, end: label.length }] },
        { text: note, marks: [] },
      ],
      // The WRITER'S OWN WORDS decide this block's direction, not the English label in
      // front of them (chrome is English, FR-U216): an Arabic note prints right-to-left
      // in both files, and the label lands where a right-to-left paragraph starts.
      rtl: blockDirection(documentRtl, note) === 'rtl',
    })
  }

  push('title', doc.title.trim())
  for (const section of doc.sections) {
    push('section-title', section.title.trim())
    push('cue', soundCueLine(section))
    const directions = paragraphDirectionsOf(section)
    for (const paragraph of bodyParagraphRuns(section.body, marksOf(section))) {
      push(
        'paragraph',
        paragraph.text,
        paragraph.runs,
        paragraphSpanAt(directions, paragraph.start),
      )
    }
    for (const cue of sectionHeldBeatCues(doc, section)) push('cue', cue)
    pushNote(section)
  }
  return blocks
}
