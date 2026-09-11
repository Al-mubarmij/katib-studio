import { describe, expect, it } from 'vitest'
import {
  findSuperlatives,
  resolveJobConstraints,
  runChecks,
  withProjectConstraints,
  wordingRulesOf,
  type StudioDocument,
} from '@katib/core'
import { formatFor, listProjectTypes, projectTypeFor, type ProjectType } from '@katib/packs'

/**
 * THE WRITER'S OWN WORDING RULE (ADR 0227) — three claims a table has to hold.
 *
 * 1. IT HOLDS OVER THE JOB, not over one document. The instrument is "never 'cheap'; say
 *    'affordable', because the price is the proof", and a brand does not change its mind
 *    between the Message and the email cut out of it. So the rule is written once on the
 *    project and every document of that job is read against it — and no other project's is.
 *
 * 2. THE SEED IS DATA PER PROJECT TYPE. The campaign starts under one rule about the
 *    certainty words (ADR 0223 §3 item 4); the video type starts under none. A type that
 *    seeds one writes it in its own record, and this table is what makes a new type decide
 *    rather than inherit.
 *
 * 3. THE SEED NEVER RESTATES A WORD ANOTHER CHECK ALREADY REPORTS. "Best", "leading" and
 *    "number one" belong to the superlative check, from the one regulator that publishes
 *    an enumeration; a seed that held them too would put one word in two rows over one
 *    span. In Arabic there is no published list and no other check, which is why the
 *    Arabic half of the seed is longer than a translation of the English would be.
 */

const doc = (id: string, body: string): StudioDocument => ({
  id,
  title: id,
  formatId: 'format.message',
  status: 'draft',
  sections: [{ id: `${id}-s1`, title: 'A section', body }],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
})

/** What the editor hands the engine for one document of a job. */
const findingsFor = (document: StudioDocument, project: { metadata?: Record<string, unknown> }) =>
  runChecks(document, {
    format: formatFor(document.formatId),
    jobConstraints: resolveJobConstraints(
      project,
      projectTypeFor('project.campaign').constraints ?? [],
    ),
  }).filter((finding) => finding.check === 'constraint')

describe('a wording rule holds over the whole job', () => {
  it('fires in every document of the job that wrote it, and in no other project', () => {
    const job = withProjectConstraints(
      { metadata: {} },
      [
        {
          id: 'say-instead',
          rules: [{ avoid: ['cheap'], instead: 'affordable', reason: 'The price is the proof.' }],
        },
      ],
    )
    const message = doc('message', 'Nothing here is cheap.')
    const email = doc('email', 'It was never cheap.')

    for (const document of [message, email]) {
      const found = findingsFor(document, job)
      expect(found).toHaveLength(1)
      expect(found[0]!.message).toBe(
        '"cheap" is here. You say "affordable". The price is the proof.',
      )
    }

    // Another job, which wrote its own empty list: the first job's rule is not its rule.
    const elsewhere = withProjectConstraints({ metadata: {} }, [])
    expect(findingsFor(message, elsewhere)).toEqual([])
  })

  it('is read where every other observation is read — the Constraints group in Findings', () => {
    const job = withProjectConstraints({ metadata: {} }, [
      { id: 'say-instead', rules: [{ avoid: ['cheap'] }] },
    ])
    expect(findingsFor(doc('message', 'It is cheap.'), job)[0]!.label).toBe('Constraints')
  })
})

describe('the seeded rule is declared by the project type', () => {
  it('the campaign starts under the certainty words, with the reason beside them', () => {
    const seeded = wordingRulesOf(
      resolveJobConstraints({ metadata: {} }, projectTypeFor('project.campaign').constraints ?? []),
    )
    expect(seeded).toHaveLength(1)
    expect(seeded[0]!.avoid).toContain('guaranteed')
    expect(seeded[0]!.avoid).toContain('مضمون')
    expect(seeded[0]!.reason).toBe('A certainty word needs a proof beside it.')
    // The studio wrote it, not the writer, so it carries no date until they change it.
    expect(seeded[0]!.changed).toBeUndefined()
  })

  it('the video type seeds none, and neither does any other type that has not decided', () => {
    expect(projectTypeFor('project.long-video').id).toBe('project.long-video')
    expect(projectTypeFor('project.long-video').constraints).toBeUndefined()
    const seeding = listProjectTypes()
      .filter((type: ProjectType) => (type.constraints ?? []).length > 0)
      .map((type: ProjectType) => type.id)
    expect(
      seeding,
      'a project type that seeds a wording rule is a decision about that kind of writing — add it here when it is taken',
    ).toEqual(['project.campaign'])
  })

  it('a writer who deletes the seeded rule does not get it back', () => {
    const cleared = withProjectConstraints({ metadata: {} }, [])
    expect(
      resolveJobConstraints(cleared, projectTypeFor('project.campaign').constraints ?? []),
    ).toEqual([])
  })
})

describe('the seed says nothing another check already says', () => {
  it('holds no English word the superlative check reports', () => {
    const seeded = wordingRulesOf(
      resolveJobConstraints({ metadata: {} }, projectTypeFor('project.campaign').constraints ?? []),
    )
    for (const word of seeded[0]!.avoid) {
      expect(
        findSuperlatives('s1', 'A section', `This is ${word} today.`),
        `"${word}" is already reported by the superlative check, so the seed would report one word twice`,
      ).toEqual([])
    }
  })
})
