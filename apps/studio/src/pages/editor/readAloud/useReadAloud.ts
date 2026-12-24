/**
 * Read Aloud's controls, whichever bar draws them (VD-7, ADR 0257): the desk's
 * (`ReadAloudBar.tsx`) and the phone's (`pages/phone/phoneReadAloud.tsx`) share this, so the two
 * cannot read, pause or say what is missing in different ways.
 */
import { useEffect, useRef, useState, type RefObject } from 'react'
import { guideSaidIn, type PassageLanguage } from '@katib/core'
import type { EditorView } from 'prosemirror-view'
import { scriptVarietyOf } from '@katib/packs'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useSpokenGuide } from '../spokenGuide'
import { NOT_YET, Reader, type ReaderOptions, type ReaderState } from './reader'
import { SETTINGS_KEY, chosenVoice, parseSettings, voiceName, voicesFor, type ReadAloudSettings } from './voices'

export const READ_ALOUD_LABEL = 'Read Aloud'
export const READ_ALOUD_SETTINGS_LABEL = 'Read Aloud settings'
export const READING_SPEED_LABEL = 'Reading speed'
export const VOICE_LABEL: Record<PassageLanguage, string> = { ar: 'Arabic voice', en: 'English voice' }
const LANGUAGE: Record<PassageLanguage, string> = { ar: 'Arabic', en: 'English' }

/** What the open bar needs of the page. */
export interface ReadAloudProps {
  page: RefObject<{ view: RefObject<EditorView | null> } | null>
  /** A Format whose headings are words to read. */
  titles: boolean
  onClose: () => void
}

export interface ReadAloudControls {
  state: ReaderState
  /** Why something is not read, or null. */
  note: string | null
  playOrPause: () => void
  back: () => void
  on: () => void
  settings: ReadAloudSettings
  setSpeed: (speed: number) => void
  setVoice: (language: PassageLanguage, uri: string) => void
  /** Each language of the writing that has voices here, with them and the one in use. */
  voiceChoices: { language: PassageLanguage; options: { id: string; label: string }[]; value: string }[]
}

function noteOf({ ready, languages, missing, failed }: ReaderState): string | null {
  if (!ready) return null
  if (languages.length === 0) return 'No words to read.'
  const first = missing[0]
  if (first && missing.length === languages.length) return `No ${LANGUAGE[first]} voice on this device.`
  if (first) return `No ${LANGUAGE[first]} voice on this device, so the ${LANGUAGE[first]} is not read.`
  return failed ? 'This voice did not play.' : null
}

export function useReadAloud(
  { page, titles, onClose }: ReadAloudProps,
  { fromScreen = false, room }: { fromScreen?: boolean; room: ReaderOptions['room'] },
): ReadAloudControls {
  const { viewState } = useStudioStorage()
  const [settings, setSettings] = useState(() => {
    try {
      return parseSettings(viewState.get(SETTINGS_KEY))
    } catch {
      return parseSettings(null)
    }
  })
  const [state, setState] = useState(NOT_YET)
  const [reader, setReader] = useState<Reader | null>(null)
  // Read as it stands when each stretch is cut, so a respelling written while it reads is heard.
  const spoken = useSpokenGuide()
  const guide = useRef(spoken)
  guide.current = spoken
  const variety = useRef<string>(undefined)
  variety.current = scriptVarietyOf(useStudio().projectLanguage)
  const opened = useRef({ page, titles, onClose, fromScreen, room, settings })
  useEffect(() => {
    const { page: open, onClose: close, ...rest } = opened.current
    const view = open.current?.view.current
    if (!view) return
    const made = new Reader({
      ...rest,
      view,
      speakAs: (text, language) => guideSaidIn(text, language, guide.current),
      variety: () => variety.current,
      onState: setState,
      onGone: close,
    })
    setReader(made)
    return () => made.close()
  }, [])

  // A slider moves through many speeds on its way: the voice starts again at the one it stops on.
  useEffect(() => {
    if (!reader) return
    const timer = window.setTimeout(() => reader.set(settings), 150)
    return () => window.clearTimeout(timer)
  }, [reader, settings])

  const keep = (next: ReadAloudSettings) => {
    setSettings(next)
    try {
      viewState.set(SETTINGS_KEY, JSON.stringify(next))
    } catch {
      // Storage out of reach: the choice holds while the controls are open.
    }
  }
  const voices = reader?.allVoices() ?? []
  return {
    state,
    note: noteOf(state),
    playOrPause: () => (state.playing ? reader?.pause() : reader?.play()),
    back: () => reader?.go(-1),
    on: () => reader?.go(1),
    settings,
    setSpeed: (speed) => keep({ ...settings, speed }),
    setVoice: (language, uri) => keep({ ...settings, voices: { ...settings.voices, [language]: uri } }),
    voiceChoices: state.languages.flatMap((language) => {
      const options = voicesFor(voices, language).map((voice) => ({ id: voice.voiceURI, label: voiceName(voice) }))
      const chosen = chosenVoice(voices, language, settings, variety.current)
      return chosen ? [{ language, options, value: chosen.voiceURI }] : []
    }),
  }
}
