/**
 * PREFERENCES — the writer's own settings, in one conventional window (N6, ADR 0034;
 * Feature Register `FR-U066`).
 *
 * FIVE CATEGORIES, and the list is Task 4's finding rather than a guess: Scrivener,
 * Ulysses, VS Code and Premiere all use a windowed, categorised surface; Shortcuts is
 * its own category in every one of them and is never folded into General; and Backup is
 * its own where an app has one at all. What this studio does NOT copy is Premiere's
 * sixteen categories — Ulysses' two is nearer the honest size, and a category here
 * exists only when there is something real behind it.
 *
 * EVERY CONTROL ON THIS WINDOW ACTS ON SOMETHING THAT ALREADY EXISTED. Nothing was
 * invented to fill a category:
 *  · the paces are the two clocks ADR 0015 already counts at,
 *  · the width is the same setting as View ▸ Editor width (one fact, one home — this is
 *    a second SURFACE on it, exactly as the context menu is a second surface on a
 *    command),
 *  · text size is the same setting as View ▸ Text size, the identical second-surface
 *    shape (ADR 0057),
 *  · right-click is the probe's own unresolved option B-versus-C,
 *  · the theme is the `ink` palette `packages/ui/base.css` has kept current all along,
 *  · Shortcuts is a read of the command registry, needing no new data at all,
 *  · Backups states what the studio already does and offers no control, because a
 *    frequency knob would be the first brick of the autosave ADR 0011 refuses.
 *
 * ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mocks 73 and 74) the window is its
 * own module, fetched only there (`PhonePreferencesWindow.tsx`): a list of the categories whose
 * rows push their pages, on the same preferences.
 *
 * Precedent: research/settings-window-categorization.md — confirmed against live Adobe/
 * Literature & Latte/VS Code sources, with one correction folded in above: Premiere ships
 * sixteen categories, not fifteen. The Backups pane's storage facts (ADR 0114) follow
 * research/local-first-data-safety.md §4 — draw.io's at-the-decision-point precedent for
 * surfacing a storage fact where the writer is already looking at what protects their
 * work. The pane's automatic-backup controls (ADR 0115) follow the SAME entry's §3 —
 * `showDirectoryPicker({mode:'readwrite'})`'s own native chooser, no custom widget.
 */
import { NumberField } from '@/shared/NumberField'
import { holdsTyped } from '@/shared/words'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  ARABIC_SPEAKING_BAND,
  ARABIC_SPEAKING_SOURCE,
  ENGLISH_SPEAKING_RANGE,
  ENGLISH_SPEAKING_SOURCE,
  MAX_PACE_WPM,
  MIN_PACE_WPM,
  READING_PACE_SOURCE,
  READING_WPM,
  SPEAKING_WPM,
  normalisePace,
} from '@katib/core'
import { Bidi, fieldDir, quotesApart } from '@katib/ui'
import { PathSeparator, withPathSeparators } from '@/shared/PathSeparator'
import { StudioWindow } from '@/shared/StudioWindow'
import { useCompactShell } from '@/shared/useCompactShell'
import { useStudio } from '@/features/session/StudioProvider'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import {
  EDITOR_WIDTHS,
  TEXT_SIZES,
  type EditorWidthId,
  type RightClickChoice,
  type TextSizeId,
  type ThemeChoice,
} from '@/features/preferences/preferences'
import { type StorageEstimateResult } from '@/shared/persistence/storagePersistence'
import { describeAutomaticBackup, formatStorageEstimate, storagePersistedSentence } from './backupFacts'
import { useStudioStorage } from '@/shared/persistence/studioStorage'

/**
 * One keyboard shortcut, as the window needs to see it.
 *
 * Handed IN as plain data rather than read from the registry here, for the same reason
 * the menu bar is handed its menus: `commands.ts` is the `app` layer and a page may not
 * import from it (ADR 0002). The shell resolves the registry once and passes the rows
 * down, so this page still cannot say a key the menu bar does not have — it simply has
 * no way to invent one.
 */
export interface ShortcutRow {
  id: string
  /** The command's menu path, joined: 'File', 'File > Export', … */
  path: string
  /** The command's own label, which may name the open document. */
  label: string
  /** Already formatted for this keyboard — ⌘S on a Mac, Ctrl+S elsewhere. */
  keys: string
}

/** The categories, in the order the window shows them. */
const CATEGORIES = [
  { id: 'general', label: 'General' },
  { id: 'editor', label: 'Editor' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'shortcuts', label: 'Shortcuts' },
  { id: 'backups', label: 'Backups' },
] as const

export type PreferenceCategoryId = (typeof CATEGORIES)[number]['id']

const tabId = (id: string) => `pw-tab-${id}`
const panelId = (id: string) => `pw-panel-${id}`

/**
 * One choice in a group, as a row that carries its own explanation.
 *
 * A radio group of native radios, each beside its own text — the shape ADR 0032 settled
 * for Packaging's candidates and then for the quote-card chooser, after a segmented
 * control was found unable to carry a sentence per option. Reusing it here is the point:
 * a writer meets the same control for the same kind of question. The group's children
 * are the radios themselves, as the APG radio group has them
 * (https://www.w3.org/WAI/ARIA/apg/patterns/radio/): a group is not a list, and list
 * items inside it are not list items (axe `listitem`).
 */
function ChoiceGroup<T extends string>({
  legend,
  name,
  value,
  options,
  onChange,
}: {
  legend: string
  name: string
  value: T
  options: readonly { id: T; label: string; blurb: string; disabled?: boolean }[]
  onChange: (id: T) => void
}) {
  return (
    <fieldset className="pw-fieldset">
      <legend className="w-label pw-legend">{legend}</legend>
      <div className="pw-choices" role="radiogroup" aria-label={legend}>
        {options.map((option) => (
          <label key={option.id} className="pw-choice-label">
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={value === option.id}
              disabled={option.disabled}
              onChange={() => onChange(option.id)}
            />
            <span className="pw-choice-text">
              <span className="w-value pw-choice-name">{option.label}</span>
              <span className="w-note pw-choice-blurb">{option.blurb}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/**
 * A pace as it is typed: held as text while the writer types, so a half-typed "1" does not
 * snap to the minimum and fight the keyboard, and normalised on the way out, not on every key.
 * Empty is a real answer — "no pace of my own", which is not the same as any number and must
 * not be stored as one. The desk's field and the phone's row both type through it.
 */
export function usePaceDraft(value: number | undefined, onChange: (next: number | undefined) => void) {
  const [draft, setDraft] = useState<string | null>(null)
  const shown = draft ?? (value === undefined ? '' : String(value))
  const commit = (raw: string) => {
    setDraft(null)
    const trimmed = raw.trim()
    if (trimmed === '') {
      onChange(undefined)
      return
    }
    onChange(normalisePace(Number.parseInt(trimmed, 10)))
  }
  return { shown, setDraft, commit }
}

/** The pace fields' bounds and keyboard, the same on the desk and on a phone. */
export const PACE_INPUT = {
  own: true,
  min: MIN_PACE_WPM,
  max: MAX_PACE_WPM,
} as const

/**
 * One pace field. Empty is a real answer and the field says so — "no pace of my own",
 * which is not the same as any number and must not be stored as one.
 */
function PaceField({
  id,
  label,
  value,
  fallback,
  hint,
  source,
  onChange,
}: {
  /** So the Arabic caution's "set your own pace" link can find and focus this field. */
  id?: string
  label: string
  value: number | undefined
  /** What the studio counts at when this is empty — shown, never stored. */
  fallback: number
  hint: string
  source: string
  onChange: (next: number | undefined) => void
}) {
  const { shown, setDraft, commit } = usePaceDraft(value, onChange)
  return (
    <div className="pw-field">
      <label className="w-label pw-field-label">
        {label}
        <span className="pw-field-row">
          <NumberField
            id={id}
            className="ed-input ed-input--well pw-number"
            {...PACE_INPUT}
            placeholder={String(fallback)}
            value={shown}
            onChange={(_, typed) => setDraft(typed)}
            onBlur={(event) => commit(event.target.value)}
          />
          <span className="w-meta pw-unit">words a minute</span>
        </span>
      </label>
      <p className="w-note pw-note">{hint}</p>
      <p className="w-note pw-note">{source}</p>
    </div>
  )
}

export interface PreferencesWindowProps {
  open: boolean
  onClose: () => void
  /** Every shortcut the registry resolved, in registry order (see `ShortcutRow`). */
  shortcuts: readonly ShortcutRow[]
}

/** The Speaking field's help: what the one number drives, and the published ranges. */
export const SPEAKING_PACE_HINT = `Used for the speaking clock, a runtime target’s word budget, a marked Short’s estimated length, the chapter times and the files you hand off, all at this one number. English: ${ENGLISH_SPEAKING_RANGE}. Arabic: ${ARABIC_SPEAKING_BAND}.`

// The phone's form (the head comment), fetched only under 600px.
const PhonePreferencesWindow = lazy(() => import('./PhonePreferencesWindow'))

export function PreferencesWindow(props: PreferencesWindowProps) {
  const phone = useCompactShell()
  if (!phone) return <DeskPreferencesWindow {...props} />
  return props.open ? (
    <Suspense fallback={null}>
      <PhonePreferencesWindow onClose={props.onClose} />
    </Suspense>
  ) : null
}

function DeskPreferencesWindow({ open, onClose, shortcuts }: PreferencesWindowProps) {
  const {
    preferences,
    setPreferences,
    resetPreferences,
    paceFocusRequested,
    clearPaceFocusRequest,
  } = usePreferences()
  // ADR 0114 — the SAME three-state fact the status bar reads (ADR 0112's boot check),
  // not a second copy of it. ADR 0115 adds the folder-connection state and its actions,
  // and `activeProject` — the automatic backup's own per-project last-result record is
  // read fresh below, the same "no provider state nothing else consumes" reasoning
  // ADR 0114 already used for `estimate()`.
  const {
    storagePersisted,
    backupFolderStatus,
    chooseBackupFolder,
    disconnectBackupFolder,
    reconnectBackupFolder,
    activeProject,
    signedIn,
  } = useStudio()
  // Signed in, the account keeps the work, and none of Backups' rows applies (ACCT-5; ADR 0248
  // point 7): the category is not listed.
  const categories = signedIn ? CATEGORIES.filter((entry) => entry.id !== 'backups') : CATEGORIES
  // The one storage door (T1-8, ADR 0235 §4) — the storage estimate and the
  // automatic-backup "last result" record, both reached through it instead of
  // `@/shared/persistence/storagePersistence`/`backupFolderStore` directly.
  const { persistence, backupFolder, changes } = useStudioStorage()
  // The last backup is read as it is drawn, and drawn again when a backup is recorded, here or in
  // another tab (`storeChanges.ts`).
  const [, setBackupRecorded] = useState(0)
  useEffect(() => {
    if (!open) return
    return changes.watch((change) => {
      if (change.store === 'backupFolder') setBackupRecorded((count) => count + 1)
    })
  }, [open, changes])
  const [chosenCategory, setCategory] = useState<PreferenceCategoryId>('general')
  const category = signedIn && chosenCategory === 'backups' ? 'general' : chosenCategory
  const [shortcutQuery, setShortcutQuery] = useState('')
  const [storageEstimate, setStorageEstimate] = useState<StorageEstimateResult | null>(null)

  // A fresh read each time the Backups pane is actually opened — cheap, and it means a
  // writer who frees up disk space and reopens Preferences sees a current number rather
  // than a stale one from whenever the window first mounted (ADR 0114). Only `estimate()`
  // needs this local state; `storagePersisted` above already lives on the provider.
  useEffect(() => {
    if (!open || category !== 'backups') return
    let cancelled = false
    void persistence.readStorageEstimate().then((result) => {
      if (!cancelled) setStorageEstimate(result)
    })
    return () => {
      cancelled = true
    }
  }, [open, category, persistence])

  // THE ARABIC CAUTION'S REAL ROUTE, the other half (ADR 0042 §2): once the window is
  // open and something asked to focus the pace field, land on General (where the pace
  // fields live) and put the keyboard in the Speaking field — the same reveal-and-focus
  // shape EditorPage already uses to take the canvas's role marker to the Inspector's
  // Role select. Consumed once: the request is cleared as soon as the field really has
  // the keyboard, so re-opening the window normally never steals focus.
  //
  // REVEAL FIRST, THEN FOCUS, in two passes — exactly as that role marker does. Only
  // the chosen category's panel is rendered, so on a window last left on Shortcuts the
  // pace field does not exist yet when the request arrives: this asks for General and
  // RETURNS, and the same effect runs again on the render that reveals it. Clearing the
  // request in that first pass (or focusing without checking what was found) is what
  // would silently drop the caution's whole route on that path.
  useEffect(() => {
    if (!open || !paceFocusRequested) return
    if (category !== 'general') {
      setCategory('general')
      return
    }
    const input = document.getElementById('pw-pace-speaking')
    if (!(input instanceof HTMLInputElement)) return
    clearPaceFocusRequest()
    input.focus()
    input.scrollIntoView({ block: 'nearest' })
  }, [open, paceFocusRequested, category, clearPaceFocusRequest])

  /**
   * The shortcuts the writer asked for, grouped by menu path. Grouping and filtering
   * only — every row came from the registry already resolved, so nothing here decides
   * what a command is called or which key runs it.
   */
  const shortcutGroups = useMemo(() => {
    const groups = new Map<string, { path: string; rows: ShortcutRow[] }>()
    for (const row of shortcuts) {
      if (!holdsTyped(shortcutQuery, `${row.path} ${row.label} ${row.keys}`)) continue
      const group = groups.get(row.path) ?? { path: row.path, rows: [] }
      group.rows.push(row)
      groups.set(row.path, group)
    }
    return [...groups.values()]
  }, [shortcuts, shortcutQuery])

  return (
    <StudioWindow open={open} title="Preferences" onClose={onClose} variant="preferences">
      <div className="pw">
        <div
          className="pw-rail"
          role="tablist"
          aria-orientation="vertical"
          aria-label="Preference categories"
        >
          {categories.map((entry) => {
            const selected = entry.id === category
            return (
              <button
                key={entry.id}
                type="button"
                id={tabId(entry.id)}
                role="tab"
                aria-selected={selected}
                aria-controls={panelId(entry.id)}
                // One tab stop for the whole rail, arrows move within it — the APG
                // Tabs pattern, the sibling of the Tree View and Accordion patterns
                // the Navigator already follows.
                tabIndex={selected ? 0 : -1}
                className={selected ? 'ed-menuitem pw-tab is-current' : 'ed-menuitem pw-tab'}
                onClick={() => setCategory(entry.id)}
                onKeyDown={(event) => {
                  const index = categories.findIndex((c) => c.id === category)
                  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
                    event.preventDefault()
                    const next = categories[(index + 1) % categories.length]
                    if (next) {
                      setCategory(next.id)
                      document.getElementById(tabId(next.id))?.focus()
                    }
                  } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
                    event.preventDefault()
                    const previous =
                      categories[(index - 1 + categories.length) % categories.length]
                    if (previous) {
                      setCategory(previous.id)
                      document.getElementById(tabId(previous.id))?.focus()
                    }
                  }
                }}
              >
                {entry.label}
              </button>
            )
          })}
        </div>

        <div
          className="pw-pane"
          id={panelId(category)}
          role="tabpanel"
          aria-labelledby={tabId(category)}
          tabIndex={0}
        >
          {category === 'general' ? (
            <section className="pw-section">
              <h3 className="w-view-title pw-section-title">Your pace</h3>
              <p className="w-note pw-note">
                How fast you read and speak, in your own words a minute. Leave a field empty
                and the studio counts at each format’s own labelled clock. A script that
                sets its own pace counts at that instead.
              </p>
              <PaceField
                id="pw-pace-speaking"
                label="Speaking"
                value={preferences.speakingWpm}
                fallback={SPEAKING_WPM}
                hint={SPEAKING_PACE_HINT}
                source={`${ENGLISH_SPEAKING_SOURCE} ${ARABIC_SPEAKING_SOURCE}`}
                onChange={(speakingWpm) => setPreferences({ speakingWpm })}
              />
              <PaceField
                label="Reading"
                value={preferences.readingWpm}
                fallback={READING_WPM}
                hint="Used for the reading clock beside the speaking one (the Two Clocks readout in the status bar and in Properties)."
                source={READING_PACE_SOURCE}
                onChange={(readingWpm) => setPreferences({ readingWpm })}
              />
            </section>
          ) : null}

          {category === 'editor' ? (
            <section className="pw-section">
              <h3 className="w-view-title pw-section-title">The writing surface</h3>
              <ChoiceGroup<EditorWidthId>
                legend="How wide the writing runs"
                name="pw-width"
                value={preferences.editorWidth}
                options={EDITOR_WIDTHS.map((width) => ({
                  id: width.id,
                  label: width.label,
                  blurb: width.blurb,
                }))}
                onChange={(editorWidth) => setPreferences({ editorWidth })}
              />
              <p className="w-note pw-note">
                The same setting as View <PathSeparator /> Editor width.
              </p>
              <ChoiceGroup<TextSizeId>
                legend="Text size"
                name="pw-text-size"
                value={preferences.textSize}
                options={TEXT_SIZES.map((size) => ({
                  id: size.id,
                  label: size.label,
                  blurb: size.blurb,
                }))}
                onChange={(textSize) => setPreferences({ textSize })}
              />
              <p className="w-note pw-note">
                The same setting as View <PathSeparator /> Text size.
              </p>
              <ChoiceGroup<RightClickChoice>
                legend="Right-click in the writing"
                name="pw-rightclick"
                value={preferences.rightClick}
                options={[
                  {
                    id: 'selection',
                    label: 'The studio’s menu over a selection',
                    blurb:
                      'Select words and right-click for the studio’s menu: formatting, Cut, Copy and Paste, a comment and a source link. A plain caret keeps the browser’s own menu, so a misspelled word still has its suggestions and “Add to dictionary”.',
                  },
                  {
                    id: 'browser',
                    label: 'Always the browser’s menu',
                    blurb:
                      'The writing keeps the browser’s menu everywhere. Every action in the studio’s menu is also on the menu bar, in the command palette, and on its own key.',
                  },
                ]}
                onChange={(rightClick) => setPreferences({ rightClick })}
              />
              <p className="w-note pw-note">
                Panels, tree rows and the project bar always show the studio’s menu.
              </p>
            </section>
          ) : null}

          {category === 'appearance' ? (
            <section className="pw-section">
              <h3 className="w-view-title pw-section-title">Theme</h3>
              <ChoiceGroup<ThemeChoice>
                legend="How the studio looks"
                name="pw-theme"
                value={preferences.theme}
                options={[
                  {
                    id: 'paper',
                    label: 'Paper',
                    blurb: 'Warm light.',
                  },
                  { id: 'ink', label: 'Ink', blurb: 'The dark palette, the studio’s own default.' },
                  {
                    id: 'system',
                    label: 'Follow the system',
                    blurb: 'Paper or Ink, whichever this computer is set to, changing with it.',
                  },
                ]}
                onChange={(theme) => setPreferences({ theme })}
              />
              <p className="w-note pw-note">
                Text size and the writing width are under Editor.
              </p>
            </section>
          ) : null}

          {category === 'shortcuts' ? (
            <section className="pw-section">
              <h3 className="w-view-title pw-section-title">Keyboard shortcuts</h3>
              <p className="w-note pw-note">
                Every key the studio claims, read from the same list the menus are built
                from. It shows them; it does not change them. Anything without a key of
                its own is one ⌘K away in the command palette.
              </p>
              <label className="w-label pw-field-label">
                Find a shortcut
                <input
                  className="ed-input ed-input--well pw-search"
                  type="search"
                  value={shortcutQuery}
                  {...fieldDir(shortcutQuery)}
                  placeholder="Type an action or a key…"
                  onChange={(event) => setShortcutQuery(event.target.value)}
                />
              </label>
              {shortcutGroups.length === 0 ? (
                <p className="w-empty pw-empty">No shortcut matches that.</p>
              ) : (
                shortcutGroups.map((group) => (
                  <div key={group.path} className="pw-keys-group">
                    {/* Wrapped for the accessibility tree (ADR 0147): the heading reads
                        "File, and then, Export", never "File Export". */}
                    <h4 className="w-card-title pw-keys-path">{withPathSeparators(group.path)}</h4>
                    <table className="pw-keys">
                      <tbody>
                        {group.rows.map((row) => (
                          <tr key={row.id}>
                            {/* The label can name the open document, so it is the
                                writer's own words and is isolated as such. */}
                            <td className="w-value pw-keys-label" dir="ltr">
                              <Bidi>{row.label}</Bidi>
                            </td>
                            <td className="w-meta pw-keys-key">{row.keys}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))
              )}
            </section>
          ) : null}

          {category === 'backups' ? (
            <section className="pw-section">
              <h3 className="w-view-title pw-section-title">Saving and backups</h3>
              <p className="w-note pw-note">
                The studio saves only when you save.
              </p>
              <dl className="pw-facts">
                <dt className="w-label pw-fact-term">You save</dt>
                <dd className="w-note pw-fact-note">
                  ⌘S, or File <PathSeparator /> Save. Every save also records a version
                  you can go back to in Properties <PathSeparator /> History.
                </dd>
                <dt className="w-label pw-fact-term">The studio backs up in between</dt>
                <dd className="w-note pw-fact-note">
                  While a document has unsaved changes, a copy is written about a
                  half-second after you stop typing. It goes in this browser’s own local
                  storage, on this computer, and is cleared once you save.
                </dd>
                <dt className="w-label pw-fact-term">If the studio closes unexpectedly</dt>
                <dd className="w-note pw-fact-note">
                  Reopening the document offers that copy back, naming when it was taken.
                  You choose whether to take it.
                </dd>
                {/* ADR 0115 SUPERSEDES this row's earlier claim, dated: it used to say
                    "no backup folder and no backup frequency", stated as this studio's
                    OWN deliberate stance. That stance is retired — a backup folder is a
                    real feature now (below) — and the ADR records the supersession with
                    the old sentence quoted in full; only the still-true half (no
                    autosave) stays. */}
                <dt className="w-label pw-fact-term">What is not here</dt>
                <dd className="w-note pw-fact-note">
                  No autosave. ⌘S, or File <PathSeparator /> Save, is still the only way
                  this studio saves. The automatic backup folder below writes a safety
                  copy beside your saves, not in place of them.
                </dd>
                {/* ADR 0114 — three honest facts about the browser itself, draw.io's
                    at-the-decision-point precedent: surface the real storage facts where
                    the writer is already reading what protects their work, in the SAME
                    dt/dd shape as every fact above. Labeled values only, never a bar or a
                    percentage (ADR 0004). */}
                <dt className="w-label pw-fact-term">This browser’s storage</dt>
                <dd className="w-note pw-fact-note">{storagePersistedSentence(storagePersisted)}</dd>
                <dt className="w-label pw-fact-term">Storage used</dt>
                <dd className="w-note pw-fact-note">
                  {storageEstimate === null
                    ? 'Not checked yet.'
                    : formatStorageEstimate(storageEstimate)}
                </dd>
                {/* ADR 0115 — the fact this pane's own Unit 3 absence-row promised would
                    go live here: a real per-project backup outcome once a folder is
                    connected, read through the ONE sentence function the engine's own
                    success/failure records feed, so this pane can never disagree with
                    what actually happened. */}
                <dt className="w-label pw-fact-term">Automatic backups</dt>
                <dd className="w-note pw-fact-note">
                  {quotesApart(describeAutomaticBackup(
                    backupFolderStatus,
                    activeProject ? backupFolder.getLastBackupRecord(activeProject.id) : {},
                  ))}
                </dd>
              </dl>
              {backupFolderStatus.kind !== 'unsupported' ? (
                <p className="pw-backup-actions">
                  {backupFolderStatus.kind === 'none' ? (
                    <button
                      type="button"
                      className="ed-control"
                      onClick={() => void chooseBackupFolder()}
                    >
                      Choose a backup folder…
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="ed-control"
                        onClick={() => void chooseBackupFolder()}
                      >
                        Change…
                      </button>
                      {backupFolderStatus.kind === 'paused' ? (
                        <button
                          type="button"
                          className="ed-link"
                          onClick={() => void reconnectBackupFolder()}
                        >
                          Reconnect…
                        </button>
                      ) : null}
                      <button
                        type="button"
                        className="ed-link"
                        onClick={() => void disconnectBackupFolder()}
                      >
                        Stop backing up
                      </button>
                    </>
                  )}
                </p>
              ) : null}
            </section>
          ) : null}

          <div className="pw-footer">
            <button type="button" className="ed-link pw-reset" onClick={resetPreferences}>
              Put everything back to the studio’s defaults
            </button>
          </div>
        </div>
      </div>
    </StudioWindow>
  )
}
