import { createHash } from 'node:crypto'
import { act, useRef } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import axe from 'axe-core'
import { adAssets, assembleProductionPacket, buildPublishRegistry, publishArchive, selectedPublishItems, type PublishPart, type DocumentRepository, type Project, type ProjectRepository, type StudioDocument } from '@katib/core'
import { AD_MATRIX_PROJECT_TYPE, AD_MATRIX_PUBLISH_RECIPE, formatFor } from '@katib/packs'
import { StudioProvider, useStudio, type StudioValue } from '@/features/session/StudioProvider'
import { exportLabelsFor } from './deliverables/exportLabels'
import { AdVariantMatrix } from './AdVariantMatrix'

let root: Root
let host: HTMLDivElement
let latest: StudioValue
let documents: Map<string, StudioDocument>
let projects: Map<string, Project>
const noop = () => {}

function Probe() {
  latest = useStudio()
  const scrollRef = useRef<HTMLDivElement>(null)
  return latest.activeFormat?.adProfile ? <AdVariantMatrix profile={latest.activeFormat.adProfile}
    scrollRef={scrollRef} registerSection={noop} registerTitleFocus={noop} onSelectSection={noop}
    onRemove={(section) => latest.removeSection(section.id)} /> : null
}

beforeEach(async () => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true
  localStorage.clear()
  documents = new Map()
  projects = new Map()
  const repository: DocumentRepository = {
    list: () => Promise.resolve([...documents.values()].map((doc) => ({ ...doc, wordCount: 0 }))),
    get: (id) => Promise.resolve(structuredClone(documents.get(id))),
    save: (doc) => { documents.set(doc.id, structuredClone(doc)); return Promise.resolve() },
    delete: (id) => { documents.delete(id); return Promise.resolve() },
  }
  const projectRepository: ProjectRepository = {
    list: () => Promise.resolve([...projects.values()]),
    save: (project) => { projects.set(project.id, structuredClone(project)); return Promise.resolve() },
    delete: (id) => { projects.delete(id); return Promise.resolve() },
  }
  host = document.createElement('div')
  document.body.append(host)
  root = createRoot(host)
  act(() => { root.render(<StudioProvider repository={repository} projectRepository={projectRepository}><Probe /></StudioProvider>) })
  await act(async () => { await latest.createProjectOfType(AD_MATRIX_PROJECT_TYPE.id) })
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
  localStorage.clear()
  globalThis.IS_REACT_ACT_ENVIRONMENT = false
})

function field(label: string): HTMLTextAreaElement {
  const node = [...host.querySelectorAll('label')].find((item) => item.textContent === label)
  const input = node?.htmlFor ? host.querySelector<HTMLTextAreaElement>(`[id="${node.htmlFor}"]`) : null
  if (!input) throw new Error(`Missing field ${label}`)
  return input
}
function write(input: HTMLTextAreaElement, text: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(input, text)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}
function click(label: string) {
  const button = [...host.querySelectorAll('button')].find((item) => (item.getAttribute('aria-label') ?? item.textContent) === label)
  if (!button) throw new Error(`Missing button ${label}`)
  act(() => button.click())
}

describe('multi-platform project in the real session provider', () => {
  it('creates all three ads and opens the landing format with the required assets', () => {
    expect([...projects.values()][0]?.metadata?.projectTypeId).toBe(AD_MATRIX_PROJECT_TYPE.id)
    expect([...documents.values()].map((doc) => doc.formatId).sort()).toEqual(AD_MATRIX_PROJECT_TYPE.documents.map((seed) => seed.formatId).sort())
    expect(latest.activeFormat?.id).toBe('format.google-rsa')
    expect(adAssets(latest.activeDocument!, 'ad-headline')).toHaveLength(3)
    expect(adAssets(latest.activeDocument!, 'ad-description')).toHaveLength(2)
  })
  it('edits Arabic copy, pins, undoes and redoes, saves and reopens the same identities', async () => {
    const docId = latest.activeDocument!.id
    const firstId = adAssets(latest.activeDocument!, 'ad-headline')[0]!.id
    write(field('Headline 1'), 'خصم اليوم — Today')
    expect(latest.dirty).toBe(true)
    expect(field('Headline 1').dir).toBe('auto')
    const pin = host.querySelector<HTMLSelectElement>('[aria-label="Headline 1 pin"]')!
    act(() => { pin.value = '2'; pin.dispatchEvent(new Event('change', { bubbles: true })) })
    expect(adAssets(latest.activeDocument!, 'ad-headline')[0]?.adPin).toBe(2)
    act(() => latest.undo())
    expect(adAssets(latest.activeDocument!, 'ad-headline')[0]?.adPin).toBeUndefined()
    expect(field('Headline 1').value).toBe('خصم اليوم — Today')
    act(() => latest.undo())
    expect(field('Headline 1').value).toBe('')
    act(() => latest.redo())
    act(() => latest.redo())
    await act(async () => { await latest.save() })
    act(() => latest.closeDocument())
    await act(async () => { await latest.openDocument(docId) })
    expect(adAssets(latest.activeDocument!, 'ad-headline')[0]).toMatchObject({ id: firstId, body: 'خصم اليوم — Today', adPin: 2 })
    expect(field('Headline 1').value).toBe('خصم اليوم — Today')
  })
  it('adds and removes assets reversibly while keeping authored text', () => {
    click('Add headline')
    write(field('Headline 4'), 'Fourth option')
    const id = adAssets(latest.activeDocument!, 'ad-headline')[3]!.id
    click('Remove Headline 4')
    expect(adAssets(latest.activeDocument!, 'ad-headline')).toHaveLength(3)
    act(() => latest.undo())
    expect(adAssets(latest.activeDocument!, 'ad-headline')[3]).toMatchObject({ id, body: 'Fourth option' })
  })
  it('gives Meta its own fields without search pins, a fabricated cap or a placement preview', async () => {
    const meta = [...documents.values()].find((doc) => doc.formatId === 'format.meta-ad')!
    await act(async () => { await latest.openDocument(meta.id) })
    write(field('Primary text 1'), 'a'.repeat(600))
    expect(field('Primary text 1').value).toHaveLength(600)
    expect(host.querySelector('select')).toBeNull()
    expect(host.textContent).not.toContain('Search ad preview')
    expect(host.textContent).not.toContain('exceeds')
    expect(host.textContent).toContain('Placement limits')
  })
  it('assembles all three platform copy packets and the downloadable archive without working notes', async () => {
    const recipe = AD_MATRIX_PUBLISH_RECIPE
    const generatedAt = '2026-09-05T00:00:00Z'
    const sha256 = (value: string) => Promise.resolve(createHash('sha256').update(value).digest('hex'))
    const parts: PublishPart[] = []
    for (const stored of documents.values()) {
      const doc = { ...stored, notes: 'PRIVATE WORKING NOTE', sections: stored.sections.map((section) => ({ ...section, body: section.role === 'ad-headline' ? 'Authored ad copy' : section.body })) }
      const format = formatFor(doc.formatId)
      const context = { document: doc, format, labels: exportLabelsFor(null), chapterClock: { speakingWpm: 150 }, briefFields: [] }
      const options = { recipe, context, selection: new Set(['copy']) }
      const result = await assembleProductionPacket({ document: doc, format, definitionId: recipe.id, registry: buildPublishRegistry(options), generatedAt, sha256 })
      expect(result.issues.filter((issue) => issue.severity === 'error')).toEqual([])
      if (!result.packet) throw new Error('No ad packet')
      expect(result.packet.artifacts.map((artifact) => artifact.id).sort()).toEqual(['publish.ads.copy', 'publish.ads.json'])
      for (const artifact of result.packet.artifacts) expect(artifact.content).not.toContain('PRIVATE')
      parts.push({ documentTitle: doc.title, packet: result.packet, items: selectedPublishItems(options) })
    }
    const archive = await publishArchive({ recipe, parts, projectTitle: 'Ad matrix', generatedAt, sha256 })
    expect(archive.paths.filter((path) => path.endsWith('ad-draft.json'))).toHaveLength(3)
    expect(archive.paths.filter((path) => path.endsWith('ad-copy.md'))).toHaveLength(3)
    expect(archive.bytes.length).toBeGreaterThan(1000)
  })
  it('has named fields and controls without axe violations in the DOM harness', async () => {
    const result = await axe.run(host, { rules: { 'color-contrast': { enabled: false } } })
    expect(result.violations.map((violation) => `${violation.id}: ${violation.description}`)).toEqual([])
  })
})
