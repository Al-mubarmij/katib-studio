import { describe, expect, it } from 'vitest'
import { HANDOFF_PAGE_LIMITS, type PageComment } from '@katib/core/handoffPage'
import {
  buildNewCommentRequest,
  checkComposeLimits,
  readTokenFromPathname,
  commentRows,
  resolveCommentTarget,
} from './commentsLogic'

describe('resolveCommentTarget', () => {
  it('refuses when neither end of the selection is inside a <pre>', () => {
    expect(resolveCommentTarget(null, null)).toEqual({ ok: false })
  })

  it('accepts a selection inside one <pre>, unclipped', () => {
    expect(resolveCommentTarget('pre-1', 'pre-1')).toEqual({ ok: true, preId: 'pre-1', clipped: false, fromStart: false })
  })

  it('clips to the <pre> the selection started in, when it crosses two', () => {
    expect(resolveCommentTarget('pre-1', 'pre-2')).toEqual({ ok: true, preId: 'pre-1', clipped: true, fromStart: false })
  })

  it('clips a selection that runs past its <pre>, as a triple-click does, to that <pre>\'s end', () => {
    expect(resolveCommentTarget('pre-1', null)).toEqual({ ok: true, preId: 'pre-1', clipped: true, fromStart: false })
  })

  it('starts a selection begun above its <pre> at that <pre>\'s first character', () => {
    expect(resolveCommentTarget(null, 'pre-1')).toEqual({ ok: true, preId: 'pre-1', clipped: false, fromStart: true })
  })
})

describe('buildNewCommentRequest', () => {
  it('maps the anchor and the composed fields onto the wire shape', () => {
    const request = buildNewCommentRequest({
      sectionId: 's1',
      anchor: { quote: 'quick', prefix: 'The ', suffix: ' brown', start: 4, end: 9 },
      body: 'Make this punchier.',
      authorName: 'Sam',
      authorDir: 'ltr',
    })
    expect(request).toEqual({
      sectionId: 's1',
      quote: 'quick',
      prefix: 'The ',
      suffix: ' brown',
      start: 4,
      end: 9,
      body: 'Make this punchier.',
      authorName: 'Sam',
      authorDir: 'ltr',
    })
  })
})

describe('checkComposeLimits', () => {
  it('accepts a normal body and name', () => {
    expect(checkComposeLimits('Tighten this line.', 'Sam')).toEqual({ bodyOk: true, nameOk: true })
  })

  it('refuses a blank body or a blank name', () => {
    expect(checkComposeLimits('   ', 'Sam')).toEqual({ bodyOk: false, nameOk: true })
    expect(checkComposeLimits('Fine.', '   ')).toEqual({ bodyOk: true, nameOk: false })
  })

  it('refuses a body or name over its character cap, counted in graphemes', () => {
    expect(checkComposeLimits('a'.repeat(HANDOFF_PAGE_LIMITS.commentChars + 1), 'Sam').bodyOk).toBe(false)
    expect(checkComposeLimits('Fine.', 'a'.repeat(HANDOFF_PAGE_LIMITS.nameChars + 1)).nameOk).toBe(false)
  })

  it('accepts exactly at the cap', () => {
    expect(checkComposeLimits('a'.repeat(HANDOFF_PAGE_LIMITS.commentChars), 'a'.repeat(HANDOFF_PAGE_LIMITS.nameChars))).toEqual({
      bodyOk: true,
      nameOk: true,
    })
  })
})

describe('commentRows', () => {
  const comment: PageComment = {
    id: 'c1',
    sectionId: 's1',
    quote: 'quick',
    prefix: 'The ',
    suffix: ' brown',
    start: 4,
    end: 9,
    body: 'Make this punchier.',
    authorName: 'Sam',
    authorDir: 'ltr',
    createdAt: '2026-09-17T00:00:00.000Z',
  }

  it('gives no row for an empty list: a line under every section saying so is noise', () => {
    expect(commentRows([])).toEqual([])
  })

  it('gives the quote, the body, the author, and the way the comment runs', () => {
    expect(commentRows([comment, { ...comment, id: 'c2', body: 'Instagram ما يحتاج هذا', authorName: 'مها' }, { ...comment, id: 'c3', body: '٥٠٪', authorDir: 'rtl' }])).toEqual([
      { sectionId: 's1', quote: 'quick', body: 'Make this punchier.', authorName: 'Sam', dir: 'ltr' },
      { sectionId: 's1', quote: 'quick', body: 'Instagram ما يحتاج هذا', authorName: 'مها', dir: 'rtl' },
      { sectionId: 's1', quote: 'quick', body: '٥٠٪', authorName: 'Sam', dir: 'rtl' },
    ])
  })

  it('carries a body that looks like markup as the very characters typed: it is shown as text, never as HTML (ADR 0254)', () => {
    expect(commentRows([{ ...comment, body: '<script>alert(1)</script>' }])[0]!.body).toBe('<script>alert(1)</script>')
  })
})

describe('readTokenFromPathname', () => {
  it('reads the token from /p/:token and /p/:token/anything', () => {
    expect(readTokenFromPathname('/p/abc123')).toBe('abc123')
    expect(readTokenFromPathname('/p/abc123/comments')).toBe('abc123')
  })

  it('answers null for a path with no token', () => {
    expect(readTokenFromPathname('/p/')).toBeNull()
    expect(readTokenFromPathname('/')).toBeNull()
    expect(readTokenFromPathname('/api/pages')).toBeNull()
  })
})
