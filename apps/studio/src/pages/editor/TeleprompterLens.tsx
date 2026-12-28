import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import {
  autocueBlocks,
  countWords,
  isArabicDiacritic,
  formatFrontTime,
  markClassName,
  paceBasis,
  paceValueBasis,
  spokenWpm,
  exactQuotesIn,
  inShownNumerals,
  outgoingOf,
  isQuoted,
  readingAidsIn,
  stripArabicDiacritics,
  withAids,
  withoutDiacritics,
  type RangeAnchor,
  type ReadingAid,
  type AutocueBlock,
  type Format,
  type Project,
  type StudioDocument,
  type AutocueBreath,
  type AutocueGuide,
  type AutocueLine,
  type PassageLanguage,
  type TextRun,
  chromeCount,
} from '@katib/core'
import { asSaid } from '@katib/core/tableRows'
import { Bidi, cn, autoDir, passageLang } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { type ControlAvailability } from '@/shared/commandFacts'
import { BasisCard } from '@/shared/BasisCard'
import { ChevronDownIcon, ChevronUpIcon, CloseSmallIcon } from '@/shared/icons'
import { PauseIcon, PlayTriangleIcon, RestartIcon, SettingsIcon } from '@/shared/onDemand/playerIcons'
import { Tooltip } from '@/shared/Tooltip'
import { keyAnswered } from '@/shared/answeredKeys'
import { useSettingsCard } from '@/shared/useSettingsCard'
import { ChipRadioGroup } from './ChipRadioGroup'
import {
  BEAT_SCALE,
  HEADING_SCALE,
  PROMPTER_TYPE,
  READING_POSITION,
  SIZE_DEFAULT_PT,
  SIZE_MAX_PT,
  SIZE_MIN_PT,
  SPEEDS,
  VIEW_AS_IT_OPENS,
  VIEW_CHOICES,
  blockLanguages,
  clockAt,
  CONTROLS_REVEAL_IDLE_MS,
  currentLineIndex,
  equivalentWpm,
  inType,
  lineHeightOf,
  measureChOf,
  playSeconds,
  playheadStep,
  prompterTypeOf,
  readAt,
  readStretches,
  scriptParts,
  sectionIndexAt,
  sizePxOf,
  startOf,
  speedFactor,
  stepSizePt,
  stepSpeed,
  type DiacriticsId,
  type PrompterType,
  type ReadStretch,
  type RehearsalKind,
  type RehearsalMove,
} from './teleprompterView'
import { MicrophoneIcon, StopwatchIcon } from './rehearsal/icons'
import { useSpokenGuide } from './spokenGuide'
import type { RehearsalActs } from './rehearsal/useRehearsal'
import './teleprompter.css'

// Rehearse timings (ADR 0257 VD-8) and Record the read (VD-9), fetched the first time one opens.
const REHEARSALS = [
  { kind: 'rehearse', name: 'Rehearse timings', Icon: StopwatchIcon },
  { kind: 'record', name: 'Record the read', Icon: MicrophoneIcon },
] as const
export const RehearsalBar = lazy(() => import('./rehearsal/RehearsalBar'))

/**
 * THE TELEPROMPTER LENS (ADR 0036 §1; view options ADR 0083) — a read lens, beside the
 * Outline and Shorts.
 *
 * WHY IT EXISTS. `toAutocue()` has produced a correct plain-text prompter file since
 * Phase 0, and R10 names what a file cannot do: it is blind. Descript ships a prompter
 * over the writer's own script in place; SlideModel's tool is a paste box and an
 * Edit/Present toggle over the same text — a live view beside the writing, not an export.
 *
 * IT READS THE SAME TEXT THE FILE DOES. `autocueBlocks()` is the one structure and the
 * `.txt` export is that structure flattened, so the file the presenter is emailed and the
 * view the writer judges it in cannot disagree — and Materials, comments, delivery marks
 * and translations are excluded for free, because none of them is the script.
 *
 * NO INVENTED NUMBER (R10). The readout is MEASURED from this lens's own rendered line
 * height, average words per rendered line and visible height, and labelled an estimate
 * (ADR 0004). The scroll rate is ADR 0015's speaking clock, not a pixels-per-second knob.
 *
 * Precedent: research/teleprompter-apps-and-view-controls.md checks the reading controls
 * (cue indicator, focus/dim, countdown, live clocks, mirror, and the multiplier-over-a-
 * measured-pace speed) and reference/teleprompter-options-grounding-2026-08-23.md maps
 * each to a shipped seam; the reading surface is Descript's/SlideModel's in-place prompter
 * and the pronouncer the at-first-mention form in research/pronunciation-guides.md (§A2):
 * parentheses standing directly after the word, where the reader's eye needs it, which is
 * also the form the canvas already draws (ADR 0161 moved it there from a chip after the
 * paragraph). The breath glyph (ADR 0091 pc2) is the canvas's own stroke
 * (research/broadcast-rundowns-status-and-delivery-marks.md §3).
 * The type-size STEPPER (ADR 0084) transcribes the ± control real prompter apps ship
 * (Teleprompter Pro, VideoMyJob) — research/shot-type-depiction-and-prompter-font-size.md
 * (Q2) — in the numeric-readout-between-±-buttons shape of Google Docs'/Word's own
 * font-size control.
 *
 * THE VIEW OPTIONS (ADR 0083), behind a flat settings gear (transcribing PreviewLens's
 * ADR 0076 gear) and in the head: a speed MULTIPLIER over the honest clock (never a second
 * clock, ADR 0015 — it scales the rate and states its own factor and wpm-equivalent beside
 * the real figure, ADR 0004), a cue line, focus/dim, a countdown, live elapsed/remaining
 * clocks, keyboard control, auto-hiding chrome, mirror, line spacing, column width, an
 * independent reading theme, logical alignment and jump-to-section.
 *
 * MIRROR WAS REFUSED HERE UNTIL 2026-08-23, when the owner decided it IN (ADR 0083 records
 * the reversal of ADR 0036's "no mirror mode"). It is a paint-only horizontal flip, a
 * plain reading preference — not a claim that beam-splitter hardware is attached. The
 * accessibility reading font (OpenDyslexic / Lexend) is a tracked follow-up (ADR 0083).
 */

/** Several pages read one after another, each with its name before it (ADR 0262 point 8). */
export interface SeveralRead {
  project: Project | null
  pages: readonly { document: StudioDocument; format: Format | null }[]
}

interface TeleprompterLensProps {
  several?: SeveralRead
  /** Where the lens is a view of its own, and not a way to read the page. */
  onClose?: () => void
  /** Leave the lens and put the caret in this section — the same as every read lens. */
  onPick: (id: string) => void
  /** The writer is rehearsing its timings, or recording the read, and where that takes the page. */
  rehearsing: boolean | RehearsalKind
  onMove: (to: RehearsalMove) => void
}

/**
 * One piece of a prompter line, in render order: the writer's own text, a breath mark's
 * gap, or a pronunciation guide standing after its word (ADR 0161).
 */
type LineSegment =
  | { kind: 'text'; text: string; marks: TextRun['marks'] }
  | { kind: 'breath'; id: string }
  | { kind: 'guide'; guide: AutocueGuide }

/** A point-shaped record standing in one gap of a line, sorted into the writer's text. */
type LinePoint = { at: number; rank: number; segment: LineSegment }

/**
 * Cut a line's runs at every POINT the record puts on it — a breath mark's local offset
 * (`AutocueLine.breaths[].at`, ADR 0091 piece 2) and a pronunciation guide's own gap
 * right after its anchored word (`AutocueLine.guides[].at`, ADR 0161) — so each widget
 * can stand exactly where it falls. It is the same "cut, then render each piece" shape
 * `textRuns`/`runsThroughMap` already use for marks, run for points instead of spans, and
 * ONE cut for both families rather than a second walk for the second one. Pure and
 * DOM-free, so the split itself is unit-tested without rendering anything
 * (`TeleprompterLens.lineSegments.test.ts`).
 *
 * Where a guide and a breath share a gap, the guide comes first: it belongs to the word
 * that just ended, and the breath is the pause taken after reading it.
 */
export function lineSegments(
  runs: readonly TextRun[],
  breaths: readonly AutocueBreath[] | undefined,
  guides: readonly AutocueGuide[] | undefined,
): LineSegment[] {
  const points: LinePoint[] = [
    ...(guides ?? []).map((guide) => ({ at: guide.at, rank: 0, segment: { kind: 'guide' as const, guide } })),
    ...(breaths ?? []).map((mark) => ({ at: mark.at, rank: 1, segment: { kind: 'breath' as const, id: mark.id } })),
  ].sort((a, b) => a.at - b.at || a.rank - b.rank)
  if (points.length === 0) {
    return runs.filter((run) => run.text.length > 0).map((run) => ({ kind: 'text', text: run.text, marks: run.marks }))
  }
  const segments: LineSegment[] = []
  let absolute = 0
  let next = 0
  for (const run of runs) {
    const runEnd = absolute + run.text.length
    let sliceStart = 0
    while (next < points.length && points[next]!.at <= runEnd) {
      const cut = points[next]!.at - absolute
      if (cut > sliceStart) segments.push({ kind: 'text', text: run.text.slice(sliceStart, cut), marks: run.marks })
      segments.push(points[next]!.segment)
      sliceStart = cut
      next += 1
    }
    if (sliceStart < run.text.length) {
      segments.push({ kind: 'text', text: run.text.slice(sliceStart), marks: run.marks })
    }
    absolute = runEnd
  }
  // Defensive: a point whose offset landed past every run's end (should not happen —
  // `localOffset` in `export.ts` clamps `at` to at most the line's own text length) still
  // shows, rather than silently vanishing.
  while (next < points.length) {
    segments.push(points[next]!.segment)
    next += 1
  }
  return segments
}

/**
 * Does this script carry any Arabic diacritic at all? The gate on the Diacritics row
 * appearing in the settings gear (ADR 0163) — the exact condition under which the control
 * would do anything, and the convention three vendors reached independently: Google hides
 * its right-to-left controls until the document has right-to-left text, Apple shows
 * Paragraph Direction only when an RTL language is installed, LibreOffice gates its whole
 * complex-text page behind one enable (`research/arabic-writing-software.md`). A writer who
 * never types a tashkīl never sees a control about tashkīl.
 *
 * Pure and DOM-free, like `breathLineSegments` above and for the same reason. It reads
 * `AutocueLine.text` — the line as the file writes it — so the answer is the same one the
 * `.txt` export would give.
 */
export function blocksCarryDiacritics(blocks: readonly AutocueBlock[]): boolean {
  return blocks.some((block) =>
    block.lines.some((line) => [...line.text].some((character) => isArabicDiacritic(character))),
  )
}

/**
 * A breath mark drawn INLINE, right where it falls (ADR 0091 piece 2's teleprompter
 * display) — the same plain diagonal stroke the canvas draws
 * (`buildBreathMarkMarker`/`.ed-breath-marker`), reached the SAME way the pronunciation
 * guide reaches this lens: `AutocueLine.breaths` → here. Unlike the canvas widget it is
 * not a button: the teleprompter is a READ surface, and removing a mark is an editing
 * action that belongs to the canvas alone, so this is plain furniture with no handler.
 */
function BreathGlyph() {
  return (
    <span className="tp-breath" title="Breath mark" aria-label="Breath mark">
      /
    </span>
  )
}

/**
 * The prompter's ONE display transform, applied at the leaf and nowhere else (ADR 0163).
 * It runs AFTER `lineSegments` has already cut the line at its breath and pronouncer
 * offsets, so every mark, every breath and every pronouncer still lands where the writer
 * put it — hiding a diacritic changes what is painted, never where anything is anchored,
 * never the stored text, and never the word count the presenter reads.
 */
const shown = (text: string, diacritics: DiacriticsId) =>
  diacritics === 'hide' ? stripArabicDiacritics(text) : text

/**
 * The reading aids that may be drawn on a line: not the ones in an exact quote, which is its
 * source's words letter for letter (ADR 0257 VD-5, VD-11).
 */
const outsideQuotes = (aids: readonly ReadingAid[], offsets: readonly number[], quotes: readonly RangeAnchor[]) =>
  quotes.length === 0 ? aids : aids.filter(({ start, end }) => !isQuoted(quotes, offsets[start] ?? -1, (offsets[end - 1] ?? -1) + 1))

/** Words of both languages in one line, each in its own face at the line's size (VD-10). */
function Faced({ text, language, type }: { text: string; language: PassageLanguage; type: PrompterType }) {
  if (type.ar.face.family === type.en.face.family) return text
  const { fontFamily } = inType(type, language === 'ar' ? 'en' : 'ar')
  return scriptParts(text, language).map((part, index) =>
    index % 2 ? (
      <span key={index} style={{ fontFamily }}>
        {part}
      </span>
    ) : (
      part
    ),
  )
}

function Runs({
  runs,
  breaths,
  guides,
  offsets,
  quotes,
  aids,
  diacritics,
  language,
  type,
}: {
  runs: readonly TextRun[]
  breaths?: readonly AutocueBreath[]
  guides?: readonly AutocueGuide[]
  offsets: readonly number[]
  /** The section's exact quotes, whose diacritics stay (ADR 0257 VD-5). */
  quotes: readonly RangeAnchor[]
  aids: readonly ReadingAid[]
  diacritics: DiacriticsId
  language: PassageLanguage
  type: PrompterType
}) {
  let at = 0
  return (
    <>
      {lineSegments(runs, breaths, guides).map((segment, index) => {
        if (segment.kind === 'breath') return <BreathGlyph key={`breath-${segment.id}`} />
        // The aid has said it: the pronouncer would print the same word again beside it.
        if (segment.kind === 'guide' && aids.some(({ start, end, said }) => start < at && at <= end && said === segment.guide.respelling.trim())) return null
        if (segment.kind === 'guide') return <GuideMark key={`guide-${segment.guide.id}`} guide={segment.guide} language={language} type={type} />
        const words = withAids(segment.text, at, aids, (rest, from) =>
          diacritics === 'hide' ? withoutDiacritics(rest, offsets.slice(from, from + rest.length), quotes) : rest,
        )
        at += segment.text.length
        const text = <Faced text={words} language={language} type={type} />
        if (segment.marks.length === 0) return <span key={index}>{text}</span>
        // The writer's own emphasis, in the classes the whole studio shares — prompter
        // emphasis is real practice, and this is the same `markClassName` the canvas and
        // the handed-off page use, so one record looks like one thing everywhere.
        return (
          <span key={index} className={segment.marks.map(markClassName).join(' ')}>
            {text}
          </span>
        )
      })}
    </>
  )
}

/**
 * THE PRONOUNCER, STANDING AFTER ITS WORD (ADR 0073, placement fixed by ADR 0161).
 *
 * The broadcast/VO trade prints the pronouncer INLINE, in parentheses, directly after the
 * word at first mention — `PRIME MINISTER IZATOOTE (ee-za-TOO-tee) IS AT THE WHITE HOUSE`
 * (`research/pronunciation-guides.md` §A2) — because the reader's eye has to hit it at the
 * moment they say the word, which a note at the end of the paragraph cannot do. This is
 * the SAME form the canvas already draws beside the writing (`buildPronunciationMarker`,
 * `.ed-pronunciation-marker`): the respelling in parentheses, quiet, the variety riding
 * the tooltip. Unlike the canvas widget it is not a button — the prompter is a READ
 * surface, and opening the term is an editing action that belongs to the canvas, the same
 * reasoning `BreathGlyph` above states.
 *
 * It is still CHROME, never spoken words: it is not in `AutocueLine.text`, so the `.txt`
 * export never carries it, and `measure()` counts each line's words from the line's own
 * text (`data-tp-words`) rather than from the DOM, so standing INSIDE `.tp-line` cannot
 * add a word to the presenter's count. `<Bidi>` isolates it, so a Latin respelling inside
 * an Arabic line (or the reverse) cannot reorder the words around it — the studio's one
 * isolation primitive (ADR 0094), not a second copy. The span around it stays in the
 * line's direction and is not isolated itself (`.tp-guide` says why).
 */
function GuideMark({ guide, language, type }: { guide: AutocueGuide; language: PassageLanguage; type: PrompterType }) {
  return (
    <span
      className="tp-guide"
      title={guide.variant?.trim() ? `${guide.term} — ${guide.variant.trim()}` : guide.term}
    >
      <Bidi text={guide.respelling}>
        (<Faced text={guide.respelling} language={language} type={type} />)
      </Bidi>
    </span>
  )
}

/**
 * THE PROMPTER ITSELF — everything the lens does but the controls it draws around the stage:
 * the type, Play and its countdown, the view options, the measured estimate, the reading
 * walk and the keys. The desk's head (`TeleprompterLens`, below) and a phone's full screen
 * (`pages/phone/fullScreens.tsx`, the phone design's §6.17) each draw their own controls over
 * this one implementation, and both read through `PrompterStage`.
 *
 * On a phone (`phone`) it opens at the smallest size, 24pt, which the phone design measured
 * at three to four words a line; a section jump puts the section on the reading line, where
 * the bars over a phone's stage leave it in view; Escape is the full screen's; and the desk's
 * pointer reveal and outside click stay the desk's.
 */
export function usePrompter(phone = false, several?: SeveralRead) {
  const { activeDocument: typed, activeProject, activeFormat: typedFormat } = useStudio()
  const { numerals } = outgoingOf(several ? several.project : activeProject)
  // The script as it goes out, a film's said column alone (ADR 0258): its numbers as the writer chose (ADR 0257 VD-19).
  const pages = useMemo(
    () => (several?.pages ?? (typed ? [{ document: typed, format: typedFormat }] : [])).map(({ document, format }) => ({ format, document: inShownNumerals(asSaid(document, format), numerals) })),
    [several, typed, typedFormat, numerals],
  )
  // The pace is the first one's, where there are several.
  const { document: activeDocument, format: activeFormat } = pages[0] ?? { document: null, format: null }
  const { pace, requestPaceFocus, preferences, setPreferences } = usePreferences()
  // The type each language is read in (ADR 0257 VD-10), kept for this reader on this device; the
  // view options below are the session's.
  // 48pt is the default because it is the floor of R10's band AND the figure its
  // broadcast source calls "a safe starting range" — and because this lens lives in the
  // studio's centre pane rather than on a 1080 canvas, so a larger default would put
  // very few words on a line unless the docks are out of the way. The readout below
  // says so rather than leaving the writer to wonder. The value is now a plain pt
  // NUMBER, stepped by SIZE_STEP_PT and clamped to SIZE_MIN_PT/SIZE_MAX_PT (ADR 0084),
  // not one of three named ids.
  const chosen = preferences.prompterType
  const type = useMemo(() => prompterTypeOf(chosen, phone ? SIZE_MIN_PT : SIZE_DEFAULT_PT), [chosen, phone])
  const setType = useCallback(
    (language: PassageLanguage, change: { face?: string; size?: number }) =>
      setPreferences({
        prompterType: { ...chosen, [language]: { ...chosen?.[language], ...change } },
      }),
    [chosen, setPreferences],
  )
  const [playing, setPlaying] = useState(false)
  // The pre-roll count before the scroll starts (null = not counting), ADR 0083 §4.
  const [countdown, setCountdown] = useState<number | null>(null)
  // AUTO-HIDE'S REVEAL (§7, CONTROLS_REVEAL_IDLE_MS in teleprompterView.ts): true for a
  // beat after the writer last moved the pointer or pressed a key while playing, which
  // is what actually unlocks `.tp-head--reading`'s hover — see the class's own comment.
  const [controlsRevealed, setControlsRevealed] = useState(false)
  const revealTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [estimate, setEstimate] = useState<
    { words: number; seconds: number; perLine: number } | null
  >(null)

  // ── The view options (ADR 0083), all session-only.
  const [view, setView] = useState(VIEW_AS_IT_OPENS)
  const { speedId, focusMode, countdownEnabled, lineSpacingId, measureId } = view
  const [settingsOpen, setSettingsOpen] = useState(false)
  // Rehearse timings (ADR 0257 VD-8): the section being timed, in full ink among quiet ones. The
  // script stands still then, and the keys are the rehearsal's (`rehearsal/useRehearsal.ts`).
  const [timed, setTimed] = useState<string | null>(null)

  // Where the read is: which section sits at the reading line (§13) and how far through
  // the whole script the scroll has gone, 0..1, for the live clocks (§5).
  const [currentSection, setCurrentSection] = useState(0)
  const [readFraction, setReadFraction] = useState(0)

  // Where a jump goes: each section of a script, and each page of several, whose first block has its name.
  const [blocks, stops] = useMemo(() => {
    const read = pages.map(({ document }) => ({ document, blocks: autocueBlocks(document) }))
    if (!several) {
      const own = read[0]?.blocks ?? []
      return [own, own.map((_, at) => at)]
    }
    const all: AutocueBlock[] = []
    const starts: number[] = []
    for (const { document, blocks } of read) {
      const said = blocks.filter(({ lines }) => lines.length > 0)
      if (said.length > 0) starts.push(all.length)
      const titles = new Map(document.sections.map(({ id, title }) => [id, title.trim()]))
      all.push(...said.map((block, at) => ({ ...block, header: at === 0 ? document.title.trim() : (titles.get(block.sectionId) ?? '') })))
    }
    return [all, starts]
  }, [pages, several])

  const hasDiacritics = useMemo(() => blocksCarryDiacritics(blocks), [blocks])
  const languages = useMemo(() => blockLanguages(blocks), [blocks])
  // The guide's words in each text of the script, found once and not at every tick of the clock.
  const guide = useSpokenGuide()
  const aidsIn = useMemo(() => {
    const held = new Map<string, readonly ReadingAid[]>()
    return (text: string) => {
      const aids = held.get(text) ?? readingAidsIn(text, guide, view.diacritics === 'hide')
      held.set(text, aids)
      return aids
    }
  }, [guide, view.diacritics])
  const quotesIn = useCallback(
    (sectionId: string) => {
      const from = pages.find(({ document }) => document.sections.some(({ id }) => id === sectionId))
      return from ? exactQuotesIn(from.document, sectionId) : []
    },
    [pages],
  )
  const hasReadingAids = useMemo(
    () =>
      blocks.some(
        ({ sectionId, header, lines, cues }) =>
          [header, ...cues].some((text) => aidsIn(text).length > 0) ||
          lines.some(({ text, offsets }) => outsideQuotes(aidsIn(text), offsets, quotesIn(sectionId)).length > 0),
      ),
    [blocks, aidsIn, quotesIn],
  )

  // Resolved before the early return below, because a hook may not sit behind a
  // conditional — the same shape `ReelsLens` takes for the same reason.
  const tempo = activeDocument ? spokenWpm(activeDocument, activeFormat, pace) : 0
  // The honest clock (ADR 0042 §1/§2): the SAME sentence every other pace-bearing
  // surface states. `basis.wpm` always equals `tempo` above.
  const basis = activeDocument ? paceBasis(activeDocument, activeFormat, pace) : null

  // How many words the presenter has to read, counted the studio's one way.
  const words = useMemo(
    () =>
      blocks.reduce(
        (total, block) =>
          total + block.lines.reduce((sum: number, line: AutocueLine) => sum + countWords(line.text), 0),
        0,
      ),
    [blocks],
  )

  // Nothing to READ, which is not the same as no blocks: a section with a role but no
  // words still produces a bracketed cue, and a page of cues with no copy under them is
  // an empty prompter however many headers it has. This is exactly the zero-words state
  // the play arithmetic bottoms out in (`seconds <= 0` — every prompter line carries at
  // least one countable token, so "no lines anywhere" and "zero words" are the same
  // fact), which is why the ONE flag drives both the empty-state message and Play's
  // greyed state below — they can never disagree.
  const nothingToRead = blocks.every((block) => block.lines.length === 0)

  // F3 (ADR 0132 addendum 4): with no words there is nothing for Play to pace, so the
  // control greys with its reason instead of flipping on and instantly off — the same
  // enabled-plus-sentence pair every other greyed control carries (ADR 0047). The
  // sentence is the empty state's own opening words VERBATIM (the 2026-08-27 audit
  // caught it shipping as a paraphrase — one phrase, one meaning).
  const playAvailability: ControlAvailability = {
    enabled: !nothingToRead,
    whyDisabled: 'Nothing to read yet.',
  }

  // Latest-value mirrors, so the document-level keyboard handler (installed once) and the
  // per-frame reading walk read current state without re-subscribing. Assigning a ref
  // during render is safe here — these are pure mirrors of state, with no side effect.
  const lastClockRef = useRef(0)
  const clockTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  // What was on the reading line, and how far through it; and when each line is read.
  const placeRef = useRef<{ el: Element; part: number } | null>(null)
  const stretchesRef = useRef<ReadStretch[]>([])
  const sectionRef = useRef(0)
  sectionRef.current = currentSection
  const latest = { playing, countdown, countdownEnabled, settingsOpen, nothingToRead, timed, stops }
  const latestRef = useRef(latest)
  latestRef.current = latest

  /**
   * MEASURE the lens, rather than assert anything about it. Every figure below comes out
   * of the DOM as it currently stands: the rendered line height, the number of visual
   * lines the whole script actually occupies at this size and width, and how much of it
   * is visible. Change the size or the window and it changes with them, which is exactly
   * what R10's evidence says an honest figure here has to do.
   */
  const measure = useCallback(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    // Laid out anew, by a size, a face, a font that has just arrived or the pane's width: what
    // was on the reading line stays on it.
    const place = placeRef.current
    if (place?.el.isConnected) {
      const box = scroller.getBoundingClientRect()
      const now = place.el.getBoundingClientRect()
      const moved = now.top + place.part * now.height - (box.top + box.height * READING_POSITION)
      if (Math.abs(moved) > 1) scroller.scrollTop += Math.ceil(moved)
    }
    const lineEls = scroller.querySelectorAll<HTMLElement>('.tp-line')
    const top = scroller.firstElementChild?.getBoundingClientRect().top ?? 0
    const spoken: Parameters<typeof readStretches>[0][number][] = []
    let visualLines = 0
    let counted = 0
    let height = 0
    lineEls.forEach((el) => {
      const lineHeight = parseFloat(getComputedStyle(el).lineHeight)
      const box = el.getBoundingClientRect()
      const rows = Math.max(1, Math.round(box.height / lineHeight))
      visualLines += rows
      height += rows * lineHeight
      // The line's own spoken word count, written on the element from the record
      // (`data-tp-words`) rather than read back out of the DOM: the line now holds
      // furniture as well as words — a pronouncer standing after its word, a breath
      // mark — and none of it is a word the presenter says (ADR 0161). A line without
      // the attribute could only be one this file did not render, so it falls back to
      // reading the text rather than silently counting zero.
      const stated = Number(el.dataset.tpWords)
      const words = Number.isFinite(stated) ? stated : countWords(el.textContent ?? '')
      counted += words
      if (!el.matches('.tp-cue-line')) spoken.push({ top: box.top - top, language: el.dataset.tpLanguage === 'ar' ? 'ar' : 'en', words })
    })
    stretchesRef.current = readStretches(spoken, scroller.scrollHeight - scroller.clientHeight)
    if (!(height > 0)) {
      setEstimate(null)
      return
    }
    const wordsPerLine = counted / visualLines
    const linesVisible = Math.max(1, Math.floor(scroller.clientHeight / (height / visualLines)))
    const visible = Math.round(wordsPerLine * linesVisible)
    setEstimate({
      words: visible,
      seconds: tempo > 0 ? Math.round((visible / tempo) * 60) : 0,
      perLine: Math.round(wordsPerLine * 10) / 10,
    })
  }, [tempo])

  // A spacing or width change re-triggers measure() the same way a change of type does,
  // because both change the line height and the wrapping the estimate is measured from.
  useLayoutEffect(() => {
    measure()
  }, [measure, type, blocks, lineSpacingId, measureId])

  // Re-measure whenever the PANE changes size, not only the window: opening or closing a
  // side dock changes this lens's width without the window moving an inch, and a figure
  // that claims to be measured has to actually keep being measured. The sections are watched
  // too: a face that arrives after it was chosen wraps their lines anew.
  useEffect(() => {
    const scroller = scrollRef.current
    const onResize = () => measure()
    window.addEventListener('resize', onResize)
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => measure())
    if (scroller && observer) for (const el of [scroller, ...scroller.children]) observer.observe(el)
    return () => {
      window.removeEventListener('resize', onResize)
      observer?.disconnect()
    }
  }, [measure, blocks])

  /**
   * THE READING WALK — the one place that reads "where the eye is" and updates everything
   * keyed off it (ADR 0083 §3/§5/§13). It reuses the SAME per-`.tp-line`
   * getBoundingClientRect the estimate's measure() uses; there is no second measurement
   * system. Focus/dim is applied by direct classList on the ONE current line, or on the lines of
   * the section being timed (CSS dims the rest), matching the Play effect's own imperative scrollTop write — a per-frame React
   * re-render of the whole line list would be wasteful and is not how this file works.
   */
  const updateReading = useCallback(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    const rect = scroller.getBoundingClientRect()
    const readingY = rect.top + rect.height * READING_POSITION

    const lineEls = Array.from(scroller.querySelectorAll<HTMLElement>('.tp-line'))
    if (timed !== null || focusMode) {
      const read =
        timed !== null
          ? null
          : lineEls[
              currentLineIndex(
                lineEls.map((el) => el.getBoundingClientRect()),
                readingY,
              )
            ]
      for (const el of lineEls) {
        const lit = timed !== null ? el.closest<HTMLElement>('.tp-block')?.dataset.section === timed : el === read
        el.classList.toggle('tp-line--current', lit)
      }
    }

    const blockEls = Array.from(scroller.querySelectorAll<HTMLElement>('.tp-block'))
    if (blockEls.length > 0) {
      const index = sectionIndexAt(
        blockEls.map((el) => el.getBoundingClientRect().top),
        readingY,
      )
      if (index !== sectionRef.current) {
        sectionRef.current = index
        setCurrentSection(index)
      }
      const items = Array.from(blockEls[index]?.children ?? [])
      const el = items[sectionIndexAt(items.map((item) => item.getBoundingClientRect().top), readingY)]
      const box = el?.getBoundingClientRect()
      placeRef.current = el && box?.height ? { el, part: (readingY - box.top) / box.height } : null
    }

    // The live clock (§5): a fraction of the way through, throttled to ~4/sec because a
    // text readout nobody reads at 60fps does not need a state update every frame. The last
    // move always tells: a jump right after another is not left with the time before it.
    const now = performance.now()
    const tell = () => {
      lastClockRef.current = now
      setReadFraction(readAt(stretchesRef.current, scroller.scrollTop).at)
    }
    clearTimeout(clockTimerRef.current)
    if (now - lastClockRef.current > 250) tell()
    else clockTimerRef.current = setTimeout(tell, 250)
  }, [focusMode, timed])

  // One scroll listener drives the reading walk, rAF-throttled — it fires both while a
  // reader manually scrolls AND during Play (setting scrollTop fires scroll events), so
  // there is no second competing rAF loop for the reading state.
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    let pending = 0
    const onScroll = () => {
      if (pending) return
      pending = requestAnimationFrame(() => {
        pending = 0
        updateReading()
      })
    }
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      if (pending) cancelAnimationFrame(pending)
    }
  }, [updateReading])

  // Recompute the reading state when Focus toggles or the layout changes, so the current
  // line lights up immediately rather than only after the next scroll.
  useEffect(() => {
    updateReading()
  }, [updateReading, blocks, type, lineSpacingId, measureId])

  /**
   * PLAY. The whole scrollable distance is covered in exactly the time the speaking clock
   * says the script takes, so the scroll rate IS the labelled pace rather than a
   * pixels-per-second knob — which is also how every prompter R10 cites sets its speed.
   * Where a script has two sizes, that rate is each language's own (`readStretches`), so the
   * words keep to the pace whatever they cost in pixels.
   * The speed multiplier (§1) scales that rate and nothing else; `seconds` stays the
   * honest total, so the readout's wpm figure is untouched.
   *
   * THE POSITION IS A LOCAL FLOAT, never read back from the DOM (ADR 0132 addendum).
   * At reading pace the per-frame delta is well under 1px, and Safari rounds
   * `scrollTop` to whole pixels on write and read — so the old
   * `scrollTop += delta` read-modify-write rounded back to its starting value every
   * frame and the scroll never moved in real Safari. Chrome keeps fractional offsets,
   * which is why the stall never reproduced in the Chromium diagnosis probes. The
   * step arithmetic (float accumulation, the end clamp, and the one manual-scroll
   * exception a scrollbar drag needs, since only wheel pauses playback) is
   * `playheadStep` in teleprompterView.ts, unit-tested there — the same accumulated
   * delta-time shape the corpus's cited scroll engines run (Cuevora, Eyevinn —
   * research/video-player-and-preview-patterns.md §7).
   */
  useEffect(() => {
    if (!playing) return
    const scroller = scrollRef.current
    if (!scroller) return
    // Read as it goes: a new size while it plays makes the script longer or shorter.
    const end = () => scroller.scrollHeight - scroller.clientHeight
    const seconds = tempo > 0 ? (words / tempo) * 60 : 0
    // Belt and braces, deliberately kept although it should now be unreachable: the
    // reading-line padding gives any script with words real scroll distance (ADR 0132
    // §3), and a zero-word script greys Play before this loop can ever start (ADR 0132
    // addendum 4, register F3) — so nothing left can reach this silent stop.
    if (end() <= 0 || seconds <= 0) {
      setPlaying(false)
      return
    }
    let position = scroller.scrollTop
    let last: number | null = null
    let frame = 0
    const step = (now: number) => {
      if (last !== null) {
        const pxPerMs = (readAt(stretchesRef.current, position).rate / (seconds * 1000)) * speedFactor(speedId)
        position = playheadStep(position, scroller.scrollTop, now - last, pxPerMs, end())
        scroller.scrollTop = position
      }
      last = now
      if (position >= end() - 1) {
        setPlaying(false)
        return
      }
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing, tempo, words, speedId])

  // The countdown ticks in real time (setTimeout runs at real time in this pane), and at
  // zero it hands off to the real Play effect, which only ever sees `playing` flip once.
  useEffect(() => {
    if (countdown === null) return
    if (countdown <= 0) {
      setCountdown(null)
      setPlaying(true)
      return
    }
    const timer = setTimeout(() => setCountdown((value) => (value === null ? null : value - 1)), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  // Play/Pause, with the countdown in front of the start when it is enabled. Reads refs so
  // the keyboard handler can share it without re-subscribing.
  const togglePlay = useCallback(() => {
    // A greyed Play does nothing — its reason is on the control (ADR 0047). One guard
    // here covers the click AND the Space shortcut, which share this handler; it also
    // stops the shortcut leaving `playing` stuck on with no scroller mounted.
    if (latestRef.current.nothingToRead) return
    if (latestRef.current.countdown !== null) {
      setCountdown(null)
      return
    }
    if (latestRef.current.playing) {
      setPlaying(false)
      return
    }
    if (latestRef.current.countdownEnabled) {
      setCountdown(3)
      return
    }
    setPlaying(true)
  }, [])

  const backToTop = useCallback(() => {
    setPlaying(false)
    setCountdown(null)
    const scroller = scrollRef.current
    if (scroller) scroller.scrollTop = 0
    lastClockRef.current = 0
    setReadFraction(0)
  }, [])

  // A manual interaction wins over the automated read: the wheel, a jump, a finger's drag.
  const pause = useCallback(() => {
    setPlaying(false)
    setCountdown(null)
  }, [])

  // A manual jump to a section; it pauses the scroll. On the desk the section's top comes to
  // the top of the stage; on a phone to the reading line, below the bar over the stage.
  const goToSection = useCallback(
    (target: number) => {
      const scroller = scrollRef.current
      if (!scroller) return
      pause()
      const el = scroller.querySelector<HTMLElement>(`[data-section-index="${target}"]`)
      if (!el) return
      if (phone) {
        const box = scroller.getBoundingClientRect()
        // A whole pixel past the line: a scroll position is rounded, and the section whose
        // top stands a fraction under the line is not yet the one being read.
        scroller.scrollTop = Math.ceil(scroller.scrollTop + el.getBoundingClientRect().top - (box.top + box.height * READING_POSITION)) + 1
      } else {
        el.scrollIntoView({ block: 'start', behavior: 'auto' })
      }
      sectionRef.current = target
      setCurrentSection(target)
    },
    [phone, pause],
  )
  // The adjacent section, clamped to the script.
  const jumpSection = useCallback(
    (direction: 1 | -1) => {
      const { stops } = latestRef.current
      if (stops.length === 0) return
      const at = stops.findLastIndex((from) => from <= sectionRef.current)
      goToSection(stops[Math.min(stops.length - 1, Math.max(0, at + direction))]!)
    },
    [goToSection],
  )

  // Bring the auto-hidden control bar back (§7) and arm the timer that takes it away
  // again after CONTROLS_REVEAL_IDLE_MS of no further activity — restarted on every
  // call, so a writer who keeps moving the pointer never sees it vanish mid-motion.
  const revealControls = useCallback(() => {
    setControlsRevealed(true)
    clearTimeout(revealTimerRef.current)
    revealTimerRef.current = setTimeout(() => setControlsRevealed(false), CONTROLS_REVEAL_IDLE_MS)
  }, [])

  // Only while PLAYING — the bar is always visible otherwise, so there is nothing to
  // reveal. A document listener (not the lens root) because the bar itself covers only
  // a corner of the reading surface and the whole point is that ANY pointer motion over
  // the read brings it back, not only motion that happens to land on the bar.
  useEffect(() => {
    if (!playing || phone) {
      setControlsRevealed(false)
      clearTimeout(revealTimerRef.current)
      return
    }
    const onMove = () => revealControls()
    document.addEventListener('mousemove', onMove)
    return () => {
      document.removeEventListener('mousemove', onMove)
      clearTimeout(revealTimerRef.current)
    }
  }, [playing, phone, revealControls])

  /**
   * KEYBOARD CONTROL (§6) — a scoped document listener while the lens is mounted, the
   * shape FindReplaceBar uses, not the app-wide command registry (which is for shortcuts
   * that cross every screen). Matched on `e.key`, never `e.code`: Space is not a
   * physical-key shortcut, and `e.code` is the one the browser harness cannot dispatch.
   * Stands aside for an editable field so a writer can still type a space.
   */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (latestRef.current.timed !== null) return
      // Any key that reaches here is activity, so it also revives the auto-hidden bar
      // (§7) — a key press is exactly the second trigger the fix asks for, and this is
      // the one listener already reading every keydown while the lens is mounted.
      if (latestRef.current.playing) revealControls()
      const target = event.target as HTMLElement | null
      if (
        target &&
        (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
      )
        return
      switch (event.key) {
        case ' ':
          event.preventDefault()
          togglePlay()
          break
        case 'Escape':
          // The desk's open settings answered it already. On a phone Escape closes the settings
          // and then leaves, and the full screen answers it.
          if (latestRef.current.settingsOpen) setSettingsOpen(false)
          else if (!phone && !keyAnswered(event)) backToTop()
          break
        case 'Home':
          event.preventDefault()
          backToTop()
          break
        case 'ArrowUp':
        case '+':
        case '=':
          event.preventDefault()
          setView((was) => ({ ...was, speedId: stepSpeed(was.speedId, 1) }))
          break
        case 'ArrowDown':
        case '-':
          event.preventDefault()
          setView((was) => ({ ...was, speedId: stepSpeed(was.speedId, -1) }))
          break
        case '[':
        case 'PageUp':
          event.preventDefault()
          jumpSection(-1)
          break
        case ']':
        case 'PageDown':
          event.preventDefault()
          jumpSection(1)
          break
        default:
          break
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [togglePlay, backToTop, jumpSection, revealControls, phone])

  // The column is measured in the larger of the sizes this script uses.
  const px = sizePxOf(Math.max(SIZE_MIN_PT, ...languages.flatMap(({ lines }) => lines.map((language) => type[language].size))))
  const measureCh = measureChOf(measureId)
  const lineHeightValue = lineHeightOf(lineSpacingId)
  const factor = speedFactor(speedId)
  const speedLabel = SPEEDS.find((step) => step.id === speedId)?.label ?? '1×'
  const totalPlaySeconds = playSeconds(words, tempo, factor)
  const { elapsed, remaining } = clockAt(totalPlaySeconds, readFraction)
  // The compact readout (owner register 2026-08-27, issue 4): the always-visible line
  // carries only the figures — the method and the honest "estimate" wording move into
  // the BasisCard below, the surface ADR 0079 built for exactly this disclosure. The
  // honesty is relocated, not deleted (ADR 0004).
  const readoutText = `${chromeCount(words)} words · ${tempo} wpm${
    factor !== 1 ? ` · ${speedLabel}` : ''
  }`
  const readoutDetail = ` Playback paces the whole read to this clock — an estimate, not a measurement of you.${
    estimate
      ? ` About ${estimate.perLine} words a line and ${estimate.words} a screen — roughly ${estimate.seconds}s of reading — measured from this lens as it stands, an estimate.`
      : ''
  }${
    factor !== 1
      ? ` Scrolling at ${speedLabel}, about ${equivalentWpm(tempo, factor)} wpm equivalent.`
      : ''
  }`

  return {
    hasDocument: activeDocument !== null,
    blocks,
    nothingToRead,
    // The settings' named choices, without one that would change nothing here (ADR 0163).
    choices: VIEW_CHOICES.filter(({ id }) => (id !== 'diacritics' || hasDiacritics) && (id !== 'readingAids' || hasReadingAids)),
    aidsIn,
    quotesIn,
    playAvailability,
    playing,
    countdown,
    controlsRevealed,
    togglePlay,
    backToTop,
    jumpSection,
    goToSection,
    pause,
    currentSection,
    stop: stops.findLastIndex((from) => from <= currentSection),
    stops,
    /** What a jump goes to, in its button's name. */
    of: several ? 'note' : 'section',
    elapsed,
    remaining,
    type,
    setType,
    languages,
    ...view,
    view,
    setView,
    settingsOpen,
    setSettingsOpen,
    timed,
    setTimed,
    scrollRef,
    px,
    measureCh,
    lineHeightValue,
    basis,
    readoutText,
    readoutDetail,
    requestPaceFocus,
  }
}

/** The prompter as `usePrompter` hands it to whatever draws its controls. */
export type Prompter = ReturnType<typeof usePrompter>

interface PrompterStageProps {
  prompter: Prompter
  /** Leave the lens and put the caret in this section: the desk's cue headers call it. */
  onPick?: (id: string) => void
  /** A phone's full screen (§6.17): the column is the screen's width. Its finger is heard
   *  by the phone's own screen (`pages/phone/fullScreens.tsx`). */
  phone?: boolean
}

/**
 * THE STAGE, the reading surface the desk's lens and a phone's full screen both draw: the
 * script one sentence to a line, with the cue line and the countdown over it.
 */
export function PrompterStage({ prompter, onPick, phone = false }: PrompterStageProps) {
  const {
    nothingToRead,
    readingTheme,
    px,
    measureCh,
    showCue,
    countdown,
    mirrored,
    focusMode,
    scrollRef,
    lineHeightValue,
    align,
    blocks,
    languages,
    type,
    diacritics,
    readingAids,
    aidsIn,
    quotesIn,
    pause,
    timed,
  } = prompter
  const aidsOn = (text: string) => (readingAids === 'show' ? aidsIn(text) : [])
  const faced = (text: string, language: PassageLanguage) => (
    <Faced text={withAids(text, 0, aidsOn(text), (rest) => shown(rest, diacritics))} language={language} type={type} />
  )

  // The reading area: the empty prompter says so in the words it always has, while the
  // transport stays put with Play greyed for the same reason, the studio's
  // disabled-never-hidden law (ADR 0047; ADR 0132 addendum 4).
  if (nothingToRead) {
    return (
      <p className="tp-none">
        Nothing to read yet. The prompter shows the script’s own words, one sentence to
        a line — write something and it will read through here.
      </p>
    )
  }
  return (
    <div
      className="tp-stage"
      data-tp-theme={readingTheme}
      // A phone's column is its screen's width: Column width is left out there (§6.17).
      style={phone ? { fontSize: `${px}px` } : { fontSize: `${px}px`, maxInlineSize: `${measureCh}ch` }}
    >
      {/* The cue line and countdown are siblings of the scroll on the non-scrolling
          stage, so they hold their place over the moving text (§2, §4). */}
      {showCue && timed === null ? (
        <div
          className="tp-cue-line-marker"
          aria-hidden="true"
          style={{ top: `${READING_POSITION * 100}%` }}
        />
      ) : null}
      {countdown !== null && countdown > 0 ? (
        <div className="tp-countdown" role="status" aria-live="polite">
          {countdown}
        </div>
      ) : null}

      <div
        className={cn('tp-scroll', mirrored && 'tp-scroll--mirrored', (focusMode || timed !== null) && 'tp-focus-on')}
        ref={scrollRef}
        // On a phone nothing in it takes the focus, and a keyboard scrolls only what has it.
        tabIndex={onPick ? undefined : 0}
        style={
          {
            fontSize: `${px}px`,
            '--tp-line-height': lineHeightValue,
            '--tp-align': align,
            // The reading-line fraction, handed to the CSS lead-in/lead-out padding
            // (below in teleprompter.css) so the cue-line position has ONE home.
            '--tp-lead': READING_POSITION,
          } as CSSProperties
        }
        onWheel={pause}
      >
        {blocks.map((block, blockIndex) => (
          <section className="tp-block" key={block.sectionId} data-section={block.sectionId} data-section-index={blockIndex}>
            {block.header ? (
              <h2 className="tp-cue" style={inType(type, languages[blockIndex]!.header, HEADING_SCALE)} {...autoDir(block.header)} dir={startOf(block.header, languages[blockIndex]!.header)}>
                {!onPick ? (
                  <>[{faced(block.header, languages[blockIndex]!.header)}]</>
                ) : (
                  <button
                    type="button"
                    className="tp-cue-open"
                    onClick={() => onPick(block.sectionId)}
                  >
                    [{faced(block.header, languages[blockIndex]!.header)}]
                  </button>
                )}
              </h2>
            ) : null}
            {block.lines.map((line, index) => (
              // `data-tp-words` is the line's OWN spoken word count, off the record's
              // text — the one figure measure() adds up, so no piece of furniture
              // rendered inside the line (a pronouncer, a breath mark) can ever reach
              // the presenter's count (ADR 0161). It reads the stored text, so hiding
              // diacritics cannot move it either (ADR 0163). And the line carries the
              // writer's own paragraph direction where they set one (ADR 0175), because
              // a prompter line is a sentence out of that paragraph.
              <p
                className="tp-line"
                style={inType(type, languages[blockIndex]!.lines[index]!)}
                data-tp-language={languages[blockIndex]!.lines[index]}
                dir={line.dir ?? startOf(line.text, languages[blockIndex]!.lines[index]!)}
                lang={passageLang(line.text)}
                key={index}
                data-tp-words={countWords(line.text)}
              >
                <Runs
                  runs={line.runs}
                  breaths={line.breaths}
                  guides={line.guides}
                  offsets={line.offsets}
                  quotes={quotesIn(block.sectionId)}
                  aids={outsideQuotes(aidsOn(line.text), line.offsets, quotesIn(block.sectionId))}
                  diacritics={diacritics}
                  language={languages[blockIndex]!.lines[index]!}
                  type={type}
                />
              </p>
            ))}
            {block.cues.map((cue, index) => (
              <p
                className="tp-line tp-cue-line"
                key={`cue-${index}`}
                style={inType(type, languages[blockIndex]!.cues[index]!, BEAT_SCALE)}
                {...autoDir(shown(cue, diacritics))}
                dir={startOf(cue, languages[blockIndex]!.cues[index]!)}
                data-tp-words={countWords(cue)}
              >
                {faced(cue, languages[blockIndex]!.cues[index]!)}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}

export function TeleprompterLens({ several, onClose, onPick, rehearsing: asked, onMove }: TeleprompterLensProps) {
  const prompter = usePrompter(false, several)
  const rehearsing = typeof asked === 'string' && !prompter.nothingToRead && asked
  const rehearsal = useRef<RehearsalActs | null>(null)
  const gearRef = useSettingsCard(prompter.settingsOpen, prompter.setSettingsOpen)
  if (!prompter.hasDocument) return null
  const {
    playAvailability,
    playing,
    countdown,
    controlsRevealed,
    togglePlay,
    backToTop,
    jumpSection,
    stop,
    stops,
    of,
    nothingToRead,
    elapsed,
    remaining,
    type,
    setType,
    view,
    setView,
    choices,
    settingsOpen,
    setSettingsOpen,
    basis,
    readoutText,
    readoutDetail,
    requestPaceFocus,
  } = prompter

  const step = (id: PassageLanguage, label: string, way: 1 | -1) => (
    <button
      type="button"
      className="ed-control tp-size-step"
      aria-label={`${way > 0 ? 'Increase' : 'Decrease'} ${label} type size`}
      onClick={() => setType(id, { size: stepSizePt(type[id].size, way) })}
      disabled={type[id].size === (way > 0 ? SIZE_MAX_PT : SIZE_MIN_PT)}
    >
      {way > 0 ? '+' : '−'}
    </button>
  )
  const toggle = (label: string, id: 'showCue' | 'focusMode' | 'countdownEnabled' | 'mirrored') => (
    <button
      type="button"
      className="ed-control tp-layer"
      aria-pressed={view[id]}
      onClick={() => setView((was) => ({ ...was, [id]: !was[id] }))}
    >
      {label}
    </button>
  )

  return (
    <div className="tp-lens">
      <div
        className={cn(
          'w-meta',
          'tp-head',
          playing && 'tp-head--reading',
          controlsRevealed && 'tp-head--revealed',
        )}
        {...(rehearsing ? { role: 'group', 'aria-label': REHEARSALS.find(({ kind }) => kind === rehearsing)?.name } : {})}
      >
        {rehearsing ? (
          <Suspense>
            <RehearsalBar prompter={prompter} onMove={onMove} acts={rehearsal} record={rehearsing === 'record'} />
          </Suspense>
        ) : (
          <>
            {/* Icon transport (owner register 2026-08-27, issues 2–3): a real player's
                control bar wears the play/pause glyph with the name on the button, never
                the word printed on its face — the same PlayTriangleIcon/PauseIcon the
                Preview lens transcribed from Plyr / Video.js (ADR 0074 addendum). During
                the 3-2-1 the face shows the countdown NUMERAL — the same number the stage
                draws — per the G4(i) audit (ADR 0132 addendum 2): the original pause-glyph
                choice invoked a buffering convention that is really a spinner, and the
                grounding it cited had offered exactly two forms, "Starting…" text or the
                numeral, with no icon precedent found. `aria-pressed` stays on through the
                countdown (the second press genuinely cancels the start, register F2), so
                the press-to-stop act stays visible; the numeral is aria-hidden because the
                stage's own role="status" countdown already announces it. */}
            <Tooltip
              label={
                playAvailability.enabled
                  ? playing || countdown !== null
                    ? 'Pause'
                    : 'Play'
                  : playAvailability.whyDisabled
              }
            >
              <button
                type="button"
                className="ed-control tp-play"
                aria-pressed={playing || countdown !== null}
                aria-label={playing || countdown !== null ? 'Pause' : 'Play'}
                aria-disabled={!playAvailability.enabled || undefined}
                onClick={togglePlay}
              >
                {countdown !== null && countdown > 0 ? (
                  <span className="tp-play-count" aria-hidden="true">
                    {countdown}
                  </span>
                ) : playing || countdown !== null ? (
                  <PauseIcon />
                ) : (
                  <PlayTriangleIcon />
                )}
              </button>
            </Tooltip>
            <Tooltip label="Restart">
              <button type="button" className="ed-control" aria-label="Restart" onClick={backToTop}>
                <RestartIcon />
              </button>
            </Tooltip>
          </>
        )}
        {rehearsing ? null : (
          <>
            <span className="tp-sections" role="group" aria-label={`Jump to ${of}`}>
              <Tooltip label={`Previous ${of}`}>
                <button
                  type="button"
                  className="ed-control"
                  aria-label={`Previous ${of}`}
                  onClick={() => jumpSection(-1)}
                  disabled={stop <= 0}
                >
                  <ChevronUpIcon />
                </button>
              </Tooltip>
              {/* Clamped so a script with NO blocks at all reads "Section 0 of 0", never a
                  first section that does not exist (ADR 0004 — the head now renders in that
                  state). That state needs every section stripped of title, role AND held-beat
                  cues (`autocueBlocks`' skip condition); a fresh seeded project keeps its four
                  titled cue headers and counts them honestly — "Section 1 of 4" — while Play
                  greys on zero words (corrected by the 2026-08-27 audit: this comment used to
                  claim the clamp covered the fresh-project case too, which it never did). */}
              <span className="w-meta tp-section-count" aria-live="polite">
                {several ? '' : 'Section '}
                {Math.min(stop + 1, stops.length)} of {stops.length}
              </span>
              <Tooltip label={`Next ${of}`}>
                <button
                  type="button"
                  className="ed-control"
                  aria-label={`Next ${of}`}
                  onClick={() => jumpSection(1)}
                  // With nothing to read there is no page of sections to jump through —
                  // without this, a cues-only script would show an armed but dead control.
                  disabled={nothingToRead || stop >= stops.length - 1}
                >
                  <ChevronDownIcon />
                </button>
              </Tooltip>
            </span>
            {/* Live clocks (§5): elapsed and remaining, both derived from the one pace and the
                multiplier — never a second stopwatch (ADR 0015). */}
            <span className="w-stamp tp-clock">
              {formatFrontTime(elapsed)} elapsed · {formatFrontTime(remaining)} left
            </span>
            {(several ? [] : REHEARSALS).map(({ kind, name, Icon }) => (
              <Tooltip key={kind} label={playAvailability.enabled ? name : playAvailability.whyDisabled}>
                <button
                  type="button"
                  className={`ed-control tp-${kind}`}
                  aria-label={name}
                  aria-disabled={!playAvailability.enabled || undefined}
                  onClick={() => playAvailability.enabled && onMove(kind)}
                >
                  <Icon />
                </button>
              </Tooltip>
            ))}
          </>
        )}

        {/* THE FLAT SETTINGS GEAR (ADR 0083, transcribing PreviewLens's ADR 0076 gear) —
            one level, no submenu. Toggles above the divider, named-step choices below. */}
        <span className="ed-gear" ref={gearRef}>
          <button
            type="button"
            className="ed-control tp-gear"
            aria-expanded={settingsOpen}
            aria-label="Settings"
            onClick={() => setSettingsOpen((open) => !open)}
          >
            <SettingsIcon />
          </button>
          {settingsOpen ? (
            <div className="ed-gear__card" role="group" aria-label="Teleprompter settings">
              {/* The type, a row for each language: its font, and its size in the − n pt + of Docs'
                  and Word's own font-size control (ADR 0084). */}
              {PROMPTER_TYPE.map(({ id, label, faces }) => (
                <div key={id} className="ed-gear__row">
                  <span className="w-label tp-language">{label}</span>
                  <select
                    className="ed-control tp-face"
                    aria-label={`${label} font`}
                    value={type[id].face.id}
                    onChange={(event) => setType(id, { face: event.target.value })}
                  >
                    {faces.map((face) => (
                      <option key={face.id} value={face.id}>
                        {face.label}
                      </option>
                    ))}
                  </select>
                  <span className="tp-sizes">
                    {step(id, label, -1)}
                    <span className="tp-size-readout" aria-live="polite">
                      {type[id].size} pt
                    </span>
                    {step(id, label, 1)}
                  </span>
                </div>
              ))}
              <span className="ed-gear__sep" aria-hidden="true" />
              {/* A script that stands still has no reading line, countdown or speed. */}
              {rehearsing ? null : (
                <>
                  {toggle('Cue line', 'showCue')}
                  {toggle('Focus current line', 'focusMode')}
                  {toggle('Countdown before play', 'countdownEnabled')}
                </>
              )}
              {toggle('Mirror', 'mirrored')}

              <span className="ed-gear__sep" aria-hidden="true" />

              {choices.map((row) =>
                row.id === 'speedId' && rehearsing ? null : (
                  <div key={row.id} className="ed-gear__row">
                    <span className="w-label">{row.label}</span>
                    <ChipRadioGroup<string>
                      legend={'legend' in row ? row.legend : row.label}
                      name={`tp-${row.id}`}
                      options={row.options}
                      value={view[row.id]}
                      onChange={(id) => setView((was) => ({ ...was, [row.id]: id }))}
                      className="tp-choice"
                      optionClassName="tp-choice-btn"
                    />
                  </div>
                ),
              )}
            </div>
          ) : null}
        </span>
        {rehearsing || onClose ? (
          <Tooltip label="Close">
            <button type="button" className="ed-control tp-close" aria-label="Close" onClick={() => (rehearsing ? rehearsal.current?.close() : onClose?.())}>
              <CloseSmallIcon />
            </button>
          </Tooltip>
        ) : null}
        {rehearsing ? null : (
          <>
            {/* Every figure is labelled and every one is what it says. The pace is the
                studio's one speaking clock (ADR 0015). The two derived figures — words a LINE
                and words a SCREEN — are measured from this lens as it stands right now: its
                rendered line height, the visual lines the script actually occupies at this
                size and width, and how much of it is visible. */}
            {/* Promoted from a hover-only tooltip to a basis card (ADR 0079, IDE-039): the
                method was previously invisible on touch and undiscoverable. */}
            {basis ? (
              <BasisCard
                basis={{
                  ...paceValueBasis(basis),
                  formula: `${paceValueBasis(basis).formula}${readoutDetail}`,
                }}
                label="Teleprompter readout"
              >
                <span className="w-stamp tp-readout">{readoutText}</span>
              </BasisCard>
            ) : (
              <span className="w-stamp tp-readout">{readoutText}</span>
            )}
            {/* The Arabic caution's real route (ADR 0042 §2): it renders here, not only in
                the tooltip above, because this readout is the presenter's own pace and the
                one place a caution about it must be impossible to miss mid-read. */}
            {basis?.caution ? (
              <button type="button" className="ed-link tp-pace-link" onClick={requestPaceFocus}>
                Measured Arabic reads slower — set your own pace
              </button>
            ) : null}
          </>
        )}
      </div>

      <PrompterStage prompter={prompter} onPick={rehearsing ? (id) => rehearsal.current?.goTo(id) : onPick} />
    </div>
  )
}
