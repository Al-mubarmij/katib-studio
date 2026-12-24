import { afterEach, describe, expect, it, vi } from 'vitest'
import { chosenVoice, parseSettings, voiceName, voicesFor } from './voices'

const voice = (name: string, lang: string, more: Partial<SpeechSynthesisVoice> = {}): SpeechSynthesisVoice => ({
  name,
  lang,
  voiceURI: name,
  localService: true,
  default: false,
  ...more,
})
const plain = { speed: 1, voices: {} }

afterEach(() => vi.restoreAllMocks())

describe('the voices Read Aloud may use', () => {
  it('never lists or picks one that is not on the device, chosen before or not', () => {
    const all = [voice('Hamed Online', 'ar-SA', { localService: false, default: true })]
    expect(voicesFor(all, 'ar')).toEqual([])
    expect(chosenVoice(all, 'ar', { speed: 1, voices: { ar: 'Hamed Online' } })).toBeNull()
  })

  it('gives a language only its own voices', () => {
    const all = [voice('Majed', 'ar-001'), voice('Samantha', 'en-US'), voice('Ara', 'arn-CL')]
    expect(voicesFor(all, 'ar').map((one) => one.name)).toEqual(['Majed'])
    expect(chosenVoice([all[1]!], 'ar', plain)).toBeNull()
  })

  it('takes the browser’s default only where it names one: WebKit calls every voice that', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US'])
    const daniel = voice('Daniel', 'en-GB', { default: true })
    const samantha = voice('Samantha', 'en-US')
    expect(chosenVoice([samantha, daniel], 'en', plain)?.name).toBe('Daniel')
    expect(chosenVoice([daniel, { ...samantha, default: true }], 'en', plain)?.name).toBe('Samantha')
  })

  it('takes a voice of the passage’s own Arabic where the device has one, and says the same as before where it has not (VD-18)', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['ar-SA'])
    const all = [voice('Majed', 'ar-SA'), voice('Hoda', 'ar-EG'), voice('Laila', 'ar-EG')]
    expect(chosenVoice(all, 'ar', plain, 'arz')?.name).toBe('Hoda')
    // A voice the writer chose is the one that reads, whatever the passage says.
    expect(chosenVoice(all, 'ar', { speed: 1, voices: { ar: 'Laila' } }, 'arz')?.name).toBe('Laila')
    for (const none of ['ary', 'ar', undefined]) expect(chosenVoice(all, 'ar', plain, none)?.name, String(none)).toBe('Majed')
    expect(chosenVoice(all, 'ar', { speed: 1, voices: { ar: 'Laila' } }, 'ary')?.name).toBe('Laila')
  })

  it('leaves out the novelty voices and puts the synthetic ones last (Firefox lists by letter)', () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['en-US'])
    const all = ['Albert', 'Bells', 'Eddy (English (US))', 'Samantha', 'Zarvox'].map((name) => voice(name, 'en-US'))
    expect(voicesFor(all, 'en').map((one) => one.name)).toEqual(['Samantha', 'Eddy (English (US))'])
  })

  it('says a voice’s country where its name does not', () => {
    expect(voiceName(voice('Daniel', 'en-GB'))).toBe('Daniel (United Kingdom)')
    expect(voiceName(voice('Majed', 'ar-001'))).toBe('Majed')
    expect(voiceName(voice('Microsoft Hoda - Arabic (Egypt)', 'ar-EG'))).toBe('Microsoft Hoda - Arabic (Egypt)')
  })
})

describe('what is remembered', () => {
  it('reads back what it wrote, and takes nothing it cannot use', () => {
    const kept = { speed: 1.4, voices: { ar: 'Majed' } }
    expect(parseSettings(JSON.stringify(kept))).toEqual(kept)
    expect(parseSettings('{"speed":9,"voices":{"fr":"x","en":3}}')).toEqual(plain)
    expect(parseSettings('not json')).toEqual(plain)
    expect(parseSettings(null)).toEqual(plain)
  })
})
