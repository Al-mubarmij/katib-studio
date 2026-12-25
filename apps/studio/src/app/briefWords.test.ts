/** The brief a folder carries is in the folder's language (ADR 0243 §2): every field and set answer
 *  of every profile has its Arabic, and an answer goes out in words, never as the id it is kept by. */
import { describe, expect, it } from 'vitest'
import { DEFAULT_PUBLISH_CHROME, PUBLISH_SERIALIZERS, shotListRows, type PublishContext, type StudioDocument } from '@katib/core'
import { briefFieldsIn, LONG_VIDEO_BRIEF_PROFILE, publishChromeFor } from '@katib/packs'
import { CAMPAIGN_BRIEF_PROFILE } from '@katib/packs/campaign'

const PROFILES = [LONG_VIDEO_BRIEF_PROFILE, CAMPAIGN_BRIEF_PROFILE]
const ARABIC = /^[\u0600-\u06FF\s]+$/

/** The file, from a brief that answers every field. */
const briefFile = (profile: (typeof PROFILES)[number], language: string) => {
  const fields = Object.fromEntries(profile.fields.map(({ id, choices }) => [id, choices?.[0]?.id ?? '1986']))
  const context = { document: { sections: [] }, brief: { fields }, briefFields: briefFieldsIn(profile, language) }
  return PUBLISH_SERIALIZERS['publish.internal.brief']!(context as unknown as PublishContext)
}

describe('the brief that goes out', () => {
  it.each(PROFILES)('is all Arabic in an Arabic folder: $id', (profile) => {
    const lines = briefFile(profile, 'ar').split('\n').filter((line) => line && line !== '1986')
    expect(lines.filter((line) => !ARABIC.test(line))).toEqual([])
    for (const field of briefFieldsIn(profile, 'ar')) {
      expect(Object.values(field.answers).filter((answer) => !ARABIC.test(answer)), field.id).toEqual([])
      expect(field.label).toMatch(/[a-z]/)
    }
  })

  it('says a set answer in words in English too', () => {
    const file = briefFile(CAMPAIGN_BRIEF_PROFILE, 'en')
    expect(file).toContain('What this copy must do\nAcquire new customers')
    expect(file).not.toContain('acquire\n')
  })

  it('names a section with no title, and one that is gone, in Arabic in a list', () => {
    const { untitledSection, removedSection } = publishChromeFor('ar').editorHandoff
    const at = (id: string, sectionId: string) => ({ id, anchor: { id: `${id}-a`, sectionId, quote: 'x', start: 0, end: 1, prefix: '', suffix: '', state: 'attached' as const }, visual: '', footageType: '', source: '', notes: '', createdAt: '2026-12-25' })
    const document = { sections: [{ id: 's1', title: '', body: 'x' }] } as unknown as StudioDocument
    const rows = shotListRows(document, { shots: [at('a', 's1'), at('b', 'gone')] }, publishChromeFor('ar').editorHandoff)
    expect(rows.map((row) => row.sectionTitle)).toEqual([untitledSection, removedSection])
    expect([untitledSection, removedSection].filter((word) => !ARABIC.test(word))).toEqual([])
  })

  it('names the teaser and a comment’s state in Arabic too', () => {
    const { teaser, comments } = publishChromeFor('ar')
    expect([...Object.values(teaser), ...Object.values(comments)].filter((word) => !ARABIC.test(word))).toEqual([])
    expect(DEFAULT_PUBLISH_CHROME.comments).toMatchObject({ open: 'open', resolved: 'resolved' })
  })
})
