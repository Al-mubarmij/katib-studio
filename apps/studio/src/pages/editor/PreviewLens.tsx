import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
} from 'react'
import {
  autocueBlocks,
  chaptersTotalSeconds,
  formatFrontTime,
  markClassName,
  materialAttribution,
  scriptCaptionBodies,
  translationCaptionBodies,
  translationsOf,
  inShownNumerals,
  outgoingOf,
  type Format,
  type Project,
  type StudioDocument,
  type TextRun,
} from '@katib/core'
import { autoDir, passageLang, translationDir } from '@katib/ui'
import { captionRulesOf, footageTypeLabel, type DeliverablesProfile } from '@katib/packs'
import { CaptionsIcon } from '@/shared/icons'
import { FullscreenExitIcon, FullscreenIcon, PauseIcon, PlayTriangleIcon, SettingsIcon } from '@/shared/onDemand/playerIcons'
import { useSettingsCard } from '@/shared/useSettingsCard'
import { ChipRadioGroup } from './ChipRadioGroup'
import { LowerThirdContent, QuoteCardContent } from './deliverables/ScreenNotesView'
import {
  activeCameraAt,
  activeCaptionCues,
  activeFrameKindAt,
  availableLayers,
  cameraCutList,
  frameCutList,
  graphicOverlays,
  isActiveAt,
  previewChapters,
  seekPercent,
  seekTimeFromPercent,
  wallClockDriver,
  type PreviewLayer,
  type PreviewPlayDriver,
} from './preview'
import {
  FootageAnimationIcon,
  FootageGraphicIcon,
  FootageIcon,
  FootageScreenRecordingIcon,
  FootageStillIcon,
  FootageTalkingHeadIcon,
  FootageTextOnScreenIcon,
} from './footageIcons'
import './deliverables/deliverables.css'
import './preview.css'

/**
 * THE PREVIEW LENS (ADR 0074) — a read lens, beside the Outline, Shorts and the
 * Teleprompter. It plays the script through as a video mockup: the teleprompter words
 * reading past a mock frame, with the writer's own captions, on-screen text, quote cards
 * and camera-angle calls composited on top at the moment each is anchored to — every time
 * the studio's own estimated clock, never a measurement.
 *
 * Precedent: research/video-player-and-preview-patterns.md (ADR 0085's frame motif:
 * research/shot-type-depiction-and-prompter-font-size.md; ADR 0090). The one genuinely
 * new surface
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
 * REBUILT 2026-08-22 after the owner rejected the first cut (ADR 0074 addendum,
 * re-grounding spec `reference/preview-lens-regrounding-2026-08-22.md`): the control bar's
 * text-labelled buttons became ICON buttons with the name on the `aria-label` (Video.js
 * `PlayToggle` swaps icon + name together); captions now show per cue on a within-section
 * clock instead of the whole section's text at once; and the overlays composite CONTENT
 * only inside a height-budgeted, title-safe box rather than a whole `dl-frame` with its
 * own nested stage and figcaption.
 *
 * IT IS PRE-PRODUCTION, AND IT SAYS SO. No real footage (a camera angle is a labelled
 * static frame), no audio, no finished graphic (each overlay is a drawing). Every clock
 * reading carries ADR 0051's `~`, a doubly-estimated position.
 *
 * PLAY IS DELEGATED, NOT RE-IMPLEMENTED. The lens owns one master clock (`currentSeconds`),
 * falling back to `wallClockDriver` (the teleprompter's own rAF-driven clock) when no
 * `playDriver` is given. The reading surface and every overlay follow the clock, so scrub
 * and play drive one state.
 *
 * UX v2 (ADR 0076) reshapes the SURFACE, not the mechanism: a flat settings gear (script-text
 * toggle, Frame select, subtitle-language select, a Small/Medium/Theater size ladder), the
 * default frame is the shot mockup rather than the words, and the stage's aspect ratio is
 * Format DATA. Rationale: ADR 0076.
 */

interface PreviewLensProps {
  document: StudioDocument
  format: Format | null
  /** The deliverable profile (the pack seam) — supplies the delivery vocabulary and caption norms. */
  profile: DeliverablesProfile | null
  /** The studio's one speaking clock, in words a minute (resolved by the caller via `spokenWpm`). */
  tempo: number
  /** The open project: how its digits go out is on its record (ADR 0257 VD-19). */
  project?: Pick<Project, 'metadata'> | null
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

/**
 * Attribution for a quote card's source line — `materialAttribution` (`@katib/core`),
 * the one rule three surfaces and one exporter used to each spell out for themselves
 * (ADR 0170). It names the material's FIRST source, because an attribution under a
 * quotation is one line; the writer can type their own over it in Screen notes.
 */
function materialSourceFor(doc: StudioDocument): (materialId: string) => string {
  const byId = new Map((doc.materials ?? []).map((material) => [material.id, material]))
  return (materialId: string): string => {
    const material = byId.get(materialId)
    return material ? materialAttribution(material) : ''
  }
}

/** The three in-page stage sizes (a CSS `max-block-size` swap); Full is the browser's own. */
type InPageSize = 'small' | 'medium' | 'theater'
/** All four named sizes (ADR 0076) — the in-page three plus the real-Fullscreen-API one. */
type StageSize = InPageSize | 'full'

const SIZE_OPTIONS: readonly { id: InPageSize; label: string }[] = [
  { id: 'small', label: 'Small' },
  { id: 'medium', label: 'Medium' },
  { id: 'theater', label: 'Theater' },
]

/**
 * The footage-type id → motif mapping (ADR 0085). This lives in the APP layer, never the
 * pack: the pack declares the id and the label (ADR 0002's data rule), the picture is a
 * presentation choice made here. The four provenance types share {@link FootageIcon} —
 * see that export's own doc comment for why — and any id the map does not carry (an
 * unfamiliar or absent one) falls back to it too, so the frame never draws nothing.
 */
const FRAME_MOTIF: Readonly<Record<string, ComponentType<{ size?: number; className?: string }>>> = {
  'footage.talking-head': FootageTalkingHeadIcon,
  'footage.screen-recording': FootageScreenRecordingIcon,
  'footage.graphic': FootageGraphicIcon,
  'footage.animation': FootageAnimationIcon,
  'footage.still': FootageStillIcon,
  'footage.text-on-screen': FootageTextOnScreenIcon,
}

function frameMotifFor(footageTypeId: string): ComponentType<{ size?: number; className?: string }> {
  return FRAME_MOTIF[footageTypeId] ?? FootageIcon
}

/**
 * The mock shot the frame shows when the script text is off (the default, ADR 0076). It is
 * the studio's own `.dl-frame__slot` placeholder — a dashed box in faint ink, "a drawing,
 * never a file" (deliverables.css, de-personalization #5) — scaled to fill the stage,
 * drawing a line motif for the live footage type ABOVE its own pack label rather than the
 * word alone (ADR 0085). Never footage, never a file: the studio only SHOWS how the shot
 * will look, following the standard look so it feels real.
 */
function FrameSlot({
  footageTypeId,
  label,
  receded,
}: {
  footageTypeId: string
  label: string
  /** Recede the illustration behind a neutral scrim while a quote card is active (ADR
   *  0090) — a quote graphic is the broadcast "fullscreen" object, with no footage behind
   *  it. Lower thirds never set this; they sit over the live shot. */
  receded: boolean
}) {
  const Motif = frameMotifFor(footageTypeId)
  return (
    <div className={`pv-frame${receded ? ' pv-frame--receded' : ''}`} aria-hidden="true">
      <div className="pv-frame__slot">
        <Motif className="pv-frame__art" />
        <span className="pv-frame__label">{label || 'Frame'}</span>
      </div>
    </div>
  )
}

/** The empty preview, in the words it always has. */
export const NOTHING_TO_PREVIEW =
  'Nothing to preview yet. The preview plays the script through as a video mockup — write something and it will read through here, timed at your pace.'

interface PreviewInput {
  document: StudioDocument
  format: Format | null
  profile: DeliverablesProfile | null
  tempo: number
  playDriver?: PreviewPlayDriver
  /** The open project: how its digits go out is on its record (ADR 0257 VD-19). */
  project?: Pick<Project, 'metadata'> | null
}

/** The layers' names, in the desk's words: the gear's rows and a phone's switches. */
export const LAYER_LABEL: Record<PreviewLayer, string> = {
  captions: 'Captions',
  'lower-third': 'On-screen text',
  'quote-card': 'Quote cards',
  camera: 'Camera angle',
}

/**
 * THE PREVIEW ITSELF — the one clock, Play, the layers, the Frame and Language picks and
 * everything on the stage at this instant. The desk's lens (below) and a phone's full screen
 * (`pages/phone/fullScreens.tsx`, the phone design's §6.18) each draw their own controls over
 * this one implementation, and both draw the stage through `PreviewStage`. Size and Full
 * screen are the desk's own.
 */
export function usePreview({ document: typed, format, profile, tempo, playDriver, project }: PreviewInput) {
  const { numerals } = outgoingOf(project)
  const doc = useMemo(() => inShownNumerals(typed, numerals), [typed, numerals])
  const [currentSeconds, setCurrentSeconds] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [visible, setVisible] = useState<Record<PreviewLayer, boolean>>({
    captions: true,
    'lower-third': true,
    'quote-card': true,
    camera: true,
  })
  // The script text over the frame is a gear toggle, OFF by default (ADR 0076): the default
  // frame is the shot mockup, not the reading surface the writer already has in the Canvas.
  const [showScriptText, setShowScriptText] = useState(false)
  // The gear's Frame pick: 'auto' follows each section's own shot mark, else it pins the
  // whole preview to one footage-type id (ADR 0076).
  const [frameKind, setFrameKind] = useState<string>('auto')
  // The gear's subtitle-language pick: null is the script's own words, else a translation id.
  const [languageId, setLanguageId] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const blocks = useMemo(() => autocueBlocks(doc), [doc])
  const chapters = useMemo(() => previewChapters(doc, format, tempo), [doc, format, tempo])
  const totalSeconds = useMemo(() => chaptersTotalSeconds(chapters), [chapters])
  const available = useMemo(() => availableLayers(doc, chapters, profile, tempo), [doc, chapters, profile, tempo])

  const captionRules = useMemo(
    () =>
      // The pack's rules where this production declares caption norms, as the file reads them.
      profile?.captions
        ? captionRulesOf(profile.captions)
        : { charactersPerLine: 42, linesPerCaption: 2 },
    [profile],
  )
  const lowerThirds = useMemo(() => graphicOverlays(doc, chapters, 'lower-third', profile, tempo), [doc, chapters, profile, tempo])
  const quotes = useMemo(() => graphicOverlays(doc, chapters, 'quote-card', profile, tempo), [doc, chapters, profile, tempo])
  const cuts = useMemo(() => cameraCutList(doc, chapters, profile, tempo), [doc, chapters, profile, tempo])
  const frameCuts = useMemo(() => frameCutList(doc, chapters, profile, tempo), [doc, chapters, profile, tempo])
  const materialSource = useMemo(() => materialSourceFor(doc), [doc])

  // The subtitle-language pick (ADR 0076): the translations the writer authored, and the one
  // that is shown — null is the script's own words. Only the caption overlay follows it.
  const translations = useMemo(() => translationsOf(doc), [doc])
  const shownTranslation = useMemo(
    () => translations.find((item) => item.id === languageId) ?? null,
    [translations, languageId],
  )
  const captionBodies = useMemo(
    () => (shownTranslation ? translationCaptionBodies(doc, shownTranslation) : scriptCaptionBodies(doc)),
    [doc, shownTranslation],
  )

  // What is on screen at this instant — the scrub ↔ script mapping (§2). The caption text
  // follows the language pick; the timing spine stays the script's own.
  const captionCues = useMemo(
    () => activeCaptionCues(doc, chapters, currentSeconds, captionRules, tempo, captionBodies),
    [doc, chapters, currentSeconds, captionRules, tempo, captionBodies],
  )
  const activeCamera = useMemo(() => activeCameraAt(cuts, currentSeconds), [cuts, currentSeconds])

  // The footage type the frame draws now (ADR 0076): a pinned pick, else Auto follows this
  // section's own shot mark, falling back to the Format's declared default and finally to the
  // genre's base shot. The label is the pack's own — never a string invented here.
  const activeFrameKind =
    frameKind !== 'auto'
      ? frameKind
      : (activeFrameKindAt(frameCuts, currentSeconds)?.footageTypeId ??
        format?.defaultFrameKind ??
        'footage.talking-head')
  const activeFrameLabel = profile ? footageTypeLabel(profile, activeFrameKind) : ''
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

  // The overlay layers (everything but captions) this document actually carries — the gear's
  // toggle rows. Availability is DATA (ADR 0002).
  const gearLayers = (['lower-third', 'quote-card', 'camera'] as const).filter((layer) => available[layer])
  // The aspect ratio is Format DATA (ADR 0076), read into a custom property because
  // `preview.css` cannot see the prop itself.
  const aspectRatioCss = (format?.aspectRatio ?? '16:9').replace(':', ' / ')
  // The gear can offer the Frame row only where the pack declares a footage vocabulary — the
  // per-Format-data rule (ADR 0002), not a control wired to appear for every project.
  const canPickFrame = (profile?.footageTypes ?? []).length > 0

  return {
    doc,
    profile,
    currentSeconds,
    playing,
    setPlaying,
    visible,
    toggleLayer,
    showScriptText,
    setShowScriptText,
    frameKind,
    setFrameKind,
    languageId,
    setLanguageId,
    scrollRef,
    blocks,
    chapters,
    totalSeconds,
    available,
    gearLayers,
    canPickFrame,
    aspectRatioCss,
    translations,
    shownTranslation,
    captionCues,
    activeCamera,
    activeFrameKind,
    activeFrameLabel,
    activeLowerThirds,
    activeQuotes,
    materialSource,
    onScrub,
  }
}

/** The preview as `usePreview` hands it to whatever draws its controls. */
export type Preview = ReturnType<typeof usePreview>

/**
 * THE STAGE — the frame (or the script's words) with the overlays the clock puts over it,
 * at the Format's aspect ratio: the desk's in one of its three sizes, a phone's at its
 * width.
 */
export function PreviewStage({
  preview,
  onPick,
  sizeClass,
}: {
  preview: Preview
  onPick: (id: string) => void
  sizeClass: string
}) {
  const {
    doc,
    aspectRatioCss,
    showScriptText,
    scrollRef,
    blocks,
    activeFrameKind,
    activeFrameLabel,
    visible,
    activeQuotes,
    activeCamera,
    activeLowerThirds,
    materialSource,
    captionCues,
    shownTranslation,
  } = preview
  return (
    <div
      className={`pv-stage pv-stage--${sizeClass}`}
      style={{ '--pv-aspect': aspectRatioCss } as CSSProperties}
    >
      {showScriptText ? (
        // The reading surface — the script's own words, the same text the Teleprompter lens
        // and the .txt export read (`autocueBlocks`), scrolling with the clock. OFF by
        // default (ADR 0076): the frame below shows instead.
        <div className="pv-scroll" ref={scrollRef} aria-label="Script preview" tabIndex={-1}>
          {blocks.map((block) => (
            <section className="pv-block" key={block.sectionId}>
              {block.header ? (
                <h2 className="pv-cue" {...autoDir(block.header)}>
                  {/* The section label IS the jump-to-script affordance (ADR 0076) — the
                      studio's own `tp-cue-open` pattern (TeleprompterLens), not a bar button. */}
                  <button
                    type="button"
                    className="pv-cue-open"
                    onClick={() => onPick(block.sectionId)}
                  >
                    [{block.header}]
                  </button>
                </h2>
              ) : null}
              {/* The writer's own paragraph direction where they set one (ADR 0175),
                  `dir="auto"` where they did not. */}
              {block.lines.map((line, index) => (
                <p className="pv-line" key={index} dir={line.dir ?? 'auto'} lang={passageLang(line.text)}>
                  <Runs runs={line.runs} />
                </p>
              ))}
            </section>
          ))}
        </div>
      ) : (
        // The default frame: the shot mockup for the footage type live now (ADR 0076).
        // It recedes ONLY while a quote card is shown and active (ADR 0090) — never for
        // a lower third.
        <FrameSlot
          footageTypeId={activeFrameKind}
          label={activeFrameLabel}
          receded={visible['quote-card'] && activeQuotes.length > 0}
        />
      )}

      {/* The composited overlay layers — each drawn only inside its own clock window, and
          only while its layer is shown. Absolutely positioned over the frame, the way a real
          overlay layer sits over it. */}
      <div className="pv-overlays" aria-hidden="true">
        {visible.camera && activeCamera ? (
          <div className="pv-camera" data-testid="pv-camera">
            <span className="pv-camera__label">{activeCamera.label}</span>
          </div>
        ) : null}
        {visible['lower-third']
          ? activeLowerThirds.map((item) => (
              <div className="pv-overlay pv-overlay--lower" key={item.id} data-testid="pv-lower-third">
                <LowerThirdContent note={item.note} />
              </div>
            ))
          : null}
        {visible['quote-card']
          ? activeQuotes.map((item) => (
              <div className="pv-overlay pv-overlay--quote" key={item.id} data-testid="pv-quote-card">
                <QuoteCardContent note={item.note} doc={doc} materialSource={materialSource} />
              </div>
            ))
          : null}
        {visible.captions && captionCues.length > 0 ? (
          <div className="pv-caption" data-testid="pv-caption">
            {captionCues.map((cue) => (
              <span
                className="pv-caption__box"
                key={cue.index}
                {...(shownTranslation
                  ? translationDir(shownTranslation, cue.lines.join(' '))
                  : autoDir(cue.lines.join(' ')))}
              >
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
  )
}

export function PreviewLens({ onPick, ...input }: PreviewLensProps) {
  const { profile } = input
  const preview = usePreview(input)
  const {
    currentSeconds,
    playing,
    setPlaying,
    visible,
    toggleLayer,
    showScriptText,
    setShowScriptText,
    frameKind,
    setFrameKind,
    languageId,
    setLanguageId,
    totalSeconds,
    available,
    gearLayers,
    canPickFrame,
    translations,
    onScrub,
  } = preview
  const [settingsOpen, setSettingsOpen] = useState(false)
  const gearRef = useSettingsCard(settingsOpen, setSettingsOpen)
  // The four named sizes (ADR 0076). Small/Medium/Theater are a CSS stage-size swap; 'full'
  // is the browser's own fullscreen, synced from the `fullscreenchange` event below so
  // pressing Escape restores the last in-page size.
  const [size, setSize] = useState<StageSize>('medium')
  const lastInPageSizeRef = useRef<InPageSize>('medium')
  const lensRef = useRef<HTMLDivElement>(null)

  // Full screen is the real Fullscreen API (ADR 0076), not a CSS class swap. The browser owns
  // the state, so `size === 'full'` is synced FROM `fullscreenchange`: pressing Escape (or any
  // exit the button did not start) restores the last in-page size instead of leaving a stale
  // 'full'. In jsdom neither the API nor the event exists, so this is inert under test.
  useEffect(() => {
    const onFullscreenChange = () => {
      setSize(document.fullscreenElement === lensRef.current ? 'full' : lastInPageSizeRef.current)
    }
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange)
  }, [])

  // The gear's Size chips set the in-page size and remember it, so a later exit-fullscreen
  // returns here rather than to a default.
  const pickSize = useCallback((next: InPageSize) => {
    lastInPageSizeRef.current = next
    setSize(next)
  }, [])

  const toggleFullscreen = useCallback(() => {
    const element = lensRef.current
    if (!element) return
    if (document.fullscreenElement) {
      if (typeof document.exitFullscreen === 'function') void document.exitFullscreen().catch(() => {})
    } else if (typeof element.requestFullscreen === 'function') {
      void element.requestFullscreen().catch(() => {})
    }
  }, [])

  if (!(totalSeconds > 0)) return <p className="pv-none">{NOTHING_TO_PREVIEW}</p>

  // The in-page stage size (a CSS class); under real fullscreen the browser owns the box, so
  // the class stays the last in-page one.
  const stageSizeClass = size === 'full' ? lastInPageSizeRef.current : size

  return (
    <div className="pv-lens" ref={lensRef}>
      <PreviewStage preview={preview} onPick={onPick} sizeClass={stageSizeClass} />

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

        {/* THE FLAT SETTINGS GEAR (ADR 0076) — one level, no submenu flyout. It holds the
            overlay toggles this document carries, the Script text toggle, and — below a
            divider — the Frame, Language and Size setting rows. */}
        <span className="ed-gear" ref={gearRef}>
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
            <span className="ed-gear__card pv-settings__menu" role="group" aria-label="Preview settings">
              {gearLayers.map((layer) => (
                <button
                  key={layer}
                  type="button"
                  className="ed-control pv-layer"
                  aria-pressed={visible[layer]}
                  onClick={() => toggleLayer(layer)}
                >
                  {LAYER_LABEL[layer]}
                </button>
              ))}
              <button
                type="button"
                className="ed-control pv-layer"
                aria-pressed={showScriptText}
                onClick={() => setShowScriptText((on) => !on)}
              >
                Script text
              </button>

              <span className="ed-gear__sep" aria-hidden="true" />

              {canPickFrame ? (
                <label className="ed-gear__row">
                  <span className="w-label">Frame</span>
                  <select
                    className="dl-select pv-settings__select"
                    value={frameKind}
                    onChange={(event) => setFrameKind(event.target.value)}
                  >
                    <option value="auto">Auto (follow script)</option>
                    {(profile?.footageTypes ?? []).map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              {translations.length > 0 ? (
                <label className="ed-gear__row">
                  <span className="w-label">Language</span>
                  <select
                    className="dl-select pv-settings__select"
                    value={languageId ?? ''}
                    onChange={(event) => setLanguageId(event.target.value || null)}
                  >
                    <option value="">Original (the script)</option>
                    {translations.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.language.trim() || 'Untitled language'}
                      </option>
                    ))}
                  </select>
                </label>
              ) : null}

              <div className="ed-gear__row">
                <span className="w-label">Size</span>
                <ChipRadioGroup
                  legend="Preview size"
                  name="pv-size"
                  options={SIZE_OPTIONS}
                  value={size === 'full' ? lastInPageSizeRef.current : size}
                  onChange={pickSize}
                />
              </div>
            </span>
          ) : null}
        </span>

        <button
          type="button"
          className="ed-control pv-full"
          aria-pressed={size === 'full'}
          aria-label={size === 'full' ? 'Exit full screen' : 'Full screen'}
          onClick={toggleFullscreen}
        >
          {size === 'full' ? <FullscreenExitIcon /> : <FullscreenIcon />}
        </button>
      </div>

      {/* The one standing qualifier: the clock is an estimate (ADR 0051), and it must be
          impossible to miss under a derived time. Everything longer is in Help — the
          overlays' own "never a file" captions were cut studio-wide (direction 16,
          register row 45; the frame's own crude drawn look already says what it is). */}
      <p className="w-note pv-estimate">
        Every time here is an estimate (~), counted from your words at your pace, plus
        any held silence.
      </p>
    </div>
  )
}
