import { describe, expect, it } from 'vitest'
import { type Section } from '@katib/core'
import { BLANK_PROJECT_TYPE, LONG_VIDEO_PROJECT_TYPE, type ProjectDocumentsNode } from '@katib/packs'
import { CAMPAIGN_PROJECT_TYPE } from '@katib/packs/campaign'
import { PODCAST_IDEAS_FORMAT, PODCAST_PROJECT_TYPE } from '@katib/packs/podcast'
import { type Cut } from '@/shared/persistence/cutsStore'
import {
  buildProjectTree,
  defaultExpanded,
  documentBranchIds,
  documentListId,
  documentNodeId,
  listsOpenedWith,
  DOCUMENTS_ID,
  treeSelectionFor,
  type ProjectTreeInput,
  type TreeRow,
} from './projectTreeModel'
import { buildPhoneProjectScreen } from '@/pages/phone/projectScreenModel'

/**
 * The tree MODEL is where the product rules live — which rows exist, what each one
 * does, and what it is allowed to claim. Testing it directly (rather than only through
 * the rendered dock) keeps those rules honest and cheap to check.
 */

const DOC_ID = 'doc-1'

function section(over: Partial<Section> & Pick<Section, 'id'>): Section {
  return { title: 'Untitled section', body: '', ...over }
}

/**
 * The project this tree belongs to. Its name and its type label are here so the tests
 * can prove the tree never prints either of them — the model is not even given the name
 * any more, and the type label went with the row that used to carry it as a note.
 */
const PROJECT_TITLE = 'Why Chernobyl Exploded'
const PROJECT_TYPE_LABEL = LONG_VIDEO_PROJECT_TYPE.label

function input(over: Partial<ProjectTreeInput> = {}): ProjectTreeInput {
  return {
    projectType: LONG_VIDEO_PROJECT_TYPE,
    documents: [{ id: DOC_ID, title: 'Script', formatLabel: 'Video script' }],
    activeDocumentId: DOC_ID,
    sections: [section({ id: 's1', title: 'Hook' }), section({ id: 's2', title: 'Payoff' })],
    roleLabels: { hook: 'Hook', sponsor: 'Sponsor read' },
    cuts: [],
    versionCount: 0,
    materials: [],
    activeMaterialId: null,
    materialUsage: { materials: [], used: 0, unused: 0 },
    expanded: defaultExpanded(DOC_ID),
    activeView: null,
    visibleSectionId: null,
    deliverableNodes: [
      { id: 'deliverable.shot-list', label: 'Shot list' },
      { id: 'deliverable.captions', label: 'Captions' },
    ],
    activeDeliverableId: null,
    showsPackaging: true,
    showsReels: true,
    activeDocumentNodeId: null,
    ...over,
  }
}

const labels = (rows: TreeRow[]): (string | undefined)[] => rows.map((row) => row.label)
const find = (rows: TreeRow[], label: string): TreeRow | undefined =>
  rows.find((row) => row.label === label)

describe('the project tree model', () => {
  it('marks every page with words that wait for Save, open or closed, and nothing under it', () => {
    const documents = ['a', 'b', 'c'].map((id) => ({ id, title: id, formatLabel: 'Video script' }))
    const rows = buildProjectTree(input({ documents, activeDocumentId: 'a', expanded: defaultExpanded('a'), unsaved: new Set(['a', 'c']) }))
    expect(rows.filter((row) => row.unsaved).map((row) => row.label)).toEqual(['a', 'c'])
    const show = input({ projectType: PODCAST_PROJECT_TYPE, documents: [{ id: 'ideas', title: 'Ideas', formatLabel: 'Ideas', formatId: PODCAST_IDEAS_FORMAT.id }], activeDocumentId: 'ideas', unsaved: new Set(['ideas']) })
    expect(buildProjectTree(show).filter((row) => row.unsaved).map((row) => row.label), 'a page that is a row of the show').toEqual(['Ideas'])
  })

  it('ROOTS AT THE PROJECT"S CHILDREN — no row stands for the project (ADR 0049 §1)', () => {
    // Nothing expanded at all: what is left is the top level, and the top level is the
    // project's own nodes. Before, this returned exactly one row — the project — and
    // everything else was behind its chevron.
    const rows = buildProjectTree(input({ expanded: new Set() }))
    expect(labels(rows)).toEqual([
      'Brief',
      'Documents',
      'Materials',
      // The words this project spells its own way (ADR 0186) — declared by the type, like
      // the Brief, and after the stages because it is a reference list rather than a
      // stage of the work.
      'Names and terms',
      // The job's whole keyword set (ADR 0229), beside it for the same reason: the other
      // list the job keeps about its own words.
      'Keywords',
      // Packaging and Deliverables are NOT here: they hang under each document now
      // (ADR 0037 §2), because the records were always the document's. The Transcripts
      // root node was CUT (de-personalization #6); translations live under Deliverables.
    ])
    // All five are ROOTS: depth 0, which the renderer publishes as `aria-level="1"`.
    expect(rows.map((row) => row.depth)).toEqual([0, 0, 0, 0, 0])
  })

  it('never states the project"s name or its type — that fact"s one home is the bar', () => {
    // The guard against the row coming back. The model is not even GIVEN the project's
    // name, so this checks the other half: the type label, which the removed row carried
    // as its note, is not printed anywhere either (ADR 0013 — one fact, one home).
    const rows = buildProjectTree(
      input({
        expanded: new Set([
          ...defaultExpanded(DOC_ID),
          `doc:${DOC_ID}/reels`,
          'node:materials',
        ]),
        materials: [{ id: 'm1', title: 'INSAG-7 report' }],
      }),
    )
    expect(rows.length).toBeGreaterThan(0)
    for (const row of rows) {
      expect(row.label).not.toContain(PROJECT_TITLE)
      expect(row.label).not.toBe(PROJECT_TYPE_LABEL)
      expect(row.note ?? '').not.toBe(PROJECT_TYPE_LABEL)
    }
  })

  it('is FOUR levels deep, not five, and every level is contiguous', () => {
    // The concrete gain of rooting at the children, and the answer to the trade-off ADR
    // 0023 recorded in its own Consequences about sitting at Microsoft's stated ceiling
    // for tree depth. Deepest chain: Documents ▸ Script ▸ Deliverables ▸ Shot list.
    const rows = buildProjectTree(
      input({
        expanded: new Set([
          ...defaultExpanded(DOC_ID),
          `doc:${DOC_ID}/reels`,
        ]),
      }),
    )
    const depths = rows.map((row) => row.depth)
    expect(Math.min(...depths)).toBe(0)
    expect(Math.max(...depths)).toBe(3)
    // A child is never more than one level below the row above it — the invariant
    // `aria-level` depends on, and the one a botched shift would break.
    for (let i = 1; i < rows.length; i += 1) {
      expect(rows[i]!.depth).toBeLessThanOrEqual(rows[i - 1]!.depth + 1)
    }
  })

  it('gives a PLAIN project the nodes it really has, and no stage it has not got', () => {
    // The lossless-migration rule: a project written before types existed resolves to
    // the plain type and must not grow a node with nothing behind it. It still has no
    // Brief — a plain project declares no brief fields, so that row would open onto a
    // pack record it does not have. Names and terms is the other case: the thing behind
    // it is the writer's own list, which every project can hold (ADR 0186) — and
    // Keywords is the same case again, reading the keywords already on its sections
    // (ADR 0229).
    const rows = buildProjectTree(input({ projectType: BLANK_PROJECT_TYPE, expanded: new Set() }))
    expect(labels(rows)).toEqual(['Documents', 'Materials', 'Names and terms', 'Keywords'])
  })

  it('routes each node to the container that already owns its fact', () => {
    const rows = buildProjectTree(input())
    // The Materials row is the list of materials, a branch like Documents: its click
    // expands it, and a material opens from its own row (ADR 0244 §3).
    expect(find(rows, 'Materials')?.action).toEqual({ kind: 'branch' })
    expect(find(rows, 'Cuts')?.action).toEqual({ kind: 'open-panel', panel: 'cuts' })
    // Versions live in Properties ▸ History (ADR 0013) — the tree reveals that home
    // rather than growing a second copy of the version graph.
    expect(find(rows, 'Versions')?.action).toEqual({ kind: 'reveal', target: 'history' })
    expect(find(rows, 'Packaging')?.action).toEqual({
      kind: 'open-view',
      view: 'packaging',
      documentId: DOC_ID,
    })
    expect(find(rows, 'Script')?.action).toEqual({ kind: 'open-document', documentId: DOC_ID })
  })

  it('calls the reel list "Shorts to cut" while the code id stays `reel`', () => {
    const rows = buildProjectTree(
      input({
        sections: [
          section({ id: 's1', title: 'Hook', reel: true }),
          section({ id: 's2', title: 'Payoff' }),
        ],
        expanded: new Set([...defaultExpanded(DOC_ID), `doc:${DOC_ID}/reels`]),
      }),
    )
    const group = find(rows, 'Shorts to cut')
    expect(group?.count).toBe(1)
    // Only the marked section is listed, and it is a locator, not a destination.
    const leaf = rows.find((row) => row.depth === 3 && row.id.includes('/reels/'))
    expect(leaf?.action).toEqual({ kind: 'locate-section', sectionId: 's1' })
  })

  it('OPENS the Shorts list from "Shorts to cut" when the document hands one over — one row, no branch (ADR 0247)', () => {
    const rows = buildProjectTree(
      input({
        sections: [
          section({ id: 's1', title: 'Hook', reel: true }),
          section({ id: 's2', title: 'Payoff', reel: true }),
        ],
        deliverableNodes: [
          { id: 'deliverable.shot-list', label: 'Shot list' },
          { id: 'deliverable.shorts', label: 'Shorts to cut' },
        ],
        expanded: new Set([...defaultExpanded(DOC_ID), `doc:${DOC_ID}/reels`]),
        activeView: 'deliverables',
        activeDeliverableId: 'deliverable.shorts',
        activeDocumentNodeId: DOC_ID,
      }),
    )
    const group = find(rows, 'Shorts to cut')
    expect(group?.action).toEqual({
      kind: 'open-deliverable',
      deliverable: 'deliverable.shorts',
      documentId: DOC_ID,
    })
    expect(group?.count).toBe(2)
    expect(group?.expandable).toBeUndefined()
    expect(group?.current).toBe(true)
    // No locator leaves, even though the group id was "expanded".
    expect(rows.some((row) => row.depth === 3 && row.id.includes('/reels/'))).toBe(false)
    // And the list does not show twice: it is not among the Deliverables children.
    expect(labels(rows).filter((label) => label === 'Shorts to cut')).toHaveLength(1)
  })

  it('only the OPEN document expands — a closed one never implies what it holds', () => {
    const rows = buildProjectTree(
      input({
        documents: [
          { id: DOC_ID, title: 'Script', formatLabel: 'Video script' },
          { id: 'doc-2', title: 'Newsletter', formatLabel: 'Newsletter' },
        ],
      }),
    )
    expect(find(rows, 'Script')?.expandable).toBe(true)
    expect(find(rows, 'Newsletter')?.expandable).toBe(false)
    expect(find(rows, 'Newsletter')?.current).toBeFalsy()
  })

  it('shows the format badge as a QUALIFIER — hidden with one format, shown once a second joins (A2e, ADR 0063)', () => {
    // One format (the common one-Script project): the "Video script" badge would tell
    // nothing apart, so it is omitted — the owner's A2e point ("nothing to differentiate").
    const oneFormat = buildProjectTree(input())
    expect(find(oneFormat, 'Script')?.note).toBeUndefined()
    // The "Documents" GROUP is a structural container, not a qualifier, so it is present
    // regardless of child count — the other half of A2e, already how the model behaves.
    expect(find(oneFormat, 'Documents')).not.toBeUndefined()

    // A second document of ANOTHER format, RENAMED away from its type label: now the
    // badge differentiates, so a row whose title no longer says the type carries it.
    const twoFormats = buildProjectTree(
      input({
        documents: [
          { id: DOC_ID, title: 'Script', formatLabel: 'Video script' },
          { id: 'doc-2', title: 'My weekly update', formatLabel: 'Newsletter' },
        ],
      }),
    )
    expect(find(twoFormats, 'Script')?.note).toBe('Video script')
    expect(find(twoFormats, 'My weekly update')?.note).toBe('Newsletter')
  })

  it('omits the badge when the title ALREADY names the format — a second printing of the same word is not a qualifier (G14, ADR 0063 addendum)', () => {
    // A singleton document's default title IS the Format's own label now (the two
    // title-generating leak sites G14 closed both default to it, never to content) — so
    // in the common multi-document case, a row titled plainly "Newsletter" carrying a
    // note that ALSO reads "Newsletter" is pure duplication, not a qualifier.
    const rows = buildProjectTree(
      input({
        documents: [
          { id: DOC_ID, title: 'Script', formatLabel: 'Video script' },
          { id: 'doc-2', title: 'Newsletter', formatLabel: 'Newsletter' },
        ],
      }),
    )
    expect(find(rows, 'Newsletter')?.note).toBeUndefined()
    // A sibling whose title differs from its own format still earns the badge — the
    // qualifier logic itself is unchanged, only a redundant repeat is skipped.
    expect(find(rows, 'Script')?.note).toBe('Video script')
  })

  it('gives currency to exactly one row, and never to a project view AND a document', () => {
    const onScript = buildProjectTree(input())
    expect(onScript.filter((row) => row.current)).toHaveLength(1)
    expect(find(onScript, 'Script')?.current).toBe(true)

    const onPackaging = buildProjectTree(
      input({ activeView: 'packaging', activeDocumentNodeId: DOC_ID }),
    )
    expect(onPackaging.filter((row) => row.current)).toHaveLength(1)
    expect(find(onPackaging, 'Packaging')?.current).toBe(true)
    // The document is still open — it just is not what you are looking at.
    expect(find(onPackaging, 'Script')?.current).toBe(false)
  })

  /**
   * The scroll-spy's answer lights the outline row the viewport is showing — the wire
   * the pre-refactor Binder had, dropped by accident in f477e6f (research:
   * tracking-position-in-long-documents). LOCATION is a separate fact from CURRENT:
   * at most one row carries it, and only while the manuscript itself is on screen —
   * with a project view up, "the section you are looking at" points at nothing.
   */
  it('marks the scrolled-to section as the writer"s LOCATION — manuscript only', () => {
    const rows = buildProjectTree(input({ visibleSectionId: 's2' }))
    expect(rows.filter((row) => row.location)).toHaveLength(1)
    expect(find(rows, 'Payoff')?.location).toBe(true)
    expect(find(rows, 'Hook')?.location).toBeFalsy()
    // Location never doubles as currency — the two ARIA values stay distinct.
    expect(find(rows, 'Payoff')?.current).toBeFalsy()

    // A project view on screen: the location mark stands down entirely.
    const onPackaging = buildProjectTree(
      input({ visibleSectionId: 's2', activeView: 'packaging', activeDocumentNodeId: DOC_ID }),
    )
    expect(onPackaging.filter((row) => row.location)).toHaveLength(0)

    // No scroll-spy answer yet: no row invents one.
    expect(buildProjectTree(input()).filter((row) => row.location)).toHaveLength(0)
  })

  it('shows a count only when there is something to count', () => {
    const empty = buildProjectTree(input({ sections: [], cuts: [] }))
    // An empty group reads as empty, not as a scored zero (ADR 0004).
    expect(find(empty, 'Sections')?.count).toBeUndefined()
    // It stays EXPANDABLE though (F6, C-031c): the count is what says "nothing here",
    // and the row still opens — onto the one line that says how to put something in it.
    expect(find(empty, 'Sections')?.expandable).toBe(true)

    const withCuts = buildProjectTree(input({ cuts: [{ id: 'cut-1' } as Cut] }))
    expect(find(withCuts, 'Cuts')?.count).toBe(1)
  })

  it('keeps the outline reorderable — the binder"s drag, carried over', () => {
    const rows = buildProjectTree(input())
    const outline = rows.filter((row) => row.action.kind === 'locate-section')
    expect(outline.map((row) => row.reorder?.id)).toEqual(['s1', 's2'])
    // All in one group, so a section can never be dropped onto a cut.
    expect(new Set(outline.map((row) => row.reorder?.group)).size).toBe(1)
  })

  it('says what a beat IS beside its title, and only when the title does not (ADR 0026)', () => {
    const rows = buildProjectTree(input({
      sections: [
        section({ id: 's1', title: 'Hook', role: 'hook' }),
        section({ id: 's2', title: 'Why I quit', role: 'sponsor' }),
      ],
    }))
    const outline = rows.filter((row) => row.action.kind === 'locate-section')
    // "Hook" already says Hook — printing it again would read "Hook Hook" down the page.
    expect(outline[0]?.note).toBeUndefined()
    expect(outline[1]?.note).toBe('Sponsor read')
  })

  it('shows no note for a role its Format does not declare, rather than a raw id', () => {
    const rows = buildProjectTree(input({
      sections: [section({ id: 's1', title: 'Beat', role: 'made-up' })],
      roleLabels: {},
    }))
    expect(rows.filter((row) => row.reorder !== undefined)[0]?.note).toBeUndefined()
  })

  it('opens deep enough to see where you are, and no deeper', () => {
    const expanded = defaultExpanded(DOC_ID)
    // No project node is seeded, because there is none to seed: the project's own nodes
    // are the roots and are always drawn. Documents is the outermost collapsible thing.
    expect(expanded.has('node:project')).toBe(false)
    expect(expanded.has(DOCUMENTS_ID)).toBe(true)
    for (const id of documentBranchIds(DOC_ID)) expect(expanded.has(id)).toBe(true)
    // Cuts/Versions stay shut, so the tree is not a wall of rows on open.
    expect(expanded.has(`doc:${DOC_ID}/cuts`)).toBe(false)
  })

  it('every row id is unique — expansion and selection key on them', () => {
    const rows = buildProjectTree(
      input({
        expanded: new Set([
          ...defaultExpanded(DOC_ID),
          `doc:${DOC_ID}/reels`,
        ]),
      }),
    )
    expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length)
  })
})

describe('Deliverables and its children (ADR 0025, re-homed by ADR 0037)', () => {
  // The group starts closed (below); these read its children once the writer opens it.
  const deliverablesOpen = new Set([...defaultExpanded(DOC_ID), `doc:${DOC_ID}/deliverables`])

  it('shows one child row per output the project type declares, in order', () => {
    const rows = buildProjectTree(input({ expanded: deliverablesOpen }))
    const children = rows.filter((row) => row.action.kind === 'open-deliverable')
    expect(children.map((row) => row.label)).toEqual(['Shot list', 'Captions'])
    // Depth 3, not 1: they are under the DOCUMENT's Deliverables node (ADR 0037 §2), and
    // the whole tree sits one level shallower now that it roots at the project's children
    // — Documents ▸ Script ▸ Deliverables ▸ Shot list, four levels rather than five.
    expect(children.map((row) => row.depth)).toEqual([3, 3])
    expect(children[0]?.action).toEqual({
      kind: 'open-deliverable',
      deliverable: 'deliverable.shot-list',
      documentId: DOC_ID,
    })
  })

  it('the parent is both a branch and a destination — it opens its own overview', () => {
    const parent = find(buildProjectTree(input()), 'Deliverables')
    expect(parent?.action).toEqual({
      kind: 'open-view',
      view: 'deliverables',
      documentId: DOC_ID,
    })
    expect(parent?.expandable).toBe(true)
    expect(parent?.depth).toBe(2)
  })

  it("starts closed, so the project's own screens stay above the fold (tablet navigation design §4)", () => {
    expect(defaultExpanded(DOC_ID).has(`doc:${DOC_ID}/deliverables`)).toBe(false)
    // The path to the page and its outline stay open.
    expect(defaultExpanded(DOC_ID).has(`doc:${DOC_ID}`)).toBe(true)
    expect(defaultExpanded(DOC_ID).has(`doc:${DOC_ID}/sections`)).toBe(true)
  })

  it('does not expand for a type that declares no deliverables', () => {
    const rows = buildProjectTree(input({ deliverableNodes: [] }))
    // No node at all rather than an empty one: a row that opens onto nothing is the
    // failure ADR 0025 avoided by declaring the children as pack data.
    expect(find(rows, 'Deliverables')).toBeUndefined()
    expect(rows.filter((row) => row.action.kind === 'open-deliverable')).toHaveLength(0)
  })

  it('EXACTLY ONE row is current: the parent for the overview, the child for a child', () => {
    const onOverview = buildProjectTree(
      input({ activeView: 'deliverables', activeDocumentNodeId: DOC_ID }),
    )
    expect(onOverview.filter((row) => row.current)).toHaveLength(1)
    expect(find(onOverview, 'Deliverables')?.current).toBe(true)

    const onChild = buildProjectTree(
      input({
        activeView: 'deliverables',
        activeDocumentNodeId: DOC_ID,
        activeDeliverableId: 'deliverable.captions',
        expanded: deliverablesOpen,
      }),
    )
    expect(onChild.filter((row) => row.current)).toHaveLength(1)
    expect(find(onChild, 'Captions')?.current).toBe(true)
    expect(find(onChild, 'Deliverables')?.current).toBe(false)
  })

  it('never carries a count — how many deliverables exist is a fact about the pack', () => {
    expect(find(buildProjectTree(input()), 'Deliverables')?.count).toBeUndefined()
  })
})

/* ---- one job, many documents: the per-document nodes (N8, ADR 0037 §2) -------- */

describe('Packaging and Deliverables hang under the document they act on', () => {
  it('puts both under the OPEN document, among its own records', () => {
    const rows = buildProjectTree(input())
    const packaging = find(rows, 'Packaging')
    const deliverables = find(rows, 'Deliverables')
    expect(packaging?.depth).toBe(2)
    expect(deliverables?.depth).toBe(2)
    expect(packaging?.id).toBe(`doc:${DOC_ID}/packaging`)
    // They sit with Sections/Shorts/Cuts/Versions, not above them.
    expect(rows.filter((row) => row.depth === 2).map((row) => row.label)).toEqual([
      'Sections',
      'Shorts to cut',
      'Packaging',
      'Deliverables',
      'Cuts',
      'Versions',
    ])
  })

  it('names the document it acts on, so the target is never ambiguous', () => {
    const rows = buildProjectTree(
      input({
        documents: [
          { id: DOC_ID, title: 'Script', formatLabel: 'Video script' },
          { id: 'doc-2', title: 'Short one', formatLabel: 'Short' },
        ],
      }),
    )
    expect(find(rows, 'Packaging')?.action).toEqual({
      kind: 'open-view',
      view: 'packaging',
      documentId: DOC_ID,
    })
    // Only the OPEN document draws its own records — a closed one never implies what
    // it holds, which is the rule every other per-document group already follows.
    expect(rows.filter((row) => row.label === 'Packaging')).toHaveLength(1)
  })

  it('shows no Packaging row for a type with no declared destination', () => {
    expect(find(buildProjectTree(input({ showsPackaging: false })), 'Packaging')).toBeUndefined()
  })

  it('shows neither for a type that declares no document nodes', () => {
    const rows = buildProjectTree(
      input({
        projectType: { ...LONG_VIDEO_PROJECT_TYPE, documentNodes: [] },
        expanded: new Set([...defaultExpanded(DOC_ID)]),
      }),
    )
    expect(find(rows, 'Packaging')).toBeUndefined()
    expect(find(rows, 'Deliverables')).toBeUndefined()
  })
})

/* ---- Materials, and one row per source (ADR 0031, N4, ADR 0040) --------------- */

describe('the Materials node lists the sources you can go and read', () => {
  const SOURCES = [
    { id: 'm1', title: 'INSAG-7 report' },
    { id: 'm2', title: '   ' },
  ]
  const withSources = (over: Partial<Parameters<typeof buildProjectTree>[0]> = {}) =>
    buildProjectTree(
      input({
        materials: SOURCES,
        expanded: new Set([...defaultExpanded(DOC_ID), 'node:materials']),
        ...over,
      }),
    )

  it('calls a web page by its address until it has a name', () => {
    const materials = [{ id: 'm3', title: '', address: 'https://example.org/prices' }, { id: 'm4', title: 'Prices', address: 'https://example.org/prices' }]
    const rows = withSources({ materials })
    expect(rows.filter((row) => row.id.startsWith('material:') || materials.some(({ id }) => row.id.endsWith(id))).map((row) => row.label)).toEqual(['example.org/prices', 'Prices'])
  })

  it('counts its sources, and opens with none onto the line saying so (ADR 0244 §3)', () => {
    // A branch, so it always expands (C-031c); with no materials it opens onto one line,
    // and the "+" on its own row is the way to add one.
    expect(find(buildProjectTree(input()), 'Materials')?.expandable).toBe(true)
    const empty = buildProjectTree(input({ expanded: new Set(['node:materials']) }))
    expect(empty.filter((row) => row.action.kind === 'empty').map((row) => row.label)).toContain('No materials yet')
    const node = find(withSources(), 'Materials')
    expect(node?.expandable).toBe(true)
    expect(node?.count).toBe(2)
  })

  it('is a branch: its click expands it, and it opens no pane (ADR 0244 §3)', () => {
    // The pane shows one material, opened from that material's row, the status bar or
    // View ▸ Read beside; the branch row itself is the list, and only expands.
    expect(find(withSources(), 'Materials')?.action).toEqual({ kind: 'branch' })
  })

  it('carries its own "+" action, regardless of whether it has any sources yet', () => {
    expect(find(buildProjectTree(input()), 'Materials')?.addAction).toBe('material')
    expect(find(withSources(), 'Materials')?.addAction).toBe('material')
    // No other row claims it — this is a per-row action, not a global one.
    expect(find(withSources(), 'Cuts')?.addAction).toBeUndefined()
  })

  it('gives each source a row that opens its own reading surface', () => {
    const rows = withSources().filter((row) => row.action.kind === 'open-material')
    expect(rows.map((row) => row.action)).toEqual([
      { kind: 'open-material', materialId: 'm1' },
      { kind: 'open-material', materialId: 'm2' },
    ])
    // Never an id, and never blank: an untitled source is named in the writer's words.
    expect(rows.map((row) => row.label)).toEqual(['INSAG-7 report', 'Untitled material'])
  })

  it('states each source\'s used/unused mark (ADR 0026), relocated from the dock\'s own rows', () => {
    const rows = withSources({
      materialUsage: {
        materials: [
          { materialId: 'm1', title: 'INSAG-7 report', sectionIds: ['s1'], used: true },
          { materialId: 'm2', title: 'Untitled material', sectionIds: [], used: false },
        ],
        used: 1,
        unused: 1,
      },
    })
    expect(find(rows, 'INSAG-7 report')?.note).toBe('Used')
    expect(find(rows, 'Untitled material')?.note).toBe('Unused')
  })

  it('marks a source unused by default, when the usage record says nothing about it', () => {
    const rows = withSources()
    expect(find(rows, 'INSAG-7 report')?.note).toBe('Unused')
  })

  it('marks exactly the source whose surface is showing, and only then', () => {
    const none = withSources()
    expect(none.filter((row) => row.current)).toHaveLength(1) // the open document

    const showing = withSources({ activeView: 'material', activeMaterialId: 'm2' })
    expect(showing.filter((row) => row.current)).toHaveLength(1)
    expect(find(showing, 'Untitled material')?.current).toBe(true)
  })

  it('shows no source rows while it is collapsed', () => {
    const collapsed = buildProjectTree(input({ materials: SOURCES }))
    expect(collapsed.filter((row) => row.action.kind === 'open-material')).toHaveLength(0)
  })
})

describe('the tree drops a stale selection when the shown surface has no row of its own (P10, ADR 0096)', () => {
  it('keeps the writer\'s last click when the current row is still among the rows', () => {
    const rows = buildProjectTree(input({ activeView: 'packaging', activeDocumentNodeId: DOC_ID }))
    const packaging = find(rows, 'Packaging')!
    expect(packaging.current).toBe(true)
    expect(treeSelectionFor(rows, packaging.id)).toBe(packaging.id)
  })

  it('clears it once nothing in the tree is `current` — Hand off has no tree row at all', () => {
    // Hand off ('publish') is a real `ProjectViewId` but deliberately has no row in this
    // model (F6, C-044) — so with it showing, `activeView` matches no row, and no row
    // in the built tree is `current` (not even the open document's own row, which reads
    // `current` only for `activeView === null`, the manuscript-showing case). The last
    // row the writer clicked before opening it (Packaging, say) is still IN `rows`,
    // still with its own stable id — that id is what used to keep reading
    // `.is-selected` for a page it no longer named.
    const rows = buildProjectTree(input({ activeView: 'packaging' }))
    const staleId = find(rows, 'Packaging')!.id
    const rowsWithHandoffShowing = buildProjectTree(input({ activeView: 'publish' }))
    expect(rowsWithHandoffShowing.some((row) => row.current)).toBe(false)
    expect(treeSelectionFor(rowsWithHandoffShowing, staleId)).toBeNull()
  })

  it('goes with the page to a place reached another way, and stays on a section of the page that shows', () => {
    // The Brief was pressed, then Packaging opened from the rail: the Brief is not what shows.
    const rows = buildProjectTree(input({ activeView: 'packaging', activeDocumentNodeId: DOC_ID }))
    expect(treeSelectionFor(rows, find(rows, 'Brief')!.id)).toBe(find(rows, 'Packaging')!.id)
    const writing = buildProjectTree(input())
    const hook = find(writing, 'Hook')!.id
    expect(treeSelectionFor(writing, hook)).toBe(hook)
    expect(treeSelectionFor(rows, hook)).toBe(find(rows, 'Packaging')!.id)
  })

  it('leaves an already-empty selection alone', () => {
    const rows = buildProjectTree(input())
    expect(treeSelectionFor(rows, null)).toBeNull()
  })
})

/**
 * THE SAME PROJECT AS A PHONE'S OWN SCREEN (ADR 0247; the phone design's Part 5, mocks 08 and
 * 68): its documents, the open document's own rows under its title, the project's rows, each
 * one level deep; a row that holds a list pushes it.
 */
describe("a project's own screen on a phone (Part 5)", () => {
  const phone = (over: Partial<ProjectTreeInput> = {}) => {
    const { expanded: _expanded, ...rest } = input(over)
    return buildPhoneProjectScreen(rest)
  }
  const twoDocuments = [
    { id: DOC_ID, title: 'The word for coffee', formatLabel: 'Video script' },
    { id: 'doc-2', title: 'Newsletter', formatLabel: 'Newsletter' },
  ]

  it('lists the documents in the project\'s order, the one last open current, whatever shows', () => {
    const screen = phone({ documents: twoDocuments, activeView: 'brief' })
    expect(labels(screen.documents)).toEqual(['The word for coffee', 'Newsletter'])
    expect(screen.documents.map((row) => row.current === true)).toEqual([true, false])
    expect(screen.documents.every((row) => row.action.kind === 'open-document' && row.depth === 0)).toBe(true)
    // A single 48px line always, even where the project mixes Formats (Part 5's own row:
    // three different-Format titles, one 48px row each) — never the desk tree's line 2.
    expect(screen.documents.map((row) => row.note)).toEqual([undefined, undefined])
  })

  it('heads the open document\'s own rows with its title: Packaging, Deliverables with its count, Shorts to cut, Cuts', () => {
    const screen = phone({
      documents: twoDocuments,
      sections: [section({ id: 's1', title: 'Hook' }), section({ id: 's2', title: 'Payoff', reel: true })],
      cuts: [{ id: 'c1' } as Cut],
    })
    expect(screen.documentRows?.title).toBe('The word for coffee')
    const rows = screen.documentRows?.rows ?? []
    expect(labels(rows)).toEqual(['Packaging', 'Deliverables', 'Shorts to cut', 'Cuts'])
    expect(rows.map((row) => row.count)).toEqual([undefined, 2, 1, 1])
    // No Sections and no Versions: the Outline and Version history are the document's.
    expect(labels(rows)).not.toContain('Sections')
  })

  it('opens the Deliverables row onto P3A\'s own list (open-view), never a pushed copy of it (ADR 0046)', () => {
    const screen = phone({ sections: [section({ id: 's1', title: 'Hook', reel: true })] })
    const [, deliverables] = screen.documentRows!.rows
    expect(deliverables!.action).toEqual({ kind: 'open-view', view: 'deliverables', documentId: DOC_ID })
    expect(screen.lists[deliverables!.id]).toBeUndefined()
  })

  it('pushes the Shorts locators and the Cuts tray, where the row still holds a list of its own', () => {
    const screen = phone({ sections: [section({ id: 's1', title: 'Hook', reel: true })] })
    const [, , reels, cuts] = screen.documentRows!.rows
    expect(labels(screen.lists[reels!.id]!.rows)).toEqual(['Hook'])
    expect(screen.lists[reels!.id]!.rows[0]!.action).toEqual({ kind: 'locate-section', sectionId: 's1' })
    expect(screen.lists[cuts!.id]).toMatchObject({ title: 'Cuts', tray: true })
  })

  it('opens Shorts to cut onto P3A\'s own Shorts screen (open-deliverable), where the deliverables hold the Shorts list', () => {
    const screen = phone({
      sections: [section({ id: 's1', title: 'Hook', reel: true }), section({ id: 's2', title: 'Payoff', reel: true })],
      deliverableNodes: [
        { id: 'deliverable.shot-list', label: 'Shot list' },
        { id: 'deliverable.shorts', label: 'Shorts to cut' },
      ],
    })
    const reels = screen.documentRows!.rows.find((row) => row.label === 'Shorts to cut')!
    expect(reels.action).toEqual({ kind: 'open-deliverable', deliverable: 'deliverable.shorts', documentId: DOC_ID })
    expect(reels.count).toBe(2)
    // No pushed list of locators: the mark's own screen is the one place it shows.
    expect(screen.lists[reels.id]).toBeUndefined()
  })

  it('says so, in the tree\'s own line, where a list holds nothing', () => {
    const screen = phone()
    const reels = screen.documentRows!.rows.find((row) => row.label === 'Shorts to cut')!
    expect(reels.count).toBeUndefined()
    expect(screen.lists[reels.id]!.rows).toEqual([])
    expect(screen.lists[reels.id]!.empty).toMatch(/^Nothing marked as a Short yet/)
  })

  it('shows a type\'s one deliverable as a row of its own, not a list of one (mock 68)', () => {
    const screen = phone({
      projectType: CAMPAIGN_PROJECT_TYPE,
      deliverableNodes: [{ id: 'deliverable.translations', label: 'Translations' }],
      showsPackaging: false,
      showsReels: false,
    })
    expect(labels(screen.documentRows!.rows)).toEqual(['Translations', 'Cuts'])
    expect(screen.documentRows!.rows[0]!.action).toMatchObject({ kind: 'open-deliverable', deliverable: 'deliverable.translations' })
    // The project's rows are the type's own, in its order, Documents left out.
    expect(labels(screen.projectRows)).toEqual(['Brief', 'Sequence', 'Materials', 'Facts', 'Names and terms', 'Keywords'])
  })

  it('counts the materials and pushes the one Materials list, which draws its own rows (P2G)', () => {
    const screen = phone({
      materials: [
        { id: 'm1', title: 'The etymology' },
        { id: 'm2', title: '' },
      ],
      materialUsage: { materials: [{ materialId: 'm1', used: true }], used: 1, unused: 1 } as ProjectTreeInput['materialUsage'],
    })
    const materials = screen.projectRows.find((row) => row.label === 'Materials')!
    expect(materials.count).toBe(2)
    // The row pushes a list by its id; `PhoneMaterials` draws it (mock 61), never a second copy.
    const list = screen.lists[materials.id]!
    expect(list.title).toBe('Materials')
    expect(list.rows).toEqual([])
    // None yet: no count, and the tree's own line.
    const none = phone()
    const empty = none.projectRows.find((row) => row.label === 'Materials')!
    expect(empty.count).toBeUndefined()
    expect(none.lists[empty.id]!.empty).toBe('No materials yet')
  })

  it('draws every row one level deep, with no row for the project itself', () => {
    const screen = phone()
    const all = [...screen.documents, ...(screen.documentRows?.rows ?? []), ...screen.projectRows]
    expect(all.every((row) => row.depth === 0)).toBe(true)
    expect(labels(all)).not.toContain(PROJECT_TITLE)
    expect(labels(all)).not.toContain(PROJECT_TYPE_LABEL)
  })

  it('names every row the desk\'s tree names', () => {
    const screen = phone()
    const desk = new Set(labels(buildProjectTree(input({ expanded: new Set([DOCUMENTS_ID, ...documentBranchIds(DOC_ID)]) }))))
    for (const row of [...(screen.documentRows?.rows ?? []), ...screen.projectRows]) expect(desk.has(row.label), row.label).toBe(true)
  })
})

describe("a show's own rows (ADR 0238)", () => {
  const doc = (id: string, title: string, kind: string) => ({ id, title, formatLabel: kind, formatId: `format.podcast-${kind}` })
  const show = (over: Partial<ProjectTreeInput> = {}): ProjectTreeInput =>
    input({
      projectType: PODCAST_PROJECT_TYPE,
      documents: [
        doc('ideas', 'Ideas', 'ideas'),
        doc('questions', 'Questions', 'questions'),
        doc('template', 'Episode template', 'template'),
        doc('e1', 'Salt', 'interview'),
        doc('e2', 'Night bakers', 'solo'),
        doc('g1', 'Salma', 'guest'),
      ],
      activeDocumentId: 'e1',
      deliverableNodes: [],
      showsPackaging: false,
      showsReels: false,
      closedParts: { ideas: [{ id: 'i1', title: 'The baker who stopped' }, { id: 'i2', title: '', empty: true }] },
      expanded: new Set(),
      ...over,
    })
  const tops = (rows: TreeRow[]) => rows.filter((row) => row.depth === 0).map((row) => row.label)

  it('stand in the show\'s order, with no Documents row while each document has a place', () => {
    expect(tops(buildProjectTree(show()))).toEqual(['Brief', 'Episodes', 'Ideas', 'Guests', 'Questions', 'Episode template', 'Materials', 'Names and terms', 'Keywords'])
  })

  it('count what each holds, and count an empty untitled idea as none', () => {
    const rows = buildProjectTree(show())
    expect(['Episodes', 'Ideas', 'Guests', 'Questions'].map((label) => find(rows, label)?.count)).toEqual([2, 1, 1, undefined])
  })

  it('a list opens onto its documents, and a page opens itself', () => {
    const rows = buildProjectTree(show({ expanded: new Set(['episodes', 'doc:ideas'].flatMap((id) => [id, `node:${id}`, `root:${id}`])) }))
    expect(find(rows, 'Salt')?.action).toEqual({ kind: 'open-document', documentId: 'e1' })
    expect(find(rows, 'Ideas')?.action).toEqual({ kind: 'open-document', documentId: 'ideas' })
    expect(find(rows, 'The baker who stopped')?.action).toEqual({ kind: 'locate-section', sectionId: 'i1', documentId: 'ideas' })
  })

  it('says beside an idea which episode came from it, the page open or closed', () => {
    const expanded = new Set(['ideas', 'doc:ideas'].flatMap((id) => [id, `node:${id}`, `root:${id}`]))
    const rows = buildProjectTree(show({ expanded, partNotes: { i1: 'Episode 7' } }))
    expect(find(rows, 'The baker who stopped')?.standing).toBe('Episode 7')
    expect(rows.filter(({ standing }) => standing === 'Episode 7')).toHaveLength(1)
  })

  it('keeps a document of a Format no row names, under Documents', () => {
    const rows = buildProjectTree(show({ documents: [...show().documents, { id: 'x', title: 'Letter', formatLabel: 'Newsletter', formatId: 'format.newsletter' }] }))
    expect(find(rows, 'Documents')?.count).toBe(1)
  })

  it('says so where the show has no episode yet, and offers no row for a page that was deleted', () => {
    const rows = buildProjectTree(show({ documents: [doc('ideas', 'Ideas', 'ideas')], activeDocumentId: 'ideas', expanded: new Set([documentListId(PODCAST_PROJECT_TYPE, 'format.podcast-interview')]) }))
    expect(labels(rows)).toContain('No episodes yet.')
    expect(labels(rows)).not.toContain('Questions')
  })

  it('has no Materials for somebody who is shown none and may add none', () => {
    expect(labels(buildProjectTree(input({ materials: [] })))).toContain('Materials')
    expect(labels(buildProjectTree(input({ materials: null })))).not.toContain('Materials')
    expect(labels(buildPhoneProjectScreen(input({ materials: [] })).projectRows)).toContain('Materials')
    expect(labels(buildPhoneProjectScreen(input({ materials: null })).projectRows)).not.toContain('Materials')
  })

  it('opens a list on its own view where the type gives it one', () => {
    const [brief, episodes, ...rest] = PODCAST_PROJECT_TYPE.rootNodes
    const projectType = { ...PODCAST_PROJECT_TYPE, rootNodes: [brief!, { ...(episodes as ProjectDocumentsNode), view: { id: 'type.episodes', all: 'All episodes' } } as ProjectDocumentsNode, ...rest] }
    const row = find(buildProjectTree(show({ projectType, activeView: 'type.episodes' })), 'Episodes')
    expect(row).toMatchObject({ action: { kind: 'open-view', view: 'type.episodes' }, expandable: true, current: true })
    expect(buildPhoneProjectScreen(show({ projectType })).documentsAll).toMatchObject({ label: 'All episodes', count: 2, action: { kind: 'open-view', view: 'type.episodes' } })
  })

  it('on a phone are Episodes, then the other rows, then the project\'s', () => {
    const screen = buildPhoneProjectScreen(show())
    expect(screen.head?.label).toBe('Episodes')
    expect(labels(screen.documents)).toEqual(['Salt', 'Night bakers'])
    expect(screen.typeRows?.map(({ label, count }) => [label, count])).toEqual([['Ideas', 1], ['Guests', 1], ['Questions', undefined], ['Episode template', undefined]])
    expect(labels(screen.projectRows)).toEqual(['Brief', 'Materials', 'Names and terms', 'Keywords'])
  })

  it('on a phone: a page of the show has a group only while it has Cuts, as on the desk; an episode always has', () => {
    const cuts = show().cuts
    expect(cuts).toHaveLength(0)
    expect(buildPhoneProjectScreen(show({ activeDocumentId: 'ideas' })).documentRows).toBeNull()
    const cut = [{}] as unknown as typeof cuts
    expect(labels(buildPhoneProjectScreen(show({ activeDocumentId: 'ideas', cuts: cut })).documentRows!.rows)).toEqual(['Cuts'])
    const episode = show().documents.find(({ formatId }) => formatId === 'format.podcast-interview')!
    expect(labels(buildPhoneProjectScreen(show({ activeDocumentId: episode.id })).documentRows!.rows)).toContain('Cuts')
  })
})

describe("a campaign's posts, under its Calendar (ADR 0258)", () => {
  const doc = (id: string, title: string, formatId: string) => ({ id, title, formatLabel: formatId, formatId })
  const campaign = (over: Partial<ProjectTreeInput> = {}): ProjectTreeInput =>
    input({
      projectType: CAMPAIGN_PROJECT_TYPE,
      documents: [
        doc('m', 'Message', 'format.message'),
        ...Array.from({ length: 28 }, (_, at) => doc(`p${at}`, `Post ${at}`, at % 2 ? 'format.x-post' : 'format.instagram-reel')),
        doc('old', 'An older thread', 'format.thread'),
        doc('l', 'Lines', 'format.lines'),
      ],
      activeDocumentId: 'm',
      deliverableNodes: [],
      showsPackaging: false,
      showsReels: false,
      expanded: new Set([DOCUMENTS_ID]),
      ...over,
    })

  it('28 posts add one row to the tree, after Documents, and none of them stands under Documents', () => {
    const rows = buildProjectTree(campaign())
    expect(rows.filter(({ depth }) => depth === 0).map(({ label, count }) => [label, count])).toEqual([
      ['Brief', undefined], ['Documents', 2], ['Calendar', 29], ['Sequence', undefined], ['Materials', campaign().materials!.length || undefined], ['Facts', undefined], ['Names and terms', undefined], ['Keywords', undefined],
    ])
    expect(rows.filter(({ action }) => action.kind === 'open-document').map(({ label }) => label)).toEqual(['Message', 'Lines'])
    expect(find(rows, 'Calendar')).toMatchObject({ action: { kind: 'open-view', view: 'type.calendar' }, expandable: true })
    // One post in two languages is one row, and two posts of the Calendar.
    const other = campaign({ project: { documentIds: ['p1', 'p3'], metadata: { otherLanguage: { p1: { page: 'p3', in: 'ar' }, p3: { page: 'p1', in: 'en' } } } } })
    expect(buildProjectTree({ ...other, expanded: new Set([find(rows, 'Calendar')!.id]) }).filter(({ action }) => action.kind === 'open-document')).toHaveLength(28)
    expect(buildProjectTree(other).filter(({ action }) => action.kind === 'open-view' && action.view === 'type.calendar').map(({ count }) => count)).toEqual([29])
    expect(buildPhoneProjectScreen(other).typeRows?.find(({ label }) => label === 'Calendar')?.count).toBe(29)
  })

  it('opened, it lists the posts, and one with words that wait for Save says so', () => {
    const rows = buildProjectTree(campaign({ expanded: new Set([documentListId(CAMPAIGN_PROJECT_TYPE, 'format.x-post')]), unsaved: new Set(['p3']) }))
    expect(find(rows, 'Post 3')).toMatchObject({ depth: 1, unsaved: true })
    expect(find(rows, 'Post 4')?.unsaved).toBe(false)
    expect(documentListId(CAMPAIGN_PROJECT_TYPE, 'format.lines')).toBe(DOCUMENTS_ID)
  })

  it('a post that opens leaves the list shut, and Calendar is then the current row', () => {
    expect(listsOpenedWith(CAMPAIGN_PROJECT_TYPE, 'format.x-post')).toEqual([])
    expect(listsOpenedWith(CAMPAIGN_PROJECT_TYPE, 'format.lines')).toEqual([DOCUMENTS_ID])
    const shut = buildProjectTree(campaign({ activeDocumentId: 'p3' }))
    expect(find(shut, 'Calendar')?.current).toBe(true)
    expect(treeSelectionFor(shut, documentNodeId('p3'))).toBe(find(shut, 'Calendar')!.id)
    const opened = buildProjectTree(campaign({ activeDocumentId: 'p3', expanded: new Set([documentListId(CAMPAIGN_PROJECT_TYPE, 'format.x-post')]) }))
    expect(opened.filter(({ current }) => current).map(({ label }) => label)).toEqual(['Post 3'])
  })

  it('on a phone, Documents holds the pages and Calendar is one row that opens the month', () => {
    const screen = buildPhoneProjectScreen(campaign())
    expect(screen.head).toBeUndefined()
    expect(labels(screen.documents)).toEqual(['Message', 'Lines'])
    expect(screen.typeRows).toEqual([expect.objectContaining({ label: 'Calendar', count: 29, action: { kind: 'open-view', view: 'type.calendar' } })])
  })
})
