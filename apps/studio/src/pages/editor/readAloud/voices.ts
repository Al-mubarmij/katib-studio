/**
 * THE DEVICE'S VOICES FOR READ ALOUD (VD-7, ADR 0257).
 *
 * ONLY A VOICE ON THE DEVICE IS EVER USED OR LISTED. A browser may add voices that send the words
 * to a server (`localService` false). The studio says that without an account the writing stays on
 * the writer's device, so those are left out, and a language that has no other voice has none.
 *
 * What is remembered (the speed, and a voice for each language) is kept by this browser as the
 * editor's layout is, never in the project.
 */
import type { PassageLanguage } from '@katib/core'
import { regionalArabic } from '@katib/packs'

export interface ReadAloudSettings {
  /** 1 is the voice's own pace. */
  speed: number
  /** The voice the writer chose for a language, by its `voiceURI`. */
  voices: Partial<Record<PassageLanguage, string>>
}

export const SPEED = { least: 0.5, most: 2, step: 0.1 } as const
export const SETTINGS_KEY = 'katib.editor.readAloud'
const AS_THEY_COME: ReadAloudSettings = { speed: 1, voices: {} }

export function parseSettings(raw: string | null): ReadAloudSettings {
  try {
    const parsed = JSON.parse(raw ?? 'null') as { speed?: unknown; voices?: Record<string, unknown> } | null
    const speed = typeof parsed?.speed === 'number' && parsed.speed >= SPEED.least && parsed.speed <= SPEED.most ? parsed.speed : 1
    const voices: ReadAloudSettings['voices'] = {}
    for (const language of ['ar', 'en'] as const) {
      const uri = parsed?.voices?.[language]
      if (typeof uri === 'string') voices[language] = uri
    }
    return { speed, voices }
  } catch {
    return AS_THEY_COME
  }
}

/** macOS's novelty voices, which its own voice list files apart: bells, whispers, a robot. */
const NOVELTY =
  /^(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Good News|Jester|Organ|Superstar|Trinoids|Whisper|Wobble|Zarvox|Fred|Junior|Kathy|Ralph)\b/
/** Apple's small synthetic voices, which every language has and no writer would pick first. */
const SYNTHETIC = /^(Eddy|Flo|Grandma|Grandpa|Reed|Rocko|Sandy|Shelley)\b/

/** The voices on this device that read `language`, the one to use unasked first. */
export function voicesFor(all: readonly SpeechSynthesisVoice[], language: PassageLanguage): SpeechSynthesisVoice[] {
  const here = all.filter(
    (voice) => voice.localService && voice.lang.toLowerCase().split(/[-_]/)[0] === language && !NOVELTY.test(voice.name),
  )
  // WebKit calls every voice the default and Firefox none, so it only counts where it chooses.
  const one = here.filter((voice) => voice.default).length === 1
  const regions = navigator.languages.map((tag) => tag.toLowerCase())
  const rank = (voice: SpeechSynthesisVoice) =>
    (one && voice.default ? 4 : 0) +
    (SYNTHETIC.test(voice.name) ? 0 : 2) +
    (regions.includes(voice.lang.toLowerCase().replace('_', '-')) ? 1 : 0)
  return here
    .map((voice, order) => ({ voice, order, rank: rank(voice) }))
    .sort((a, b) => b.rank - a.rank || a.order - b.order)
    .map(({ voice }) => voice)
}

/** The writer's own choice, else a voice from where `variety` is spoken (ADR 0257 VD-18), else the first. */
export function chosenVoice(
  all: readonly SpeechSynthesisVoice[],
  language: PassageLanguage,
  settings: ReadAloudSettings,
  variety?: string,
): SpeechSynthesisVoice | null {
  const here = voicesFor(all, language)
  const spokenThere = language === 'ar' && variety ? regionalArabic(variety) : []
  return (
    here.find((voice) => voice.voiceURI === settings.voices[language]) ??
    here.find((voice) => spokenThere.some((tag) => tag.toLowerCase() === voice.lang.toLowerCase().replace('_', '-'))) ??
    here[0] ??
    null
  )
}

/** The voice's own name, with its country where the name does not say it. */
export function voiceName(voice: SpeechSynthesisVoice): string {
  const region = /[-_]([A-Za-z]{2})$/.exec(voice.lang)?.[1]
  if (!region || voice.name.includes('(')) return voice.name
  return `${voice.name} (${new Intl.DisplayNames(['en'], { type: 'region' }).of(region.toUpperCase()) ?? region})`
}
