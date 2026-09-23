import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { writeBackup } from '@/shared/persistence/crashBackup'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { createBrowserStorage } from '@/shared/persistence/studioStorage'
import { EditorPage } from './EditorPage'
import {
  type DocumentRepository,
  type DocumentSummary,
  type Project,
  type ProjectRepository,
  type StudioDocument,
} from '@katib/core'

/**
 * The crash-restore banner's LAYOUT CONTRACT (G20, 2026-08-27; OPEN-QUESTIONS §B7c,
 * owner register row 40) — and, second describe, its SECOND RENDER SITE on the
 * project views (ADR 0041, second addendum; register found-item F5).
 *
 * The banner used to be a normal-flow row between the project bar and `.ed-body`
 * (a real production bug, C-021: its mount/unmount shifted the whole body and a
 * Save-click landed on Duplicate during exactly that shift), which was then fixed by
 * turning it into an absolutely-positioned OVERLAY covering the formatting toolbar —
 * and the owner flagged THAT directly: no real editor covers its own toolbar.
 *
 * The real precedents (Word/Excel's AutoRecover yellow bar, Chrome's restore infobar)
 * use a third shape: a reserved in-flow slot BELOW the toolbar, so the toolbar itself
 * never moves and is never covered. `ProseCanvas.tsx` renders `.ed-banner` directly
 * after `FormattingToolbar` and before the find bar / manuscript scroll body, so this
 * reads the stylesheet for the mechanism that makes that placement a push-down rather
 * than an overlay — jsdom has no layout engine, so a rendered assertion cannot see the
 * difference between "in flow" and "overlay"; what CAN be pinned is the declaration
 * the layout rests on, the same idiom `projectTreeLayout.test.ts` and
 * `typeSystem.test.ts` use for the same reason.
 *
 * The rule this guards: the formatting toolbar never moves and is never covered when
 * the banner mounts or unmounts.
 */
const CSS = readFileSync(resolve(process.cwd(), 'src/pages/editor/editor.css'), 'utf8')
  // Comments carry the reasoning and would otherwise match as declarations.
  .replace(/\/\*[\s\S]*?\*\//g, '')

/** Every declaration under one exact selector, merged in source order. */
function declarationsFor(selector: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [, selectors = '', body = ''] of CSS.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!selectors.split(',').some((one) => one.trim() === selector)) continue
    for (const declaration of body.split(';')) {
      const colon = declaration.indexOf(':')
      if (colon === -1) continue
      out[declaration.slice(0, colon).trim()] = declaration.slice(colon + 1).trim()
    }
  }
  return out
}

describe('the crash-restore banner: pushed down, never an overlay over the toolbar (G20)', () => {
  it('is a normal-flow row — no positioning taken out of the document flow', () => {
    const banner = declarationsFor('.ed-banner')
    expect(banner.position).toBeUndefined()
    expect(banner['inset-inline']).toBeUndefined()
    expect(banner['inset-block-start']).toBeUndefined()
  })

  it('carries no depth token or shadow — it is not stacked above other chrome', () => {
    const banner = declarationsFor('.ed-banner')
    expect(banner['z-index']).toBeUndefined()
    expect(banner['box-shadow']).toBeUndefined()
  })

  it('is a fixed-height flex row, like the toolbar and find bar it sits beside', () => {
    const banner = declarationsFor('.ed-banner')
    expect(banner.flex).toBe('none')
    expect(banner.display).toBe('flex')
  })

  it("sits inside the manuscript's own flex column, the same column the formatting toolbar and find bar are laid out in", () => {
    // `.pc-toolbar` (the formatting toolbar) is `flex: none` in this same kind of
    // column — confirming the banner joins an existing stack of fixed-height rows
    // rather than introducing its own positioning scheme.
    const toolbarCss = readFileSync(
      resolve(process.cwd(), 'src/pages/editor/canvas/canvas.css'),
      'utf8',
    ).replace(/\/\*[\s\S]*?\*\//g, '')
    const toolbarMatch = toolbarCss.match(/\.pc-toolbar\s*\{([^{}]*)\}/)
    expect(toolbarMatch).not.toBeNull()
    expect(toolbarMatch?.[1]).toMatch(/flex:\s*none/)

    const manuscript = declarationsFor('.ed-manuscript')
    expect(manuscript.display).toBe('flex')
    expect(manuscript['flex-direction']).toBe('column')
  })

  it('has the same kind of home on the project stage: a fixed row at the top of a column', () => {
    // The second render site (ADR 0041, second addendum): `.ed-project-stage` is a
    // column so the banner sits ABOVE the view rather than beside it, and the banner
    // opts out of the stage's own `> *` stretch so it keeps its one-row height.
    const stage = declarationsFor('.ed-project-stage')
    expect(stage.display).toBe('flex')
    expect(stage['flex-direction']).toBe('column')
    expect(declarationsFor('.ed-project-stage > .ed-banner').flex).toBe('none')
  })
})

/**
 * The SECOND RENDER SITE, rendered (ADR 0041, second addendum; register found-item
 * F5). The banner's words state a project-wide fact, but its manuscript slot rides
 * inside `.ed-centre`, which is `hidden` the whole time a project view is up — so the
 * banner left the accessibility tree exactly when the writer went to Brief, Packaging
 * or Deliverables. Word's Document Recovery pane, Word/Excel's AutoRecover bar and VS
 * Code's session restore are all window-level, never scoped to one content view.
 *
 * jsdom can pin the STRUCTURE (which subtree the banner is in, and that a `hidden`
 * wrapper takes the other copy out of the accessibility tree — the same question
 * `mainLandmarkAndBranchRows.test.tsx` asks, over the same harness); the real-browser
 * geometry and operability live in `e2e/recoveryBanner.spec.ts`.
 */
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

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean | undefined
}

describe('the banner renders on the project stage while a restore is pending (F5)', () => {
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

  /** A real project over a real provider, with a crash backup newer than the save —
   * the availability check runs on open (`StudioProvider.tsx`), so the document is
   * reopened once the backup is seeded. */
  async function openProjectWithPendingRestore(): Promise<void> {
    function Probe() {
      latest = useStudio()
      return null
    }
    host = window.document.createElement('div')
    window.document.body.append(host)
    root = createRoot(host)
    act(() => {
      root?.render(
        <StudioProvider storage={createBrowserStorage({ documents: new MemoryDocuments(), projects: new MemoryProjects() })}>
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
    const doc = structuredClone(studio().activeDocument!)
    const later = new Date(new Date(doc.updatedAt).getTime() + 60_000).toISOString()
    expect(writeBackup(doc, later)).toBe(true)
    await act(async () => {
      await studio().openDocument(doc.id)
    })
    expect(studio().crashRestore.available).toBe(true)
  }

  function treeRow(label: string): HTMLElement {
    const row = [...(host?.querySelectorAll<HTMLElement>('[role="treeitem"]') ?? [])].find(
      (el) => el.querySelector('.pt-label')?.textContent === label,
    )
    if (!row) throw new Error(`tree row "${label}" not found`)
    return row
  }

  it('puts the banner and its controls in the exposed project-stage subtree, and keeps the manuscript copy as it was', async () => {
    await openProjectWithPendingRestore()
    act(() => treeRow('Packaging').click())

    // The project stage carries its own rendering of the same banner value, outside
    // any hidden wrapper — so it is IN the accessibility tree, controls and all.
    const stageBanner = host!.querySelector('.ed-project-stage > .ed-banner')
    expect(stageBanner).not.toBeNull()
    expect(stageBanner!.closest('[hidden]')).toBeNull()
    expect([...stageBanner!.querySelectorAll('button')].map((b) => b.textContent)).toEqual([
      'Restore',
      'Dismiss',
    ])

    // The manuscript-side rendering is unchanged — an addition, not a relocation: it
    // is still there, inside the hidden wrapper that keeps the caret and undo alive.
    const manuscriptBanner = host!.querySelector('.ed-centre .ed-banner')
    expect(manuscriptBanner).not.toBeNull()
    expect(manuscriptBanner!.closest('[hidden]')).not.toBeNull()
  })

  it('shares the one implementation: Dismiss from the project stage clears both render sites', async () => {
    await openProjectWithPendingRestore()
    act(() => treeRow('Packaging').click())

    const dismiss = [
      ...host!.querySelectorAll<HTMLButtonElement>('.ed-project-stage > .ed-banner button'),
    ].find((b) => b.textContent === 'Dismiss')
    expect(dismiss).toBeDefined()
    act(() => dismiss!.click())

    expect(studio().crashRestore.available).toBe(false)
    expect(host!.querySelector('.ed-banner')).toBeNull()
  })
})
