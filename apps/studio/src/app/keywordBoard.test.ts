import { describe, expect, it } from 'vitest'
import { listProjectTypes, LONG_VIDEO_PROJECT_TYPE, type ProjectType } from '@katib/packs'
import {
  buildProjectTree,
  defaultExpanded,
  type ProjectTreeInput,
} from '@/pages/editor/projectTreeModel'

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
 * THE KEYWORDS BOARD (ADR 0229) — the two claims a table has to hold.
 *
 * 1. THE NODE IS DATA PER PROJECT TYPE. CLAUDE.md's feature-availability rule asks that a
 *    capability a type might not want be DECLARED rather than shown everywhere. Every type
 *    shipped today declares it, which is a judgement about writing rather than an
 *    oversight — a keyword already lives on a section in every kind of project
 *    (`Section.threads`, ADR 0193) and on a marked passage of a source (ADR 0228), so the
 *    thing behind the row exists wherever there is writing, and a video writer reading
 *    four interviews wants the same pass a copywriter does. The table below is what makes
 *    a NEW type decide instead of inheriting: a type that declines writes its reason
 *    here, and a type that does neither fails the build.
 *
 * 2. THE ACTS ARE THE NODE'S AND NEED NO SECOND DECLARATION. Both the rename across the
 *    job and the merge live on a group of this page and nowhere else, so stripping the
 *    node takes both with it.
 */

/** A type that declines the node writes its reason here. Empty is the honest state today. */
const DECLINES_KEYWORDS: readonly { id: string; because: string }[] = [
  { id: 'project.count', because: 'Its page is a question and a pile of examples (ADR 0261), so there is no section to carry a keyword.' },
  { id: 'project.stand-up', because: 'A comic looks for a joke by a word in it, and orders jokes in a set (ADR 0262).' },
]

describe('the Keywords node is declared per project type', () => {
  it('every registered type either declares it or says here why it does not', () => {
    const undeclared = listProjectTypes()
      .filter((type: ProjectType) => !type.rootNodes.includes('keywords'))
      .map((type: ProjectType) => type.id)
      .filter((id: string) => !DECLINES_KEYWORDS.some((row) => row.id === id))
    expect(
      undeclared,
      'a project type that shows no Keywords node must say why in DECLINES_KEYWORDS',
    ).toEqual([])
  })

  it('no stale excuse — a row here for a type that declares the node anyway', () => {
    const stale = DECLINES_KEYWORDS.filter((row) =>
      listProjectTypes().some(
        (type: ProjectType) => type.id === row.id && type.rootNodes.includes('keywords'),
      ),
    ).map((row) => row.id)
    expect(stale).toEqual([])
  })

  it('a type that does not declare it gets no node — and so no merge either (ADR 0229)', () => {
    // The act that changes a keyword in every document of the job, and the merge that is
    // the same act aimed at a keyword the board already carries, live on a group of this
    // page and nowhere else, so their availability is this node's and needs no second
    // declaration (ADR 0222 §7). Strip `keywords` from a shipped type and the tree stops
    // offering the page, which is the only way in.
    const withoutKeywords: ProjectType = {
      ...LONG_VIDEO_PROJECT_TYPE,
      rootNodes: LONG_VIDEO_PROJECT_TYPE.rootNodes.filter((node) => node !== 'keywords'),
    }
    const rows = buildProjectTree({ ...treeInput, projectType: withoutKeywords })
    expect(rows.map((row) => row.label)).not.toContain('Keywords')
    expect(buildProjectTree(treeInput).map((row) => row.label)).toContain('Keywords')
  })

  it('the PLAIN project declares it too, because a section there carries keywords already', () => {
    // The lossless-migration rule (ADR 0023) forbids a node with nothing behind it. The
    // thing behind this one is `Section.threads`, which every document has carried since
    // ADR 0193, so an untyped project on disk gains a reading of what it already holds
    // and nothing on disk is rewritten to give it one.
    const blank = listProjectTypes().find((type: ProjectType) => type.id === 'project.blank')
    expect(blank?.rootNodes).toContain('keywords')
  })

  it('sits beside Names and terms, which is the other list the job keeps about its words', () => {
    // Order is the TYPE's own declaration, not this page's: a row moved here would move
    // in the tree with no code change at all (ADR 0002).
    const labels = buildProjectTree(treeInput).map((row) => row.label)
    expect(labels.indexOf('Keywords')).toBe(labels.indexOf('Names and terms') + 1)
  })
})
