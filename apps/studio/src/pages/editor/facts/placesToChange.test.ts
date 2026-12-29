/** What a fact's row and its page call the places to change (ADR 0259 point 5). */
import { expect, it } from 'vitest'
import { newFact, sayFact, settleFact } from '@katib/core/projectFacts'
import { leftOf, nowCalled, type FactRow } from './useFacts'

const NOW = '2026-02-07T09:00:00.000Z'
const price = newFact('89 riyals', 'en', { id: 'price', now: NOW, wordingId: 'first' })
const raised = sayFact(price, 'en', '109 riyals', { id: 'second', now: '2026-03-07T09:00:00.000Z' })
const overruled = <F extends typeof price>(fact: F) => settleFact(fact, 'overruled', { by: 'Saud', on: '2026-03-08', now: '2026-03-08T09:00:00.000Z' })
const row = (old: boolean) => ({ place: { old, ...(old && { wording: { words: '89 riyals' } }) } }) as unknown as FactRow

it('calls every place of an overruled fact one that still says it, and none of a fact that stands', () => {
  expect([nowCalled(price), leftOf(price, [row(false)])]).toEqual(['89', []])
  expect([nowCalled(overruled(price)), leftOf(overruled(price), [row(false)])]).toEqual(['Still said', ['Still said']])
  expect(leftOf(overruled(price), [])).toEqual([])
})

it('names the places with the words before apart from those, as the headings of its page do', () => {
  expect(leftOf(raised, [row(true), row(false)])).toEqual(['Still 89'])
  expect(leftOf(overruled(raised), [row(true), row(false)])).toEqual(['Still 89', 'Still said'])
  expect(leftOf(overruled(raised), [row(true)])).toEqual(['Still 89'])
})
