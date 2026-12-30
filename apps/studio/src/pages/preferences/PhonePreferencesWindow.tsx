/**
 * PREFERENCES ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mocks 73 and 74): the
 * desk's window (`PreferencesWindow.tsx`) as the phone's window sheet, on the same preferences.
 *
 *  · The bar: "Preferences" and the close glyph. A card of the categories, each pushing its
 *    page with Back: "General", "Editor", "Appearance", "Backups". "Shortcuts" is left out on a
 *    phone, which has no keys to list; a tablet keeps it.
 *  · A last card: "Put everything back to the studio's defaults", in red, which asks in an alert
 *    before it runs (HIG Alerts: an act the person cannot take back in one step).
 *  · GENERAL (mock 74): "Your pace" over a card of two rows, "Speaking" and "Reading", each a
 *    field on the number pad with "words a minute" after it, blank for the studio's own clock;
 *    under the card, the Speaking field's help. The Arabic caution's "set your own pace" lands
 *    here, in the Speaking field (ADR 0042 §2).
 *  · EDITOR: "Text size", a checked list. "How wide the writing runs" and "Right-click in the
 *    writing" are left out: a phone's page runs its screen's width and has no right-click.
 *  · APPEARANCE: Paper, Ink, Follow the system, a checked list.
 *  · BACKUPS: two facts, "Storage used" and "This browser's storage" ("Protected" or "Not
 *    protected"); no folder, which a phone's browser cannot keep, and no sentence, which Help's
 *    "Saving, history and backups" keeps.
 *
 * Its own chunk, fetched only when a phone opens the window.
 *
 * Precedent: `reference/patterns/a-window-on-a-phone.md` (iOS Settings' list of pages), with
 * `reference/patterns/rows-and-lists-on-a-phone.md`, `reference/patterns/controls-on-a-phone.md`
 * and `reference/patterns/an-alert-on-a-phone.md`.
 */
import { NumberField } from '@/shared/NumberField'
import { useEffect, useRef, useState } from 'react'
import { READING_WPM, SPEAKING_WPM } from '@katib/core'
import { useStudio } from '@/features/session/StudioProvider'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { TEXT_SIZES, type TextSizeId, type ThemeChoice } from '@/features/preferences/preferences'
import { approxGB, approxMB, type StorageEstimateResult } from '@/shared/persistence/storagePersistence'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { Alert } from '@/shared/phone/Alert'
import { Sheet } from '@/shared/phone/Sheet'
import { OptionList } from '@/shared/phone/controls'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { usePushedPage } from '@/shared/windowPages'
import { PACE_INPUT, SPEAKING_PACE_HINT, usePaceDraft } from './PreferencesWindow'

const TITLE = 'Preferences'

/** The categories a phone lists, in the desk's order (the head comment's list). */
const PAGES = [
  { id: 'general', label: 'General' },
  { id: 'editor', label: 'Editor' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'backups', label: 'Backups' },
] as const

type PageId = (typeof PAGES)[number]['id']

const THEMES: readonly { id: ThemeChoice; label: string }[] = [
  { id: 'paper', label: 'Paper' },
  { id: 'ink', label: 'Ink' },
  { id: 'system', label: 'Follow the system' },
]

/** A pace as a row: its name, the field on the number pad, and the unit after it. */
function PaceRow({
  id,
  label,
  value,
  fallback,
  onChange,
}: {
  id?: string
  label: string
  value: number | undefined
  fallback: number
  onChange: (next: number | undefined) => void
}) {
  const { shown, setDraft, commit } = usePaceDraft(value, onChange)
  return (
    <li className="phone-item phone-item--1">
      <label className="phone-item__main phone-pace">
        <span className="phone-item__text">
          <span className="phone-item__line1">{label}</span>
        </span>
        <span className="phone-pace__box">
          <NumberField
            id={id}
            className="phone-pace__field"
            {...PACE_INPUT}
            enterKeyHint="done"
            placeholder={String(fallback)}
            value={shown}
            onChange={(_, typed) => setDraft(typed)}
            onBlur={(event) => commit(event.target.value)}
          />
        </span>
        <span className="phone-pace__unit">words a minute</span>
      </label>
    </li>
  )
}

export default function PhonePreferencesWindow({ onClose }: { onClose: () => void }) {
  const { preferences, setPreferences, resetPreferences, paceFocusRequested, clearPaceFocusRequest } = usePreferences()
  const { storagePersisted, signedIn } = useStudio()
  // Signed in, the account keeps the work: Backups has nothing to say (ACCT-5; ADR 0248 point 7).
  const pages = signedIn ? PAGES.filter((entry) => entry.id !== 'backups') : PAGES
  const { persistence } = useStudioStorage()
  const { page, push, pop } = usePushedPage<PageId>()
  const [asking, setAsking] = useState(false)
  const [estimate, setEstimate] = useState<StorageEstimateResult | null>(null)
  // Each category's row, for the keyboard to come back to on Back.
  const rows = useRef(new Map<PageId, HTMLLIElement>())

  // A fresh read each time Backups is opened, as on the desk (ADR 0114).
  useEffect(() => {
    if (page !== 'backups') return
    let cancelled = false
    void persistence.readStorageEstimate().then((result) => {
      if (!cancelled) setEstimate(result)
    })
    return () => {
      cancelled = true
    }
  }, [page, persistence])

  // The Arabic caution's route (ADR 0042 §2): General pushed, then the keyboard in Speaking.
  useEffect(() => {
    if (!paceFocusRequested) return
    if (page !== 'general') {
      push('general')
      return
    }
    const input = document.getElementById('pw-pace-speaking')
    if (!(input instanceof HTMLInputElement)) return
    clearPaceFocusRequest()
    input.focus()
  }, [paceFocusRequested, page, push, clearPaceFocusRequest])

  const pageLabel = PAGES.find((entry) => entry.id === page)?.label

  return (
    <Sheet
      open
      kind="window"
      title={pageLabel ?? TITLE}
      onClose={onClose}
      back={page ? { accessibleName: backTo(TITLE), onBack: pop } : undefined}
      className="phone-window phone-window--preferences"
    >
      {/* The list stays under a pushed page, so Back gives the keyboard to its row again. */}
      <div className="phone-window__list" hidden={page !== null}>
          <ListGroup>
            {pages.map((entry) => (
              <ListRow
                key={entry.id}
                title={entry.label}
                chevron
                rowRef={(row) => {
                  if (row) rows.current.set(entry.id, row)
                }}
                onPress={() => push(entry.id, rows.current.get(entry.id)?.querySelector('button'))}
              />
            ))}
          </ListGroup>
          <ListGroup>
            <ListRow
              title="Put everything back to the studio’s defaults"
              titleWraps
              tone="destructive"
              haspopup="dialog"
              onPress={() => setAsking(true)}
            />
          </ListGroup>
      </div>

      {page === 'general' ? (
        <ListGroup heading="Your pace" footer={SPEAKING_PACE_HINT}>
          <PaceRow
            id="pw-pace-speaking"
            label="Speaking"
            value={preferences.speakingWpm}
            fallback={SPEAKING_WPM}
            onChange={(speakingWpm) => setPreferences({ speakingWpm })}
          />
          <PaceRow label="Reading" value={preferences.readingWpm} fallback={READING_WPM} onChange={(readingWpm) => setPreferences({ readingWpm })} />
        </ListGroup>
      ) : null}

      {page === 'editor' ? (
        <section className="phone-group">
          <h2 className="phone-group__heading">Text size</h2>
          <OptionList
            legend="Text size"
            options={TEXT_SIZES.map((size) => ({ id: size.id, label: size.label }))}
            value={preferences.textSize}
            onChoose={(id) => setPreferences({ textSize: id as TextSizeId })}
          />
        </section>
      ) : null}

      {page === 'appearance' ? (
        <OptionList
          className="phone-window__first"
          legend="How the studio looks"
          options={THEMES}
          value={preferences.theme}
          onChoose={(id) => setPreferences({ theme: id as ThemeChoice })}
        />
      ) : null}

      {page === 'backups' ? (
        <ListGroup>
          {estimate === 'unsupported' ? (
            <ListRow title="Storage used" detail="This browser does not report how much storage is used or available." />
          ) : (
            <ListRow
              title="Storage used"
              value={estimate === null ? 'Not checked yet.' : `${approxMB(estimate.usedBytes)} of about ${approxGB(estimate.quotaBytes)}`}
            />
          )}
          {storagePersisted === 'unsupported' ? (
            <ListRow title="This browser’s storage" detail="This browser does not report whether your storage is protected." />
          ) : (
            <ListRow
              title="This browser’s storage"
              value={storagePersisted === null ? 'Not checked yet.' : storagePersisted ? 'Protected' : 'Not protected'}
            />
          )}
        </ListGroup>
      ) : null}

      <Alert
        open={asking}
        title="Put everything back to the studio’s defaults"
        buttons={[
          { label: 'Cancel', cancel: true, onPress: () => setAsking(false) },
          {
            label: 'Put everything back',
            destructive: true,
            onPress: () => {
              setAsking(false)
              resetPreferences()
            },
          },
        ]}
      />
    </Sheet>
  )
}
