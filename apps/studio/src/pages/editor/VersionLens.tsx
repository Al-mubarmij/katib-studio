import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { languageOfText, type StudioDocument } from '@katib/core'
import type { HistoryPerson, HistoryVersionContent } from '@katib/core/sharedProject'
import { formatFor } from '@katib/packs'
import type { Node as PMNode } from 'prosemirror-model'
import { EditorState } from 'prosemirror-state'
import { Decoration, DecorationSet, EditorView } from 'prosemirror-view'
import { Bidi, autoDir } from '@katib/ui'
import { BackControl } from '@/shared/BackControl'
import { canvasSchema } from '@/shared/canvas/schema'
import { Tooltip } from '@/shared/Tooltip'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { lineDirectionPlugin } from './canvas/headingLine'
import { passageLanguagePlugin } from './canvas/passageLanguage'
import { titleOffPagePlugin } from './canvas/titleOffPage'
import { docToProse } from './canvas/sync'
import { useType } from './typeParts'
import { NO_CHANGES, versionChanges, type VersionChanges } from './versionChanges'
import { RestoreConfirm } from './RestoreConfirm'
import { useShowChanges, useVersionActs } from './versionHistoryActs'
import { colorIndex, personName, whenLabel, type HistoryEntry, type SavedEntry } from './versionHistoryModel'
import './versionHistory.css'
import { FailedLine } from '@/shared/NoticeToast'

/**
 * THE PAGE AS IT WAS (S-7, S-14; ADR 0236 §1 point 7) — the centre while Version history is
 * open, through the same seam every other read lens opens through, so no route can leave it
 * behind. The picked version's page, read-only, with what changed since the version before
 * highlighted: in each person's colour where the steps and their authors are known (a shared
 * document's version, `versionChanges.ts`), in the one neutral highlight where they are not
 * (a saved version, or a shared one whose steps the server no longer keeps, which one line
 * says); "Show changes" off in the panel draws it plain. The offline notice's Review shows two
 * versions beside each other, the page before somebody's offline changes and the page as they
 * had it, each with its own Restore (C9-1). Back at the top left closes Version
 * history and gives the editable page back; "Restore this version" at the top asks once, in
 * place, then makes the picked version the document. A phone draws the same page in its own
 * screen (`pages/phone/historyAndCuts.tsx`), from `useVersionPage` and `PageView`.
 *
 * Precedent: Google Docs' version history, copied from
 * `docs/studio/reference/patterns/version-history-in-a-document.md` (ADR 0237), rows 21 and 25
 * to 27: the picked version in place of the document, each editor's changes in their colour,
 * "Restore this version" at the top, then "Restore", and "Back" at the top left. The highlight
 * and strike of the neutral case are the HTML `<ins>`/`<del>` convention the comparison it
 * replaces used (research/trash-and-version-history-patterns.md).
 */

/** What a picked version is compared with (see `VersionView`). */
export type VersionBase = HistoryEntry | 'page' | null

/** A picked version, and what its page is compared with: for a saved version, the saved one
 *  before it, the page as it is now (the offline notice's Compare), or nothing; a server
 *  version with the version before it, which the server sends with it, or with an earlier one
 *  named here (Catch up's Compare, from when somebody last opened the page). */
export interface VersionView {
  readonly entry: HistoryEntry
  readonly base: VersionBase
  /** The page as it stands, where no version holds it yet (Catch up's Compare): `entry` then says
   *  only when, and there is nothing to restore. */
  readonly now?: PMNode
  /** The version shown beside it, each with the words the other does not have highlighted: the
   *  page before somebody's offline changes and the page as they had it (C9-1). */
  readonly beside?: HistoryEntry | undefined
}

interface VersionLensProps {
  /** The picked version, or none: the list is on its way, or has none. */
  view: VersionView | null
  documentId: string
  /** The shared project's id on the server, for a server version. */
  sharedId: string | null
  /** The page as it is now, for `base: 'page'`, and its name for Back. */
  page: StudioDocument
  /** Back: Version history closes. */
  onReturn: () => void
  /** The picked version is the document now. */
  onRestored: () => void
}

/** What the highlights are measured from: the page as it is now, or a version (its name or
 *  its time), or the one shown beside it; `null` for the first version, which has nothing
 *  before it. */
type Since = { kind: 'page' } | { kind: 'version'; label: string } | { kind: 'beside'; label: string } | null

interface Loaded {
  doc: PMNode
  changes: VersionChanges
  people: ReadonlyMap<string, HistoryPerson>
  since: Since
  /** The whole document, where its Format's page is its own (`Format.ownPage`) and draws it. */
  own?: StudioDocument | null
}

type Loading = { state: 'loading' } | { state: 'failed' } | ({ state: 'ready' } & Loaded)

const hasOwnPage = (document: StudioDocument | null) => document !== null && formatFor(document.formatId).ownPage !== undefined

/** A server version of a document whose page is its own, whole. */
async function ownDocument(records: HistoryVersionContent['records'], documentId: string, doc: PMNode) {
  const { collectionsView, manuscriptCodec, readDocument } = await import('@/pages/share/sharedManuscript')
  return readDocument(collectionsView(records), documentId, manuscriptCodec.read(doc))
}

function manuscriptOf(document: StudioDocument): PMNode {
  return docToProse(document)
}

export function labelOf(entry: HistoryEntry): string {
  return entry.name ?? whenLabel(entry.at)
}

/** A saved version's page, compared with its base: worked out at once, from what is held. */
function savedPage(entry: SavedEntry, base: SavedEntry | 'page' | null, page: StudioDocument | null): Loaded {
  const doc = manuscriptOf(entry.version.snapshot)
  if (hasOwnPage(page)) return { doc, changes: NO_CHANGES, people: new Map(), since: null, own: entry.version.snapshot }
  const baseDocument = base === 'page' ? page : base === null ? null : base.version.snapshot
  return {
    doc,
    changes: baseDocument ? versionChanges(manuscriptOf(baseDocument), doc, null) : NO_CHANGES,
    people: new Map(),
    since: base === 'page' ? { kind: 'page' } : base === null ? null : { kind: 'version', label: labelOf(base) },
  }
}

/** A version's page alone, from what is held or from the server; `null` where it is not there. */
async function pageOf(entry: HistoryEntry, documentId: string, sharedId: string | null, own: boolean): Promise<{ doc: PMNode; own: StudioDocument | null } | null> {
  if (entry.kind === 'saved') return { doc: manuscriptOf(entry.version.snapshot), own: own ? entry.version.snapshot : null }
  if (sharedId === null) return null
  const client = await import('@/features/sharing/sharingClient')
  const content = await client.fetchVersion(sharedId, documentId, entry.id)
  if (!content) return null
  const doc = canvasSchema.nodeFromJSON(content.doc)
  return { doc, own: own ? await ownDocument(content.records, documentId, doc) : null }
}

export function useVersionPage(view: VersionView, documentId: string, sharedId: string | null, page: StudioDocument | null): Loading {
  const { entry, base, beside, now } = view
  const [loading, setLoading] = useState<Loading>({ state: 'loading' })
  // The page as it is now is read once, when the lens opens on it: typing elsewhere does not
  // move what is being compared.
  const pageRef = useRef(page)
  useEffect(() => {
    const other = beside ?? (entry.kind === 'server' && base !== 'page' ? base : null)
    if (other) {
      let current = true
      setLoading({ state: 'loading' })
      const own = hasOwnPage(pageRef.current)
      const page = now ? { doc: now, own: own ? pageRef.current : null } : pageOf(entry, documentId, sharedId, own)
      void Promise.all([page, pageOf(other, documentId, sharedId, own)])
        .then(([one, was]) => {
          if (!current) return
          if (!one || !was) {
            setLoading({ state: 'failed' })
            return
          }
          // What the other has and this one does not is highlighted on the other.
          const changes = one.own && !beside ? NO_CHANGES : versionChanges(was.doc, one.doc, null)
          const since = { kind: beside ? 'beside' : 'version', label: labelOf(other) } as const
          setLoading({ state: 'ready', ...one, changes: beside ? { ...changes, removed: [] } : changes, people: new Map(), since })
        })
        .catch(() => {
          if (current) setLoading({ state: 'failed' })
        })
      return () => {
        current = false
      }
    }
    if (entry.kind === 'saved') {
      setLoading({ state: 'ready', ...savedPage(entry, base as SavedEntry | 'page' | null, pageRef.current) })
      return
    }
    if (sharedId === null) {
      setLoading({ state: 'failed' })
      return
    }
    let current = true
    setLoading({ state: 'loading' })
    void import('@/features/sharing/sharingClient')
      .then((client) => client.fetchVersion(sharedId, documentId, entry.id))
      .then(async (content) => {
        const doc = content && canvasSchema.nodeFromJSON(content.doc)
        const own = doc && hasOwnPage(pageRef.current) ? await ownDocument(content.records, documentId, doc) : null
        if (!current) return
        if (!doc) {
          setLoading({ state: 'failed' })
          return
        }
        if (own) return setLoading({ state: 'ready', doc, changes: NO_CHANGES, people: new Map(), since: null, own })
        const previous = content.previous ? canvasSchema.nodeFromJSON(content.previous.doc) : null
        setLoading({
          state: 'ready',
          doc,
          changes: previous ? versionChanges(previous, doc, content.steps) : NO_CHANGES,
          people: new Map(content.people.map((person) => [person.userId, person])),
          since: content.previous ? { kind: 'version', label: whenLabel(content.previous.at) } : null,
        })
      })
      .catch(() => {
        if (current) setLoading({ state: 'failed' })
      })
    return () => {
      current = false
    }
  }, [entry, base, beside, now, documentId, sharedId])
  return loading
}

/** The version's page, drawn by the Format's own where it has one. */
export function PageView(loaded: Loaded & { plain?: boolean }) {
  const page = loaded.own ? formatFor(loaded.own.formatId).ownPage : undefined
  const Version = useType()?.parts.views?.[`type.${page}`]?.Version
  return loaded.own ? Version ? <Version document={loaded.own} /> : null : <WrittenPage {...loaded} />
}

/** The version's writing: the canvas's own schema and look, read-only, with the changes drawn on
 *  unless `plain` ("Show changes" off). */
function WrittenPage({ doc, changes, people, plain = false }: Loaded & { plain?: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const colorOf = (author: string | null): Record<string, string> => {
      const person = author === null ? undefined : people.get(author)
      return person ? { 'data-color-index': String(colorIndex(person.color)) } : {}
    }
    const decorations = plain ? DecorationSet.empty : DecorationSet.create(doc, [
      ...changes.added.map((range) => Decoration.inline(range.from, range.to, { class: 'vh-added', ...colorOf(range.author) })),
      ...changes.removed.map((removed, index) =>
        Decoration.widget(
          removed.at,
          () => {
            const element = document.createElement('del')
            element.className = 'vh-removed'
            element.textContent = removed.text
            for (const [name, value] of Object.entries(colorOf(removed.author))) element.setAttribute(name, value)
            return element
          },
          { side: -1, key: `removed-${index}` },
        ),
      ),
    ])
    const view = new EditorView(mount, {
      // Each passage's `lang` and the way a line with no letters runs, as on the live page
      // (ADR 0240 §5, ADR 0242 §1), and no line for the
      // document's name, as the live page draws none (`titleOffPage.ts`).
      state: EditorState.create({ doc, plugins: [passageLanguagePlugin(), lineDirectionPlugin(languageOfText(doc.textContent, 'en') === 'ar' ? 'rtl' : 'ltr'), titleOffPagePlugin()] }),
      editable: () => false,
      decorations: () => decorations,
      attributes: { class: 'pc-editor vh-page' },
    })
    return () => view.destroy()
  }, [doc, changes, people, plain])
  return <div ref={mountRef} />
}

export function VersionLens({ view, documentId, sharedId, page, onReturn, onRestored }: VersionLensProps) {
  const back = (
    <BackControl className="ed-back vh-back" accessibleName={`Back to ${page.title.trim() || 'Untitled'}`} onBack={onReturn}>
      <span>Back</span>
    </BackControl>
  )
  return (
    <section className="ed-version-compare vh-lens" aria-label="Version history">
      {view?.beside ? (
        <>
          <header className="ed-version-compare-header">{back}</header>
          <div className="vh-beside vh-lens-page">
            {[view, { entry: view.beside, base: null, beside: view.entry }].map((side) => (
              <section key={side.entry.key} className="vh-side" aria-label={labelOf(side.entry)}>
                <PickedVersion view={side} documentId={documentId} sharedId={sharedId} page={page} back={null} onRestored={onRestored} />
              </section>
            ))}
          </div>
        </>
      ) : view ? (
        <PickedVersion key={view.entry.key} view={view} documentId={documentId} sharedId={sharedId} page={page} back={back} onRestored={onRestored} />
      ) : (
        <>
          <header className="ed-version-compare-header">{back}</header>
          <PageAsItIs page={page} />
        </>
      )}
    </section>
  )
}

/** With no version to show, as before a page has any, the page as it is now. */
function PageAsItIs({ page }: { page: StudioDocument }) {
  const loaded = useMemo((): Loaded => ({ doc: manuscriptOf(page), changes: NO_CHANGES, people: new Map(), since: null, own: hasOwnPage(page) ? page : null }), [page])
  return (
    <div className="vh-lens-page">
      <PageView {...loaded} />
    </div>
  )
}

function PickedVersion({ view, documentId, sharedId, page, back, onRestored }: Omit<VersionLensProps, 'view' | 'onReturn'> & { view: VersionView; back: ReactNode }) {
  const { entry } = view
  const loading = useVersionPage(view, documentId, sharedId, page)
  const { shared, limit, problem, restoreEntry } = useVersionActs()
  const confirm = useInlineConfirm(() => restoreEntry(entry, onRestored))
  const [changesShown] = useShowChanges()
  const editors = entry.kind === 'server' ? entry.editors : []
  return (
    <>
      <header className="ed-version-compare-header" ref={confirm.ref}>
        {back}
        <div className="vh-lens-title">
          <h2 {...autoDir(labelOf(entry))}>{labelOf(entry)}</h2>
          {entry.name !== null && <time className="vh-lens-when" dateTime={new Date(entry.at).toISOString()}>{whenLabel(entry.at)}</time>}
        </div>
        {view.now ? null : confirm.isConfirming ? (
          <RestoreConfirm shared={shared} onRestore={confirm.confirm} onCancel={confirm.cancel} />
        ) : (
          <Tooltip label={limit ?? undefined}>
            <button type="button" className="ed-control ed-control--accent vh-restore" aria-disabled={limit !== null || undefined} onClick={limit === null ? confirm.request : undefined}>
              Restore this version
            </button>
          </Tooltip>
        )}
      </header>
      <FailedLine why={problem} className="vh-lens-note" />
      {editors.length > 0 && (
        <ul className="w-meta vh-editors">
          {editors.map((person) => (
            <li key={person.userId}>
              <span className="vh-dot" data-color-index={colorIndex(person.color)} aria-hidden="true" />
              {personName(person)}
            </li>
          ))}
        </ul>
      )}
      {loading.state === 'loading' && <p className="app-shell__view-loading">Opening…</p>}
      {loading.state === 'failed' && <p className="w-note vh-lens-note">This version could not be opened. Try again.</p>}
      {loading.state === 'ready' && (
        <>
          {loading.since !== null && loading.since.kind !== 'beside' && (
            <p className="w-meta vh-lens-note">
              {loading.since.kind === 'page' ? (
                'Compared with the page as it is now.'
              ) : (
                <>
                  Changes since <Bidi>{loading.since.label}</Bidi>.
                </>
              )}
            </p>
          )}
          {entry.kind === 'server' && view.base === null && loading.since !== null && loading.since.kind !== 'beside' && !loading.changes.attributed && (
            <p className="w-meta vh-lens-note">Who made each change is no longer kept for this version.</p>
          )}
          <div className="vh-lens-page">
            <PageView {...loading} plain={!changesShown} />
          </div>
        </>
      )}
    </>
  )
}
