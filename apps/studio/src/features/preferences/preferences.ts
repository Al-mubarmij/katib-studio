/**
 * THE STUDIO'S PREFERENCES — the knobs that follow the WRITER, not the script (N6,
 * ADR 0034; Feature Register `FR-U066`).
 *
 * Until now every setting in this studio belonged to something: a runtime target
 * belongs to a document, a lens is session state, a dock width is part of a layout.
 * What had no home at all was the small set of answers that are true of the person
 * rather than of any one piece of work — how fast they speak, which way they want
 * right-click to behave, whether the studio is on paper or on ink. The menus research
 * measured that absence directly: `grep -rln "Preferences|SettingsPage|SettingsView"`
 * over `apps/studio/src` returned nothing, and the command registry had no such row
 * (`reference/menus-terminology-research-2026-08-17.md` Task 4).
 *
 * WHAT MAY LIVE HERE, and it is a short list on purpose. Task 4 compared Scrivener,
 * Ulysses, VS Code and Premiere and found the same shape at every size — a windowed,
 * categorised surface, with Shortcuts always its own category and Backup its own where
 * an app has one — but it also found that Premiere's fifteen categories are Premiere's
 * problem, not a target. So this record holds five real answers and refuses to invent
 * a sixth. **Nothing goes in here to fill a category out.** Where a category has
 * nothing real behind it the window says so in plain words, exactly as
 * `ProjectNodeView` already does for a project node with no pack record behind it.
 *
 * WHAT IS DELIBERATELY NOT HERE:
 *  · **No autosave interval, backup folder or backup frequency.** Scrivener's Backup
 *    category is the obvious precedent and it does not apply: ADR 0011's contract is
 *    explicit save plus a crash backup, and a frequency knob would be the first brick
 *    of an autosave the studio has refused four times. The Backups category states the
 *    facts and offers no control, which is the honest answer rather than an empty one.
 *  · **No marks defaults.** N1 made marks visibility session state on purpose, and its
 *    stop boundary says so in as many words.
 *  · **No density.** The vendored Warraq tokens ship a `data-density` switch, but this
 *    studio's own stylesheets read almost none of the tokens it moves, so exposing it
 *    would be a control that visibly does nothing — which is worse than not having one.
 *  · **No interface language.** `FR-U216` (bilingual chrome) is an owner decision and
 *    is not taken here; the chrome is English and the writer's own words are bidi-
 *    isolated wherever they appear, which is unchanged.
 *
 * STORAGE. Best-effort `localStorage`, exactly like the dock widths and the saved
 * layout: a blocked or full store must never break the studio, so every read falls back
 * to the default and every write is allowed to fail silently. Preferences are NOT part
 * of a document, a project or a `.ktb` — they follow the writer on this machine, which
 * is why they are not in the persistence port at all.
 */
import { normalisePace, type PaceDefaults } from '@katib/core'

/**
 * How wide the writing runs. Declared HERE rather than in `EditorPage`, where N1 first
 * put it, because it turned out to be the one existing setting that already answered
 * "how do I have my workspace" for the writer rather than for a document — so it is a
 * preference, and it now has one owner reachable from both the View menu and this
 * window. `EditorPage` re-exports it, so nothing that already imported it moved.
 */
export type EditorWidthId = 'standard' | 'wide' | 'full'

export const EDITOR_WIDTHS: readonly {
  id: EditorWidthId
  label: string
  column: string
  measure: string
  /** What the step is FOR, in one line — the Preferences row's own description. */
  blurb: string
}[] = [
  {
    id: 'standard',
    label: 'Standard',
    column: 'var(--w-reading-column)',
    measure: 'var(--w-reading-measure)',
    blurb: 'The studied default — about 70 characters to the line, over a 64-character measure.',
  },
  {
    id: 'wide',
    label: 'Wide',
    column: '90ch',
    measure: '84ch',
    blurb: 'Fewer, longer lines — Butterick’s upper bound, for a big screen.',
  },
  {
    id: 'full',
    label: 'Full',
    column: '100%',
    measure: '100%',
    blurb: 'The whole pane, for reading a draft beside the docks.',
  },
]

export function isEditorWidth(value: unknown): value is EditorWidthId {
  return EDITOR_WIDTHS.some((width) => width.id === value)
}

/**
 * How big the reading/writing text is — the EDITOR FONT-SIZE model, not page zoom
 * (ADR 0057, `docs/studio/research/editor-zoom-and-type-size.md`). Word/Docs/Pages/Final
 * Draft scale a whole PAGE as a percentage because they are page-layout tools; this
 * studio has no page metaphor to preserve (ADR 0003) and the want — reading/writing
 * comfort — is exactly what iA Writer, Ulysses and Scrivener's own "Zoom" actually change:
 * the point size of the writing surface. No `⌘+`/`⌘−`/`⌘0`: that chord is the BROWSER's
 * own page-zoom shortcut in every desktop browser and is never dispatched to page
 * JavaScript (the research entry's §2, confirmed three independent ways) — Google Docs,
 * this studio's closest cohort member, ships the toolbar control with no shortcut of its
 * own for the identical reason.
 *
 * Three named steps, exactly the View ▸ Editor width discipline this table sits beside:
 * no slider, because "a drag would invite a writer to land on a measure nobody chose"
 * (the width steps' own recorded reason, `EDITOR_WIDTHS` below) applies to a font size
 * exactly as it does to a column measure. Large/Largest are not invented numbers: the
 * type scale already steps `--w-text-body-sm`/`--w-text-body`/`--w-text-subtitle` by
 * +2px (14 → 16 → 18, `warraq.css`) and Standard's `--w-reading-size` (18px) IS that
 * `subtitle` rung, so the same +2px cadence carried two steps further gives 20 and 22 —
 * the second landing exactly on the scale's own `--w-text-title` rung, so nothing here
 * is a number that appears nowhere else in the design system.
 *
 * The actual pixel values live in CSS, not here (`editor.css`'s `[data-text-size]`
 * override of `--w-reading-size`) — this table only carries the step's id, label and
 * Preferences blurb, the same shape `EDITOR_WIDTHS` uses for its own non-geometric
 * fields.
 */
export type TextSizeId = 'standard' | 'large' | 'largest'

export const TEXT_SIZES: readonly {
  id: TextSizeId
  label: string
  /** What the step is FOR, in one line — the Preferences row's own description. */
  blurb: string
}[] = [
  {
    id: 'standard',
    label: 'Standard',
    blurb: 'The studio’s own reading size, 18px — unchanged.',
  },
  {
    id: 'large',
    label: 'Large',
    blurb: 'One step up the type scale — easier at a distance or on a dim screen.',
  },
  {
    id: 'largest',
    label: 'Largest',
    blurb: 'Two steps up — the same size the studio already sets its own titles at.',
  },
]

export function isTextSize(value: unknown): value is TextSizeId {
  return TEXT_SIZES.some((size) => size.id === value)
}

/**
 * What right-click does IN THE WRITING. Chrome rows are unaffected either way — they
 * have no browser menu worth keeping and they always show the studio's (ADR 0033).
 *
 * This is the probe's own unresolved question, given to the writer rather than answered
 * for everyone. `reference/ui-depth-and-context-menu-probe-2026-08-16.md` §5 found that
 * overriding right-click over prose destroys the browser's spellcheck suggestions,
 * "Add to dictionary" and the macOS Services items, which a page cannot recreate — a
 * real loss in a studio whose main surface is text in two languages. It offered three
 * options and picked none; the owner chose C (D2), and Task 4's recommendation was that
 * the remaining tension is exactly what a preference row is for.
 *
 *  · `selection` — option C, and the default: the studio's menu over a selection, the
 *    browser's over a plain caret, so a misspelled word still has its suggestions.
 *  · `browser` — option B: the writing always keeps the browser's own menu. Every
 *    command in the studio menu is still on the menu bar, the palette and its shortcut,
 *    which is what makes this a safe choice to offer rather than a way to lose actions.
 */
export type RightClickChoice = 'selection' | 'browser'

export function isRightClickChoice(value: unknown): value is RightClickChoice {
  return value === 'selection' || value === 'browser'
}

/**
 * Which palette the studio wears. Not a new feature: the vendored Warraq tokens have
 * carried a complete `paper` (light) and `ink` (dark) set from the beginning, and
 * `packages/ui/base.css` has kept the ink half current through every phase since —
 * including N5's four depth tokens, which have hand-tuned ink values sitting right
 * beside their paper ones. What was missing was only the switch: `index.html` hardcodes
 * `data-theme="paper"`, so a maintained half of the design system was unreachable.
 *
 * `system` is resolved to a real theme at runtime rather than handed to the token
 * file's own `data-theme='auto'` block, which defines the dark palette only and would
 * therefore drop the studio's terracotta accent and its depth tokens in light mode.
 * Resolving it here means `data-theme` on the root is always a theme that is fully
 * defined, which is the difference between following the system and half-following it.
 */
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
  /**
   * How big the reading/writing text is (View ▸ Text size, ADR 0057). Unlike
   * `editorWidth`, this field is brand new — there is no pre-existing saved-layout key
   * to read forward from, so it lives in the JSON blob below with `rightClick`/`theme`
   * rather than earning its own `localStorage` key.
   */
  textSize: TextSizeId
  rightClick: RightClickChoice
  theme: ThemeChoice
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
  theme: 'paper',
}

/**
 * Where the record is kept. TWO keys, not one, and the split is deliberate rather than
 * untidy: `editorWidth` already had this key when N1 shipped it, a saved layout already
 * carries the value under that name, and `EditorPage.test.ts` already pins the layout's
 * read-forward rung to it. Moving it into the JSON would rewrite a value already on
 * disk to gain nothing, which is the one thing this codebase does not do.
 */
const PREFERENCES_KEY = 'katib.preferences'
const EDITOR_WIDTH_KEY = 'katib.editor.editorWidth'

/** The paces alone, in the shape core takes (`@katib/core`'s `PaceDefaults`). */
export function paceOf(preferences: StudioPreferences): PaceDefaults {
  const pace: PaceDefaults = {}
  if (preferences.readingWpm !== undefined) pace.readingWpm = preferences.readingWpm
  if (preferences.speakingWpm !== undefined) pace.speakingWpm = preferences.speakingWpm
  return pace
}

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
  return out
}

export function readPreferences(): StudioPreferences {
  try {
    const raw = localStorage.getItem(PREFERENCES_KEY)
    return parsePreferences(raw ? JSON.parse(raw) : {}, localStorage.getItem(EDITOR_WIDTH_KEY))
  } catch {
    // A blocked, full or corrupt store must never break the studio — the writer simply
    // gets the shipped defaults, exactly as the layout reader does.
    return { ...DEFAULT_PREFERENCES }
  }
}

export function writePreferences(preferences: StudioPreferences): void {
  try {
    const { editorWidth, ...rest } = preferences
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(rest))
    localStorage.setItem(EDITOR_WIDTH_KEY, editorWidth)
  } catch {
    // Best-effort, like every other layout write in this studio.
  }
}

/**
 * The theme actually put on the root element. `system` asks the browser once and is
 * re-asked whenever the OS answer changes (see the provider), so "follow the system"
 * follows it rather than sampling it at start-up.
 */
export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): 'paper' | 'ink' {
  if (choice === 'paper' || choice === 'ink') return choice
  return prefersDark ? 'ink' : 'paper'
}
