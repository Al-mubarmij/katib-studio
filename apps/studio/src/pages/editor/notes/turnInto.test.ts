/** A NOTE TURNED INTO EACH KIND OF POST AND BACK (ADR 0262), on the packs' own Formats. */
import { describe, expect, it } from 'vitest'
import { captureDurableTextRange, createDocument, type Section, type StudioDocument } from '@katib/core'
import { inOrder, turnInto } from '@katib/core/turnInto'
import { NOTE_FORMAT } from '@katib/packs/notebook'
import { POST_FORMATS } from '@katib/packs/posts'

const ONE = 'Every flat I’ve rented had one drawer nobody could explain.'
const TWO = 'تعلّمت القيادة وعمري ٣٤.\nسطر ثانٍ.'
const THREE = 'The third was painted shut.'
const BODY = [ONE, TWO, THREE].join('\n\n')

let count = 0
const stamp = { mintId: () => `id-${(count += 1)}`, language: null }
const made = (sections: Section[]): StudioDocument => ({ ...createDocument(NOTE_FORMAT), title: 'x', sections })
const note = (body = BODY, more: Partial<Section> = {}) => made([{ id: 'a', title: '', body, ...more }])
const format = (id: string) => [NOTE_FORMAT, ...POST_FORMATS].find((one) => one.id === `format.${id}`)!
const written = (doc: StudioDocument) => doc.sections.filter(({ body }) => body.trim()).map(({ role, body }) => [role, body])
const wordsOf = (doc: StudioDocument) => doc.sections.map(({ body }) => body).filter(Boolean).join('\n\n')

describe('a note becomes a post', () => {
  it.each(POST_FORMATS.map((to) => [to.id, to] as const))('%s holds every word, and the note is back as it was', (_id, to) => {
    const post = turnInto(note(), NOTE_FORMAT, to, stamp)
    expect(post.formatId).toBe(to.id)
    expect(wordsOf(post)).toBe(BODY)
    expect(post.sections.every(({ role }) => to.structureTemplate.some((slot) => slot.role === role))).toBe(true)
    const back = turnInto(post, to, NOTE_FORMAT, stamp)
    expect(back.sections).toHaveLength(1)
    expect(back.sections[0]).toMatchObject({ title: '', body: BODY })
    expect(back.sections[0]!.role).toBeUndefined()
  })

  it('a thread is a post to a paragraph, the first its hook', () => {
    const thread = turnInto(note(), NOTE_FORMAT, format('x-thread'), stamp)
    expect(written(thread)).toEqual([['hook', ONE], ['point', TWO], ['point', THREE]])
    expect(thread.sections.map(({ title }) => title)).toEqual(['', '', ''])
    expect(thread.sections[0]!.id).toBe('a')
  })

  it('a film has the words under Said, a shot to a paragraph, and a caption', () => {
    const film = turnInto(note(), NOTE_FORMAT, format('tiktok-video'), stamp)
    expect(film.sections.map(({ role }) => role)).toEqual([...[1, 2, 3].flatMap(() => ['seen', 'on-screen', 'said']), 'caption'])
    expect(written(film)).toEqual([['said', ONE], ['said', TWO], ['said', THREE]])
  })

  it('the parts are called as the language has them, where they have a name', () => {
    const film = turnInto(note(), NOTE_FORMAT, format('instagram-reel'), { ...stamp, language: 'ar' })
    expect(film.sections.at(-1)!.title).toBe('الكابشن')
    expect(film.sections[2]!.title).toBe('ما يُقال')
  })

  it('an empty note has the parts a new one starts with', () => {
    for (const to of POST_FORMATS) {
      const post = turnInto(note(''), NOTE_FORMAT, to, stamp)
      expect(post.sections.length, to.id).toBeGreaterThan(0)
      expect(new Set(post.sections.map(({ role }) => role)).has(to.plainWords!.first ?? to.plainWords!.role), to.id).toBe(true)
      expect(turnInto(post, to, NOTE_FORMAT, stamp).sections, to.id).toHaveLength(1)
    }
  })

  it('blank lines between paragraphs make no empty post', () => {
    expect(written(turnInto(note(`${ONE}\n\n\n\n${THREE}\n\n`), NOTE_FORMAT, format('x-thread'), stamp)).map(([, body]) => body!.trim())).toEqual([ONE, THREE])
  })

  it('a heading the writer put in the note is a line of it', () => {
    const doc = made([{ id: 'a', title: '', body: ONE }, { id: 'b', title: 'The second flat', body: THREE }])
    expect(wordsOf(turnInto(doc, NOTE_FORMAT, format('x-post'), stamp))).toBe([ONE, 'The second flat', THREE].join('\n\n'))
  })
})

describe('a post becomes another kind', () => {
  const caption = { id: 'c', role: 'caption', title: 'Caption', body: 'Link in bio.' }
  it('keeps the parts both have as they are', () => {
    const reel = turnInto(note(), NOTE_FORMAT, format('instagram-reel'), stamp)
    const tiktok = turnInto(reel, format('instagram-reel'), format('tiktok-video'), stamp)
    expect(tiktok.sections).toEqual(reel.sections)
  })
  it('puts words it has no part for with the ones it has, in their order', () => {
    const carousel = { ...made([{ id: 's', role: 'slide', title: 'Slide', body: ONE }, { id: 't', role: 'slide', title: 'Slide', body: THREE }, caption]), formatId: 'format.instagram-carousel' }
    const post = turnInto(carousel, format('instagram-carousel'), format('instagram-post'), stamp)
    expect(written(post)).toEqual([['caption', [ONE, THREE, 'Link in bio.'].join('\n\n')]])
    expect(post.sections[0]!.title).toBe('Caption')
    const after = { ...carousel, sections: [caption, ...carousel.sections.slice(0, 2)] }
    expect(written(turnInto(after, format('instagram-carousel'), format('instagram-post'), stamp))).toEqual([['caption', ['Link in bio.', ONE, THREE].join('\n\n')]])
  })
  it('a picture and its alt text go from platform to platform', () => {
    const post = { ...made([{ ...caption }, { id: 'p', role: 'alt-text', title: 'Alt text', body: 'A drawer.' }]), formatId: 'format.instagram-post' }
    expect(written(turnInto(post, format('instagram-post'), format('x-post'), stamp))).toEqual([['words', 'Link in bio.'], ['alt-text', 'A drawer.']])
  })
})

it('marks and comments go with their words, there and back', () => {
  const at = BODY.indexOf('painted')
  const anchor = captureDurableTextRange(BODY, at, at + 7, 'r')!
  const across = captureDurableTextRange(BODY, ONE.length - 8, ONE.length + 10, 'q')!
  let doc = note(BODY, { marks: [{ kind: 'bold', start: at, end: at + 7 }] as Section['marks'] })
  doc = { ...doc, comments: [anchor, across].map((one, index) => ({ id: `n${index}`, anchor: { ...one, sectionId: 'a' }, body: 'why?', createdAt: '2026-12-28T00:00:00.000Z' })) as unknown as StudioDocument['comments'] }
  const thread = turnInto(doc, NOTE_FORMAT, format('x-thread'), stamp)
  const third = thread.sections[2]!
  expect(thread.comments![0]!.anchor).toMatchObject({ sectionId: third.id, state: 'attached', quote: 'painted', start: THREE.indexOf('painted') })
  expect(third.marks).toEqual([{ kind: 'bold', start: THREE.indexOf('painted'), end: THREE.indexOf('painted') + 7 }])
  // A comment on words the cut goes through waits for them.
  expect(thread.comments![1]!.anchor.state).toBe('detached')
  const back = turnInto(thread, format('x-thread'), NOTE_FORMAT, stamp)
  expect(back.sections[0]!.marks).toEqual(doc.sections[0]!.marks)
  expect(back.comments!.map(({ anchor: { state, start } }) => [state, start])).toEqual([['attached', at], ['attached', ONE.length - 8]])
})

it('the first post has the first one’s role wherever it came from', () => {
  const thread = turnInto(note(), NOTE_FORMAT, format('x-thread'), stamp)
  const moved = { ...thread, sections: [thread.sections[1]!, thread.sections[0]!, thread.sections[2]!] }
  expect(inOrder(moved, format('x-thread')).sections.map(({ role }) => role)).toEqual(['hook', 'point', 'point'])
  expect(inOrder(thread, format('x-thread'))).toBe(thread)
})
