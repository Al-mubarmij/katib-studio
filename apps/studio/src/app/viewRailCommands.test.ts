import { describe, expect, it, vi } from 'vitest'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import {
  NO_BRIEF_WHY,
  NO_DELIVERABLES_WHY,
  NO_OTHER_LANGUAGE_WHY,
  NO_PACKAGING_WHY,
  NO_PREVIEW_FRAME_WHY,
} from '@/shared/commandFacts'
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
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: null,
    exportEntries: [],
    editor: null,
    openNewProjectWindow: () => {},
    addDocument: () => {},
    save: () => {},
    deleteDocument: () => {},
    close: () => {},
    exportProject: () => {},
    backupNow: () => {},
    importProject: () => {},
    openBackCatalogueImport: () => {},
    showDeletedDocuments: () => {},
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
  keepPromiseFromElsewhere: () => {},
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
    accountsShown: false,
    openShare: () => {},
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
    outlineLens: false,
    reelsLens: false,
    prompterLens: false,
    previewLens: false,
    sideBySideLens: false,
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
    toggleOutlineLens: () => {},
    toggleReelsLens: () => {},
    togglePrompterLens: () => {},
    togglePreviewLens: () => {},
    toggleSideBySideLens: () => {},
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
      // A video frame IS a frame (ADR 0233), so the page resolves both flags true here.
      // Preview reads the second one, which is what lets an ad Format — a frame with no
      // video in it — reach the same lens.
      previewFrameDeclared: true,
      ...bridge,
    }),
  })
}

const byId = (context: CommandContext, id: string) =>
  resolveCommands(context).find((command) => command.id === id)

/** The open page is one of the alternatives the job hands one of over (ADR 0231). */
const ON_A_MESSAGE = { word: 'Message', ofLiveFormat: true, live: true, aside: false, use: () => {}, setAside: () => {} }

const LENS_IDS = [
  'view.lens.focus',
  // The Outline (ADR 0250), Skim and Coverage in one row.
  'view.lens.outline',
  'view.lens.reels',
  'view.lens.teleprompter',
  'view.lens.preview',
  // The seventh (ADR 0232). It joins this list because the go-there contract is the
  // same for it; its own gate is a project fact, proved in its own describe below.
  'view.lens.sideBySide',
] as const

describe('the six lens rows go there from anywhere (ADR 0137)', () => {
  it('every lens row is live while a project view hides the manuscript', () => {
    // A Message is open here and nowhere else in this fixture: the
    // Video script this context describes is a project type that declares NO live
    // document (ADR 0231), and this test is about the go-there contract rather than
    // about any row's own gate.
    const overBrief = editorCtx({
      manuscriptOnScreen: false,
      projectViewOnScreen: 'brief',
      handoff: ON_A_MESSAGE,
    })
    for (const id of LENS_IDS) {
      const row = byId(overBrief, id)
      expect(row, `${id} should exist`).toBeDefined()
      expect(commandEnabled(row!, overBrief), `${id} must not grey over a project view`).toBe(true)
      expect(commandUnavailableReason(row!, overBrief)).toBeNull()
    }
  })

  it('the four gated lenses grey with their reason where the Format or the project declares none', () => {
    // A Newsletter, Thread or Article: no Shorts to read, no prompter read, no video
    // frame (ADR 0169). And a project type that names no live document (ADR 0231) has no
    // set of alternatives for Side by side to read against each other. The rows stay in
    // the menu and grey with a reason — a command that does not apply is greyed, never
    // hidden (ADR 0013).
    const text = editorCtx({
      reelCapable: false,
      prompterDeclared: false,
      videoFrameDeclared: false,
      previewFrameDeclared: false,
    })
    const expected: Record<string, string> = {
      'view.lens.reels': 'This format does not use Shorts.',
      'view.lens.teleprompter': 'This format is not read off a prompter.',
      'view.lens.preview': NO_PREVIEW_FRAME_WHY,
      'view.lens.sideBySide': NO_OTHER_LANGUAGE_WHY,
    }
    for (const [id, why] of Object.entries(expected)) {
      const row = byId(text, id)!
      expect(commandEnabled(row, text), `${id} should grey on a text Format`).toBe(false)
      expect(commandUnavailableReason(row, text)).toBe(why)
    }
    // The other two read the writing and the sources behind it, which every Format has.
    for (const id of ['view.lens.focus', 'view.lens.outline']) {
      const row = byId(text, id)!
      expect(commandEnabled(row, text), `${id} should stay live on a text Format`).toBe(true)
      expect(commandUnavailableReason(row, text)).toBeNull()
    }
  })

  it('Preview is live on a text Format that declares a card (ADR 0233)', () => {
    // An ad: no Shorts, no prompter read, no video frame — and a frame all the same,
    // the search result or the feed post its destination draws it in. The row used to
    // ask for a VIDEO frame, so every ad greyed on a lens that had something to draw.
    const ad = editorCtx({
      reelCapable: false,
      prompterDeclared: false,
      videoFrameDeclared: false,
      previewFrameDeclared: true,
    })
    const row = byId(ad, 'view.lens.preview')!
    expect(commandEnabled(row, ad)).toBe(true)
    expect(commandUnavailableReason(row, ad)).toBeNull()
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
      outlineLens: true,
    })
    expect(byId(behindBrief, 'view.lens.outline')!.checked?.(behindBrief)).toBe(false)
    const showing = editorCtx({ outlineLens: true })
    expect(byId(showing, 'view.lens.outline')!.checked?.(showing)).toBe(true)
  })

  it('runs the bridge toggle, which owns the go-there step', () => {
    const toggleOutlineLens = vi.fn()
    const overPackaging = editorCtx({
      manuscriptOnScreen: false,
      projectViewOnScreen: 'packaging',
      toggleOutlineLens,
    })
    byId(overPackaging, 'view.lens.outline')!.run(overPackaging)
    expect(toggleOutlineLens).toHaveBeenCalledTimes(1)
  })
})

/**
 * SIDE BY SIDE'S OWN GATE (ADR 0232) — the one lens row whose condition is what the page is to
 * the project, and not the Format's alone, which is why it needs its own claims rather than a line in
 * the table above.
 */
describe('the Side by side row is gated on the open page (ADR 0232)', () => {
  it('sits with the lenses, after Preview, with no shortcut', () => {
    const ctx = editorCtx({ handoff: ON_A_MESSAGE })
    const row = byId(ctx, 'view.lens.sideBySide')!
    expect(row.label).toBe('Side by side')
    expect(row.menu).toEqual(['View'])
    expect(row.group).toBe('lenses')
    expect(row.shortcut).toBeUndefined()
    const lenses = resolveCommands(ctx)
      .filter((command) => command.group === 'lenses')
      .map((command) => command.id)
    expect(lenses[lenses.length - 1]).toBe('view.lens.sideBySide')
  })

  it('is live on one of the documents the job hands one of over', () => {
    const campaign = editorCtx({ handoff: ON_A_MESSAGE })
    expect(commandEnabled(byId(campaign, 'view.lens.sideBySide')!, campaign)).toBe(true)
    expect(commandUnavailableReason(byId(campaign, 'view.lens.sideBySide')!, campaign)).toBeNull()
  })

  it('is not the alternatives on any other page of the job: it is greyed until that one has another language', () => {
    const strings = editorCtx({ liveDocumentDeclared: true, handoff: { ...ON_A_MESSAGE, ofLiveFormat: false } })
    expect(commandEnabled(byId(strings, 'view.lens.sideBySide')!, strings)).toBe(false)
    expect(commandUnavailableReason(byId(strings, 'view.lens.sideBySide')!, strings)).toBe(NO_OTHER_LANGUAGE_WHY)
  })

  it('greys with the sentence the File menu’s cull rows already use, never a second wording', () => {
    // One fact, one home: `NO_OTHER_LANGUAGE_WHY` was written for ADR 0231's three File
    // rows, and this row reads the same string rather than spelling it again.
    const video = editorCtx()
    expect(commandEnabled(byId(video, 'view.lens.sideBySide')!, video)).toBe(false)
    expect(commandUnavailableReason(byId(video, 'view.lens.sideBySide')!, video)).toBe(
      NO_OTHER_LANGUAGE_WHY,
    )
  })

  it('ticks only while it is actually showing, and runs the bridge toggle', () => {
    const behindBrief = editorCtx({
      handoff: ON_A_MESSAGE,
      manuscriptOnScreen: false,
      projectViewOnScreen: 'brief',
      sideBySideLens: true,
    })
    expect(byId(behindBrief, 'view.lens.sideBySide')!.checked?.(behindBrief)).toBe(false)
    const showing = editorCtx({ handoff: ON_A_MESSAGE, sideBySideLens: true })
    expect(byId(showing, 'view.lens.sideBySide')!.checked?.(showing)).toBe(true)

    const toggleSideBySideLens = vi.fn()
    const ctx = editorCtx({ handoff: ON_A_MESSAGE, toggleSideBySideLens })
    byId(ctx, 'view.lens.sideBySide')!.run(ctx)
    expect(toggleSideBySideLens).toHaveBeenCalledTimes(1)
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
