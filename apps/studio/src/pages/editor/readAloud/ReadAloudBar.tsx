/**
 * READ ALOUD, ON THE DESK (VD-7, ADR 0257): Word's controls (Previous, Play or Pause, Next, the
 * settings gear, close) docked between the toolbar and the page, in the Find bar's place, while a
 * voice reads the writing and the word it is on is marked on the page (`reader.ts`). What cannot be
 * read is said here, in place. The page under it stays editable (ADR 0003), so opening this moves
 * no caret, and Escape closes it from the writing as it closes Find.
 *
 * Fetched the first time Read Aloud opens (ADR 0129's budget).
 *
 * Precedent: `reference/patterns/hearing-the-writing-read-aloud.md` (Word's Read Aloud), docked
 * as `FindReplaceBar.tsx` is.
 */
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { answerKey, keyAnswered } from '@/shared/answeredKeys'
import { ChevronDownIcon, ChevronUpIcon, CloseSmallIcon, PauseIcon, PlayTriangleIcon, SettingsIcon } from '@/shared/icons'
import { Tooltip } from '@/shared/Tooltip'
import {
  READING_SPEED_LABEL,
  READ_ALOUD_LABEL,
  READ_ALOUD_SETTINGS_LABEL,
  VOICE_LABEL,
  useReadAloud,
  type ReadAloudProps,
} from './useReadAloud'
import { SPEED } from './voices'
import './readAloud.css'

const PhoneReadAloud = lazy(() => import('@/pages/phone/phoneReadAloud').then((m) => ({ default: m.PhoneReadAloud })))

/** The bar for this screen: the phone's own at the page's foot, or the desk's below. */
export default function ReadAloudBar({ phone, ...props }: ReadAloudProps & { phone: boolean }) {
  return phone ? (
    <Suspense>
      <PhoneReadAloud {...props} />
    </Suspense>
  ) : (
    <DeskReadAloud {...props} />
  )
}

function DeskReadAloud(props: ReadAloudProps) {
  const { onClose } = props
  const barRef = useRef<HTMLDivElement>(null)
  const settingsRef = useRef<HTMLSpanElement>(null)
  const gearRef = useRef<HTMLButtonElement>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  // The writing's room: under this bar, down to the foot of its own scrolling pane.
  const room = useCallback(() => {
    const pane = barRef.current?.parentElement?.querySelector('.ed-ms-scroll')?.getBoundingClientRect()
    return { top: (pane?.top ?? 0) + 8, bottom: Math.min(pane?.bottom ?? window.innerHeight, window.innerHeight) - 8 }
  }, [])
  const { state, note, playOrPause, back, on, settings, setSpeed, setVoice, voiceChoices } = useReadAloud(props, { room })

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || keyAnswered(event)) return
      answerKey(event)
      if (settingsOpen) {
        setSettingsOpen(false)
        gearRef.current?.focus()
      } else onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose, settingsOpen])
  useEffect(() => {
    if (!settingsOpen) return
    const onPress = (event: PointerEvent) => {
      if (!settingsRef.current?.contains(event.target as Node)) setSettingsOpen(false)
    }
    document.addEventListener('pointerdown', onPress)
    return () => document.removeEventListener('pointerdown', onPress)
  }, [settingsOpen])

  const play = state.playing ? 'Pause' : 'Play'
  return (
    <div ref={barRef} className="ed-find ed-read-aloud" role="group" aria-label={READ_ALOUD_LABEL}>
      <Tooltip label="Previous section">
        <button type="button" className="ed-find-btn" aria-label="Previous section" aria-disabled={!state.canGoBack || undefined} onClick={back}>
          <ChevronUpIcon />
        </button>
      </Tooltip>
      <Tooltip label={play}>
        <button type="button" className="ed-find-btn" aria-label={play} aria-disabled={!state.canRead || undefined} onClick={playOrPause}>
          {state.playing ? <PauseIcon /> : <PlayTriangleIcon />}
        </button>
      </Tooltip>
      <Tooltip label="Next section">
        <button type="button" className="ed-find-btn" aria-label="Next section" aria-disabled={!state.canGoOn || undefined} onClick={on}>
          <ChevronDownIcon />
        </button>
      </Tooltip>
      <p className="ed-read-aloud__note" role="status">
        {note}
      </p>
      <span className="ed-gear" ref={settingsRef}>
        <Tooltip label={READ_ALOUD_SETTINGS_LABEL}>
          <button
            ref={gearRef}
            type="button"
            className="ed-find-btn"
            aria-label={READ_ALOUD_SETTINGS_LABEL}
            aria-expanded={settingsOpen}
            onClick={() => setSettingsOpen((open) => !open)}
          >
            <SettingsIcon />
          </button>
        </Tooltip>
        {settingsOpen ? (
          <div className="ed-gear__card" role="group" aria-label={READ_ALOUD_SETTINGS_LABEL}>
            <label className="ed-gear__row">
              <span className="w-label">{READING_SPEED_LABEL}</span>
              <input
                type="range"
                className="ed-read-aloud__speed"
                min={SPEED.least}
                max={SPEED.most}
                step={SPEED.step}
                value={settings.speed}
                aria-valuetext={`${settings.speed}×`}
                onChange={(event) => setSpeed(Number(event.target.value))}
              />
            </label>
            {voiceChoices.map(({ language, options, value }) => (
              <label key={language} className="ed-gear__row">
                <span className="w-label">{VOICE_LABEL[language]}</span>
                <select className="ed-control ed-read-aloud__voice" value={value} onChange={(event) => setVoice(language, event.target.value)}>
                  {options.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        ) : null}
      </span>
      <Tooltip label="Close">
        <button type="button" className="ed-find-btn" aria-label="Close" onClick={onClose}>
          <CloseSmallIcon />
        </button>
      </Tooltip>
    </div>
  )
}
