import { describe, expect, it } from 'vitest'
import { API_SECURITY_HEADERS, buildHandoffCsp, gonePageHeaders, handoffPageHeaders, newCspNonce, STRICT_TRANSPORT_SECURITY } from './pageSecurityHeaders'

/** ADR 0254: the one HSTS value, the site's own (`apps/web/deploy/headers.mjs`), on every set. */
describe('Strict-Transport-Security', () => {
  it('is the site\'s value, two years with subdomains and no preload, on every set this server answers with', () => {
    expect(STRICT_TRANSPORT_SECURITY).toBe('max-age=63072000; includeSubDomains')
    expect(API_SECURITY_HEADERS['Strict-Transport-Security']).toBe(STRICT_TRANSPORT_SECURITY)
    expect(handoffPageHeaders('n')['Strict-Transport-Security']).toBe(STRICT_TRANSPORT_SECURITY)
    expect(gonePageHeaders()['Strict-Transport-Security']).toBe(STRICT_TRANSPORT_SECURITY)
  })
})

describe('gonePageHeaders', () => {
  it('serves the refused page as HTML that loads and runs nothing, with the same set as a served page', () => {
    const headers = gonePageHeaders()
    expect(headers['Content-Type']).toBe('text/html; charset=utf-8')
    expect(headers['Content-Security-Policy']).toBe("default-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'")
    expect(headers['X-Content-Type-Options']).toBe('nosniff')
    expect(headers['Referrer-Policy']).toBe('no-referrer')
    expect(headers['X-Robots-Tag']).toBe('noindex')
    expect(headers['Cache-Control']).toBe('no-store, no-transform')
  })
})

describe('newCspNonce', () => {
  it('never repeats across many draws', () => {
    const nonces = new Set(Array.from({ length: 200 }, () => newCspNonce()))
    expect(nonces.size).toBe(200)
  })

  it('is safe to place inside a CSP header and a nonce attribute', () => {
    expect(newCspNonce()).toMatch(/^[A-Za-z0-9_-]+$/)
  })
})

describe('buildHandoffCsp', () => {
  it('locks everything down except the one nonce-carrying script and self styles', () => {
    const csp = buildHandoffCsp('the-nonce')
    expect(csp).toBe(
      "default-src 'none'; script-src 'nonce-the-nonce'; style-src 'unsafe-inline' 'self'; " +
      "img-src 'self' data:; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
    )
  })
})

describe('handoffPageHeaders', () => {
  it('carries the CSP with its nonce and every other required header', () => {
    const headers = handoffPageHeaders('n0nce')
    expect(headers['Content-Security-Policy']).toContain("'nonce-n0nce'")
    expect(headers['X-Content-Type-Options']).toBe('nosniff')
    expect(headers['Referrer-Policy']).toBe('no-referrer')
    expect(headers['X-Robots-Tag']).toBe('noindex')
    expect(headers['Cache-Control']).toBe('no-store, no-transform')
    expect(headers['Content-Type']).toBe('text/html; charset=utf-8')
  })
})
