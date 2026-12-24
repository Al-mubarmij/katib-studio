/**
 * THE STUDIO'S PREFERENCES — the knobs that follow the WRITER, not the script (N6,
 * ADR 0034; Feature Register `FR-U066`).
 *
 * T1-8 (ADR 0235 §4): the type, the shipped defaults, the read-forward parser and the
 * two storage keys now live in `shared/persistence/preferencesRecord.ts` — this file
 * re-exports every one of them unchanged, so nothing that imported them from here has
 * to change. They moved because the storage door's `preferences` member is built in
 * `shared/persistence/studioStorage.ts`, and `shared/` may not import `features/`
 * (ADR 0002); see that file's own header for the reason. `readPreferences`/
 * `writePreferences` moved the same way, INTO the door — this file no longer touches
 * `localStorage` at all; `createBrowserStorage().preferences` does, byte-identical.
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
 * (Since added, each by its own ADR: the last is the prompter's type for each language,
 * which is set in the prompter and has no row in the window, ADR 0257 VD-10.)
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
import { type PaceDefaults } from '@katib/core'
import {
  DEFAULT_PREFERENCES,
  isEditorWidth,
  isRightClickChoice,
  isTextSize,
  isThemeChoice,
  parsePreferences,
  type EditorWidthId,
  type RightClickChoice,
  type StudioPreferences,
  type TextSizeId,
  type ThemeChoice,
} from '@/shared/persistence/preferencesRecord'

export {
  DEFAULT_PREFERENCES,
  isEditorWidth,
  isRightClickChoice,
  isTextSize,
  isThemeChoice,
  parsePreferences,
  type EditorWidthId,
  type RightClickChoice,
  type StudioPreferences,
  type TextSizeId,
  type ThemeChoice,
}

/**
 * How wide the writing runs. Declared HERE rather than in `EditorPage`, where N1 first
 * put it, because it turned out to be the one existing setting that already answered
 * "how do I have my workspace" for the writer rather than for a document — so it is a
 * preference, and it now has one owner reachable from both the View menu and this
 * window. `EditorPage` re-exports it, so nothing that already imported it moved.
 */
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
 * (the width steps' own recorded reason, `EDITOR_WIDTHS` above) applies to a font size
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
 *
 * Which palette the studio wears. Not a new feature: the vendored Warraq tokens have
 * carried a complete `paper` (light) and `ink` (dark) set from the beginning, and
 * `packages/ui/base.css` has kept the ink half current through every phase since —
 * including N5's four depth tokens, which have hand-tuned ink values sitting right
 * beside their paper ones. What was missing was only the switch: `index.html` hardcodes
 * `data-theme="paper"`, so a maintained half of the design system was unreachable.
 *
 * `system` is resolved to a real theme at runtime, never handed to the token file as a
 * theme of its own: a dark-only block would drop the studio's terracotta accent and its
 * depth tokens in light mode. Resolving it here means `data-theme` on the root is always
 * a theme that is fully defined, which is the difference between following the system and
 * half-following it.
 */

/** The paces alone, in the shape core takes (`@katib/core`'s `PaceDefaults`). */
export function paceOf(preferences: StudioPreferences): PaceDefaults {
  const pace: PaceDefaults = {}
  if (preferences.readingWpm !== undefined) pace.readingWpm = preferences.readingWpm
  if (preferences.speakingWpm !== undefined) pace.speakingWpm = preferences.speakingWpm
  return pace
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
