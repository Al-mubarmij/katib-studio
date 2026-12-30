/** What the window of a link says is still in square brackets (ADR 0259 point 9). */
import { expect, it } from 'vitest'
import type { Project, StudioDocument } from '@katib/core'
import { saidInBrackets } from './inBrackets'

const of = (projectTypeId: string) => ({ id: 'p', metadata: { projectTypeId } }) as unknown as Project
const page = (title: string, ...bodies: string[]) => ({ id: title, title, formatId: 'format.landing-page', sections: bodies.map((body, at) => ({ id: `${at}`, title: '', body })) }) as unknown as StudioDocument
const read = (said: string) => said.replace(/[\u2066-\u2069]/g, '')

it('names each page with its words, once, and says nothing of a page with none', () => {
  const pages = [page('Home', 'It is [price].', '«[السعر]», and [price] again.'), page('Email', 'Order (now).')]
  expect(read(saidInBrackets(pages, of('project.campaign')))).toBe('“Home” still has “[price]”, “[السعر]” in it.')
  expect(saidInBrackets([pages[1]!], of('project.campaign'))).toBe('')
})

it('says nothing in a video, whose cues stand in brackets', () => {
  expect(saidInBrackets([page('Script', '[SFX] Go.')], of('project.youtube-video'))).toBe('')
})
