import { describe, expect, it } from 'vitest'
import { webAddressHref } from './webAddress'

describe('where a material\'s web address opens (ADR 0244 §2)', () => {
  it('opens a web page at the address as typed, reading a bare one as a browser\'s address bar does', () => {
    expect(webAddressHref('https://www.iaea.org/insag-7')).toBe('https://www.iaea.org/insag-7')
    expect(webAddressHref('http://example.org/a?b=c#d')).toBe('http://example.org/a?b=c#d')
    expect(webAddressHref('  www.iaea.org/insag-7 ')).toBe('https://www.iaea.org/insag-7')
    expect(webAddressHref('iaea.org')).toBe('https://iaea.org/')
  })

  it('opens nothing for an empty address, or one in a scheme other than the web\'s', () => {
    for (const address of ['', '   ', 'javascript:alert(1)', 'JavaScript:alert(1)', 'data:text/html,<p>x</p>', 'file:///etc/hosts', 'mailto:a@b.org', 'https://']) {
      expect(webAddressHref(address), address).toBeNull()
    }
  })
})
