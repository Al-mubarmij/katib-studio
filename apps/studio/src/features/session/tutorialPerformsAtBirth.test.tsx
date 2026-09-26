/**
 * THE TUTORIAL PERFORMS EVERY FEATURE AT BIRTH (ADR 0034 addendum 4; owner ruling).
 *
 * `helpAndPreferences.test.ts` proves the SEED DTO is not widened — the bare
 * `createDocument` carries no comments, packaging or deliverables. This file proves the
 * other half the owner ruled for: that opening the tutorial through the real provider
 * (`createProjectOfType`) performs every feature on it, so a writer meets a finished,
 * annotated worked example rather than a page of instructions. It runs the real provider
 * in a headless React tree and reads the records straight back — the same shape
 * `StudioProvider.test.tsx` uses, because the thing under test is the wiring itself.
 *
 * It is also the guard on `tutorialSeed.ts`'s anchoring: every act attaches to a phrase
 * found by `indexOf` in the seeded body, so a body edit that broke an anchor would drop
 * that record here and fail an assertion below — drift is caught in CI, never on a
 * writer's screen.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, describe, expect, it } from 'vitest'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from './StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { listCuts } from '@/shared/persistence/cutsStore'
import { readBackup } from '@/shared/persistence/crashBackup'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((doc) => ({
        id: doc.id,
        title: doc.title,
        formatId: doc.formatId,
        status: doc.status,
        updatedAt: doc.updatedAt,
        wordCount: 0,
        projectId: doc.projectId,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
  save(doc: StudioDocument): Promise<void> {
    this.docs.set(doc.id, doc)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
}

function projectsRepo(): ProjectRepository {
  const records = new Map<string, Project>()
  return {
    list: () => Promise.resolve([...records.values()]),
    save: (project) => {
      records.set(project.id, project)
      return Promise.resolve()
    },
    delete: (id) => {
      records.delete(id)
      return Promise.resolve()
    },
  }
}

interface Harness {
  studio: () => StudioValue
  repository: MemoryDocuments
  root: Root
  container: HTMLElement
}

function mountStudio(): Harness {
  const repository = new MemoryDocuments()
  let latest: StudioValue | null = null
  function Probe() {
    latest = useStudio()
    return null
  }
  const container = document.createElement('div')
  document.body.append(container)
  const root = createRoot(container)
  act(() => {
    root.render(
      <StudioProvider storage={createBrowserStorage({ documents: repository, projects: projectsRepo() })}>
        <Probe />
      </StudioProvider>,
    )
  })
  return {
    studio: () => {
      if (!latest) throw new Error('the studio never rendered')
      return latest
    },
    repository,
    root,
    container,
  }
}

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('the tutorial performs every feature at birth', () => {
  let harness: Harness | null = null

  afterEach(() => {
    if (harness) {
      act(() => harness!.root.unmount())
      harness.container.remove()
      harness = null
    }
    localStorage.clear()
  })

  async function openTutorial(): Promise<{ doc: StudioDocument; studio: () => StudioValue }> {
    harness = mountStudio()
    await act(async () => {
      await harness!.studio().createProjectOfType('project.tutorial')
    })
    const doc = harness.studio().activeDocument
    if (!doc) throw new Error('the tutorial did not open a document')
    return { doc, studio: harness.studio }
  }

  it('opens the Script as the active document, with the cut section already gone', async () => {
    const { doc } = await openTutorial()
    expect(doc.formatId).toBe('format.long-video')
    // Six role sections; the seventh, role-less section was removed into the Cuts tray.
    expect(doc.sections).toHaveLength(6)
    expect(doc.sections.some((section) => !section.role)).toBe(false)
  })

  it('carries the teaching comments, anchored in the script', async () => {
    const { doc } = await openTutorial()
    // Hook, payoff and sponsor each wear a comment (the teaching lives here, choice A).
    expect(doc.comments ?? []).toHaveLength(3)
  })

  it('carries the deliverables it was given — on-screen text, a quote card, a shot, a pronunciation, a keep-as-is', async () => {
    const { doc } = await openTutorial()
    const deliverables = doc.deliverables
    expect(deliverables).toBeDefined()
    // One lower-third and one quote card.
    expect(deliverables?.screenNotes ?? []).toHaveLength(2)
    expect(deliverables?.shots ?? []).toHaveLength(1)
    expect(deliverables?.terms ?? []).toHaveLength(1)
    expect(deliverables?.doNotTranslate ?? []).toHaveLength(1)
    expect(deliverables?.teaser?.caption).toBeTruthy()
    expect(deliverables?.teaser?.picture).toBeTruthy()
    // The shot row got its visual, not just a blank row.
    expect(deliverables?.shots?.[0]?.visual).toBeTruthy()
    // The quote card holds its line as the quote, with no speaker.
    const card = (deliverables?.screenNotes ?? []).find((note) => note.kind === 'quote-card')
    expect(card?.quoteText).toBeTruthy()
    expect(card?.primary).toBe('')
  })

  it('carries a breath mark, a held beat, keywords and an emphasis mark', async () => {
    const { doc } = await openTutorial()
    expect(doc.breathMarks ?? []).toHaveLength(1)
    expect(doc.heldBeats ?? []).toHaveLength(1)
    expect(doc.sections.some((section) => (section.threads ?? []).length > 0)).toBe(true)
    expect(
      doc.sections.some((section) => (section.marks ?? []).some((mark) => mark.kind === 'emphasis')),
    ).toBe(true)
  })

  it('carries a closed promise — set up in the hook, paid off in the payoff', async () => {
    const { doc } = await openTutorial()
    const promises = doc.promises ?? []
    expect(promises).toHaveLength(1)
    expect(promises[0]?.payoffSectionId).toBeTruthy()
  })

  it('carries a full packaging, with a chosen primary title and a chapter override', async () => {
    const { doc } = await openTutorial()
    const packaging = doc.packaging
    expect(packaging).toBeDefined()
    const primaryTitle = packaging?.titles.find((option) => option.id === packaging.primaryTitleId)
    expect(primaryTitle?.text).toBeTruthy()
    expect(packaging?.description).toBeTruthy()
    expect(packaging?.tags).toBeTruthy()
    expect(packaging?.pinnedComment).toBeTruthy()
    expect(packaging?.premiereAt).toBeTruthy()
    expect(Object.keys(packaging?.chapterLabels ?? {})).toHaveLength(1)
    expect(packaging?.sponsor?.funder).toBeTruthy()
  })

  it('carries a passage link and a first-pass Arabic translation aligned by section', async () => {
    const { doc } = await openTutorial()
    expect(doc.passageLinks ?? []).toHaveLength(1)
    const translations = doc.translations ?? []
    expect(translations).toHaveLength(1)
    // Every one of the six sections has its Arabic text aligned.
    expect(Object.keys(translations[0]?.sections ?? {})).toHaveLength(6)
  })

  it('files a take and a named version, and leaves a cut in the tray', async () => {
    const { doc, studio } = await openTutorial()
    expect(studio().takes.takes.length).toBeGreaterThanOrEqual(1)
    expect(studio().versions(doc.id).length).toBeGreaterThanOrEqual(1)
    expect(listCuts(doc.id).length).toBeGreaterThanOrEqual(1)
  })

  it('creates the multi-format siblings — a promoted Short and a derived Newsletter beside the Script', async () => {
    const { doc } = await openTutorial()
    const all = [...harness!.repository.docs.values()]
    // One project, three documents: the Script, a Short, a Newsletter.
    expect(all.map((document) => document.formatId).sort()).toEqual([
      'format.long-video',
      'format.newsletter',
      'format.short-video',
    ])
    // Deriving switched the active document to the Newsletter; the writer is put back on
    // the Script (the landing), not left in the derived document.
    expect(doc.formatId).toBe('format.long-video')
    // The promoted Short carries the plan's title, not "Untitled".
    const short = all.find((document) => document.formatId === 'format.short-video')
    expect(short?.title).toBe("Where the word 'coffee' comes from")
    // Every document is in the same project.
    expect(new Set(all.map((document) => document.projectId)).size).toBe(1)
  })

  it('keeps the Short plan on the Script it was marked from', async () => {
    const { doc } = await openTutorial()
    const reel = doc.sections.find((section) => section.reel === true)
    expect(reel).toBeDefined()
    expect(doc.deliverables?.shorts?.[reel!.id]?.title).toBe("Where the word 'coffee' comes from")
  })

  it('opens clean and saved — the first undo does nothing, and no restore banner', async () => {
    const { doc, studio } = await openTutorial()
    // The ~20 seeding steps were reset, and the document was saved, so a writer's first
    // ⌘Z takes nothing back and there is no false "unsaved" badge.
    expect(studio().dirty).toBe(false)
    expect(studio().canUndo).toBe(false)
    // The crash backups the multi-document flow wrote were cleared, so the fresh tutorial
    // never opens under a spurious "restore" banner. (Without the clears, the Script's own
    // backup from newFromScript would still be sitting in the store here.)
    expect(readBackup(doc.id)).toBeFalsy()
  })
})
