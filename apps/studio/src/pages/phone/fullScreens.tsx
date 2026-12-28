/**
 * A DOCUMENT'S FULL SCREENS ON A PHONE (ADR 0247 P2E; the phone design's §6.17 to §6.19, mocks
 * 31, 32, 33, 72 and 72b). More ▸ Teleprompter, Preview and Side by side each open over the
 * whole screen with their own bar, and Done (Back, for Side by side) returns to the page:
 *
 *  · THE TELEPROMPTER: the script in the prompter's own theme, one sentence to a line, from the
 *    section that was on screen, at 24pt. Paused, a bar at the top (the settings gear, the
 *    section and "Section N of M", Done) and one at the foot (the clock over Restart, Previous
 *    section, Play, Next section); playing, no bar. A tap on the text plays and pauses it, a
 *    drag moves it and pauses it, and the screen stays awake while it is open. Its settings are
 *    a sheet at medium with the desk's rows in the desk's order and words, Column width left
 *    out, the desk's readout as the footer.
 *  · PREVIEW: the frame the format declares, titled by it, with Done. A video plays in a player
 *    at the phone's width (Play, a scrubber with a gap at each section's start, the clock, the
 *    captions and the settings gear, whose layers, Frame and Language are a sheet), then the
 *    sections with their start times, a tap moving the playhead. An ad is its card, as the desk
 *    draws it, with the desk's two notes under it (ADR 0233).
 *  · SIDE BY SIDE (a pushed screen): "In the hand-off", a row per alternative with the chosen
 *    one ticked; then a group for each part any alternative has written, a row per alternative
 *    with its first two lines, which opens that alternative: its text by part, and "Why this
 *    one".
 *
 * Each draws over the desk's own implementation (`usePrompter`, `usePreview`, `useSideBySide`,
 * `AdCard`, through `readLenses.ts`), so a phone reads what the desk reads.
 *
 * Precedent: `reference/patterns/the-prompter-on-a-phone-and-a-tablet.md` (Apple Pages'
 * Presenter Mode, Teleprompter Pro's settings, HIG Going full screen and Sheets, MDN's Screen
 * Wake Lock) and `reference/patterns/previewing-and-exporting-on-a-phone.md` (iA Writer's
 * Preview), laid out by the phone design's §6.17 to §6.19; Side by side is Part 7's L, a list
 * that opens a record (Numbers' form).
 */
import { Suspense, createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { formatFrontTime, type StudioDocument } from '@katib/core'
import type { DeliverablesProfile, PreviewFrame } from '@katib/packs'
import { Bidi, autoDir, cn } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { splitBody } from '@/pages/editor/canvas/sync'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import type * as ReadLenses from '@/pages/editor/readLenses'
import type { Prompter, ViewChoiceId } from '@/pages/editor/readLenses'
import type { RehearsalActs } from '@/pages/editor/rehearsal/useRehearsal'
import type { RehearsalKind, RehearsalMove } from '@/pages/editor/teleprompterView'
import { useHelpLink } from '@/shared/helpLink'
import { CaptionsIcon, ChevronDownIcon, ChevronUpIcon } from '@/shared/icons'
import { PauseIcon, PlayTriangleIcon, RestartIcon, SettingsIcon } from '@/shared/onDemand/playerIcons'
import { ChoiceRow, OptionList, PhoneField, Stepper, SwitchRow } from '@/shared/phone/controls'
import { HistoryLayer } from '@/shared/phone/historyStack'
import { backTo, CLOSE_LABEL } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import { BarIconButton, TopBar } from '@/shared/phone/TopBar'
import { Tooltip } from '@/shared/Tooltip'
import { useWakeLock } from '@/shared/useWakeLock'
import { OpenToAll } from '@/shared/projectLimit'
import { toastFoot } from '@/shared/phone/toastFoot'
import { FullScreen } from './FullScreen'
import { MoreButton } from './MoreButton'
import './fullScreens.css'

/** Which full screen the document's More opened. */
export type PhoneLens = 'prompter' | 'preview' | 'sideBySide'

export interface LensScreenProps {
  lens: PhoneLens
  /** The section on screen as it opened: the Teleprompter starts there. */
  from: string | null
  /** The document's title: Side by side's Back names it. */
  documentTitle: string
  /** What the page resolved for the preview: the pack's profile, the ad's frame, the pace. */
  profile: DeliverablesProfile | null
  frame: PreviewFrame | null
  tempo: number
  /** The Teleprompter's timings are being rehearsed (ADR 0257 VD-8), or the read recorded
   *  (VD-9), and where that goes next. */
  rehearsing: boolean | RehearsalKind
  onRehearsal: (to: RehearsalMove) => void
  /** Several pages read one after another, in the page's place. */
  several?: ReadLenses.SeveralRead
  /** Back to the page, at the section handed where there is one (the one the read reached,
   *  or the ad's line tapped). */
  onDone: (sectionId: string | null) => void
}

/**
 * The desk's lenses, as their own chunk hands them (`readLenses.ts`). The phone's screens take
 * them from that module and import none of them, so the lenses stay one chunk that the desk and
 * a phone both fetch, and no chunk of their parts forms beside it (ADR 0129).
 */
type Lenses = typeof ReadLenses

const LensesContext = createContext<Lenses | null>(null)

function useLenses(): Lenses {
  const lenses = useContext(LensesContext)
  if (!lenses) throw new Error('A full screen is drawn only by `lensScreenOver`.')
  return lenses
}

/** The full screen More opened, drawn over the lenses the document's bar fetched with it. */
export function lensScreenOver(lenses: Lenses) {
  return function LensScreen(props: LensScreenProps) {
    return (
      <LensesContext.Provider value={lenses}>
        {props.lens === 'prompter' ? (
          <OpenToAll>
            <PrompterScreen {...props} />
          </OpenToAll>
        ) : props.lens === 'preview' ? (
          <OpenToAll>
            <PreviewScreen {...props} />
          </OpenToAll>
        ) : (
          <SideBySideScreen documentTitle={props.documentTitle} onLeave={() => props.onDone(null)} />
        )}
      </LensesContext.Provider>
    )
  }
}

/* ---- The Teleprompter (mocks 31 and 32) ------------------------------------------------ */

/**
 * How far a finger moves on the stage before it is a drag and not a tap: Android's touch slop
 * (`ViewConfiguration`, 8dp), the distance the platform itself waits for before it scrolls.
 */
const DRAG_SLOP_PX = 8

/**
 * The finger drives the read. A tap plays and pauses (Pages: "Tap the document to start
 * scrolling, and tap again to pause."; Teleprompter Pro's "Tap to Scroll"); a drag moves the
 * text and pauses it (Pages: "Swipe up"; Teleprompter Pro's "Dragging Stops Scrolling"):
 * `the-prompter-on-a-phone-and-a-tablet.md`, elements 3 and 4. The touch is passive, so the
 * text moves under the finger at once, and the tap is the stage's click, which the browser
 * does not send after a drag.
 */
function useFingerOnStage({ scrollRef, nothingToRead, pause, togglePlay }: Prompter): void {
  useEffect(() => {
    const scroller = scrollRef.current
    if (!scroller) return
    let from: number | null = null
    const onStart = (event: TouchEvent) => {
      from = event.touches[0]?.clientY ?? null
    }
    const onMove = (event: TouchEvent) => {
      const at = event.touches[0]?.clientY
      if (from === null || at === undefined || Math.abs(at - from) < DRAG_SLOP_PX) return
      from = null
      pause()
    }
    const onTap = () => togglePlay()
    scroller.addEventListener('touchstart', onStart, { passive: true })
    scroller.addEventListener('touchmove', onMove, { passive: true })
    scroller.addEventListener('click', onTap)
    return () => {
      scroller.removeEventListener('touchstart', onStart)
      scroller.removeEventListener('touchmove', onMove)
      scroller.removeEventListener('click', onTap)
    }
  }, [nothingToRead, scrollRef, pause, togglePlay])
}

/** A control at the foot: a 48px target named on hover and to a screen reader. */
function FootAct({
  label,
  onPress,
  disabled = false,
  className,
  children,
}: {
  label: string
  onPress: () => void
  disabled?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <Tooltip label={label}>
      <button type="button" className={cn('phone-prompter__act', className)} aria-label={label} disabled={disabled} onClick={onPress}>
        {children}
      </button>
    </Tooltip>
  )
}

function PrompterScreen({ from, several, rehearsing: asked, onRehearsal, onDone }: LensScreenProps) {
  const lenses = useLenses()
  const prompter = lenses.usePrompter(true, several)
  const {
    blocks,
    currentSection,
    playing,
    countdown,
    readingTheme,
    setSettingsOpen,
    settingsOpen,
    goToSection,
    nothingToRead,
    togglePlay,
    backToTop,
    jumpSection,
    stop,
    stops,
    of,
    playAvailability,
    elapsed,
    remaining,
  } = prompter
  // Rehearsing its timings, the bars are the rehearsal's own (`phoneRehearsal.tsx`), a tap pauses
  // its clock, and a drag moves the text and nothing else.
  const rehearsing = typeof asked === 'string' && !nothingToRead && asked
  const rehearsal = useRef<RehearsalActs | null>(null)
  const [onClock] = useState(() => ({ pause: () => {}, togglePlay: () => rehearsal.current?.pauseOrResume() }))
  useWakeLock()
  useFingerOnStage(rehearsing ? { ...prompter, ...onClock } : prompter)
  // Done leaves at the place the read reached (the record's step 6).
  const leave = () => onDone(blocks[currentSection]?.sectionId ?? null)
  // It opens at the section that was on screen (§6.17).
  const opened = useRef(false)
  useLayoutEffect(() => {
    if (opened.current || nothingToRead) return
    opened.current = true
    const index = blocks.findIndex((block) => block.sectionId === from)
    if (index > 0) goToSection(index)
  }, [blocks, from, goToSection, nothingToRead])
  // Playing, no bar (HIG: "Prioritize content by temporarily hiding toolbars"); a tap on the
  // text pauses and brings them back.
  const bars = !playing && countdown === null
  const title = blocks[several ? stops[stop]! : currentSection]?.header || (blocks.length > 0 ? 'Untitled section' : 'Teleprompter')
  const running = playing || countdown !== null
  return (
    <FullScreen label="Teleprompter" onLeave={leave} onEscape={rehearsing ? () => rehearsal.current?.close() : undefined} theme={readingTheme} className="phone-prompter">
      <lenses.PrompterStage prompter={prompter} phone />
      {rehearsing ? (
        <Suspense>
          <lenses.RehearsalBar prompter={prompter} onMove={onRehearsal} acts={rehearsal} record={rehearsing === 'record'} phone />
        </Suspense>
      ) : (
        <>
          <div className="phone-prompter__top" hidden={!bars}>
            <TopBar
              title={title}
              subtitle={blocks.length > 0 ? `${several ? '' : 'Section '}${Math.min(stop + 1, stops.length)} of ${stops.length}` : undefined}
              lead={
                <BarIconButton
                  label="Teleprompter settings"
                  icon={<SettingsIcon size={24} />}
                  expanded={settingsOpen}
                  haspopup="dialog"
                  onPress={() => setSettingsOpen(true)}
                />
              }
              primary={{ label: 'Done', onPress: leave }}
            />
          </div>
          <div ref={toastFoot} className="phone-prompter__foot" hidden={!bars}>
            <p className="phone-prompter__clock">
              {formatFrontTime(elapsed)} elapsed · {formatFrontTime(remaining)} left
            </p>
            <div className="phone-prompter__acts">
              <FootAct label="Restart" onPress={backToTop} className="phone-prompter__restart">
                <RestartIcon size={24} />
              </FootAct>
              <div className="phone-prompter__transport">
                <FootAct label={`Previous ${of}`} onPress={() => jumpSection(-1)} disabled={stop <= 0}>
                  <ChevronUpIcon size={24} />
                </FootAct>
                <Tooltip label={playAvailability.enabled ? (running ? 'Pause' : 'Play') : playAvailability.whyDisabled}>
                  <button
                    type="button"
                    className="phone-prompter__play"
                    aria-label={running ? 'Pause' : 'Play'}
                    aria-pressed={running}
                    aria-disabled={!playAvailability.enabled || undefined}
                    onClick={togglePlay}
                  >
                    {running ? <PauseIcon size={24} /> : <PlayTriangleIcon size={24} />}
                  </button>
                </Tooltip>
                <FootAct
                  label={`Next ${of}`}
                  onPress={() => jumpSection(1)}
                  disabled={nothingToRead || stop >= stops.length - 1}
                >
                  <ChevronDownIcon size={24} />
                </FootAct>
              </div>
            </div>
          </div>
        </>
      )}
      <PrompterSettings prompter={prompter} several={several !== undefined} rehearsing={!!rehearsing} onRehearse={onRehearsal} />
    </FullScreen>
  )
}

type PrompterChoice = 'ar' | 'en' | ViewChoiceId

/** The settings sheet (mock 32): the desk's rows in the desk's order and words. */
function PrompterSettings({ prompter, several, rehearsing, onRehearse }: { prompter: Prompter; several: boolean; rehearsing: boolean; onRehearse: (kind: RehearsalKind) => void }) {
  const [page, setPage] = useState<PrompterChoice | null>(null)
  const { PROMPTER_TYPE, SIZE_MAX_PT, SIZE_MIN_PT, VIEW_CHOICES, stepSizePt } = useLenses()
  const p = prompter
  // What each choice's page shows: a language's font, or one of the view options.
  const pageOf = (choice: PrompterChoice): { title: string; legend: string; options: readonly { id: string; label: string }[]; value: string; set: (id: string) => void } => {
    if (choice === 'ar' || choice === 'en') {
      const { label, faces } = PROMPTER_TYPE.find(({ id }) => id === choice)!
      return { title: 'Font', legend: `${label} font`, options: faces, value: p.type[choice].face.id, set: (face) => p.setType(choice, { face }) }
    }
    const row = VIEW_CHOICES.find(({ id }) => id === choice)!
    return {
      title: row.label,
      legend: 'legend' in row ? row.legend : row.label,
      options: row.options,
      value: p.view[choice],
      set: (id) => p.setView((was) => ({ ...was, [choice]: id })),
    }
  }
  const choiceRow = (choice: PrompterChoice) => {
    const { title, options, value } = pageOf(choice)
    return <ChoiceRow key={choice} label={title} answer={options.find((option) => option.id === value)?.label ?? ''} onPress={() => setPage(choice)} />
  }
  const switchRow = (label: string, id: 'showCue' | 'focusMode' | 'countdownEnabled' | 'mirrored') => (
    <SwitchRow label={label} checked={p.view[id]} onChange={(on) => p.setView((was) => ({ ...was, [id]: on }))} />
  )
  const close = () => {
    setPage(null)
    p.setSettingsOpen(false)
  }
  const shown = page ? pageOf(page) : null
  return (
    <>
      <Sheet
        open={p.settingsOpen}
        onClose={close}
        title={shown ? shown.title : 'Teleprompter settings'}
        modal
        heights={['medium', 'large']}
        close={{ label: CLOSE_LABEL }}
        back={shown ? { accessibleName: backTo('Teleprompter settings'), onBack: () => setPage(null) } : undefined}
        className="phone-full-sheet"
      >
        {shown ? (
          <OptionList
            key={page}
            legend={shown.legend}
            options={shown.options}
            value={shown.value}
            onChoose={(id, how) => {
              shown.set(id)
              if (how === 'tap') setPage(null)
            }}
          />
        ) : (
          <>
            {rehearsing || several ? null : (
              <ListGroup>
                {(['rehearse', 'record'] as const).map((kind) => (
                  <ListRow
                    key={kind}
                    title={kind === 'record' ? 'Record the read' : 'Rehearse timings'}
                    tone="act"
                    disabled={!p.playAvailability.enabled}
                    reason={p.playAvailability.whyDisabled}
                    onPress={() => {
                      close()
                      onRehearse(kind)
                    }}
                  />
                ))}
              </ListGroup>
            )}
            {PROMPTER_TYPE.map(({ id, label }) => {
              const { size } = p.type[id]
              return (
                <ListGroup key={id} heading={label}>
                  {choiceRow(id)}
                  <ListRow
                    title="Size"
                    trailing={
                      <Stepper
                        value={`${size} pt`}
                        decrementLabel={`Decrease ${label} type size`}
                        incrementLabel={`Increase ${label} type size`}
                        canDecrement={size > SIZE_MIN_PT}
                        canIncrement={size < SIZE_MAX_PT}
                        onDecrement={() => p.setType(id, { size: stepSizePt(size, -1) })}
                        onIncrement={() => p.setType(id, { size: stepSizePt(size, 1) })}
                      />
                    }
                  />
                </ListGroup>
              )
            })}
            <ListGroup
              footer={
                rehearsing ? null : <>
                  <span className="phone-full__note">{p.readoutText}</span>
                  {p.basis?.caution ? (
                    <button type="button" className="ed-link phone-full__note" onClick={p.requestPaceFocus}>
                      Measured Arabic reads slower — set your own pace
                    </button>
                  ) : null}
                </>
              }
            >
              {/* A script that stands still has no reading line, countdown or speed. */}
              {rehearsing ? null : (
                <>
                  {switchRow('Cue line', 'showCue')}
                  {switchRow('Focus current line', 'focusMode')}
                  {switchRow('Countdown before play', 'countdownEnabled')}
                </>
              )}
              {switchRow('Mirror', 'mirrored')}
              {/* A phone's column is its screen's width, so Column width is left out. */}
              {p.choices.map(({ id }) => (id === 'measureId' || (rehearsing && id === 'speedId') ? null : choiceRow(id)))}
            </ListGroup>
          </>
        )}
      </Sheet>
      {/* A page inside the sheet holds its own entry, so the system's Back leaves it first. */}
      {p.settingsOpen && page ? <HistoryLayer onBack={() => setPage(null)} /> : null}
    </>
  )
}

/* ---- Preview (mock 33) ------------------------------------------------------------------ */

function PreviewScreen({ profile, frame, tempo, onDone }: LensScreenProps) {
  const { activeDocument, activeProject, activeFormat } = useStudio()
  const lenses = useLenses()
  const video = activeFormat?.aspectRatio !== undefined
  // The frame's name (§6.18): "Video" for a video's player, the ad frame's own label else.
  const title = video ? 'Video' : (frame?.label ?? 'Preview')
  const done = () => onDone(null)
  return (
    <FullScreen label={title} onLeave={done} className="phone-full-screen--plain phone-preview">
      <TopBar title={title} primary={{ label: 'Done', onPress: done }} />
      {!activeDocument ? null : video ? (
        <VideoPreview document={activeDocument} profile={profile} tempo={tempo} onPick={onDone} />
      ) : frame ? (
        <div className="phone-preview__card">
          <lenses.AdCard document={activeDocument} project={activeProject} frame={frame} onPick={onDone} />
          {[frame.note, frame.noteSource].map((note) => note && <p key={note} className="w-note phone-preview__note">{note}</p>)}
        </div>
      ) : null}
    </FullScreen>
  )
}

type PreviewChoice = 'frame' | 'language'

function VideoPreview({
  document,
  profile,
  tempo,
  onPick,
}: {
  document: StudioDocument
  profile: DeliverablesProfile | null
  tempo: number
  onPick: (sectionId: string) => void
}) {
  const { activeProject, activeFormat } = useStudio()
  const { usePreview, PreviewStage, NOTHING_TO_PREVIEW, LAYER_LABEL } = useLenses()
  const preview = usePreview({ document, project: activeProject, format: activeFormat, profile, tempo })
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [page, setPage] = useState<PreviewChoice | null>(null)
  const {
    currentSeconds,
    totalSeconds,
    playing,
    setPlaying,
    chapters,
    available,
    visible,
    toggleLayer,
    onScrub,
    gearLayers,
    showScriptText,
    setShowScriptText,
    canPickFrame,
    frameKind,
    setFrameKind,
    translations,
    languageId,
    setLanguageId,
  } = preview
  if (!(totalSeconds > 0)) return <p className="phone-window__empty">{NOTHING_TO_PREVIEW}</p>

  // The section the playhead is in: its row is marked, as the scrubber's played part ends in it.
  const lastIndex = chapters.length - 1
  const current = chapters.findIndex(
    (chapter, index) =>
      currentSeconds >= chapter.startSeconds &&
      (index === lastIndex || currentSeconds < chapter.startSeconds + chapter.durationSeconds),
  )
  const frameOptions = [
    { id: 'auto', label: 'Auto (follow script)' },
    ...(profile?.footageTypes ?? []).map((option) => ({ id: option.id, label: option.label })),
  ]
  const languageOptions = [
    { id: '', label: 'Original (the script)' },
    ...translations.map((item) => ({ id: item.id, label: item.language.trim() || 'Untitled language' })),
  ]
  const close = () => {
    setPage(null)
    setSettingsOpen(false)
  }
  const pageTitle = page === 'frame' ? 'Frame' : page === 'language' ? 'Language' : 'Preview settings'
  return (
    <>
      <PreviewStage preview={preview} onPick={onPick} sizeClass="phone" />
      <div className="phone-preview__player">
        {/* The scrubber: a gap at each section's start (§6.18), the played part in the accent,
            over the desk's own slider, which the finger drags and a screen reader reads. */}
        <div className="phone-preview__scrub">
          <span className="phone-preview__track" aria-hidden="true">
            {chapters.map((chapter) => {
              const into = chapter.durationSeconds > 0 ? (currentSeconds - chapter.startSeconds) / chapter.durationSeconds : 0
              return (
                <span key={chapter.sectionId} className="phone-preview__segment" style={{ flexGrow: Math.max(1, chapter.durationSeconds) }}>
                  <span className="phone-preview__played" style={{ inlineSize: `${Math.min(1, Math.max(0, into)) * 100}%` }} />
                </span>
              )
            })}
          </span>
          <input
            type="range"
            className="phone-preview__seek"
            min={0}
            max={totalSeconds}
            step={1}
            value={Math.min(currentSeconds, totalSeconds)}
            aria-label="Seek through the preview"
            aria-valuetext={`${formatFrontTime(currentSeconds)} of ${formatFrontTime(totalSeconds)} (estimated)`}
            onChange={(event) => onScrub(Number(event.target.value) / totalSeconds)}
          />
        </div>
        <div className="phone-preview__controls">
          <Tooltip label={playing ? 'Pause' : 'Play'}>
            <button
              type="button"
              className="phone-preview__act"
              aria-label={playing ? 'Pause' : 'Play'}
              aria-pressed={playing}
              onClick={() => setPlaying((on) => !on)}
            >
              {playing ? <PauseIcon size={24} /> : <PlayTriangleIcon size={24} />}
            </button>
          </Tooltip>
          <span className="w-stamp phone-preview__time">
            {formatFrontTime(currentSeconds)} / {formatFrontTime(totalSeconds)}
          </span>
          {available.captions ? (
            <Tooltip label="Captions">
              <button
                type="button"
                className="phone-preview__act"
                aria-label="Captions"
                aria-pressed={visible.captions}
                onClick={() => toggleLayer('captions')}
              >
                <CaptionsIcon size={24} />
              </button>
            </Tooltip>
          ) : null}
          <Tooltip label="Preview settings">
            <button
              type="button"
              className="phone-preview__act"
              aria-label="Preview settings"
              aria-expanded={settingsOpen}
              aria-haspopup="dialog"
              onClick={() => setSettingsOpen(true)}
            >
              <SettingsIcon size={24} />
            </button>
          </Tooltip>
        </div>
      </div>
      <ListGroup heading="Sections">
        {chapters.map((chapter, index) => (
          <ListRow
            key={chapter.sectionId}
            title={chapter.label}
            value={formatFrontTime(chapter.startSeconds)}
            current={index === current}
            onPress={() => onScrub(chapter.startSeconds / totalSeconds)}
          />
        ))}
      </ListGroup>
      <Sheet
        open={settingsOpen}
        onClose={close}
        title={pageTitle}
        modal
        heights={['medium', 'large']}
        close={{ label: CLOSE_LABEL }}
        back={page ? { accessibleName: backTo('Preview settings'), onBack: () => setPage(null) } : undefined}
        className="phone-full-sheet"
      >
        {page === 'frame' ? (
          <OptionList
            key="frame"
            legend="Frame"
            options={frameOptions}
            value={frameKind}
            onChoose={(id, how) => {
              setFrameKind(id)
              if (how === 'tap') setPage(null)
            }}
          />
        ) : page === 'language' ? (
          <OptionList
            key="language"
            legend="Language"
            options={languageOptions}
            value={languageId ?? ''}
            onChoose={(id, how) => {
              setLanguageId(id || null)
              if (how === 'tap') setPage(null)
            }}
          />
        ) : (
          <>
            <ListGroup>
              {gearLayers.map((layer) => (
                <SwitchRow key={layer} label={LAYER_LABEL[layer]} checked={visible[layer]} onChange={() => toggleLayer(layer)} />
              ))}
              <SwitchRow label="Script text" checked={showScriptText} onChange={setShowScriptText} />
            </ListGroup>
            {canPickFrame || translations.length > 0 ? (
              <ListGroup>
                {canPickFrame ? (
                  <ChoiceRow
                    label="Frame"
                    answer={frameOptions.find((option) => option.id === frameKind)?.label ?? ''}
                    onPress={() => setPage('frame')}
                  />
                ) : null}
                {translations.length > 0 ? (
                  <ChoiceRow
                    label="Language"
                    answer={languageOptions.find((option) => option.id === (languageId ?? ''))?.label ?? ''}
                    onPress={() => setPage('language')}
                  />
                ) : null}
              </ListGroup>
            ) : null}
          </>
        )}
      </Sheet>
      {settingsOpen && page ? <HistoryLayer onBack={() => setPage(null)} /> : null}
    </>
  )
}

/* ---- Side by side (mocks 72 and 72b) --------------------------------------------------- */

/** An alternative's words in one part, as one line of text for its row. */
function partText(sections: readonly { body: string }[]): string {
  return sections
    .map((section) => section.body.replace(/\s+/g, ' ').trim())
    .filter((text) => text !== '')
    .join(' ')
}

/**
 * The rows whose second line takes two lines because its words need them: 64 for one, 88 for
 * two (§6.19), measured on the screen as the option list measures its help. `ids` names the
 * list's rows in their order.
 */
function useTwoLineRows(ids: readonly string[]): { tall: ReadonlySet<string>; listRef: (element: HTMLElement | null) => void } {
  const [list, setList] = useState<HTMLElement | null>(null)
  const [tall, setTall] = useState<ReadonlySet<string>>(() => new Set())
  const key = ids.join('|')
  useLayoutEffect(() => {
    if (!list) return
    const measure = () => {
      const next = new Set<string>()
      list.querySelectorAll<HTMLElement>('.phone-sbs__row .phone-item__line2').forEach((line, index) => {
        const id = ids[index]
        if (id === undefined) return
        // A line already let to wrap is two lines tall when it needs them; a line kept to one
        // is cut short when it needs two.
        const wraps = line.classList.contains('phone-item__line2--wraps')
        const lineHeight = Number.parseFloat(getComputedStyle(line).lineHeight) || 20
        if (wraps ? line.getBoundingClientRect().height > lineHeight * 1.5 : line.scrollWidth > line.clientWidth + 1) next.add(id)
      })
      setTall((was) => (was.size === next.size && [...next].every((id) => was.has(id)) ? was : next))
    }
    measure()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null
    observer?.observe(list)
    return () => observer?.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `key` stands for `ids`
  }, [list, key])
  return { tall, listRef: setList }
}

function SideBySideScreen({ documentTitle, onLeave }: { documentTitle: string; onLeave: () => void }) {
  const { useSideBySide, reasonFor } = useLenses()
  const { ready, liveId, reasons, columns, rows, sectionsIn, asideTitles, putInHandoff, setDocumentReason } = useSideBySide()
  const openHelp = useHelpLink()
  const [openId, setOpenId] = useState<string | null>(null)
  const help: MenuBarItem[] = [{ kind: 'action', id: 'help.home', label: 'Studio help', run: () => openHelp?.('craft') }]
  const nameOf = (column: { title: string }) => column.title.trim() || 'Untitled'
  // The parts any alternative has written, each with its alternatives' words.
  const parts = rows
    .map((row) => ({
      row,
      entries: columns
        .map((column) => ({ column, text: partText(sectionsIn(column.id, row)) }))
        .filter((entry) => entry.text !== ''),
    }))
    .filter((part) => part.entries.length > 0)
  const rowIds = parts.flatMap((part) => part.entries.map((entry) => `${part.row.key}:${entry.column.id}:${entry.text.length}`))
  const { tall, listRef } = useTwoLineRows(rowIds)
  const open = openId === null ? null : (columns.find((column) => column.id === openId) ?? null)

  return (
    <FullScreen
      label="Side by side"
      onLeave={onLeave}
      onEscape={open ? () => setOpenId(null) : undefined}
      className="phone-full-screen--plain phone-sbs"
    >
      {open ? (
        <>
          <TopBar
            title={nameOf(open)}
            back={{ accessibleName: backTo('Side by side'), onBack: () => setOpenId(null) }}
            actions={<MoreButton items={help} />}
          />
          <div className="phone-sbs__alternative">
            {rows.map((row) => {
              const sections = sectionsIn(open.id, row)
              if (sections.length === 0) return null
              return (
                <section className="phone-sbs__part" key={row.key}>
                  <h2 className="phone-sbs__part-name">{row.label}</h2>
                  {sections.map((section) => {
                    const sectionTitle = section.title.trim()
                    return (
                      <div key={section.id}>
                        {/* The section's own title where it says more than its part's name. */}
                        {sectionTitle && sectionTitle.toLowerCase() !== row.label.toLowerCase() ? (
                          <h3 className="phone-sbs__section-title" {...autoDir(sectionTitle)}>
                            {sectionTitle}
                          </h3>
                        ) : null}
                        {splitBody(section.body)
                          .filter((chunk) => chunk.text.trim() !== '')
                          .map((chunk, index) => (
                            <p className="phone-sbs__para" key={index} {...autoDir(chunk.text)}>
                              {chunk.text}
                            </p>
                          ))}
                      </div>
                    )
                  })}
                </section>
              )
            })}
            <div className="phone-sbs__why">
              <PhoneField
                label="Why this one"
                value={reasonFor(reasons, open.id)}
                onChange={(value) => setDocumentReason(open.id, value)}
                enterKeyHint="done"
              />
            </div>
          </div>
          <HistoryLayer onBack={() => setOpenId(null)} />
        </>
      ) : (
        <>
          <TopBar
            title="Side by side"
            back={{ accessibleName: backTo(documentTitle), onBack: onLeave }}
            actions={<MoreButton items={help} />}
          />
          {ready ? (
            <div ref={listRef}>
              <section className="phone-group">
                <h2 className="phone-group__heading">In the hand-off</h2>
                <OptionList
                  legend="In the hand-off"
                  options={columns.map((column) => ({ id: column.id, label: nameOf(column) }))}
                  value={liveId}
                  onChoose={(id) => putInHandoff(id)}
                />
                {asideTitles.length > 0 ? (
                  <p className="phone-group__footer">
                    Set aside: <Bidi>{asideTitles.join(', ')}</Bidi>.
                  </p>
                ) : null}
              </section>
              {parts.map(({ row, entries }) => (
                <ListGroup key={row.key} heading={row.label}>
                  {entries.map(({ column, text }) => {
                    const id = `${row.key}:${column.id}:${text.length}`
                    return (
                      <ListRow
                        key={column.id}
                        className="phone-sbs__row"
                        title={nameOf(column)}
                        detail={text}
                        detailWraps={tall.has(id)}
                        chevron
                        onPress={() => setOpenId(column.id)}
                      />
                    )
                  })}
                </ListGroup>
              ))}
            </div>
          ) : null}
        </>
      )}
    </FullScreen>
  )
}
