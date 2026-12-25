/**
 * Comments on a phone, from the email to resolved (P2B; ADR 0247; the phone design's §6.11, mocks
 * 20, 21 and 22; `reference/patterns/a-comment-on-a-phone.md`), on the share server's stand-in
 * (`shareStandIn.ts`) with two browsers: the writer at a desk, the editor on a phone.
 *
 * The editor's whole path: the invitation's email opens the project on the phone, through sign-in;
 * the email for a comment that mentions them opens the Comments sheet on that thread with its words
 * in view above the sheet; they read it, reply mentioning the writer from the list above the field
 * (the writer is emailed), select words and add a comment from the bar above the keyboard (P1D) in
 * the box on the keyboard, put the caret in those words and open the thread from the bar's "View
 * comment", and resolve a thread and open it again. The writer's desk sees each change as it lands. Then: a link opened
 * signed out lands on its thread after sign-in; a viewer and a commenter get the desk's rules with
 * the sentence in view; a reply written offline goes when the network is back.
 *
 * Runs in the phone profiles (an iPhone in WebKit, a Pixel in Chromium) at 375×812, 430×932 and the
 * mocks' 390×844, in English and Arabic, with the on-screen keyboard emulated
 * (`onScreenKeyboard.ts`). Pictures of the states of mocks 20, 21 and 22 go to `e2e-shots/P2B/`
 * (not committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test'
import { captureDurableTextRange } from '@katib/core'
import { canvasSchema } from '@katib/core/canvasSchema'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { keyboardTop, withKeyboard } from './onScreenKeyboard'
import { documentBar, writing } from './phoneDocument'
import { boxOf, currentDocumentRow, expectInsideWindow, MIN_TARGET, selectWordsIn } from './phoneHelpers'
import { ShareStandIn, SIGN_IN_CODE, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const DESK = { width: 1280, height: 720 }
const SIZES = [
  { width: 375, height: 812 },
  { width: 430, height: 932 },
  // The mocks' own measure: pictures are taken here.
  { width: 390, height: 844 },
] as const

/** The project in each language: two sections, two threads the writer left, and what each person
 *  writes on the way. */
const WORDS = {
  en: {
    locale: 'en-GB',
    project: 'Episode 12',
    document: 'Episode 12 script',
    names: { writer: 'Maya', editor: 'Omar', viewer: 'Lina' },
    sections: [
      { id: 's1', heading: 'The cold open', body: 'Three things changed this week. The first is the price of coffee, which doubled in a month.' },
      { id: 's2', heading: 'The market', body: 'Farmers sold less than last year. Buyers paid more for less, and nobody asked why.' },
    ],
    threads: [
      { id: 'c-open', section: 's1', quote: 'Three things', body: 'Can we open on the price instead?' },
      { id: 'c-source', section: 's2', quote: 'Farmers sold less', body: 'Source for this?' },
    ],
    mention: { section: 's1', quote: 'doubled in a month', text: 'Check this figure' },
    reply: 'Checked it with the market report',
    added: { section: 's2', quote: 'nobody asked why', body: 'Say who should have asked.' },
    plain: 'Buyers paid more',
    offline: 'Written on the train',
  },
  ar: {
    locale: 'ar-SA',
    project: 'الحلقة ١٢',
    document: 'نص الحلقة ١٢',
    names: { writer: 'مايا', editor: 'عمر', viewer: 'لينا' },
    sections: [
      { id: 's1', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع. أولها سعر القهوة، الذي تضاعف في شهر.' },
      { id: 's2', heading: 'السوق', body: 'باع المزارعون أقل من العام الماضي. ودفع المشترون أكثر مقابل أقل، ولم يسأل أحد لماذا.' },
    ],
    threads: [
      { id: 'c-open', section: 's1', quote: 'ثلاثة أشياء', body: 'هل نبدأ بالسعر بدلاً من ذلك؟' },
      { id: 'c-source', section: 's2', quote: 'باع المزارعون', body: 'ما مصدر هذا؟' },
    ],
    mention: { section: 's1', quote: 'تضاعف في شهر', text: 'راجع هذا الرقم' },
    reply: 'راجعته مع تقرير السوق',
    added: { section: 's2', quote: 'ولم يسأل أحد لماذا', body: 'قل من كان يجب أن يسأل.' },
    plain: 'ودفع المشترون أكثر',
    offline: 'كتبته في القطار',
  },
} as const
type Language = keyof typeof WORDS
type Words = (typeof WORDS)[Language]

/** The desk's and the design's sentences for a role (`roleLimits.ts`). */
const VIEWER_LIMIT = 'You can view this project but not comment on it.'
const OWN_ONLY = 'You can change only your own comments.'

// ---------------------------------------------------------------------------------------------
// The project and the people
// ---------------------------------------------------------------------------------------------

/** The project as the writer's studio sends it to `POST /api/projects`, with the two threads. */
function projectSeed(words: Words, writer: StandInPerson): unknown {
  const now = '2026-09-26T09:00:00.000Z'
  const comments = words.threads.map((thread, index) => {
    const body = words.sections.find((section) => section.id === thread.section)!.body
    const start = body.indexOf(thread.quote)
    const range = captureDurableTextRange(body, start, start + thread.quote.length, `${thread.id}-words`)!
    const at = `2026-09-26T09:0${index + 1}:00.000Z`
    return { id: thread.id, anchor: { ...range, sectionId: thread.section }, body: thread.body, state: 'open' as const, createdAt: at, updatedAt: at, author: { id: writer.id, name: writer.name } }
  })
  const document = {
    id: 'doc-p2b',
    projectId: 'project-p2b',
    title: words.document,
    formatId: 'format.long-video',
    status: 'draft' as const,
    sections: words.sections.map((section) => ({ id: section.id, title: section.heading, body: section.body })),
    notes: '',
    materials: [],
    comments,
    createdAt: now,
    updatedAt: now,
  }
  const project = { id: 'project-p2b', title: words.project, createdAt: now, updatedAt: now, documentIds: [document.id], sharedMaterials: [], metadata: { projectTypeId: 'project.long-video' } }
  const s = canvasSchema
  const manuscript = s.node('doc', null, [
    s.node('title', null, [s.text(words.document)]),
    ...words.sections.map((section) =>
      s.node('section', { id: section.id }, [s.node('heading', null, [s.text(section.heading)]), s.node('paragraph', null, [s.text(section.body)])]),
    ),
  ])
  return buildProjectSeed({ project, documents: [document], takes: {}, cuts: {}, savedLines: [] }, () => manuscript.toJSON())
}

/** An account named as the language names its people. */
function personNamed(server: ShareStandIn, handle: string, name: string): StandInPerson {
  const person = server.person(handle)
  server.sqlite.prepare('UPDATE "user" SET name = ? WHERE id = ?').run(name, person.id)
  return { ...person, name }
}

interface Cast {
  server: ShareStandIn
  writer: StandInPerson
  editor: StandInPerson
  projectId: string
}

function cast(baseURL: string | undefined, words: Words): Omit<Cast, 'projectId'> {
  const server = new ShareStandIn(baseURL)
  return { server, writer: personNamed(server, 'maya', words.names.writer), editor: personNamed(server, 'omar', words.names.editor) }
}

// ---------------------------------------------------------------------------------------------
// Two devices
// ---------------------------------------------------------------------------------------------

/** The writer at a desk, signed in, on the project's page. */
async function deskOf(browser: Browser, server: ShareStandIn, writer: StandInPerson, projectId: string, words: Words): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ viewport: DESK, locale: words.locale, ...STAND_IN_BROWSER })
  server.signIn(context, writer)
  await server.attach(context)
  const page = await context.newPage()
  await page.goto(`/?project=${projectId}`)
  await expect(writing(page)).toContainText(words.sections[1].body)
  // Every thread with its replies, in the Properties' Comments tab (the lane beside the page
  // shows faces at this width).
  await page.getByRole('tab', { name: 'Comments' }).click()
  return { context, page }
}

/** The desk's Comments tab: each thread's text, and each reply's. */
const deskThreads = (page: Page) => page.locator('.ed-comments-rows .ed-comment-text')

/** A phone in the test's own profile and size, with the keyboard emulated, attached to the stand-in. */
async function phoneOf(browser: Browser, server: ShareStandIn, use: object, size: { width: number; height: number }, words: Words): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ ...use, viewport: size, locale: words.locale, ...STAND_IN_BROWSER })
  await server.attach(context)
  const page = await context.newPage()
  await withKeyboard(page)
  return { context, page }
}

/** The Sign in window's steps with the stand-in's code, as a link that needs an account opens it. */
async function signInOnThePhone(page: Page, email: string): Promise<void> {
  const window = page.getByRole('dialog', { name: 'Sign in to Katib Studio' })
  await expect(window).toBeVisible()
  await window.getByLabel('Email address').fill(email)
  await window.getByRole('button', { name: 'Continue', exact: true }).tap()
  const code = window.getByLabel('Enter the code')
  await expect(code).toBeVisible()
  await code.fill(SIGN_IN_CODE)
  await window.getByRole('button', { name: 'Continue', exact: true }).tap()
  await expect(window).toBeHidden()
}

/** The links an email carries, in order. */
function linksIn(text: string): string[] {
  return [...text.matchAll(/https?:\/\/\S+/g)].map((match) => match[0].replace(/[).,]+$/, ''))
}

/** The comment emails due, sent, and the newest one to `to` that names a comment: its Open. */
async function commentEmailOpen(server: ShareStandIn, projectId: string, to: string): Promise<{ open: string; text: string }> {
  let found: { open: string; text: string } | null = null
  await expect
    .poll(
      async () => {
        await server.sendCommentEmails(projectId)
        const email = [...server.mail.sent].reverse().find((sent) => sent.to === to && sent.text.includes('&comment='))
        const open = email ? linksIn(email.text).find((link) => link.includes('&comment=') && !link.includes('&reply=1')) : undefined
        found = email && open ? { open, text: email.text } : null
        return found !== null
      },
      { timeout: 15_000 },
    )
    .toBe(true)
  return found!
}

// ---------------------------------------------------------------------------------------------
// The page and the sheet, read from the screen
// ---------------------------------------------------------------------------------------------

const sheetOf = (page: Page): Locator => page.locator('.phone-comments-sheet').first()
const sheetTitle = (page: Page) => sheetOf(page).locator('.phone-sheet__title')
const threadText = (page: Page) => page.locator('.phone-comment-card > .ed-comment-text')
// By its element: while its list of people is open the field is a combobox (`AtMenu.tsx`).
const replyField = (page: Page) => sheetOf(page).locator('textarea[aria-label="Reply"]')

/**
 * The list of people a field's `@` opens, in the phone's form, over the keyboard: wholly on the
 * screen and above the keyboard's top, above the field and as wide as it (inside the thread's
 * sheet; over the page for the box on the keyboard, whose sheet is its bar and its field); each
 * person the phone's own row, 64 tall with the initial in its circle, the name and the address,
 * and the row the keys stand on marked as the current row is (the accent's tint and its bar),
 * never a solid fill.
 */
async function expectPeopleAbove(page: Page, field: Locator, name: string, email: string, sheet?: Locator): Promise<Locator> {
  const people = page.getByRole('listbox', { name: 'People' })
  await expect(people).toBeVisible()
  const list = await boxOf(page.locator('.at-menu'))
  const at = await boxOf(field)
  const keyboard = await keyboardTop(page)
  expect(list.y, 'on the screen').toBeGreaterThanOrEqual(0)
  if (sheet) expect(list.y, 'inside the sheet').toBeGreaterThanOrEqual((await boxOf(sheet)).y - 1)
  expect(list.y + list.height, 'above the keyboard').toBeLessThanOrEqual(keyboard + 1)
  expect(list.y + list.height, 'above the field').toBeLessThanOrEqual(at.y + 1)
  expect(Math.abs(list.x - at.x), 'from the field’s edge').toBeLessThanOrEqual(1)
  expect(Math.abs(list.width - at.width), 'as wide as the field').toBeLessThanOrEqual(1)
  const option = people.getByRole('option', { name })
  expect((await boxOf(option)).height).toBe(64)
  await expect(option.locator('.acct-avatar')).toHaveText(name.slice(0, 1))
  await expect(option.locator('.phone-item__line1')).toHaveText(name)
  await expect(option.locator('.phone-item__line2')).toHaveText(email)
  await expect(option).toHaveAttribute('aria-selected', 'true')
  await expect(option).toHaveClass(/\bis-current\b/)
  const marks = await option.evaluate((element) => ({
    fill: getComputedStyle(element).backgroundColor,
    bar: getComputedStyle(element, '::before').backgroundColor,
    barWidth: getComputedStyle(element, '::before').width,
    tint: getComputedStyle(document.documentElement).getPropertyValue('--w-accent-nile-tint').trim(),
  }))
  expect(marks.barWidth, 'the current row’s bar').toBe('3px')
  expect(marks.fill, 'the tint, not the accent').not.toBe(marks.bar)
  return people
}

/** Select `words` in the writing, as a finger's drag over them leaves it (`selectWordsIn`). */
const selectWords = (page: Page, words: string) => selectWordsIn(page, '.ProseMirror', words)

/** The bar above the keyboard (P1D; the phone design's §6.4). */
const keyboardBar = (page: Page) => page.getByRole('toolbar', { name: 'Formatting' })

/** The caret in the middle of `words` on the page, as a tap between two of its letters leaves it. */
async function caretIn(page: Page, words: string): Promise<void> {
  await page.evaluate((text) => {
    const root = document.querySelector('.ProseMirror')!
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const at = node.textContent?.indexOf(text) ?? -1
      if (at >= 0) {
        const middle = at + Math.floor(text.length / 2)
        getSelection()!.setBaseAndExtent(node, middle, node, middle)
        return
      }
    }
    throw new Error(`"${text}" is not on the page`)
  }, words)
  await expect.poll(() => page.evaluate(() => getSelection()?.isCollapsed === true)).toBe(true)
  // The page reads a selection from the browser's next selectionchange: a writer's pace.
  await page.waitForTimeout(200)
}

/** The box of `words` on the page, from the text's own rects. */
async function wordsBox(page: Page, text: string): Promise<{ top: number; bottom: number }> {
  return page.evaluate((text) => {
    const root = document.querySelector('.ProseMirror')!
    const full = root.textContent ?? ''
    if (!full.includes(text)) throw new Error(`"${text}" is not on the page`)
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    let seen = 0
    const at = full.indexOf(text)
    let started = false
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const length = node.textContent?.length ?? 0
      if (!started && at < seen + length) {
        range.setStart(node, at - seen)
        started = true
      }
      if (started && at + text.length <= seen + length) {
        range.setEnd(node, at + text.length - seen)
        break
      }
      seen += length
    }
    const box = range.getBoundingClientRect()
    return { top: box.top, bottom: box.bottom }
  }, text)
}

/** The words stand in the room between the bar (while it shows) and the sheet. */
async function expectWordsAboveSheet(page: Page, words: string): Promise<void> {
  await expect
    .poll(async () => {
      const box = await wordsBox(page, words)
      const sheet = await boxOf(sheetOf(page))
      const bar = await page.evaluate(() => {
        const shown = document.querySelector('.phone-document-bar:not([data-away]) .phone-bar')
        return shown ? shown.getBoundingClientRect().bottom : 0
      })
      return box.top >= bar - 1 && box.bottom <= sheet.y + 1
    })
    .toBe(true)
}

/** Every animation done and a beat for the layout. */
async function settled(page: Page): Promise<void> {
  await page.evaluate(() => Promise.all(document.getAnimations().map((animation) => animation.finished.catch(() => undefined))))
  await page.waitForTimeout(250)
}

/** A picture of the phone, for the comparison with a mock. */
async function shoot(page: Page, name: string): Promise<void> {
  const size = page.viewportSize()!
  const dir = 'e2e-shots/P2B'
  mkdirSync(dir, { recursive: true })
  await settled(page)
  await page.screenshot({ path: `${dir}/${name}-${size.width}-${test.info().project.name}.png` })
}

/** The sheet's controls are whole targets. */
async function expectTargets(controls: Locator[]): Promise<void> {
  for (const control of controls) {
    const box = await boxOf(control)
    const name = (await control.getAttribute('aria-label')) ?? (await control.innerText())
    expect(box.height, name).toBeGreaterThanOrEqual(MIN_TARGET)
    expect(box.width, name).toBeGreaterThanOrEqual(MIN_TARGET)
  }
}

// ---------------------------------------------------------------------------------------------
// The checks
// ---------------------------------------------------------------------------------------------

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  for (const size of SIZES) {
    test.describe(`${language === 'en' ? 'English' : 'Arabic'} at ${size.width}×${size.height}`, () => {
      test('the editor’s whole path, from the invitation to resolved, and the writer sees each change', async ({ browser, baseURL }, testInfo) => {
        test.setTimeout(180_000)
        const { server, writer, editor } = cast(baseURL, words)
        const projectId = await server.createProject(writer, projectSeed(words, writer))
        const desk = await deskOf(browser, server, writer, projectId, words)

        // The writer invites the editor, and the email goes.
        await server.share(projectId, writer, editor, 'editor', true)
        const invitation = server.mail.sent.find((email) => email.to === editor.email)
        expect(invitation, 'the invitation was emailed').toBeDefined()
        const invitationOpen = linksIn(invitation!.text).find((link) => link.includes(`?project=${projectId}`))!
        expect(invitationOpen).toBeDefined()

        // The writer, at the desk, asks the editor about a figure, naming them.
        await writing(desk.page).getByText(words.mention.quote, { exact: false }).first().click()
        await selectWords(desk.page, words.mention.quote)
        await desk.page.getByRole('button', { name: 'Add comment' }).first().click()
        const deskBox = desk.page.getByRole('textbox', { name: 'Comment' })
        await expect(deskBox).toBeFocused()
        await deskBox.pressSequentially(`${words.mention.text} @${words.names.editor.slice(0, 2)}`)
        await desk.page.getByRole('option', { name: words.names.editor }).click()
        await desk.page.getByRole('button', { name: 'Comment', exact: true }).click()
        const asked = `${words.mention.text} @${words.names.editor}`
        await expect(deskThreads(desk.page).filter({ hasText: asked })).toHaveCount(1)

        // 1, 2. The editor opens the invitation on the phone, signs in and reaches the document.
        const phone = await phoneOf(browser, server, testInfo.project.use, size, words)
        const page = phone.page
        await page.goto(invitationOpen)
        await signInOnThePhone(page, editor.email)
        // The invitation opens the project on its own screen (P1B); its document row opens the page.
        await expect(currentDocumentRow(page)).toBeVisible()
        await currentDocumentRow(page).tap()
        await expect(writing(page)).toContainText(words.sections[1].body)
        await expect(documentBar(page)).toBeVisible()

        // 3. The comment's email: its Open lands on the document with the sheet on that thread.
        const email = await commentEmailOpen(server, projectId, editor.email)
        expect(email.text).toContain(asked)
        await page.goto(email.open)
        await expect(sheetTitle(page)).toHaveText('Comment')
        await expect(threadText(page)).toHaveText(asked)
        await expectWordsAboveSheet(page, words.mention.quote)
        await expect(page.locator('.ProseMirror .pc-comment.is-picked').first()).toBeVisible()
        await expectInsideWindow(page, [sheetOf(page)])

        // 4. It is read: who wrote it, the text, Resolve, Previous and Next.
        const card = page.locator('.phone-comment-card')
        await expect(card.locator('.ed-comment-name')).toHaveText(words.names.writer)
        const back = sheetOf(page).getByRole('button', { name: 'Back to Comments' })
        const resolve = sheetOf(page).getByRole('button', { name: 'Resolve', exact: true })
        const previous = sheetOf(page).getByRole('button', { name: 'Previous', exact: true })
        const next = sheetOf(page).getByRole('button', { name: 'Next', exact: true })
        await expectTargets([back, resolve, previous, next, sheetOf(page).getByRole('button', { name: 'Close' })])
        // In page order the thread on "doubled in a month" comes after the one on "Three things".
        await expect(previous).not.toHaveAttribute('aria-disabled', 'true')
        await shoot(page, `21-thread-${language}`)

        // 5. The editor replies, naming the writer from the list above the field.
        await replyField(page).tap()
        await expect(replyField(page)).toBeFocused()
        await expect.poll(async () => (await boxOf(replyField(page))).y + (await boxOf(replyField(page))).height <= (await keyboardTop(page)) + 1).toBe(true)
        await replyField(page).pressSequentially(`${words.reply} @${words.names.writer.slice(0, 2)}`)
        const people = await expectPeopleAbove(page, replyField(page), words.names.writer, writer.email, sheetOf(page))
        const option = people.getByRole('option', { name: words.names.writer })
        await shoot(page, `21-mention-${language}`)
        await option.tap()
        await expect(replyField(page)).toHaveValue(new RegExp(`@${words.names.writer}`))
        await sheetOf(page).getByRole('button', { name: 'Reply', exact: true }).tap()
        const replied = `${words.reply} @${words.names.writer}`
        await expect(card.locator('.ed-comment-reply .ed-comment-text')).toHaveText([replied])
        // The writer sees the reply under their comment, and is emailed.
        await expect(desk.page.locator('.ed-comment-reply .ed-comment-text').filter({ hasText: replied })).toHaveCount(1, { timeout: 15_000 })
        const writerEmail = await commentEmailOpen(server, projectId, writer.email)
        expect(writerEmail.text).toContain(replied)

        // 6. The editor selects words and adds a comment in the box on the keyboard.
        await sheetOf(page).getByRole('button', { name: 'Close' }).tap()
        await expect(sheetOf(page)).toHaveCount(0)
        await writing(page).getByText(words.added.quote, { exact: false }).first().tap()
        await selectWords(page, words.added.quote)
        // The bar above the keyboard's own Comment button, in its place between Italic and Insert.
        await keyboardBar(page).getByRole('button', { name: 'Add comment' }).tap()
        const box = page.locator('.phone-comments-sheet--new')
        await expect(box).toBeVisible()
        const newField = box.locator('textarea[aria-label="Comment"]')
        await expect(newField).toBeFocused()
        await expect(box.locator('.phone-sheet__title')).toHaveCount(0)
        await expect(box.locator('.phone-sheet__grabber')).toHaveCount(0)
        const post = box.getByRole('button', { name: 'Comment', exact: true })
        await expect(post).toHaveAttribute('aria-disabled', 'true')
        await expect(box.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible()
        // The box stands on the keyboard, and the words are washed above it.
        await expect.poll(async () => Math.abs((await boxOf(box)).y + (await boxOf(box)).height - (await keyboardTop(page)))).toBeLessThanOrEqual(2)
        await expect(page.locator('.ProseMirror .pc-comment.is-picked').filter({ hasText: words.added.quote }).first()).toBeVisible()
        await shoot(page, `22-new-comment-${language}`)
        // The list of people opens above the field, over the page.
        await newField.pressSequentially(`@${words.names.writer.slice(0, 2)}`)
        const toName = await expectPeopleAbove(page, newField, words.names.writer, writer.email)
        await shoot(page, `22-mention-${language}`)
        await toName.getByRole('option', { name: words.names.writer }).tap()
        // A writer's pace: the list puts the caret after the name in the next frame.
        await page.waitForTimeout(120)
        await newField.pressSequentially(words.added.body)
        await expect(post).not.toHaveAttribute('aria-disabled', 'true')
        await post.tap()
        await expect(box).toHaveCount(0)
        await expect(page.locator('.ProseMirror .pc-comment').filter({ hasText: words.added.quote }).first()).toBeVisible()
        // The screen is the answer (Part 9): the lit words, and the comment in the list; no notice.
        await page.waitForTimeout(300)
        await expect(page.locator('.toast__text')).toHaveCount(0)
        const added = `@${words.names.writer} ${words.added.body}`
        const deskAdded = deskThreads(desk.page).filter({ hasText: added })
        const deskWords = desk.page.locator('.ProseMirror .pc-comment').filter({ hasText: words.added.quote })
        await expect(deskAdded).toHaveCount(1, { timeout: 15_000 })

        // The caret in those words turns the bar's Comment into "View comment" (§6.4); it opens
        // their thread in the sheet, the keyboard down, and the sheet's Close hands the page back.
        await writing(page).focus()
        await caretIn(page, words.added.quote)
        await expect(keyboardBar(page).getByRole('button', { name: 'View comment' })).toBeVisible()
        await keyboardBar(page).getByRole('button', { name: 'View comment' }).tap()
        await expect(sheetTitle(page)).toHaveText('Comment')
        await expect(threadText(page)).toHaveText(added)
        await expect.poll(() => keyboardTop(page)).toBe(size.height)
        await sheetOf(page).getByRole('button', { name: 'Close' }).tap()
        await expect(sheetOf(page)).toHaveCount(0)
        // A tap back in the same words picks the comment again, and the bar's Insert leads with
        // the same place while the caret is there (§6.6).
        await page.locator('.ProseMirror .pc-comment').filter({ hasText: words.added.quote }).first().tap()
        await expect(keyboardBar(page).getByRole('button', { name: 'View comment' })).toBeVisible()
        await keyboardBar(page).getByRole('button', { name: 'Insert' }).tap()
        await expect(page.getByRole('menuitem').first()).toHaveText('View comment')
        await page.getByRole('menuitem').first().tap()
        await expect(threadText(page)).toHaveText(added)
        await sheetOf(page).getByRole('button', { name: 'Close' }).tap()
        await expect(sheetOf(page)).toHaveCount(0)
        // A caret out of commented words: the button adds a comment again.
        await writing(page).focus()
        await caretIn(page, words.plain)
        await expect(keyboardBar(page).getByRole('button', { name: 'Add comment' })).toBeVisible()
        // Dimmed at a caret, a tap says why, as its tooltip does at a desk.
        await keyboardBar(page).getByRole('button', { name: 'Add comment' }).tap({ force: true })
        await expect(page.locator('.toast__text')).toHaveText('Select some words inside one section first.')

        // 7. The list, from the bar's count; resolve the new thread, then open it again.
        // The keyboard down and the bar back in its Reading state, then its count.
        await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
        await expect.poll(() => keyboardTop(page)).toBe(size.height)
        await settled(page)
        await documentBar(page).getByRole('button', { name: /^Comments, / }).tap()
        await expect(sheetTitle(page)).toHaveText('Comments')
        // A shared project's list: All comments and For you, and the kinds.
        await expect(sheetOf(page).getByRole('tab', { name: 'All comments' })).toBeVisible()
        await expect(sheetOf(page).getByRole('button', { name: 'All types' })).toBeVisible()
        const rows = sheetOf(page).locator('.phone-comments-row')
        await expect(rows).toHaveCount(4)
        // Newest first: the new comment heads the list.
        await expect(rows.first().locator('.phone-comments-row__text')).toHaveText(added)
        await expect(rows.first().locator('.phone-comments-row__quote')).toHaveText(words.added.quote)
        await shoot(page, `20-comments-${language}`)
        await rows.first().locator('button').tap()
        await expect(threadText(page)).toHaveText(added)
        await sheetOf(page).getByRole('button', { name: 'Resolve', exact: true }).tap()
        await expect(sheetOf(page).getByRole('button', { name: 'Re-open', exact: true })).toBeVisible()
        await expect(threadText(page)).toHaveText(added)
        await expect(deskWords).toHaveCount(0, { timeout: 15_000 })
        await sheetOf(page).getByRole('button', { name: 'Re-open', exact: true }).tap()
        await expect(sheetOf(page).getByRole('button', { name: 'Resolve', exact: true })).toBeVisible()
        await expect(deskAdded).toHaveCount(1, { timeout: 15_000 })

        // The system's Back: the thread to the list, then the sheet away.
        await page.goBack()
        await expect(sheetTitle(page)).toHaveText('Comments')
        await page.goBack()
        await expect(sheetOf(page)).toHaveCount(0)
        await expect(writing(page)).toBeVisible()

        server.close()
        await phone.context.close()
        await desk.context.close()
      })
    })
  }

  test.describe(`${language === 'en' ? 'English' : 'Arabic'}: a link, the roles, offline`, () => {
    const size = { width: 390, height: 844 }

    test('a comment’s link opened signed out goes through sign-in and lands on the thread', async ({ browser, baseURL }, testInfo) => {
      const { server, writer, editor } = cast(baseURL, words)
      const projectId = await server.createProject(writer, projectSeed(words, writer))
      await server.share(projectId, writer, editor, 'editor')
      const phone = await phoneOf(browser, server, testInfo.project.use, size, words)
      const page = phone.page
      await page.goto(`/?project=${projectId}&comment=c-source`)
      await signInOnThePhone(page, editor.email)
      await expect(sheetTitle(page)).toHaveText('Comment')
      await expect(threadText(page)).toHaveText(words.threads[1].body)
      await expectWordsAboveSheet(page, words.threads[1].quote)
      // The last thread in page order: Next has nowhere to go.
      await expect(sheetOf(page).getByRole('button', { name: 'Next', exact: true })).toHaveAttribute('aria-disabled', 'true')
      await sheetOf(page).getByRole('button', { name: 'Previous', exact: true }).tap()
      await expect(threadText(page)).toHaveText(words.threads[0].body)
      await expectWordsAboveSheet(page, words.threads[0].quote)
      server.close()
      await phone.context.close()
    })

    for (const role of ['viewer', 'commenter'] as const) {
      test(`a ${role} gets the desk’s rules, with the sentence in view`, async ({ browser, baseURL }, testInfo) => {
        const { server, writer } = cast(baseURL, words)
        const reader = personNamed(server, 'lina', words.names.viewer)
        const projectId = await server.createProject(writer, projectSeed(words, writer))
        await server.share(projectId, writer, reader, role)
        const phone = await phoneOf(browser, server, testInfo.project.use, size, words)
        server.signIn(phone.context, reader)
        const page = phone.page
        await page.goto(`/?project=${projectId}&comment=c-open`)
        await expect(threadText(page)).toHaveText(words.threads[0].body)
        const resolve = sheetOf(page).getByRole('button', { name: 'Resolve', exact: true })
        await expect(resolve).toHaveAttribute('aria-disabled', 'true')
        const limit = page.locator('.phone-comment-card__limit')
        await expect(limit).toBeVisible()
        await shoot(page, `21-${role}-${language}`)
        if (role === 'viewer') {
          await expect(limit).toHaveText(VIEWER_LIMIT)
          await expect(replyField(page)).toHaveAttribute('aria-disabled', 'true')
          // A dimmed field takes no typing: focused and typed into, it stays empty.
          await replyField(page).focus()
          await page.keyboard.type('x')
          await expect(replyField(page)).toHaveValue('')
        } else {
          // A commenter replies, but cannot resolve or change another person's thread.
          await expect(limit).toHaveText(OWN_ONLY)
          await expect(replyField(page)).not.toHaveAttribute('aria-disabled', 'true')
        }
        // A press on the dimmed Resolve changes nothing (the tap is forced: it is dimmed, not gone).
        await resolve.tap({ force: true })
        await expect(resolve).toBeVisible()
        await expect(threadText(page)).toHaveText(words.threads[0].body)
        if (role === 'commenter') {
          // A commenter's page takes no keyboard: selected words bring the bar and its Comment.
          await sheetOf(page).getByRole('button', { name: 'Close' }).tap()
          await expect(sheetOf(page)).toHaveCount(0)
          await selectWords(page, words.added.quote)
          await keyboardBar(page).getByRole('button', { name: 'Add comment' }).tap()
          await expect(page.locator('.phone-comments-sheet--new textarea[aria-label="Comment"]')).toBeVisible()
        }
        server.close()
        await phone.context.close()
      })
    }

    test('a reply naming an address asks to share, in the Share sheet (S-15)', async ({ browser, baseURL }, testInfo) => {
      test.setTimeout(120_000)
      const { server, writer, editor } = cast(baseURL, words)
      const projectId = await server.createProject(writer, projectSeed(words, writer))
      await server.share(projectId, writer, editor, 'editor')
      const phone = await phoneOf(browser, server, testInfo.project.use, size, words)
      server.signIn(phone.context, editor)
      const page = phone.page
      await page.goto(`/?project=${projectId}&comment=c-open`)
      await expect(threadText(page)).toHaveText(words.threads[0].body)

      // The address typed after @ is offered as itself, on one line, above the field.
      const address = 'sara@example.com'
      await replyField(page).tap()
      await replyField(page).pressSequentially(`${words.reply} @${address}`)
      const people = page.getByRole('listbox', { name: 'People' })
      await expect(people.getByRole('option')).toHaveCount(1)
      await expect(people.getByRole('option').locator('.phone-item__line1')).toHaveText(address)
      await expect(people.getByRole('option').locator('.phone-item__line2')).toHaveCount(0)
      const row = await boxOf(people.getByRole('option', { name: address }))
      expect(row.height).toBeGreaterThanOrEqual(MIN_TARGET)
      const list = await boxOf(page.locator('.at-menu'))
      expect(list.y + list.height, 'above the keyboard').toBeLessThanOrEqual((await keyboardTop(page)) + 1)
      await shoot(page, `s15-address-${language}`)
      await people.getByRole('option', { name: address }).tap()
      await sheetOf(page).getByRole('button', { name: 'Reply', exact: true }).tap()
      await expect(page.locator('.phone-comment-card .ed-comment-reply .ed-comment-text')).toHaveText([`${words.reply} @${address}`])

      // Posted, Share asks: its invite view, the address in the field, Commenter its role.
      const share = page.getByRole('dialog', { name: `Share “${words.project}”` })
      await expect(share).toBeVisible()
      await expect(share.getByLabel('Add people by email')).toHaveValue(address)
      await expect(share.getByLabel('Role')).toHaveValue('commenter')
      await expectInsideWindow(page, [share])
      await shoot(page, `s15-ask-${language}`)
      await share.getByRole('button', { name: 'Send', exact: true }).tap()
      await expect(share.getByText(address)).toBeVisible()
      const invited = server.sqlite.prepare('SELECT role FROM invitation WHERE project_id = ? AND email = ?').get(projectId, address) as { role: string } | undefined
      expect(invited?.role).toBe('commenter')
      expect(server.mail.sent.some((email) => email.to === address)).toBe(true)
      await share.getByRole('button', { name: 'Done', exact: true }).tap()
      await expect(share).toHaveCount(0)
      server.close()
      await phone.context.close()
    })

    test('a reply written offline waits on the phone and goes when the network is back', async ({ browser, baseURL }, testInfo) => {
      test.setTimeout(120_000)
      const { server, writer, editor } = cast(baseURL, words)
      const projectId = await server.createProject(writer, projectSeed(words, writer))
      await server.share(projectId, writer, editor, 'editor')
      const desk = await deskOf(browser, server, writer, projectId, words)
      const phone = await phoneOf(browser, server, testInfo.project.use, size, words)
      server.signIn(phone.context, editor)
      const page = phone.page
      await page.goto(`/?project=${projectId}&comment=c-open`)
      await expect(threadText(page)).toHaveText(words.threads[0].body)

      server.cut(phone.context)
      await phone.context.setOffline(true)
      await expect(page.locator('.phone-document-bar .phone-bar__state')).toHaveText('Offline', { timeout: 15_000 })
      await replyField(page).tap()
      await replyField(page).pressSequentially(words.offline)
      await sheetOf(page).getByRole('button', { name: 'Reply', exact: true }).tap()
      await expect(page.locator('.phone-comment-card .ed-comment-reply .ed-comment-text')).toHaveText([words.offline])
      const onDesk = desk.page.locator('.ed-comment-reply .ed-comment-text').filter({ hasText: words.offline })
      await page.waitForTimeout(1000)
      await expect(onDesk).toHaveCount(0)
      await shoot(page, `21-offline-${language}`)

      server.restore(phone.context)
      await phone.context.setOffline(false)
      await expect(onDesk).toHaveCount(1, { timeout: 30_000 })
      await expect(page.locator('.phone-document-bar .phone-bar__state')).toHaveCount(0, { timeout: 15_000 })
      server.close()
      await phone.context.close()
      await desk.context.close()
    })
  })
}
