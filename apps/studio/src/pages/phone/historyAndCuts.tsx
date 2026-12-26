/**
 * VERSION HISTORY AND CUTS ON A PHONE (ADR 0247 P2F; the phone design's §6.20 and §7.17, mocks
 * 34, 35, 67 and 67b). Two places a writer goes back through the work, each the desk's own in
 * the phone's form, fetched the first time one opens:
 *
 *  · VERSION HISTORY, from the document's More: a screen over the page with "Name current
 *    version" as a field (Return names it), "Only show named versions" as a switch, then one
 *    list of versions by time, newest first (S-14). A row is the version's name over its time,
 *    or its time; under it the word count in an own project, the editors in a shared one, a
 *    dot in each one's colour; then the writer's note of what changed. A tap shows that version.
 *  · A VERSION: the page as it was, read-only, the changes drawn on as the desk draws them. The
 *    bar holds the version's name or time, More ("Name this version" or "Rename this version",
 *    and "Say what changed" in an own project) and Restore last, which asks in an alert; "Older" and "Newer" at the
 *    foot step through the versions. Back returns to the list.
 *  · CUTS, a row of the project's screen: the removed sections, searched by their words, each
 *    row its title, the start of its text and when it was cut, with Restore on a swipe, on a
 *    held finger and in the row's ⋯; then the removed takes. A tap shows the cut whole, with
 *    Restore last in the bar. A restored section is shown back in the page.
 *
 * One implementation with the desk: the list, naming, the note and restoring are
 * `useVersionHistory` (`VersionHistoryPanel.tsx`), a version's page is `useVersionPage` and
 * `PageView` (`VersionLens.tsx`), and the cuts are the provider's tray, searched as `CutsTab`
 * searches it.
 *
 * Precedent: `reference/patterns/version-history-on-a-phone.md` (Notion's mobile version
 * history, a list by time on its own screen, a version on its own screen, Restore; Apple
 * Pages' "Restore" from a previewed version; HIG Toolbars for the one primary act last) and
 * `reference/patterns/the-cuts-tray-on-a-phone.md` (Notion's mobile Trash, a searchable list
 * whose rows restore; Notes' Recently Deleted, a swipe on the row; Files' touch and hold), laid
 * out by the phone design's §6.20 and §7.17; the desk's records they carry onto the phone are
 * `reference/patterns/version-history-in-a-document.md` and `reference/patterns/the-cuts-tray.md`.
 */
import { useState } from 'react'
import { chromeCount, type StudioDocument } from '@katib/core'
import { Bidi, autoDir } from '@katib/ui'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { useStudio } from '@/features/session/StudioProvider'
import { roleLimit } from '@/features/sharing/roleLimits'
import { splitBody } from '@/pages/editor/canvas/sync'
import { ContextMenu } from '@/pages/editor/ContextMenu'
import { takeSectionLabel } from '@/pages/editor/CutsTab'
import { DocumentNameField } from '@/pages/editor/DocumentNameField'
import type { MenuBarItem } from '@/pages/editor/MenuBar'
import { useVersionHistory, type VersionHistory } from '@/pages/editor/versionHistoryActs'
import { PageView, labelOf, useVersionPage, type VersionView } from '@/pages/editor/VersionLens'
import {
  colorIndex,
  historyList,
  personName,
  savedBefore,
  whenLabel,
  type HistoryEntry,
} from '@/pages/editor/versionHistoryModel'
import { useHelpLink } from '@/shared/helpLink'
import { Alert } from '@/shared/phone/Alert'
import { FailedLine } from '@/shared/NoticeToast'
import { PhoneField, SwitchRow } from '@/shared/phone/controls'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { useHistoryLayer } from '@/shared/phone/historyStack'
import { backTo, CANCEL_LABEL } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow, PlainList } from '@/shared/phone/rows'
import { SearchBand } from '@/shared/phone/SearchBand'
import { Sheet } from '@/shared/phone/Sheet'
import { SwipeRow } from '@/shared/phone/SwipeRow'
import { TopBar, type TopBarBack } from '@/shared/phone/TopBar'
import { useLongPress } from '@/shared/phone/useLongPress'
import { OpenToAll } from '@/shared/projectLimit'
import { FullScreen } from './FullScreen'
import { MoreButton } from './MoreButton'
import './historyAndCuts.css'
import { relativeTime } from '@/shared/when'

const VERSION_HISTORY = 'Version history'
const CUTS = 'Cuts'
const RESTORE = 'Restore'

/** Studio help, each screen's More's last row, opened on saving, history and backups. */
function useHelpRow(): MenuBarItem {
  const openHelp = useHelpLink()
  return { kind: 'action', id: 'help.home', label: 'Studio help', run: () => openHelp?.('saving') }
}

/** A dimmed row's two fields, from the reason this person may not change the project. */
const limited = (limit: string | null) => (limit === null ? {} : { disabled: true, disabledReason: limit })

/* ---- Version history (mock 34) --------------------------------------------------------- */

export interface PhoneHistoryProps {
  /** The document's title: Back names it. */
  documentTitle: string
  /** The version whose page shows, or none: the list shows. */
  view: VersionView | null
  /** The page's one seam for what stands in its place: a version's page, or the writing. */
  show: (target: 'manuscript' | 'comparison', view?: VersionView | null) => void
  /** Leave Version history for the page. */
  onClose: () => void
}

export function PhoneHistory({ documentTitle, view, show, onClose }: PhoneHistoryProps) {
  const history = useVersionHistory()
  const { activeDocument, activeProject, liveRole } = useStudio()
  const help = useHelpRow()
  const [namedOnly, setNamedOnly] = useState(false)
  const [draft, setDraft] = useState('')
  const toList = () => show('manuscript')
  const leave = () => {
    toList()
    onClose()
  }
  // A version is one screen pushed on the list: the system's Back returns to the list.
  useHistoryLayer(view !== null, toList)
  const pick = (entry: HistoryEntry) =>
    show('comparison', view?.beside?.key === entry.key ? { entry, base: null, beside: view.entry } : { entry, base: entry.kind === 'saved' ? savedBefore(entry, history.entries) : null })
  const list = historyList(history.entries, namedOnly)
  return (
    <FullScreen label={VERSION_HISTORY} onLeave={leave} onEscape={view ? toList : undefined} className="phone-full-screen--plain phone-history">
      {view && activeDocument ? (
        <VersionScreen
          view={view}
          history={history}
          document={activeDocument}
          sharedId={liveRole !== null ? (activeProject?.sharedId ?? null) : null}
          onPick={pick}
          onBack={toList}
          onRestored={leave}
        />
      ) : (
        <>
          <TopBar title={VERSION_HISTORY} back={{ accessibleName: backTo(documentTitle), onBack: leave }} actions={<MoreButton items={[help]} />} />
          <div className="phone-history__name">
            <PhoneField
              label="Name current version"
              labelHidden
              placeholder="Name current version"
              value={draft}
              onChange={setDraft}
              enterKeyHint="done"
              onReturn={() => {
                const name = draft.trim()
                if (name === '') return
                void history.nameCurrent(name).then((failed) => {
                  if (failed === null) setDraft('')
                })
              }}
            />
          </div>
          <PlainList>
            <OpenToAll>
              <SwitchRow label="Only show named versions" checked={namedOnly} onChange={setNamedOnly} />
            </OpenToAll>
          </PlainList>
          <FailedLine why={history.problem} className="phone-failed" />
          {history.failed ? (
            <>
              <p className="phone-history__note">The version history could not be loaded.</p>
              <PlainList>
                <ListRow title="Try again" tone="act" onPress={history.retry} className="phone-failed" />
              </PlainList>
            </>
          ) : null}
          {list.length > 0 ? (
            <ListGroup>
              {list.map((entry) => (
                <VersionRow key={entry.key} entry={entry} shared={history.shared} onPick={() => pick(entry)} />
              ))}
            </ListGroup>
          ) : null}
          {history.loading ? <p className="phone-history__note">Opening…</p> : null}
          {!history.loading && !history.failed && !history.shared && list.length === 0 ? (
            <p className="w-empty phone-history__empty">{namedOnly ? 'No named versions yet.' : 'No saved versions yet.'}</p>
          ) : null}
          {history.older && !namedOnly ? (
            <PlainList>
              <ListRow title="Show older versions" tone="act" onPress={history.older} />
            </PlainList>
          ) : null}
        </>
      )}
    </FullScreen>
  )
}

/** A version's row: its name over its time, or its time; and what is known of it. */
function VersionRow({ entry, shared, onPick }: { entry: HistoryEntry; shared: boolean; onPick: () => void }) {
  const note = entry.kind === 'saved' && !shared ? (entry.version.note ?? '') : ''
  const title = entry.name ?? whenLabel(entry.at)
  const when = entry.name === null ? '' : whenLabel(entry.at)
  return (
    <ListRow
      className="phone-history__row"
      title={title}
      detail={
        entry.kind === 'saved' ? (
          shared ? (
            when || undefined
          ) : (
            [when, `${chromeCount(entry.version.wordCount)} words`].filter(Boolean).join(' · ')
          )
        ) : (
          <>
            {when}
            {entry.editors.map((person) => (
              <span className="phone-history__editor" key={person.userId}>
                <span className="vh-dot" data-color-index={colorIndex(person.color)} aria-hidden="true" />
                {personName(person)}
              </span>
            ))}
          </>
        )
      }
      extra={note || undefined}
      chevron
      onPress={onPick}
    />
  )
}

/* ---- A version (mock 35) --------------------------------------------------------------- */

function VersionScreen({
  view,
  history,
  document,
  sharedId,
  onPick,
  onBack,
  onRestored,
}: {
  view: VersionView
  history: VersionHistory
  document: StudioDocument
  sharedId: string | null
  onPick: (entry: HistoryEntry) => void
  onBack: () => void
  onRestored: () => void
}) {
  const help = useHelpRow()
  const { textSize } = usePreferences().preferences
  const loading = useVersionPage(view, document.id, sharedId, document)
  // The version as the list holds it now: a name given here shows in the bar at once.
  const entry = history.entries.find((held) => held.key === view.entry.key) ?? view.entry
  const [naming, setNaming] = useState(false)
  const [noting, setNoting] = useState<string | null>(null)
  const [asking, setAsking] = useState(false)
  const { limit } = history
  const note = entry.kind === 'saved' ? (entry.version.note ?? '') : ''
  const byTime = [...history.entries].sort((a, b) => b.at - a.at)
  const at = byTime.findIndex((held) => held.key === entry.key)
  // Two versions to read beside each other (C9-1) are read one at a time here: Older and Newer go
  // from the one to the other.
  const { beside } = view
  const older = beside ? (beside.at < entry.at ? beside : undefined) : at === -1 ? undefined : byTime[at + 1]
  const newer = beside ? (beside.at < entry.at ? undefined : beside) : at === -1 ? undefined : byTime[at - 1]
  const more: MenuBarItem[] = [
    {
      kind: 'action',
      id: 'version.name',
      label: entry.name === null ? 'Name this version' : 'Rename this version',
      run: () => setNaming(true),
      ...limited(limit),
    },
    ...(entry.kind === 'saved' && !history.shared
      ? ([
          {
            kind: 'action',
            id: 'version.note',
            label: note ? 'Edit what changed' : 'Say what changed',
            run: () => setNoting(note),
            ...limited(limit),
          },
        ] satisfies MenuBarItem[])
      : []),
    { kind: 'separator', id: 'version.help-separator' },
    help,
  ]
  const since = loading.state === 'ready' ? loading.since : null
  return (
    <>
      <TopBar
        title={labelOf(entry)}
        titleField={
          naming ? (
            <DocumentNameField
              className="phone-bar__title phone-bar__name-input"
              label="Version name"
              name={entry.name ?? ''}
              onDone={(name) => {
                setNaming(false)
                if (name !== null) history.nameEntry(entry, name)
              }}
            />
          ) : undefined
        }
        back={{ accessibleName: backTo(VERSION_HISTORY), onBack }}
        actions={<MoreButton items={more} menuLabel={labelOf(entry)} />}
        primary={{ label: RESTORE, onPress: () => setAsking(true), disabled: limit !== null, reason: limit ?? undefined }}
      />
      <div className="phone-version" data-text-size={textSize}>
        <p className="phone-version__facts">
          <time dateTime={new Date(entry.at).toISOString()}>{whenLabel(entry.at)}</time>
          {since === null ? null : since.kind === 'page' ? (
            ' · Compared with the page as it is now.'
          ) : since.kind === 'beside' ? (
            <>
              {' · Compared with '}
              <Bidi>{since.label}</Bidi>.
            </>
          ) : (
            <>
              {' · Changes since '}
              <Bidi>{since.label}</Bidi>.
            </>
          )}
        </p>
        {entry.kind === 'server' && entry.editors.length > 0 ? (
          <p className="phone-version__facts">
            {entry.editors.map((person) => (
              <span className="phone-history__editor" key={person.userId}>
                <span className="vh-dot" data-color-index={colorIndex(person.color)} aria-hidden="true" />
                {personName(person)}
              </span>
            ))}
          </p>
        ) : null}
        {loading.state === 'loading' ? <p className="phone-history__note">Opening…</p> : null}
        {loading.state === 'failed' ? <p className="phone-history__note">This version could not be opened. Try again.</p> : null}
        {loading.state === 'ready' ? (
          <>
            {entry.kind === 'server' && loading.since !== null && loading.since.kind !== 'beside' && !loading.changes.attributed ? (
              <p className="phone-version__facts">Who made each change is no longer kept for this version.</p>
            ) : null}
            <div className="vh-lens-page phone-version__page">
              <PageView doc={loading.doc} changes={loading.changes} people={loading.people} since={loading.since} />
            </div>
          </>
        ) : null}
      </div>
      <DockedToolbar
        label="Versions"
        start={{ label: 'Older', disabled: older === undefined, onPress: () => older && onPick(older) }}
        end={{ label: 'Newer', disabled: newer === undefined, onPress: () => newer && onPick(newer) }}
      />
      <Alert
        open={asking}
        title="Restore this version?"
        // The desk's one sentence (`restoreSentence`), less the key a phone has none of.
        message={history.shared ? 'The page as it is now stays in the history.' : 'Your current draft stays one Undo away.'}
        buttons={[
          { label: CANCEL_LABEL, cancel: true, onPress: () => setAsking(false) },
          {
            label: RESTORE,
            onPress: () => {
              setAsking(false)
              history.restoreEntry(entry, onRestored)
            },
          },
        ]}
      />
      <Sheet
        open={noting !== null}
        onClose={() => setNoting(null)}
        title={note ? 'Edit what changed' : 'Say what changed'}
        close={null}
        cancel={() => setNoting(null)}
        act={{
          label: 'Save',
          onAct: () => {
            if (entry.kind === 'saved' && noting !== null) history.describe(entry.version.id, noting)
            setNoting(null)
          },
        }}
        modal
        holdOnSwipe
        className="phone-history-sheet"
      >
        <div className="phone-version__note">
          <PhoneField label="What changed in this version" labelHidden multiline value={noting ?? ''} onChange={setNoting} />
        </div>
      </Sheet>
      <FailedLine why={history.problem} className="phone-failed" />
    </>
  )
}

/* ---- Cuts (mocks 67 and 67b) ----------------------------------------------------------- */

export interface PhoneCutsProps {
  /** Back to the project's own screen, which pushed the list. */
  back: TopBarBack
  /** Restore a section, and show it back in the page; why it could not come back, or null. */
  onRestore: (cutId: string) => string | null
}

/** What a row shows whole when it is tapped: a removed section, or a removed take. */
interface Shown {
  key: string
  title: string
  text: string
  restore: () => void
}

export function PhoneCuts({ back, onRestore }: PhoneCutsProps) {
  const { cuts, takes, activeDocument, restoreTake, liveRole } = useStudio()
  const help = useHelpRow()
  const limit = roleLimit(liveRole, 'edit')
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState<Shown | null>(null)
  /** The last Restore pressed: the cut, and why it did not come back (null when it did), said
   *  under its row and on its page (ADR 0237 C-4). */
  const [stopped, setStopped] = useState<{ cutId: string; why: string | null } | null>(null)
  useHistoryLayer(shown !== null, () => setShown(null))
  const sections = activeDocument?.sections ?? []
  const removed = activeDocument ? cuts(activeDocument.id) : []
  const removedTakes = takes.takes.filter((take) => take.state === 'cut')
  const q = query.trim().toLowerCase()
  const found = q ? removed.filter((cut) => cut.title.toLowerCase().includes(q) || cut.preview.toLowerCase().includes(q)) : removed
  const foundTakes = q ? removedTakes.filter((take) => take.preview.toLowerCase().includes(q)) : removedTakes
  const any = removed.length > 0 || removedTakes.length > 0

  if (shown)
    return (
      <div className="phone-cuts phone-cuts--cut">
        <TopBar
          title={shown.title}
          back={{ accessibleName: backTo(CUTS), onBack: () => setShown(null) }}
          actions={<MoreButton items={[help]} menuLabel={shown.title} />}
          primary={{ label: RESTORE, onPress: shown.restore, disabled: limit !== null, reason: limit ?? undefined }}
        />
        <FailedLine why={stopped?.cutId === shown.key && stopped.why} className="phone-failed" />
        <div className="phone-cut">
          {splitBody(shown.text)
            .filter((chunk) => chunk.text.trim() !== '')
            .map((chunk, index) => (
              <p className="phone-cut__para" key={index} {...autoDir(chunk.text)}>
                {chunk.text}
              </p>
            ))}
        </div>
      </div>
    )

  return (
    <div className="phone-cuts">
      <TopBar title={CUTS} back={back} actions={<MoreButton items={[help]} />} />
      {any ? <SearchBand label="Search cuts" placeholder="Search cuts" value={query} onChange={setQuery} /> : <p className="w-empty phone-history__empty">No cuts yet.</p>}
      {removed.length > 0 && found.length === 0 ? <p className="w-empty phone-history__empty">No cuts match your search.</p> : null}
      {found.length > 0 ? (
        <PlainList>
          {found.map((cut) => {
            const title = cut.title.trim() || 'Untitled section'
            const restore = () => setStopped({ cutId: cut.id, why: onRestore(cut.id) })
            return (
              <CutRow
                key={cut.id}
                title={title}
                lines={[cut.preview, `Cut ${relativeTime(cut.cutAt)}`]}
                limit={limit}
                onOpen={() => setShown({ key: cut.id, title, text: cut.section.body, restore })}
                onRestore={restore}
                stopped={stopped?.cutId === cut.id && stopped.why}
              />
            )
          })}
        </PlainList>
      ) : null}
      {foundTakes.length > 0 ? (
        <ListGroup heading="Removed takes" className="phone-cuts__takes">
          {foundTakes.map((take) => {
            const title = take.preview || '—'
            const when = relativeTime(take.createdAt)
            // Restored, a take is an alternate again, in its section's takes; the tray stays.
            const restore = () => {
              restoreTake(take.id)
              setShown(null)
            }
            return (
              <CutRow
                key={take.id}
                title={title}
                lines={[takeSectionLabel(take, takes, sections), when ? `Cut ${when}` : '']}
                limit={limit}
                onOpen={() => setShown({ key: take.id, title, text: take.text, restore })}
                onRestore={restore}
              />
            )
          })}
        </ListGroup>
      ) : null}
    </div>
  )
}

/** A cut's row (88): its title, the start of its text, when it was cut; Restore on a swipe, on
 *  a held finger and in the row's ⋯. A tap shows it whole. */
function CutRow({
  title,
  lines,
  limit,
  onOpen,
  onRestore,
  stopped,
}: {
  title: string
  lines: readonly [string, string]
  limit: string | null
  onOpen: () => void
  onRestore: () => void
  /** Why its Restore did not go through, said under the row, or nothing. */
  stopped?: string | false | null
}) {
  const [row, setRow] = useState<HTMLLIElement | null>(null)
  const [held, setHeld] = useState(false)
  const holdRef = useLongPress(() => setHeld(true))
  const items: MenuBarItem[] = [{ kind: 'action', id: 'cut.restore', label: RESTORE, run: onRestore, ...limited(limit) }]
  const [second, third] = lines
  return (
    <SwipeRow
      className="phone-item phone-item--3 phone-cut-row"
      fullSwipe
      acts={[{ id: 'restore', label: RESTORE, onAct: onRestore }]}
      rowRef={setRow}
      after={<FailedLine why={stopped} className="phone-failed phone-cut-row__stopped" />}
    >
      <button type="button" className="phone-item__main" ref={holdRef} onClick={onOpen}>
        <span className="phone-item__text">
          <Bidi className="phone-item__line1">{title}</Bidi>
          {second ? <Bidi className="phone-item__line2">{second}</Bidi> : null}
          {third ? <span className="phone-item__line3">{third}</span> : null}
        </span>
      </button>
      <span className="phone-item__trailing">
        <MoreButton place="row" items={items} label={`More actions for ${title}`} hint="More actions" menuLabel={title} />
      </span>
      {held ? <ContextMenu label={title} items={items} x={0} y={0} lift={row} onClose={() => setHeld(false)} /> : null}
    </SwipeRow>
  )
}
