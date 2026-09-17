/**
 * The reader's link (L-1) — the comments layer's pure logic, kept apart from
 * `comments.ts`'s DOM code so it runs under plain `vitest`/Node with no browser at
 * all. `comments.ts` is the thin, untested-directly glue (selection listening,
 * building the popup, calling `fetch`) that calls straight into these functions;
 * this split mirrors `pageRewrite.ts`'s own header note about `HTMLRewriter`.
 */

import { HANDOFF_PAGE_LIMITS, type NewCommentRequest, type PageComment } from '@katib/core/handoffPage'

// ---------------------------------------------------------------------------
// The honest rule for a selection that spans two `<pre>` elements (reader's-link
// grounding §B): within one `<pre>`, no special case; across two, clip to the
// one where the selection STARTED and say so. Across two `<section>`s never
// happens here — the caller only ever offers "Comment" once both ends share one
// `data-section-id`, checked by identity before this function is reached.
// ---------------------------------------------------------------------------

export type CommentTargetResolution =
  | { ok: true; preId: string; clipped: boolean }
  | { ok: false }

/**
 * `startPreId`/`endPreId` are whatever the caller uses to identify a `<pre>`
 * uniquely (an id, an index, an object it treats as an identity token) — this
 * function never touches a DOM node, only compares the two given values.
 */
export function resolveCommentTarget(startPreId: string | null, endPreId: string | null): CommentTargetResolution {
  if (startPreId === null || endPreId === null) return { ok: false }
  return { ok: true, preId: startPreId, clipped: startPreId !== endPreId }
}

// ---------------------------------------------------------------------------
// Building the request the server accepts — pure mapping, no network.
// ---------------------------------------------------------------------------

export interface ComposedComment {
  sectionId: string
  anchor: { quote: string; prefix: string; suffix: string; start: number; end: number }
  body: string
  authorName: string
  authorDir: 'ltr' | 'rtl'
}

export function buildNewCommentRequest(input: ComposedComment): NewCommentRequest {
  return {
    sectionId: input.sectionId,
    quote: input.anchor.quote,
    prefix: input.anchor.prefix,
    suffix: input.anchor.suffix,
    start: input.anchor.start,
    end: input.anchor.end,
    body: input.body,
    authorName: input.authorName,
    authorDir: input.authorDir,
  }
}

// ---------------------------------------------------------------------------
// Composing limits — the same caps the server enforces (`HANDOFF_PAGE_LIMITS`),
// checked client-side first so a reader learns instantly, not after a round trip.
// ---------------------------------------------------------------------------

function graphemeLength(text: string): number {
  let count = 0
  for (const _char of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)) count += 1
  return count
}

export interface ComposeLimitCheck {
  bodyOk: boolean
  nameOk: boolean
}

export function checkComposeLimits(body: string, authorName: string): ComposeLimitCheck {
  return {
    bodyOk: body.trim().length > 0 && graphemeLength(body) <= HANDOFF_PAGE_LIMITS.commentChars,
    nameOk: authorName.trim().length > 0 && graphemeLength(authorName) <= HANDOFF_PAGE_LIMITS.nameChars,
  }
}

// ---------------------------------------------------------------------------
// Rendering the existing comments beside the text they quote — pure string
// building, escaped, no DOM. `comments.ts` sets the result as one container's
// `innerHTML` once per fetch.
// ---------------------------------------------------------------------------

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function renderCommentListHtml(comments: readonly PageComment[]): string {
  // An empty list says nothing: a line under every section announcing no comments is noise.
  if (comments.length === 0) return ''
  return comments
    .map((comment) => {
      const dir = comment.authorDir === 'rtl' ? 'rtl' : 'ltr'
      return (
        `<article class="katib-comment" data-section-id="${escapeHtml(comment.sectionId)}">` +
        `<blockquote class="katib-comment-quote">${escapeHtml(comment.quote)}</blockquote>` +
        `<p class="katib-comment-body" dir="${dir}">${escapeHtml(comment.body)}</p>` +
        `<p class="katib-comment-author" dir="${dir}">${escapeHtml(comment.authorName)}</p>` +
        `</article>`
      )
    })
    .join('')
}

// ---------------------------------------------------------------------------
// The reader's token, from the page's own address — `/p/<token>` or
// `/p/<token>/...`; `null` if this script is somehow loaded from anywhere else.
// ---------------------------------------------------------------------------

export function readTokenFromPathname(pathname: string): string | null {
  const match = /^\/p\/([^/]+)/.exec(pathname)
  return match ? match[1]! : null
}
