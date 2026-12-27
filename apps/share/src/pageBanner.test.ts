import { describe, expect, it } from 'vitest'
import { buildGoneHtml, buildHandoffBannerHtml, commentsLayerScriptTag } from './pageBanner'

describe('buildHandoffBannerHtml', () => {
  it('names who it is for, when it ends, and links to the privacy page', () => {
    const html = buildHandoffBannerHtml({
      forWhom: 'my editor',
      expiresAtIso: '2026-10-01T00:00:00.000Z',
      privacyUrl: 'https://katibstudio.com/en/privacy',
    })
    expect(html).toContain('my editor')
    expect(html).toContain('2026-10-01')
    expect(html).not.toContain('00:00:00') // the date only — plain, no time-of-day noise
    expect(html).toContain('href="https://katibstudio.com/en/privacy"')
    expect(html).toContain('rel="noreferrer noopener"')
    expect(html).toContain('Katib Studio')
  })

  it('escapes a writer-typed "for whom" so it cannot break out of the markup', () => {
    const html = buildHandoffBannerHtml({
      forWhom: '<script>alert(1)</script>',
      expiresAtIso: '2026-10-01T00:00:00.000Z',
      privacyUrl: 'https://katibstudio.com/en/privacy',
    })
    expect(html).not.toContain('<script>alert(1)</script>')
    expect(html).toContain('&lt;script&gt;')
  })
})

describe('the lines above an Arabic page', () => {
  it('are in Arabic, with the name and the day in their own direction', () => {
    const html = buildHandoffBannerHtml({ forWhom: 'Tareq <b>', expiresAtIso: '2026-10-01T00:00:00.000Z', privacyUrl: 'https://katibstudio.com/en/privacy', lang: 'ar' })
    expect(html).toContain('dir="rtl"')
    expect(html).toContain('<bdi>Tareq &lt;b&gt;</bdi>')
    expect(html).toContain('الخصوصية')
    expect(html).not.toContain('Sent from')
  })
})

describe('buildGoneHtml', () => {
  it('says nothing more than that the link is unknown or the page is gone', () => {
    const unknown = buildGoneHtml('unknown')
    const gone = buildGoneHtml('gone')
    expect(unknown).not.toBe(gone)
    expect(unknown).toContain('<html')
    expect(gone).toContain('<html')
  })
})

describe('commentsLayerScriptTag', () => {
  it('carries the given nonce and points at the built asset', () => {
    const tag = commentsLayerScriptTag('abc123')
    expect(tag).toBe('<script type="module" nonce="abc123" src="/assets/comments.js"></script>')
  })
})
