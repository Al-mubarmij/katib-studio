/**
 * What a document made from another starts with (ADR 0038, ADR 0258 point 6): a page made from
 * a Message starts empty, under the pillar it was started from; a script's keep its words.
 */
import { describe, expect, it } from 'vitest'
import { createProject, repurposeTargetsFor, withProjectType, type StudioDocument } from '@katib/core'
import { fetchTypeData, formatFor, listFormats } from '@katib/packs'
import { documentFrom } from './madeFromDocument'

await fetchTypeData(['campaign'])

const NOW = '2026-12-26T09:00:00.000Z'
const written = (id: string, role: string, title: string, body: string) => ({ id, role, title, body })
const source = (formatId: string, sections: StudioDocument['sections']): StudioDocument => ({
  id: 'source',
  title: 'The source',
  formatId,
  status: 'draft',
  sections,
  projectId: 'job',
  createdAt: NOW,
  updatedAt: NOW,
})
const message = source('format.message', [
  written('m1', 'proposition', 'Proposition', 'Rent the tools, not the shed.'),
  written('m2', 'pillar', 'Nothing to store', 'The garage stays empty.'),
  written('m3', 'pillar', '', 'Not named yet.'),
  written('m4', 'proof', 'The trial', 'Nine thousand members.'),
])
const campaign = withProjectType(createProject({ id: 'job', now: NOW, title: 'Shed' }), 'campaign')
const made = (from: StudioDocument, targetId: string, sectionId: string | null = null) =>
  documentFrom(from, formatFor(targetId), sectionId, undefined, { project: campaign, siblingTitles: [], now: NOW })

describe('a page made from the Message', () => {
  const targets = repurposeTargetsFor(formatFor('format.message'), listFormats())

  it('is every Format the Message is made into', () => {
    expect(targets.length).toBeGreaterThanOrEqual(10)
  })

  it.each(targets.map(({ id }) => id))('%s starts empty, with its own parts and the pillar it was started from', (id) => {
    const page = made(message, id, 'm2')
    const seeded = formatFor(id).structureTemplate.filter((slot) => slot.seed !== false)
    expect(page.sections.map((section) => section.role)).toEqual(seeded.map((slot) => slot.role))
    for (const section of page.sections) {
      expect(section.body).toBe('')
      expect(section.threads).toEqual(['Nothing to store'])
    }
    expect(page.sectionLinks).toBeUndefined()
    expect(page.projectId).toBe('job')
  })

  it('carries no pillar when it was started from another part, or from a pillar with no name', () => {
    for (const from of ['m1', 'm3', 'm4', null]) {
      expect(made(message, 'format.article', from).sections.every((section) => section.threads === undefined && section.body === '')).toBe(true)
    }
  })
})

it('a script’s newsletter keeps the script’s words', () => {
  const script = source('format.long-video', [written('s1', 'hook', 'Hook', 'It was not the reactor.')])
  const page = made(script, 'format.newsletter')
  expect(page.sections.some((section) => section.body === 'It was not the reactor.')).toBe(true)
  expect(Object.keys(page.sectionLinks ?? {})).toHaveLength(1)
})
