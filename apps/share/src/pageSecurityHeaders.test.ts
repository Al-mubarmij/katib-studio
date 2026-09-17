import { describe, expect, it } from 'vitest'
import { buildHandoffCsp, handoffPageHeaders, newCspNonce } from './pageSecurityHeaders'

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
      "img-src data:; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'",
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
    expect(headers['Cache-Control']).toBe('no-store')
    expect(headers['Content-Type']).toBe('text/html; charset=utf-8')
  })
})
