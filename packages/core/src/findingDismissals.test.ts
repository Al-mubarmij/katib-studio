/**
 * A FINDING A WRITER HAS ALREADY JUDGED STAYS JUDGED (ADR 0177).
 *
 * The load-bearing test in this file is the one that edits the section BEFORE a
 * dismissed finding and proves the dismissal still holds: that is the exact case an
 * offset-keyed store gets wrong, and getting it wrong does not merely forget a
 * judgement — it moves one onto words nobody ever looked at.
 */
import { describe, expect, it } from 'vitest'
import {
  describeDismissal,
  dismissFinding,
  dismissalKey,
  dismissalsOf,
  partitionDismissedFindings,
  removeDismissal,
  restoreDismissedFindings,
} from './findingDismissals'
import { findPackagingArabicHygiene, runChecks, type CheckFinding } from './checks'
import { createDocument, updateSection, type StudioDocument } from './document'
import { packagingOf, setPackagingText } from './packaging'
import { type Format } from './types'

const FORMAT: Format = {
  id: 'test-format',
  family: 'test',
  label: 'Test Format',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [{ role: 'hook', label: 'Hook' }],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: [],
  repurposeTargets: [],
  methodTags: [],
}
const NOW = '2026-09-04T00:00:00.000Z'

function docWith(body: string): StudioDocument {
  const doc = createDocument(FORMAT, { now: NOW })
  return updateSection(doc, doc.sections[0]!.id, { body })
}

/** The findings still asking to be looked at, after every stored judgement is applied. */
const kept = (doc: StudioDocument): CheckFinding[] =>
  partitionDismissedFindings(doc, runChecks(doc)).kept

const fillerAt = (doc: StudioDocument, words: string): CheckFinding => {
  const body = doc.sections[0]!.body
  const found = runChecks(doc).find(
    (finding) =>
      finding.check === 'filler' && finding.at && body.slice(finding.at.start, finding.at.end) === words,
  )
  expect(found, `no filler finding on "${words}"`).toBeDefined()
  return found!
}

describe('what a dismissal is keyed on', () => {
  it('two identical words in one section are two different judgements', () => {
    const doc = docWith('I just wrote the opening and I just wrote the close as well.')
    const [first, second] = runChecks(doc).filter((finding) => finding.check === 'filler')
    expect(first).toBeDefined()
    expect(second).toBeDefined()

    const a = describeDismissal(doc, first!, 'instance')!
    const b = describeDismissal(doc, second!, 'instance')!
    expect(a.text).toBe('just')
    expect(b.text).toBe('just')
    // Same words, same section, same check — only the text either side tells them apart.
    expect(dismissalKey(a)).not.toBe(dismissalKey(b))
  })

  it('dismissing one of them leaves the other asking', () => {
    const doc = docWith('I just wrote the opening and I just wrote the close as well.')
    const [first] = runChecks(doc).filter((finding) => finding.check === 'filler')
    const after = dismissFinding(doc, first!, 'instance')

    const still = kept(after).filter((finding) => finding.check === 'filler')
    expect(still).toHaveLength(1)
    expect(still[0]!.at!.start).toBeGreaterThan(first!.at!.start)
  })

  it('the class grain takes every occurrence of the same words in the document', () => {
    const doc = docWith('I just wrote the opening and I just wrote the close as well.')
    const [first] = runChecks(doc).filter((finding) => finding.check === 'filler')
    const after = dismissFinding(doc, first!, 'class')

    expect(kept(after).filter((finding) => finding.check === 'filler')).toHaveLength(0)
    expect(dismissalsOf(after)).toHaveLength(1)
  })

  it('and takes only those words — a different filler word still reports', () => {
    const doc = docWith('I just wrote it and it was really the opening I wanted, just so.')
    const after = dismissFinding(doc, fillerAt(doc, 'just'), 'class')

    const still = kept(after).filter((finding) => finding.check === 'filler')
    expect(still.map((finding) => doc.sections[0]!.body.slice(finding.at!.start, finding.at!.end))).toEqual([
      'really',
    ])
  })

  it('a judgement never crosses checks', () => {
    const doc = docWith('I just wrote it.')
    const filler = fillerAt(doc, 'just')
    const asEcho: CheckFinding = { ...filler, check: 'echo' }
    const after = dismissFinding(doc, filler, 'class')

    expect(describeDismissal(after, asEcho, 'class')).not.toBeNull()
    expect(dismissalsOf(after).map(dismissalKey)).not.toContain(
      dismissalKey(describeDismissal(after, asEcho, 'class')!),
    )
  })
})

describe('a dismissal survives the writing moving around it', () => {
  it('holds when text is inserted BEFORE it — the case an offset key gets wrong', () => {
    const opening = 'The piece opens here and it goes on for a while before the crutch. '
    const doc = docWith(`${opening}And then I just wrote the rest of it plainly.`)
    const finding = fillerAt(doc, 'just')
    const offsetBefore = finding.at!.start

    const dismissed = dismissFinding(doc, finding, 'instance')
    expect(kept(dismissed).filter((f) => f.check === 'filler')).toHaveLength(0)

    // A whole sentence typed at the top of the section: every offset below it moves.
    const edited = updateSection(dismissed, dismissed.sections[0]!.id, {
      body: `A brand new sentence lands at the head of this section. ${dismissed.sections[0]!.body}`,
    })
    const moved = runChecks(edited).find((f) => f.check === 'filler')!
    expect(moved.at!.start).not.toBe(offsetBefore)

    // The judgement still covers it, at its new place.
    expect(kept(edited).filter((f) => f.check === 'filler')).toHaveLength(0)
  })

  it('holds when text is deleted AFTER it', () => {
    const doc = docWith(
      'And then I just wrote the rest of it plainly, and a long tail followed that nobody needed at all.',
    )
    const dismissed = dismissFinding(doc, fillerAt(doc, 'just'), 'instance')
    const edited = updateSection(dismissed, dismissed.sections[0]!.id, {
      body: 'And then I just wrote the rest of it plainly, and a long tail followed.',
    })
    expect(kept(edited).filter((f) => f.check === 'filler')).toHaveLength(0)
  })

  it('lapses when the words either side of it are rewritten — and says so by asking again', () => {
    const doc = docWith('And then I just wrote the rest of it plainly.')
    const dismissed = dismissFinding(doc, fillerAt(doc, 'just'), 'instance')
    const edited = updateSection(dismissed, dismissed.sections[0]!.id, {
      body: 'Later on she just typed the whole thing out again.',
    })
    // The sentence the writer approved is not the sentence standing there now.
    expect(kept(edited).filter((f) => f.check === 'filler')).toHaveLength(1)
  })

  it('lapses when the words themselves are replaced by a different crutch', () => {
    const doc = docWith('And then I just wrote the rest of it plainly.')
    const dismissed = dismissFinding(doc, fillerAt(doc, 'just'), 'instance')
    const edited = updateSection(dismissed, dismissed.sections[0]!.id, {
      body: 'And then I really wrote the rest of it plainly.',
    })
    expect(kept(edited).filter((f) => f.check === 'filler')).toHaveLength(1)
  })
})

describe('a finding in Packaging is dismissable too', () => {
  it('the description is judged like any other place — the case a durable anchor could not reach', () => {
    const doc = docWith('A short body with nothing to report in it.')
    const withDescription: StudioDocument = {
      ...doc,
      packaging: setPackagingText(packagingOf(doc), 'description', 'الكتاب و المقالة معا هنا'),
    }

    // Packaging's checks are their own call (`runChecks` walks sections), which is why
    // the resolution behind a dismissal has to know both kinds of place.
    const finding = findPackagingArabicHygiene(packagingOf(withDescription)).find(
      (f) => f.sectionId === 'packaging:description',
    )
    expect(finding, 'no packaging finding to judge').toBeDefined()

    const after = dismissFinding(withDescription, finding!, 'instance')
    expect(dismissalsOf(after)).toHaveLength(1)
    expect(dismissalsOf(after)[0]!.sectionId).toBe('packaging:description')
    const { kept: asking } = partitionDismissedFindings(
      after,
      findPackagingArabicHygiene(packagingOf(after)),
    )
    expect(asking.some((f) => f.sectionId === 'packaging:description')).toBe(false)
  })
})

describe('what a dismissal never does', () => {
  it('never edits a word', () => {
    const doc = docWith('And then I just wrote the rest of it plainly.')
    const after = dismissFinding(doc, fillerAt(doc, 'just'), 'instance')
    expect(after.sections[0]!.body).toBe(doc.sections[0]!.body)
  })

  it('never travels to another document', () => {
    const body = 'And then I just wrote the rest of it plainly.'
    const one = docWith(body)
    const judged = dismissFinding(one, fillerAt(one, 'just'), 'class')
    // The same words, the same check, a second piece: a judgement is about THIS writing.
    const other = docWith(body)
    expect(dismissalsOf(judged)).toHaveLength(1)
    expect(kept(judged).filter((f) => f.check === 'filler')).toHaveLength(0)
    expect(kept(other).filter((f) => f.check === 'filler')).toHaveLength(1)
  })

  it('leaves no residue on a document nobody has judged anything in', () => {
    const doc = docWith('A plain body.')
    expect('dismissedFindings' in doc).toBe(false)
    expect(dismissalsOf(doc)).toEqual([])
  })

  it('records the same judgement once, however many times it is pressed', () => {
    const doc = docWith('And then I just wrote the rest of it plainly.')
    const once = dismissFinding(doc, fillerAt(doc, 'just'), 'instance')
    const twice = dismissFinding(once, fillerAt(once, 'just'), 'instance')
    expect(dismissalsOf(twice)).toHaveLength(1)
    expect(twice).toBe(once)
  })

  it('refuses a finding whose span reaches past the text it names', () => {
    const doc = docWith('Short.')
    const stale: CheckFinding = {
      check: 'filler',
      label: 'Filler',
      message: 'stale',
      sectionId: doc.sections[0]!.id,
      sectionTitle: 'Hook',
      snippet: '',
      at: { start: 40, end: 44 },
    }
    expect(describeDismissal(doc, stale, 'instance')).toBeNull()
    expect(dismissFinding(doc, stale, 'instance')).toBe(doc)
  })

  it('refuses a finding whose place has gone', () => {
    const doc = docWith('And then I just wrote the rest of it plainly.')
    const finding = fillerAt(doc, 'just')
    const orphan: CheckFinding = { ...finding, sectionId: 'no-such-section' }
    expect(describeDismissal(doc, orphan, 'instance')).toBeNull()
  })
})

describe('taking a judgement back', () => {
  it('restores every one of them and leaves no key behind', () => {
    const doc = docWith('I just wrote the opening and I really wrote the close as well.')
    const one = dismissFinding(doc, fillerAt(doc, 'just'), 'instance')
    const two = dismissFinding(one, fillerAt(one, 'really'), 'instance')
    expect(kept(two).filter((f) => f.check === 'filler')).toHaveLength(0)

    const restored = restoreDismissedFindings(two)
    expect('dismissedFindings' in restored).toBe(false)
    expect(kept(restored).filter((f) => f.check === 'filler')).toHaveLength(2)
  })

  it('takes back one judgement by its key and leaves the others standing', () => {
    const doc = docWith('I just wrote the opening and I really wrote the close as well.')
    const one = dismissFinding(doc, fillerAt(doc, 'just'), 'instance')
    const two = dismissFinding(one, fillerAt(one, 'really'), 'instance')

    const back = removeDismissal(two, dismissalKey(dismissalsOf(two)[0]!))
    expect(dismissalsOf(back)).toHaveLength(1)
    const asking = kept(back).filter((f) => f.check === 'filler')
    expect(asking.map((f) => back.sections[0]!.body.slice(f.at!.start, f.at!.end))).toEqual(['just'])
  })

  it('taking back the last one leaves no key behind either', () => {
    const doc = docWith('And then I just wrote the rest of it plainly.')
    const one = dismissFinding(doc, fillerAt(doc, 'just'), 'instance')
    const back = removeDismissal(one, dismissalKey(dismissalsOf(one)[0]!))
    expect('dismissedFindings' in back).toBe(false)
  })

  it('a key nothing was stored under changes nothing', () => {
    const doc = docWith('And then I just wrote the rest of it plainly.')
    const one = dismissFinding(doc, fillerAt(doc, 'just'), 'instance')
    expect(removeDismissal(one, 'no-such-key')).toBe(one)
  })

  it('is a no-op on a document with nothing judged', () => {
    const doc = docWith('A plain body.')
    expect(restoreDismissedFindings(doc)).toBe(doc)
  })
})

describe('the panel can still see what was set aside', () => {
  it('partition hands back both halves, never only the survivors', () => {
    const doc = docWith('I just wrote the opening and I really wrote the close as well.')
    const judged = dismissFinding(doc, fillerAt(doc, 'just'), 'instance')
    const { kept: asking, dismissed } = partitionDismissedFindings(judged, runChecks(judged))

    expect(dismissed).toHaveLength(1)
    expect(dismissed[0]!.check).toBe('filler')
    expect(asking.some((f) => f.check === 'filler')).toBe(true)
    expect(asking).not.toContain(dismissed[0])
  })
})
