import { SHORTS_DELIVERABLE_ID, deliverableListNodes, firstListOf, type ProjectDocumentsNode } from '@katib/packs'
import { type TreeRow, type ProjectTreeInput, DOCUMENTS_ID, rootNodeId, pageOf, heldBy, documentsNodes, unheld, folderNodeId, type Row, standing, documentNodeId, groupId, deliverablesNodeId, GROUP_LABELS, ROOT_LABELS, countIn, countOf, EMPTY_NOTES, partsOf, reelsNodeId, MATERIALS_ID } from '@/pages/editor/projectTreeModel'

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
  /** The folder it is, by its id: a page is added in it. */
  folder?: string
  /** The Cuts panel's own list goes here, not rows. */
  tray?: true
}

export function buildPhoneProjectScreen(input: Omit<ProjectTreeInput, 'expanded'>): PhoneProjectScreen {
  // A single 48px line, always (Part 5's own DOCUMENTS row: three titles of three different
  // Formats, one 48px row each) — never the desk tree's 64px row with the Format as line 2.
  const rowOf = (doc: Row): TreeRow => ({
    id: documentNodeId(doc.id),
    label: doc.title || 'Untitled',
    depth: 0,
    action: { kind: 'open-document', documentId: doc.id },
    current: doc.id === input.activeDocumentId,
    ...(doc.pair && { pair: doc.pair }),
  })
  const { folders, loose } = standing(input)
  const lists: Record<string, PhoneProjectList> = {}
  // The first of the type's lists heads the screen, its Documents or its own, and the rest are rows:
  // a page the project is made of stands over the list (`lead`).
  const first = firstListOf(input.projectType)
  const head = typeof first === 'string' ? undefined : first
  const others = documentsNodes(input.projectType).filter((node) => node !== head)
  const strays = unheld(input.projectType, loose)
  const headed = head ? heldBy(head, loose) : strays
  const documents: TreeRow[] = []
  // A folder is a row that pushes its own list.
  for (const folder of folders) {
    const id = folderNodeId(folder.id)
    documents.push({ id, label: folder.name, depth: 0, action: { kind: 'branch' }, count: countOf(folder.documents.length), folder: folder.id })
    lists[id] = { title: folder.name, rows: folder.documents.map(rowOf), empty: EMPTY_NOTES.folder, folder: folder.id }
  }
  documents.push(...headed.map(rowOf))
  const leadRows: TreeRow[] = []
  const typeRows: TreeRow[] = []
  const pushList = (id: string, label: string, held: readonly Row[], empty?: string) => {
    typeRows.push({ id, label, depth: 0, action: { kind: 'branch' }, count: countOf(held.length) })
    lists[id] = { title: label, rows: held.map(rowOf), ...(empty ? { empty } : {}) }
  }
  const allOf = (node: ProjectDocumentsNode, held: readonly Row[]): TreeRow | undefined =>
    node.view && { id: `${rootNodeId(node.id)}/all`, label: node.view.all, depth: 0, action: { kind: 'open-view', view: node.view.id }, count: countIn(node, held) }
  for (const node of others) {
    const held = heldBy(node, loose)
    const page = pageOf(node, held)
    if (page) (node.lead ? leadRows : typeRows).push({ ...rowOf(page), label: page.title || node.label, count: node.page === 'parts' ? countOf(partsOf(page, input).length) : undefined })
    else if (node.view) {
      if (!node.reads || input.documents.some(({ formatId }) => node.reads!.includes(formatId ?? ''))) typeRows.push({ ...allOf(node, held)!, label: node.label })
    }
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
      if (!input.materials) continue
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
    documentsAll: head && allOf(head, [...headed, ...folders.flatMap((folder) => folder.documents)]),
    leadRows,
    typeRows,
    documents,
    documentRows,
    projectRows,
    lists,
  }
}
