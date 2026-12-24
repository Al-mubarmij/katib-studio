/**
 * preferencesRecord — the WRITER PREFERENCES types and pure validation, moved here
 * from `features/preferences/preferences.ts` so `studioStorage.ts`'s door can build
 * the `preferences` member without crossing a layer boundary the wrong way.
 *
 * ADR 0002 (Feature-Sliced Design): `shared` sits BELOW `features`, and may only
 * import itself or lower — never up into `features/`. The storage door lives in
 * `shared/persistence/` (T1-8's brief), and its `preferences` member has to read and
 * write a real `StudioPreferences` record, so the type and the pure read-forward
 * parser that used to live in `features/preferences/preferences.ts` live here
 * instead. `features/preferences/preferences.ts` re-exports every one of these names
 * unchanged, so nothing that already imported them from there has to move (ADR
 * 0221 — one fact, one home; this is the move, not a second copy).
 *
 * Everything below is UNCHANGED from `features/preferences/preferences.ts` except
 * its address — see that file for the two functions that stayed behind
 * (`EDITOR_WIDTHS`/`TEXT_SIZES`, the Preferences-window display metadata, and
 * `paceOf`/`resolveTheme`, neither of which the door needs).
 */
import { normalisePace } from '@katib/core'

export type EditorWidthId = 'standard' | 'wide' | 'full'

export function isEditorWidth(value: unknown): value is EditorWidthId {
  return value === 'standard' || value === 'wide' || value === 'full'
}

export type TextSizeId = 'standard' | 'large' | 'largest'

export function isTextSize(value: unknown): value is TextSizeId {
  return value === 'standard' || value === 'large' || value === 'largest'
}

export type RightClickChoice = 'selection' | 'browser'

export function isRightClickChoice(value: unknown): value is RightClickChoice {
  return value === 'selection' || value === 'browser'
}

export type ThemeChoice = 'system' | 'paper' | 'ink'

export function isThemeChoice(value: unknown): value is ThemeChoice {
  return value === 'system' || value === 'paper' || value === 'ink'
}

/** Everything the writer has told the studio about themselves. */
export interface StudioPreferences {
  /** Silent reading, in words a minute. Absent = the Format's own clock. */
  readingWpm?: number
  /** Speaking aloud, in words a minute. Absent = the Format's own clock. */
  speakingWpm?: number
  editorWidth: EditorWidthId
  /** How big the reading/writing text is (View ▸ Text size, ADR 0057). */
  textSize: TextSizeId
  rightClick: RightClickChoice
  theme: ThemeChoice
  /** The prompter's font and size for each language (ADR 0257 VD-10). Absent = as it opens. */
  prompterType?: Partial<Record<'ar' | 'en', { face?: string; size?: number }>>
}

/**
 * The studio as it ships. Every pace is ABSENT rather than a stored copy of 150 or 240:
 * a stored copy would quietly stop following the Format the day the Format changed, and
 * "no pace of my own" is a real, meaningful answer that a number cannot express.
 */
export const DEFAULT_PREFERENCES: StudioPreferences = {
  editorWidth: 'standard',
  textSize: 'standard',
  rightClick: 'selection',
  theme: 'ink',
}

/**
 * Where the record is kept. TWO keys, not one — `editorWidth` already had this key
 * before this record existed, and moving it into the JSON would rewrite a value
 * already on disk to gain nothing.
 */
export const PREFERENCES_KEY = 'katib.preferences'
export const EDITOR_WIDTH_KEY = 'katib.editor.editorWidth'

/** Anything at all becomes a usable record — an unknown value falls back, never throws. */
export function parsePreferences(raw: unknown, width: unknown): StudioPreferences {
  const source = typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : {}
  const readingWpm = normalisePace(
    typeof source.readingWpm === 'number' ? source.readingWpm : undefined,
  )
  const speakingWpm = normalisePace(
    typeof source.speakingWpm === 'number' ? source.speakingWpm : undefined,
  )
  const out: StudioPreferences = {
    editorWidth: isEditorWidth(width) ? width : DEFAULT_PREFERENCES.editorWidth,
    textSize: isTextSize(source.textSize) ? source.textSize : DEFAULT_PREFERENCES.textSize,
    rightClick: isRightClickChoice(source.rightClick)
      ? source.rightClick
      : DEFAULT_PREFERENCES.rightClick,
    theme: isThemeChoice(source.theme) ? source.theme : DEFAULT_PREFERENCES.theme,
  }
  if (readingWpm !== undefined) out.readingWpm = readingWpm
  if (speakingWpm !== undefined) out.speakingWpm = speakingWpm
  // As it was kept: the prompter knows its own faces and sizes, and lets go of any other.
  if (source.prompterType) out.prompterType = source.prompterType
  return out
}
