import { describe, expect, it } from 'vitest'
import { listProjectTypes, LONG_VIDEO_PROJECT_TYPE, type ProjectType } from '@katib/packs'
import { ADD_TO_TERMS_LABEL, ADD_TO_TERMS_WHY } from '@/shared/commandFacts'
import {
  buildProjectTree,
  defaultExpanded,
  type ProjectTreeInput,
} from '@/pages/editor/projectTreeModel'
import { buildMenus, resolveCommands, type CommandContext } from './commands'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'

/** One open Script in a long-video project — the floor the tree claims below are read against. */
const TREE_DOC_ID = 'doc-1'
const treeInput: ProjectTreeInput = {
  projectType: LONG_VIDEO_PROJECT_TYPE,
  documents: [{ id: TREE_DOC_ID, title: 'Script', formatLabel: 'Video script' }],
  activeDocumentId: TREE_DOC_ID,
  sections: [{ id: 's1', title: 'Hook', body: '' }],
  roleLabels: {},
  cuts: [],
  versionCount: 0,
  materials: [],
  activeMaterialId: null,
  materialUsage: { materials: [], used: 0, unused: 0 },
  expanded: defaultExpanded(TREE_DOC_ID),
  activeView: null,
  visibleSectionId: null,
  deliverableNodes: [],
  activeDeliverableId: null,
  showsPackaging: true,
  showsReels: true,
  activeDocumentNodeId: null,
}

/**
 * NAMES AND TERMS (ADR 0186) — the two claims a table has to hold.
 *
 * 1. THE NODE IS DATA PER PROJECT TYPE. CLAUDE.md's feature-availability rule asks that a
 *    capability a type might not want be DECLARED rather than shown everywhere. Every type
 *    shipped today declares it, which is a judgement about writing rather than an
 *    oversight — the trade keeps this list for a book, a magazine piece, a translation, a
 *    television series and a subtitled film alike
 *    (research/writers-own-words-dictionaries-and-glossaries.md §§2-4). The table below is
 *    what makes a NEW type decide instead of inheriting: a type that declines writes its
 *    reason here, and a type that does neither fails the build.
 *
 * 2. THE MENU ROUTE EXISTS AND GREYS HONESTLY. It is the route half the studio's writers
 *    have: the studio ships no English spell check at all, so for a writer working in
 *    English nothing is ever flagged and the finding row is a route they never see.
 */

/** A type that declines the node writes its reason here. */
const DECLINES_NAMES_AND_TERMS: readonly { id: string; because: string }[] = [
  { id: 'project.count', because: 'its words are other people’s, and it has the node once it becomes a piece (ADR 0261)' },
  { id: 'project.stand-up', because: 'a joke is said and never handed to somebody who must spell it (ADR 0262)' },
]

describe('the Names and terms node is declared per project type', () => {
  it('every registered type either declares it or says here why it does not', () => {
    const undeclared = listProjectTypes()
      .filter((type: ProjectType) => !type.rootNodes.includes('terms'))
      .map((type: ProjectType) => type.id)
      .filter((id: string) => !DECLINES_NAMES_AND_TERMS.some((row) => row.id === id))
    expect(
      undeclared,
      'a project type that shows no Names and terms node must say why in DECLINES_NAMES_AND_TERMS',
    ).toEqual([])
  })

  it('no stale excuse — a row here for a type that declares the node anyway', () => {
    const stale = DECLINES_NAMES_AND_TERMS.filter((row) =>
      listProjectTypes().some((type: ProjectType) => type.id === row.id && type.rootNodes.includes('terms')),
    ).map((row) => row.id)
    expect(stale).toEqual([])
  })

  it('a type that does not declare it gets no node — and so no rename either (ADR 0225)', () => {
    // The act that changes a word in every document of the job lives on a row of this
    // page and nowhere else, so its availability is this node's and needs no second
    // declaration (ADR 0222 §7). Strip `terms` from a shipped type and the tree stops
    // offering the page, which is the only way in.
    const withoutTerms: ProjectType = {
      ...LONG_VIDEO_PROJECT_TYPE,
      rootNodes: LONG_VIDEO_PROJECT_TYPE.rootNodes.filter((node) => node !== 'terms'),
    }
    const rows = buildProjectTree({ ...treeInput, projectType: withoutTerms })
    expect(rows.map((row) => row.label)).not.toContain('Names and terms')
    expect(buildProjectTree(treeInput).map((row) => row.label)).toContain('Names and terms')
  })

  it('the PLAIN project declares it too, because a project with no type still has names', () => {
    // The lossless-migration rule (ADR 0023) forbids a node with nothing behind it. The
    // thing behind this one is the writer's own list, so an untyped project on disk gains
    // a place to keep its names and nothing on disk is rewritten to give it one.
    const blank = listProjectTypes().find((type: ProjectType) => type.id === 'project.blank')
    expect(blank?.rootNodes).toContain('terms')
  })
})

/** A library-view context with nothing open — the floor every screen falls back to. */
function libraryCtx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'library',
    hasDocument: false,
    documentTitle: null,
    formatLabel: null,
    formatId: null,
    sourceRoleLabel: overrides.sourceRoleLabel ?? 'Script',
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

/** An editor context with a project open — the floor these rows are judged from. */
function context(editor: Partial<EditorCommandBridge> = {}): CommandContext {
  return libraryCtx({ view: 'editor', hasDocument: true, editor: editorBridge(editor) })
}

describe('Edit ▸ Add to Names and terms', () => {
  const row = (ctx: CommandContext) =>
    resolveCommands(ctx).find((command) => command.id === 'edit.addToTerms')

  it('is on the Edit menu, under its own words', () => {
    const found = row(context({ canAddToTerms: true }))
    expect(found?.label).toBe(ADD_TO_TERMS_LABEL)
    expect(found?.menu).toEqual(['Edit'])
    const edit = buildMenus(context({ canAddToTerms: true })).find((menu) => menu.label === 'Edit')
    expect(JSON.stringify(edit)).toContain(ADD_TO_TERMS_LABEL)
  })

  it('greys with a reason when nothing is chosen, and says the reason (ADR 0047 §2)', () => {
    const found = row(context({ canAddToTerms: false }))
    expect(found?.enabled?.(context({ canAddToTerms: false }))).toBe(false)
    expect(found?.whyDisabled?.(context({ canAddToTerms: false }))).toBe(ADD_TO_TERMS_WHY)
  })

  it('is offered in EITHER language — the gate is a selection, never a script', () => {
    // The Arabic operations grey on has-Arabic-content, which is right for them and wrong
    // for this: a writer's own name is a writer's own name in either script.
    const ctx = context({ canAddToTerms: true, hasArabic: false })
    expect(row(ctx)?.enabled?.(ctx)).toBe(true)
  })

  it('carries no keyboard shortcut, because nothing in the trade ships one', () => {
    expect(row(context({ canAddToTerms: true }))?.shortcut).toBeUndefined()
  })
})
