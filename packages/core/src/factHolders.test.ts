import { describe, expect, it } from 'vitest'
import { holdersOfFact } from './factHolders'
import { outPage, withHandOver } from './handOver'
import type { Project } from './project'
import { newFact, sayFact } from './projectFacts'

const base: Project = { id: 'p', title: 'Rawa', documentIds: ['home'], createdAt: '', updatedAt: '' } as unknown as Project
const give = (project: Project, who: string, at: string, words: string, arabic?: string) =>
  withHandOver(project, { id: `${who}${at}`, at, for: who, items: [], language: 'en' }, [outPage('home', 'Home', 'en', [{ id: 's', label: 'Hero', words, ...(arabic && { in: { ar: arabic } }) }])])
const price = newFact('89 riyals', 'en', { id: 'price', now: '2026-03-01T00:00:00Z', wordingId: 'w1' })
const now = sayFact(price, 'en', '92 riyals', { id: 'w2', now: '2026-03-11T00:00:00Z' })

describe('who still holds a fact as it was', () => {
  it('counts the places of the pages each was last given, in both languages', () => {
    const project = give(give(base, 'Sara', '2026-03-10T09:00:00Z', 'From 89 riyals.\n89 riyals a kilo.', 'من ٨٩ ريالًا'), 'Reem', '2026-03-12T09:00:00Z', 'From 92 riyals.')
    expect(holdersOfFact(project, now, [now])).toEqual([{ who: 'Sara', at: '2026-03-10T09:00:00Z', places: 3 }])
  })
  it('says nothing of whoever was given the corrected page since, or before it was ever another', () => {
    const held = give(base, 'Sara', '2026-03-10T09:00:00Z', 'From 89 riyals.')
    expect(holdersOfFact(held, price, [price])).toEqual([])
    expect(holdersOfFact(give(held, 'Sara', '2026-03-12T09:00:00Z', 'From 92 riyals.'), now, [now])).toEqual([])
  })
  it('counts every place of one somebody ruled against', () => {
    const project = give(base, '', '2026-03-10T09:00:00Z', 'From 89 riyals.')
    expect(holdersOfFact(project, { ...price, state: 'overruled' }, [price])).toEqual([{ who: '', at: '2026-03-10T09:00:00Z', places: 1 }])
  })
})
