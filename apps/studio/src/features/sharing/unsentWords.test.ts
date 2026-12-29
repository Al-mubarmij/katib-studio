/** What somebody wrote and could not send, as notes of their own (C9-12): their paragraphs and their words,
 *  and nothing of the page that somebody else wrote. */
import { describe, expect, it } from 'vitest'
import { DEFAULT_PROJECT_ID } from '@katib/core'
import { canvasSchema as s } from '@katib/core/canvasSchema'
import { newClientId, SharedProjectClient } from '@katib/core/sharedProject'
import { encodeFrame } from '@katib/core/sharedProject'
import { notesOfUnsent, unsentWords } from './unsentWords'

const doc = s.node('doc', null, [
  s.node('title', null, [s.text('Email 5')]),
  s.node('section', { id: 'a' }, [s.node('heading'), s.node('paragraph', null, [s.text('Hers, not his.')]), s.node('paragraph', null, [s.text('Today is the last day.')])]),
])
function away() {
  const client = new SharedProjectClient({ clientId: newClientId('sami') })
  client.connect(() => {})
  client.receive(encodeFrame({ t: 'project', role: 'editor', ref: 0, seq: 1, collections: { document: { five: { formatId: 'format.newsletter' } } }, documents: [{ documentId: 'five', version: 0, doc: doc.toJSON() }], colors: {} }))
  client.disconnect()
  return client
}

describe('words that cannot be sent any more', () => {
  it('are the paragraph he wrote in, under the page it was on', () => {
    const client = away()
    const state = client.documentState('five')!
    client.dispatch('five', state.tr.insertText(' Order before noon.', state.doc.content.size - 2))
    client.changeRecords([{ op: 'create', collection: 'comments', id: 'five:c1', properties: { documentId: 'five', body: 'Which hour?', quote: 'Hers, not his.', author: { name: 'Sami Haddad' } } }])
    const said = unsentWords(client.snapshot()!)
    expect(said).toEqual([{ title: 'Email 5', lines: ['Today is the last day. Order before noon.', 'Which hour?'] }])
    const [note] = notesOfUnsent(said, 'Rawa', '2026-02-25T21:00:00.000Z')
    expect(note!.projectId).toBe(DEFAULT_PROJECT_ID)
    expect(note!.sections.map(({ body }) => body).join('\n')).toBe('Email 5\n\nToday is the last day. Order before noon.\n\nWhich hour?')
  })
  it('are none where everything was sent', () => {
    expect(unsentWords(away().snapshot()!)).toEqual([])
  })
})
