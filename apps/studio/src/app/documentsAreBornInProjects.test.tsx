import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ts from 'typescript'
import { listFormats } from '@katib/packs'
import {
  DEFAULT_PROJECT_ID,
  projectIdOf,
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { buildMenus, resolveCommands, type CommandContext } from './commands'

/**
 * A DOCUMENT IS NEVER BORN OUTSIDE A PROJECT (ADR 0049 §2).
 *
 * The fallback project is not being deleted and its resolver is not going anywhere:
 * `projectIdOf` answers `DEFAULT_PROJECT_ID` for every document written before projects
 * existed, and it must keep doing so for ever, or work already on disk becomes
 * unreachable. What this phase removes is the fallback's role as a DESTINATION — the
 * place new writing quietly landed because nobody named one.
 *
 * There were exactly two ways that happened, and this file guards both:
 *
 *  1. **the create seam's default parameter.** `createDocumentAction(formatId,
 *     projectId = DEFAULT_PROJECT_ID, …)` meant a caller that forgot a project silently
 *     got the invisible one. The default is gone, so forgetting is now a type error —
 *     which is the strongest guard available and the reason the first test here reads
 *     the source rather than the behaviour: TypeScript enforces it on every build, and
 *     this only makes sure nobody puts the default back while "fixing" a call site.
 *  2. **a surface that offered it.** The front door's five loose-document tiles went in
 *     the step before this one; `File ▸ New ▸ <format>`, their menu-bar twin, went with
 *     this one. So from the library there is no document-create command at all, and the
 *     one creating route that IS reachable — File ▸ New project…, its window's Create —
 *     makes the project first and files its seeds inside it.
 *
 * The stated limit: none of this can stop a future surface from passing
 * `DEFAULT_PROJECT_ID` on purpose. Nothing could, short of deleting the constant, which
 * would break reading legacy data. What it stops is the accident.
 */

const PROVIDER_SOURCE = resolve(__dirname, '../features/session/StudioProvider.tsx')

describe('the create seam requires a project', () => {
  it('has no default on `createDocumentAction`’s projectId — forgetting one cannot compile', () => {
    const text = readFileSync(PROVIDER_SOURCE, 'utf8')
    const source = ts.createSourceFile(PROVIDER_SOURCE, text, ts.ScriptTarget.Latest, true)

    let parameters: ts.NodeArray<ts.ParameterDeclaration> | null = null
    const visit = (node: ts.Node): void => {
      if (
        ts.isVariableDeclaration(node) &&
        ts.isIdentifier(node.name) &&
        node.name.text === 'createDocumentAction' &&
        node.initializer &&
        ts.isCallExpression(node.initializer)
      ) {
        const [first] = node.initializer.arguments
        if (first && (ts.isArrowFunction(first) || ts.isFunctionExpression(first))) {
          parameters = first.parameters
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(source)

    expect(parameters).not.toBeNull()
    const params: readonly ts.ParameterDeclaration[] = parameters ?? []
    const projectId = params[1]
    expect(projectId && ts.isIdentifier(projectId.name) ? projectId.name.text : null).toBe('projectId')
    // No `= DEFAULT_PROJECT_ID`, and not optional either — both are ways of saying
    // "a caller need not know where this goes", and neither is true any more.
    expect(projectId?.initializer).toBeUndefined()
    expect(projectId?.questionToken).toBeUndefined()
  })
})

/** The library view, with nothing open — every editor-only row falls back to greyed. */
function libraryCtx(): CommandContext {
  const noop = () => {}
  return {
    view: 'library',
    hasDocument: false,
    documentTitle: null,
    formatLabel: null,
    formatId: null,
    sourceRoleLabel: 'Script',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: listFormats().map((format) => ({
      id: format.id,
      label: format.label,
      ...(format.standaloneCreation === true ? { standaloneCreation: true } : {}),
    })),
    formatsAtLimit: [],
    // What the shell hands the library: no project means no type to ask, so every Format
    // that declares the capability is listed and every row greys itself (ADR 0207 keeps
    // ADR 0013's rule — a row that does not apply is greyed, never hidden).
    standaloneFormatIds: listFormats()
      .filter((format) => format.standaloneCreation === true)
      .map((format) => format.id),
    projectTitle: null,
    exportEntries: [],
    editor: null,
    openNewProjectWindow: noop,
    addDocument: noop,
    repurposeTargets: [],
    newFromScript: noop,
    save: noop,
    deleteDocument: noop,
    close: noop,
    exportProject: noop,
    backupNow: noop,
    importProject: noop,
    openBackCatalogueImport: noop,
    showDeletedDocuments: noop,
    exportFile: noop,
    addSection: noop,
    removeSection: noop,
    addTake: noop,
    toggleReel: noop,
    promoteShort: noop,
    shortPromotion: null,
    saveLine: noop,
    openPromises: [],
    markPromiseSetup: noop,
    markPromisePayoff: noop,
    keepPromiseFromElsewhere: noop,
    materials: [],
    linkMaterial: noop,
    removeMaterial: noop,
    undo: noop,
    redo: noop,
    openPalette: noop,
    openPreferences: noop,
    openHelp: noop,
    openTutorial: noop,
    openAbout: noop,
    accountsShown: false,
    openShare: noop,
  }
}

describe('nothing in the library view makes a loose document', () => {
  it('has no `File ▸ New ▸ <format>` rows left anywhere in the registry', () => {
    // Checked against the FULL format list, so a pack adding a Format cannot bring the
    // loose-create rows back by the side door they originally came in through.
    const ids = resolveCommands(libraryCtx()).map((command) => command.id)
    expect(ids.filter((id) => id.startsWith('file.new.'))).toEqual([])
    // …and the File menu really has no "New ▸" flyout, only "New project…", which opens its
    // window (ADR 0243).
    const file = buildMenus(libraryCtx()).find((menu) => menu.label === 'File')
    const submenus = (file?.items ?? [])
      .filter((item) => item.kind === 'submenu')
      .map((item) => item.label)
    expect(submenus).not.toContain('New')
    expect((file?.items ?? []).map((item) => (item.kind === 'separator' ? '' : item.label))).toContain('New project…')
  })

  it('greys every from-scratch add row, with the standing reason (ADR 0047)', () => {
    // Since ADR 0135 the blank-add rows are only the Formats whose PACK declares
    // `standaloneCreation` (the Short, today) — but however many the packs declare,
    // in the library every one is greyed with the same standing sentence.
    const declared = listFormats().filter((format) => format.standaloneCreation === true)
    expect(declared.length).toBeGreaterThan(0)
    const rows = resolveCommands(libraryCtx()).filter((command) =>
      command.id.startsWith('file.addDocument.'),
    )
    expect(rows.length).toBe(declared.length)
    for (const row of rows) {
      expect(row.enabled?.(libraryCtx())).toBe(false)
      expect(row.whyDisabled?.(libraryCtx())).toBe('Open a project first.')
    }
  })
})

class MemoryDocuments implements DocumentRepository {
  readonly docs = new Map<string, StudioDocument>()
  list(): Promise<DocumentSummary[]> {
    return Promise.resolve([...this.docs.values()].map((doc) => ({
      id: doc.id,
      title: doc.title,
      formatId: doc.formatId,
      status: doc.status,
      updatedAt: doc.updatedAt,
      wordCount: 0,
      projectId: doc.projectId,
    })))
  }
  get(id: string): Promise<StudioDocument | undefined> { return Promise.resolve(this.docs.get(id)) }
  save(doc: StudioDocument): Promise<void> { this.docs.set(doc.id, doc); return Promise.resolve() }
  delete(id: string): Promise<void> { this.docs.delete(id); return Promise.resolve() }
}

class MemoryProjects implements ProjectRepository {
  readonly items = new Map<string, Project>()
  list(): Promise<Project[]> { return Promise.resolve([...this.items.values()]) }
  save(project: Project): Promise<void> { this.items.set(project.id, project); return Promise.resolve() }
  delete(id: string): Promise<void> { this.items.delete(id); return Promise.resolve() }
}

let root: Root | null = null
let host: HTMLElement | null = null
let latest: StudioValue | null = null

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

describe('the one creating route the front door offers files inside its own project', () => {
  it('gives the fallback project nothing, however many documents a type seeds', async () => {
    const documents = new MemoryDocuments()
    const projects = new MemoryProjects()
    function Probe() { latest = useStudio(); return null }
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
    act(() => root?.render(
      <StudioProvider storage={createBrowserStorage({ documents: documents, projects: projects })}>
        <Probe />
      </StudioProvider>,
    ))
    if (!latest) throw new Error('Studio did not mount')

    await act(async () => { await latest?.createProjectOfType('project.long-video') })

    const made = [...documents.docs.values()]
    expect(made.length).toBeGreaterThan(0)
    const projectId = latest.activeProject?.id
    expect(projectId).toBeDefined()
    for (const doc of made) {
      expect(projectIdOf(doc)).toBe(projectId)
      expect(projectIdOf(doc)).not.toBe(DEFAULT_PROJECT_ID)
    }
  })
})

/**
 * G14 (build-wave grounding 2026-08-27, ADR 0063 addendum) — a second document of the
 * same type, made before either is renamed, gets a numeral suffix rather than silently
 * colliding on the shared "Untitled <Format>" default. Short is the one Format a writer
 * can add from scratch today (ADR 0135), so it is the live route this can happen through.
 */
describe('a second same-type document does not collide on the shared default title', () => {
  it('numbers the SECOND "Add a Short" — the first keeps its default untouched', async () => {
    const documents = new MemoryDocuments()
    const projects = new MemoryProjects()
    function Probe() {
      latest = useStudio()
      return null
    }
    host = document.createElement('div')
    document.body.append(host)
    root = createRoot(host)
    act(() =>
      root?.render(
        <StudioProvider storage={createBrowserStorage({ documents: documents, projects: projects })}>
          <Probe />
        </StudioProvider>,
      ),
    )
    if (!latest) throw new Error('Studio did not mount')

    await act(async () => {
      await latest?.createProjectOfType('project.long-video')
    })
    const projectId = latest.activeProject!.id

    await act(async () => {
      await latest?.createDocument('format.short-video', projectId)
    })
    await act(async () => {
      await latest?.createDocument('format.short-video', projectId)
    })

    const shortTitles = [...documents.docs.values()]
      .filter((doc) => doc.formatId === 'format.short-video')
      .map((doc) => doc.title)
      .sort()
    expect(shortTitles).toEqual(['Short 2', 'Untitled Short'])
  })
})
