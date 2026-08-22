import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  autocueBlocks,
  chaptersTotalSeconds,
  formatFrontTime,
  markClassName,
  type Format,
  type StudioDocument,
  type TextRun,
} from '@katib/core'
import { type DeliverablesProfile } from '@katib/packs'
import {
  CaptionsIcon,
  FullscreenExitIcon,
  FullscreenIcon,
  PauseIcon,
  PlayTriangleIcon,
  SettingsIcon,
} from '@/shared/icons'
import { LowerThirdContent, QuoteCardContent } from './deliverables/ScreenNotesView'
import {
  activeCameraAt,
  activeCaptionCues,
  availableLayers,
  cameraCutList,
  graphicOverlays,
  isActiveAt,
  previewChapters,
  seekPercent,
  seekTimeFromPercent,
  wallClockDriver,
  type PreviewLayer,
  type PreviewPlayDriver,
} from './preview'
import './deliverables/deliverables.css'
import './preview.css'

/**
 * THE PREVIEW LENS (ADR 0074) — the fifth read lens, beside Skim, Shorts, Coverage and
 * the Teleprompter. It plays the script through as a video mockup: the teleprompter words
 * reading past a mock frame, with the writer's own captions, on-screen text, quote cards
 * and camera-angle calls composited on top at the moment each is anchored to — every time
 * the studio's own estimated clock, never a measurement.
 *
 * Precedent: research/video-player-and-preview-patterns.md. The one genuinely new surface
 * here is the universal video-player control bar (play/pause · a draggable seek bar ·
 * elapsed/total time · captions toggle · full screen · a settings gear), transcribed
 * control-by-control from the browser-native `<video>` baseline plus YouTube's two
 * additions (§1), with the seek bar's `percent = currentTime / duration` mechanism taken
 * from Video.js `seek-bar.js`. The scrub↔script mapping is `sectionAtFrontTime`, the
 * `TextTrack.activeCues` interval-containment shape (§2); the overlays reuse
 * `LowerThirdContent`/`QuoteCardContent` (the honest static-frame drawing law) and
 * `captionsFromSections` (§3–§5); the camera cut list walks `ShotRow.delivery` in
 * front-time order (§6); the per-layer toggles are the NLE per-track "eye" (§9). Nothing
 * on the stage is invented, dynamic, or a file.
 *
 * REBUILT 2026-08-22 after the owner rejected the first cut on sight (ADR 0074 addendum,
 * re-grounding spec `reference/preview-lens-regrounding-2026-08-22.md`): the control bar's
 * text-labelled buttons became ICON buttons with the name on the `aria-label` (Video.js
 * `PlayToggle` swaps icon + name together); captions now show per cue on a within-section
 * clock instead of the whole section's text at once (the stuck-overlay root); and the
 * overlays composite CONTENT only inside a height-budgeted, title-safe box rather than a
 * whole `dl-frame` with its own nested stage and figcaption (the quote-card overflow).
 *
 * IT IS PRE-PRODUCTION, AND IT SAYS SO. No real footage (a camera angle is a labelled
 * static frame), no audio, no finished graphic (each overlay is a drawing). Every clock
 * reading carries ADR 0051's `~`, because a position is a proxy stacked on a proxy.
 *
 * PLAY IS DELEGATED, NOT RE-IMPLEMENTED. The lens owns one master clock (`currentSeconds`)
 * and takes an optional `playDriver`; in isolation it falls back to `wallClockDriver` (the
 * teleprompter's own rAF-plus-elapsed-delta mechanism, advancing seconds). The reading
 * surface and every overlay follow the clock, so scrub and play drive one state.
 */

interface PreviewLensProps {
  document: StudioDocument
  format: Format | null
  /** The deliverable profile (the pack seam) — supplies the delivery vocabulary and caption norms. */
  profile: DeliverablesProfile | null
  /** The studio's one speaking clock, in words a minute (resolved by the caller via `spokenWpm`). */
  tempo: number
  /** Leave the lens and put the caret in this section — the same as every read lens. */
  onPick: (id: string) => void
  /** The play driver, injected at integration; the orchestrator wires it to the teleprompter engine. */
  playDriver?: PreviewPlayDriver
}

function Runs({ runs }: { runs: readonly TextRun[] }) {
  return (
    <>
      {runs.map((run, index) =>
        run.marks.length === 0 ? (
          <span key={index}>{run.text}</span>
        ) : (
          <span key={index} className={run.marks.map(markClassName).join(' ')}>
            {run.text}
          </span>
        ),
      )}
    </>
  )
}

/** Attribution for a quote card's source line — the same shape ScreenNotesView builds. */
function materialSourceFor(doc: StudioDocument): (materialId: string) => string {
  const byId = new Map((doc.materials ?? []).map((material) => [material.id, material]))
  return (materialId: string): string => {
    const material = byId.get(materialId)
    if (!material) return ''
    const title = material.title.trim()
    const source = material.source.trim()
    if (title && source) return `${title} — ${source}`
    return title || source
  }
}

export function PreviewLens({ document: doc, format, profile, tempo, onPick, playDriver }: PreviewLensProps) {
  const [currentSeconds, setCurrentSeconds] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [visible, setVisible] = useState<Record<PreviewLayer, boolean>>({
    captions: true,
    'lower-third': true,
    'quote-card': true,
    camera: true,
  })
  const scrollRef = useRef<HTMLDivElement>(null)

  const blocks = useMemo(() => autocueBlocks(doc), [doc])
  const chapters = useMemo(() => previewChapters(doc, format, tempo), [doc, format, tempo])
  const totalSeconds = useMemo(() => chaptersTotalSeconds(chapters), [chapters])
  const available = useMemo(() => availableLayers(doc, chapters, profile, tempo), [doc, chapters, profile, tempo])

  const captionRules = useMemo(
    () => ({
      charactersPerLine: profile?.captions.charactersPerLine.value ?? 42,
      linesPerCaption: profile?.captions.linesPerCaption.value ?? 2,
    }),
    [profile],
  )
  const lowerThirds = useMemo(() => graphicOverlays(doc, chapters, 'lower-third', tempo), [doc, chapters, tempo])
  const quotes = useMemo(() => graphicOverlays(doc, chapters, 'quote-card', tempo), [doc, chapters, tempo])
  const cuts = useMemo(() => cameraCutList(doc, chapters, profile, tempo), [doc, chapters, profile, tempo])
  const materialSource = useMemo(() => materialSourceFor(doc), [doc])

  // What is on screen at this instant — the scrub ↔ script mapping (§2).
  const captionCues = useMemo(
    () => activeCaptionCues(doc, chapters, currentSeconds, captionRules, tempo),
    [doc, chapters, currentSeconds, captionRules, tempo],
  )
  const activeCamera = useMemo(() => activeCameraAt(cuts, currentSeconds), [cuts, currentSeconds])
  const activeLowerThirds = lowerThirds.filter((item) => isActiveAt(item, currentSeconds))
  const activeQuotes = quotes.filter((item) => isActiveAt(item, currentSeconds))

  // The reading surface follows the clock: scrollTop is the same fraction of the scrollable
  // distance as `currentSeconds` is of the total. (In jsdom the distance is 0, so this is a
  // no-op there; the overlays and clock are driven by state, not by measured scroll.)
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller || !(totalSeconds > 0)) return
    const distance = scroller.scrollHeight - scroller.clientHeight
    if (distance > 0) scroller.scrollTop = seekPercent(currentSeconds, totalSeconds) * distance
  }, [currentSeconds, totalSeconds])

  // PLAY, delegated to the driver. Reads the latest clock at start via a ref, so a per-frame
  // clock update never restarts the run; pausing or unmounting stops it.
  const currentRef = useRef(currentSeconds)
  currentRef.current = currentSeconds
  useEffect(() => {
    if (!playing) return
    const driver = playDriver ?? wallClockDriver
    const from = currentRef.current >= totalSeconds ? 0 : currentRef.current
    const stop = driver.start({
      fromSeconds: from,
      totalSeconds,
      onFrame: (seconds) => setCurrentSeconds(seconds),
      onEnd: () => setPlaying(false),
    })
    return stop
  }, [playing, totalSeconds, playDriver])

  const onScrub = useCallback(
    (percentOfTotal: number) => {
      setPlaying(false)
      setCurrentSeconds(seekTimeFromPercent(percentOfTotal, totalSeconds))
    },
    [totalSeconds],
  )

  const toggleLayer = useCallback((layer: PreviewLayer) => {
    setVisible((current) => ({ ...current, [layer]: !current[layer] }))
  }, [])

  if (!doc) return null

  if (!(totalSeconds > 0)) {
    return (
      <p className="pv-none">
        Nothing to preview yet. The preview plays the script through as a video mockup — write
        something and it will read through here, timed at your pace.
      </p>
    )
  }

  // The other overlay layers (everything but captions) that this document actually carries —
  // the settings-gear submenu's contents. Availability is DATA (ADR 0002).
  const gearLayers = (['lower-third', 'quote-card', 'camera'] as const).filter((layer) => available[layer])

  const layerLabel: Record<PreviewLayer, string> = {
    captions: 'Captions',
    'lower-third': 'On-screen text',
    'quote-card': 'Quote cards',
    camera: 'Camera angle',
  }

  return (
    <div className="pv-lens">
      <div className={`pv-stage${expanded ? ' pv-stage--full' : ''}`}>
        {/* The reading surface — the script's own words, the same text the Teleprompter lens
            and the .txt export read (`autocueBlocks`), scrolling with the clock. */}
        <div className="pv-scroll" ref={scrollRef} aria-label="Script preview" tabIndex={-1}>
          {blocks.map((block) => (
            <section className="pv-block" key={block.sectionId}>
              {block.header ? (
                <h2 className="pv-cue" dir="auto">
                  [{block.header}]
                </h2>
              ) : null}
              {block.lines.map((line, index) => (
                <p className="pv-line" key={index} dir="auto">
                  <Runs runs={line.runs} />
                </p>
              ))}
            </section>
          ))}
        </div>

        {/* The composited overlay layers — each drawn only inside its own clock window, and
            only while its layer is shown. Absolutely positioned over the reading surface, the
            way a real overlay layer sits over the frame. */}
        <div className="pv-overlays" aria-hidden="true">
          {visible.camera && activeCamera ? (
            <div className="pv-camera" data-testid="pv-camera">
              <span className="pv-camera__label">{activeCamera.label}</span>
              <span className="pv-camera__note">A labelled frame — not footage, and never a file.</span>
            </div>
          ) : null}
          {visible['lower-third']
            ? activeLowerThirds.map((item) => (
                <div className="pv-overlay pv-overlay--lower" key={item.id} data-testid="pv-lower-third">
                  <LowerThirdContent note={item.note} />
                  <span className="pv-overlay__note">A drawing — never a file.</span>
                </div>
              ))
            : null}
          {visible['quote-card']
            ? activeQuotes.map((item) => (
                <div className="pv-overlay pv-overlay--quote" key={item.id} data-testid="pv-quote-card">
                  <QuoteCardContent note={item.note} doc={doc} materialSource={materialSource} />
                  <span className="pv-overlay__note">A drawing — never a file.</span>
                </div>
              ))
            : null}
          {visible.captions && captionCues.length > 0 ? (
            <div className="pv-caption" data-testid="pv-caption">
              {captionCues.map((cue) => (
                <span className="pv-caption__box" key={cue.index} dir="auto">
                  {cue.lines.map((line, index) => (
                    <span className="pv-caption__line" key={index}>
                      {line}
                    </span>
                  ))}
                </span>
              ))}
            </div>
          ) : null}
        </div>
      </div>

      {/* THE UNIVERSAL PLAYER CONTROL BAR — the one new surface (§1). */}
      <div className="pv-bar">
        {/* Play / Pause — icon + accessible name swap together, Video.js `PlayToggle`'s shape. */}
        <button
          type="button"
          className="ed-control pv-play"
          aria-pressed={playing}
          aria-label={playing ? 'Pause' : 'Play'}
          onClick={() => setPlaying((on) => !on)}
        >
          {playing ? <PauseIcon /> : <PlayTriangleIcon />}
        </button>

        {/* The seek bar: a real slider. `value` is the clock; dragging seeks — the two-way
            `percent = currentTime / duration` mapping (Video.js seek-bar). */}
        <input
          type="range"
          className="pv-seek"
          min={0}
          max={totalSeconds}
          step={1}
          value={Math.min(currentSeconds, totalSeconds)}
          aria-label="Seek through the preview"
          aria-valuetext={`${formatFrontTime(currentSeconds)} of ${formatFrontTime(totalSeconds)} (estimated)`}
          onChange={(event) => {
            const seconds = Number(event.target.value)
            onScrub(totalSeconds > 0 ? seconds / totalSeconds : 0)
          }}
        />

        {/* Elapsed / total, each carrying ADR 0051's `~` — this is an estimate, not a measured runtime. */}
        <span className="w-stamp pv-time">
          {formatFrontTime(currentSeconds)} / {formatFrontTime(totalSeconds)}
        </span>

        {available.captions ? (
          <button
            type="button"
            className="ed-control pv-cc"
            aria-pressed={visible.captions}
            aria-label="Captions"
            onClick={() => toggleLayer('captions')}
          >
            <CaptionsIcon />
          </button>
        ) : null}

        {gearLayers.length > 0 ? (
          <span className="pv-settings">
            <button
              type="button"
              className="ed-control pv-gear"
              aria-expanded={settingsOpen}
              aria-label="Settings"
              onClick={() => setSettingsOpen((open) => !open)}
            >
              <SettingsIcon />
            </button>
            {settingsOpen ? (
              <span className="pv-settings__menu" role="group" aria-label="What shows on the preview">
                {gearLayers.map((layer) => (
                  <button
                    key={layer}
                    type="button"
                    className="ed-control pv-layer"
                    aria-pressed={visible[layer]}
                    onClick={() => toggleLayer(layer)}
                  >
                    {layerLabel[layer]}
                  </button>
                ))}
              </span>
            ) : null}
          </span>
        ) : null}

        <button
          type="button"
          className="ed-control pv-full"
          aria-pressed={expanded}
          aria-label={expanded ? 'Exit full screen' : 'Full screen'}
          onClick={() => setExpanded((on) => !on)}
        >
          {expanded ? <FullscreenExitIcon /> : <FullscreenIcon />}
        </button>

        {/* A way out of the lens to edit the part on screen — the read-lens `onPick` route. */}
        <button
          type="button"
          className="ed-control pv-open"
          onClick={() => {
            const chapter = chapters.find((c) =>
              isActiveAt({ startSeconds: c.startSeconds, endSeconds: c.startSeconds + c.durationSeconds }, currentSeconds),
            )
            onPick((chapter ?? chapters[0]!).sectionId)
          }}
        >
          Open in the script
        </button>
      </div>

      {/* The one standing qualifier: the clock is an estimate (ADR 0051), and it must be
          impossible to miss under a derived time. Everything longer is in Help, and each
          overlay carries its own "a drawing, never a file" caption. */}
      <p className="w-note pv-estimate">
        Every time here is an estimate (~) — your words at your pace, plus any held silence, not
        a measured runtime.
      </p>
    </div>
  )
}
