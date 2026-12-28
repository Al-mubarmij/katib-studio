/**
 * THE FRONT DOOR (ADR 0049 §3).
 *
 * The studio's home used to be "Your documents": five format tiles that started a loose
 * document, a sort-and-filter toolbar, and every document listed under a project header.
 * It is now a project chooser — the shape every project-first tool surveyed uses, and
 * structurally DaVinci Resolve's Project Manager, because this studio's projects are
 * records in IndexedDB rather than files (`research/startup-and-project-models.md`).
 *
 * What this pins is the whole of that: the list is PROJECTS with their production kind,
 * the way in is a TYPED project (the untyped route that produced "Untitled project" is
 * gone, and this fails if it ever comes back), the import half has a place, and a studio
 * with nothing in it says what it is before it asks for anything.
 *
 * The way in took the surveyed CORNER form on 2026-08-27 (§G16; ADR 0138 addendum;
 * owner register row 35): a fixed header control named for the generic act ("New
 * project"), never a row or tile naming one production kind. Its second step is the New
 * project window (ADR 0243; the owner's ruling of 2026-09-26): the kinds and the Language,
 * then Create, as Pages' template chooser.
 */
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { tooltipTextOf } from '@/testTooltip'
import { formatFor, listOfferedProjectTypes } from '@katib/packs'

/**
 * The New project window lists what the packs offer (`listOfferedProjectTypes`, two kinds
 * today: YouTube video and Campaign, ADR 0158). `override` replaces the list at the very
 * seam the window reads it, never by hardcoding a type in the window (ADR 0002), to show
 * the window follows the data with one kind as with two. Left null (the default), every
 * other test sees the real pack data untouched.
 */
const offered = vi.hoisted(() => ({ override: null as unknown[] | null }))
vi.mock('@katib/packs', async (importOriginal) => {
  const real = await importOriginal<Record<string, unknown>>()
  const realList = real.listOfferedProjectTypes as () => unknown[]
  return {
    ...real,
    listOfferedProjectTypes: () => offered.override ?? realList(),
  }
})
import {
  createDocument,
  createProject,
  withProjectType,
  PROJECT_TYPE_KEY,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { LibraryPage } from './LibraryPage'
import { NewProjectWindow } from './NewProjectWindow'
import { AccountProvider } from '@/features/account/react/AccountContext'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { expectAxeClean } from '@/testA11y'
import { lazyViewReady } from '@/testLazyReady'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

class Documents implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  save(document: StudioDocument): Promise<void> {
    this.docs.set(document.id, structuredClone(document))
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    this.docs.delete(id)
    return Promise.resolve()
  }
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve(
      [...this.docs.values()].map((document) => ({
        id: document.id,
        title: document.title,
        formatId: document.formatId,
        status: document.status,
        updatedAt: document.updatedAt,
        wordCount: 0,
        // Membership rides in the summary — the front door counts a project's documents
        // and dates it from them, so a stub that dropped this would list nothing.
        projectId: document.projectId,
      })),
    )
  }
  get(id: string): Promise<StudioDocument | undefined> {
    return Promise.resolve(this.docs.get(id))
  }
}

class Projects implements ProjectRepository {
  readonly saved: Project[] = []
  list(): Promise<Project[]> {
    return Promise.resolve(structuredClone(this.saved))
  }
  save(project: Project): Promise<void> {
    const at = this.saved.findIndex((candidate) => candidate.id === project.id)
    if (at === -1) this.saved.push(structuredClone(project))
    else this.saved[at] = structuredClone(project)
    return Promise.resolve()
  }
  delete(id: string): Promise<void> {
    const at = this.saved.findIndex((candidate) => candidate.id === id)
    if (at !== -1) this.saved.splice(at, 1)
    return Promise.resolve()
  }
}

let root: Root | null = null
let host: HTMLElement | null = null

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
})

afterEach(() => {
  act(() => root?.unmount())
  root = null
  host?.remove()
  host = null
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
  offered.override = null
  vi.unstubAllGlobals()
})

async function openTheFrontDoor(projects = new Projects(), documents = new Documents()) {
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  await act(() => {
    root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: documents, projects: projects })}>
        {/* S-4: the library's own corner reads `useAccountContext()` — a test that
            mounts `LibraryPage` on its own, bypassing `AppShell`, wraps this the same
            way it already wraps its own `StudioProvider`. */}
        <AccountProvider>
          <LibraryPage />
          {/* The shell mounts the New project window beside the library (`AppShell.tsx`). */}
          <NewProjectWindow />
        </AccountProvider>
      </StudioProvider>,
    )
    // The provider loads the library asynchronously, so the render is awaited through
    // `act` rather than asserted on the first paint.
    return Promise.resolve()
  })
  return { projects, documents }
}

/** The launcher's ONE "new" control — the fixed corner button (§G16). */
function newProjectControl(): HTMLButtonElement | null {
  return document.querySelector<HTMLButtonElement>('.library__new')
}

/** The open New project window, or null. */
function newProjectWindow(): HTMLElement | null {
  return document.querySelector<HTMLElement>('[role="dialog"][aria-label="New project"]')
}

/** The window's kinds, in offer order: each one's radio and its name. */
function windowKinds(): { radio: HTMLInputElement; name: string }[] {
  return [...(newProjectWindow()?.querySelectorAll<HTMLInputElement>('input[name="np-type"]') ?? [])].map((radio) => ({
    radio,
    name: radio.closest('label')?.querySelector('.np-choice__name')?.textContent ?? '',
  }))
}

/** A button of the window, by its words. */
function windowButton(name: string): HTMLButtonElement {
  const button = [...(newProjectWindow()?.querySelectorAll<HTMLButtonElement>('button') ?? [])].find(
    (candidate) => candidate.textContent?.trim() === name,
  )
  if (!button) throw new Error(`the New project window has no ${name}`)
  return button
}

/**
 * Make a project of one offered kind the way a writer does: New project, the kind, Create.
 * Every test that only needs "a project now exists" goes through this.
 */
async function makeProjectOfKind(label: string): Promise<void> {
  await click(newProjectControl()!)
  const kind = windowKinds().find((candidate) => candidate.name === label)
  expect(kind, `no "${label}" in the New project window`).not.toBeUndefined()
  await click(kind!.radio)
  await click(windowButton('Create'))
}

function projectRows(): HTMLElement[] {
  return [...document.querySelectorAll<HTMLElement>('.project-card')]
}

function click(element: HTMLElement): Promise<void> {
  // The provider's create actions are async, so the click is awaited through `act` —
  // otherwise the assertion runs before the repository has been written to.
  return act(() => {
    element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    return Promise.resolve()
  })
}

describe('the front door offers exactly the three things a chooser offers', () => {
  /**
   * THE CORNER FORM (§G16; owner register row 35, "nothing looks like this"). Every
   * surveyed card-grid launcher — Figma, Canva, Notion, Craft — puts "new" in a fixed
   * corner/header control, never a tile or row inside the grid, and none bakes a
   * production kind into the button's own label.
   */
  it('offers ONE corner "New project" control — generic name, in the header, no long row', async () => {
    await openTheFrontDoor()
    const control = newProjectControl()
    expect(control).not.toBeNull()
    // The accessible name is the generic act, not a production kind: the type choice
    // is a SECOND step wherever a surveyed launcher has one to offer.
    expect(control?.textContent?.trim()).toBe('New project')
    // Fixed corner position: inside the header's own control cluster.
    expect(control?.closest('.library__header')).not.toBeNull()
    // The invented full-width in-list row is gone…
    expect(document.querySelector('.new-start__primary')).toBeNull()
    // …and no button on the page carries the one offered kind's label as its text.
    const typeLabel = listOfferedProjectTypes()[0]!.label
    const buttons = [...document.querySelectorAll<HTMLButtonElement>('.library button')]
    expect(buttons.map((b) => b.textContent?.trim())).not.toContain(typeLabel)
  })

  /**
   * THE TYPE CHOICE IS A SECOND STEP (§G16: Canva's picker, Notion's blank-vs-
   * template), and it is the New project window (ADR 0243): Pages' template chooser, the
   * kinds with the first picked and a Language, then Create. The window lists exactly
   * what the packs offer, so pack and window can never disagree; it opens with one kind
   * as with two (`offered.override`, see the mock above), since the language is still to
   * choose.
   */
  it('opens the New project window: the offered kinds, the first picked, and Create makes it', async () => {
    offered.override = [listOfferedProjectTypes()[0]!]
    await openTheFrontDoor()
    await click(newProjectControl()!)
    expect(windowKinds().map((kind) => kind.name)).toEqual([listOfferedProjectTypes()[0]!.label])

    act(() => root?.unmount())
    host?.remove()
    offered.override = null
    const { projects } = await openTheFrontDoor()

    const control = newProjectControl()
    expect(control?.getAttribute('aria-haspopup')).toBe('dialog')
    await click(control!)
    expect(newProjectWindow()).not.toBeNull()
    expect(windowKinds().map((kind) => kind.name)).toEqual(listOfferedProjectTypes().map((type) => type.label))
    expect(windowKinds().map((kind) => kind.radio.checked)).toEqual(
      listOfferedProjectTypes().map((_, index) => index === 0),
    )
    // Nothing is made until Create.
    expect(projects.saved).toHaveLength(0)
    // The composed state — the library behind, the window open — scans clean.
    await expectAxeClean(host!)
    await click(windowButton('Create'))
    expect(newProjectWindow()).toBeNull()
    // What a project starts with is fetched by the press (ADR 0261).
    await act(() => vi.waitFor(() => expect(projects.saved[0]?.metadata?.[PROJECT_TYPE_KEY]).toBe(listOfferedProjectTypes()[0]!.id)))
  })

  it('Cancel and Escape close the window and make nothing', async () => {
    const { projects } = await openTheFrontDoor()
    await click(newProjectControl()!)
    await click(windowButton('Cancel'))
    expect(newProjectWindow()).toBeNull()
    await click(newProjectControl()!)
    act(() => {
      newProjectWindow()!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    })
    expect(newProjectWindow()).toBeNull()
    expect(projects.saved).toHaveLength(0)
  })

  it('Enter on a kind makes it, as Return presses a chooser\'s default button', async () => {
    const { projects } = await openTheFrontDoor()
    await click(newProjectControl()!)
    const second = windowKinds()[1]!
    await click(second.radio)
    await act(() => {
      second.radio.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
      return Promise.resolve()
    })
    expect(newProjectWindow()).toBeNull()
    expect(projects.saved[0]?.metadata?.[PROJECT_TYPE_KEY]).toBe(listOfferedProjectTypes()[1]!.id)
  })

  it('gives the import half its place — Add a Project Copy reaches the .ktb picker', async () => {
    await openTheFrontDoor()
    const add = [...document.querySelectorAll<HTMLButtonElement>('.library__import')].find(
      (b) => b.textContent?.includes('Add a Project Copy'),
    )
    expect(add).not.toBeUndefined()
    await click(add!)
    // The Firefox/Safari path of the picker: a hidden `.ktb` file input on the page.
    // It appears one dynamic import later — the archive is fetched when a file is
    // actually being read, not on open (ADR 0190) — so this waits for the outcome.
    await lazyViewReady(() => document.body, 'input[type="file"][accept=".ktb"]')
    expect(document.querySelector('input[type="file"][accept=".ktb"]')).not.toBeNull()
  })

  /**
   * THE IMPORT ROW'S ON-PAGE HOME (ADR 0138). With no menu bar on the launcher,
   * "Import older writing" would otherwise be reachable only through the palette — a
   * pointer must be actionable, not just findable. Same words as its
   * `file.importWriting` registry row, beside its `import`-group sibling in the
   * corner cluster.
   */
  it('Import older writing has its own on-page button, and it opens the import panel', async () => {
    await openTheFrontDoor()
    const importOlder = [
      ...document.querySelectorAll<HTMLButtonElement>('.library__import'),
    ].find((b) => b.textContent?.includes('Import older writing'))
    expect(importOlder?.textContent).toBe('Import older writing (.txt, .md, .docx)…')
    await click(importOlder!)
    // The import area is fetched the first time it opens (ADR 0129); wait for it to mount.
    await lazyViewReady(() => document.body, '.library-import')
    expect(document.querySelector('.library-import')).not.toBeNull()
  })

  it('the five loose-document format tiles are GONE (a stated cut against ADR 0007)', async () => {
    await openTheFrontDoor()
    expect(document.querySelectorAll('.new-quick__tile')).toHaveLength(0)
    expect(document.body.textContent).not.toContain('Or start one document on its own')
    // …and so is the sort-and-filter toolbar that steered the document list.
    expect(document.querySelector('.library-toolbar')).toBeNull()
  })
})

describe('making a project', () => {
  /**
   * Every kind the front door offers, made through it — not just the first. Written over
   * `listOfferedProjectTypes()` rather than a list here, so the day a third production
   * kind is registered it is exercised without this file being touched. What it pins per
   * kind is the whole of what "made" means: the stored type id, the title, and the
   * documents that kind declares it starts with (one Script for a YouTube video, one
   * Campaign for a campaign — ADR 0158).
   */
  it.each(listOfferedProjectTypes().map((type) => [type.label, type] as const))(
    'makes a TYPED %s project and seeds what that kind starts with',
    async (label, type) => {
      const { projects, documents } = await openTheFrontDoor()
      await makeProjectOfKind(label)

      expect(projects.saved).toHaveLength(1)
      expect(projects.saved[0]?.metadata?.[PROJECT_TYPE_KEY]).toBe(type.id)
      expect(projects.saved[0]?.title).toBe(type.label)
      // The kind's own seeds, created by the same route File ▸ New project… uses.
      expect(documents.docs.size).toBe(type.documents.length)
      expect([...documents.docs.values()].map((doc) => doc.formatId)).toEqual(
        type.documents.map((seed) => seed.formatId),
      )
    },
  )

  it('leaves NO untyped route: nothing on this screen can make an "Untitled project"', async () => {
    const { projects } = await openTheFrontDoor()
    // Every control the front door offers, clicked. The old page had two ways to
    // `createProject()` with no type — the big card and a "+ New project" link — and
    // both produced the untyped, blank-type project a writer never chose.
    for (const button of [...document.querySelectorAll<HTMLButtonElement>('.library button')]) {
      await click(button)
    }
    expect(projects.saved.map((project) => project.title)).not.toContain('Untitled project')
    for (const project of projects.saved) {
      expect(project.metadata?.[PROJECT_TYPE_KEY]).toBeTruthy()
    }
  })
})

describe('the list of projects', () => {
  /** A studio the writer comes back to: two typed projects, each holding a script. */
  function aStudioWithWork() {
    const projects = new Projects()
    const documents = new Documents()
    const type = listOfferedProjectTypes()[0]!
    const script = formatFor('format.long-video')

    for (const [id, title, when] of [
      ['older', 'Rome’s roads', '2026-08-10T00:00:00.000Z'],
      ['newer', 'طريق الحرير', '2026-08-19T00:00:00.000Z'],
    ] as const) {
      void projects.save(
        withProjectType(createProject({ id, title, now: '2026-08-01T00:00:00.000Z' }), type.id),
      )
      void documents.save({
        ...createDocument(script, { id: `${id}-script`, title: 'Script', now: when }),
        projectId: id,
      })
    }
    return { projects, documents }
  }

  it('lists what the studio holds, with each project\'s production kind on the row', async () => {
    const seeded = aStudioWithWork()
    await openTheFrontDoor(seeded.projects, seeded.documents)

    const type = listOfferedProjectTypes()[0]!
    expect(projectRows()).toHaveLength(2)
    for (const row of projectRows()) {
      expect(row.querySelector('.tag')?.textContent).toBe(type.label)
      expect(row.querySelector('.project-count')?.textContent).toBe('1 document')
      // The way IN is the card itself (ADR 0138): the heading carries the one open
      // control with the old Open button's unique name, and no separate button exists.
      const open = row.querySelector('.project-name .project-open')
      expect(open?.getAttribute('aria-label')).toMatch(/^Open /)
      expect(row.querySelector('.icon-btn--primary')).toBeNull()
    }
  })

  it('puts the most recently worked-on project first, and isolates an Arabic name', async () => {
    const seeded = aStudioWithWork()
    await openTheFrontDoor(seeded.projects, seeded.documents)

    const names = projectRows().map((row) => row.querySelector('.project-name')?.textContent)
    expect(names).toEqual(['طريق الحرير', 'Rome’s roads'])
    // The name is `<bdi>`-isolated, the same protection the project tree gives its rows,
    // so an Arabic title cannot drag the row's English chrome around it.
    expect(projectRows()[0]?.querySelector('.project-name bdi')?.textContent).toBe('طريق الحرير')
  })

  /**
   * Runtime axe over the library page (ADR 0123) — the cheapest way to cover a big
   * surface: extend a test file that already mounts it end-to-end rather than build a
   * second harness. Scanned with real project rows on screen, the same seeded state
   * "puts the most recently worked-on project first" already renders above.
   */
  it('is axe-clean with projects listed', async () => {
    const seeded = aStudioWithWork()
    await openTheFrontDoor(seeded.projects, seeded.documents)
    // heading-order override is gone (ADR 0123 addendum, 2026-08-26): ProjectRow.tsx's
    // project-name is an `<h2>` (now holding the card's one open control, ADR 0138)
    // directly under LibraryPage's `<h1>`, so this proves the fix with the real axe
    // defaults — including nested-interactive over the press-anywhere card, the exact
    // failure mode Inclusive Components' pattern exists to avoid.
    await expectAxeClean(host!)
  })

  /**
   * The same scan with a card's ⋯ menu OPEN (ADR 0138): the menu is the shared
   * ContextMenu, but its HOST is new, so the composed state — card + stretched open
   * control + popup menu — is scanned as it really renders. Scoped to `document.body`
   * because the menu is position: fixed at body scope in the a11y tree's terms.
   */
  it('is axe-clean with a card\'s ⋯ menu open', async () => {
    const seeded = aStudioWithWork()
    await openTheFrontDoor(seeded.projects, seeded.documents)
    const kebab = document.querySelector<HTMLButtonElement>('[aria-label^="More actions for"]')
    expect(kebab).not.toBeNull()
    await click(kebab!)
    expect(document.querySelector('[role="menu"]')).not.toBeNull()
    await expectAxeClean(host!)
  })
})

describe('a studio with nothing in it (NN/g\'s first-run rule)', () => {
  it('shows the mark and offers one clear way to begin', async () => {
    await openTheFrontDoor()
    // ORIENT: the brand block itself — the name with the mark under it (owner's
    // ruled composition, 2026-08-31; the old first-run caption was removed on the
    // same ruling: the surface does not caption itself).
    expect(document.querySelector('.library__brand')?.textContent).toContain('Katib Studio')
    expect(document.querySelector('.library__lead')).toBeNull()
    // ONE CLEAR ACTION: the single filled control on the page — the corner button.
    expect(newProjectControl()).not.toBeNull()
    // And no list of nothing, and no search field over nothing.
    expect(projectRows()).toHaveLength(0)
    expect(document.querySelector('.library-empty')?.textContent).toContain('No projects yet')
    expect(document.querySelector('.library-search')).toBeNull()
  })

  it('drops the orienting sentence and offers search once there is work to find', async () => {
    await openTheFrontDoor()
    await makeProjectOfKind(listOfferedProjectTypes()[0]!.label)
    expect(document.querySelector('.library__lead')).toBeNull()
    expect(document.querySelector('.library-search')).not.toBeNull()
  })

  /**
   * ADR 0110 Phase 6a (AC-4.5): the search field asks for the phone's search keyboard.
   * `inputmode`/`enterkeyhint` shape ONLY on-screen keyboards — a desktop physical keyboard
   * ignores both — so this is additive mobile behaviour with no desktop effect.
   */
  it('the search field requests the mobile search keyboard (inputmode/enterkeyhint)', async () => {
    await openTheFrontDoor()
    // Seeds one project's document → `hasWriting` → the search renders.
    await makeProjectOfKind(listOfferedProjectTypes()[0]!.label)
    const search = document.querySelector<HTMLInputElement>('#library-search-input')
    expect(search).not.toBeNull()
    expect(search!.getAttribute('inputmode')).toBe('search')
    expect(search!.getAttribute('enterkeyhint')).toBe('search')
    // Positive controls the hints ride alongside rather than replace.
    expect(search!.getAttribute('type')).toBe('search')
    expect(search!.getAttribute('dir')).toBe('auto')
  })
})

/**
 * WHERE OLDER WRITING LANDS (ADR 0049 §2).
 *
 * `File ▸ Import older writing` used to hand this panel `projects` whole, and
 * `withDefaultProject` puts the invisible fallback FIRST — so `projects[0]`, the
 * pre-selected destination, was the one container the writer never made. The page now
 * decides both the list and the starting choice, and these pin that decision rather
 * than the panel's rendering of it (`BackCatalogueImport.test.tsx` covers that half).
 */
describe('the destination "Import older writing" offers', () => {
  async function openTheImportPanel(projects = new Projects(), documents = new Documents()) {
    // A holder object rather than a plain `let`: the assignment happens inside a
    // component, so a narrowed local would read as `null` for ever afterwards.
    const probe: { studio: StudioValue | null } = { studio: null }
    function Probe() {
      probe.studio = useStudio()
      return null
    }
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
    await act(() => {
      root?.render(
        <StudioProvider storage={createBrowserStorage({ documents: documents, projects: projects })}>
          <Probe />
          <AccountProvider>
            <LibraryPage />
          </AccountProvider>
        </StudioProvider>,
      )
      return Promise.resolve()
    })
    // There is no menu bar on this screen in isolation, so the row's own action is what
    // opens the panel — the same call `file.importWriting` makes.
    await act(() => {
      probe.studio?.openBackCatalogueImport()
      return Promise.resolve()
    })
    return document.querySelector<HTMLSelectElement>('.library-import__choices select')
  }

  /** A studio mid-migration: one real project, plus writing still in the fallback. */
  function midMigration() {
    const projects = new Projects()
    const documents = new Documents()
    const script = formatFor('format.long-video')
    void projects.save(
      withProjectType(
        createProject({ id: 'rome', title: 'Rome’s roads', now: '2026-08-01T00:00:00.000Z' }),
        listOfferedProjectTypes()[0]!.id,
      ),
    )
    void documents.save({
      ...createDocument(script, { id: 'rome-script', title: 'Script', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'rome',
    })
    // No `projectId` at all — this is what legacy writing looks like on disk, and it is
    // what `projectIdOf` resolves into the fallback for ever.
    void documents.save(createDocument(script, { id: 'legacy', title: 'An old draft', now: '2026-08-20T00:00:00.000Z' }))
    return { projects, documents }
  }

  it('starts on a real project, never on the fallback — even when the fallback is newer', async () => {
    const seeded = midMigration()
    const select = await openTheImportPanel(seeded.projects, seeded.documents)
    expect(select).not.toBeNull()
    // "Writing" holds the most recently touched document, so a plain recency rule would
    // have picked it. The rule skips it on purpose: the fallback takes no new intake.
    expect(select?.value).toBe('rome')
    // It is still OFFERED, because it still holds the writer's work and hiding it would
    // be the dishonest half of the retirement.
    expect([...(select?.options ?? [])].map((option) => option.textContent)).toEqual([
      'Writing',
      'Rome’s roads',
    ])
  })

  it('drops the fallback from the list for good once its last document has moved out', async () => {
    const projects = new Projects()
    const documents = new Documents()
    void projects.save(
      withProjectType(
        createProject({ id: 'rome', title: 'Rome’s roads', now: '2026-08-01T00:00:00.000Z' }),
        listOfferedProjectTypes()[0]!.id,
      ),
    )
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'rome-script', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'rome',
    })
    const select = await openTheImportPanel(projects, documents)
    expect([...(select?.options ?? [])].map((option) => option.value)).toEqual(['rome'])
  })

  it('says a project is needed rather than filing a back catalogue into "Writing"', async () => {
    const select = await openTheImportPanel()
    expect(select).toBeNull()
    expect(document.querySelector('.library-import')?.textContent).toContain('Make a project first')
  })
})

/**
 * NOTHING THE STUDIO HOLDS IS ON NO ROW (acceptance walkthrough, 2026-08-20).
 *
 * The critical finding, end to end: a project deleted while its documents sat in Trash
 * left them naming a project that no longer existed, and Restore then put one back that
 * the front door counted nowhere — held by the studio, shown on no row, reachable only
 * by search. The provider refuses that delete now; this pins the other half, which has to
 * keep working for the writing already on disk from before the guard existed.
 */
describe('a document whose project is gone', () => {
  it('lands on the fallback row rather than vanishing from the front door', async () => {
    const projects = new Projects()
    const documents = new Documents()
    void projects.save(
      withProjectType(
        createProject({ id: 'rome', title: 'Rome’s roads', now: '2026-08-01T00:00:00.000Z' }),
        listOfferedProjectTypes()[0]!.id,
      ),
    )
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'rome-script', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'rome',
    })
    // The orphan: filed under a project the store has never heard of.
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'orphan', title: 'Rescued', now: '2026-08-20T00:00:00.000Z' }),
      projectId: 'a-project-that-was-deleted',
    })

    await openTheFrontDoor(projects, documents)

    const rowFor = (title: string) =>
      projectRows().find((li) => li.querySelector('.project-name')?.textContent === title)
    // The fallback row appears BECAUSE it now holds the orphan — the same
    // `projectIsWorthShowing` rule, fed the resolved count.
    expect(rowFor('Writing')?.querySelector('.project-count')?.textContent).toBe('1 document')
    // …and the project that does exist is not charged for it.
    expect(rowFor('Rome’s roads')?.querySelector('.project-count')?.textContent).toBe('1 document')
  })
})

/**
 * The Delete act is GREYED, never hidden (ADR 0047) — the rule moved into the card's
 * ⋯ menu with the act itself (ADR 0138) — and the reason it gives is the true one for
 * that project, including the case the walkthrough found: a project reading
 * "No documents" whose only documents are in Trash.
 */
describe('the front door’s own delete guard', () => {
  /** Open a card's ⋯ menu and return its Move to trash row. */
  async function deleteRowFor(title: string): Promise<HTMLButtonElement> {
    const kebab = document.querySelector<HTMLButtonElement>(
      `[aria-label="More actions for ${title}"]`,
    )
    expect(kebab, `no ⋯ button for ${title}`).not.toBeNull()
    await click(kebab!)
    const row = [
      ...document.querySelectorAll<HTMLButtonElement>('[role="menu"] [role="menuitem"]'),
    ].find((el) => el.querySelector('.ed-menu-label')?.textContent === 'Move to trash')
    expect(row, 'no Move to trash row in the ⋯ menu').not.toBeUndefined()
    return row!
  }

  /**
   * THE DEFECT THIS PINS (§G15, owner register row 34's found item; ADR 0141).
   *
   * A project holding documents could not be deleted AT ALL. The card's Delete… row was
   * greyed with "move them out first", and the provider refused the act underneath it,
   * because delete meant a PERMANENT `projectsRepo.delete` and a project must never take
   * writing with it. Both halves were right about the danger and wrong about the remedy:
   * a writer who wanted a real project gone had no gesture that removed it, and the
   * greyed row named a chore rather than an act.
   *
   * Delete now moves the project to Trash with its work, so the row is LIVE. If this
   * ever greys again for a project holding documents, the dead end is back.
   */
  it('offers Delete on a project that still holds documents — the dead end is gone', async () => {
    const projects = new Projects()
    const documents = new Documents()
    void projects.save(
      withProjectType(
        createProject({ id: 'rome', title: 'Rome’s roads', now: '2026-08-01T00:00:00.000Z' }),
        listOfferedProjectTypes()[0]!.id,
      ),
    )
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'rome-script', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'rome',
    })
    await openTheFrontDoor(projects, documents)
    const del = await deleteRowFor('Rome’s roads')
    expect(del.getAttribute('aria-disabled')).toBeNull()
    expect(tooltipTextOf(del)).toBeNull()
  })

  it('still refuses the fallback project, and says why', async () => {
    const projects = new Projects()
    const documents = new Documents()
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'loose', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'a-project-that-was-deleted',
    })
    await openTheFrontDoor(projects, documents)
    const del = await deleteRowFor('Writing')
    expect(del.getAttribute('aria-disabled')).toBe('true')
    expect(tooltipTextOf(del)).toBe(
      'This is where writing with no project of its own lives — it cannot be deleted.',
    )
  })

  it('offers Delete for real on an empty project the writer made', async () => {
    const projects = new Projects()
    void projects.save(
      withProjectType(
        createProject({ id: 'empty', title: 'Nothing yet', now: '2026-08-01T00:00:00.000Z' }),
        listOfferedProjectTypes()[0]!.id,
      ),
    )
    await openTheFrontDoor(projects, new Documents())
    const del = await deleteRowFor('Nothing yet')
    expect(del.getAttribute('aria-disabled')).toBeNull()
    // And with nothing in it, the card states no "last worked on" time it cannot know.
    expect(document.querySelector('.project-updated')).toBeNull()
  })
})

/**
 * DUPLICATE (the library journey's row 5; ADR 0247 point 4): a copy beside the project,
 * with its documents, through the provider's one copy route.
 */
describe('Duplicate on a project of the writer’s own', () => {
  it('puts a second card beside it, named “[name] (Copy)”, with the project’s documents in the copy', async () => {
    const projects = new Projects()
    const documents = new Documents()
    void projects.save(
      withProjectType(
        createProject({ id: 'rome', title: 'Rome’s roads', now: '2026-08-01T00:00:00.000Z' }),
        listOfferedProjectTypes()[0]!.id,
      ),
    )
    void documents.save({
      ...createDocument(formatFor('format.long-video'), { id: 'rome-script', now: '2026-08-19T00:00:00.000Z' }),
      projectId: 'rome',
    })
    await openTheFrontDoor(projects, documents)
    await click(document.querySelector<HTMLButtonElement>('[aria-label="More actions for Rome’s roads"]')!)
    const duplicate = [
      ...document.querySelectorAll<HTMLButtonElement>('[role="menu"] [role="menuitem"]'),
    ].find((el) => el.querySelector('.ed-menu-label')?.textContent === 'Duplicate')!
    await click(duplicate)
    for (let tries = 0; tries < 100 && projects.saved.length < 2; tries++) {
      await act(() => new Promise<void>((resolve) => setTimeout(resolve, 10)))
    }
    for (let tries = 0; tries < 100 && !document.querySelector('[aria-label="Open Rome’s roads (Copy)"]'); tries++) {
      await act(() => new Promise<void>((resolve) => setTimeout(resolve, 10)))
    }
    expect(projects.saved).toHaveLength(2)
    const copy = projects.saved.find((project) => project.id !== 'rome')!
    // The journey's row 5: "the same name with a mark", Descript's "(Copy)".
    expect(copy.title).toBe('Rome’s roads (Copy)')
    expect(projects.saved.find((project) => project.id === 'rome')?.title).toBe('Rome’s roads')
    expect([...documents.docs.values()].filter((document) => document.projectId === copy.id)).toHaveLength(1)
    expect(document.querySelectorAll('[aria-label="Open Rome’s roads"]')).toHaveLength(1)
    expect(document.querySelectorAll('[aria-label="Open Rome’s roads (Copy)"]')).toHaveLength(1)
  })
})
