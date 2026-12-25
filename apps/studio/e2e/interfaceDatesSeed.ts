/** What the checks of the interface's dates read, on the desk and on a phone. Not a `.spec` file. */
const AT = '2026-12-20T09:00:00.000Z'
const AUTHOR = { id: 'user-maya', name: 'Maya' }

/** A comment and its reply, on the opening words of `motifsSeed.ts`'s English project. */
export const COMMENTED = {
  comments: [
    {
      id: 'c1',
      anchor: { id: 'c1-at', sectionId: 'one-s1', start: 4, end: 13, quote: 'blue door', prefix: 'The ', suffix: ' was', state: 'attached' },
      body: 'Which door?', state: 'open', createdAt: AT, updatedAt: AT, author: AUTHOR,
      replies: [{ id: 'r1', body: 'The one by the sea.', createdAt: AT, updatedAt: AT, author: AUTHOR }],
    },
  ],
}

/** An Arabic letter or digit, in a project that has none. */
export const NOT_ENGLISH = /[\u0600-\u06ff]+/g
