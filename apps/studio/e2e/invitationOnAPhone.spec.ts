/**
 * PH-0 (ADR 0247 point 10): an invitation opened on a phone keeps its link. The writer's job,
 * from `docs/studio/reference/patterns/journeys/the-phone-wall.md` (the path's step 2) and
 * `journeys/invited-by-email.md` (variant 4): someone invited by email taps "Open" on their
 * phone, sees that the studio needs a bigger screen, and later opens the same email on a
 * computer and lands in the project, signed in, with nothing typed.
 *
 * The share server is stood in for with `route` and `routeWebSocket`, so nothing here reaches
 * `share.katibstudio.com`. The email's Open is answered over real HTTP, on a port of the test's
 * own, with the landing the server's own code gives (`invitationLanding`,
 * `apps/share/src/invitationLanding.ts`; the route itself is proved against Better Auth in
 * `invitationLinks.test.ts`): WebKit refuses a redirect fulfilled by `route`. The spend and the
 * session are the stand-in's, one invitation shared by every browser in a test, as one server's
 * row is. The project's socket answers a join with the project, built by core's own
 * `projectRecords` and the canvas schema.
 *
 * The wall is built only with `VITE_SMALL_SCREEN_GATE=1` (ADR 0150), and a build with it walls
 * off `mobile.spec.ts`, so the phone's checks run in their own build:
 *
 *   VITE_SMALL_SCREEN_GATE=1 E2E_PORT=4371 npx playwright test e2e/invitationOnAPhone.spec.ts
 *
 * Without the flag they skip, saying why; the computer's checks run in either build. The phone
 * is 375×812: an iPhone's profile in WebKit, a Pixel's in Chromium, and the width alone in
 * Firefox, which Playwright gives no mobile emulation.
 */
import { createServer } from 'node:http'
import { devices, expect, test, type Browser, type BrowserContext, type Page } from '@playwright/test'
import { canvasSchema } from '@katib/core/canvasSchema'
import { encodeFrame, projectRecords } from '@katib/core/sharedProject'
import { invitationLanding } from '../../share/src/invitationLanding'

const SERVER = 'https://share.katibstudio.com'
const GATED = process.env.VITE_SMALL_SCREEN_GATE === '1'
const WALL_NEEDS_THE_FLAG = 'the wall is built only with VITE_SMALL_SCREEN_GATE=1 (ADR 0150)'
const INVITED = 'newbie@example.com'
const PROJECT = 'shared-ph0'
/** A token as Better Auth mints one: 32 letters. */
const TOKEN = 'PhOnEkEePsItSlInKaBcDeFgHiJkLmNo'
const PHONE = { width: 375, height: 812 }
const DESK = { width: 1280, height: 720 }

/** The project the invitation opens, in English and in Arabic. */
const CONTENT = {
  en: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'Three things changed this week.' },
  ar: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ثلاثة أشياء تغيّرت هذا الأسبوع.' },
} as const
type Language = keyof typeof CONTENT

/** The server's one row for the invitation, and everything each browser asked it. */
interface Server {
  /** The studio's origin, the built preview. */
  studio: string
  /** The origin that answers the email's Open (`openServer`). */
  openOrigin: string
  close: () => Promise<void>
  spent: boolean
  /** Signed in, per browser: the session cookie the spend sets. */
  signedIn: Set<BrowserContext>
  /** Every request that carried the token, as `METHOD path`. */
  carried: string[]
  /** Each spend's token, in order. */
  spends: string[]
  /** Each address a sign-in code was sent to. */
  codes: string[]
  /** Every request, as `METHOD path`. */
  asked: string[]
}

/**
 * One server for one test: the invitation's row, and the server's own answer to the email's Open
 * over real HTTP (see the head): the landing `accountRoutes.ts` answers a GET or a HEAD of it
 * with, by the same function (`invitationLanding`), spending nothing. Each request the Open's
 * answer gets is noted as the stand-in notes its own.
 */
async function newServer(baseURL: string | undefined): Promise<Server> {
  const studio = new URL(baseURL!).origin
  const server: Server = { studio, openOrigin: '', close: () => Promise.resolve(), spent: false, signedIn: new Set(), carried: [], spends: [], codes: [], asked: [] }
  const http = createServer((incoming, outgoing) => {
    const url = new URL(incoming.url ?? '/', `http://${incoming.headers.host}`)
    const line = `${incoming.method} ${url.pathname}`
    server.asked.push(line)
    if (url.search.includes(TOKEN)) server.carried.push(line)
    const read = incoming.method === 'GET' || incoming.method === 'HEAD'
    const landing = read && url.pathname === '/api/auth/magic-link/verify' ? invitationLanding(url, [studio]) : null
    outgoing.writeHead(landing ? 302 : 400, landing ? { Location: landing, 'Referrer-Policy': 'no-referrer' } : {})
    outgoing.end()
  })
  await new Promise<void>((resolve) => http.listen(0, '127.0.0.1', resolve))
  const address = http.address()
  server.openOrigin = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}`
  server.close = () => new Promise((resolve) => http.close(() => resolve()))
  return server
}

/** The email's Open: Better Auth's magic link, as `invitationLinks` mints it (`apps/share/src/auth.ts`),
 *  on the server's own HTTP answer (`openServer`). */
function emailOpen(server: Server): string {
  const project = `${server.studio}/?project=${PROJECT}`
  const link = new URL(`${server.openOrigin}/api/auth/magic-link/verify`)
  link.searchParams.set('token', TOKEN)
  link.searchParams.set('callbackURL', project)
  link.searchParams.set('newUserCallbackURL', project)
  link.searchParams.set('errorCallbackURL', `${project}&invited=${encodeURIComponent(INVITED)}`)
  return link.toString()
}

/** The frame a project's socket answers a join with: the project, its one document, and its manuscript. */
function projectFrame(language: Language): string {
  const words = CONTENT[language]
  const now = '2026-09-26T09:00:00.000Z'
  const document = {
    id: 'doc-ph0',
    title: words.document,
    formatId: 'format.long-video',
    status: 'draft' as const,
    sections: [{ id: 's1', title: words.heading, body: words.body }],
    notes: '',
    materials: [],
    createdAt: now,
    updatedAt: now,
  }
  const project = { id: 'project-ph0', title: words.project, createdAt: now, updatedAt: now, documentIds: [document.id], sharedMaterials: [] }
  const s = canvasSchema
  const manuscript = s.node('doc', null, [
    s.node('title', null, [s.text(words.document)]),
    s.node('section', { id: 's1' }, [s.node('heading', null, [s.text(words.heading)]), s.node('paragraph', null, [s.text(words.body)])]),
  ])
  return encodeFrame({
    t: 'project',
    role: 'editor',
    ref: 0,
    seq: 0,
    collections: projectRecords({ project, documents: [document], takes: {}, cuts: {}, savedLines: [] }),
    documents: [{ documentId: document.id, version: 0, doc: manuscript.toJSON() }],
  })
}

const PERSON = { id: 'user-newbie', name: '', email: INVITED }


/** The share server, stood in for, for one browser. */
async function standIn(context: BrowserContext, server: Server, language: Language): Promise<void> {
  await context.route(`${SERVER}/**`, async (route) => {
    const request = route.request()
    const url = new URL(request.url())
    const method = request.method()
    const body = request.postData() ?? ''
    const line = `${method} ${url.pathname}`
    server.asked.push(line)
    if (url.search.includes(TOKEN) || body.includes(TOKEN)) server.carried.push(line)
    const cors = { 'Access-Control-Allow-Origin': server.studio, 'Access-Control-Allow-Credentials': 'true', Vary: 'Origin' }
    const json = (value: unknown, status = 200) => route.fulfill({ status, headers: { ...cors, 'Content-Type': 'application/json' }, body: JSON.stringify(value) })
    const signedIn = server.signedIn.has(context)

    if (method === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' } })
    }
    if (url.pathname === '/api/switch') return json({ signIn: 'open', google: false })
    if (url.pathname === '/api/auth/get-session') return json(signedIn ? { user: PERSON, session: { userId: PERSON.id } } : null)
    if (url.pathname === '/api/invitation/open' && method === 'POST') {
      const token = (JSON.parse(body) as { token?: string }).token ?? ''
      server.spends.push(token)
      if (token !== TOKEN || server.spent) return json({ error: 'invalid-token' }, 400)
      server.spent = true
      server.signedIn.add(context)
      return json({ signedIn: true })
    }
    if (url.pathname === '/api/auth/email-otp/send-verification-otp') {
      server.codes.push(String((JSON.parse(body) as { email?: string }).email))
      return json({ success: true })
    }
    if (url.pathname === `/api/projects/${PROJECT}`) {
      return signedIn ? json({ id: PROJECT, name: CONTENT[language].project, role: 'editor' }) : json({ error: 'signed-out' }, 401)
    }
    if (url.pathname === '/api/projects' && method === 'GET') return json({ projects: [] })
    return json({ error: 'not-found' }, 404)
  })
  await context.routeWebSocket(new RegExp(`/api/projects/${PROJECT}/live`), (socket) => {
    socket.onMessage((text) => {
      const frame = JSON.parse(String(text)) as { t?: string }
      if (frame.t === 'join') socket.send(projectFrame(language))
    })
  })
}

/** A phone: 375×812, in each engine's own phone profile where Playwright has one. */
async function phone(browser: Browser, browserName: string, locale: string): Promise<BrowserContext> {
  const profile = browserName === 'webkit' ? devices['iPhone 13 Mini'] : browserName === 'chromium' ? devices['Pixel 7'] : {}
  const { defaultBrowserType: _engine, ...options } = profile as typeof profile & { defaultBrowserType?: string }
  return browser.newContext({ ...options, viewport: PHONE, locale })
}

function desk(browser: Browser): Promise<BrowserContext> {
  return browser.newContext({ viewport: DESK, locale: 'en-GB' })
}

/** Nothing on the page is wider than the window. */
async function fitsTheWindow(page: Page): Promise<void> {
  const widths = await page.evaluate(() => ({ page: document.documentElement.scrollWidth, window: window.innerWidth }))
  expect(widths.page).toBeLessThanOrEqual(widths.window)
}

/** The wall, measured: its one line in the language shown, its switch, inside the window. */
async function expectTheWall(page: Page, lang: 'en' | 'ar'): Promise<void> {
  const wall = page.locator('main.small-screen-gate')
  await expect(wall).toBeVisible()
  await expect(wall).toHaveAttribute('lang', lang)
  await expect(wall).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr')
  const line = wall.getByRole('heading', { level: 1 })
  await expect(line).toHaveText(lang === 'ar' ? 'استديو الكاتب يحتاج شاشة أكبر.' : 'Katib Studio needs a bigger screen.')
  expect(await line.evaluate((el) => getComputedStyle(el).direction)).toBe(lang === 'ar' ? 'rtl' : 'ltr')
  await expect(wall.getByRole('button', { name: lang === 'ar' ? 'English' : 'العربية' })).toBeVisible()
  const box = (await line.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(PHONE.width)
  await fitsTheWindow(page)
  // The studio itself never started behind the wall: no editor, no library.
  await expect(page.locator('.ProseMirror')).toHaveCount(0)
}

/** The phone opens the email's Open: the wall, and the link kept. */
async function openOnAPhone(browser: Browser, browserName: string, server: Server, language: Language, locale: string, lang: 'en' | 'ar') {
  const context = await phone(browser, browserName, locale)
  await standIn(context, server, language)
  const page = await context.newPage()
  await page.goto(emailOpen(server))
  await expect(page).toHaveURL(new RegExp(`^${server.studio}/\\?project=${PROJECT}&invited=[^&]+&token=${TOKEN}$`))
  await expectTheWall(page, lang)
  // Long enough for anything the page would ask of the server to have asked it.
  await page.waitForTimeout(1500)
  expect(server.spends).toEqual([])
  expect(server.signedIn.size).toBe(0)
  // The Open itself is the only request that carried the link, and the phone asked nothing else.
  expect(server.carried).toEqual(['GET /api/auth/magic-link/verify'])
  expect(server.asked).toEqual(['GET /api/auth/magic-link/verify'])
  return { context, page }
}

/** The computer opens the same email's Open: the studio spends it and lands in the project. */
async function openOnAComputer(browser: Browser, server: Server, language: Language) {
  const words = CONTENT[language]
  const context = await desk(browser)
  await standIn(context, server, language)
  const page = await context.newPage()
  await page.goto(emailOpen(server))
  const canvas = page.locator('.ProseMirror').first()
  await expect(canvas).toBeVisible()
  await expect(canvas).toContainText(words.heading)
  await expect(canvas).toContainText(words.body)
  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(server.spends).toEqual([TOKEN])
  expect(server.codes).toEqual([])
  const box = (await canvas.boundingBox())!
  expect(box.x).toBeGreaterThanOrEqual(0)
  expect(box.x + box.width).toBeLessThanOrEqual(DESK.width)
  await fitsTheWindow(page)
  if (language === 'ar') {
    const heading = canvas.locator('h2').filter({ hasText: words.heading }).first()
    expect(await heading.evaluate((el) => getComputedStyle(el).direction)).toBe('rtl')
  }
  return { context, page }
}

for (const language of ['en', 'ar'] as const) {
  test.describe(`an invitation opened on a phone keeps its link (${language === 'en' ? 'English' : 'Arabic'} project)`, () => {
    let server: Server
    test.beforeEach(async ({ baseURL }) => {
      server = await newServer(baseURL)
    })
    test.afterEach(async () => {
      await server.close()
    })

    test('on a phone the wall shows and nothing spends the link; on a computer the same Open spends it once and opens the project', async ({ browser, browserName }) => {
      test.skip(!GATED, WALL_NEEDS_THE_FLAG)
      const onPhone = await openOnAPhone(browser, browserName, server, language, 'en-GB', 'en')
      const onDesk = await openOnAComputer(browser, server, language)
      await onPhone.context.close()
      await onDesk.context.close()
    })

    test('the wall in Arabic keeps the link too, and so does its language switch', async ({ browser, browserName }) => {
      test.skip(!GATED, WALL_NEEDS_THE_FLAG)
      const onPhone = await openOnAPhone(browser, browserName, server, language, 'ar-SA', 'ar')
      await onPhone.page.getByRole('button', { name: 'English' }).click()
      await expectTheWall(onPhone.page, 'en')
      await onPhone.page.waitForTimeout(500)
      expect(server.spends).toEqual([])
      const onDesk = await openOnAComputer(browser, server, language)
      await onPhone.context.close()
      await onDesk.context.close()
    })

    test('a mail scanner that fetches the Open, following it to the studio, leaves it whole for the computer', async ({ browser, playwright }) => {
      const scanner = await playwright.request.newContext()
      for (const method of ['GET', 'HEAD'] as const) {
        const read = await scanner.fetch(emailOpen(server), { method })
        expect(read.ok(), method).toBe(true)
        expect(read.url(), method).toContain(`&token=${TOKEN}`)
      }
      await scanner.dispose()
      expect(server.spends).toEqual([])
      const onDesk = await openOnAComputer(browser, server, language)
      await onDesk.context.close()
    })

    test('a second opening lands the way a used link lands: the code step for the invited address', async ({ browser }) => {
      const first = await openOnAComputer(browser, server, language)
      // The same email opened again, in a browser with no session: a used link signs nobody in.
      const context = await desk(browser)
      await standIn(context, server, language)
      const page = await context.newPage()
      await page.goto(emailOpen(server))
      const signIn = page.getByRole('dialog', { name: 'Sign in to Katib Studio' })
      await expect(signIn).toBeVisible()
      await expect(signIn.getByRole('heading', { name: 'Check your email' })).toBeVisible()
      await expect(signIn).toContainText(`We’ve sent an email with your code to ${INVITED}`)
      await expect(signIn.getByLabel('Email address')).toHaveCount(0)
      expect(server.spends).toEqual([TOKEN, TOKEN])
      expect(server.codes).toEqual([INVITED])
      const box = (await signIn.boundingBox())!
      expect(box.x).toBeGreaterThanOrEqual(0)
      expect(box.y).toBeGreaterThanOrEqual(0)
      expect(box.x + box.width).toBeLessThanOrEqual(DESK.width)
      expect(box.y + box.height).toBeLessThanOrEqual(DESK.height)
      await first.context.close()
      await context.close()
    })
  })
}
