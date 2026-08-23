import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import {
  autocueBlocks,
  countWords,
  markClassName,
  paceBasis,
  paceValueBasis,
  spokenWpm,
  type AutocueGuide,
  type AutocueLine,
  type TextRun,
} from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { BasisCard } from '@/shared/BasisCard'
import './teleprompter.css'

/**
 * THE TELEPROMPTER LENS (ADR 0036 §1) — the fourth read lens, beside Skim, Shorts and
 * Coverage.
 *
 * WHY IT EXISTS. `toAutocue()` has produced a correct plain-text prompter file since
 * Phase 0, and R10 names what a file cannot do: it is blind. The writer cannot see how
 * much of it fills one screen, how many words sit on a line, or what the presenter will
 * actually be looking at. Descript ships a prompter over the writer's own script in
 * place; SlideModel's tool is a paste box and an Edit/Present toggle over the same text.
 * Both are the shape asked for here — a live view beside the writing, not an export you
 * open somewhere else.
 *
 * IT READS THE SAME TEXT THE FILE DOES. `autocueBlocks()` is the one structure; the
 * `.txt` export is that structure flattened. There is no second text-generation path, so
 * the file the presenter is emailed and the view the writer judges it in cannot disagree.
 * It also means every existing exclusion comes for free: Materials, comments, delivery
 * marks and the translations are not in it because they are not in the script.
 *
 * WHAT IT REFUSES, both from R10's own ground rules:
 *  · NO MIRROR MODE. Mirroring exists for beam-splitter glass. Drawing it would imply
 *    hardware the studio cannot know is attached.
 *  · NO INVENTED NUMBER. The trade publishes no "N words per screen" constant — it is
 *    (words per line) × (lines visible), and every tool researched makes both
 *    adjustable. So the readout below is MEASURED from this lens's own rendered line
 *    height, its own average words per rendered line and its own visible height, and it
 *    is labelled an estimate (ADR 0004).
 *
 * And the scroll speed is not a new number either: it is ADR 0015's speaking clock,
 * resolved through N6's pace ladder, the same value the status bar, the chapters and the
 * Shorts lens read.
 *
 * Precedent: research/pronunciation-guides.md (the §A2 broadcast/VO habit of printing the
 * pronouncer in parentheses at a name's first mention) grounds the inline guide chips this
 * lens now draws beside a line; the reading surface itself is Descript's/SlideModel's
 * in-place prompter, already transcribed above.
 */

/**
 * The three type sizes, in the band R10 cites: 48–72pt, with the narrower broadcast
 * figure ("48 to 60 point is a safe starting range on a 1080 canvas") inside it. Three
 * named steps rather than a slider, for N1's reason for the editor width: the useful
 * range is small, and a named step is a decision a writer can repeat.
 */
const SIZES = [
  { id: 'small', label: '48pt', px: 64 },
  { id: 'medium', label: '60pt', px: 80 },
  { id: 'large', label: '72pt', px: 96 },
] as const

type SizeId = (typeof SIZES)[number]['id']

/**
 * How wide the reading column runs, so ~8–12 words land on a line at every type size —
 * R10's own band.
 *
 * It is measured in `ch`, not `em`, and that is the whole of why the figure comes out
 * right: `ch` is the width of a "0" in the current face, so the number below is
 * CHARACTERS, which is the unit the band converts into. Ten words at an average of six
 * characters and a space is about sixty. An `em`-based measure was the first attempt and
 * gave roughly two words to a line, because an em is the type's HEIGHT (found in N7's
 * walkthrough).
 *
 * It is a CSS max-width and NOTHING ELSE: the writer's stored text is never rewrapped,
 * re-split or reflowed into lines and saved back. A prompter line is produced by the
 * glass, not held in the file.
 */
const MEASURE_CH = 60

interface TeleprompterLensProps {
  /** Leave the lens and put the caret in this section — the same as every read lens. */
  onPick: (id: string) => void
}

function Runs({ runs }: { runs: readonly TextRun[] }) {
  return (
    <>
      {runs.map((run, index) => {
        if (run.marks.length === 0) return <span key={index}>{run.text}</span>
        // The writer's own emphasis, in the classes the whole studio shares — prompter
        // emphasis is real practice, and this is the same `markClassName` the canvas and
        // the handed-off page use, so one record looks like one thing everywhere.
        return (
          <span key={index} className={run.marks.map(markClassName).join(' ')}>
            {run.text}
          </span>
        )
      })}
    </>
  )
}

/**
 * The pronunciation guides whose first mention falls on a prompter line (ADR 0073) — the
 * pronouncer the presenter reads to calibrate, in the broadcast/VO at-first-mention habit
 * (`research/pronunciation-guides.md` §A2). Each is a small standing chip showing
 * `(respelling)`, the variety (and the word it belongs to) riding the tooltip. It is CHROME
 * beside the line: it renders OUTSIDE `.tp-line`, so `measure()` and the word count — both
 * of which read only `.tp-line` — never pick it up, the same posture the `.txt` export takes.
 */
function LineGuides({ guides }: { guides: readonly AutocueGuide[] }) {
  return (
    <p className="tp-guides" dir="auto">
      {guides.map((guide) => (
        <span
          key={guide.id}
          className="tp-guide"
          title={guide.variant?.trim() ? `${guide.term} — ${guide.variant.trim()}` : guide.term}
        >
          ({guide.respelling})
        </span>
      ))}
    </p>
  )
}

export function TeleprompterLens({ onPick }: TeleprompterLensProps) {
  const { activeDocument, activeFormat } = useStudio()
  const { pace, requestPaceFocus } = usePreferences()
  // 48pt is the default because it is the floor of R10's band AND the figure its
  // broadcast source calls "a safe starting range" — and because this lens lives in the
  // studio's centre pane rather than on a 1080 canvas, so the larger two steps put very
  // few words on a line unless the docks are out of the way. The readout below says so
  // rather than leaving the writer to wonder.
  const [size, setSize] = useState<SizeId>('small')
  const [playing, setPlaying] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const [estimate, setEstimate] = useState<
    { words: number; seconds: number; perLine: number } | null
  >(null)

  const blocks = useMemo(
    () => (activeDocument ? autocueBlocks(activeDocument) : []),
    [activeDocument],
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
    const lineEls = scroller.querySelectorAll<HTMLElement>('.tp-line')
    const lineHeight = parseFloat(getComputedStyle(scroller).lineHeight)
    if (!Number.isFinite(lineHeight) || lineHeight <= 0 || lineEls.length === 0) {
      setEstimate(null)
      return
    }
    let visualLines = 0
    let counted = 0
    lineEls.forEach((el) => {
      const rows = Math.max(1, Math.round(el.getBoundingClientRect().height / lineHeight))
      visualLines += rows
      counted += countWords(el.textContent ?? '')
    })
    if (visualLines === 0) {
      setEstimate(null)
      return
    }
    const wordsPerLine = counted / visualLines
    const linesVisible = Math.max(1, Math.floor(scroller.clientHeight / lineHeight))
    const visible = Math.round(wordsPerLine * linesVisible)
    setEstimate({
      words: visible,
      seconds: tempo > 0 ? Math.round((visible / tempo) * 60) : 0,
      perLine: Math.round(wordsPerLine * 10) / 10,
    })
  }, [tempo])

  useLayoutEffect(() => {
    measure()
  }, [measure, size, blocks])

  // Re-measure whenever the PANE changes size, not only the window: opening or closing a
  // side dock changes this lens's width without the window moving an inch, and a figure
  // that claims to be measured has to actually keep being measured.
  useEffect(() => {
    const scroller = scrollRef.current
    const onResize = () => measure()
    window.addEventListener('resize', onResize)
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => measure())
    if (scroller && observer) observer.observe(scroller)
    return () => {
      window.removeEventListener('resize', onResize)
      observer?.disconnect()
    }
  }, [measure])

  /**
   * PLAY. The whole scrollable distance is covered in exactly the time the speaking clock
   * says the script takes, so the scroll rate IS the labelled pace rather than a
   * pixels-per-second knob — which is also how every prompter R10 cites sets its speed.
   */
  useEffect(() => {
    if (!playing) return
    const scroller = scrollRef.current
    if (!scroller) return
    const distance = scroller.scrollHeight - scroller.clientHeight
    const seconds = tempo > 0 ? (words / tempo) * 60 : 0
    if (distance <= 0 || seconds <= 0) {
      setPlaying(false)
      return
    }
    const pxPerMs = distance / (seconds * 1000)
    let last: number | null = null
    let frame = 0
    const step = (now: number) => {
      if (last !== null) scroller.scrollTop += (now - last) * pxPerMs
      last = now
      if (scroller.scrollTop >= distance - 1) {
        setPlaying(false)
        return
      }
      frame = requestAnimationFrame(step)
    }
    frame = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frame)
  }, [playing, tempo, words])

  if (!activeDocument) return null

  // Nothing to READ, which is not the same as no blocks: a section with a role but no
  // words still produces a bracketed cue, and a page of cues with no copy under them is
  // an empty prompter however many headers it has.
  if (blocks.every((block) => block.lines.length === 0)) {
    return (
      <p className="tp-none">
        Nothing to read yet. The prompter shows the script’s own words, one sentence to a
        line — write something and it will read through here.
      </p>
    )
  }

  const px = SIZES.find((step) => step.id === size)?.px ?? 80
  const readoutText = `${words.toLocaleString()} words · plays at ${tempo} wpm (an estimate)${
    estimate
      ? ` · about ${estimate.perLine} words a line and ${estimate.words} a screen, roughly ${estimate.seconds}s (measured here, an estimate)`
      : ''
  }`

  return (
    <div className="tp-lens">
      <div className="w-meta tp-head">
        <button
          type="button"
          className="ed-control tp-play"
          aria-pressed={playing}
          onClick={() => setPlaying((on) => !on)}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          className="ed-control"
          onClick={() => {
            setPlaying(false)
            if (scrollRef.current) scrollRef.current.scrollTop = 0
          }}
        >
          Back to the top
        </button>
        <span className="tp-sizes" role="group" aria-label="Prompter type size">
          {SIZES.map((step) => (
            <button
              key={step.id}
              type="button"
              className="ed-control tp-size"
              aria-pressed={size === step.id}
              onClick={() => setSize(step.id)}
            >
              {step.label}
            </button>
          ))}
        </span>
        {/* Every figure is labelled and every one is what it says. The pace is the
            studio's one speaking clock (ADR 0015). The two derived figures — words a LINE
            and words a SCREEN — are measured from this lens as it stands right now: its
            rendered line height, the visual lines the script actually occupies at this
            size and width, and how much of it is visible.

            Words a line is printed rather than assumed for R10's own reason. The trade
            quotes 8–12, but that is a FULL-SCREEN prompter; this is a pane inside a
            studio, and at 48pt in a 1,266px pane it is nearer 5. Publishing the measured
            number lets the writer close a dock and watch it change, which is exactly what
            an adjustable setting should do — and it means the studio never prints a
            convention as if it were this lens's own spec (ADR 0004). */}
        {/* Promoted from a hover-only tooltip to a basis card (ADR 0079, IDE-039): the
            method was previously invisible on touch and undiscoverable. */}
        {basis ? (
          <BasisCard basis={paceValueBasis(basis)} label="Teleprompter readout">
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
      </div>

      <div
        className="tp-scroll"
        ref={scrollRef}
        style={{ fontSize: `${px}px`, maxInlineSize: `${MEASURE_CH}ch` }}
        onWheel={() => setPlaying(false)}
      >
        {blocks.map((block) => (
          <section className="tp-block" key={block.sectionId}>
            {block.header ? (
              <h2 className="tp-cue" dir="auto">
                <button
                  type="button"
                  className="tp-cue-open"
                  onClick={() => onPick(block.sectionId)}
                >
                  [{block.header}]
                </button>
              </h2>
            ) : null}
            {block.lines.map((line, index) => (
              <Fragment key={index}>
                <p className="tp-line" dir="auto">
                  <Runs runs={line.runs} />
                </p>
                {line.guides && line.guides.length > 0 ? <LineGuides guides={line.guides} /> : null}
              </Fragment>
            ))}
            {block.cues.map((cue, index) => (
              <p className="tp-line tp-cue-line" key={`cue-${index}`} dir="auto">
                {cue}
              </p>
            ))}
          </section>
        ))}
      </div>
    </div>
  )
}
