import { describe, expect, it } from 'vitest'
import { withFolder, withOtherLanguage, withPagesIn } from '@katib/core/pageFolders'
import type { Project } from '@katib/core'
import { BLANK_PROJECT_TYPE } from '@katib/packs'
import { buildPhoneProjectScreen } from '@/pages/phone/projectScreenModel'
import { buildProjectTree, DOCUMENTS_ID, folderNodeId, type ProjectTreeInput, type TreeRow } from '../projectTreeModel'
import { narrowTree } from './findPage'

const PAGES = { m: 'الرسالة', ar: 'الصفحة بالعربيّة', w: 'Welcome', o: 'Out for delivery', en: 'English page', a: 'إعلان الأسبوع' }
const start = { id: 'p', title: 'Rawa', documentIds: Object.keys(PAGES), metadata: {} } as unknown as Project
const inFolders = withPagesIn(withFolder(withFolder(start, 'f1', 'Emails'), 'f2', 'Ads'), ['w', 'o'], 'f1')
const both = withOtherLanguage(inFolders, 'ar', 'en', { its: 'ar', others: 'en' })

const input = (project: Project, open = 'm', expanded: readonly string[] = []): ProjectTreeInput => ({
  projectType: BLANK_PROJECT_TYPE,
  documents: project.documentIds.map((id) => ({ id, title: PAGES[id as keyof typeof PAGES], formatLabel: 'Page', formatId: 'article' })),
  project,
  activeDocumentId: open,
  sections: [],
  roleLabels: {},
  cuts: [],
  versionCount: 0,
  materials: [],
  activeMaterialId: null,
  materialUsage: { materials: [], used: 0, unused: 0 },
  expanded: new Set([DOCUMENTS_ID, ...expanded]),
  activeView: null,
  visibleSectionId: null,
  deliverableNodes: [],
  activeDeliverableId: null,
  showsPackaging: false,
  showsReels: false,
  activeDocumentNodeId: null,
})
/** The pages and the folders, each under how deep it stands. */
const shown = (rows: readonly TreeRow[]) =>
  rows.filter(({ action, folder }) => folder !== undefined || action.kind === 'open-document' || action.kind === 'empty').map(({ label, depth }) => `${'-'.repeat(depth)}${label}`)

describe('folders and pairs in the tree (ADR 0259 point 12)', () => {
  it('the folders stand first, closed or open, and hold their own pages', () => {
    expect(shown(buildProjectTree(input(inFolders)))).toEqual(['-Emails', '-Ads', '-الرسالة', '-الصفحة بالعربيّة', '-English page', '-إعلان الأسبوع'])
    const open = buildProjectTree(input(inFolders, 'm', [folderNodeId('f1'), folderNodeId('f2')]))
    expect(shown(open).slice(0, 5)).toEqual(['-Emails', '--Welcome', '--Out for delivery', '-Ads', '--No documents yet'])
    expect(open.find(({ label }) => label === 'Emails')?.count).toBe(2)
  })

  it('two pages in two languages are one row, by the name of the open one, Arabic first', () => {
    const rows = (open: string) => buildProjectTree(input(both, open)).filter(({ pair }) => pair)
    expect(rows('m').map(({ label }) => label)).toEqual([PAGES.ar])
    expect(rows('en').map(({ label, pair }) => [label, ...pair!.map((page) => `${page.in} ${page.id} ${page.open}`)])).toEqual([[PAGES.en, 'ar ar false', 'en en true']])
  })

  it('a phone has each folder as a row with its own list', () => {
    const screen = buildPhoneProjectScreen(input(both))
    expect(screen.documents.map(({ label }) => label)).toEqual(['Emails', 'Ads', PAGES.m, PAGES.ar, PAGES.a])
    expect(screen.lists[folderNodeId('f1')]).toMatchObject({ title: 'Emails', folder: 'f1' })
    expect(screen.lists[folderNodeId('f1')]!.rows.map(({ label }) => label)).toEqual(['Welcome', 'Out for delivery'])
    expect(screen.lists[folderNodeId('f2')]!.empty).toBe('No documents yet')
  })
})

describe('the filter over the tree', () => {
  const found = (typed: string) => shown(narrowTree(input(both), typed))

  it('keeps what has it, in a closed folder too, under the folder', () => {
    expect(found('deliv')).toEqual(['-Emails', '--Out for delivery'])
    expect(found('  WELCOME ')).toEqual(['-Emails', '--Welcome'])
  })
  it('finds Arabic with or without its marks and hamzas, and a pair by either name', () => {
    expect(found('بالعربية')).toEqual([`-${PAGES.ar}`])
    expect(found('اعلان')).toEqual([`-${PAGES.a}`])
    expect(found('english')).toEqual([`-${PAGES.ar}`])
  })
  it('a folder that has it is shown with its pages, and one with none has no line for that', () => {
    expect(found('emai')).toEqual(['-Emails', '--Welcome', '--Out for delivery'])
    expect(found('ads')).toEqual(['-Ads'])
    expect(found('zz')).toEqual([])
  })
  it('no row opens or closes while it is on', () => {
    expect(narrowTree(input(both), 'e').some((row) => 'expandable' in row)).toBe(false)
  })
})
