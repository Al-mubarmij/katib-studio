import { describe, expect, it } from 'vitest'
import { buildAccessEndedEmail, buildAccessRequestEmail, buildInvitationEmail, buildOwnershipEmail } from './sharingEmails'

const LINK = 'https://app.katibstudio.com/?project=abc'

describe('the invitation email', () => {
  it('says who shared it, the project, the note, and opens the project\'s link, in English', () => {
    const email = buildInvitationEmail({
      to: 'sam@example.com',
      lang: 'en',
      sharerName: 'Mona',
      projectName: 'Episode 12',
      note: 'Have a look at the opening.',
      link: LINK,
      fromAddress: 'no-reply@katibstudio.com',
    })
    expect(email.subject).toBe('Mona shared a project with you')
    expect(email.from).toEqual({ name: 'Katib Studio', email: 'no-reply@katibstudio.com' })
    expect(email.to).toBe('sam@example.com')
    expect(email.text).toBe(`Mona shared a project with you\n\nEpisode 12\n\nHave a look at the opening.\n\nOpen: ${LINK}\n`)
    expect(email.html).toContain('<html lang="en" dir="ltr">')
    expect(email.html).toContain('Episode 12')
    expect(email.html).toContain('Have a look at the opening.')
    expect(email.html).toContain(`<a href="${LINK.replace('&', '&amp;')}"`)
    expect(email.html).toContain('>Open</a>')
  })

  it('is written right to left in Arabic, the writer\'s own words keeping their own direction', () => {
    const email = buildInvitationEmail({
      to: 'sam@example.com',
      lang: 'ar',
      sharerName: 'منى',
      projectName: 'Episode 12',
      note: '',
      link: LINK,
      fromAddress: 'no-reply@katibstudio.com',
    })
    expect(email.subject).toBe('شارك منى مشروعًا معك')
    expect(email.from.name).toBe('استديو الكاتب')
    expect(email.html).toContain('<html lang="ar" dir="rtl">')
    expect(email.html).toContain('dir="auto"')
    expect(email.html).toContain('>فتح</a>')
    expect(email.text).toBe(`شارك منى مشروعًا معك\n\nEpisode 12\n\nفتح: ${LINK}\n`)
  })

  it('leaves the note out when there is none, and escapes what the writer typed', () => {
    const email = buildInvitationEmail({
      to: 'sam@example.com',
      lang: 'en',
      sharerName: '<b>Mona</b>',
      projectName: 'A & B',
      note: '  ',
      link: LINK,
      fromAddress: 'no-reply@katibstudio.com',
    })
    expect(email.html).not.toContain('<b>Mona</b>')
    expect(email.html).toContain('&lt;b&gt;Mona&lt;/b&gt;')
    expect(email.html).toContain('A &amp; B')
    expect(email.text).toBe(`<b>Mona</b> shared a project with you\n\nA & B\n\nOpen: ${LINK}\n`)
  })
})

describe('the request-for-access email', () => {
  it('names who asked, the project, and where to answer, in both languages', () => {
    const input = { to: 'owner@example.com', requesterName: 'Sam', requesterEmail: 'sam@example.com', projectName: 'Episode 12', link: LINK, fromAddress: 'no-reply@katibstudio.com' }
    const en = buildAccessRequestEmail({ ...input, lang: 'en' })
    expect(en.subject).toBe('Sam asked for access to Episode 12')
    expect(en.text).toContain('Sam (sam@example.com) asked for access to this project:')
    expect(en.text).toContain('To answer, open the project and choose Share.')
    expect(en.html).toContain(`href="${LINK}"`)
    const ar = buildAccessRequestEmail({ ...input, lang: 'ar' })
    expect(ar.subject).toBe('طلب Sam الوصول إلى Episode 12')
    expect(ar.html).toContain('<html lang="ar" dir="rtl">')
    expect(ar.text).toContain('للرد، افتح المشروع واختر «مشاركة».')
  })
})

describe('asking to edit (S-8)', () => {
  it('says "asked to edit" when the person already has a role, in both languages', () => {
    const input = { to: 'owner@example.com', requesterName: 'Sam', requesterEmail: 'sam@example.com', projectName: 'Episode 12', link: LINK, fromAddress: 'no-reply@katibstudio.com', asking: 'edit' as const }
    const en = buildAccessRequestEmail({ ...input, lang: 'en' })
    expect(en.subject).toBe('Sam asked to edit Episode 12')
    expect(en.text).toContain('Sam (sam@example.com) asked to edit this project:')
    const ar = buildAccessRequestEmail({ ...input, lang: 'ar' })
    expect(ar.subject).toBe('طلب Sam تعديل Episode 12')
    expect(ar.text).toContain('طلب Sam (sam@example.com) تعديل هذا المشروع:')
  })
})

describe('the ownership email (S-8)', () => {
  it('says who wants to make them the owner, of what, and opens the project to answer', () => {
    const input = { to: 'sam@example.com', ownerName: 'Mona', projectName: 'Episode 12', link: LINK, fromAddress: 'no-reply@katibstudio.com' }
    const en = buildOwnershipEmail({ ...input, lang: 'en' })
    expect(en.subject).toBe('Mona wants to make you the owner of Episode 12')
    expect(en.text).toBe(`Mona wants to make you the owner of this project:\n\nEpisode 12\n\nTo accept or decline, open the project.\n\nOpen: ${LINK}\n`)
    expect(en.html).toContain(`href="${LINK}"`)
    const ar = buildOwnershipEmail({ ...input, lang: 'ar' })
    expect(ar.subject).toBe('يريد Mona أن يجعلك مالك Episode 12')
    expect(ar.html).toContain('<html lang="ar" dir="rtl">')
    expect(ar.text).toContain('للقبول أو الرفض، افتح المشروع.')
  })
})

describe('the email when access ends (S-8)', () => {
  it('says who removed them and from what, with nothing to open, in both languages', () => {
    const input = { to: 'sam@example.com', why: 'removed' as const, byName: 'Mona', projectName: '<Episode 12>', fromAddress: 'no-reply@katibstudio.com' }
    const en = buildAccessEndedEmail({ ...input, lang: 'en' })
    expect(en.subject).toBe('Mona removed you from <Episode 12>')
    expect(en.text).toBe('Mona removed you from this project:\n\n<Episode 12>\n')
    expect(en.html).toContain('&lt;Episode 12&gt;')
    expect(en.html).not.toContain('<a ')
    const ar = buildAccessEndedEmail({ ...input, lang: 'ar' })
    expect(ar.subject).toBe('أزالك Mona من <Episode 12>')
    expect(ar.html).toContain('<html lang="ar" dir="rtl">')
  })

  it('says who stopped sharing the project, or deleted it, in both languages', () => {
    const input = { to: 'sam@example.com', byName: 'Mona', projectName: 'Episode 12', fromAddress: 'no-reply@katibstudio.com' }
    const stopped = buildAccessEndedEmail({ ...input, why: 'stopped', lang: 'en' })
    expect(stopped.subject).toBe('Mona stopped sharing Episode 12')
    expect(stopped.text).toBe('Mona stopped sharing this project:\n\nEpisode 12\n')
    expect(stopped.html).not.toContain('<a ')
    expect(buildAccessEndedEmail({ ...input, why: 'stopped', lang: 'ar' }).subject).toBe('أوقف Mona مشاركة Episode 12')
    const deleted = buildAccessEndedEmail({ ...input, why: 'deleted', lang: 'en' })
    expect(deleted.subject).toBe('Mona deleted Episode 12')
    expect(deleted.text).toBe('Mona deleted this project:\n\nEpisode 12\n')
    expect(buildAccessEndedEmail({ ...input, why: 'deleted', lang: 'ar' }).subject).toBe('حذف Mona Episode 12')
  })
})
