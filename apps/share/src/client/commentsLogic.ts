/**
 * The reader's link (L-1) — the comments layer's pure logic, kept apart from
 * `comments.ts`'s DOM code so it runs under plain `vitest`/Node with no browser at
 * all. `comments.ts` is the thin, untested-directly glue (selection listening,
 * building the popup, calling `fetch`) that calls straight into these functions;
 * this split mirrors `pageRewrite.ts`'s own header note about `HTMLRewriter`.
 */

import { HANDOFF_PAGE_LIMITS, type NewCommentRequest, type PageComment } from '@katib/core/handoffPage'
import { directionOfText } from '@katib/core/passageLanguage'

// ---------------------------------------------------------------------------
// The honest rule for a selection that spans two `<pre>` elements (reader's-link
// grounding §B): within one `<pre>`, no special case; across two, clip to the
// one where the selection STARTED and say so. A selection with one end outside
// every `<pre>` is clipped the same way to the `<pre>` the other end is in: a
// triple-click ends at the start of the next block, and a drag runs past the
// line or begins on the heading above it, and each still means those words.
// ---------------------------------------------------------------------------

export type CommentTargetResolution =
  | { ok: true; preId: string; clipped: boolean; fromStart: boolean }
  | { ok: false }

/**
 * `startPreId`/`endPreId` are whatever the caller uses to identify a `<pre>`
 * uniquely (an id, an index, an object it treats as an identity token) — this
 * function never touches a DOM node, only compares the two given values.
 */
export function resolveCommentTarget(startPreId: string | null, endPreId: string | null): CommentTargetResolution {
  if (startPreId !== null) return { ok: true, preId: startPreId, clipped: startPreId !== endPreId, fromStart: false }
  if (endPreId !== null) return { ok: true, preId: endPreId, clipped: false, fromStart: true }
  return { ok: false }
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
// The existing comments beside the text they quote: what each row shows, no DOM.
// `comments.ts` builds each row as elements and sets every word as text (ADR
// 0254), never as markup, so nothing a reader typed is ever read as HTML.
// ---------------------------------------------------------------------------

export interface CommentRow {
  sectionId: string
  quote: string
  body: string
  authorName: string
  dir: 'ltr' | 'rtl'
}

export function commentRows(comments: readonly PageComment[]): CommentRow[] {
  // An empty list says nothing: a line under every section announcing no comments is noise.
  return comments.map((comment) => ({
    sectionId: comment.sectionId,
    quote: comment.quote,
    body: comment.body,
    authorName: comment.authorName,
    // The comment's own way; one with no letter in it, a number, as it was typed.
    dir: directionOfText(comment.body) ?? (comment.authorDir === 'rtl' ? 'rtl' : 'ltr'),
  }))
}

// ---------------------------------------------------------------------------
// The reader's token, from the page's own address — `/p/<token>` or
// `/p/<token>/...`; `null` if this script is somehow loaded from anywhere else.
// ---------------------------------------------------------------------------

export function readTokenFromPathname(pathname: string): string | null {
  const match = /^\/p\/([^/]+)/.exec(pathname)
  return match ? match[1]! : null
}
