import { describe, expect, it } from 'vitest'
import { mayWriteCollection, mayWriteRecord } from './collections'
import { parseServerFrame, personOnProtocol, ANONYMOUS_ANIMALS, type Person } from './frames'
import { may } from './roles'
import { anonymousName, freeAnimal, isSignedOutUserId, isVisitorToken, mayWithoutAccount, signedOutUserId } from './visitors'

describe('someone in a shared project by its link (S-13)', () => {
  it('without an account reads, and edits at an editor link, but never comments or shares', () => {
    expect(mayWithoutAccount('editor', 'edit')).toBe(true)
    expect(mayWithoutAccount('editor', 'read')).toBe(true)
    expect(mayWithoutAccount('editor', 'comment')).toBe(false)
    expect(mayWithoutAccount('editor', 'share')).toBe(false)
    expect(mayWithoutAccount('commenter', 'comment')).toBe(false)
    expect(may('commenter', 'comment')).toBe(true)
    expect(mayWriteCollection('editor', 'comments', true)).toBe(false)
    expect(mayWriteCollection('editor', 'takes', true)).toBe(true)
    expect(mayWriteCollection('commenter', 'comments', true)).toBe(false)
    const comment = { op: 'create' as const, collection: 'comments', id: 'c1', properties: { author: { id: 'visitor-1', name: '' } } }
    expect(mayWriteRecord('commenter', 'visitor-1', comment, undefined, true)).toBe(false)
    expect(mayWriteRecord('commenter', 'visitor-1', comment, undefined)).toBe(true)
  })

  it('is given the first animal nobody here has, and the first again when all are taken', () => {
    expect(freeAnimal([])).toBe('panda')
    expect(freeAnimal(['panda', null])).toBe('rabbit')
    expect(freeAnimal(ANONYMOUS_ANIMALS)).toBe('panda')
    expect(anonymousName('squirrel')).toBe('Anonymous Squirrel')
  })

  it('has an id for the visit made from a token, which the id does not give away', async () => {
    const token = '0f8fad5b-d9cb-469f-a165-70867728950e'
    expect(isVisitorToken(token)).toBe(true)
    expect(isVisitorToken('not a token')).toBe(false)
    const id = await signedOutUserId(token)
    expect(id).toBe(await signedOutUserId(token))
    expect(id).not.toContain(token)
    expect(id).not.toContain(':')
    expect(isSignedOutUserId(id)).toBe(true)
    expect(isSignedOutUserId('user-amal')).toBe(false)
  })

  it('reaches a studio on protocol 2 without the animal, which its parser would refuse', () => {
    const person: Person = { id: 'visitor-1:a', userId: 'visitor-1', name: 'Anonymous Panda', animal: 'panda', picture: null, away: false, color: 0, documentId: null, version: null, anchor: null, head: null }
    expect(personOnProtocol(person, 4)).toEqual(person)
    const { picture: _picture, away: _away, ...onThree } = person
    expect(personOnProtocol(person, 3)).toEqual(onThree)
    expect('animal' in personOnProtocol(person, 2)).toBe(false)
    expect(parseServerFrame({ t: 'presence', people: [person] })).not.toBeNull()
    expect(parseServerFrame({ t: 'presence', people: [{ ...person, animal: 'badger' }] })).toBeNull()
  })
})
