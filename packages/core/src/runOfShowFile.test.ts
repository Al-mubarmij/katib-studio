import { describe, expect, it } from 'vitest'
import type { Section, StudioDocument } from './document'
import { manuscriptBlocks } from './export'
import { partTitle, runOfShowCsv, runOfShowHtml } from './runOfShowFile'
import { toAutocue, toMarkdown, toPlainText } from './textExports'
import type { Format } from './types'

const NOW = '2026-12-25T00:00:00.000Z'
const EPISODE = {
  id: 'episode',
  timelineLanes: ['held-beats'],
  partsInLanguage: true,
  structureTemplate: [
    { role: 'intro', label: 'Intro', labels: { ar: 'المقدمة' }, said: 'read' },
    { role: 'topic', label: 'Topic', labels: { ar: 'محور' }, said: 'notes' },
    { role: 'break', label: 'Break', labels: { ar: 'فاصل' }, said: 'read', lengthApart: true },
    { role: 'sponsor', label: 'Sponsor read', said: 'read', mustSay: true },
  ],
} as unknown as Format
const part = (id: string, role: string, more: Partial<Section> = {}): Section => ({ id, role, title: '', body: '', ...more })
const show = (sections: Section[], more: Partial<StudioDocument> = {}): StudioDocument => ({ id: 'doc', title: 'The bakery that never closed', formatId: 'episode', status: 'draft', createdAt: NOW, updatedAt: NOW, target: { minutes: 20 }, sections, ...more })
const EPISODE_DOC = show(
  [
    part('a', 'intro', { title: 'Intro', body: 'Good evening.', plannedSeconds: 45 }),
    part('b', 'topic', { title: 'The oven, "at night"', plannedSeconds: 540 }),
    part('c', 'break', { plannedSeconds: 98, soundCue: 'Theme, ten seconds, then under' }),
    part('d', 'sponsor', { title: 'Rihla Olive Oil', body: 'This episode is sponsored by Rihla.', plannedSeconds: 60 }),
    part('e', 'topic', { title: 'One last question', plannedSeconds: 600, cutRank: 1 }),
    part('f', 'topic', { title: 'The branch' }),
  ],
  { promises: [{ id: 'p', setupSectionId: 'c', setupText: 'After this', payoffSectionId: 'e', createdAt: NOW }] },
)
const from = (document = EPISODE_DOC) => ({ document, format: EPISODE })
/** The CSV's rows, each cell without the quotes round it. */
const rowsOf = (document: StudioDocument) =>
  runOfShowCsv(from(document)).replace('\uFEFF', '').trim().split(/\r?\n/).map((row) => row.slice(1, -1).split('","'))

describe('the run of show’s files (ADR 0238 P-3c)', () => {
  it('are the table on the screen: its starts, its parts with their jobs, its lengths and what goes first', () => {
    expect(rowsOf(EPISODE_DOC)).toEqual([
      ['Starts', 'Part', 'Sound cue', 'Said', 'Length', 'Must start by', 'Promises', 'Cut first'],
      ['0:00', 'Intro', '', 'Word for word', '0:45', '', '', ''],
      ['0:45', 'The oven, ""at night""', '', 'From notes', '9:00', '', '', ''],
      ['9:45', 'Break', 'Theme, ten seconds, then under', 'Word for word', '1:38', '7:22', 'Setup', ''],
      ['11:23', 'Sponsor read · Rihla Olive Oil', '', 'Word for word', '1:00', '9:00', '', ''],
      ['12:23', 'One last question', '', 'From notes', '10:00', '10:00', 'Payoff', '1'],
      ['22:23', 'The branch', '', 'From notes', '', '20:00', '', ''],
    ])
  })

  it('leave out a column nothing is in', () => {
    const plain = show([part('a', 'intro', { title: 'Intro', plannedSeconds: 45 })], { target: undefined })
    expect(rowsOf(plain)[0]).toEqual(['Starts', 'Part', 'Said', 'Length'])
  })

  it('print the end, the target and by how much it is over, over the table', () => {
    const page = runOfShowHtml(from())
    expect(page).toContain('Planned end 22:23 · Target 20:00 · Over by 2:23 · 1 with no length')
    expect(page).toContain('<title>The bakery that never closed — Run of show</title>')
  })

  it('read from the right in Arabic, its columns, its digits and a part’s job in Arabic', () => {
    const page = runOfShowHtml({ ...from(), language: { code: 'ar', dir: 'rtl' } })
    expect(page).toMatch(/<html lang="ar" dir="rtl">/)
    expect(page).toContain('<th scope="col">تبدأ قبل</th>')
    expect(page).toMatch(/النهاية المتوقعة [٠-٩:]+/)
    expect(page).not.toMatch(/Must start by|Planned end/)
    expect(page).toContain('فاصل')
  })

  it('are not made for a page that has no run of show', () => {
    const video = { ...EPISODE, structureTemplate: [{ role: 'hook', label: 'Hook' }] } as unknown as Format
    expect(runOfShowCsv({ document: EPISODE_DOC, format: video })).toBe('')
    expect(runOfShowHtml({ document: EPISODE_DOC, format: null })).toBe('')
  })
})

describe('a part in the script’s files', () => {
  const titled = { sectionTitle: (section: Section) => partTitle(section, EPISODE) }

  it('has what is heard as it starts under its heading, in brackets', () => {
    const cue = '[Theme, ten seconds, then under]'
    expect(toAutocue(EPISODE_DOC, titled)).toContain(`[Break]\n${cue}`)
    expect(toMarkdown(EPISODE_DOC, titled)).toContain(`## Break\n\n${cue}`)
    expect(toPlainText(EPISODE_DOC)).toContain(cue)
    expect(manuscriptBlocks(EPISODE_DOC).filter(({ text }) => text === cue)).toHaveLength(1)
  })

  it('has its job’s name where nobody titled it, so a break is never lost', () => {
    expect(partTitle(part('x', 'break'), EPISODE)).toBe('Break')
    expect(partTitle(part('x', 'break'), EPISODE, { code: 'ar', dir: 'rtl' })).toBe('فاصل')
    expect(partTitle(part('x', 'break', { title: 'After the oven' }), EPISODE)).toBe('After the oven')
  })

  it('is written as it was where nothing of the kind is set', () => {
    const plain = show([part('a', 'intro', { title: 'Intro', body: 'Good evening.' })])
    expect(toAutocue(plain)).toBe('[Intro]\nGood evening.\n')
  })
})
