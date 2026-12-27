/**
 * SPLIT AND JOIN, THROUGH THE REAL PROVIDER (ADR 0166).
 *
 * The pure operations are proved in `packages/core/src/sectionSplit.test.ts` — where
 * every anchored record goes, and that a join puts a split back byte for byte. What can
 * only be proved HERE is the part a writer meets: that the whole division is ONE undo
 * step, and that a refusal says so instead of doing nothing quietly.
 *
 * The rows themselves — what each says and when it greys — are pinned one layer up, in
 * `app/splitSectionCommands.test.tsx`, because the command registry lives in `app/` and
 * a page may not reach into it (FSD layering, ADR 0002).
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { listFormats } from '@katib/packs'
import {
  anchorForSection,
  DEFAULT_PROJECT_ID,
  keptTakesFor,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  readonly save = vi.fn((document: StudioDocument) => {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  })
  readonly delete = vi.fn((id: string) => {
    this.docs.delete(id)
    return Promise.resolve()
  })
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((document) => ({
        id: document.id,
        title: document.title,
        formatId: document.formatId,
        status: document.status,
        updatedAt: document.updatedAt,
        wordCount: 0,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}

const noProjects: ProjectRepository = {
  list: () => Promise.resolve([] as Project[]),
  save: () => Promise.resolve(),
  delete: () => Promise.resolve(),
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

function studio(): StudioValue {
  if (!latest) throw new Error('Studio was not mounted')
  return latest
}

function doc(): StudioDocument {
  const active = studio().activeDocument
  if (!active) throw new Error('No document is open')
  return active
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  latest = null
  vi.unstubAllGlobals()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

/** A document with one section holding two sentences, and the offset between them. */
const BODY = 'The first ten lines end here. And the rest begins now.'
const AT = BODY.indexOf('And')

async function openAScriptWithABigSection(): Promise<string> {
  function Probe() {
    latest = useStudio()
    return null
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: new Documents(), projects: noProjects })}>
        <Probe />
      </StudioProvider>,
    )
  })
  const format = listFormats()[0]
  if (!format) throw new Error('A format is required')
  await act(async () => {
    await studio().createDocument(format.id, DEFAULT_PROJECT_ID)
  })
  const first = doc().sections[0]
  if (!first) throw new Error('A seeded section is required')
  act(() => studio().editSection(first.id, { body: BODY }))
  return first.id
}

describe('splitting a section, through the provider a writer actually drives', () => {
  it('divides the section in two and lands as ONE undo step', async () => {
    const id = await openAScriptWithABigSection()
    const before = doc().sections.length
    let created: string | null = null
    act(() => {
      created = studio().splitSection(id, AT)
    })
    expect(created).not.toBeNull()
    expect(doc().sections).toHaveLength(before + 1)
    const index = doc().sections.findIndex((section) => section.id === id)
    expect(doc().sections[index]!.body).toBe(BODY.slice(0, AT))
    expect(doc().sections[index + 1]!.id).toBe(created)
    expect(doc().sections[index + 1]!.body).toBe(BODY.slice(AT))

    act(() => studio().undo())
    expect(doc().sections).toHaveLength(before)
    expect(doc().sections.find((section) => section.id === id)!.body).toBe(BODY)
  })

  it('stands an empty section between the halves when that is what was asked for', async () => {
    const id = await openAScriptWithABigSection()
    const before = doc().sections.length
    let created: string | null = null
    act(() => {
      created = studio().splitSection(id, AT, { blankBetween: true })
    })
    const sections = doc().sections
    expect(sections).toHaveLength(before + 2)
    const index = sections.findIndex((section) => section.id === id)
    expect(sections[index]!.body).toBe(BODY.slice(0, AT))
    expect(sections[index + 1]!.id).toBe(created)
    expect(sections[index + 1]!.body).toBe('')
    expect(sections[index + 2]!.body).toBe(BODY.slice(AT))
    // Still one step, so the writer who did not mean it presses the key they know.
    act(() => studio().undo())
    expect(doc().sections).toHaveLength(before)
  })

  it('refuses a place that is not a real one, and changes nothing', async () => {
    const id = await openAScriptWithABigSection()
    const before = structuredClone(doc().sections)
    let created: string | null = 'not-null'
    act(() => {
      created = studio().splitSection(id, BODY.length + 10)
    })
    expect(created).toBeNull()
    expect(doc().sections).toEqual(before)
    // The command is greyed with its reason until the cursor is in the writing, so the
    // refusal adds no message (ADR 0047, ADR 0237 C-4).
    expect(studio().notice).toBeNull()
  })

  it('joins the section back with the one after it, in one step', async () => {
    const id = await openAScriptWithABigSection()
    const before = doc().sections.length
    act(() => {
      studio().splitSection(id, AT)
    })
    expect(doc().sections).toHaveLength(before + 1)
    await act(async () => {
      await studio().joinSectionWithNext(id)
    })
    expect(doc().sections).toHaveLength(before)
    expect(doc().sections.find((section) => section.id === id)!.body).toBe(BODY)
    act(() => studio().undo())
    expect(doc().sections).toHaveLength(before + 1)
  })

  it('joins two sections written apart with a blank line, and hands back where they met (ADR 0242 §4)', async () => {
    const id = await openAScriptWithABigSection()
    const index = doc().sections.findIndex((section) => section.id === id)
    const first = doc().sections[index]!
    const next = doc().sections[index + 1]!
    act(() => studio().editSection(next.id, { body: 'The next one was written apart.' }))
    let met: number | null = null
    await act(async () => {
      met = await studio().joinSectionWithNext(id)
    })
    const joined = doc().sections[index]!
    expect(joined.body).toBe(`${BODY}\n\nThe next one was written apart.`)
    expect(met).toBe(BODY.length + 2)
    expect(joined.body.slice(met ?? 0)).toBe('The next one was written apart.')
    // The first section's title and role stand, the second's are dropped.
    expect([joined.title, joined.role]).toEqual([first.title, first.role])
    act(() => studio().undo())
    expect(doc().sections[index + 1]!.id).toBe(next.id)
  })

  it('files the second section’s takes under the joined section, and one undo puts both back', async () => {
    const id = await openAScriptWithABigSection()
    const index = doc().sections.findIndex((section) => section.id === id)
    const next = doc().sections[index + 1]!
    act(() => studio().editSection(next.id, { body: 'A second attempt.' }))
    act(() => studio().addTake(next.id))
    expect(anchorForSection(studio().takes, next.id)).toBeDefined()

    await act(async () => {
      await studio().joinSectionWithNext(id)
    })
    expect(anchorForSection(studio().takes, next.id)).toBeUndefined()
    const anchor = anchorForSection(studio().takes, id)!
    expect(keptTakesFor(studio().takes, anchor.id).map((take) => take.text)).toContain('A second attempt.')

    act(() => studio().undo())
    expect(doc().sections[index + 1]!.id).toBe(next.id)
    expect(anchorForSection(studio().takes, next.id)).toBeDefined()
  })

  it('gives the new part no role when its slot allows one section, and copies one that allows more', async () => {
    const id = await openAScriptWithABigSection()
    const format = listFormats()[0]!
    const slotOf = (role: string | undefined) => format.structureTemplate.find((slot) => slot.role === role)
    const single = doc().sections.find((section) => section.id === id)!
    expect(slotOf(single.role)?.max).toBe(1)
    let created: string | null = null
    act(() => {
      created = studio().splitSection(id, AT)
    })
    expect(doc().sections.find((section) => section.id === created)?.role).toBeUndefined()

    const many = doc().sections.find((section) => section.role !== undefined && slotOf(section.role)?.max === undefined)!
    act(() => studio().editSection(many.id, { body: BODY }))
    act(() => {
      created = studio().splitSection(many.id, AT)
    })
    expect(doc().sections.find((section) => section.id === created)?.role).toBe(many.role)
  })

  it('does nothing at all on the last section, rather than landing an empty undo step', async () => {
    await openAScriptWithABigSection()
    const last = doc().sections[doc().sections.length - 1]!
    const before = structuredClone(doc().sections)
    const undoWasAvailable = studio().canUndo
    await act(async () => {
      await studio().joinSectionWithNext(last.id)
    })
    expect(doc().sections).toEqual(before)
    expect(studio().canUndo).toBe(undoWasAvailable)
  })
})
