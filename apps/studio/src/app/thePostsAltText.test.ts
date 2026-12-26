import { describe, expect, it } from 'vitest'
import { publishPreflight, type PublishContext, type StudioDocument } from '@katib/core'
import { findFormat } from '@katib/packs'
import { CAMPAIGN_PUBLISH_RECIPE } from '@katib/packs/campaign'

/** Hand off names a post with a picture and no alt text (ADR 0258 point 10), and no other. */
const said = (formatId: string, parts: readonly (readonly [string, string])[]) => {
  const format = findFormat(formatId)!
  const document = { id: 'p', projectId: 'c', title: 'A post', formatId, status: 'draft', notes: '', createdAt: '', updatedAt: '', sections: parts.map(([role, body], at) => ({ id: `${at}`, role, title: '', body })) } as unknown as StudioDocument
  const context = { document, format, labels: {}, briefFields: [], chapterClock: { opts: { pauseSec: 0 } } } as unknown as PublishContext
  return publishPreflight({ recipe: CAMPAIGN_PUBLISH_RECIPE, context, selection: new Set(['copy']), document, format })
    .findings.map(({ message }) => message)
    .filter((message) => message.includes('Alt text'))
}

describe('a picture and its alt text', () => {
  it('names the post whose picture has none', () => {
    expect(said('format.instagram-post', [['caption', 'Nine riyals'], ['picture', 'A bag.']])).toEqual(['There is no “Alt text” section.'])
  })
  it('names an alt text begun and not written', () => {
    expect(said('format.instagram-post', [['caption', 'Nine riyals'], ['picture', 'A bag.'], ['alt-text', ' ']])).toEqual(['“Alt text” has nothing written in it.'])
  })
  it('says nothing of a post with no picture, or of one with both', () => {
    expect(said('format.instagram-post', [['caption', 'Nine riyals']])).toEqual([])
    expect(said('format.instagram-post', [['caption', 'Nine riyals'], ['picture', ' ']])).toEqual([])
    expect(said('format.instagram-post', [['caption', 'Nine riyals'], ['picture', 'A bag.'], ['alt-text', 'A bag on a counter.']])).toEqual([])
  })
  it('says nothing where the platform takes none', () => {
    expect(said('format.tiktok-video', [['seen', 'A tray.'], ['caption', 'Four in the morning']])).toEqual([])
  })
})
