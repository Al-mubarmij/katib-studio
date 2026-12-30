import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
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
  it('every kind of post has a feed', () => {
    expect(POST_FORMATS.filter((format) => !previewFrameFor(format)?.post).map(({ label }) => label)).toEqual([])
    // A frame names parts its kinds have.
    for (const { id, post } of CAMPAIGN_FRAMES.filter(({ kind }) => kind === 'post')) {
      const roles = POST_FORMATS.filter(({ previewLenses }) => previewLenses[0] === id).flatMap(({ structureTemplate }) => structureTemplate.map(({ role }) => role))
      expect(roles, id).toEqual(expect.arrayContaining([...post!.words, ...(post!.film ? [post!.film.on, ...(post!.film.tap ? [post!.film.tap] : [])] : [])]))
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

  it('is cut after words, and not at the empty line below them', () => {
    // Each line 20px high, in a box as tall as the lines it keeps.
    const kept = (element: Element) => 20 * Number((element as HTMLElement).style.getPropertyValue('--lines'))
    const spies = [
      vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockImplementation(function (this: Element) { return 20 * this.children.length }),
      vi.spyOn(Element.prototype, 'clientHeight', 'get').mockImplementation(function (this: Element) { return kept(this) }),
      vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) { return { bottom: this.tagName === 'P' ? 20 * ([...this.parentElement!.children].indexOf(this) + 1) : kept(this) } as DOMRect }),
    ]
    const lines = (words: string) => { draw('format.instagram-post', [['caption', words]]); return host.querySelector<HTMLElement>('.feed-words')!.style.getPropertyValue('--lines') }
    const fold = Number(lines(Array(9).fill('كلمة').join('\n')))
    const words = Array(fold - 1).fill('كلمة').join('\n')
    expect(lines(`${words}\n\nالمزيد من الكلام\nوالمزيد`)).toBe(String(fold - 1))
    expect(host.querySelector('.feed-more')!.textContent).toBe('more')
    for (const spy of spies) spy.mockRestore()
  })

  it('says nothing is written where nothing is', () => {
    draw('format.instagram-post', [['caption', '  ']])
    expect(text().textContent).toBe('Nothing written yet')
  })
})
