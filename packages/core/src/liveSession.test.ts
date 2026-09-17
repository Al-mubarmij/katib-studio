import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import {
  base64UrlToBytes,
  buildLiveLink,
  bytesToBase64Url,
  importSessionKey,
  LiveSessionFrameError,
  newHostSecret,
  newSessionId,
  newSessionKeyBytes,
  openFrame,
  parseClientToRelayMessage,
  parseLiveLink,
  parseRelayToClientMessage,
  sealFrame,
  sha256Base64url,
  type ClientToRelayMessage,
  type RelayToClientMessage,
} from './liveSession'

describe('ids and keys', () => {
  it('makes a session id that decodes to 16 bytes of base64url text', () => {
    const id = newSessionId()
    expect(id).toMatch(/^[A-Za-z0-9_-]+$/)
    expect(base64UrlToBytes(id)).toHaveLength(16)
  })

  it('makes a host secret that decodes to 32 bytes', () => {
    expect(base64UrlToBytes(newHostSecret())).toHaveLength(32)
  })

  it('makes a session key of 32 raw bytes', () => {
    expect(newSessionKeyBytes()).toHaveLength(32)
  })

  it('never repeats two ids or two keys across many draws', () => {
    const ids = new Set(Array.from({ length: 200 }, () => newSessionId()))
    const keys = new Set(Array.from({ length: 200 }, () => bytesToBase64Url(newSessionKeyBytes())))
    expect(ids.size).toBe(200)
    expect(keys.size).toBe(200)
  })
})

describe('base64url codec', () => {
  it('round trips every byte length from 0 to 34', () => {
    for (let length = 0; length <= 34; length += 1) {
      const bytes = new Uint8Array(length).map((_, index) => (index * 37 + 11) % 256)
      expect(base64UrlToBytes(bytesToBase64Url(bytes))).toEqual(bytes)
    }
  })

  it('refuses the standard-base64 alphabet, padding, and an impossible length', () => {
    expect(base64UrlToBytes('a+b_')).toBeNull() // '+' is not in the base64url alphabet
    expect(base64UrlToBytes('a/b_')).toBeNull() // '/' is not in the base64url alphabet
    expect(base64UrlToBytes('YQ==')).toBeNull() // padding is refused, not stripped
    expect(base64UrlToBytes('A')).toBeNull() // length % 4 === 1 fits no whole byte
  })
})

describe('the live link', () => {
  it('round trips a session id and key exactly', () => {
    const sessionId = newSessionId()
    const keyBytes = newSessionKeyBytes()
    const link = buildLiveLink('https://app.katibstudio.com', sessionId, keyBytes)
    expect(parseLiveLink(link)).toEqual({ sessionId, keyBytes })
  })

  it('keeps the key strictly after the fragment marker, never in the request-visible part', () => {
    const sessionId = newSessionId()
    const keyBytes = newSessionKeyBytes()
    const link = buildLiveLink('https://app.katibstudio.com', sessionId, keyBytes)
    const keyText = bytesToBase64Url(keyBytes)
    const [beforeHash, afterHash] = link.split('#')
    expect(afterHash).toBe(keyText)
    expect(beforeHash).not.toContain(keyText)
    // The part a browser actually sends in a request never includes a fragment
    // (RFC 3986 §3.5) — this is the other half of the same guarantee.
    expect(new URL(link).href.startsWith(new URL(link).origin)).toBe(true)
    expect(new URL(link).search).not.toContain(keyText)
  })

  it('refuses a link with no session id', () => {
    expect(parseLiveLink('https://app.katibstudio.com/#' + bytesToBase64Url(newSessionKeyBytes()))).toBeNull()
  })

  it('refuses a link whose session id is the wrong length', () => {
    const shortId = bytesToBase64Url(new Uint8Array(8))
    const link = `https://app.katibstudio.com/?together=${shortId}#${bytesToBase64Url(newSessionKeyBytes())}`
    expect(parseLiveLink(link)).toBeNull()
  })

  it('refuses a link with no key after the fragment', () => {
    expect(parseLiveLink(`https://app.katibstudio.com/?together=${newSessionId()}`)).toBeNull()
    expect(parseLiveLink(`https://app.katibstudio.com/?together=${newSessionId()}#`)).toBeNull()
  })

  it('refuses a link whose key is the wrong length', () => {
    const shortKey = bytesToBase64Url(new Uint8Array(10))
    expect(parseLiveLink(`https://app.katibstudio.com/?together=${newSessionId()}#${shortKey}`)).toBeNull()
  })

  it('refuses a link whose session id or key uses the wrong alphabet', () => {
    const key = bytesToBase64Url(newSessionKeyBytes())
    expect(parseLiveLink(`https://app.katibstudio.com/?together=not-base64url!!!!!!!!!!!!!#${key}`)).toBeNull()
    const id = newSessionId()
    expect(parseLiveLink(`https://app.katibstudio.com/?together=${id}#not+valid/base64url+text+++++++++++`)).toBeNull()
  })

  it('refuses text that is not a URL at all', () => {
    expect(parseLiveLink('not a url')).toBeNull()
  })
})

describe('sealing and opening a frame', () => {
  it('round trips plain bytes exactly', async () => {
    const key = await importSessionKey(newSessionKeyBytes())
    const plain = new TextEncoder().encode('the writer typed this')
    const frame = await sealFrame(key, plain)
    expect(await openFrame(key, frame)).toEqual(plain)
  })

  it('never sends the same IV twice across many frames', async () => {
    const key = await importSessionKey(newSessionKeyBytes())
    const plain = new Uint8Array([1, 2, 3])
    const ivs = new Set<string>()
    for (let i = 0; i < 200; i += 1) {
      const frame = await sealFrame(key, plain)
      ivs.add(bytesToBase64Url(frame.subarray(0, 12)))
    }
    expect(ivs.size).toBe(200)
  })

  it('refuses a frame changed after sealing', async () => {
    const key = await importSessionKey(newSessionKeyBytes())
    const frame = await sealFrame(key, new TextEncoder().encode('hello'))
    const tampered = frame.slice()
    tampered[tampered.length - 1] = tampered[tampered.length - 1]! ^ 0xff
    await expect(openFrame(key, tampered)).rejects.toBeInstanceOf(LiveSessionFrameError)
  })

  it('refuses a frame sealed under a different key', async () => {
    const keyA = await importSessionKey(newSessionKeyBytes())
    const keyB = await importSessionKey(newSessionKeyBytes())
    const frame = await sealFrame(keyA, new TextEncoder().encode('hello'))
    await expect(openFrame(keyB, frame)).rejects.toBeInstanceOf(LiveSessionFrameError)
  })

  it('refuses a frame too short to hold an IV and a tag', async () => {
    const key = await importSessionKey(newSessionKeyBytes())
    try {
      await openFrame(key, new Uint8Array(5))
      expect.unreachable('expected openFrame to throw')
    } catch (error) {
      expect(error).toBeInstanceOf(LiveSessionFrameError)
      expect((error as LiveSessionFrameError).reason).toBe('too-short')
    }
  })
})

describe('sha256Base64url', () => {
  it('matches an independently computed digest, base64url, no padding', async () => {
    for (const text of ['', 'a', 'the host secret']) {
      const expected = createHash('sha256').update(text, 'utf8').digest('base64url')
      expect(await sha256Base64url(text)).toBe(expected)
    }
  })

  it('is deterministic and distinguishes different text', async () => {
    expect(await sha256Base64url('same')).toBe(await sha256Base64url('same'))
    expect(await sha256Base64url('one')).not.toBe(await sha256Base64url('two'))
  })
})

describe('parseClientToRelayMessage', () => {
  const good: ClientToRelayMessage[] = [
    { t: 'open', hostSecret: 'abc123' },
    { t: 'join' },
    { t: 'end' },
  ]

  it.each(good)('accepts %o', (message) => {
    expect(parseClientToRelayMessage(JSON.stringify(message))).toEqual(message)
  })

  it('refuses junk', () => {
    const junk = [
      'not json at all',
      'null',
      '[]',
      '"a string"',
      '{}',
      JSON.stringify({ t: 'open' }), // missing hostSecret
      JSON.stringify({ t: 'open', hostSecret: '' }), // empty secret
      JSON.stringify({ t: 'open', hostSecret: 42 }), // wrong type
      JSON.stringify({ t: 'open', hostSecret: 'abc', extra: true }), // extra field
      JSON.stringify({ t: 'join', extra: true }),
      JSON.stringify({ t: 'end', extra: true }),
      JSON.stringify({ t: 'nonsense' }),
    ]
    for (const text of junk) expect(parseClientToRelayMessage(text)).toBeNull()
  })
})

describe('parseRelayToClientMessage', () => {
  const good: RelayToClientMessage[] = [
    { t: 'ready', you: 'peer-1', host: true, people: 1 },
    { t: 'peer-joined', peer: 'peer-2' },
    { t: 'peer-left', peer: 'peer-2' },
    { t: 'ended', reason: 'host-ended' },
    { t: 'ended', reason: 'host-away' },
    { t: 'ended', reason: 'too-long' },
    { t: 'refused', reason: 'full' },
    { t: 'refused', reason: 'no-session' },
    { t: 'refused', reason: 'bad-secret' },
    { t: 'refused', reason: 'bad-frame' },
  ]

  it.each(good)('accepts %o', (message) => {
    expect(parseRelayToClientMessage(JSON.stringify(message))).toEqual(message)
  })

  it('refuses junk', () => {
    const junk = [
      'not json at all',
      '{}',
      JSON.stringify({ t: 'ready', you: 'p', host: true }), // missing people
      JSON.stringify({ t: 'ready', you: '', host: true, people: 1 }), // empty peer id
      JSON.stringify({ t: 'ready', you: 'p', host: 'yes', people: 1 }), // wrong type
      JSON.stringify({ t: 'ready', you: 'p', host: true, people: -1 }), // negative
      JSON.stringify({ t: 'ready', you: 'p', host: true, people: 1.5 }), // not an integer
      JSON.stringify({ t: 'peer-joined', peer: '' }),
      JSON.stringify({ t: 'ended', reason: 'unknown-reason' }),
      JSON.stringify({ t: 'refused', reason: 'unknown-reason' }),
      JSON.stringify({ t: 'refused', reason: 'full', extra: true }),
      JSON.stringify({ t: 'nonsense' }),
    ]
    for (const text of junk) expect(parseRelayToClientMessage(text)).toBeNull()
  })
})
