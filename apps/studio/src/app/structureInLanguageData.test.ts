import { describe, expect, it } from 'vitest'
import { listFormats } from '@katib/packs'

/**
 * A LANGUAGE'S OWN STRUCTURE IS WHOLE DATA (ADR 0243 §2).
 *
 * A language's structure for a Format lands as one `structureIn: { ar: [...] }` entry and
 * nothing else. This keeps every such entry honest: each part is named or is the writer's to name,
 * every role it carries is one of the Format's own, so the features that read a role find
 * it, and none is seeded more often than the Format allows.
 */
describe('every structure a Format declares in a language of its own', () => {
  for (const format of listFormats()) {
    for (const [language, parts] of Object.entries(format.structureIn ?? {})) {
      it(`${format.label} in ${language}: parts named or the writer's, each doing one of the Format's own jobs`, () => {
        expect(parts.some((part) => part.title.trim() !== ''), `${format.label} in ${language} names no part`).toBe(true)
        for (const part of parts) {
          // A part the writer names still does a job; one with neither is nothing.
          if (part.title.trim() === '') {
            expect(part.role, `an unnamed part of ${format.label} in ${language} carries no role`).toBeDefined()
          }
          if (part.role === undefined) continue
          const slot = format.structureTemplate.find((candidate) => candidate.role === part.role)
          expect(slot, `${format.label} has no role "${part.role}"`).toBeDefined()
          const count = parts.filter((other) => other.role === part.role).length
          if (slot?.max !== undefined) expect(count).toBeLessThanOrEqual(slot.max)
        }
      })
    }
  }

  it('the walk finds the Formats it is meant to walk, and the ones that declare Arabic', () => {
    expect(listFormats().some((format) => format.id === 'format.long-video')).toBe(true)
    const arabic = listFormats().filter((format) => format.structureIn?.ar)
    expect(arabic.map((format) => format.id).sort()).toEqual([
      'format.instagram-carousel',
      'format.instagram-post',
      'format.instagram-reel',
      'format.instagram-stories',
      'format.long-video',
      'format.podcast-conversation',
      'format.podcast-guest',
      'format.podcast-interview',
      'format.podcast-solo',
      'format.podcast-template',
      'format.short-video',
      'format.snapchat-spotlight',
      'format.snapchat-stories',
      'format.tiktok-video',
      'format.x-post',
      'format.x-thread',
    ])
  })

  it('writes every Arabic part in Arabic script', () => {
    for (const format of listFormats()) {
      for (const part of format.structureIn?.ar ?? []) {
        if (part.title) expect(/\p{Script=Arabic}/u.test(part.title), `${format.label}: "${part.title}"`).toBe(true)
      }
    }
  })
})
