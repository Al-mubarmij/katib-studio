import { describe, expect, it } from 'vitest'
import { findJobObservations, findLaneCarriers, type JobFindingsInput, type JobWords } from './jobFindings'
import { DECLARABLE_CHECKS, UNIVERSAL_CHECKS } from './checks'
import { type CheckId } from './types'
import {
  addPromiseSetup,
  dropKeptPromise,
  keepForeignPromise,
  keptPromisesOf,
  markPromisePayoff,
  type StudioDocument,
} from './document'

/**
 * THE JOB'S OWN FINDINGS (ADR 0193) — roadmap M1, M2 and M3.
 *
 * What these tests pin is the line the whole module stands on: every observation is a
 * FACT about a record the writer made, and a job where nothing has been marked is
 * silent. The words are inputs, so the fixtures use a campaign's ("Message", "Pillar",
 * "Proof") without core knowing what a campaign is — a second project type would pass
 * its own and every assertion here would still describe the rule.
 */

const WORDS: JobWords = { source: 'Message', lane: 'Pillar', proof: 'Proof' }

const doc = (
  id: string,
  title: string,
  sections: StudioDocument['sections'],
  extra: Partial<StudioDocument> = {},
): StudioDocument => ({
  id,
  title,
  formatId: 'format.message',
  status: 'draft',
  sections,
  createdAt: '2026-09-04T00:00:00.000Z',
  updatedAt: '2026-09-04T00:00:00.000Z',
  ...extra,
})

/** The Message: a proposition, two pillars, one proof. */
const message = () =>
  doc('msg', 'Message', [
    { id: 'm-prop', role: 'proposition', title: 'The one thing', body: 'Faster, for less.' },
    { id: 'm-p1', role: 'pillar', title: 'Speed', body: 'It is quick.' },
    { id: 'm-p2', role: 'pillar', title: 'Price', body: 'It is cheap.' },
    { id: 'm-proof', role: 'proof', title: 'The trial', body: 'Forty per cent faster in the trial.' },
  ])

const run = (over: Partial<JobFindingsInput> & Pick<JobFindingsInput, 'documents' | 'activeDocumentId'>) =>
  findJobObservations({
    observations: ['pillar', 'payoff', 'proof'],
    sourceDocumentId: 'msg',
    laneRole: 'pillar',
    proofRole: 'proof',
    words: WORDS,
    ...over,
  })

const messages = (findings: ReturnType<typeof findJobObservations>) => findings.map((f) => f.message)

describe('the job says nothing it cannot know', () => {
  it('is silent for a project type that declares no observations', () => {
    const asset = doc('a', 'Launch email', [{ id: 'a1', title: 'Hello', body: 'Hi.' }])
    expect(
      run({
        observations: [],
        documents: [
          { document: message(), title: 'Message' },
          { document: asset, title: 'Launch email' },
        ],
        activeDocumentId: 'a',
      }),
    ).toEqual([])
  })

  it('is silent for a job holding only its source — one document is not a job', () => {
    expect(
      run({ documents: [{ document: message(), title: 'Message' }], activeDocumentId: 'msg' }),
    ).toEqual([])
  })

  it('is silent about lanes the writer has not named', () => {
    const bare = doc('msg', 'Message', [
      { id: 'm-p1', role: 'pillar', title: '   ', body: '' },
      { id: 'm-proof', role: 'proof', title: '', body: '' },
    ])
    const asset = doc('a', 'Launch email', [{ id: 'a1', title: 'Hello', body: 'Hi.' }])
    expect(
      run({
        documents: [
          { document: bare, title: 'Message' },
          { document: asset, title: 'Launch email' },
        ],
        activeDocumentId: 'a',
      }),
    ).toEqual([])
  })
})

describe('M1 — a lane the source declares and an asset does not carry', () => {
  const asset = (threads?: string[]) =>
    doc('a', 'Launch email', [
      { id: 'a1', title: 'Subject', body: 'Try it.', ...(threads ? { threads } : {}) },
    ])

  it('names the asset that carries none of them, in the pack’s own words', () => {
    const found = run({
      documents: [
        { document: message(), title: 'Message' },
        { document: asset(), title: 'Launch email' },
      ],
      activeDocumentId: 'a',
    }).filter((f) => f.check === 'pillar')
    expect(messages(found)).toEqual([
      'No section in "Launch email" names any of the Message\'s 2 pillars as a keyword.',
    ])
    expect(found[0]!.label).toBe('Pillar')
    expect(found[0]!.sectionId).toBe('a1')
  })

  it('says it in the singular when the source declares one lane', () => {
    const one = doc('msg', 'Message', [
      { id: 'm-p1', role: 'pillar', title: 'Speed', body: 'It is quick.' },
    ])
    const found = run({
      documents: [
        { document: one, title: 'Message' },
        { document: asset(), title: 'Launch email' },
      ],
      activeDocumentId: 'a',
    }).filter((f) => f.check === 'pillar')
    expect(messages(found)).toEqual([
      'No section in "Launch email" names the Message\u2019s pillar as a keyword.'.replace('\u2019', "'"),
    ])
  })

  it('says nothing about an asset that carries one', () => {
    const found = run({
      documents: [
        { document: message(), title: 'Message' },
        { document: asset(['Speed']), title: 'Launch email' },
      ],
      activeDocumentId: 'a',
    }).filter((f) => f.check === 'pillar')
    expect(found).toEqual([])
  })

  it('tells the source which of its own lanes nothing carries, on that lane’s section', () => {
    const found = run({
      documents: [
        { document: message(), title: 'Message' },
        { document: asset(['Speed']), title: 'Launch email' },
      ],
      activeDocumentId: 'msg',
    }).filter((f) => f.check === 'pillar')
    expect(messages(found)).toEqual([
      'No section in another document names the pillar "Price" as a keyword.',
    ])
    expect(found[0]!.sectionId).toBe('m-p2')
  })
})

describe('M2 — a promise made in one document that no other keeps', () => {
  const ad = () => {
    const base = doc('ad', 'Search ad', [{ id: 'ad1', title: 'Headline', body: 'Cut your bill in half.' }])
    return addPromiseSetup(base, 'ad1', { id: 'p1', now: '2026-09-04T01:00:00.000Z' })
  }
  const page = () => doc('page', 'Landing page', [{ id: 'pg1', title: 'Fold', body: 'Here is how.' }])

  const job = (pageDoc: StudioDocument) => [
    { document: message(), title: 'Message' },
    { document: ad(), title: 'Search ad' },
    { document: pageDoc, title: 'Landing page' },
  ]

  it('is reported in the other documents of the job, naming where it was set up', () => {
    const found = run({ documents: job(page()), activeDocumentId: 'page' }).filter(
      (f) => f.check === 'payoff',
    )
    expect(messages(found)).toEqual([
      '"Headline" is set up in "Search ad" and no document in this project is marked as its payoff.',
    ])
  })

  it('is not repeated to the document that made it — that is already the Promises list', () => {
    const found = run({ documents: job(page()), activeDocumentId: 'ad' }).filter(
      (f) => f.check === 'payoff',
    )
    expect(found).toEqual([])
  })

  it('clears once another document keeps it', () => {
    const kept = keepForeignPromise(
      page(),
      { sourceDocumentId: 'ad', sourceTitle: 'Search ad', promiseId: 'p1', setupText: 'Headline' },
      'pg1',
      { id: 'k1', now: '2026-09-04T02:00:00.000Z' },
    )
    expect(run({ documents: job(kept), activeDocumentId: 'page' }).filter((f) => f.check === 'payoff')).toEqual([])
    // And it clears in every OTHER document of the job too, not only in the one that kept it.
    expect(run({ documents: job(kept), activeDocumentId: 'msg' }).filter((f) => f.check === 'payoff')).toEqual([])
  })

  it('clears when the promise is paid off inside its own document', () => {
    const closed = markPromisePayoff(ad(), 'p1', 'ad1')
    const documents = [
      { document: message(), title: 'Message' },
      { document: closed, title: 'Search ad' },
      { document: page(), title: 'Landing page' },
    ]
    expect(run({ documents, activeDocumentId: 'page' }).filter((f) => f.check === 'payoff')).toEqual([])
  })
})

describe('M3 — claims carried by their proof', () => {
  const cutFromMessage = (
    id: string,
    title: string,
    from: readonly string[],
    threads: string[],
  ): StudioDocument =>
    doc(
      id,
      title,
      from.map((_sourceId, i) => ({ id: `${id}-${i}`, title: `Part ${i}`, body: 'Words.', threads })),
      {
        sectionLinks: Object.fromEntries(
          from.map((sourceId, i) => [
            `${id}-${i}`,
            { sourceSectionId: sourceId, sourceTitle: 'x', sourceText: 'Words.', linkedAt: 'now' },
          ]),
        ),
      },
    )

  it('names a proof no other document draws on, on the proof’s own section', () => {
    const asset = cutFromMessage('a', 'Launch email', ['m-p1'], ['Speed'])
    const found = run({
      documents: [
        { document: message(), title: 'Message' },
        { document: asset, title: 'Launch email' },
      ],
      activeDocumentId: 'msg',
    }).filter((f) => f.check === 'proof')
    expect(messages(found)).toEqual([
      'No other document in this project was cut from the proof "The trial".',
    ])
    expect(found[0]!.sectionId).toBe('m-proof')
    expect(found[0]!.label).toBe('Proof')
  })

  it('says an asset carries a lane and rests on no proof', () => {
    const asset = cutFromMessage('a', 'Launch email', ['m-p1'], ['Speed'])
    const found = run({
      documents: [
        { document: message(), title: 'Message' },
        { document: asset, title: 'Launch email' },
      ],
      activeDocumentId: 'a',
    }).filter((f) => f.check === 'proof')
    expect(messages(found)).toEqual([
      '"Launch email" names a pillar and was cut from none of the Message\'s proof.',
    ])
  })

  it('says nothing about an asset that was cut from the proof', () => {
    const asset = cutFromMessage('a', 'Launch email', ['m-p1', 'm-proof'], ['Speed'])
    const found = run({
      documents: [
        { document: message(), title: 'Message' },
        { document: asset, title: 'Launch email' },
      ],
      activeDocumentId: 'a',
    })
    expect(found.filter((f) => f.check === 'proof')).toEqual([])
  })

  it('says nothing about an asset that carries no lane — there is no claim to weigh', () => {
    const asset = doc('a', 'Launch email', [{ id: 'a1', title: 'Subject', body: 'Hi.' }])
    const found = run({
      documents: [
        { document: message(), title: 'Message' },
        { document: asset, title: 'Launch email' },
      ],
      activeDocumentId: 'a',
    }).filter((f) => f.check === 'proof')
    expect(found).toEqual([])
  })

  it('says nothing of a proof where no page holds words cut from the Message (ADR 0258)', () => {
    const asset = doc('a', 'Launch email', [{ id: 'a1', title: 'Subject', body: 'Hi.', threads: ['Speed'] }])
    const documents = [
      { document: message(), title: 'Message' },
      { document: asset, title: 'Launch email' },
    ]
    for (const activeDocumentId of ['msg', 'a']) {
      expect(run({ documents, activeDocumentId }).filter((f) => f.check === 'proof')).toEqual([])
    }
  })

  it('never reports an empty Proof slot the writer has not filled', () => {
    const empty = doc('msg', 'Message', [
      { id: 'm-p1', role: 'pillar', title: 'Speed', body: 'Quick.' },
      { id: 'm-proof', role: 'proof', title: 'Proof', body: '   ' },
    ])
    const asset = cutFromMessage('a', 'Launch email', ['m-p1'], ['Speed'])
    const found = run({
      documents: [
        { document: empty, title: 'Message' },
        { document: asset, title: 'Launch email' },
      ],
      activeDocumentId: 'msg',
    }).filter((f) => f.check === 'proof')
    expect(found).toEqual([])
  })
})

describe('the kept-promise record itself', () => {
  const page = () => doc('page', 'Landing page', [{ id: 'pg1', title: 'Fold', body: 'Here is how.' }])
  const promise = {
    sourceDocumentId: 'ad',
    sourceTitle: 'Search ad',
    promiseId: 'p1',
    setupText: 'Cut your bill in half',
  }
  const stamp = { id: 'k1', now: '2026-09-04T02:00:00.000Z' }

  it('writes no key on a document that keeps nothing', () => {
    expect(page().keptPromises).toBeUndefined()
  })

  it('returns the same document when the section is unknown', () => {
    const before = page()
    expect(keepForeignPromise(before, promise, 'nope', stamp)).toBe(before)
  })

  it('returns the same document when the promise is already kept by that very section', () => {
    const once = keepForeignPromise(page(), promise, 'pg1', stamp)
    expect(keepForeignPromise(once, promise, 'pg1', { id: 'k2', now: 'later' })).toBe(once)
  })

  it('moves the payoff rather than adding a second row', () => {
    const two = doc('page', 'Landing page', [
      { id: 'pg1', title: 'Fold', body: 'A.' },
      { id: 'pg2', title: 'Body', body: 'B.' },
    ])
    const once = keepForeignPromise(two, promise, 'pg1', stamp)
    const moved = keepForeignPromise(once, promise, 'pg2', { id: 'k2', now: 'later' })
    expect(keptPromisesOf(moved)).toHaveLength(1)
    expect(keptPromisesOf(moved)[0]!.payoffSectionId).toBe('pg2')
    // The row keeps its birth identity: it is the same mark, moved.
    expect(keptPromisesOf(moved)[0]!.id).toBe('k1')
    expect(keptPromisesOf(moved)[0]!.createdAt).toBe(stamp.now)
  })

  it('is residue-free: dropping the last one leaves the document byte-identical', () => {
    const before = page()
    const once = keepForeignPromise(before, promise, 'pg1', stamp)
    expect(dropKeptPromise(once, 'k1')).toEqual(before)
    // An unknown id is a no-op, not a rewrite.
    expect(dropKeptPromise(once, 'nope')).toBe(once)
  })
})

/**
 * The three job ids belong to NEITHER of the two lists ADR 0191 introduced, and that is a
 * decision rather than an omission — which is why it is pinned here.
 *
 * `DECLARABLE_CHECKS` is what a FORMAT may name in `Format.checkIds`, and `UNIVERSAL_CHECKS`
 * is what runs on a condition of the text itself. A job observation answers neither
 * question: it is about the whole job — the source document and every asset cut from it —
 * so what turns it on is `ProjectType.jobObservations`, and `runChecks` never produces one.
 * Adding any of the three to either list would make a Format able to demand a reading it
 * cannot supply the documents for.
 */
describe('the job ids are declarable by no Format and universal to no text', () => {
  const JOB_CHECKS: readonly CheckId[] = ['pillar', 'payoff', 'proof']

  it('appears in neither list', () => {
    for (const check of JOB_CHECKS) {
      expect((DECLARABLE_CHECKS as readonly string[]).includes(check), check).toBe(false)
      expect((UNIVERSAL_CHECKS as readonly string[]).includes(check), check).toBe(false)
    }
  })
})

/**
 * THE INVERSE READING (ADR 0224) — for one lane name, which documents carry it.
 *
 * The fixtures are the same job the M1 tests use, so the two readings can be checked
 * against each other: what `findJobObservations` calls a lane nothing carries is exactly
 * what this returns nothing for.
 */
describe('the carriers of one lane, read the other way', () => {
  const carriers = (lane: string, over: Partial<JobFindingsInput> = {}) =>
    findLaneCarriers(
      {
        observations: ['pillar', 'payoff', 'proof'],
        documents: [
          { document: message(), title: 'Message' },
          {
            document: doc('a', 'Launch email', [
              { id: 'a1', role: 'body', title: 'Fast', body: 'Quick.', threads: ['Speed'] },
            ]),
            title: 'Launch email',
          },
          {
            document: doc('b', 'Search ad', [
              { id: 'b1', role: 'headline', title: 'Cheap and fast', body: 'Both.', threads: ['Speed', 'Price'] },
            ]),
            title: 'Search ad',
          },
          {
            document: doc('c', 'Article', [{ id: 'c1', role: 'body', title: 'Why', body: 'Because.' }]),
            title: 'Article',
          },
        ],
        sourceDocumentId: 'msg',
        laneRole: 'pillar',
        proofRole: 'proof',
        words: WORDS,
        activeDocumentId: 'msg',
        ...over,
      },
      lane,
    )

  it('names every document carrying the lane as a keyword, in the job’s own order', () => {
    expect(carriers('Speed')).toEqual([
      { documentId: 'a', title: 'Launch email' },
      { documentId: 'b', title: 'Search ad' },
    ])
  })

  it('names one where only one carries it', () => {
    expect(carriers('Price')).toEqual([{ documentId: 'b', title: 'Search ad' }])
  })

  it('is empty for a lane the source declares and nothing carries — the M1 finding’s other side', () => {
    const alone = [
      { document: message(), title: 'Message' },
      { document: doc('c', 'Article', [{ id: 'c1', title: 'Why', body: 'Because.' }]), title: 'Article' },
    ]
    expect(carriers('Speed', { documents: alone })).toEqual([])
    expect(messages(run({ documents: alone, activeDocumentId: 'msg' }))).toContain(
      'No section in another document names the pillar "Speed" as a keyword.',
    )
  })

  it('is empty for a name the source declares as no lane of its own', () => {
    expect(carriers('Reliability')).toEqual([])
    expect(carriers('  ')).toEqual([])
  })

  it('never counts the source itself, even when one of its own sections carries the name', () => {
    const selfTagged = doc('msg', 'Message', [
      { id: 'm-p1', role: 'pillar', title: 'Speed', body: 'It is quick.', threads: ['Speed'] },
    ])
    expect(
      carriers('Speed', {
        documents: [
          { document: selfTagged, title: 'Message' },
          { document: doc('c', 'Article', [{ id: 'c1', title: 'Why', body: 'Because.' }]), title: 'Article' },
        ],
      }),
    ).toEqual([])
  })

  it('is silent where the project type declares no pillar reading, and where the job has no source', () => {
    expect(carriers('Speed', { observations: ['payoff', 'proof'] })).toEqual([])
    expect(carriers('Speed', { sourceDocumentId: null })).toEqual([])
  })
})
