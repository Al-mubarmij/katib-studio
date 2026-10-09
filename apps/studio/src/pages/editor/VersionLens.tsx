import { useEffect, useRef, useState } from 'react'
import type { StudioDocument } from '@katib/core'
import type { HistoryPerson } from '@katib/core/sharedProject'
import type { Node as PMNode } from 'prosemirror-model'
import { EditorState } from 'prosemirror-state'
import { Decoration, DecorationSet, EditorView } from 'prosemirror-view'
import { Bidi, autoDir } from '@katib/ui'
import { canvasSchema } from '@/shared/canvas/schema'
import { passageLanguagePlugin } from './canvas/passageLanguage'
import { titleOffPagePlugin } from './canvas/titleOffPage'
import { docToProse } from './canvas/sync'
import { NO_CHANGES, versionChanges, type VersionChanges } from './versionChanges'
import { colorIndex, personName, whenLabel, type HistoryEntry, type SavedEntry } from './versionHistoryModel'
import './versionHistory.css'

/**
 * THE PAGE AS IT WAS (S-7; ADR 0236 §1 point 7, the checkpoint's screen 11) — a temporary
 * centre read lens, the same seam every other read lens opens through, so no route can leave
 * it behind. Picking a version in Version history shows its page here, read-only, with what
 * changed since the version before highlighted: in each person's colour where the steps and
 * their authors are known (a shared document's version, `versionChanges.ts`), in the one
 * neutral highlight where they are not (a saved version, or a shared one whose steps the
 * server no longer keeps, which one line says). "Return to manuscript" is the way back.
 * It receives versions and never a write callback: restoring and naming live in the panel.
 * A phone draws the same page in its own screen (`pages/phone/historyAndCuts.tsx`), from
 * `useVersionPage` and `PageView`.
 *
 * Precedent: Google Docs' version history, which shows the picked version in place of the
 * document with each editor's changes in their colour, and Figma's, which previews a version
 * in the viewport rather than a separate diff screen (reference/shared-projects-grounding-2026-09-23.md
 * part A §7). The highlight and strike of the neutral case are the HTML `<ins>`/`<del>`
 * convention the comparison it replaces used (research/trash-and-version-history-patterns.md).
 */

/** What a picked version is compared with (see `VersionView`). */
export type VersionBase = SavedEntry | 'page' | null

/** A picked version, and what its page is compared with: for a saved version, the saved one
 *  before it, the page as it is now (the offline notice's Compare), or nothing; a server
 *  version is always compared with the version before it, which the server sends with it. */
export interface VersionView {
  readonly entry: HistoryEntry
  readonly base: VersionBase
}

interface VersionLensProps {
  view: VersionView
  documentId: string
  /** The shared project's id on the server, for a server version. */
  sharedId: string | null
  /** The page as it is now, for `base: 'page'`. */
  page: StudioDocument | null
  onReturn: () => void
}

/** What the highlights are measured from: the page as it is now, or a version (its name or
 *  its time); `null` for the first version, which has nothing before it. */
type Since = { kind: 'page' } | { kind: 'version'; label: string } | null

interface Loaded {
  doc: PMNode
  changes: VersionChanges
  people: ReadonlyMap<string, HistoryPerson>
  since: Since
}

type Loading = { state: 'loading' } | { state: 'failed' } | ({ state: 'ready' } & Loaded)

function manuscriptOf(document: StudioDocument): PMNode {
  return docToProse(document)
}

export function labelOf(entry: HistoryEntry): string {
  return entry.name ?? whenLabel(entry.at)
}

/** A saved version's page, compared with its base: worked out at once, from what is held. */
function savedPage(entry: SavedEntry, base: VersionBase, page: StudioDocument | null): Loaded {
  const doc = manuscriptOf(entry.version.snapshot)
  const baseDocument = base === 'page' ? page : base === null ? null : base.version.snapshot
  return {
    doc,
    changes: baseDocument ? versionChanges(manuscriptOf(baseDocument), doc, null) : NO_CHANGES,
    people: new Map(),
    since: base === 'page' ? { kind: 'page' } : base === null ? null : { kind: 'version', label: labelOf(base) },
  }
}

export function useVersionPage(view: VersionView, documentId: string, sharedId: string | null, page: StudioDocument | null): Loading {
  const { entry, base } = view
  const [loading, setLoading] = useState<Loading>({ state: 'loading' })
  // The page as it is now is read once, when the lens opens on it: typing elsewhere does not
  // move what is being compared.
  const pageRef = useRef(page)
  useEffect(() => {
    if (entry.kind === 'saved') {
      setLoading({ state: 'ready', ...savedPage(entry, base, pageRef.current) })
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
      .then((content) => {
        if (!current) return
        if (!content) {
          setLoading({ state: 'failed' })
          return
        }
        const doc = canvasSchema.nodeFromJSON(content.doc)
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
  }, [entry, base, documentId, sharedId])
  return loading
}

/** The version's page: the canvas's own schema and look, read-only, with the changes drawn on. */
export function PageView({ doc, changes, people }: Loaded) {
  const mountRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return
    const colorOf = (author: string | null): Record<string, string> => {
      const person = author === null ? undefined : people.get(author)
      return person ? { 'data-color-index': String(colorIndex(person.color)) } : {}
    }
    const decorations = DecorationSet.create(doc, [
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
      // Each passage's `lang`, as on the live page (ADR 0240 §5), and no line for the
      // document's name, as the live page draws none (`titleOffPage.ts`).
      state: EditorState.create({ doc, plugins: [passageLanguagePlugin(), titleOffPagePlugin()] }),
      editable: () => false,
      decorations: () => decorations,
      attributes: { class: 'pc-editor vh-page' },
    })
    return () => view.destroy()
  }, [doc, changes, people])
  return <div ref={mountRef} />
}

export function VersionLens({ view, documentId, sharedId, page, onReturn }: VersionLensProps) {
  const loading = useVersionPage(view, documentId, sharedId, page)
  const { entry } = view
  const editors = entry.kind === 'server' ? entry.editors : []
  return (
    <section className="ed-version-compare vh-lens" aria-label="Past version">
      <header className="ed-version-compare-header">
        <div>
          <p className="ed-version-compare-kicker">Read-only</p>
          <h2 {...autoDir(labelOf(entry))}>{labelOf(entry)}</h2>
          {entry.name !== null && <time className="vh-lens-when" dateTime={new Date(entry.at).toISOString()}>{whenLabel(entry.at)}</time>}
        </div>
        <button type="button" className="ed-version-compare-return" onClick={onReturn}>
          Return to manuscript
        </button>
      </header>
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
          {loading.since !== null && (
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
          {entry.kind === 'server' && loading.since !== null && !loading.changes.attributed && (
            <p className="w-meta vh-lens-note">Who made each change is no longer kept for this version.</p>
          )}
          <div className="vh-lens-page">
            <PageView doc={loading.doc} changes={loading.changes} people={loading.people} since={loading.since} />
          </div>
        </>
      )}
    </section>
  )
}
