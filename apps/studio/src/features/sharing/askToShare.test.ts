/**
 * The addresses a comment names after `@` (S-15, `askToShare.ts`): each once, without the
 * sentence's punctuation, and never an address written without `@` or a name.
 */
import { describe, expect, it } from 'vitest'
import { addressesNamed } from './askToShare'

describe('the addresses a comment names (S-15)', () => {
  it('reads each address after @, once, without the punctuation that ends a sentence', () => {
    expect(addressesNamed('Ask @sara@example.com, and @Omar too.')).toEqual(['sara@example.com'])
    expect(addressesNamed('@sara@example.com: check @SARA@example.com.')).toEqual(['sara@example.com'])
    expect(addressesNamed('راجعه مع @nadia@example.org؟')).toEqual(['nadia@example.org'])
  })

  it('reads nothing from an address written without @, a name, or @ inside a word', () => {
    expect(addressesNamed('write to sara@example.com')).toEqual([])
    expect(addressesNamed('@Maya, see this')).toEqual([])
    expect(addressesNamed('x@sara@example.com')).toEqual([])
    expect(addressesNamed('@sara@example')).toEqual([])
  })
})
