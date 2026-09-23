/**
 * THE PREFERENCES RECORD (N6, ADR 0034; Feature Register `FR-U066`).
 *
 * Three promises are checked here, and each one has already been broken somewhere else
 * in this studio at least once:
 *
 *  · **A corrupt or blocked store must never break the studio.** Every layout reader in
 *    this codebase falls back rather than throwing, and this one is read at the very
 *    first render, above `StudioProvider` — so a `JSON.parse` throwing here would be a
 *    blank screen rather than a lost setting.
 *  · **Nothing on disk is rewritten to gain a nicer shape.** `editorWidth` keeps the key
 *    N1 gave it, because a saved layout already names it under that name.
 *  · **"Follow the system" must keep following it**, and must always resolve to a theme
 *    that is fully defined — never to the token file's own `auto`, which declares the
 *    dark half only.
 *
 * T1-8 (ADR 0235 §4): `readPreferences`/`writePreferences` moved into the storage
 * door's `preferences` member (`shared/persistence/studioStorage.ts`,
 * `createBrowserStorage().preferences`) — the "where the record is kept" block below
 * now drives that instead, byte-identical behaviour, real `localStorage` underneath.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_PREFERENCES, paceOf, parsePreferences, resolveTheme } from './preferences'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

const PREFERENCES_KEY = 'katib.preferences'
const EDITOR_WIDTH_KEY = 'katib.editor.editorWidth'

/** Construction is lazy (no store is opened until a method is called), so one door,
 *  reused by every test below, is exactly as isolated as a fresh one each time. */
const storage = createBrowserStorage()

beforeEach(() => localStorage.clear())
afterEach(() => localStorage.clear())

describe('the shipped defaults', () => {
  it('carry NO pace at all, so the studio keeps following each Format’s own clock', () => {
    // A stored copy of 150 would look identical today and be wrong the day a Format
    // changed. Absence is the setting.
    expect(DEFAULT_PREFERENCES.readingWpm).toBeUndefined()
    expect(DEFAULT_PREFERENCES.speakingWpm).toBeUndefined()
    expect(paceOf(DEFAULT_PREFERENCES)).toEqual({})
  })

  it('keep every behaviour that shipped before this window existed', () => {
    expect(DEFAULT_PREFERENCES.editorWidth).toBe('standard')
    // ADR 0057: the reading/writing text size defaults to the studio's own 18px.
    expect(DEFAULT_PREFERENCES.textSize).toBe('standard')
    // D2's option C, which is what N5 shipped for everyone.
    expect(DEFAULT_PREFERENCES.rightClick).toBe('selection')
    // Ink became the shipped default by owner ruling 2026-08-29 (ADR 0034
    // addendum 2); firstPaintTheme.test.ts pins the same default in index.html.
    expect(DEFAULT_PREFERENCES.theme).toBe('ink')
  })
})

describe('reading a record', () => {
  it('falls back rather than throwing on anything at all', () => {
    expect(parsePreferences(null, null)).toEqual(DEFAULT_PREFERENCES)
    expect(parsePreferences('not an object', null)).toEqual(DEFAULT_PREFERENCES)
    expect(
      parsePreferences({ theme: 'chartreuse', rightClick: 42, textSize: 'enormous' }, 'enormous'),
    ).toEqual(DEFAULT_PREFERENCES)
  })

  it('survives a corrupt store', () => {
    localStorage.setItem(PREFERENCES_KEY, '{ not json')
    expect(storage.preferences.read()).toEqual(DEFAULT_PREFERENCES)
  })

  it('drops a pace outside the sane range instead of storing it', () => {
    expect(parsePreferences({ speakingWpm: 5 }, null).speakingWpm).toBeUndefined()
    expect(parsePreferences({ speakingWpm: 9000 }, null).speakingWpm).toBeUndefined()
    expect(parsePreferences({ speakingWpm: 130 }, null).speakingWpm).toBe(130)
  })
})

describe('where the record is kept', () => {
  it('reads the editor width from the key it has had since N1', () => {
    localStorage.setItem(EDITOR_WIDTH_KEY, 'wide')
    expect(storage.preferences.read().editorWidth).toBe('wide')
  })

  it('writes it back to that same key, so a saved layout still finds it', () => {
    storage.preferences.write({ ...DEFAULT_PREFERENCES, editorWidth: 'full', speakingWpm: 130 })
    expect(localStorage.getItem(EDITOR_WIDTH_KEY)).toBe('full')
    // …and the width is NOT duplicated into the JSON, or there would be two answers.
    const stored = JSON.parse(localStorage.getItem(PREFERENCES_KEY) ?? '{}') as Record<
      string,
      unknown
    >
    expect(stored.editorWidth).toBeUndefined()
    expect(stored.speakingWpm).toBe(130)
  })

  it('round-trips everything the writer set', () => {
    const chosen = {
      ...DEFAULT_PREFERENCES,
      readingWpm: 200,
      speakingWpm: 120,
      editorWidth: 'wide' as const,
      textSize: 'largest' as const,
      rightClick: 'browser' as const,
      theme: 'ink' as const,
    }
    storage.preferences.write(chosen)
    expect(storage.preferences.read()).toEqual(chosen)
    expect(paceOf(storage.preferences.read())).toEqual({ readingWpm: 200, speakingWpm: 120 })
  })

  it('keeps the text size in the JSON blob, unlike editorWidth — there is no legacy key to read forward from (ADR 0057)', () => {
    storage.preferences.write({ ...DEFAULT_PREFERENCES, textSize: 'large' })
    const stored = JSON.parse(localStorage.getItem(PREFERENCES_KEY) ?? '{}') as Record<
      string,
      unknown
    >
    expect(stored.textSize).toBe('large')
    expect(storage.preferences.read().textSize).toBe('large')
  })
})

describe('the theme actually put on the root element', () => {
  it('is always a theme that is fully defined, never “auto”', () => {
    expect(resolveTheme('paper', true)).toBe('paper')
    expect(resolveTheme('ink', false)).toBe('ink')
    expect(resolveTheme('system', true)).toBe('ink')
    expect(resolveTheme('system', false)).toBe('paper')
  })

  it('lets an explicit choice beat the system, in both directions', () => {
    expect(resolveTheme('paper', true)).not.toBe(resolveTheme('system', true))
    expect(resolveTheme('ink', false)).not.toBe(resolveTheme('system', false))
  })
})
