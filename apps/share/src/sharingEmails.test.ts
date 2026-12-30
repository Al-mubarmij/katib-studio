import { describe, expect, it } from 'vitest'
import { buildAccessRequestEmail, buildInvitationEmail, buildOwnershipEmail } from './sharingEmails'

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
    expect(email.subject).toBe('مشاركة جديدة من منى')
    expect(email.from.name).toBe('استديو الكاتب')
    expect(email.html).toContain('<html lang="ar" dir="rtl">')
    expect(email.html).toContain('<p dir="ltr" style="margin:0 0 16px 0;text-align:right;')
    expect(email.html).toContain('>فتح</a>')
    expect(email.text).toBe(`مشاركة جديدة من منى\n\nEpisode 12\n\nفتح: ${LINK}\n`)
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
    expect(ar.subject).toBe('طلب من \u2068Sam\u2069 للوصول إلى \u2068Episode 12\u2069')
    expect(ar.html).toContain('<html lang="ar" dir="rtl">')
    expect(ar.text).toContain('الرد من داخل المشروع، من «مشاركة».')
  })
})

describe('asking to edit (S-8)', () => {
  it('says "asked to edit" when the person already has a role, in both languages', () => {
    const input = { to: 'owner@example.com', requesterName: 'Sam', requesterEmail: 'sam@example.com', projectName: 'Episode 12', link: LINK, fromAddress: 'no-reply@katibstudio.com', asking: 'edit' as const }
    const en = buildAccessRequestEmail({ ...input, lang: 'en' })
    expect(en.subject).toBe('Sam asked to edit Episode 12')
    expect(en.text).toContain('Sam (sam@example.com) asked to edit this project:')
    const ar = buildAccessRequestEmail({ ...input, lang: 'ar' })
    expect(ar.subject).toBe('طلب من \u2068Sam\u2069 لتعديل \u2068Episode 12\u2069')
    expect(ar.text).toContain('طلب من \u2068Sam\u2069 (\u2068sam@example.com\u2069) لتعديل هذا المشروع:')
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
    expect(ar.subject).toBe('طلب من \u2068Mona\u2069 لنقل ملكية \u2068Episode 12\u2069 إليك')
    expect(ar.html).toContain('<html lang="ar" dir="rtl">')
    expect(ar.text).toContain('القبول أو الرفض من داخل المشروع.')
  })
})

describe('Arabic work in an English email (ADR 0243 point 6)', () => {
  const invited = (lang: 'ar' | 'en', note: string) =>
    buildInvitationEmail({ to: 'sam@example.com', lang, sharerName: 'مها الأمين', projectName: 'النيل', note, link: LINK, fromAddress: 'no-reply@katibstudio.com' })

  it('runs what was written its own way from its own edge, its lines as they were typed', () => {
    const { html } = invited('en', 'السطر الأول\nالسطر الثاني')
    expect(html).toContain('<p dir="rtl" style="margin:0 0 16px 0;direction:rtl;text-align:right;border-right:3px solid #d0d0d0;padding-right:12px;">السطر الأول<br>السطر الثاني</p>')
    expect(invited('ar', 'First line').html).toContain('<p dir="ltr" style="margin:0 0 16px 0;direction:ltr;text-align:left;border-left:3px solid #d0d0d0;padding-left:12px;">First line</p>')
  })

  it('sets a name apart in our sentence, and leaves no mark in the page', () => {
    const { html, subject } = invited('en', '')
    expect(subject).toBe('\u2068مها الأمين\u2069 shared a project with you')
    expect(html).toContain('<p style="margin:0 0 16px 0;"><span dir="rtl" style="unicode-bidi:isolate;">مها الأمين</span> shared a project with you.</p>')
    expect(html.slice(html.indexOf('<body'))).not.toMatch(/[\u2066-\u2069]/)
    expect(invited('ar', '').subject).toBe('مشاركة جديدة من مها الأمين')
  })
})
