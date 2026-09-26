import { describe, expect, it } from 'vitest'
import { newProjectLanguageChoice } from '@katib/packs'

/**
 * THE LANGUAGE THE NEW PROJECT WINDOW OPENS ON (the owner's ruling of 2026-09-26): the
 * writer's last choice; before any, the device's language, as Pages' template chooser takes
 * the system's: Arabic when the device's first language is Arabic, English otherwise.
 */
describe('the language a new project starts in', () => {
  it('is the last choice, while a row still holds it', () => {
    expect(newProjectLanguageChoice('ar', ['en-US']).id).toBe('ar')
    expect(newProjectLanguageChoice('ar en', ['en-US']).id).toBe('ar en')
    expect(newProjectLanguageChoice('automatic', ['ar']).id).toBe('automatic')
    expect(newProjectLanguageChoice('en', ['ar-EG']).id).toBe('en')
  })

  it('before any choice, is Arabic when the device\'s first language is Arabic', () => {
    expect(newProjectLanguageChoice(null, ['ar']).id).toBe('ar')
    expect(newProjectLanguageChoice(null, ['ar-EG', 'en-US']).id).toBe('ar')
    expect(newProjectLanguageChoice(null, ['AR-sa']).id).toBe('ar')
  })

  it('before any choice, is English otherwise: another first language, or none', () => {
    expect(newProjectLanguageChoice(null, ['en-GB']).id).toBe('en')
    expect(newProjectLanguageChoice(null, ['fr-FR', 'ar']).id).toBe('en')
    expect(newProjectLanguageChoice(undefined, []).id).toBe('en')
    expect(newProjectLanguageChoice('xx', ['']).id).toBe('en')
  })
})
