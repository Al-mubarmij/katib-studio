/**
 * READ ALOUD, ON A PHONE (VD-7, ADR 0257; ADR 0247): the document stays open and the controls
 * stand at its foot, in the thumb's reach, where a finding's bar stands (`reviewSheet.tsx`). Word's
 * phone app does the same: Read Aloud in the document's menu, its controls over the document. The
 * gear opens the settings as a sheet; each language's voices are a page inside it, as the
 * Teleprompter's choices are. The browser's Back closes the bar.
 *
 * It starts at the caret where that is on screen, else at the first words on screen. A browser on
 * iOS may need a press before it speaks: the bar then waits with Play (`editor/readAloud/reader.ts`).
 *
 * Fetched the first time a phone opens Read Aloud (ADR 0129's budget).
 *
 * Precedent: `reference/patterns/hearing-the-writing-read-aloud.md`, at the page's foot as
 * `reference/patterns/a-finding-at-the-pages-foot.md`; its settings as
 * `reference/patterns/the-prompter-on-a-phone-and-a-tablet.md`'s.
 */
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import type { PassageLanguage } from '@katib/core'
import {
  READING_SPEED_LABEL,
  READ_ALOUD_LABEL,
  READ_ALOUD_SETTINGS_LABEL,
  VOICE_LABEL,
  useReadAloud,
  type ReadAloudProps,
} from '@/pages/editor/readAloud/useReadAloud'
import { SPEED } from '@/pages/editor/readAloud/voices'
import '@/pages/editor/readAloud/readAloud.css'
import { ChevronDownIcon, ChevronUpIcon, CloseIcon } from '@/shared/icons'
import { PauseIcon, PlayTriangleIcon, SettingsIcon } from '@/shared/onDemand/playerIcons'
import { ChoiceRow, OptionList } from '@/shared/phone/controls'
import { HistoryLayer } from '@/shared/phone/historyStack'
import { CLOSE_LABEL, backTo } from '@/shared/phone/phoneWords'
import { ListGroup } from '@/shared/phone/rows'
import { Sheet } from '@/shared/phone/Sheet'
import { Tooltip } from '@/shared/Tooltip'
import { toastFoot } from '@/shared/phone/toastFoot'
import './phoneReadAloud.css'

function Act({ label, off = false, expanded, onPress, children }: { label: string; off?: boolean; expanded?: boolean; onPress: () => void; children: ReactNode }) {
  return (
    <Tooltip label={label}>
      <button type="button" className="phone-read-aloud__act" aria-label={label} aria-disabled={off || undefined} aria-expanded={expanded} onClick={onPress}>
        {children}
      </button>
    </Tooltip>
  )
}

export function PhoneReadAloud(props: ReadAloudProps) {
  const { onClose } = props
  const barRef = useRef<HTMLDivElement | null>(null)
  const foot = useCallback((bar: HTMLDivElement | null) => {
    barRef.current = bar
    return toastFoot(bar)
  }, [])
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [page, setPage] = useState<PassageLanguage | null>(null)
  // The writing's room: between the document's bar and this one.
  const room = useCallback(() => {
    const head = document.querySelector('.phone-document-bar')?.getBoundingClientRect().bottom ?? 0
    return { top: Math.max(0, head) + 8, bottom: (barRef.current?.getBoundingClientRect().top ?? window.innerHeight) - 8 }
  }, [])
  const { state, note, playOrPause, back, on, settings, setSpeed, setVoice, voiceChoices } = useReadAloud(props, { fromScreen: true, room })

  // The page's last words scroll clear of the bar.
  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('data-read-aloud', '')
    return () => root.removeAttribute('data-read-aloud')
  }, [])

  const choice = voiceChoices.find(({ language }) => language === page)
  const closeSettings = () => {
    setPage(null)
    setSettingsOpen(false)
  }
  return (
    <>
      <HistoryLayer onBack={onClose} />
      <div ref={foot} className="phone-read-aloud" role="group" aria-label={READ_ALOUD_LABEL}>
        <p className="phone-read-aloud__note" role="status">
          {note}
        </p>
        <div className="phone-read-aloud__acts">
          <Act label={READ_ALOUD_SETTINGS_LABEL} expanded={settingsOpen} onPress={() => setSettingsOpen(true)}>
            <SettingsIcon size={24} />
          </Act>
          <Act label="Previous section" off={!state.canGoBack} onPress={back}>
            <ChevronUpIcon size={24} />
          </Act>
          <Act label={state.playing ? 'Pause' : 'Play'} off={!state.canRead} onPress={playOrPause}>
            {state.playing ? <PauseIcon size={24} /> : <PlayTriangleIcon size={24} />}
          </Act>
          <Act label="Next section" off={!state.canGoOn} onPress={on}>
            <ChevronDownIcon size={24} />
          </Act>
          <Act label={CLOSE_LABEL} onPress={onClose}>
            <CloseIcon size={24} />
          </Act>
        </div>
      </div>
      <Sheet
        open={settingsOpen}
        onClose={closeSettings}
        title={choice ? VOICE_LABEL[choice.language] : READ_ALOUD_SETTINGS_LABEL}
        modal
        heights={['medium', 'large']}
        close={{ label: CLOSE_LABEL }}
        back={choice ? { accessibleName: backTo(READ_ALOUD_SETTINGS_LABEL), onBack: () => setPage(null) } : undefined}
        className="phone-full-sheet"
      >
        {choice ? (
          <OptionList
            legend={VOICE_LABEL[choice.language]}
            options={choice.options}
            value={choice.value}
            onChoose={(uri, how) => {
              setVoice(choice.language, uri)
              if (how === 'tap') setPage(null)
            }}
          />
        ) : (
          <ListGroup>
            <li className="phone-item phone-item--1">
              <label className="phone-read-aloud__speed">
                <span>{READING_SPEED_LABEL}</span>
                <input
                  type="range"
                  min={SPEED.least}
                  max={SPEED.most}
                  step={SPEED.step}
                  value={settings.speed}
                  aria-valuetext={`${settings.speed}×`}
                  onChange={(event) => setSpeed(Number(event.target.value))}
                />
              </label>
            </li>
            {voiceChoices.map(({ language, options, value }) => (
              <ChoiceRow
                key={language}
                label={VOICE_LABEL[language]}
                answer={options.find((option) => option.id === value)?.label ?? ''}
                onPress={() => setPage(language)}
              />
            ))}
          </ListGroup>
        )}
      </Sheet>
      {settingsOpen && choice ? <HistoryLayer onBack={() => setPage(null)} /> : null}
    </>
  )
}
