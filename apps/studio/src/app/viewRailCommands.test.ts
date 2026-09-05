import { describe, expect, it, vi } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { NO_BRIEF_WHY, NO_DELIVERABLES_WHY, NO_PACKAGING_WHY } from '@/shared/commandFacts'
import {
  commandEnabled,
  commandUnavailableReason,
  resolveCommands,
  type CommandContext,
} from './commands'

/**
 * THE VIEW RAIL'S COMMANDS (ADR 0137), against the REAL registry.
 *
 * Two claims, each the reversal of a shipped defect:
 *
 *  1. The six lens rows are GO-THERE commands now — live with any project open, never
 *     greyed because a project view happens to be showing. The retired state ("Go back
 *     to the script first.", F5's `NEEDS_MANUSCRIPT`) is pinned absent, because a real
 *     view rail's buttons never grey by the current view (Resolve's page bar,
 *     Premiere's header tabs — research/view-switchers-and-window-chrome.md, third
 *     addendum).
 *
 *  2. Brief, Packaging and Deliverables are real registry rows at last — before this
 *     ADR, `setProjectView` was reachable only from the Navigator tree's own clicks,
 *     so three whole destinations had no menu row, no palette entry and no button.
 *     Each is gated on the SAME per-project-type pack data the tree reads to decide
 *     whether its row exists at all (feature-availability-is-data, ADR 0002), and
 *     greys with the honest per-type sentence rather than vanishing (ADR 0047).
 */

/** A library-view context with nothing open — the floor every screen falls back to. */
function libraryCtx(overrides: Partial<CommandContext> = {}): CommandContext {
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
    formats: [],
    projectTypes: [],
    formatsAtLimit: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: null,
    exportEntries: [],
    editor: null,
    newProjectOfType: () => {},
    addDocument: () => {},
    save: () => {},
    deleteDocument: () => {},
    close: () => {},
    exportProject: () => {},
    backupNow: () => {},
    importProject: () => {},
    openBackCatalogueImport: () => {},
    exportFile: () => {},
    addSection: () => {},
    removeSection: () => {},
    addTake: () => {},
    toggleReel: () => {},
    promoteShort: () => {},
    shortPromotion: null,
    saveLine: () => {},
    openPromises: [],
    markPromiseSetup: () => {},
    markPromisePayoff: () => {},
    materials: [],
    linkMaterial: () => {},
    removeMaterial: () => {},
    undo: () => {},
    redo: () => {},
    openPalette: () => {},
    openPreferences: () => {},
    openHelp: () => {},
    openTutorial: () => {},
    openAbout: () => {},
    ...overrides,
  }
}

/** A minimal editor bridge — enough to exercise the view commands. */
function editorBridge(overrides: Partial<EditorCommandBridge> = {}): EditorCommandBridge {
  return {
    selectedSection: null,
    showSections: false,
    showProperties: false,
    showShelf: false,
    hasSavedLayout: false,
    focusLens: false,
    skimLens: false,
    reelsLens: false,
    prompterLens: false,
    previewLens: false,
    coverageLens: false,
    marks: { comments: true, sourceLinks: true, screenNotes: true, shotPassages: true, doNotTranslate: true },
    shotListLabel: 'Shot list',
    setAllMarks: () => {},
    toggleMark: () => {},
    editorWidth: 'standard',
    setEditorWidth: () => {},
    textSize: 'standard',
    setTextSize: () => {},
    addSection: () => {},
    toggleSections: () => {},
    toggleProperties: () => {},
    toggleShelf: () => {},
    manuscriptOnScreen: true,
    back: { label: 'Library', accessibleName: 'Back to the Library', go: () => {} },
    toggleFocusLens: () => {},
    toggleSkimLens: () => {},
    toggleReelsLens: () => {},
    togglePrompterLens: () => {},
    togglePreviewLens: () => {},
    toggleCoverageLens: () => {},
    defaultLayout: () => {},
    hidePanels: () => {},
    saveLayout: () => {},
    restoreLayout: () => {},
    rename: () => {},
    review: () => {},
    versionHistory: () => {},
    lockDraft: () => {},
    findReplace: () => {},
    heldBeatsDeclared: false,
    addHeldBeat: () => {},
    addComment: () => {},
    canAddComment: false,
    ...overrides,
  }
}

/** An EDITOR context whose project type declares all three views (the YouTube shape). */
function editorCtx(bridge: Partial<EditorCommandBridge> = {}): CommandContext {
  return libraryCtx({
    view: 'editor',
    hasDocument: true,
    documentTitle: 'A script',
    formatLabel: 'Video script',
    editor: editorBridge({
      projectViews: { brief: true, packaging: true, deliverables: true },
      // The Video script's own declared capabilities (ADR 0169): it marks Shorts, it is
      // read off a prompter, and it has a 16:9 frame to preview. Three of the six lens
      // rows read these, so a fixture calling itself a Video script has to carry them —
      // and the test below proves the other side, on a Format that declares none.
      reelCapable: true,
      prompterDeclared: true,
      videoFrameDeclared: true,
      ...bridge,
    }),
  })
}

const byId = (context: CommandContext, id: string) =>
  resolveCommands(context).find((command) => command.id === id)

const LENS_IDS = [
  'view.lens.focus',
  'view.lens.skim',
  'view.lens.reels',
  'view.lens.coverage',
  'view.lens.teleprompter',
  'view.lens.preview',
] as const

describe('the six lens rows go there from anywhere (ADR 0137)', () => {
  it('every lens row is live while a project view hides the manuscript', () => {
    const overBrief = editorCtx({ manuscriptOnScreen: false, projectViewOnScreen: 'brief' })
    for (const id of LENS_IDS) {
      const row = byId(overBrief, id)
      expect(row, `${id} should exist`).toBeDefined()
      expect(commandEnabled(row!, overBrief), `${id} must not grey over a project view`).toBe(true)
      expect(commandUnavailableReason(row!, overBrief)).toBeNull()
    }
  })

  it('the three format-bound lenses grey with their reason on a Format that declares none', () => {
    // A Newsletter, Thread or Article: no Shorts to read, no prompter read, no video
    // frame (ADR 0169). The rows stay in the menu and grey with a reason — a command that
    // does not apply is greyed, never hidden (ADR 0013).
    const text = editorCtx({ reelCapable: false, prompterDeclared: false, videoFrameDeclared: false })
    const expected: Record<string, string> = {
      'view.lens.reels': 'This format does not use Shorts.',
      'view.lens.teleprompter': 'This format is not read off a prompter.',
      'view.lens.preview': 'This format has no video frame to preview.',
    }
    for (const [id, why] of Object.entries(expected)) {
      const row = byId(text, id)!
      expect(commandEnabled(row, text), `${id} should grey on a text Format`).toBe(false)
      expect(commandUnavailableReason(row, text)).toBe(why)
    }
    // The other three read the writing and the sources behind it, which every Format has.
    for (const id of ['view.lens.focus', 'view.lens.skim', 'view.lens.coverage']) {
      const row = byId(text, id)!
      expect(commandEnabled(row, text), `${id} should stay live on a text Format`).toBe(true)
      expect(commandUnavailableReason(row, text)).toBeNull()
    }
  })

  it('still greys in the library, where there is no project at all', () => {
    const library = libraryCtx()
    for (const id of LENS_IDS) {
      const row = byId(library, id)!
      expect(commandEnabled(row, library)).toBe(false)
      expect(commandUnavailableReason(row, library)).toBe('Open a project first.')
    }
  })

  it('ticks only when the lens is actually SHOWING — a lens left on behind a Brief does not tick', () => {
    // The same `manuscriptOnScreen && on` formula the status bar's pressed state uses,
    // so the menu and the bar cannot disagree (a ticked row whose press would visibly
    // navigate would be lying about what pressing it does).
    const behindBrief = editorCtx({
      manuscriptOnScreen: false,
      projectViewOnScreen: 'brief',
      skimLens: true,
    })
    expect(byId(behindBrief, 'view.lens.skim')!.checked?.(behindBrief)).toBe(false)
    const showing = editorCtx({ skimLens: true })
    expect(byId(showing, 'view.lens.skim')!.checked?.(showing)).toBe(true)
  })

  it('runs the bridge toggle, which owns the go-there step', () => {
    const toggleSkimLens = vi.fn()
    const overPackaging = editorCtx({
      manuscriptOnScreen: false,
      projectViewOnScreen: 'packaging',
      toggleSkimLens,
    })
    byId(overPackaging, 'view.lens.skim')!.run(overPackaging)
    expect(toggleSkimLens).toHaveBeenCalledTimes(1)
  })
})

describe('Brief, Packaging and Deliverables are registry commands (ADR 0137)', () => {
  const VIEW_ROWS = [
    { id: 'view.brief', label: 'Brief', view: 'brief', why: NO_BRIEF_WHY },
    { id: 'view.packaging', label: 'Packaging', view: 'packaging', why: NO_PACKAGING_WHY },
    { id: 'view.deliverables', label: 'Deliverables', view: 'deliverables', why: NO_DELIVERABLES_WHY },
  ] as const

  it('sit together in View as their own group, after the lenses, without shortcuts', () => {
    const ctx = editorCtx()
    for (const { id, label } of VIEW_ROWS) {
      const row = byId(ctx, id)
      expect(row, `${id} should exist`).toBeDefined()
      expect(row!.label).toBe(label)
      expect(row!.menu).toEqual(['View'])
      expect(row!.group).toBe('projectViews')
      expect(row!.shortcut).toBeUndefined()
    }
    // Tree order: Brief at the root, then the document's own Packaging and
    // Deliverables — pinned as registry order because registry order is menu order.
    const ids = resolveCommands(ctx)
      .filter((command) => command.group === 'projectViews')
      .map((command) => command.id)
    expect(ids).toEqual(['view.brief', 'view.packaging', 'view.deliverables'])
  })

  it('is live from the manuscript AND from any other project view — never greyed by the current view', () => {
    for (const { id } of VIEW_ROWS) {
      const fromScript = editorCtx()
      expect(commandEnabled(byId(fromScript, id)!, fromScript)).toBe(true)
      const fromAnotherView = editorCtx({
        manuscriptOnScreen: false,
        projectViewOnScreen: 'deliverables',
      })
      expect(commandEnabled(byId(fromAnotherView, id)!, fromAnotherView)).toBe(true)
    }
  })

  it('greys with the honest per-type sentence when this kind of project does not declare the view', () => {
    // The condition is pack data (the same the Navigator tree reads), so the sentence
    // names the project type — nothing the writer can fix, so no instruction (the
    // HANDOFF_NO_RECIPE_WHY family).
    const undeclared = editorCtx({
      projectViews: { brief: false, packaging: false, deliverables: false },
    })
    for (const { id, why } of VIEW_ROWS) {
      const row = byId(undeclared, id)!
      expect(commandEnabled(row, undeclared)).toBe(false)
      expect(commandUnavailableReason(row, undeclared)).toBe(why)
    }
  })

  it('greys with "Open a project first." in the library', () => {
    const library = libraryCtx()
    for (const { id } of VIEW_ROWS) {
      expect(commandUnavailableReason(byId(library, id)!, library)).toBe('Open a project first.')
    }
  })

  it('ticks the one view the centre is showing, radio-style', () => {
    const onPackaging = editorCtx({
      manuscriptOnScreen: false,
      projectViewOnScreen: 'packaging',
    })
    expect(byId(onPackaging, 'view.packaging')!.checked?.(onPackaging)).toBe(true)
    expect(byId(onPackaging, 'view.brief')!.checked?.(onPackaging)).toBe(false)
    expect(byId(onPackaging, 'view.deliverables')!.checked?.(onPackaging)).toBe(false)
  })

  it('runs the ONE go-there seam the status bar and the tree share', () => {
    const showProjectView = vi.fn()
    const ctx = editorCtx({ showProjectView })
    byId(ctx, 'view.deliverables')!.run(ctx)
    expect(showProjectView).toHaveBeenCalledWith('deliverables')
  })
})

// Ad fields are a separate declared surface; no inert prose-lens switches (ADR 0200).
it('keeps prose-only lens commands grey for native ad fields', () => {
  const ads = editorCtx({ proseLensesAvailable: false })
  for (const id of ['view.lens.focus', 'view.lens.skim', 'view.lens.coverage']) {
    const command = byId(ads, id)!
    expect(command.enabled?.(ads)).toBe(false)
    expect(command.whyDisabled?.(ads)).toBe('This format uses ad fields.')
  }
})
