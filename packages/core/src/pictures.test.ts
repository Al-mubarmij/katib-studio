import { describe, expect, it } from 'vitest'
import { alreadyApproved, answerers, coveredNow, picturesFor, withAnswer } from './answers'
import { marksOfWordings } from './approvalSheet'
import { goneMaterials, withoutMaterials } from './deleteForGood'
import { duplicateDocument, type MaterialItem, type StudioDocument } from './document'
import { stageOf, withStageChosen } from './episodes'
import { joinSectionWithNext } from './sectionJoin'
import { pictureIn, picturesSeen, setPicture, withPicturesSeen } from './pictures'

const picture = (id: string, key = id, type = 'image/png'): MaterialItem => ({ id, title: `${id}.png`, body: '', sources: [], file: { name: `${id}.png`, type, size: 9, key } })
const post = (over: Partial<StudioDocument> = {}): StudioDocument => ({
  id: 'post', title: 'The door opens', formatId: 'format.instagram-post', status: 'draft', notes: '', createdAt: '', updatedAt: '',
  sections: [{ id: 'cap', role: 'caption', title: 'Caption', body: 'We open on Sunday.' }, { id: 'on', role: 'on-picture', title: 'On the picture', body: 'OPEN' }],
  materials: [picture('door'), picture('cup'), picture('voice', 'v', 'audio/mp4')],
  ...over,
})
const removeMaterial = (doc: StudioDocument, id: string): StudioDocument => ({ ...doc, materials: doc.materials!.filter((one) => one.id !== id) })
const STAGES = [{ id: 'draft', label: 'Draft' }, { id: 'review', label: 'In review' }, { id: 'approved', label: 'Approved', rests: { else: 'review', but: ['alt-text'] } }] as unknown as Parameters<typeof stageOf>[1]
let made = 0
const yes = (doc: StudioDocument, who = 'lina', on: Parameters<typeof withAnswer>[1]['on'] = { page: true }) =>
  withAnswer(doc, { said: 'approved', on }, { commentId: `c${(made += 1)}`, anchorId: `a${made}`, now: `2027-03-0${made % 9 || 9}T09:00:00.000Z`, author: { id: who, name: who } })

describe('the picture a page is seen with (C10-10, ADR 0258)', () => {
  it('is one of its own materials, for the page or for a part, and only one that is a picture', () => {
    const doc = setPicture(setPicture(post(), '', 'door'), 'on', 'cup')
    expect([pictureIn(doc, '')?.id, pictureIn(doc, 'on')?.id, pictureIn(doc, 'cap')]).toEqual(['door', 'cup', null])
    expect(picturesSeen(doc)).toEqual([{ on: '', key: 'door' }, { on: 'on', key: 'cup' }])
    expect(pictureIn(setPicture(post(), '', 'voice'), '')).toBeNull()
    expect(setPicture(doc, '', 'door')).toBe(doc)
    expect('picture' in setPicture(doc, '', null)).toBe(false)
  })

  it('reads as none while its material is gone, and is there again when the material is', () => {
    const doc = setPicture(post(), '', 'door')
    const gone = removeMaterial(doc, 'door')
    expect(pictureIn(gone, '')).toBeNull()
    expect(pictureIn({ ...gone, materials: doc.materials }, '')?.id).toBe('door')
    // Deleted for good, nothing names it.
    expect('picture' in withoutMaterials(setPicture(doc, 'on', 'door'), goneMaterials([{ id: 'door' }]))).toBe(false)
    expect(withoutMaterials(setPicture(doc, 'on', 'door'), goneMaterials([{ id: 'door' }])).sections[1]).toEqual(post().sections[1])
  })

  it('goes with a copy, which names the same materials and copies none', () => {
    let next = 0
    const copy = duplicateDocument(setPicture(setPicture(post(), '', 'door'), 'on', 'cup'), { id: 'copy', now: '', sectionId: () => `s${(next += 1)}`, ownedId: () => `m${(next += 1)}` })
    expect(copy.materials).toEqual([])
    const read = { ...copy, materials: post().materials }
    expect([pictureIn(read, '')?.title, pictureIn(read, copy.sections[1]!.id)?.title]).toEqual(['door.png', 'cup.png'])
  })

  it('stays with the first of two parts that are joined, or comes from the second', () => {
    expect(joinSectionWithNext(setPicture(post(), 'on', 'cup'), 'cap').sections[0]!.picture).toBe('cup')
    expect(joinSectionWithNext(setPicture(setPicture(post(), 'on', 'cup'), 'cap', 'door'), 'cap').sections[0]!.picture).toBe('door')
  })
})

describe('a yes covers the picture that was seen', () => {
  const chosen = { episodeStage: 'approved' }
  const stage = (doc: StudioDocument) => stageOf(doc, STAGES).id

  it('and another one, one put in since and one taken out put the post back in review, until it is back', () => {
    const doc = yes(setPicture(post(chosen), '', 'door'))
    expect(doc.comments![0]!.verdict!.pictures).toEqual([{ on: '', key: 'door' }])
    expect(stage(doc)).toBe('approved')
    expect(alreadyApproved(doc, { page: true }, 'lina')).toBe(true)
    for (const other of [setPicture(doc, '', 'cup'), setPicture(doc, '', null), setPicture(doc, 'on', 'cup')]) {
      expect(stage(other)).toBe('review')
      expect(alreadyApproved(other, { page: true }, 'lina')).toBe(false)
    }
    expect(stage(setPicture(setPicture(doc, '', 'cup'), '', 'door'))).toBe('approved')
    // A new file under the same material is another picture; its name is not.
    const file = { ...doc.materials![0]!.file!, key: 'new' }
    expect(stage({ ...doc, materials: [{ ...doc.materials![0]!, file }, ...doc.materials!.slice(1)] })).toBe('review')
    expect(stage({ ...doc, materials: [{ ...doc.materials![0]!, title: 'Open door' }, ...doc.materials!.slice(1)] })).toBe('approved')
  })

  it('a yes from before there were pictures was to the words, and holds while there is none', () => {
    const doc = yes(post(chosen))
    expect(doc.comments![0]!.verdict).not.toHaveProperty('pictures')
    expect(stage(doc)).toBe('approved')
    expect(stage(setPicture(doc, '', 'door'))).toBe('review')
  })

  it('a stage chosen over a changed picture stands for that picture', () => {
    const doc = withStageChosen(setPicture(yes(setPicture(post(chosen), '', 'door')), '', 'cup'), STAGES)
    expect(stage(doc)).toBe('approved')
    expect(stage(setPicture(doc, '', 'door'))).toBe('approved')
    expect(stage(setPicture(doc, '', null))).toBe('review')
  })

  it('a slide’s yes lapses with its own picture and no other', () => {
    const doc = yes(setPicture(post(), 'on', 'cup'), 'lina', { sectionIds: ['on'] })
    const said = (of: StudioDocument) => answerers(of)[0]!.approved
    expect([said(doc), said(setPicture(doc, '', 'door')), said(setPicture(doc, 'on', 'door'))]).toEqual([1, 1, 0])
  })

  it('and who answered says that the page’s own picture is another', () => {
    const doc = yes(setPicture(post(), '', 'door'))
    expect(answerers(doc)[0]!.approved).toBe(2)
    expect(answerers(setPicture(doc, '', 'cup'))[0]!.approved).toBe(0)
  })

  it('a post with a picture and no words can be answered', () => {
    const bare = setPicture(post({ sections: [{ id: 'cap', role: 'caption', title: 'Caption', body: '' }] }), '', 'door')
    expect(coveredNow(bare, { page: true })).toEqual([])
    expect(yes(bare).comments![0]!.verdict).toMatchObject({ covers: [], pictures: [{ on: '', key: 'door' }] })
    const asked = withAnswer(bare, { said: 'change', on: { page: true }, note: 'Lighter.' }, { commentId: 'c', anchorId: 'a', now: '2027-03-01T00:00:00.000Z', author: { id: 'lina', name: 'Lina' } })
    expect([answerers(asked)[0]!.asked, answerers(setPicture(asked, '', 'cup'))[0]!.asked]).toEqual([true, false])
  })

  it('the version of what was answered has the picture that was seen, where the page still has the file', () => {
    const doc = yes(setPicture(post(), '', 'door'))
    const { verdict } = doc.comments![0]!
    expect(pictureIn(withPicturesSeen(setPicture(setPicture(doc, '', 'cup'), 'on', 'cup'), verdict!), '')?.id).toBe('door')
    expect(picturesSeen(withPicturesSeen(setPicture(doc, 'on', 'cup'), verdict!))).toEqual(verdict!.pictures)
    expect(pictureIn(withPicturesSeen(removeMaterial(doc, 'door'), verdict!), '')).toBeNull()
  })

  it('a link has a mark for each picture a post has had on it, and the first one again', () => {
    const asked = (doc: StudioDocument) => ({ documentId: doc.id, covers: coveredNow(doc, { page: true }), pictures: picturesFor(doc, { page: true }) })
    const [door, cup] = [asked(setPicture(post(), '', 'door')), asked(setPicture(post(), '', 'cup'))]
    const first = marksOfWordings([door])
    const second = marksOfWordings([cup], first.asks)
    expect([first.at, second.at, marksOfWordings([door], second.asks).at]).toEqual([['1'], ['1.2'], ['1']])
  })
})
