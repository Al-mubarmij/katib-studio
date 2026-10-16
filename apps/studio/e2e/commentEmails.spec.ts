/**
 * Comment emails and the ask to share (S-15; ADR 0236 §6; the invention audit's findings 15, 16
 * and 18), on the share server's stand-in (`shareStandIn.ts`) with the writer at a desk.
 *
 *  - A comment that names, after @, the address of someone not in the project asks, once it is
 *    posted, to share the project with them: the Share window opens in its invite view with the
 *    address in the field and Commenter as its role (`reference/patterns/mentioning-someone-
 *    without-access.md`). Send shares it, and the invitation goes; Cancel shares nothing, and the
 *    comment stands either way.
 *  - "All comments" is every new comment in every project the person is in: a commenter who chose
 *    it hears of the writer's comments; an editor who made no choice does not.
 *  - Comments within the wait come to one reader in one email, as Figma groups them ("2 new
 *    comments in [project]"); one comment alone comes in Google's form ("[project] - [comment]",
 *    "[name] added a comment to [project]"), from "[name] (Katib Studio)"
 *    (`reference/patterns/comment-notification-emails.md`).
 *
 * In English and in Arabic (the reader's emails in the language they chose). Pictures of each
 * email, rendered, go to `e2e-shots/S-15/` (not committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { canvasSchema } from '@katib/core/canvasSchema'
import { buildProjectSeed } from '@katib/core/sharedProject'
import type { OutgoingEmail } from '../../share/src/email'
import { selectWordsIn } from './phoneHelpers'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const DESK = { width: 1280, height: 800 }

const WORDS = {
  en: {
    locale: 'en-GB',
    project: 'Episode 12',
    document: 'Episode 12 script',
    names: { writer: 'Maya', editor: 'Omar', reader: 'Lina' },
    body: 'Three things changed this week. The first is the price of coffee, which doubled in a month. Farmers sold less than last year.',
    first: { quote: 'Three things', text: 'Open on the price instead' },
    second: { quote: 'doubled in a month', text: 'Ask Sara to check this' },
    declined: { quote: 'Farmers sold less', text: 'Nadia has the source' },
    alone: { quote: 'price of coffee', text: 'Which market?' },
    grouped: { subject: '2 new comments in Episode 12', heading: '2 new comments from Maya' },
    single: { subject: 'Episode 12 - Which market?', heading: 'Maya added a comment to Episode 12', from: 'Maya (Katib Studio)' },
    settings: 'Notification settings',
  },
  ar: {
    locale: 'ar-SA',
    project: 'الحلقة ١٢',
    document: 'نص الحلقة ١٢',
    names: { writer: 'مايا', editor: 'عمر', reader: 'لينا' },
    body: 'ثلاثة أشياء تغيّرت هذا الأسبوع. أولها سعر القهوة، الذي تضاعف في شهر. باع المزارعون أقل من العام الماضي.',
    first: { quote: 'ثلاثة أشياء', text: 'لنبدأ بالسعر' },
    second: { quote: 'تضاعف في شهر', text: 'اطلب من سارة مراجعة هذا' },
    declined: { quote: 'باع المزارعون', text: 'المصدر عند نادية' },
    alone: { quote: 'سعر القهوة', text: 'أي سوق؟' },
    grouped: { subject: 'تعليقان جديدان في الحلقة ١٢', heading: 'تعليقان جديدان من مايا' },
    single: { subject: 'الحلقة ١٢ - أي سوق؟', heading: 'أضاف مايا تعليقًا إلى الحلقة ١٢', from: 'مايا (استديو الكاتب)' },
    settings: 'إعدادات الإشعارات',
  },
} as const
type Language = keyof typeof WORDS
type Words = (typeof WORDS)[Language]

const SARA = 'sara@example.com'
const NADIA = 'nadia@example.com'

/** The project as the writer's studio sends it to `POST /api/projects`: one section, no comments. */
function projectSeed(words: Words): unknown {
  const now = '2026-10-16T09:00:00.000Z'
  const document = {
    id: 'doc-s15',
    projectId: 'project-s15',
    title: words.document,
    formatId: 'format.long-video',
    status: 'draft' as const,
    sections: [{ id: 's1', title: '', body: words.body }],
    notes: '',
    materials: [],
    comments: [],
    createdAt: now,
    updatedAt: now,
  }
  const project = { id: 'project-s15', title: words.project, createdAt: now, updatedAt: now, documentIds: [document.id], sharedMaterials: [], metadata: { projectTypeId: 'project.long-video' } }
  const s = canvasSchema
  const manuscript = s.node('doc', null, [
    s.node('title', null, [s.text(words.document)]),
    s.node('section', { id: 's1' }, [s.node('heading', null, [s.text('One')]), s.node('paragraph', null, [s.text(words.body)])]),
  ])
  return buildProjectSeed({ project, documents: [document], takes: {}, cuts: {}, savedLines: [] }, () => manuscript.toJSON())
}

function personNamed(server: ShareStandIn, handle: string, name: string): StandInPerson {
  const person = server.person(handle)
  server.sqlite.prepare('UPDATE "user" SET name = ? WHERE id = ?').run(name, person.id)
  return { ...person, name }
}

async function deskOf(browser: Browser, server: ShareStandIn, writer: StandInPerson, projectId: string, words: Words): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ viewport: DESK, locale: words.locale, ...STAND_IN_BROWSER })
  server.signIn(context, writer)
  await server.attach(context)
  const page = await context.newPage()
  await page.goto(`/?project=${projectId}`)
  await expect(page.locator('.ProseMirror').first()).toContainText(words.body)
  await page.getByRole('tab', { name: 'Comments' }).click()
  return { context, page }
}

/** Selects `quote`, adds a comment holding `text` (and, when given, `@` and an address typed and
 *  chosen from the list, which offers the address itself), and posts it with the Comment button. */
async function comment(page: Page, quote: string, text: string, address?: string): Promise<string> {
  await page.locator('.ProseMirror').first().getByText(quote, { exact: false }).first().click()
  await selectWordsIn(page, '.ProseMirror', quote)
  await page.getByRole('button', { name: 'Add comment' }).first().click()
  const box = page.locator('textarea[aria-label="Comment"]')
  await expect(box).toBeFocused()
  await box.pressSequentially(text)
  if (address) {
    await box.pressSequentially(` @${address}`)
    const people = page.getByRole('listbox', { name: 'People' })
    await expect(people.getByRole('option')).toHaveText([address])
    await people.getByRole('option', { name: address }).click()
    await expect(people).toHaveCount(0)
  }
  const posted = address ? `${text} @${address}` : text
  await expect(box).toHaveValue(address ? `${posted} ` : posted)
  await page.getByRole('button', { name: 'Comment', exact: true }).click()
  await expect(page.locator('.ed-comments-rows .ed-comment-text').filter({ hasText: posted })).toHaveCount(1)
  return posted
}

/** The emails due, sent; then every email to `to` since `before`. */
async function emailsTo(server: ShareStandIn, projectId: string, to: string, before: number): Promise<OutgoingEmail[]> {
  await server.sendCommentEmails(projectId)
  return server.mail.sent.slice(before).filter((email) => email.to === to)
}

/** The email as a mail program shows it, pictured for the look pass. */
async function picture(browser: Browser, email: OutgoingEmail, name: string): Promise<void> {
  const dir = 'e2e-shots/S-15'
  mkdirSync(dir, { recursive: true })
  for (const width of [600, 375]) {
    const context = await browser.newContext({ viewport: { width, height: 900 } })
    const page = await context.newPage()
    await page.setContent(email.html)
    await page.screenshot({ path: `${dir}/${name}-${width}-${test.info().project.name}.png`, fullPage: true })
    await context.close()
  }
}

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  test.describe(language === 'en' ? 'English' : 'Arabic', () => {
    test('a comment naming an address asks to share, and the comment emails are grouped as Figma groups them', async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const server = new ShareStandIn(baseURL)
      const writer = personNamed(server, 'maya', words.names.writer)
      const editor = personNamed(server, 'omar', words.names.editor)
      const reader = personNamed(server, 'lina', words.names.reader)
      const projectId = await server.createProject(writer, projectSeed(words))
      await server.share(projectId, writer, editor, 'editor')
      await server.share(projectId, writer, reader, 'commenter')
      // The commenter chose All comments, in the language of this run; the editor chose nothing.
      server.sqlite.prepare('INSERT INTO notification_choice (user_id, comments, lang, updated_at) VALUES (?, ?, ?, ?)').run(reader.id, 'all', language, Date.now())
      const desk = await deskOf(browser, server, writer, projectId, words)
      const page = desk.page
      const share = page.getByRole('dialog', { name: `Share “${words.project}”` })
      const field = share.getByLabel('Add people by email')

      // A plain comment asks nothing.
      await comment(page, words.first.quote, words.first.text)
      await page.waitForTimeout(500)
      await expect(share).toHaveCount(0)

      // A comment naming an address that is not in the project: once posted, the ask.
      const before = server.mail.sent.length
      await comment(page, words.second.quote, words.second.text, SARA)
      await expect(share).toBeVisible()
      await expect(field).toHaveValue(SARA)
      await expect(share.getByLabel('Role')).toHaveValue('commenter')
      await expect(share.getByRole('checkbox', { name: 'Notify people' })).toBeChecked()
      mkdirSync('e2e-shots/S-15', { recursive: true })
      await page.screenshot({ path: `e2e-shots/S-15/ask-${language}-${test.info().project.name}.png` })
      await share.getByRole('button', { name: 'Send', exact: true }).click()
      // Shared: Sara is waiting at Commenter, and her invitation went.
      await expect(share.getByText(SARA)).toBeVisible()
      const invited = server.sqlite.prepare('SELECT role FROM invitation WHERE project_id = ? AND email = ?').get(projectId, SARA) as { role: string } | undefined
      expect(invited?.role).toBe('commenter')
      expect(server.mail.sent.slice(before).some((email) => email.to === SARA)).toBe(true)
      await share.getByRole('button', { name: 'Done', exact: true }).click()
      await expect(share).toHaveCount(0)

      // Two comments by the writer within the wait: one email to the reader, Figma's form.
      const sinceInvite = server.mail.sent.length
      const [grouped, ...more] = await emailsTo(server, projectId, reader.email, sinceInvite)
      expect(more).toEqual([])
      expect(grouped, 'the reader who chose All comments is emailed').toBeDefined()
      expect(grouped!.subject).toBe(words.grouped.subject)
      expect(grouped!.from.name).toBe(language === 'en' ? 'Katib Studio' : 'استديو الكاتب')
      expect(grouped!.text).toContain(words.grouped.heading)
      expect(grouped!.text).toContain(words.first.text)
      expect(grouped!.text).toContain(`${words.second.text} @${SARA}`)
      expect(grouped!.text).toContain(words.settings)
      expect(grouped!.html).toContain(`dir="${language === 'en' ? 'ltr' : 'rtl'}"`)
      // The editor made no choice: Comments for you, and these were not for them.
      expect(server.mail.sent.slice(sinceInvite).filter((email) => email.to === editor.email)).toEqual([])
      await picture(browser, grouped!, `grouped-${language}`)

      // The ask declined: Cancel shares nothing, and the comment stands.
      await comment(page, words.declined.quote, words.declined.text, NADIA)
      await expect(share).toBeVisible()
      await expect(field).toHaveValue(NADIA)
      await share.getByRole('button', { name: 'Cancel', exact: true }).click()
      await expect(field).toHaveValue('')
      await share.getByRole('button', { name: 'Done', exact: true }).click()
      await expect(share).toHaveCount(0)
      expect(server.sqlite.prepare('SELECT COUNT(*) AS n FROM invitation WHERE email = ?').get(NADIA)).toEqual({ n: 0 })
      await emailsTo(server, projectId, reader.email, server.mail.sent.length)

      // One comment alone: Google's form, from the writer by name.
      const sinceDeclined = server.mail.sent.length
      await comment(page, words.alone.quote, words.alone.text)
      const [single] = await emailsTo(server, projectId, reader.email, sinceDeclined)
      expect(single, 'one comment, one email').toBeDefined()
      expect(single!.subject).toBe(words.single.subject)
      expect(single!.from.name).toBe(words.single.from)
      expect(single!.text).toContain(words.single.heading)
      expect(single!.text).toContain(language === 'en' ? `“${words.alone.quote}”` : `«${words.alone.quote}»`)
      expect(single!.text).toMatch(/\?project=[^&\s]+&comment=[^&\s]+&reply=1/)
      await picture(browser, single!, `single-${language}`)

      await desk.context.close()
      server.close()
    })
  })
}
