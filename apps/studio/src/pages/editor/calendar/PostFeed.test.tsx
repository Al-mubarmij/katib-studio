import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { StudioDocument } from '@katib/core'
import { findFormat, previewFrameFor } from '@katib/packs'
import { CAMPAIGN_FRAMES, POST_FORMATS } from '@katib/packs/posts'
import { expectAxeClean } from '@/testA11y'
import { PostFeed } from './PostFeed'

/** A POST AS ITS FEED DRAWS IT (ADR 0258). What the browser folds is `e2e/captions.spec.ts`'s. */
let host: HTMLDivElement
let root: Root
beforeEach(() => {
  host = document.body.appendChild(document.createElement('div'))
  root = createRoot(host)
})
afterEach(() => {
  act(() => root.unmount())
  host.remove()
})

const draw = (formatId: string, parts: readonly (readonly [string, string])[]) => {
  const frame = previewFrameFor(findFormat(formatId)!)!
  const post = { id: 'p', title: '', formatId, sections: parts.map(([role, body], at) => ({ id: `${at}`, role, title: '', body })) } as unknown as StudioDocument
  act(() => root.render(<PostFeed document={post} frame={{ ...frame, post: frame.post! }} />))
}
const text = () => host.querySelector('.feed-text')!

describe('a post in its feed', () => {
  it('every kind of post with a caption has a feed, and Stories have none', () => {
    const drawn = POST_FORMATS.filter((format) => previewFrameFor(format)?.post).map(({ label }) => label)
    expect(POST_FORMATS.map(({ label }) => label).filter((label) => !drawn.includes(label))).toEqual(['Instagram · Stories', 'Snapchat · Stories'])
    // A frame names parts its kinds have.
    for (const { id, post } of CAMPAIGN_FRAMES.filter(({ kind }) => kind === 'post')) {
      const roles = POST_FORMATS.filter(({ previewLenses }) => previewLenses[0] === id).flatMap(({ structureTemplate }) => structureTemplate.map(({ role }) => role))
      expect(roles, id).toEqual(expect.arrayContaining([...post!.words]))
    }
  })

  it('stands on the side its words begin, whatever word opens them', () => {
    for (const [words, side] of [['قهوة الصباح جاهزة', 'rtl'], ['Rawa تفتح أبوابها في حي الملقا', 'rtl'], ['9 ريالات للكوب كل يوم', 'rtl'], ['The first cup', 'ltr'], ['«قهوة الصباح» is what our first customer called it', 'ltr']] as const) {
      draw('format.instagram-post', [['caption', words]])
      expect(text().getAttribute('dir'), words).toBe(side)
    }
  })

  it('X has a plate only with a picture, and a thread is its posts one under another', async () => {
    draw('format.x-post', [['words', 'Words alone.']])
    expect(host.querySelector('.feed-plate')).toBeNull()
    draw('format.x-post', [['words', 'With one.'], ['picture', 'A bag.']])
    expect(host.querySelector('.feed-plate__shows')!.textContent).toBe('A bag.')
    draw('format.x-thread', [['hook', 'One 🎉'], ['point', ''], ['cta', 'Two rawa.sa/open']])
    expect([...host.querySelectorAll('.feed-room')].map((room) => room.textContent)).toEqual(['274 characters left of 280.', '253 characters left of 280.'])
    await expectAxeClean(host)
  })

  it('says nothing is written where nothing is', () => {
    draw('format.tiktok-video', [['caption', '  ']])
    expect(text().textContent).toBe('Nothing written yet')
  })
})
