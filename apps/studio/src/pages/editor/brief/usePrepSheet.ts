/**
 * THE PREP SHEET, FOR THE DESK'S PAGE AND THE PHONE'S SCREEN (ADR 0257 VD-20): what it reads, what
 * the writer ticked, where their other projects say it, and its files, once for both (ADR 0046).
 *
 * It is made from what the project holds each time it shows, and nothing of it is kept: the ticks last
 * the visit (`PrepVisit`, the shell's), and the writer's other projects are read here, on this
 * device, and go nowhere from it but into a file the writer makes.
 */
import { useEffect, useMemo, useState } from 'react'
import {
  ARABIC_SCRIPT,
  documentIsPredominantlyArabic,
  exportPresetFacts,
  fileNameStem,
  isPrepSheetEmpty,
  prepBlocks,
  projectIdOf,
  saidFinder,
  spellingsOf,
  type Brief,
  type LexiconEntry,
  type PrepPart,
  type Project,
  type SaidIn,
  type SaidPlace,
  type StudioDocument,
  type TermRenameInput,
} from '@katib/core'
import type { BriefProfile } from '@katib/packs'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { errorNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { loadArabicStemLexicon } from '@/shared/arabicStems'
import { downloadBytes } from '@/shared/download'
import { copyName } from '@/shared/persistence/sharedCopiesStore'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import type { TopBarBack } from '@/shared/phone/TopBar'
import { prepFileOf } from './prepFile'

/** One look at the sheet, held by the shell while the writer is at a place gone to from it. */
export interface PrepVisit {
  /** The words ticked, by their keys (`PrepWord`). */
  ticked: readonly string[]
  /** The entry last gone to, brought back into view on the return. */
  entry?: string
}

export interface PrepSheetSeam {
  /** Null while the Brief shows its fields. */
  visit: PrepVisit | null
  onVisit: (visit: PrepVisit | null) => void
  project: Project | null
  /** The open document as it stands, and every document of the project as it was read. */
  document: StudioDocument
  read: () => Promise<TermRenameInput[]>
  names: readonly LexiconEntry[]
  /** The project's language, where it has set one. */
  language: string | null
  onOpenMaterial: (documentId: string, materialId: string, entry: string) => void
  onOpenName: (id: string, entry: string) => void
  onOpenKeywords: (entry: string) => void
  onOpenPlace: (place: SaidPlace, entry: string) => void
}

export interface PrepSheetProps {
  profile: BriefProfile
  brief: Brief
  seam: PrepSheetSeam
  /** On a phone: back to the Brief. */
  back?: TopBarBack
}

/** A name or a keyword that can be ticked. */
export interface PrepWord {
  key: string
  word: string
  spellings: readonly string[]
}

/** How long the search holds the page before it lets it draw and answer a press. */
const SLICE_MS = 12

/** Every document of the writer's other projects on this device, the newest first: their own, and
 *  this device's copies of the shared projects they are in. Null until they are read. */
function useOtherProjects(project: Project | null): readonly SaidIn[] | null {
  const { documents, live, sharedCopies } = useStudioStorage()
  const { projects } = useStudio()
  const { status } = useAccountContext()
  const personId = status.kind === 'signed-in' ? status.person.id : null
  const [held, setHeld] = useState<readonly SaidIn[] | null>(null)
  const { id, sharedId } = project ?? {}
  useEffect(() => {
    let live_ = true
    const own = new Map(projects.map((one) => [one.id, one]))
    void (async () => {
      const elsewhere = (await documents.list()).filter((summary) => {
        const its = projectIdOf(summary)
        return its !== id && (sharedId === undefined || own.get(its)?.sharedId !== sharedId)
      })
      const [read, copied, copies] = await Promise.all([
        Promise.all(elsewhere.map((summary) => documents.get(summary.id).catch(() => undefined))),
        personId === null ? [] : live.copiedDocuments(personId).catch(() => []),
        personId === null ? [] : sharedCopies.list(personId).catch(() => []),
      ])
      const copyOf = new Map(copies.map((copy) => [copy.sharedId, copy]))
      const found = new Map<string, SaidIn>()
      const add = (document: StudioDocument, projectTitle: string, itsSharedId?: string) => {
        if (found.has(document.id)) return
        found.set(document.id, { documentId: document.id, title: document.title, projectTitle, ...(itsSharedId !== undefined && { sharedId: itsSharedId }), updatedAt: document.updatedAt, sections: document.sections })
      }
      for (const document of read) {
        const its = document && own.get(projectIdOf(document))
        if (document) add(document, its?.title ?? '', its?.sharedId)
      }
      for (const copy of copied) {
        const its = copyOf.get(copy.sharedId)
        if (copy.sharedId !== sharedId) add(copy.document, its ? copyName(its) : '', copy.sharedId)
      }
      if (live_) setHeld([...found.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)))
    })().catch(() => undefined)
    return () => {
      live_ = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- read once a visit: a project saved meanwhile is not a new reading
  }, [documents, live, sharedCopies, id, sharedId, personId])
  return held
}

/** Where they say each ticked word. A library is looked through in slices, so the page stays alive. */
function useSaid(held: readonly SaidIn[] | null, ticked: readonly PrepWord[]): ReadonlyMap<string, readonly SaidPlace[]> {
  const [said, setSaid] = useState<ReadonlyMap<string, readonly SaidPlace[]>>(new Map())
  const wanted = JSON.stringify(ticked.map(({ key, spellings }) => [key, spellings]))
  useEffect(() => {
    if (!held) return
    let live = true
    void (async () => {
      for (const { key, spellings } of ticked) {
        if (said.has(key)) continue
        const stems = spellings.some((spelling) => ARABIC_SCRIPT.test(spelling)) ? await loadArabicStemLexicon().catch(() => undefined) : undefined
        const find = saidFinder(spellings, stems)
        const places: SaidPlace[] = []
        let until = performance.now() + SLICE_MS
        for (const document of held) {
          places.push(...find(document))
          if (performance.now() < until) continue
          await new Promise((resolve) => setTimeout(resolve))
          if (!live) return
          until = performance.now() + SLICE_MS
        }
        if (!live) return
        setSaid((now) => new Map(now).set(key, places))
      }
    })()
    return () => {
      live = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `wanted` is the words; what is found of them is held
  }, [held, wanted])
  return said
}

export function usePrepSheet({ profile, brief, seam }: PrepSheetProps) {
  const { visit, onVisit, project, document: open, read, names, language } = seam
  const { showNotice } = useStudio()
  const [job, setJob] = useState<readonly TermRenameInput[]>([])
  useEffect(() => {
    let live = true
    void read().then(
      (documents) => {
        if (live) setJob(documents)
      },
      () => undefined,
    )
    return () => {
      live = false
    }
  }, [read])
  const from = useMemo(
    // The open document as it stands, and alone until the others have been read.
    () => ({ profile, brief, names, project, documents: job.length === 0 ? [{ document: open, title: open.title }] : job.map((row) => (row.document.id === open.id ? { document: open, title: open.title } : row)) }),
    [profile, brief, names, project, job, open],
  )
  // On the screen the sheet's words are in the project's language, where it has set one.
  const shown = useMemo(() => prepFileOf(from, language), [from, language])!
  const { sheet } = shown

  const words = useMemo<PrepWord[]>(() => {
    const own = sheet.names.map((entry) => ({ key: `name:${entry.id}`, word: entry.word.trim(), spellings: spellingsOf(entry) }))
    const said = new Set(own.flatMap(({ spellings }) => spellings))
    return [...own, ...sheet.keywords.filter((keyword) => !said.has(keyword)).map((keyword) => ({ key: `keyword:${keyword}`, word: keyword, spellings: [keyword] }))]
  }, [sheet])
  const held = useOtherProjects(project)
  const ticked = words.filter(({ key }) => visit?.ticked.includes(key))
  const said = useSaid(held, ticked)

  /** What can be ticked; none where there is nowhere else to look. */
  const choices = held && held.length > 0 ? words : []
  const has: Record<PrepPart, readonly unknown[]> = { ...sheet, said: choices }

  const file = () => {
    // A file is in the project's language or else the writing's, as the hand-off's folder is.
    const made = prepFileOf(from, language ?? (documentIsPredominantlyArabic(open) ? 'ar' : 'en'))!
    const blocks = prepBlocks({ ...made, said: ticked.map(({ key, word }) => ({ word, places: said.get(key) ?? [] })) })
    return { blocks, title: `${project?.title ?? ''} ${made.words.name}`.trim() }
  }

  return {
    sheet,
    words: shown.words,
    /** The parts with something in them. */
    parts: shown.parts.filter((part) => has[part].length > 0),
    kindOf: shown.kindOf,
    hrefOf: shown.hrefOf,
    empty: isPrepSheetEmpty(sheet),
    choices,
    ticked,
    /** The places of a ticked word; undefined while they are looked for. */
    placesOf: (key: string) => said.get(key),
    toggle: (key: string) => onVisit({ ticked: visit?.ticked.includes(key) ? visit.ticked.filter((one) => one !== key) : [...(visit?.ticked ?? []), key] }),
    entry: visit?.entry,
    print: async () => {
      try {
        const { printBlocks } = await import('@/shared/printScript')
        const { blocks, title } = file()
        printBlocks(blocks, title)
      } catch {
        showNotice(errorNotice('Sorry, this browser could not open its print dialog.'))
      }
    },
    downloadWord: async () => {
      try {
        const { blocksDocxBytes } = await import('@/shared/exportDocx')
        const { blocks, title } = file()
        downloadBytes({ filename: `${fileNameStem(title)}.docx`, mime: exportPresetFacts('export.docx').mime, bytes: await blocksDocxBytes(title, blocks) })
      } catch {
        showNotice(errorNotice('Sorry, the Word file could not be made.'))
      }
    },
  }
}

/** What a ticked word with no place says. */
export const notSaid = (word: string): string => `“${word}” is not in any other project.`

/** Brings the entry last gone to back into view, once, as the sheet shows again. */
export function useEntryReturnedTo(entry: string | undefined): (key: string) => ((element: HTMLElement | null) => void) | undefined {
  const [returnedTo] = useState(entry)
  return (key) => (key === returnedTo ? bringIntoView : undefined)
}

function bringIntoView(element: HTMLElement | null): void {
  element?.scrollIntoView({ block: 'center' })
}
