import { describe, expect, it } from 'vitest'
import { roleWordIn } from '@katib/core'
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

  it('every Format declares Arabic but the ones with no named part', () => {
    const without = listFormats().filter((format) => !format.structureIn?.ar)
    expect(without.map((format) => format.id).sort()).toEqual([
      'format.count', // one sentence, on a page of its own
      'format.gig', // the jokes that were told, each by the name it had
      'format.jokes', // a joke to a part, each by its own name
      'format.note', // words, with nothing asked for
      'format.podcast-ideas', // a list of ideas
      'format.podcast-questions', // a list of questions
      'format.profile', // a bio for each account, named after it
      'format.replies', // what people write, and the reply
      'format.set', // the jokes in order, each by its own
    ])
    const arabic = listFormats().filter((format) => format.structureIn?.ar)
    expect(arabic.map((format) => format.id).sort()).toEqual([
      'format.article',
      'format.creator',
      'format.google-search-ad',
      'format.instagram-carousel',
      'format.instagram-post',
      'format.instagram-reel',
      'format.instagram-stories',
      'format.landing-page',
      'format.lines',
      'format.long-video',
      'format.message',
      'format.meta-ad',
      'format.microcopy',
      'format.microsoft-search-ad',
      'format.naming',
      'format.newsletter',
      'format.phone-message',
      'format.podcast-conversation',
      'format.podcast-guest',
      'format.podcast-interview',
      'format.podcast-solo',
      'format.podcast-template',
      'format.sales-page',
      'format.short-video',
      'format.snapchat-spotlight',
      'format.snapchat-stories',
      'format.thread',
      'format.tiktok-video',
      'format.web-page',
      'format.x-post',
      'format.x-thread',
    ])
  })

  it('writes every Arabic part in Arabic script', () => {
    for (const format of listFormats()) {
      for (const part of format.structureIn?.ar ?? []) {
        for (const word of [part.title, part.word]) {
          if (word) expect(/\p{Script=Arabic}/u.test(word) && !/\p{Script=Latin}/u.test(word), `${format.label}: "${word}"`).toBe(true)
        }
      }
    }
  })

  /* The Formats whose parts go by the project's language wherever they are listed. A podcast's
     files are its own, and name their parts themselves (ADR 0238). */
  const listed = listFormats().filter((format) => format.partsInLanguage && format.structureIn?.ar && format.family !== 'podcast')

  it('prints a part in a file by the word its page has for it', () => {
    for (const format of listed) {
      for (const slot of format.structureTemplate) {
        const word = roleWordIn(format, slot.role, 'ar')
        if (word) expect(slot.labels?.ar, `${format.label}: ${slot.label}`).toBe(word)
      }
    }
  })

  it('lists in English only the one part no Arabic source names, the line under an article headline', () => {
    const english = listed.flatMap((format) =>
      format.structureTemplate
        .filter((slot) => !roleWordIn(format, slot.role, 'ar'))
        .map((slot) => `${format.id} ${slot.role}`),
    )
    expect(english).toEqual(['format.article dek'])
  })
})
