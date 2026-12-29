/** What somebody with some of a project's pages is refused in the studio, and the type as they have it
 *  (ADR 0259 point 10). The server's own wall is read from the network in `apps/share`. */
import { describe, expect, it } from 'vitest'
import { createProject, type DocumentSummary } from '@katib/core'
import { BLANK_PROJECT_TYPE, LATE_TYPES, LONG_VIDEO_PROJECT_TYPE } from '@katib/packs'
import { theirPages } from './refusals'

const WHY = 'You can change only the pages you see.'
const limit = theirPages((id) => id === 'the-projects')

describe('what is the project’s', () => {
  it('is not theirs by any command, and their own page is', () => {
    for (const id of ['file.addDocument', 'file.sendPage', 'file.publish', 'file.delete', 'document.setAside', 'edit.addToTerms', 'edit.promoteShort', 'type.new', 'type.keep.fact', 'type.document.move', 'type.project.ads', 'on.terms', 'on.type.facts', 'on.type.calendar']) expect(limit(id), id).toBe(WHY)
    for (const id of ['file.rename', 'file.save', 'file.share', 'edit.addSection', 'edit.addComment', 'edit.addTake', 'edit.removeMaterial', 'file.versionHistory', 'on.type.find', 'on.type.catch-up', 'on.document', 'on.null']) expect(limit(id), id).toBeNull()
    expect(limit()).toBe(WHY)
  })
  it('is a material the project keeps, and not one of their pages’', () => {
    expect(limit('edit.removeMaterial', 'the-projects')).toBe(WHY)
    expect(limit('edit.removeMaterial', 'the-pages')).toBeNull()
  })
})

describe('the project’s type as they have it', async () => {
  const types = [BLANK_PROJECT_TYPE, LONG_VIDEO_PROJECT_TYPE, ...(await Promise.all(LATE_TYPES.map((late) => late.fetch()))).map(({ TYPE_DATA }) => TYPE_DATA.type)]
  const project = createProject({ id: 'p', now: '', title: 'Rawa' })
  const page = (formatId: string) => ({ id: formatId, projectId: 'p', formatId }) as DocumentSummary
  it('has no Brief, no order, no hand-off, and no list with nothing in it', () => {
    expect(types.length).toBeGreaterThan(3)
    for (const type of types) {
      const seen = limit.type(type, project, [])
      expect(seen.handsOff, type.id).toBe(false)
      expect(seen.rootNodes, type.id).toEqual(type.rootNodes.filter((node) => typeof node === 'string' && !['brief', 'sequence', 'facts', 'terms'].includes(node)))
      expect(seen.opensOn, type.id).toBeUndefined()
    }
  })
  it('has the lists of the pages it has, and Facts where there are any', () => {
    for (const type of types)
      for (const node of type.rootNodes)
        if (typeof node !== 'string' && node.formatIds.length > 0) expect(limit.type(type, project, [page(node.formatIds[0]!)]).rootNodes, `${type.id} ${node.formatIds[0]}`).toContain(node)
    // Ads reads the pages of others, and says what came back of them, which is the project's.
    const ads = types.flatMap(({ rootNodes }) => rootNodes).filter((node) => typeof node !== 'string' && node.formatIds.length === 0) as { id: string; reads?: readonly string[] }[]
    expect(ads.map(({ id }) => id)).toEqual(['ads'])
    const campaign = types.find(({ rootNodes }) => rootNodes.includes('facts'))!
    expect(limit.type(campaign, { ...project, facts: [{ id: 'price', createdAt: '' }] }, []).rootNodes).toContain('facts')
    expect(limit.type(campaign, project, [page(ads[0]!.reads![0]!)]).rootNodes).not.toContain(ads[0])
  })
})
