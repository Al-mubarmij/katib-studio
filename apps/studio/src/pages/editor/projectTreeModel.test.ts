import { describe, expect, it } from 'vitest'
import { type RangeComment, type Section } from '@katib/core'
import { BLANK_PROJECT_TYPE, LONG_VIDEO_PROJECT_TYPE } from '@katib/packs'
import { type Cut } from '@/shared/persistence/cutsStore'
import {
  buildProjectTree,
  defaultExpanded,
  documentBranchIds,
  DOCUMENTS_ID,
  ROOT_ID,
  type ProjectTreeInput,
  type TreeRow,
} from './projectTreeModel'

/**
 * The tree MODEL is where the product rules live — which rows exist, what each one
 * does, and what it is allowed to claim. Testing it directly (rather than only through
 * the rendered dock) keeps those rules honest and cheap to check.
 */

const DOC_ID = 'doc-1'

function section(over: Partial<Section> & Pick<Section, 'id'>): Section {
  return { title: 'Untitled section', body: '', ...over }
}

function comment(over: Partial<RangeComment> & Pick<RangeComment, 'id'>): RangeComment {
  return {
    body: 'a note',
    state: 'open',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    anchor: {
      id: `anchor-${over.id}`,
      sectionId: 's1',
      start: 0,
      end: 4,
      quote: 'word',
      prefix: '',
      suffix: '',
      state: 'attached',
    },
    ...over,
  }
}

function input(over: Partial<ProjectTreeInput> = {}): ProjectTreeInput {
  return {
    projectTitle: 'Why Chernobyl Exploded',
    projectType: LONG_VIDEO_PROJECT_TYPE,
    documents: [{ id: DOC_ID, title: 'Script', formatLabel: 'Video script' }],
    activeDocumentId: DOC_ID,
    sections: [section({ id: 's1', title: 'Hook' }), section({ id: 's2', title: 'Payoff' })],
    roleLabels: { hook: 'Hook', sponsor: 'Sponsor read' },
    comments: [],
    cuts: [],
    versionCount: 0,
    materials: [],
    activeMaterialId: null,
    materialUsage: { materials: [], used: 0, unused: 0 },
    expanded: defaultExpanded(DOC_ID),
    activeView: null,
    deliverableNodes: [
      { id: 'deliverable.shot-list', label: 'Shot list' },
      { id: 'deliverable.captions', label: 'Captions' },
    ],
    activeDeliverableId: null,
    showsPackaging: true,
    activeDocumentNodeId: null,
    ...over,
  }
}

const labels = (rows: TreeRow[]): (string | undefined)[] => rows.map((row) => row.label)
const find = (rows: TreeRow[], label: string): TreeRow | undefined =>
  rows.find((row) => row.label === label)

describe('the project tree model', () => {
  it('shows the project root, and nothing under it while it is collapsed', () => {
    const rows = buildProjectTree(input({ expanded: new Set() }))
    expect(rows).toHaveLength(1)
    expect(rows[0]?.label).toBe('Why Chernobyl Exploded')
    expect(rows[0]?.depth).toBe(0)
    expect(rows[0]?.action).toEqual({ kind: 'branch' })
  })

  it('takes its root nodes from the project TYPE, in the type"s order', () => {
    const rows = buildProjectTree(input({ expanded: new Set([ROOT_ID]) }))
    expect(labels(rows)).toEqual([
      'Why Chernobyl Exploded',
      'Brief',
      'Documents',
      'Materials',
      // Packaging and Deliverables are NOT here: they hang under each document now
      // (ADR 0037 §2), because the records were always the document's.
      // The two transcripts (`FR-U267`, ADR 0036 §3). Declared by the type, so a
      // project whose work is never performed never grows the node.
      'Transcripts',
    ])
  })

  it('gives a PLAIN project only the two nodes it really has', () => {
    // The lossless-migration rule: a project written before types existed resolves to
    // the plain type and must not grow a node with nothing behind it.
    const rows = buildProjectTree(
      input({ projectType: BLANK_PROJECT_TYPE, expanded: new Set([ROOT_ID]) }),
    )
    expect(labels(rows)).toEqual(['Why Chernobyl Exploded', 'Documents', 'Materials'])
  })

  it('does not repeat the type when it is also the project"s name', () => {
    expect(buildProjectTree(input())[0]?.note).toBe('Long video')
    expect(buildProjectTree(input({ projectTitle: 'Long video' }))[0]?.note).toBeUndefined()
  })

  it('routes each node to the container that already owns its fact', () => {
    const rows = buildProjectTree(input())
    // ADR 0040 second addendum: the dock's Materials section is gone, so the row's
    // primary click goes to the Centre's companion pane instead of a dock panel.
    expect(find(rows, 'Materials')?.action).toEqual({ kind: 'open-materials-beside' })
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
    const leaf = rows.find((row) => row.depth === 4 && row.id.includes('/reels/'))
    expect(leaf?.action).toEqual({ kind: 'locate-section', sectionId: 's1' })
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

  it('says plainly when a comment"s anchor has detached, and never guesses', () => {
    const rows = buildProjectTree(
      input({
        comments: [
          comment({ id: 'c1' }),
          comment({
            id: 'c2',
            state: 'resolved',
            anchor: { ...comment({ id: 'c2' }).anchor, state: 'detached', quote: 'lost words' },
          }),
        ],
        expanded: new Set([...defaultExpanded(DOC_ID), `doc:${DOC_ID}/comments`]),
      }),
    )
    expect(find(rows, 'Comments')?.count).toBe(2)
    const detached = rows.find((row) => row.id.endsWith('/c2'))
    expect(detached?.note).toBe('detached · resolved')
    expect(detached?.action).toEqual({ kind: 'locate-comment', commentId: 'c2' })
  })

  it('shows a count only when there is something to count', () => {
    const empty = buildProjectTree(input({ sections: [], comments: [], cuts: [] }))
    // An empty group reads as empty, not as a scored zero (ADR 0004).
    expect(find(empty, 'Comments')?.count).toBeUndefined()
    expect(find(empty, 'Comments')?.expandable).toBe(false)

    const withCuts = buildProjectTree(input({ cuts: [{ id: 'cut-1' } as Cut] }))
    expect(find(withCuts, 'Cuts')?.count).toBe(1)
  })

  it('keeps the outline reorderable — the binder"s drag, carried over', () => {
    const rows = buildProjectTree(input())
    const outline = rows.filter((row) => row.reorder !== undefined)
    expect(outline.map((row) => row.reorder?.id)).toEqual(['s1', 's2'])
    // All in one group, so a section can never be dropped onto a comment.
    expect(new Set(outline.map((row) => row.reorder?.group)).size).toBe(1)
  })

  it('says what a beat IS beside its title, and only when the title does not (ADR 0026)', () => {
    const rows = buildProjectTree(input({
      sections: [
        section({ id: 's1', title: 'Hook', role: 'hook' }),
        section({ id: 's2', title: 'Why I quit', role: 'sponsor' }),
      ],
    }))
    const outline = rows.filter((row) => row.reorder !== undefined)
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
    expect(expanded.has(ROOT_ID)).toBe(true)
    expect(expanded.has(DOCUMENTS_ID)).toBe(true)
    for (const id of documentBranchIds(DOC_ID)) expect(expanded.has(id)).toBe(true)
    // Comments/Cuts/Versions stay shut, so the tree is not a wall of rows on open.
    expect(expanded.has(`doc:${DOC_ID}/comments`)).toBe(false)
  })

  it('every row id is unique — expansion and selection key on them', () => {
    const rows = buildProjectTree(
      input({
        comments: [comment({ id: 'c1' })],
        expanded: new Set([
          ...defaultExpanded(DOC_ID),
          `doc:${DOC_ID}/comments`,
          `doc:${DOC_ID}/reels`,
        ]),
      }),
    )
    expect(new Set(rows.map((row) => row.id)).size).toBe(rows.length)
  })
})

describe('Deliverables and its children (ADR 0025, re-homed by ADR 0037)', () => {
  it('shows one child row per output the project type declares, in order', () => {
    const rows = buildProjectTree(input())
    const children = rows.filter((row) => row.action.kind === 'open-deliverable')
    expect(children.map((row) => row.label)).toEqual(['Shot list', 'Captions'])
    // Depth 4, not 2: they are under the DOCUMENT's Deliverables node now (ADR 0037 §2).
    expect(children.map((row) => row.depth)).toEqual([4, 4])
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
    expect(parent?.depth).toBe(3)
  })

  it('opens by default, so its children are not hidden behind a chevron', () => {
    expect(defaultExpanded(DOC_ID).has(`doc:${DOC_ID}/deliverables`)).toBe(true)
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
    expect(packaging?.depth).toBe(3)
    expect(deliverables?.depth).toBe(3)
    expect(packaging?.id).toBe(`doc:${DOC_ID}/packaging`)
    // They sit with Sections/Comments/Shorts/Cuts/Versions, not above them.
    expect(rows.filter((row) => row.depth === 3).map((row) => row.label)).toEqual([
      'Sections',
      'Comments',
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

  it('counts its sources and expands only when it has some', () => {
    expect(find(buildProjectTree(input()), 'Materials')?.expandable).toBeFalsy()
    const node = find(withSources(), 'Materials')
    expect(node?.expandable).toBe(true)
    expect(node?.count).toBe(2)
  })

  it('opens the Centre\'s companion pane on a primary click (ADR 0040 second addendum)', () => {
    // The dock's Materials section is gone, so the branch row's own click can no
    // longer open a dock panel — it goes to the pane beside the script instead. The
    // chevron (tested via `expandable`/`expanded` above) is a separate act.
    expect(find(withSources(), 'Materials')?.action).toEqual({ kind: 'open-materials-beside' })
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
