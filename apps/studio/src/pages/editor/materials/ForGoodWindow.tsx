/**
 * DELETE FOR GOOD (C9-4; ADR 0259 point 2) — a `StudioWindow` variant, opened by a material's row
 * of that name. It asks once: what goes, where the material's words stand on the pages, each a
 * press away, and what cannot be reached. Words on a page are the writer's to take out.
 *
 * AFTERWARDS THE LIST STAYS while any of those words do: the window shows it, a pressed place
 * closes the window and goes there, and the notice that stays ("Show") opens it again. A place
 * leaves the list as its words leave the page. Nothing of the words is stored, so the list ends
 * with the tab.
 *
 * IN A SHARED PROJECT the server takes it out, for everyone (`deletedMaterialRoutes.ts`), and it
 * leaves this page as any deletion somebody else makes does. In one of the writer's own this
 * device does (`features/session/deletedMaterials.ts`).
 *
 * Precedent: GitHub's removal of sensitive data (every earlier version is rewritten, what is left
 * is named, copies already taken cannot be reached) and Zotero's deletion, copied from
 * `docs/studio/reference/patterns/deleting-a-material-for-good.md` (ADR 0259).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { isolateAuto, projectIdOf, type StudioDocument, type WordsPlace } from '@katib/core'
import { deletionOf, goneMaterials, withoutMaterials } from '@katib/core/deleteForGood'
import { placesOfWords, wordsOfMaterials, type MaterialWords, type MaterialWordsPlace } from '@katib/core/materialWordsOnPages'
import { Bidi, Words } from '@katib/ui'
import { infoNotice, type Notice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { FailedLine } from '@/shared/NoticeToast'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { StudioWindow } from '@/shared/StudioWindow'
import { materialName } from './materialName'

/** The material asked about, or one that is gone whose words still stand on the pages. */
export type AskedForGood = { materialId: string } | { name: string; words: MaterialWords; shown: boolean; finished: boolean }

/** The writing has stopped this long before the list is read again. */
const WRITTEN_MS = 600
/** As much of a place's words as says which place it is. */
const SHOWN_WORDS = 14

const placesCount = (count: number) => (count === 1 ? '1 place' : `${count} places`)
const shorter = (words: string) => {
  const all = words.trim().split(/\s+/u)
  return all.length > SHOWN_WORDS ? `${all.slice(0, SHOWN_WORDS).join(' ')}…` : all.join(' ')
}

export interface ForGoodWindowProps {
  asked: AskedForGood
  onAsk: (asked: AskedForGood | null) => void
  onGoTo: (place: WordsPlace) => void
}

export default function ForGoodWindow({ asked, onAsk, onGoTo }: ForGoodWindowProps) {
  const { activeDocument, activeProject, projectMaterials, loadTheJob, liveRole, liveMe, refreshProjects, backupFolderStatus, notice, showNotice } = useStudio()
  const { versions, trash, live, viewState, projects } = useStudioStorage()
  const shared = liveRole !== null
  const [held, setHeld] = useState<readonly StudioDocument[] | null>(null)
  const [state, setState] = useState<'asking' | 'deleting' | 'failed'>('asking')
  /** The backups folder the studio may not write in now, by its name. */
  const folder = !shared && backupFolderStatus.kind === 'paused' ? backupFolderStatus.name : null
  const gone = 'words' in asked ? asked : null
  const materialId = 'materialId' in asked ? asked.materialId : null

  useEffect(() => {
    let on = true
    void loadTheJob().then(
      (rows) => on && setHeld(rows.map(({ document }) => document)),
      () => on && setHeld([]),
    )
    return () => {
      on = false
    }
  }, [loadTheJob, activeDocument?.id])

  // The open page as it was when the writing last stopped.
  const [page, setPage] = useState(activeDocument)
  useEffect(() => {
    const written = setTimeout(() => setPage(activeDocument), WRITTEN_MS)
    return () => clearTimeout(written)
  }, [activeDocument])
  const documents = useMemo(() => held?.map((document) => (document.id === page?.id ? page : document)) ?? null, [held, page])

  const material = projectMaterials.find(({ id }) => id === materialId)
  const name = gone?.name ?? (material ? materialName(material) : '')
  const deletion = useMemo(() => {
    if (!documents || !activeProject || materialId === null) return null
    const liveMaterials = [...documents.flatMap((document) => document.materials ?? []), ...projectMaterials]
    const ofProject = (document: StudioDocument) => projectIdOf(document) === activeProject.id
    // The server asks its own versions which files are still named.
    const kept = shared
      ? []
      : [
          ...versions.listAllVersions().map(({ snapshot }) => snapshot),
          ...trash.listTrash().flatMap((record) => [record.document, ...record.versions.map(({ snapshot }) => snapshot)]),
        ]
          .filter(ofProject)
          .flatMap((document) => document.materials ?? [])
    return deletionOf(materialId, liveMaterials, kept)
  }, [documents, activeProject, projectMaterials, materialId, shared, versions, trash])
  const words = useMemo(
    () => gone?.words ?? (documents && deletion ? wordsOfMaterials(documents, goneMaterials(deletion).ids, projectMaterials) : null),
    [gone, documents, deletion, projectMaterials],
  )
  const places = useMemo(() => (documents && words ? placesOfWords(documents, words) : null), [documents, words])

  // The notice that keeps the list while the window is closed, put back when another passed over it.
  const ours = useRef<Notice | null>(null)
  const left = gone && !gone.shown ? (places?.length ?? null) : null
  useEffect(() => {
    // Shown again by the notice's own button: the next close says it afresh.
    if (gone?.shown) ours.current = null
    if (!gone || left === null) return
    if (left === 0) {
      if (ours.current !== null && notice === ours.current) showNotice(infoNotice(`None of the words of ${isolateAuto(gone.name)} are on the pages now.`))
      return onAsk(null)
    }
    if (notice !== null) return
    // Dismissed: the writer is done with it.
    if (ours.current !== null) return onAsk(null)
    ours.current = {
      ...infoNotice(`Words of ${isolateAuto(gone.name)} are still on the pages.`),
      sticky: true,
      action: { label: 'Show', run: () => onAsk({ ...gone, shown: true }) },
    }
    showNotice(ours.current)
  }, [gone, left, notice, onAsk, showNotice])
  useEffect(() => {
    if (notice !== null && notice !== ours.current) ours.current = null
  }, [notice])

  const close = useCallback(() => {
    if (state === 'deleting') return
    onAsk(gone && places?.length ? { ...gone, shown: false } : null)
  }, [state, onAsk, gone, places])

  const goTo = (place: MaterialWordsPlace) => {
    close()
    onGoTo(place)
  }

  const confirm = async () => {
    if (!deletion || !words || !activeProject || !activeDocument) return
    setState('deleting')
    let finished = true
    try {
      if (shared) {
        const sharedId = live.sharedIdOf(activeDocument.id)
        const { deleteMaterialsForGood } = await import('@/features/sharing/sharingClient')
        const answer = sharedId === null ? null : await deleteMaterialsForGood(sharedId, deletion)
        if (answer === null) return setState('failed')
        finished = answer.finished
      } else {
        const at = new Date().toISOString()
        const before = activeProject.deletedMaterials ?? []
        const known = new Set(before.map(({ id }) => id))
        const added = deletion.filter(({ id }) => !known.has(id)).map((one) => ({ ...one, at, ...(liveMe ? { by: liveMe } : {}) }))
        const { deleteOnThisDevice } = await import('@/features/session/deletedMaterials')
        await deleteOnThisDevice({ viewState, projects }, { ...withoutMaterials(activeProject, goneMaterials(deletion)), deletedMaterials: [...before, ...added], updatedAt: at })
        await refreshProjects()
      }
    } catch (error) {
      console.error('A material could not be deleted for good', error)
      return setState('failed')
    }
    setState('asking')
    if (places?.length) return onAsk({ name, words, shown: true, finished })
    onAsk(null)
    showNotice(infoNotice(`Deleted for good: ${isolateAuto(name)}.`))
  }

  if (!documents || !places || (!gone && !material)) return null
  const titleOf = new Map(documents.map((document) => [document.id, document]))
  return (
    <StudioWindow open={gone?.shown ?? true} title={gone ? 'Deleted for good' : 'Delete for good'} onClose={close} variant="deleted">
      <div className="acct-form">
        {gone ? null : (
          <p className="w-value acct-value">
            This deletes “<Bidi>{name}</Bidi>”{material?.file ? ', its file' : ''} and every link to it from this project and all its earlier
            versions{shared ? ', for everyone in it' : ''}. It cannot be undone.
          </p>
        )}
        {gone && !gone.finished ? <p className="w-note acct-value">The server is still going over the earlier versions.</p> : null}
        {places.length > 0 ? (
          <div className="acct-section">
            <p className="w-value acct-value">
              Its words {gone ? 'are still' : 'are also'} on your pages, in {placesCount(places.length)}. They stay until you take them out.
            </p>
            <ul className="ed-findings-list ed-findings-list--places acct-wide">
              {places.map((place) => {
                const document = titleOf.get(place.documentId)
                const section = document?.sections.find(({ id }) => id === place.sectionId)
                return (
                  <li key={`${place.documentId}/${place.sectionId}/${place.field}/${place.start}`}>
                    <button type="button" className="ed-findings-row" onClick={() => goTo(place)}>
                      <Words className="w-meta ed-findings-kind">{(titleOf.size > 1 ? document?.title.trim() : section?.title.trim()) || 'Untitled'}</Words>
                      <Words className="w-value ed-findings-msg">{shorter(place.words)}</Words>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ) : null}
        {gone ? null : (
          <p className="w-note acct-value">
            A copy somebody has already downloaded still has it.
            {shared ? ' The server keeps a copy of it for up to 30 days more.' : null}
            {folder === null ? null : (
              <>
                {' '}
                So do the copies in your folder “<Bidi>{folder}</Bidi>”.
              </>
            )}
            {documents.some(({ comments }) => comments?.some(({ verdict }) => verdict))
              ? ' Words you quoted from it stay in earlier versions of your pages, and in what was approved.'
              : ' Words you quoted from it stay in earlier versions of your pages.'}
          </p>
        )}
        {state === 'failed' ? <FailedLine why="Sorry, it could not be deleted." hint={shared ? 'Check your connection and try again.' : 'Try again.'} /> : null}
        <div className="acct-actions">
          {gone ? (
            <button type="button" className="ed-control" onClick={close}>
              Done
            </button>
          ) : (
            <>
              <button type="button" className="ed-control acct-delete" disabled={state === 'deleting'} onClick={() => void confirm()}>
                {state === 'deleting' ? 'Deleting…' : 'Delete for good'}
              </button>
              <button type="button" className="ed-control" disabled={state === 'deleting'} onClick={close}>
                Cancel
              </button>
            </>
          )}
        </div>
      </div>
    </StudioWindow>
  )
}
