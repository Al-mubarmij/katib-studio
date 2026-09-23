import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  documentWordCount,
  derivedStampOf,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { lazyViewReady } from '@/testLazyReady'
import { EditorPage } from './EditorPage'

/**
 * N9 — ONE SCRIPT, MANY OUTPUTS (ADR 0038), driven the way a writer drives it: mount the
 * real editor page, make a YouTube video project, write a script, and then ask for the
 * newsletter.
 *
 * The seeding RULES are proved in core, against local Format fixtures, so they say what
 * the rules are rather than what one pack happens to declare. What lives here is
 * everything that is only true on screen: that the new document lands in the same project
 * and in the tree, that it is an ordinary document with its own nodes, and — the half
 * ADR 0008 will not let ship separately — that its own page states what it was cut from
 * and whether that script has been saved since.
 *
 * The page is mounted directly rather than through `AppShell` — this file sits in the
 * `pages` layer and may not import from `app` (the FSD boundary, ADR 0002).
 */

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
        ...(doc.ancestry === undefined ? {} : { ancestry: doc.ancestry }),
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

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> {
    return Promise.resolve([...this.items.values()])
  }
  save(project: Project): Promise<void> {
    this.items.set(project.id, project)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.items.delete(id)
    return Promise.resolve()
  }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  )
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

function studio(): StudioValue {
  if (!latest) throw new Error('Studio did not mount')
  return latest
}

function rows(): HTMLElement[] {
  return [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])]
}

function labelsAtLevel(level: string): string[] {
  return rows()
    .filter((el) => el.getAttribute('aria-level') === level)
    .map((el) => el.querySelector('.pt-label')?.textContent ?? '')
}

function lineage(): HTMLElement | null {
  return host?.querySelector<HTMLElement>('.ed-lineage') ?? null
}

function lineageText(): string {
  return lineage()?.querySelector('.ed-lineage__said')?.textContent?.replace(/\s+/g, ' ').trim() ?? ''
}

function button(text: string): HTMLButtonElement {
  const found = [...(host?.querySelectorAll<HTMLButtonElement>('button') ?? [])].find(
    (el) => el.textContent?.trim() === text,
  )
  if (!found) throw new Error(`button "${text}" not found`)
  return found
}

async function openProject() {
  function Probe() {
    latest = useStudio()
    return null
  }
  const documents = new MemoryDocuments()
  const projects = new MemoryProjects()
  host = window.document.createElement('div')
  window.document.body.append(host)
  root = createRoot(host)
  act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: documents, projects: projects })}>
        <Probe />
        <EditorPage />
      </StudioProvider>,
    )
  })
  await act(async () => {
    await Promise.resolve()
  })
  await act(async () => {
    await studio().createProjectOfType('project.long-video')
  })
  return { documents, projects }
}

/** A YouTube video project with a written, saved script. Returns the script's id. */
async function writtenScript(
  words: { title: string; hook: string; context: string; cta: string } = {
    title: 'Why Chernobyl exploded',
    hook: 'It was not the reactor.',
    context: 'A test, at night, with the safety system off.',
    cta: 'Subscribe.',
  },
) {
  const repos = await openProject()
  const doc = studio().activeDocument!
  const [hook, context, , cta] = doc.sections
  act(() => {
    void studio().renameDocument(doc.id, words.title)
    studio().editSection(hook!.id, { body: words.hook })
    studio().editSection(context!.id, { body: words.context })
    if (cta) studio().editSection(cta.id, { body: words.cta })
  })
  await act(async () => {
    await studio().save()
  })
  return { ...repos, scriptId: doc.id }
}

/* ---- the act itself ----------------------------------------------------------- */

describe('Add document from Script (ADR 0038)', () => {
  it('offers exactly what the Script’s own Format declares', async () => {
    await writtenScript()
    expect(studio().repurposeTargets.map((format) => format.label)).toEqual([
      'Newsletter',
      'Thread',
      'Article',
    ])
  })

  it('makes a document in the SAME project, holding the script’s words, and lands you in it', async () => {
    const { documents, scriptId } = await writtenScript()
    const script = documents.docs.get(scriptId)!
    await act(async () => {
      await studio().newFromScript('format.newsletter')
    })
    const made = studio().activeDocument!
    expect(made.id).not.toBe(scriptId)
    expect(made.formatId).toBe('format.newsletter')
    expect(made.projectId).toBe(script.projectId)
    // The row reads as its TYPE, not as the script it was cut from (G14, ADR 0063
    // addendum) — the source's own title used to lead here and no longer does.
    expect(made.title).toBe('Newsletter')
    // The words travelled, and only the words: the counts agree exactly, because the
    // Newsletter's own empty Subject and P.S. add none.
    expect(documentWordCount(made)).toBe(documentWordCount(script))
    // It is saved, not merely open — a writer who closed the tab would still have it.
    expect(documents.docs.get(made.id)?.title).toBe(made.title)
  })

  it('leaves the script completely alone', async () => {
    const { documents, scriptId } = await writtenScript()
    const before = structuredClone(documents.docs.get(scriptId)!)
    await act(async () => {
      await studio().newFromScript('format.newsletter')
    })
    expect(documents.docs.get(scriptId)).toEqual(before)
  })

  it('refuses a Format the Script does not declare, however it is asked for', async () => {
    const { documents } = await writtenScript()
    const before = documents.docs.size
    await act(async () => {
      await studio().newFromScript('format.short-video')
    })
    expect(documents.docs.size).toBe(before)
  })

  it('is an ordinary document: it appears in the tree with its own nodes', async () => {
    await writtenScript()
    await act(async () => {
      await studio().newFromScript('format.newsletter')
    })
    await act(async () => {
      await Promise.resolve()
    })
    // Level 2 — Documents is the root now, so a document row sits one level shallower.
    expect(labelsAtLevel('2')).toContain('Newsletter')
    // The N8 re-homing applies to it exactly as it does to the Script — for the nodes it
    // actually carries. Deliverables does hang under it: a newsletter is translated and
    // handed over like anything else.
    expect(labelsAtLevel('3')).toContain('Deliverables')
    // Packaging does NOT, and until ADR 0169 it did. The node was resolved from the
    // PROJECT type alone, so a newsletter cut from a script was handed the whole YouTube
    // record — thumbnail words, a 500-character tag field, a pinned comment. The
    // Newsletter Format declares no `packagingProfileIds`, because what packages a
    // newsletter is its own Subject line and Dek.
    expect(labelsAtLevel('3')).not.toContain('Packaging')
  })
})

/* ---- the stale-output guard, shipped WITH it (ADR 0008) ----------------------- */

describe('the line a derived document draws (ADR 0038)', () => {
  it('is absent on an ordinary document', async () => {
    await writtenScript()
    expect(lineage()).toBeNull()
  })

  it('says where it came from, and that the script has not been saved since', async () => {
    await writtenScript()
    await act(async () => {
      await studio().newFromScript('format.newsletter')
    })
    expect(lineageText()).toContain('Made from “Why Chernobyl exploded”')
    expect(lineageText()).toContain('It has not been saved since.')
    // Nothing is offered that would change these words for the writer.
    expect(lineage()?.textContent).not.toContain('Update')
  })

  it('states the plain fact once the script has been saved again', async () => {
    const { scriptId } = await writtenScript()
    await act(async () => {
      await studio().newFromScript('format.newsletter')
    })
    const derivedId = studio().activeDocument!.id

    // Back to the script, change a line, save it.
    await act(async () => {
      await studio().openDocument(scriptId)
    })
    act(() => {
      studio().editSection(studio().activeDocument!.sections[0]!.id, { body: 'It was the test.' })
    })
    await act(async () => {
      await studio().save()
    })

    await act(async () => {
      await studio().openDocument(derivedId)
    })
    expect(lineageText()).toContain('It has been saved once since.')
    // And the jump the fact earns — the comparison that already ships, never an update.
    expect(button('See what changed there')).toBeTruthy()
  })

  it('jumps to the script’s own two-version comparison, and writes nothing', async () => {
    const { documents, scriptId } = await writtenScript()
    await act(async () => {
      await studio().newFromScript('format.newsletter')
    })
    await act(async () => {
      await studio().openDocument(scriptId)
    })
    act(() => {
      studio().editSection(studio().activeDocument!.sections[0]!.id, { body: 'It was the test.' })
    })
    await act(async () => {
      await studio().save()
    })
    const derived = [...documents.docs.values()].find((doc) => derivedStampOf(doc) !== null)!
    await act(async () => {
      await studio().openDocument(derived.id)
    })
    const scriptBefore = structuredClone(documents.docs.get(scriptId)!)
    const derivedBefore = structuredClone(documents.docs.get(derived.id)!)

    act(() => {
      button('See what changed there').click()
    })
    // Version history's page as it was (S-7) is fetched on demand: wait for it to mount.
    await lazyViewReady(() => host, '[aria-label="Past version"] .pc-editor')

    // The script's newer save is up, on the SCRIPT, with what changed since the save the
    // newsletter was made from.
    expect(studio().activeDocument?.id).toBe(scriptId)
    const lens = host!.querySelector('[aria-label="Past version"]')!
    const text = (selector: string) => [...lens.querySelectorAll(selector)].map((element) => element.textContent).join(' ')
    expect(text('.vh-added')).toContain('test')
    expect(text('del.vh-removed')).toContain('reactor')
    // A read-only lens: neither document changed on disk.
    expect(documents.docs.get(scriptId)).toEqual(scriptBefore)
    expect(documents.docs.get(derived.id)).toEqual(derivedBefore)
  })

  it('offers no comparison when there is nothing yet to compare', async () => {
    await writtenScript()
    await act(async () => {
      await studio().newFromScript('format.newsletter')
    })
    expect(
      [...(host?.querySelectorAll('button') ?? [])].some(
        (el) => el.textContent?.trim() === 'See what changed there',
      ),
    ).toBe(false)
  })
})

/* ---- Arabic, in both target Formats ------------------------------------------- */

describe('an Arabic script, seeded', () => {
  const ARABIC = {
    title: 'لماذا انفجرت تشيرنوبل',
    hook: 'لم يكن المفاعل هو السبب.',
    context: 'اختبار، في الليل، ونظام الأمان مطفأ.',
    cta: 'اشترك في القناة.',
  }

  it('carries its words into a newsletter, unchanged', async () => {
    const { documents, scriptId } = await writtenScript(ARABIC)
    await act(async () => {
      await studio().newFromScript('format.newsletter')
    })
    const made = studio().activeDocument!
    const bodies = made.sections.map((section) => section.body).filter(Boolean)
    expect(bodies).toEqual([ARABIC.hook, ARABIC.context, ARABIC.cta])
    // The type label, in English — Format labels are chrome vocabulary (ADR 0002), not
    // translated content, so this stays "Newsletter" even for an Arabic source.
    expect(made.title).toBe('Newsletter')
    expect(documentWordCount(made)).toBe(documentWordCount(documents.docs.get(scriptId)!))
  })

  it('carries them into a thread, matching hook and CTA by role', async () => {
    await writtenScript(ARABIC)
    await act(async () => {
      await studio().newFromScript('format.thread')
    })
    const made = studio().activeDocument!
    expect(made.formatId).toBe('format.thread')
    expect(made.sections.map((section) => [section.role, section.body])).toEqual([
      ['hook', ARABIC.hook],
      ['point', ARABIC.context],
      ['point', ''],
      ['cta', ARABIC.cta],
    ])
  })

  it('states its length in POSTS, the unit no Format had ever spent', async () => {
    await writtenScript(ARABIC)
    await act(async () => {
      await studio().newFromScript('format.thread')
    })
    const ticker = host?.querySelector('.ed-statusbar-length')?.textContent ?? ''
    expect(ticker).toMatch(/\d+ posts/)
  })

  it('says where it came from in the script’s own words', async () => {
    await writtenScript(ARABIC)
    await act(async () => {
      await studio().newFromScript('format.newsletter')
    })
    expect(lineageText()).toContain(ARABIC.title)
  })
})
