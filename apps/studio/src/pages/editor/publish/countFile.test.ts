/** The count a piece rests on, in its folder (ADR 0261). */
import { describe, expect, it } from 'vitest'
import type { MaterialItem } from '@katib/core'
import { fetchTypeData, wholePublishRecipe, projectTypeFor, publishRecipeFor } from '@katib/packs'
import { withCount, withCountFile } from './countFile'

const proof = (id: string, body: string): MaterialItem => ({ id, title: 't', body, sources: [], proof: 'q' })
const LANGUAGE = { code: 'en', dir: 'ltr' } as const

await fetchTypeData(['project.campaign', 'project.podcast'])
const TYPES = ['project.long-video', 'project.campaign', 'project.podcast'].map((id) => projectTypeFor(id))

describe('the page of what was counted', () => {
  it.each(TYPES.map(({ id, publishRecipeId }) => [id, wholePublishRecipe(publishRecipeId!)!] as const))('is one more row of %s, in a folder it has', (_id, recipe) => {
    const items = withCount(recipe, false).items
    const row = items.find(({ id }) => id === 'count')
    expect(items).toHaveLength(recipe.items.length + 1)
    expect(recipe.items.map(({ folder }) => folder)).toContain(row!.folder)
    // The folders stay whole: a row between two others is of their folder.
    const folders = items.map(({ folder }) => folder)
    expect(folders.filter((folder, at) => folder !== folders[at - 1])).toHaveLength(new Set(recipe.items.map(({ folder }) => folder)).size)
    expect(withCount(publishRecipeFor(recipe, 'ar'), true).items.find(({ id }) => id === 'count')!.label).toMatch(/[\u0600-\u06ff]/)
  })

  it('has each count once, beside what the type makes', () => {
    const made = withCountFile({ files: { own: 'x' } }, [proof('1', 'One?'), proof('2', 'One?'), proof('3', 'Two?')], 'Rent', LANGUAGE)
    expect(made.files.own).toBe('x')
    const page = Object.entries(made.files).find(([id]) => id !== 'own')![1] as string
    expect(page.match(/One\?/g)).toHaveLength(1)
    expect(page).toContain('Two?')
  })
})
