/**
 * The reader's link (L-1) — the plain HTML strings the served page carries: the
 * banner at the top (who it is for, when it ends, where it came from), the small
 * page shown instead of the writer's own when a link is unknown or gone, and the
 * `<script>` tag that loads the comments layer. Every string here is checked
 * against `docs/studio/reference/ai-writing-signs.md`: one plain sentence, said
 * once, no filler.
 *
 * Pure string-building only — no `HTMLRewriter`, so this file is fully covered by
 * plain `vitest` under Node (unlike `pageRewrite.ts`, which needs the Workers
 * runtime and is smoke-tested instead).
 */

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function escapeAttribute(text: string): string {
  return escapeHtml(text)
}

/** `2026-10-01T00:00:00.000Z` to `2026-10-01` — plain, unambiguous, no locale guessing. */
function isoDateOnly(iso: string): string {
  return iso.slice(0, 10)
}

export interface HandoffBannerInput {
  forWhom: string
  expiresAtIso: string
  privacyUrl: string
  /** The page's own language: an Arabic page has these lines in Arabic. */
  lang?: string
}

export function buildHandoffBannerHtml(input: HandoffBannerInput): string {
  const forWhom = escapeHtml(input.forWhom)
  const expiresOn = escapeHtml(isoDateOnly(input.expiresAtIso))
  const privacyUrl = escapeAttribute(input.privacyUrl)
  if (/^ar\b/i.test(input.lang ?? '')) {
    return (
      `<div class="katib-handoff-banner" role="note" lang="ar" dir="rtl">` +
      `<p>أُرسلت هذه الصفحة من استديو الكاتب إلى <bdi>${forWhom}</bdi>.</p>` +
      `<p>ينتهي هذا الرابط في <bdi>${expiresOn}</bdi>.</p>` +
      `<p><a href="${privacyUrl}" rel="noreferrer noopener">الخصوصية</a></p>` +
      `</div>`
    )
  }
  return (
    `<div class="katib-handoff-banner" role="note">` +
    `<p>Sent from Katib Studio, for ${forWhom}.</p>` +
    `<p>This link ends on ${expiresOn}.</p>` +
    `<p><a href="${privacyUrl}" rel="noreferrer noopener">Privacy</a></p>` +
    `</div>`
  )
}

export type GoneReason = 'unknown' | 'gone'

const GONE_PAGE_TEXT: Record<GoneReason, string> = {
  unknown: 'There is no page here.',
  gone: 'This page is no longer available.',
}

export function buildGoneHtml(reason: GoneReason): string {
  const message = GONE_PAGE_TEXT[reason]
  return (
    `<!doctype html><html lang="en" dir="ltr"><head><meta charset="utf-8">` +
    `<title>Katib Studio</title></head>` +
    `<body><main><p>${message}</p></main></body></html>`
  )
}

export function commentsLayerScriptTag(nonce: string): string {
  return `<script type="module" nonce="${escapeAttribute(nonce)}" src="/assets/comments.js"></script>`
}
