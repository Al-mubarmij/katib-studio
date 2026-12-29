/**
 * Suggestions (S-17; ADR 0236 §6), on the share server's stand-in (`shareStandIn.ts`), with two
 * desks: the owner in Editing and a commenter, whose typing is Docs' Suggesting
 * (`reference/patterns/suggesting-edits.md`).
 *
 *  - The commenter's mode button says Suggesting, with Request edit access beside it. What they type is
 *    added text in their colour and what they delete is crossed out, each with its card in the
 *    margin: "Add:" and "Delete:" with the words.
 *  - The card quotes the words without the spaces at their ends.
 *  - The owner sees both on their page and cards, in the commenter's one colour: the colour of
 *    their face, their caret, their suggestions and their cards' faces is the same, and the
 *    same on the commenter's own page. An email says a suggestion was made.
 *    Accept makes the added words the writing's own; Reject keeps the words that were to go. Both
 *    pages and the server then hold the writing with no suggestion left.
 *  - The server refuses a commenter's plain edit, sent past the page: the words stay as they were.
 *
 * In English and in Arabic. Pictures go to `e2e-shots/S-17/` (not committed).
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { SHARED_PROJECT_PROTOCOL } from '@katib/core/sharedProject'
import { projectSeed, ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

/** Wide enough for the cards to stand open beside the page with both side panels up. */
const DESK = { width: 1680, height: 960 }
/** Where the margin minimizes its cards to their faces. */
const NARROW = { width: 1280, height: 800 }
const SHOTS = 'e2e-shots/S-17'

const WORDS = {
  en: {
    locale: 'en-GB',
    seed: { project: 'Episode 12', document: 'Episode 12 script', heading: 'Cold open', body: 'Three things changed this week. The price of coffee doubled in a month.' },
    names: { owner: 'Maya', commenter: 'Lina' },
    added: ' Farmers sold less.',
    removed: 'doubled',
  },
  ar: {
    locale: 'ar-SA',
    seed: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاح', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع. سعر القهوة تضاعف في شهر.' },
    names: { owner: 'مايا', commenter: 'لينا' },
    added: ' باع المزارعون أقل.',
    removed: 'تضاعف',
  },
} as const
type Words = (typeof WORDS)[keyof typeof WORDS]

const IDS = { project: 'project-s17', document: 'doc-s17' }

function personNamed(server: ShareStandIn, handle: string, name: string): StandInPerson {
  const person = server.person(handle)
  server.sqlite.prepare('UPDATE "user" SET name = ? WHERE id = ?').run(name, person.id)
  return { ...person, name }
}

async function deskOf(browser: Browser, server: ShareStandIn, person: StandInPerson, projectId: string, words: Words): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ viewport: DESK, locale: words.locale, ...STAND_IN_BROWSER })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  await page.goto(`/?project=${projectId}`)
  await expect(page.locator('.ProseMirror').first()).toContainText(words.seed.body)
  return { context, page }
}

/** The colours `selector`'s elements on this page are drawn in, each once. */
const colours = (page: Page, selector: string): Promise<string[]> =>
  page.locator(selector).evaluateAll((elements) => [...new Set(elements.map((element) => element.getAttribute('data-color-index') ?? 'none'))].sort())

const card = (page: Page, verb: 'Add:' | 'Delete:') => page.locator('.ed-suggestion').filter({ has: page.locator('.ed-suggestion-line strong', { hasText: verb }) })

/** Picks a suggestion's card, waits for it to stand still beside its words, and presses Accept or Reject on it. */
async function settleWith(page: Page, verb: 'Add:' | 'Delete:', press: 'Accept' | 'Reject'): Promise<void> {
  const one = card(page, verb)
  await one.locator('.ed-suggestion-line').click()
  await expect(one).toHaveClass(/is-picked/)
  let last = ''
  await expect.poll(async () => {
    const now = JSON.stringify(await one.boundingBox())
    const still = now === last
    last = now
    return still
  }).toBe(true)
  await one.getByRole('button', { name: press }).click()
}

/** Where `text` stands on the page, the box of its first and its last letter, read past another
 *  person's caret where it splits the words. */
async function boxesOf(page: Page, text: string): Promise<{ first: DOMRect; last: DOMRect; rtl: boolean } | null> {
  return page.evaluate((wanted) => {
    const root = document.querySelector('.ProseMirror')!
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => (node.parentElement?.closest('.people-caret') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    })
    const pieces: { node: Text; start: number }[] = []
    let all = ''
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      pieces.push({ node: node as Text, start: all.length })
      all += node.textContent ?? ''
    }
    const at = all.indexOf(wanted)
    if (at < 0) return null
    const letter = (offset: number) => {
      const piece = [...pieces].reverse().find((one) => one.start <= offset)!
      const range = document.createRange()
      range.setStart(piece.node, offset - piece.start)
      range.setEnd(piece.node, offset - piece.start + 1)
      return range.getBoundingClientRect().toJSON() as DOMRect
    }
    const holder = [...pieces].reverse().find((one) => one.start <= at)!.node.parentElement!
    return { first: letter(at), last: letter(at + wanted.length - 1), rtl: getComputedStyle(holder).direction === 'rtl' }
  }, text)
}

/** Puts the caret after `text`, with a click on the outer half of its last letter, as a writer does. */
async function clickAfter(page: Page, text: string): Promise<void> {
  await expect.poll(() => boxesOf(page, text)).not.toBeNull()
  const { last, rtl } = (await boxesOf(page, text))!
  await page.mouse.click(rtl ? last.left + 1 : last.right - 1, last.top + last.height / 2)
}

/** Selects one word with a double click, as a writer does. */
async function selectWord(page: Page, word: string): Promise<void> {
  await expect.poll(() => boxesOf(page, word)).not.toBeNull()
  const { first, last } = (await boxesOf(page, word))!
  await page.mouse.dblclick((Math.min(first.left, last.left) + Math.max(first.right, last.right)) / 2, first.top + first.height / 2)
  await expect.poll(() => page.evaluate(() => getSelection()?.toString().trim())).toBe(word)
}

/** The page's words, without the other people's carets and their names. */
function pageWords(page: Page): Promise<string> {
  return page.locator('.ProseMirror p').first().evaluate((paragraph) => {
    const copy = paragraph.cloneNode(true) as HTMLElement
    for (const caret of copy.querySelectorAll('.people-caret')) caret.remove()
    return copy.textContent ?? ''
  })
}

/** The server's document, with the marks the page draws a suggestion from. */
function heldMarks(server: ShareStandIn, projectId: string): string[] {
  const doc = server.rooms.get(projectId)!.core.currentDocument(IDS.document)!.doc
  const marks = new Set<string>()
  doc.descendants((node) => {
    for (const mark of node.marks) marks.add(mark.type.name)
    if (node.attrs.split || node.attrs.join) marks.add('break')
  })
  return [...marks].filter((name) => name === 'insertion' || name === 'deletion' || name === 'break').sort()
}

for (const language of ['en', 'ar'] as const) {
  const words = WORDS[language]
  test.describe(language === 'en' ? 'English' : 'Arabic', () => {
    test("a commenter suggests, the owner accepts one and rejects the other, and the server refuses a plain edit", async ({ browser, baseURL }) => {
      test.setTimeout(150_000)
      const engine = test.info().project.name
      mkdirSync(SHOTS, { recursive: true })
      const server = new ShareStandIn(baseURL)
      const owner = personNamed(server, 'maya', words.names.owner)
      const commenter = personNamed(server, 'lina', words.names.commenter)
      const projectId = await server.createProject(owner, projectSeed(words.seed, IDS))
      await server.share(projectId, owner, commenter, 'commenter')
      const mine = await deskOf(browser, server, owner, projectId, words)
      const theirs = await deskOf(browser, server, commenter, projectId, words)

      // The commenter is in Suggesting, and can ask to edit; the owner is in Editing.
      await expect(theirs.page.locator('.mode-button')).toContainText('Suggesting')
      await expect(theirs.page.getByRole('button', { name: 'Request edit access' })).toBeVisible()
      await expect(mine.page.locator('.mode-button')).toContainText('Editing')

      // The commenter adds words at the end, and deletes one.
      await clickAfter(theirs.page, words.seed.body)
      await theirs.page.keyboard.type(words.added)
      await expect(theirs.page.locator('.pc-ins')).toHaveText(words.added)
      await selectWord(theirs.page, words.removed)
      await theirs.page.keyboard.press('Backspace')
      await expect(theirs.page.locator('.pc-del')).toHaveText(words.removed)
      await expect(card(theirs.page, 'Add:').locator('.ed-suggestion-line')).toHaveText(`Add: “${words.added.trim()}”`)
      await expect(card(theirs.page, 'Delete:').locator('.ed-suggestion-line')).toHaveText(`Delete: “${words.removed}”`)
      await theirs.page.waitForTimeout(400) // the cards' move to their places
      await theirs.page.screenshot({ path: `${SHOTS}/commenter-${language}-${engine}.png` })

      // The owner sees both, with their cards, and is told by email.
      await expect(mine.page.locator('.pc-ins')).toHaveText(words.added)
      await expect(mine.page.locator('.pc-del')).toHaveText(words.removed)
      await expect(card(mine.page, 'Add:')).toContainText(words.names.commenter)
      await expect(card(mine.page, 'Delete:')).toContainText(words.removed)
      // One colour for the commenter on every surface: their face, their caret, their suggestions
      // and their cards' faces, on the owner's page and on their own.
      const face = mine.page.locator(`.people-here button[aria-label="${words.names.commenter}"]`)
      await expect(face).toHaveAttribute('data-color-index', /^[0-4]$/)
      const colour = (await face.getAttribute('data-color-index'))!
      await expect(mine.page.locator('.people-caret')).toHaveAttribute('data-color-index', colour)
      for (const one of [mine.page, theirs.page]) {
        expect(await colours(one, '.pc-sg')).toEqual([colour])
        expect(await colours(one, '.ed-suggestion .ed-comment-face')).toEqual([colour])
      }
      await mine.page.screenshot({ path: `${SHOTS}/owner-${language}-${engine}.png` })
      // Narrower, the margin minimizes both cards to the suggester's face.
      await mine.page.setViewportSize(NARROW)
      await expect(mine.page.getByRole('complementary', { name: 'Comments' }).getByRole('button', { name: words.names.commenter })).toHaveCount(2)
      expect(await colours(mine.page, '.ed-comment-icon')).toEqual([colour])
      await mine.page.waitForTimeout(400)
      await mine.page.screenshot({ path: `${SHOTS}/owner-narrow-${language}-${engine}.png` })
      await mine.page.setViewportSize(DESK)
      expect(heldMarks(server, projectId)).toEqual(['deletion', 'insertion'])
      await expect.poll(async () => {
        await server.sendCommentEmails(projectId)
        return server.mail.sent.filter((email) => email.to === owner.email).length
      }).toBeGreaterThan(0)
      const email = server.mail.sent.find((one) => one.to === owner.email)!
      expect(email.text).toContain(words.names.commenter)

      // A commenter's cross on their own suggestion is live; the tick is not theirs.
      await expect(card(theirs.page, 'Add:').getByRole('button', { name: 'Accept' })).toHaveAttribute('aria-disabled', 'true')
      await expect(card(theirs.page, 'Add:').getByRole('button', { name: 'Reject' })).not.toHaveAttribute('aria-disabled', 'true')

      // The owner accepts the added words and rejects the deletion, each card picked first: a
      // picked card moves to its words, so a press on a card still moving can miss.
      await settleWith(mine.page, 'Add:', 'Accept')
      await expect(mine.page.locator('.pc-ins')).toHaveCount(0)
      await settleWith(mine.page, 'Delete:', 'Reject')
      await expect(mine.page.locator('.pc-del')).toHaveCount(0)
      await expect(mine.page.locator('.ed-suggestion')).toHaveCount(0)
      const settled = `${words.seed.body}${words.added}`
      for (const one of [mine.page, theirs.page]) await expect.poll(() => pageWords(one)).toBe(settled)
      await expect(theirs.page.locator('.pc-ins, .pc-del')).toHaveCount(0)
      await expect.poll(() => server.textOf(projectId, IDS.document)).toContain(settled)
      expect(heldMarks(server, projectId)).toEqual([])
      await mine.page.screenshot({ path: `${SHOTS}/settled-${language}-${engine}.png` })

      // A plain edit sent past the page as the commenter: refused, and the words stay.
      const room = server.rooms.get(projectId)!
      const heard: { t: string; reason?: string }[] = []
      let attachment: unknown
      const socket = {
        send: (data: string) => void heard.push(JSON.parse(data) as { t: string; reason?: string }),
        close: () => {},
        getAttachment: () => attachment,
        setAttachment: (value: unknown) => {
          attachment = value
        },
      }
      room.core.accept(socket, { userId: commenter.id, name: commenter.name, role: 'commenter', standing: 'member', protocol: SHARED_PROJECT_PROTOCOL, picture: null, requestsWaiting: 0, only: null, until: null })
      await room.core.onMessage(socket, JSON.stringify({ t: 'join', clientId: `${commenter.id}:raw`, documents: [] }))
      const held = room.core.currentDocument(IDS.document)!
      const at = held.doc.content.size - 3
      const plain = { stepType: 'replace', from: at, to: at, slice: { content: [{ type: 'text', text: 'ZQ' }] } }
      await room.core.onMessage(socket, JSON.stringify({ t: 'steps', documentId: IDS.document, version: held.version, steps: [plain] }))
      await expect.poll(() => heard.filter((frame) => frame.t === 'refused').map((frame) => frame.reason)).toEqual(['not-allowed'])
      expect(server.textOf(projectId, IDS.document)).not.toContain('ZQ')
      await room.core.onClose(socket)

      await mine.context.close()
      await theirs.context.close()
      server.close()
    })
  })
}
