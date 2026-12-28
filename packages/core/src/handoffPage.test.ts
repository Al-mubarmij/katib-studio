import { describe, expect, it } from 'vitest'
import { reanchorDurableTextRange } from './textRange'
import {
  captureCommentAnchor,
  HANDOFF_PAGE_LIMITS,
  parseCreatePageRequest,
  parseCreatePageResponse,
  parseNewCommentRequest,
  parsePageComment,
  parsePageState,
  type CreatePageRequest,
  type CreatePageResponse,
  type NewCommentRequest,
  type PageComment,
  type PageState,
} from './handoffPage'

describe('HANDOFF_PAGE_LIMITS', () => {
  it('carries every named limit, exactly', () => {
    expect(HANDOFF_PAGE_LIMITS).toEqual({
      htmlBytes: 1_000_000,
      pictureBytes: 5_000_000,
      picturesBytes: 60_000_000,
      picturesPerPage: 300,
      commentChars: 2_000,
      commentsPerPage: 200,
      answersPerPage: 500,
      answerKeyChars: [16, 64],
      pressesPerPage: 1_000,
      answerOnChars: 80,
      labelChars: 80,
      nameChars: 80,
      expiryDays: [7, 14, 30, 90],
      defaultExpiryDays: 14,
      keepAfterEndDays: 30,
    })
  })
})

describe('parseCreatePageRequest', () => {
  const good: CreatePageRequest = {
    html: '<!doctype html><html><body>hello</body></html>',
    forWhom: 'my editor',
    expiresInDays: 14,
    lang: 'en',
    dir: 'ltr',
  }

  it('accepts a well-formed request', () => {
    expect(parseCreatePageRequest(good)).toEqual(good)
  })

  it('accepts every allowed expiry', () => {
    for (const expiresInDays of HANDOFF_PAGE_LIMITS.expiryDays) {
      expect(parseCreatePageRequest({ ...good, expiresInDays })).toEqual({ ...good, expiresInDays })
    }
  })

  it('refuses junk', () => {
    const junk = [
      null,
      undefined,
      'a string',
      [],
      {},
      { ...good, html: '' },
      { ...good, html: '   ' },
      { ...good, html: 42 },
      { ...good, html: 'x'.repeat(HANDOFF_PAGE_LIMITS.htmlBytes + 1) },
      { ...good, forWhom: '' },
      { ...good, forWhom: '   ' },
      { ...good, forWhom: 'a'.repeat(HANDOFF_PAGE_LIMITS.labelChars + 1) },
      { ...good, expiresInDays: 15 },
      { ...good, expiresInDays: '14' },
      { ...good, expiresInDays: 14.5 },
      { ...good, lang: '' },
      { ...good, dir: 'auto' },
      { ...good, dir: 'LTR' },
      { ...good, extra: true },
      (() => {
        const { dir: _dir, ...rest } = good
        return rest
      })(),
    ]
    for (const value of junk) expect(parseCreatePageRequest(value)).toBeNull()
  })

  it('measures the HTML cap in UTF-8 bytes, not JS string length — an Arabic page can be denser', () => {
    // Each Arabic letter is one UTF-16 code unit but two UTF-8 bytes, so a string of
    // JS length just under the byte cap can still overflow it.
    const arabicHtml = 'ا'.repeat(HANDOFF_PAGE_LIMITS.htmlBytes - 10)
    expect(parseCreatePageRequest({ ...good, html: arabicHtml })).toBeNull()
  })
})

describe('parseCreatePageResponse', () => {
  const good: CreatePageResponse = {
    id: 'page-1',
    url: 'https://share.katibstudio.com/p/abc123',
    ownerKey: 'owner-secret',
    createdAt: '2026-09-17T00:00:00.000Z',
    expiresAt: '2026-10-01T00:00:00.000Z',
  }

  it('accepts a well-formed response', () => {
    expect(parseCreatePageResponse(good)).toEqual(good)
  })

  it('refuses junk', () => {
    const junk = [
      null,
      'x',
      { ...good, id: '' },
      { ...good, url: 'not a url' },
      { ...good, url: '' },
      { ...good, ownerKey: '' },
      { ...good, createdAt: 'yesterday' },
      { ...good, expiresAt: '2026-10-01' },
      { ...good, extra: 1 },
    ]
    for (const value of junk) expect(parseCreatePageResponse(value)).toBeNull()
  })
})

describe('parsePageState', () => {
  const good: PageState = {
    id: 'page-1',
    createdAt: '2026-09-17T00:00:00.000Z',
    expiresAt: '2026-10-01T00:00:00.000Z',
    takenBackAt: null,
    openCount: 0,
    lastOpenedAt: null,
    commentCount: 0,
  }

  it('accepts a well-formed state, taken back or not', () => {
    expect(parsePageState(good)).toEqual(good)
    const takenBack: PageState = {
      ...good,
      takenBackAt: '2026-09-18T00:00:00.000Z',
      openCount: 3,
      lastOpenedAt: '2026-09-18T00:00:00.000Z',
      commentCount: 2,
    }
    expect(parsePageState(takenBack)).toEqual(takenBack)
  })

  it('refuses junk', () => {
    const junk = [
      null,
      { ...good, openCount: -1 },
      { ...good, openCount: 1.5 },
      { ...good, openCount: '0' },
      { ...good, commentCount: -1 },
      { ...good, takenBackAt: 'not-a-date' },
      { ...good, lastOpenedAt: 'not-a-date' },
      { ...good, extra: true },
    ]
    for (const value of junk) expect(parsePageState(value)).toBeNull()
  })
})

describe('captureCommentAnchor', () => {
  it('captures the same shape captureDurableTextRange would, minus id and state', () => {
    const text = 'The quick brown fox jumps over the lazy dog.'
    const anchor = captureCommentAnchor(text, 4, 9) // "quick"
    expect(anchor).toEqual({
      quote: 'quick',
      prefix: 'The ',
      suffix: ' brown fox jumps over the lazy d',
      start: 4,
      end: 9,
    })
  })

  it('refuses an empty or out-of-bounds range, exactly as captureDurableTextRange does', () => {
    const text = 'short text'
    expect(captureCommentAnchor(text, 3, 3)).toBeNull()
    expect(captureCommentAnchor(text, 0, text.length + 1)).toBeNull()
    expect(captureCommentAnchor(text, -1, 3)).toBeNull()
  })

  it('round trips through the studio\'s real re-anchor function, unchanged text', () => {
    const text = 'Yesterday the writer typed a whole paragraph about the sea.'
    const anchor = captureCommentAnchor(text, 22, 31) // "typed a w"
    expect(anchor).not.toBeNull()
    const reanchored = reanchorDurableTextRange({ ...anchor!, id: 'x', state: 'attached' }, text)
    expect(reanchored.state).toBe('attached')
    expect(reanchored.start).toBe(22)
    expect(reanchored.end).toBe(31)
  })

  it('round trips after the surrounding text has changed, by quote and context alone', () => {
    const original = 'The writer typed a whole paragraph about the sea.'
    const anchor = captureCommentAnchor(original, 4, 10) // "writer"
    expect(anchor).not.toBeNull()
    const edited = 'Later, the writer typed a whole paragraph about the sea and the sky.'
    const reanchored = reanchorDurableTextRange({ ...anchor!, id: 'x', state: 'attached' }, edited)
    expect(reanchored.state).toBe('attached')
    expect(edited.slice(reanchored.start, reanchored.end)).toBe('writer')
  })

  it('comes back detached, honestly, when the quoted words are gone', () => {
    const original = 'The writer typed a whole paragraph about the sea.'
    const anchor = captureCommentAnchor(original, 4, 10) // "writer"
    expect(anchor).not.toBeNull()
    const edited = 'Nothing here resembles the original sentence at all.'
    const reanchored = reanchorDurableTextRange({ ...anchor!, id: 'x', state: 'attached' }, edited)
    expect(reanchored.state).toBe('detached')
  })
})

describe('parsePageComment and parseNewCommentRequest', () => {
  const anchor = captureCommentAnchor('The quick brown fox jumps over the lazy dog.', 4, 9)!

  const goodComment: PageComment = {
    id: 'c1',
    sectionId: 'sec-1',
    quote: anchor.quote,
    prefix: anchor.prefix,
    suffix: anchor.suffix,
    start: anchor.start,
    end: anchor.end,
    body: 'This word should be stronger.',
    authorName: 'Sam',
    authorDir: 'ltr',
    createdAt: '2026-09-17T00:00:00.000Z',
  }

  it('accepts a well-formed comment', () => {
    expect(parsePageComment(goodComment)).toEqual(goodComment)
  })

  it('accepts the same shape minus id/createdAt as a new comment request', () => {
    const { id: _id, createdAt: _createdAt, ...request } = goodComment
    const good: NewCommentRequest = request
    expect(parseNewCommentRequest(good)).toEqual(good)
  })

  it('refuses a comment whose end/start does not match the quote length', () => {
    expect(parsePageComment({ ...goodComment, end: goodComment.end + 1 })).toBeNull()
  })

  it('refuses a comment over the body character cap, counted in graphemes', () => {
    expect(parsePageComment({ ...goodComment, body: 'a'.repeat(HANDOFF_PAGE_LIMITS.commentChars + 1) })).toBeNull()
  })

  it('refuses a comment over the author-name character cap', () => {
    expect(parsePageComment({ ...goodComment, authorName: 'a'.repeat(HANDOFF_PAGE_LIMITS.nameChars + 1) })).toBeNull()
  })

  it('refuses context longer than the studio\'s own anchor width', () => {
    expect(parsePageComment({ ...goodComment, prefix: 'a'.repeat(33) })).toBeNull()
    expect(parsePageComment({ ...goodComment, suffix: 'a'.repeat(33) })).toBeNull()
  })

  it('refuses an empty quote, a blank body, a blank name, or a bad direction', () => {
    expect(parsePageComment({ ...goodComment, quote: '' })).toBeNull()
    expect(parsePageComment({ ...goodComment, body: '   ' })).toBeNull()
    expect(parsePageComment({ ...goodComment, authorName: '' })).toBeNull()
    expect(parsePageComment({ ...goodComment, authorDir: 'auto' })).toBeNull()
  })

  it('refuses an extra or missing field on either shape', () => {
    expect(parsePageComment({ ...goodComment, extra: true })).toBeNull()
    const { id: _id, ...withoutId } = goodComment
    expect(parseNewCommentRequest({ ...withoutId, extra: true })).toBeNull()
    expect(parseNewCommentRequest(goodComment)).toBeNull() // still carries id/createdAt
  })

  it('refuses junk outright', () => {
    for (const value of [null, 'x', [], 42, {}]) {
      expect(parsePageComment(value)).toBeNull()
      expect(parseNewCommentRequest(value)).toBeNull()
    }
  })
})
