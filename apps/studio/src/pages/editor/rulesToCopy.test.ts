/** Rules from another project (ADR 0257 VD-17): who has any, what each would do here, and the lists after. */
import { describe, expect, it } from 'vitest'
import type { SharedCopy } from '@/shared/persistence/sharedCopiesStore'
import { projectsWithRules, rulesToCopy, withTaken, type Rules } from './rulesToCopy'

const review = (...words: string[]) => ({ reviewList: words.map((word) => ({ avoid: [word] })) })
const project = (id: string, updatedAt: string, metadata: Record<string, unknown> = {}, sharedId?: string) => ({ id, title: `${id}’s title`, updatedAt, metadata, ...(sharedId && { sharedId }) })
const copyOf = (sharedId: string, updatedAt: string, metadata: Record<string, unknown>, more: Partial<SharedCopy> = {}) =>
  ({ sharedId, listing: { name: `${sharedId}’s name`, trashedAt: null }, snapshot: { records: { collections: { project: { p: { title: 'Older name', updatedAt, metadata } } } } }, ...more }) as unknown as SharedCopy
const rules = (say: Rules['say-instead'] = [], check: Rules['review-list'] = []): Rules => ({ 'say-instead': say, 'review-list': check })

describe('the projects rules can be copied from', () => {
  it('are the others with rules their writer wrote, the one changed last first', () => {
    const own = [
      project('open', '2026-12-09', review('a')),
      project('old', '2026-12-01', review('b')),
      project('new', '2026-12-05', { constraints: [{ id: 'say-instead', rules: [{ avoid: ['c'], instead: 'd' }] }] }),
      project('campaign', '2026-12-08', { projectTypeId: 'project.campaign' }),
      project('cleared', '2026-12-08', { constraints: [] }),
    ]
    expect(projectsWithRules(own, [], { id: 'open' }).map(({ id }) => id)).toEqual(['new', 'old'])
  })

  it('take in the account’s, once each, without the open one, one in the Trash or one no longer shared', () => {
    const own = [project('mine', '2026-12-01', review('a'), 's-mine')]
    const copies = [
      copyOf('s-mine', '2026-12-02', review('a')),
      copyOf('s-open', '2026-12-02', review('a')),
      copyOf('s-one', '2026-12-03', review('a')),
      copyOf('s-trash', '2026-12-04', review('a'), { listing: { name: 'x', trashedAt: 1 } as SharedCopy['listing'] }),
      copyOf('s-ended', '2026-12-04', review('a'), { endedAt: 1 }),
      copyOf('s-unread', '2026-12-04', {}, { snapshot: null }),
    ]
    expect(projectsWithRules(own, copies, { id: 'local', sharedId: 's-open' }).map(({ id, title }) => [id, title])).toEqual([['s-one', 's-one’s name'], ['mine', 'mine’s title']])
  })
})

describe('what a rule of another project does here', () => {
  const here = rules([{ avoid: ['Boat', 'craft'], instead: 'ship', changed: '2026-01-01' }], [{ avoid: ['تعويض'], reason: 'اسأل المحامي' }])

  it('is nothing where it is here word for word, whatever its date, and a new rule beside it otherwise', () => {
    const from = rules([{ avoid: ['craft', 'boat '], instead: 'ship', changed: '2026-02-02' }], [{ avoid: ['تعويض'], reason: 'اسأل المحامي' }, { avoid: ['حصري'] }])
    expect(rulesToCopy(from, here).map(({ kind, same, here: like }) => [kind, same, like])).toEqual([['say-instead', true, undefined], ['review-list', true, undefined], ['review-list', false, undefined]])
  })

  it('is to take the place of the one with the same words that says otherwise, where it stands', () => {
    const from = rules([{ avoid: ['boat', 'craft'], instead: 'ferry' }, { avoid: ['boat'], instead: 'vessel' }])
    const [first, second] = rulesToCopy(from, here)
    expect(first).toMatchObject({ same: false, here: here['say-instead'][0] })
    // Some of the words is another rule, and is added.
    expect(second!.here).toBeUndefined()
    expect(withTaken([...here['say-instead'], { avoid: ['cheap'] }], [first!, second!]).map(({ avoid, instead }) => [avoid.join(), instead])).toEqual([['boat,craft', 'ferry'], ['cheap', undefined], ['boat', 'vessel']])
  })

  it('does not cross kinds: a word to check here is no rule for what to say', () => {
    expect(rulesToCopy(rules([{ avoid: ['تعويض'], instead: 'دفعة' }]), here)[0]).toMatchObject({ same: false })
    expect(rulesToCopy(rules([{ avoid: ['تعويض'], instead: 'دفعة' }]), here)[0]!.here).toBeUndefined()
  })
})
