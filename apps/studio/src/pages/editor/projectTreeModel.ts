/**
 * The project tree MODEL (ADR 0023) — the pure function that turns the project, its
 * documents, and the open document's own records into the rows the Navigator renders.
 *
 * It is deliberately data-only: no React, no DOM, no stores. That is what makes the
 * tree's shape testable on its own, and it keeps the component a renderer of rows
 * rather than a second place where product rules live.
 *
 * IT ROOTS AT THE PROJECT'S CHILDREN (ADR 0049 §1), not at the project. No row names the
 * project itself: the project bar above the tree already carries its name AND its type,
 * which is the one home that fact gets (ADR 0013), and a row repeating it earns nothing.
 * The survey behind that is in `docs/studio/research/startup-and-project-models.md` —
 * a container row is earned only when it is a real destination (Xcode's project row
 * opens the settings editor) or when a second root can appear in the same tree (VS Code
 * multi-root, Final Cut's libraries). Neither is true here: this row's action was
 * `{ kind: 'branch' }`, and one window holds exactly one project. Scrivener, Ulysses and
 * Obsidian all root at the children, and Obsidian 1.6.0 REMOVED the equivalent row.
 * The APG permits several top-level treeitems, so nothing in the pattern needs a single
 * root. The collapse-everything gesture the row informally offered has its own published
 * home already in this dock — the section header above the tree, which stays.
 *
 * TWO CLICK BEHAVIOURS, and every row declares which one it has (ledger §1.3):
 *
 *  - a **primary** row goes somewhere: it opens a document, swaps the middle to a
 *    view, or reveals a list in the container that already owns it (ADR 0013 — one
 *    fact, one home; the tree navigates TO those homes, it does not move them);
 *  - a **locator** row points at a place in the writing: it jumps there and pulses it,
 *    without taking over the middle.
 *
 * Nothing here invents data. Every row reads a record the studio already keeps.
 */
import { soundLength } from '@/shared/soundLength'
import { type DocumentMaterialUsage, type Section } from '@katib/core'
import { SHORTS_DELIVERABLE_ID, deliverableListNodes, type ProjectDocumentsNode, type ProjectRootNodeId, type ProjectType } from '@katib/packs'
import { type Cut } from '@/shared/persistence/cutsStore'
import { dayShort } from '@/shared/when'

/** What clicking a row does. `branch` rows only expand; they are not a destination. */
export type TreeAction =
  /** Pure container ("Documents", a document's own groups). Expands, goes nowhere. */
  | { kind: 'branch' }
  /**
   * THE ONE ROW A BRANCH SHOWS WHEN IT HOLDS NOTHING (F6, C-031c).
   *
   * A `branch` row's only act is to expand, so a branch that cannot expand is a control
   * that does nothing — which is exactly what "Shorts to cut" was in a project with no
   * short marked: a real row, a real click, and nothing observable at either end of it.
   * The rule this closes is not about that row. It is that **a row whose only action is
   * to expand must always have something to expand to**, so every branch is expandable
   * and an empty one opens onto one line saying what would be here and how to put it
   * there — the studio's own `.w-empty` answer, already used on about twenty surfaces
   * (the Timeline lanes, the Inspector's cards, the beside pane, the command palette),
   * now reaching the one list that never had it.
   *
   * The line is a real `treeitem` rather than a stray paragraph inside `role="tree"`,
   * so arrow keys reach it and a screen reader reads it in place. It is `aria-disabled`
   * and goes nowhere, which is the honest declaration for a row that is a sentence: it
   * does not claim to be a destination and then fail to be one, and its own words are
   * the reason a greyed control owes the reader (ADR 0047 §2).
   */
  | { kind: 'empty' }
  /** Open this document in the editor — the centre becomes its manuscript. */
  | { kind: 'open-document'; documentId: string }
  /**
   * Swap the middle to a named view.
   *
   * `documentId` is present for the per-DOCUMENT nodes (Packaging, Deliverables — ADR
   * 0037 §2) and absent for the project's own (Brief, Transcripts). It names the
   * document the view acts on, which is the whole point of moving those two rows under
   * the document: with several documents in one job, a row labelled "Packaging" that
   * did not name its document would show whichever one happened to be open.
   */
  | { kind: 'open-view'; view: ProjectViewId; documentId?: string }
  /**
   * Swap the middle to ONE deliverable's own view, by its pack-declared id (ADR 0025).
   * Separate from `open-view` because the set of deliverables is DATA — a production
   * type declares its own list — so its ids cannot be a closed union the way the three
   * root views are.
   */
  | { kind: 'open-deliverable'; deliverable: string; documentId: string }
  /** Show a list in the Navigator's own panel (Cuts keeps its own tray). */
  | { kind: 'open-panel'; panel: NavigatorPanelId }
  /**
   * Swap the middle to one Material's own reading surface (ADR 0031). Separate from
   * `open-view` for the same reason `open-deliverable` is: the subject is a RECORD the
   * writer made, so its id can never be a closed union.
   */
  | { kind: 'open-material'; materialId: string }
  /** Show one of the project's facts, or their list (ADR 0259 point 5). */
  | { kind: 'open-fact'; factId: string | null }
  /** Reveal a list in the container that already owns it (Versions → Version history). */
  | { kind: 'reveal'; target: 'history' }
  /** Jump to a section and pulse it. */
  | { kind: 'locate-section'; sectionId: string; /** Its document, when that is not the open one. */ documentId?: string }
  /** Restore a cut section, in place, from its row. */
  | { kind: 'restore-cut'; cutId: string }

/**
 * The middle-pane views that can fill the centre.
 *
 * `publish` is in this union and has NO tree row on purpose (ADR 0027, ledger §1.7):
 * publishing is an ACTION on the project, reached from the File menu, not a place in
 * the project that holds something. It is here because "what is showing in the middle"
 * is one piece of state and must stay one piece of state — the manuscript is hidden
 * for the Publish view exactly as it is for Packaging, and no row can claim currency
 * for a node that does not exist.
 */
export type ProjectViewId = StudioViewId | TypeViewId
/** A view of one project type's own, named and drawn by the type (`typeParts.ts`). */
export type TypeViewId = `type.${string}`
export type StudioViewId =
  | 'brief'
  | 'sequence'
  | 'packaging'
  | 'deliverables'
  | 'publish'
  | 'material'
  | 'terms'
  | 'keywords'

/**
 * The writer-facing name of each view, in one place: the tree's rows apart, it is the `main`
 * landmark's name (`EditorPage`) and the title of the card a view with no data shows
 * (`ProjectNodeView`). `sequence` is last on purpose: the two integration walks that open every
 * view in turn read this object's key order, and it is the one view of another kind of project.
 */
const VIEW_TITLES: Record<StudioViewId, string> = {
  terms: 'Names and terms',
  keywords: 'Keywords',
  brief: 'Brief',
  packaging: 'Packaging',
  deliverables: 'Deliverables',
  material: 'Source',
  publish: 'Hand off',
  sequence: 'Sequence',
}

/** The view of the project's facts. */
export const FACTS_VIEW: TypeViewId = 'type.facts'
export const isTypeView = (view: ProjectViewId): view is TypeViewId => view.startsWith('type.')

/** What this view is called. */
export function projectViewTitle(view: StudioViewId): string {
  return VIEW_TITLES[view]
}

/**
 * Every view that can fill the middle, as a runtime list. A union cannot be walked, and the
 * way-back rule (C-045) has to hold for every view: a new one cannot join the union without a
 * title here, and `app/wayBackAndMarking.integration.test.tsx` walks this list.
 */
export const PROJECT_VIEW_IDS = Object.keys(VIEW_TITLES) as StudioViewId[]

/**
 * The one list that still keeps a rich Navigator section of its own. Materials left this
 * union in ADR 0040's second addendum: the tree's own Materials branch is the one list
 * now, and a saved layout naming `'materials'` here simply reads forward as absent (see
 * `isNavigatorPanel` in `EditorPage.tsx`) — nothing crashes, the dock just never grows a
 * section for a panel that no longer exists.
 */
export type NavigatorPanelId = 'cuts'

/**
 * The dock's own display order for those sections (ADR 0023 addendum, N2). Only one
 * remains after ADR 0040's second addendum; the type stays an array (not a bare
 * constant) so a later panel can rejoin it with no shape change here.
 */
export const NAVIGATOR_PANELS: readonly NavigatorPanelId[] = ['cuts']

/**
 * Every collapsible section of the Navigator: the project tree, plus the panels. The
 * tree is in this union because it collapses like the others — it is simply the one
 * that cannot be CLOSED, since navigation is not something a writer should be able to
 * lose from inside the dock.
 */
export type NavigatorSectionId = 'tree' | NavigatorPanelId

export interface TreeRow {
  /** Stable within one tree — also the row's React key and its `aria-activedescendant`. */
  id: string
  /** Plain writer language. Never an internal id (the reel id renders as "Shorts to cut"). */
  label: string
  /**
   * Nesting depth, 0 for the project's OWN top-level nodes (Brief, Documents, Materials,
   * Transcripts) — the tree roots at the project's children, so there is no depth above
   * them. Drives `aria-level` (which is `depth + 1`, 1-based) and the indent.
   */
  depth: number
  action: TreeAction
  /** Present when the row has children; absent when it is a leaf. */
  expandable?: boolean
  /**
   * A neutral count shown after the label (ADR 0004 — a fact, never a verdict). Absent
   * rather than 0 so an empty group reads as empty, not as a scored zero.
   */
  count?: number
  /**
   * A second plain qualifier the CALLER supplies — where this document stands in the job
   * ("In the hand-off", "Set aside"; ADR 0231). Beside `note` rather than inside it
   * because a row can honestly carry both: its Format's own word, and this. In words and
   * never a colour, the rule `PackagingView.tsx` already keeps for its findings.
   */
  standing?: string
  /** The page's words wait for Save (ADR 0258 point 7). */
  unsaved?: boolean | undefined
  /** The page, or one in a list that is shut, has something in Catch up. */
  waits?: boolean | undefined
  /**
   * A short, factual qualifier — a document's format. Never a judgement.
   */
  note?: string
  /** True for the row the writer is currently in (the open document, the open view). */
  current?: boolean
  /**
   * True for the section the manuscript viewport is showing now — the scroll-spy's
   * answer, so the outline tracks the writer's place the way Word's Navigation Pane
   * highlights the scrolled-to heading (research: tracking-position-in-long-documents).
   * A separate fact from `current` (whose view is on screen) and from the tree's own
   * selection (where the tree's cursor is): it colours a row that is already visible
   * and never scrolls the tree, which keeps ADR 0023's damped auto-reveal rule intact.
   * At most one row carries it, and only while the manuscript itself is showing.
   */
  location?: boolean
  /**
   * Rows that can be dragged to reorder each other carry the same group key, and the
   * id they reorder BY. Today only the section outline does — this is the shipped
   * binder's drag-reorder, kept rather than dropped when the binder became tree rows
   * (ADR 0008: a capability leaves the plan by ADR, never by omission).
   */
  reorder?: { group: string; id: string }
  /**
   * A row-level "+" action, beside its primary click (ADR 0040 second addendum) — VS
   * Code's section-action convention, adapted to this tree's own idiom. Data, not a
   * callback: `ProjectTree` reads it to decide whether to render the button at all, and
   * `EditorPage` supplies the ONE handler for the kind named (today, only `'material'`).
   */
  addAction?: 'material'
}

/** A material as the tree needs to see it — its identity and the name it shows under. */
export interface TreeMaterial {
  id: string
  title: string
  /** A recording says how long it is. */
  file?: { seconds?: number }
}

/** A part of a page whose root row lists its parts. */
export interface TreePart {
  id: string
  title: string
  /** Nothing is written in it. */
  empty?: boolean
}

/** A document as the tree needs to see it — the summary fields, not the whole record. */
export interface TreeDocument {
  id: string
  title: string
  formatLabel: string
  /** Its Format, for a type whose rows each hold their own (`ProjectDocumentsNode`). */
  formatId?: string
  /** Its day (`posts.ts`), where it has one. */
  day?: string | undefined
  /**
   * Where this one stands in the job, in the caller's own words (ADR 0231), or absent —
   * which is what a job with nothing to choose between says, and what every project made
   * before this said. Resolved by `EditorPage`, because which document is live is the
   * PROJECT's record read against the project TYPE's declaration, and this model knows
   * neither.
   */
  standing?: string
}

/** Catch up, as the tree shows it (ADR 0259 point 7): its row, and the pages that have a line in it. */
export interface CatchUpInTree {
  row: TreeRow
  pages: ReadonlySet<string>
}

export interface ProjectTreeInput {
  /** Null while it has no row: a project of the writer's own with nothing in it. */
  catchUp?: CatchUpInTree | null
  /**
   * The project's TYPE — which root nodes it declares, and in what order. The project's
   * NAME is deliberately not an input: the tree roots at the children, so nothing here
   * can name the project even by accident (the bar above owns that fact — ADR 0013).
   */
  projectType: ProjectType
  /** The project's facts, each by its name, where the type keeps them and what names them is here. */
  facts?: readonly { id: string; title: string }[]
  /** The one that shows, while `activeView` is theirs. */
  activeFactId?: string | null
  /** Every document in this project, in the project's own display order. */
  documents: readonly TreeDocument[]
  /** The documents with words that wait for Save: each one's row says so, wherever it stands. */
  unsaved?: ReadonlySet<string>
  /** The open document's id, or null when none is open. */
  activeDocumentId: string | null
  /** The open document's sections, in order. */
  sections: readonly Section[]
  /** The parts of a closed document whose own root row lists them (a show's Ideas), as they
   *  were last read. One not read yet is absent, and its row shows no count. */
  closedParts?: Readonly<Record<string, readonly TreePart[]>>
  /** What the type says of a page's part, by the part's id: the episode an idea became. Read whole
   *  beside a title of any length. */
  partNotes?: Readonly<Record<string, string>>
  /**
   * The writer-facing label for each section role the active Format declares, keyed by
   * role id — so the outline can say what a beat IS ("Hook", "Sponsor read") beside its
   * title without this model knowing one word of any pack's vocabulary.
   *
   * A plain qualifier, exactly like a document's format note: a fact, never a verdict,
   * and never a colour (ADR 0004). A role with no label here shows no note rather than
   * a raw id. A role and a title together name a heading the studio started the page with where
   * its job's word is another («المشكلة», a sales page's opening), and it shows no note.
   */
  roleLabels: Readonly<Record<string, string>>
  /** The open document's cuts. */
  cuts: readonly Cut[]
  /** How many saved versions the open document has. */
  versionCount: number
  /**
   * The open document's materials, in their own order. The tree lists them because a
   * Material is now a place you can GO (ADR 0031) — its reading surface — rather than
   * only a count on a row that opens a panel.
   */
  materials: readonly TreeMaterial[]
  /** Which Material's reading view is showing, when `activeView` is `material`. */
  activeMaterialId: string | null
  /**
   * Which sources have made it into the writing (ADR 0026) — read the same way the
   * dock's own list used to; each material child row now states its own mark (ADR 0040
   * second addendum: it left the dock's rows when the dock's Materials section did).
   */
  materialUsage: DocumentMaterialUsage
  /** Which node ids are expanded. A node not listed is collapsed. */
  expanded: ReadonlySet<string>
  /** The middle view showing now, so the matching row can read as current. */
  activeView: ProjectViewId | null
  /**
   * The section the manuscript viewport is showing now (the scroll-spy's answer), or
   * null. Marks that section's outline row as the writer's location — only while the
   * manuscript is the showing surface (`activeView === null`), because a project view
   * on screen makes "the section you are looking at" a claim about nothing visible.
   */
  visibleSectionId: string | null
  /**
   * The deliverables this project type declares, in display order (ADR 0025). Empty
   * when the type declares none — and then the Deliverables node does not appear at
   * all, because there would be nothing behind it.
   */
  deliverableNodes: readonly { id: string; label: string }[]
  /** Which deliverable's view is showing, when `activeView` is `deliverables`. */
  activeDeliverableId: string | null
  /**
   * True when this project's declared packaging destination (ADR 0024) is one the OPEN
   * document's own Format writes packaging for (ADR 0169). False means no Packaging row
   * — the same rule the Deliverables node follows, and the reason neither can ever open
   * onto nothing. Both halves matter: a project type with no destination has nothing to
   * package, and a Newsletter cut from a script has nothing to package FOR a video's
   * destination.
   */
  showsPackaging: boolean
  /**
   * True when the open document's Format can have its sections marked as Shorts
   * (`Format.reelCapable`, ADR 0149 phase 2b). False means the "Shorts to cut" branch
   * does not appear (ADR 0169): the branch listed a mark this Format cannot make, and its
   * own empty note told the writer to "mark a moment from the Inspector" — a control
   * phase 2b had already hidden there.
   */
  showsReels: boolean
  /** The document's page is its Format's own and holds no list of parts (`Format.ownPage`). */
  ownPage?: boolean
  /**
   * Which document the showing per-document view belongs to, or null when the view is
   * the project's own (ADR 0037 §2). Exactly one row may read as current, so a
   * Packaging view opened from the Script must not light the Short's Packaging row.
   */
  activeDocumentNodeId: string | null
}

/* ---- stable node ids ---------------------------------------------------------
 * Built from the record's own id, so a row keeps its identity across re-renders and
 * across a data refresh — which is what lets expansion state and the selection
 * survive editing (the "selection lost on refresh" failure mode).
 */
export const DOCUMENTS_ID = 'node:documents'
const rootNodeId = (node: string): string => `node:${node}`
/** The one document a root row is, or undefined: the row holds a list, or its page is gone. */
const pageOf = (node: ProjectDocumentsNode, held: readonly TreeDocument[]): TreeDocument | undefined =>
  node.page && held.length === 1 ? held[0] : undefined
const heldBy = (node: ProjectDocumentsNode, documents: readonly TreeDocument[]): TreeDocument[] =>
  inTheirOrder(node, documents.filter((doc) => node.formatIds.includes(doc.formatId ?? '')))

/** Documents that stand by their day (`ProjectDocumentsNode.byDay`): the last first, one with no day yet
 *  before them, and each named by its day and then by its own name. Two of one day are the later made first. */
const inTheirOrder = (node: ProjectDocumentsNode, documents: TreeDocument[]): TreeDocument[] =>
  node.byDay
    ? documents
        .reverse()
        .sort((a, b) => ((a.day ?? '~') < (b.day ?? '~') ? 1 : (a.day ?? '~') > (b.day ?? '~') ? -1 : 0))
        .map((doc) => ({ ...doc, title: [doc.day && dayShort(doc.day), doc.title.trim()].filter(Boolean).join(' · ') }))
    : documents

/** A type's own rows of documents, in its order, each with the documents it holds. */
export const documentsNodes = (type: ProjectType): ProjectDocumentsNode[] =>
  type.rootNodes.filter((node): node is ProjectDocumentsNode => typeof node !== 'string')

/** The type's own row that holds documents of this Format. */
const nodeOf = (type: ProjectType, formatId: string | null | undefined): ProjectDocumentsNode | undefined =>
  documentsNodes(type).find((node) => node.formatIds.includes(formatId ?? ''))
/** The documents no row of the type's own holds: they stand under Documents, so none is lost. */
const unheld = ({ projectType, documents }: Pick<ProjectTreeInput, 'projectType' | 'documents'>): TreeDocument[] =>
  documents.filter((doc) => !nodeOf(projectType, doc.formatId))
export const documentNodeId = (docId: string): string => `doc:${docId}`
/** A per-document group, e.g. `doc:abc/sections`. */
const groupId = (docId: string, group: string): string => `doc:${docId}/${group}`
/** The Deliverables node of one document — now a per-document group (ADR 0037 §2). */
export const deliverablesNodeId = (docId: string): string => groupId(docId, 'deliverables')
/** The row of what was cut from one document, and a phone's list of it. */
export const cutsNodeId = (docId: string): string => groupId(docId, 'cuts')

/** UI wording for the per-document groups. `reel` stays the code id; the label doesn't. */
const GROUP_LABELS = {
  sections: 'Sections',
  reels: 'Shorts to cut',
  packaging: 'Packaging',
  deliverables: 'Deliverables',
  cuts: 'Cuts',
  versions: 'Versions',
} as const

/** The plain name for a root node. Order comes from the project TYPE, not from here. */
const ROOT_LABELS: Record<ProjectRootNodeId, string> = {
  brief: 'Brief',
  documents: 'Documents',
  sequence: 'Sequence',
  materials: 'Materials',
  // Named for the two kinds of word it holds, which is how the trade names its own
  // version of this list too (a copyeditor's style sheet keeps a proper-noun section
  // beside its decided spellings; a show's glossary keeps character names beside its
  // invented terms — research/writers-own-words-dictionaries-and-glossaries.md §2, §4).
  terms: 'Names and terms',
  facts: 'Facts',
  // The studio's own word for this vocabulary, plural because the row opens the whole
  // job's set (ADR 0229). "Keyword" is what the Inspector's card, the lane menu and the
  // source reader already call it, so the row names the thing rather than the page.
  keywords: 'Keywords',
}

/** A count worth showing: absent at zero, so an empty group reads as empty. */
function countOf(n: number): number | undefined {
  return n > 0 ? n : undefined
}

/**
 * What each branch says when it is open and holds nothing (F6, C-031c — see the `empty`
 * action above for the rule these serve).
 *
 * One sentence each, in the studio's own empty-state grammar: what would be here, then
 * the way to put it there, naming the control the writer can actually reach. "Shorts to
 * cut" reuses the Shorts lens's own words verbatim (`ClipsTab.tsx`) rather than writing
 * a second sentence for the same fact. Materials says only what would be here: the way to
 * put one there is the "+" on the branch's own row, one line above
 * (`the-reading-pane-beside-the-editor.md`, "the empty state": the branch holds "No
 * materials yet" with its "+").
 */
const EMPTY_NOTES = {
  documents: 'No documents yet — File > Add document starts one.',
  materials: 'No materials yet',
  sections: 'No sections yet — “Add section” at the end of the page starts one.',
  reels: 'Nothing marked as a Short yet — mark a moment from the Inspector.',
} as const

/** That sentence as a row: a child of the branch, disabled, going nowhere. */
function emptyRow(parentId: string, depth: number, note: string): TreeRow {
  return { id: `${parentId}/--empty`, label: note, depth, action: { kind: 'empty' } }
}

/**
 * Flatten the project into the visible rows, parents before children, skipping the
 * subtree of anything collapsed. A flat list is what the renderer wants (one element
 * per row, `aria-level` carrying the depth) and what keyboard roving needs.
 */
export function buildProjectTree(input: ProjectTreeInput): TreeRow[] {
  const rows: TreeRow[] = []
  const isOpen = (id: string): boolean => input.expanded.has(id)

  const waits = (id: string) => input.catchUp?.pages.has(id)
  const push = (row: TreeRow): void => {
    const page = row.action.kind === 'open-document' && row.action.documentId
    rows.push(page ? { ...row, unsaved: input.unsaved?.has(page), waits: waits(page) } : row)
  }
  if (input.catchUp) rows.push(input.catchUp.row)

  // Straight into the project's own nodes: the tree's top level IS the project's
  // children, and every one of them is visible without a chevron press, because there is
  // no longer a row above them that could be shut.
  let listed = false
  for (const node of input.projectType.rootNodes) {
    if (typeof node !== 'string') {
      listed = true
      const held = heldBy(node, input.documents)
      const page = pageOf(node, held)
      if (page) pushPage(node, page, input, push, isOpen)
      // A page whose document was deleted has no row until it is put back.
      else if (!node.page || held.length > 0) pushDocuments(input, push, isOpen, rootNodeId(node.id), node.label, held, node.empty, node.view?.id)
      continue
    }
    if (node === 'documents') {
      // After the type's own lists it is for what none of them holds.
      const strays = unheld(input)
      if (!listed || strays.length > 0) pushDocuments(input, push, isOpen, DOCUMENTS_ID, ROOT_LABELS.documents, strays)
      continue
    }
    if (node === 'materials') {
      pushMaterials(input, push, isOpen)
      continue
    }
    if (node === 'facts') {
      pushFacts(input, push, isOpen)
      continue
    }
    // The Brief is the JOB's, so it stays at the root — it is the one record ADR 0029
    // named as genuinely in the wrong place, and ADR 0037 moved it up rather than down.
    const view: ProjectViewId = node
    push({
      id: rootNodeId(node),
      label: ROOT_LABELS[node],
      depth: 0,
      action: { kind: 'open-view', view },
      current: input.activeView === view && input.activeDocumentNodeId === null,
    })
  }

  return rows
}

/**
 * What the tree should show as SELECTED (P10, ADR 0096) — `ProjectTree`'s own
 * `selectedId` prop is documented as "the row whose destination is currently showing",
 * but the writer's last CLICK (`treeSelectedId` in `EditorPage`) is the only thing that
 * ever set it, and a destination can change WITHOUT a tree click: Hand off opens from
 * the project bar's trailing control and from `File ▸ Hand off`, and it deliberately
 * has no tree row of its own (F6, C-044). So with Hand off showing, the row last
 * clicked before it (Packaging, say) kept reading `aria-selected`/`.is-selected` for a
 * page it no longer names.
 *
 * The fix asks the question `buildProjectTree` already answers per row — is anything
 * in `rows` `current` (its own view is the one actually showing)? If nothing is, the
 * shown surface has no row of its own, and the tree should show no selection rather
 * than repeat a stale one. A pure function over the built rows, so the one check lives
 * beside the model that already computes `current`, not re-derived at each caller.
 *
 * And where another row IS what is showing, reached by another way (an episode started from its
 * idea, a guest's page from an episode's rows), that row is the one selected (ADR 0238).
 */
export function treeSelectionFor(rows: readonly TreeRow[], selectedId: string | null): string | null {
  const shown = rows.find((row) => row.current)
  if (!shown || !selectedId) return null
  const picked = rows.find((row) => row.id === selectedId)
  // A post opened from the month has no row while its list is shut: Calendar stands for it.
  if (!picked) return shown.id
  if (picked.current) return selectedId
  const { action } = picked
  const elsewhere = action.kind === 'locate-section' ? action.documentId !== undefined || shown.action.kind !== 'open-document' : action.kind.startsWith('open-') && action.kind !== 'open-panel'
  return elsewhere ? shown.id : selectedId
}

/**
 * The per-document nodes: Packaging, and Deliverables with one child per declared
 * output (ADR 0025, re-homed by ADR 0037 §2).
 *
 * They sit under the DOCUMENT they act on, not under the project. Their records were
 * always document-owned — ADR 0024 chose that for the undo grain and ADR 0025 applied
 * it again — so this changes no record and no persistence shape at all; it moves the
 * row to where the thing it edits actually lives. With one document that is invisible.
 * With a script and a Short cut out of it, it is the difference between "Packaging" and
 * "which one?".
 *
 * A node only appears when the project type declares BOTH the node and the profile
 * behind it, so a row can never open onto something that does not exist here.
 */
function pushDocumentNodes(
  docId: string,
  input: ProjectTreeInput,
  push: (row: TreeRow) => void,
  isOpen: (id: string) => boolean,
): void {
  for (const node of input.projectType.documentNodes ?? []) {
    if (node === 'packaging') {
      if (!input.showsPackaging) continue
      push({
        id: groupId(docId, 'packaging'),
        label: GROUP_LABELS.packaging,
        depth: 2,
        action: { kind: 'open-view', view: 'packaging', documentId: docId },
        current: input.activeView === 'packaging' && input.activeDocumentNodeId === docId,
      })
      continue
    }
    const nodes = input.deliverableNodes
    if (nodes.length === 0) continue
    const id = groupId(docId, 'deliverables')
    push({
      id,
      label: GROUP_LABELS.deliverables,
      depth: 2,
      // Both a branch and a destination, the same shape a document row has: it expands
      // to show what is under it, and opening it shows the overview that names each
      // output and what it is for. Never a count — "how many deliverables" is a fact
      // about the pack, not about the writer's work.
      action: { kind: 'open-view', view: 'deliverables', documentId: docId },
      expandable: true,
      current:
        input.activeView === 'deliverables' &&
        input.activeDocumentNodeId === docId &&
        input.activeDeliverableId === null,
    })
    if (!isOpen(id)) continue
    // The Shorts list's row stands with the document's own rows above, not here.
    for (const child of deliverableListNodes(nodes)) {
      push({
        id: `${id}/${child.id}`,
        label: child.label,
        depth: 3,
        action: { kind: 'open-deliverable', deliverable: child.id, documentId: docId },
        current:
          input.activeView === 'deliverables' &&
          input.activeDocumentNodeId === docId &&
          input.activeDeliverableId === child.id,
      })
    }
  }
}

/**
 * Materials, and one row per source (ADR 0031, ADR 0040).
 *
 * The parent row is a folder: its click expands the branch, as every other branch row's
 * does (ADR 0244 §3; `the-reading-pane-beside-the-editor.md` Differences row 6). It used
 * to open the pane, which made the pane a second list; the list is this branch. Its own
 * `addAction` puts the one "+" that adds a material on this row, VS Code's section-action
 * convention. Each child is a primary row onto that Material's own page, and states its
 * used/unused mark (ADR 0026): the note on the row, derived, never ticked.
 */
function pushMaterials(
  input: ProjectTreeInput,
  push: (row: TreeRow) => void,
  isOpen: (id: string) => boolean,
): void {
  const id = rootNodeId('materials')
  const materials = input.materials
  const usedIds = new Set(
    input.materialUsage.materials.filter((entry) => entry.used).map((entry) => entry.materialId),
  )
  push({
    id,
    label: ROOT_LABELS.materials,
    depth: 0,
    action: { kind: 'branch' },
    // A branch always opens, onto its materials or onto the line saying there are none
    // (F6, C-031c): a branch row whose click does nothing is the dead end that rule ended.
    expandable: true,
    count: countOf(materials.length),
    addAction: 'material',
  })
  if (!isOpen(id)) return
  if (materials.length === 0) push(emptyRow(id, 1, EMPTY_NOTES.materials))
  for (const material of materials) {
    push({
      id: `${id}/${material.id}`,
      label: material.title.trim() || 'Untitled material',
      depth: 1,
      action: { kind: 'open-material', materialId: material.id },
      current: input.activeView === 'material' && input.activeMaterialId === material.id,
      note: usedIds.has(material.id) ? 'Used' : 'Unused',
      ...(material.file?.seconds !== undefined && { standing: soundLength(material.file.seconds) }),
    })
  }
}

/** Facts, and one row for each: the row opens their list, as a Calendar's does, and lists them where
 *  there are any. */
function pushFacts(input: ProjectTreeInput, push: (row: TreeRow) => void, isOpen: (id: string) => boolean): void {
  const facts = input.facts ?? []
  const [id, shows] = [rootNodeId('facts'), input.activeView === FACTS_VIEW]
  push({ id, label: ROOT_LABELS.facts, depth: 0, action: { kind: 'open-fact', factId: null }, count: countOf(facts.length), ...(facts.length > 0 && { expandable: true }), current: shows && !(input.activeFactId && isOpen(id)) })
  if (!isOpen(id)) return
  for (const fact of facts) push({ id: `${id}/${fact.id}`, label: fact.title.trim() || 'Untitled', depth: 1, action: { kind: 'open-fact', factId: fact.id }, current: shows && input.activeFactId === fact.id })
}

/**
 * What a page's row counts and lists: its parts that hold something. The part a new page is
 * born with holds nothing until the writer writes in it, and a new show counts no ideas.
 */
function partsOf(page: TreeDocument, input: Omit<ProjectTreeInput, 'expanded'>): readonly TreePart[] {
  const parts: readonly TreePart[] =
    page.id === input.activeDocumentId
      ? input.sections.map(({ id, title, body }) => ({ id, title, empty: title.trim() === '' && body.trim() === '' }))
      : (input.closedParts?.[page.id] ?? [])
  return parts.filter((part) => !part.empty)
}

/**
 * A root row that IS a document (ADR 0238): a show's Ideas, Questions and Episode template.
 * Its press opens the page. A page of parts lists them under it, open or closed, since the
 * show keeps its ideas there and not in the page that happens to be open. Its Cuts stand
 * last while it has any: the tree is the only way to that tray.
 */
function pushPage(
  node: ProjectDocumentsNode,
  page: TreeDocument,
  input: ProjectTreeInput,
  push: (row: TreeRow) => void,
  isOpen: (id: string) => boolean,
): void {
  const id = documentNodeId(page.id)
  const open = page.id === input.activeDocumentId
  const parts = node.page === 'parts' ? partsOf(page, input) : []
  const cuts = open ? input.cuts.length : 0
  push({
    id,
    label: page.title || node.label,
    depth: 0,
    action: { kind: 'open-document', documentId: page.id },
    ...(parts.length + cuts > 0 ? { expandable: true } : {}),
    count: countOf(parts.length),
    current: open && input.activeView === null,
  })
  if (!isOpen(id)) return
  for (const part of parts) {
    push({
      id: `${id}/${part.id}`,
      label: part.title || 'Untitled section',
      depth: 1,
      action: { kind: 'locate-section', sectionId: part.id, ...(open ? {} : { documentId: page.id }) },
      ...(input.partNotes?.[part.id] ? { standing: input.partNotes[part.id] } : {}),
      ...(open && input.activeView === null && input.visibleSectionId === part.id ? { location: true } : {}),
      ...(open ? { reorder: { group: id, id: part.id } } : {}),
    })
  }
  if (cuts > 0) {
    push({ id: groupId(page.id, 'cuts'), label: GROUP_LABELS.cuts, depth: 1, action: { kind: 'open-panel', panel: 'cuts' }, count: cuts })
  }
}

function pushDocuments(
  input: ProjectTreeInput,
  push: (row: TreeRow) => void,
  isOpen: (id: string) => boolean,
  listId: string,
  label: string,
  documents: readonly TreeDocument[],
  empty: string = EMPTY_NOTES.documents,
  view?: TypeViewId,
): void {
  push({
    id: listId,
    label,
    depth: 0,
    action: view ? { kind: 'open-view', view } : { kind: 'branch' },
    expandable: true,
    count: countOf(documents.length),
    waits: !isOpen(listId) && documents.some(({ id }) => input.catchUp?.pages.has(id)),
    // A list that is shut stands for the document open in it (`ProjectDocumentsNode.shut`).
    ...(view ? { current: input.activeView === view || (input.activeView === null && !isOpen(listId) && documents.some(({ id }) => id === input.activeDocumentId)) } : {}),
  })
  if (!isOpen(listId)) return
  if (documents.length === 0) push(emptyRow(listId, 1, empty))

  // A2e (ADR 0063): the format badge is a QUALIFIER, not structure — it earns its place
  // only when there is a sibling of ANOTHER format to tell apart. In a project whose
  // documents are all one format (the common one-Script case), it differentiates nothing,
  // so it is omitted; it appears the moment a second format joins — a Short, Newsletter,
  // Thread or Article (ADR 0037/0038), the multi-document case it was built for. Apple's
  // omit-unnecessary-words and ADR 0049's earned-row test (a mark earns its row by being a
  // destination or by distinguishing siblings); corpus `startup-and-project-models.md`,
  // "Single-child groups and one-type badges". The "Documents" GROUP above is a structural
  // CONTAINER, not a qualifier, so it stays regardless of child count (Scrivener's Draft,
  // Resolve's Master) — that half of A2e is already how this model behaves.
  const showFormatNote = new Set(documents.map((doc) => doc.formatLabel)).size >= 2

  for (const doc of documents) {
    const active = doc.id === input.activeDocumentId
    const nodeId = documentNodeId(doc.id)
    // G14 (build-wave grounding 2026-08-27, ADR 0063 addendum): a singleton document's
    // stored title is now its Format's own label by default ("Newsletter", "Script") —
    // the two title-generating leak sites this pass closed (`shortDocument.ts`,
    // `derivedDocument.ts`) stop deriving it from content. When the row's own label
    // ALREADY reads as the type, appending the same word again as a note is the exact
    // redundancy the section-role note above this file already refuses (`note` there is
    // omitted when it repeats the title, line ~591) — the same rule, applied here.
    const titleAlreadyNamesTheFormat =
      doc.title.trim().toLowerCase() === doc.formatLabel.trim().toLowerCase()
    push({
      id: nodeId,
      label: doc.title || 'Untitled',
      depth: 1,
      action: { kind: 'open-document', documentId: doc.id },
      // Only the OPEN document can show its own records — its sections, comments, cuts
      // and versions are loaded state, not library summary. A closed document expands
      // to nothing, so the tree never implies it knows something it has not read.
      expandable: active,
      note: showFormatNote && !titleAlreadyNamesTheFormat ? doc.formatLabel : undefined,
      // Where this one stands in the job (ADR 0231) — passed straight through, because
      // the caller is the only one that can work it out.
      standing: doc.standing,
      // Currency is "whose view fills the middle", and exactly one row may hold it.
      // While a project view is showing, the document is open but is not what you are
      // looking at, so it keeps its open state without claiming the page.
      current: active && input.activeView === null,
    })
    if (!active || !isOpen(nodeId)) continue
    pushDocumentGroups(doc.id, input, push, isOpen)
  }
}

function pushDocumentGroups(
  docId: string,
  input: ProjectTreeInput,
  push: (row: TreeRow) => void,
  isOpen: (id: string) => boolean,
): void {
  const reelSections = input.sections.filter((section) => section.reel === true)

  // Sections — the outline. These were the Navigator's "Sections" tab (the binder);
  // consolidating them here keeps the capability rather than dropping it (ADR 0008).
  const sectionsId = groupId(docId, 'sections')
  if (!input.ownPage) {
    push({
      id: sectionsId,
      label: GROUP_LABELS.sections,
      depth: 2,
      action: { kind: 'branch' },
      expandable: true,
      count: countOf(input.sections.length),
    })
  }
  if (!input.ownPage && isOpen(sectionsId)) {
    if (input.sections.length === 0) push(emptyRow(sectionsId, 3, EMPTY_NOTES.sections))
    for (const section of input.sections) {
      // What the beat IS, beside what it is called — the Outliner's own "one small
      // metadata column beside the title" (Scrivener shows Label and Status that way,
      // as plain words). It only appears when the writer's title says something
      // DIFFERENT, so the outline never reads "Hook Hook" down the whole page — the
      // same rule the manuscript's own section marker follows. A numbered row's is "Slide 3".
      const role = section.role && (input.roleLabels[section.role + section.title] ?? input.roleLabels[section.role])
      const note =
        role && role.trim().toLowerCase() !== section.title.trim().toLowerCase().replace(/ \d+$/, '')
          ? role
          : undefined
      push({
        id: `${sectionsId}/${section.id}`,
        label: section.title || 'Untitled section',
        depth: 3,
        action: { kind: 'locate-section', sectionId: section.id },
        ...(note === undefined ? {} : { note }),
        // The scroll-spy's answer lights the outline row the viewport is showing —
        // only while the manuscript is the showing surface. (This wire existed in the
        // pre-refactor Binder and was dropped by accident in f477e6f, not by decision.)
        ...(input.activeView === null && input.visibleSectionId === section.id
          ? { location: true }
          : {}),
        // The outline is the one list you rearrange by hand, exactly as the binder did.
        reorder: { group: sectionsId, id: section.id },
      })
    }
  }

  // Shorts to cut — the sections marked for a reel. The code id stays `reel`; only the
  // writer-facing word changes (ledger §1.5). It appears only where the Format can make
  // the mark (ADR 0169). Where the document's deliverables hold the Shorts list, this row
  // OPENS it, with its count and no branch: the marks and the list handed over are one
  // thing, one row, on every width (ADR 0247; the phone design's §7.1 and §7.8). A type
  // whose Format marks Shorts but hands no list over keeps the branch of locators.
  if (input.showsReels) {
    const reelsId = groupId(docId, 'reels')
    const shortsNode = input.deliverableNodes.find((node) => node.id === SHORTS_DELIVERABLE_ID)
    if (shortsNode) {
      push({
        id: reelsId,
        label: GROUP_LABELS.reels,
        depth: 2,
        action: { kind: 'open-deliverable', deliverable: shortsNode.id, documentId: docId },
        count: countOf(reelSections.length),
        current:
          input.activeView === 'deliverables' &&
          input.activeDocumentNodeId === docId &&
          input.activeDeliverableId === shortsNode.id,
      })
    } else {
      push({
        id: reelsId,
        label: GROUP_LABELS.reels,
        depth: 2,
        action: { kind: 'branch' },
        expandable: true,
        count: countOf(reelSections.length),
      })
    }
    if (!shortsNode && isOpen(reelsId)) {
      if (reelSections.length === 0) push(emptyRow(reelsId, 3, EMPTY_NOTES.reels))
      for (const section of reelSections) {
        push({
          id: `${reelsId}/${section.id}`,
          label: section.title || 'Untitled section',
          depth: 3,
          action: { kind: 'locate-section', sectionId: section.id },
        })
      }
    }
  }

  // Packaging and Deliverables — the two per-document nodes (ADR 0037 §2). They sit
  // here, among the document's own records, because that is what they are.
  pushDocumentNodes(docId, input, push, isOpen)

  // Cuts keep their own panel: the tray also holds removed TAKES, which are not
  // sections and have no row shape here. The tree navigates to that panel.
  if (!input.ownPage)
    push({
      id: groupId(docId, 'cuts'),
      label: GROUP_LABELS.cuts,
      depth: 2,
      action: { kind: 'open-panel', panel: 'cuts' },
      count: countOf(input.cuts.length),
    })

  // Versions live in Version history (S-7, S-14). The tree reveals that
  // home; it does not grow a second copy of the list.
  push({
    id: groupId(docId, 'versions'),
    label: GROUP_LABELS.versions,
    depth: 2,
    action: { kind: 'reveal', target: 'history' },
    count: countOf(input.versionCount),
  })
}

/**
 * What is expanded the first time a project opens: the Documents list, the open
 * document, and that document's outline. Deep enough to see where you are and start
 * writing; shallow enough that the tree is not a wall of rows.
 *
 * The project's own top-level nodes need no entry here — they are the ROOTS now, so they
 * are always drawn. That is one collapsed state fewer between a writer and their work,
 * and it is why removing the project row could not hide anything: nothing that used to
 * be revealed by expanding it can be shut any more.
 */
export function defaultExpanded(activeDocumentId: string | null): Set<string> {
  const ids = new Set<string>([DOCUMENTS_ID])
  if (activeDocumentId) {
    ids.add(documentNodeId(activeDocumentId))
    ids.add(groupId(activeDocumentId, 'sections'))
    // Deliverables starts closed (`reference/tablet-navigation-design-2026-10-16.md` §4): its
    // eight rows pushed Brief's siblings, Materials, Names and terms and Keywords, under the
    // fold on every upright iPad. The tree opens the path to what is on the page and leaves
    // its siblings closed, as VS Code's Explorer and Scrivener's binder do; the HIG: "Group
    // hierarchy with disclosure controls if your app has a lot of content". Opening a
    // deliverable from the page still opens its group (`EditorPage.tsx`).
  }
  return ids
}

/** The row ids for one document's subtree — used to open it when it becomes active: the path
 *  to its page and its Sections, never its Deliverables (`defaultExpanded`). */
export function documentBranchIds(docId: string): string[] {
  return [documentNodeId(docId), groupId(docId, 'sections')]
}

/** The root list a document of this Format stands in. */
export function documentListId(type: ProjectType, formatId: string | null): string {
  const node = nodeOf(type, formatId)
  return node ? rootNodeId(node.id) : DOCUMENTS_ID
}
/** The lists that open with a document of this Format: its own, but one that is shut. */
export const listsOpenedWith = (type: ProjectType, formatId: string | null): string[] =>
  nodeOf(type, formatId)?.shut ? [] : [documentListId(type, formatId)]

/* ---- The project's own screen on a phone (ADR 0247; the phone design's Part 5) ---------- */

/**
 * THE SAME PROJECT, AS A PHONE'S SCREEN OF GROUPED ROWS (Part 5, mocks 08 and 68): Notes'
 * folder list and iOS Settings' grouped list, with Scrivener's binder for the content. One
 * level, each row a tap from its screen, where the desk's tree nests four. Built from the
 * input `buildProjectTree` reads, so the two never name different things:
 *
 *  · Documents: one row per document in the project's order, the document last open marked
 *    current whatever is showing (the phone reopens where the writer left off, §1.4).
 *  · The open document's own rows, headed by its title: the rows its type declares under a
 *    document (ADR 0002), then Shorts to cut where its Format marks Shorts, then Cuts. A type
 *    that hands off one deliverable shows it as a row of its own (a Campaign's Translations),
 *    not a list of one. No Sections and no Versions: the Outline and Version history are the
 *    document's (§6.10, §6.20).
 *  · The project's rows, under no heading: the type's root rows other than Documents, in its
 *    order.
 *
 * A count shows only while there is something to count (`countOf`); Deliverables counts the
 * outputs the list holds, as its row on the design does.
 */
export interface PhoneProjectScreen {
  /** The type's own list that heads the screen where that is not Documents (a show's Episodes). */
  head?: ProjectDocumentsNode
  /** The row under it that opens the list's own view ("All episodes"). */
  documentsAll?: TreeRow
  documents: TreeRow[]
  /** The type's other rows of documents (a show's Ideas, Guests, Questions and Episode
   *  template), in its order; a list pushes, a page opens. */
  typeRows: TreeRow[]
  /** The type's own pages that stand over the list: a comic's jokes over her sets. */
  leadRows: TreeRow[]
  /** The open document's rows under its title; null while no document is open. */
  documentRows: { title: string; rows: TreeRow[] } | null
  projectRows: TreeRow[]
  /**
   * The lists a row pushes, by the row's id: Materials (one row per material, its Used or
   * Unused mark as line 2), Deliverables where the type has several, and Shorts to cut (the
   * sections marked as Shorts). Each is the desk tree's branch under that row, as its own
   * screen; `empty` is the branch's own line when it holds nothing. Cuts is the desk's Cuts
   * panel, pushed the same way (`tray`: the screen draws the panel's own list).
   */
  lists: Record<string, PhoneProjectList>
}

export interface PhoneProjectList {
  title: string
  rows: TreeRow[]
  empty?: string
  /** The Cuts panel's own list goes here, not rows. */
  tray?: true
}

/** The open document's "Shorts to cut" row, which on a phone opens its list. */
export const reelsNodeId = (docId: string): string => groupId(docId, 'reels')

/** The Materials row, which on a phone opens the list of the project's materials. */
export const MATERIALS_ID = rootNodeId('materials')

export function buildPhoneProjectScreen(input: Omit<ProjectTreeInput, 'expanded'>): PhoneProjectScreen {
  // A single 48px line, always (Part 5's own DOCUMENTS row: three titles of three different
  // Formats, one 48px row each) — never the desk tree's 64px row with the Format as line 2.
  const rowOf = (doc: TreeDocument): TreeRow => ({
    id: documentNodeId(doc.id),
    label: doc.title || 'Untitled',
    depth: 0,
    action: { kind: 'open-document', documentId: doc.id },
    current: doc.id === input.activeDocumentId,
  })
  const lists: Record<string, PhoneProjectList> = {}
  // The first of the type's lists heads the screen, its Documents or its own, and the rest are rows:
  // a page the project is made of stands over the list (`lead`).
  const first = input.projectType.rootNodes.find((node) => (typeof node === 'string' ? node === 'documents' : !node.page))
  const head = typeof first === 'string' ? undefined : first
  const others = documentsNodes(input.projectType).filter((node) => node !== head)
  const strays = unheld(input)
  const headed = head ? heldBy(head, input.documents) : strays
  const documents: TreeRow[] = headed.map(rowOf)
  const leadRows: TreeRow[] = []
  const typeRows: TreeRow[] = []
  const pushList = (id: string, label: string, held: readonly TreeDocument[], empty?: string) => {
    typeRows.push({ id, label, depth: 0, action: { kind: 'branch' }, count: countOf(held.length) })
    lists[id] = { title: label, rows: held.map(rowOf), ...(empty ? { empty } : {}) }
  }
  const allOf = (node: ProjectDocumentsNode, held: readonly TreeDocument[]): TreeRow | undefined =>
    node.view && { id: `${rootNodeId(node.id)}/all`, label: node.view.all, depth: 0, action: { kind: 'open-view', view: node.view.id }, count: countOf(held.length) }
  for (const node of others) {
    const held = heldBy(node, input.documents)
    const page = pageOf(node, held)
    if (page) (node.lead ? leadRows : typeRows).push({ ...rowOf(page), label: page.title || node.label, count: node.page === 'parts' ? countOf(partsOf(page, input).length) : undefined })
    else if (node.view) typeRows.push({ ...allOf(node, held)!, label: node.label })
    else if (!node.page || held.length > 0) pushList(rootNodeId(node.id), node.label, held, node.empty)
  }
  if (head && strays.length > 0) pushList(DOCUMENTS_ID, ROOT_LABELS.documents, strays)

  const open = input.documents.find((doc) => doc.id === input.activeDocumentId) ?? null
  let documentRows: PhoneProjectScreen['documentRows'] = null
  if (open) {
    const docId = open.id
    const rows: TreeRow[] = []
    for (const node of input.projectType.documentNodes ?? []) {
      if (node === 'packaging') {
        if (input.showsPackaging)
          rows.push({
            id: groupId(docId, 'packaging'),
            label: GROUP_LABELS.packaging,
            depth: 0,
            action: { kind: 'open-view', view: 'packaging', documentId: docId },
          })
        continue
      }
      // The Shorts list stands with the document's own rows (Shorts to cut), not counted or
      // listed here again (P3A; `deliverableListNodes` is the desk tree's own filter, above).
      const outputs = deliverableListNodes(input.deliverableNodes)
      const only = outputs.length === 1 ? outputs[0] : undefined
      if (only) {
        rows.push({
          id: `${deliverablesNodeId(docId)}/${only.id}`,
          label: only.label,
          depth: 0,
          action: { kind: 'open-deliverable', deliverable: only.id, documentId: docId },
        })
      } else if (outputs.length > 1) {
        // Opens P3A's own Deliverables list (`PhoneDeliverables`'s `DeliverablesList`, mock
        // 36) — never a second copy here. Its own row shows each output's second line and
        // the ⋯ that copy never had (ADR 0046, one pattern one implementation).
        const id = deliverablesNodeId(docId)
        rows.push({ id, label: GROUP_LABELS.deliverables, depth: 0, action: { kind: 'open-view', view: 'deliverables', documentId: docId }, count: outputs.length })
      }
    }
    if (input.showsReels) {
      const id = reelsNodeId(docId)
      const marked = input.sections.filter((section) => section.reel === true)
      // Where the document's deliverables hold the Shorts list, this row opens P3A's own
      // Shorts screen (`PhoneShorts`) — "reached from the project's own screen", its own
      // comment says — never a second copy of it here (ADR 0046). A type whose Format marks
      // Shorts but hands no list over keeps the pushed list of locators, as the desk tree
      // does at the same fork (`pushDocumentNodes`, above).
      const shortsNode = input.deliverableNodes.find((node) => node.id === SHORTS_DELIVERABLE_ID)
      if (shortsNode) {
        rows.push({ id, label: GROUP_LABELS.reels, depth: 0, action: { kind: 'open-deliverable', deliverable: shortsNode.id, documentId: docId }, count: countOf(marked.length) })
      } else {
        rows.push({ id, label: GROUP_LABELS.reels, depth: 0, action: { kind: 'branch' }, count: countOf(marked.length) })
        lists[id] = {
          title: GROUP_LABELS.reels,
          rows: marked.map((section) => ({
            id: `${id}/${section.id}`,
            label: section.title || 'Untitled section',
            depth: 0,
            action: { kind: 'locate-section', sectionId: section.id },
          })),
          empty: EMPTY_NOTES.reels,
        }
      }
    }
    // A page that is a row of the show itself has Cuts while it holds any, as on the desk
    // (`pushPage`), and no group when it has nothing.
    const isPage = others.some((node) => pageOf(node, heldBy(node, input.documents))?.id === docId)
    if ((!isPage && !input.ownPage) || input.cuts.length > 0) {
      const cutsId = groupId(docId, 'cuts')
      rows.push({
        id: cutsId,
        label: GROUP_LABELS.cuts,
        depth: 0,
        action: { kind: 'open-panel', panel: 'cuts' },
        count: countOf(input.cuts.length),
      })
      lists[cutsId] = { title: GROUP_LABELS.cuts, rows: [], tray: true }
    }
    if (rows.length > 0) documentRows = { title: open.title || 'Untitled', rows }
  }

  const projectRows: TreeRow[] = []
  for (const node of input.projectType.rootNodes) {
    if (node === 'documents' || typeof node !== 'string') continue
    if (node === 'materials') {
      // The row pushes the Materials list of mock 61, the one list (P2G's `PhoneMaterials`,
      // which the screen draws in the list's place, `ProjectScreen`'s `drawn`): its rows, its
      // menus and its create button are that screen's, so none are listed here (ADR 0046).
      projectRows.push({
        id: MATERIALS_ID,
        label: ROOT_LABELS.materials,
        depth: 0,
        action: { kind: 'branch' },
        count: countOf(input.materials.length),
      })
      lists[MATERIALS_ID] = { title: ROOT_LABELS.materials, rows: [], empty: EMPTY_NOTES.materials }
      continue
    }
    projectRows.push({
      id: rootNodeId(node),
      label: ROOT_LABELS[node],
      depth: 0,
      ...(node === 'facts' ? { action: { kind: 'open-fact', factId: null }, count: countOf(input.facts?.length ?? 0) } : { action: { kind: 'open-view', view: node } }),
    })
  }
  return {
    head,
    documentsAll: head && allOf(head, headed),
    leadRows,
    typeRows,
    documents,
    documentRows,
    projectRows,
    lists,
  }
}
