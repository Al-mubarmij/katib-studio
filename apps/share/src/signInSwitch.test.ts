import { describe, expect, it } from 'vitest'
import { readSignInSwitch, switchPayload } from './signInSwitch'

describe('readSignInSwitch', () => {
  it('defaults to the allow-list, with nobody on it', () => {
    const signInSwitch = readSignInSwitch({})
    expect(signInSwitch.mode).toBe('allow-list')
    expect(signInSwitch.allows('anyone@example.com')).toBe(false)
    expect(switchPayload(signInSwitch, false)).toEqual({ signIn: 'allow-list', google: false })
    expect(switchPayload(signInSwitch, true)).toEqual({ signIn: 'allow-list', google: true })
  })

  it('opens only on the exact word "open"; anything else keeps the allow-list', () => {
    expect(readSignInSwitch({ SIGN_IN: 'open' }).mode).toBe('open')
    expect(readSignInSwitch({ SIGN_IN: ' open ' }).mode).toBe('open')
    for (const value of ['Open', 'OPEN', 'opened', 'true', '1', '', 'allow-list', 'allowlist']) {
      expect(readSignInSwitch({ SIGN_IN: value }).mode).toBe('allow-list')
    }
  })

  it('lets the listed addresses in, without regard to case or spacing', () => {
    const signInSwitch = readSignInSwitch({ SIGN_IN_ALLOW: ' Owner@Example.com ,second@example.com,, ' })
    expect(signInSwitch.allows('owner@example.com')).toBe(true)
    expect(signInSwitch.allows('OWNER@EXAMPLE.COM')).toBe(true)
    expect(signInSwitch.allows('second@example.com')).toBe(true)
    expect(signInSwitch.allows('third@example.com')).toBe(false)
    expect(signInSwitch.allows('')).toBe(false)
  })

  it('lets anyone in once open, list or no list', () => {
    const signInSwitch = readSignInSwitch({ SIGN_IN: 'open', SIGN_IN_ALLOW: 'owner@example.com' })
    expect(signInSwitch.allows('stranger@example.com')).toBe(true)
    expect(switchPayload(signInSwitch, false)).toEqual({ signIn: 'open', google: false })
  })
})
