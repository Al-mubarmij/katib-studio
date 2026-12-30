import { describe, expect, it } from 'vitest'
import { renameTermInDocuments, termRenameTotal } from './renameTerm'
import { type StudioDocument } from './document'

/**
 * RENAME A TERM ACROSS THE JOB (ADR 0225) — the job-wide half of the act. The per-document
 * swap is `findReplace.test.ts`'s; what is held here is what only a job has: one row per
 * document that changed, the count on it, the order, and the documents that are left out.
 */

function makeDoc(over: Partial<StudioDocument> & Pick<StudioDocument, 'id'>): StudioDocument {
  return {
    title: 'Untitled',
    formatId: 'format.message',
    status: 'draft',
    sections: [],
    createdAt: '2026-01-01T00:00:00Z',
    updatedAt: '2026-01-01T00:00:00Z',
    ...over,
  }
}

const message = makeDoc({
  id: 'message',
  title: 'Message',
  sections: [
    { id: 's1', title: 'Acme Cloud', body: 'Acme Cloud is the one idea.' },
    { id: 's2', title: 'Proof', body: 'Nothing named here.' },
  ],
})

const email = makeDoc({
  id: 'email',
  title: 'Launch email',
  sections: [{ id: 's1', title: 'Subject', body: 'Acme Cloud ships today.' }],
})

const untouched = makeDoc({
  id: 'social',
  title: 'Social post',
  sections: [{ id: 's1', title: 'Post', body: 'No product named.' }],
})

const job = [
  { document: message, title: 'Message' },
  { document: email, title: 'Launch email' },
  { document: untouched, title: 'Social post' },
]

describe('renameTermInDocuments', () => {
  it('reports one row per document that changed, with its own count', () => {
    const places = renameTermInDocuments(job, 'Acme Cloud', 'Acme Nimbus')
    expect(places.map((place) => [place.id, place.title, place.count])).toEqual([
      ['message', 'Message', 2],
      ['email', 'Launch email', 1],
    ])
    expect(termRenameTotal(places)).toBe(3)
  })

  it('writes an Arabic name as it is written after the letters joined to it', () => {
    const says = (body: string, from: string, to: string) => renameTermInDocuments([{ document: makeDoc({ id: 'ar', sections: [{ id: 's1', title: '', body }] }), title: '' }], from, to)[0]!.document.sections[0]!.body
    // As the tester had it: «ولالتحميصة».
    expect(says('افتح نسخة البداية. ولنسخة البداية بطاقة، وفي نسخة البداية.', 'نسخة البداية', 'التحميصة الأولى')).toBe('افتح التحميصة الأولى. وللتحميصة الأولى بطاقة، وفي التحميصة الأولى.')
    expect(says('لِنسخة وبنسخة قبل نسخة', 'نسخة', 'الليل')).toBe('لِليل وبالليل قبل الليل')
    expect(says('العلبة والعلبة للعلبة وبالعلبة', 'علبة', 'الكيس')).toBe('الكيس والكيس للكيس وبالكيس')
    expect(says('قال لعلبة', 'علبة', 'بيت')).toBe('قال لبيت')
  })

  it('changes the words in every section title and body it carries', () => {
    const places = renameTermInDocuments(job, 'Acme Cloud', 'Acme Nimbus')
    expect(places[0]?.document.sections[0]).toMatchObject({
      title: 'Acme Nimbus',
      body: 'Acme Nimbus is the one idea.',
    })
    expect(places[1]?.document.sections[0]?.body).toBe('Acme Nimbus ships today.')
  })

  it('leaves out a document the word is not in, rather than reporting a place of 0', () => {
    const places = renameTermInDocuments(job, 'Acme Cloud', 'Acme Nimbus')
    expect(places.some((place) => place.id === 'social')).toBe(false)
  })

  it('never touches the documents it was handed', () => {
    renameTermInDocuments(job, 'Acme Cloud', 'Acme Nimbus')
    expect(message.sections[0]?.title).toBe('Acme Cloud')
    expect(email.sections[0]?.body).toBe('Acme Cloud ships today.')
  })

  it('matches the case exactly — a different spelling is a different word', () => {
    const doc = makeDoc({
      id: 'd',
      sections: [{ id: 's1', title: 'T', body: 'Acme Cloud, then acme cloud.' }],
    })
    const places = renameTermInDocuments([{ document: doc, title: 'T' }], 'Acme Cloud', 'Acme Nimbus')
    expect(places[0]?.count).toBe(1)
    expect(places[0]?.document.sections[0]?.body).toBe('Acme Nimbus, then acme cloud.')
  })

  it('carries the writer’s formatting across the change', () => {
    const doc = makeDoc({
      id: 'd',
      sections: [
        {
          id: 's1',
          title: 'T',
          body: 'Acme Cloud is bold here.',
          marks: [{ kind: 'bold', start: 15, end: 19 }],
        },
      ],
    })
    const places = renameTermInDocuments([{ document: doc, title: 'T' }], 'Acme Cloud', 'Nimbus')
    expect(places[0]?.document.sections[0]?.body).toBe('Nimbus is bold here.')
    expect(places[0]?.document.sections[0]?.marks?.length).toBe(1)
  })

  it('does nothing for a blank word, or when the two words are the same', () => {
    expect(renameTermInDocuments(job, '', 'Acme Nimbus')).toEqual([])
    expect(renameTermInDocuments(job, 'Acme Cloud', 'Acme Cloud')).toEqual([])
  })

  it('reads Arabic the same way it reads English', () => {
    const doc = makeDoc({
      id: 'ar',
      sections: [{ id: 's1', title: 'خديجة', body: 'قالت خديجة إن الأمر انتهى.' }],
    })
    const places = renameTermInDocuments([{ document: doc, title: 'النص' }], 'خديجة', 'خديجه')
    expect(places[0]?.count).toBe(2)
    expect(places[0]?.document.sections[0]?.title).toBe('خديجه')
  })

  it('changes a name written with a small article inside a sentence, and keeps the article small', () => {
    const doc = makeDoc({ id: 'b', sections: [{ id: 's1', title: 'The Starter Box', body: 'Try the Starter Box. The Starter Box is new. A starter box is not ours.' }] })
    const rename = (to: string) => renameTermInDocuments([{ document: doc, title: 'T' }], 'The Starter Box', to)[0]!
    expect(rename('The First Box').count).toBe(3)
    expect(rename('The First Box').document.sections[0]!.body).toBe('Try the First Box. The First Box is new. A starter box is not ours.')
    expect(rename('Rawa One').document.sections[0]!.body).toBe('Try Rawa One. Rawa One is new. A starter box is not ours.')
    // A new name that holds the old one is not changed twice.
    expect(rename('The Starter Box Plus').document.sections[0]!.body).toBe('Try the Starter Box Plus. The Starter Box Plus is new. A starter box is not ours.')
  })
})
