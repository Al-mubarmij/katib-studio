/**
 * EVERY CONTROL A ROLE CANNOT USE STAYS, GREYED, AND SAYS WHY ON A PRESS, ON A PHONE (ADR 0236
 * §1.8). The desk's checks are `roles.spec.ts`; the walk is `rolesCrawl.ts`; the projects are
 * `rolesSeed.ts`.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { expect, test, type Browser, type Page } from '@playwright/test'
import { expectGreyed, MAY_NOT } from './greyed'
import { openDocumentMore, writing } from './phoneDocument'
import { arrived, neverThere, newWalk, REFUSED, settled, walkSurface, type Walk } from './rolesCrawl'
import { campaignSeed, ROLES, videoSeed, type RolesLanguage } from './rolesSeed'
import { toProjectScreen } from './phoneHelpers'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const OUT = process.env.ROLES_OUT

async function shot(page: Page, name: string): Promise<void> {
  if (!OUT) return
  mkdirSync(OUT, { recursive: true })
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${OUT}/phone-${test.info().project.name}-${name}.png` })
}

async function phone(browser: Browser, server: ShareStandIn, person: StandInPerson | null, language: RolesLanguage): Promise<Page> {
  const context = await browser.newContext({ ...test.info().project.use, viewport: { width: 393, height: 852 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB', ...STAND_IN_BROWSER })
  if (person) server.signIn(context, person)
  await server.attach(context)
  return context.newPage()
}

/** What leaves the project, the page or the browser; and Help and the palette, which are no project's. */
const LEAVES = /“(Back to |Library|Close|Done|Cancel|New project|Open the YouTube video tutorial project|Open the Campaign tutorial project|Sign out|Download|Share a copy|Add a Project Copy|Reload|Command palette|Studio help|Drag handle)/

type Step = string | RegExp

/** Every screen of a video and of a campaign that a phone reaches by name, the furthest in first. */
function places(language: RolesLanguage): readonly (readonly ['video' | 'campaign', readonly Step[]])[] {
  const words = ROLES[language]
  const starts = (text: string) => new RegExp(`^${text}`)
  const video = (...steps: Step[]) => ['video', steps] as const
  const campaign = (...steps: Step[]) => ['campaign', steps] as const
  return [
    ...['Properties', 'View options', 'Version history', 'Review writing'].map((name) => video(words.script, 'More', name)),
    ...['Outline', /^Comments/, 'More'].map((step) => video(words.script, step)),
    video(words.script),
    ...['Shot list', 'On-screen text', 'Quote cards', 'Captions', 'Translations', 'Pronunciation', 'Dubbing script'].map((name) => video(/^Deliverables/, starts(name))),
    video(/^Materials/, starts(words.quote)),
    video(/^Brief/, 'More', 'Prep sheet'),
    video(/^Names and terms/, new RegExp(words.name)),
    ...['Packaging', 'Deliverables', 'Shorts to cut', 'Cuts', 'Brief', 'Materials', 'Names and terms', 'Keywords'].map((name) => video(starts(name))),
    video('Hand off'),
    video('More'),
    video('Add'),
    video(),
    campaign(words.ad, 'More', 'Properties'),
    campaign(words.ad),
    campaign(/^Brief/, new RegExp(words.phrase)),
    ...[words.name, words.phrase].map((name) => campaign(/^Facts/, new RegExp(name))),
    ...['Brief', 'Sequence', 'Facts'].map((name) => campaign(starts(name))),
    campaign(),
  ]
}

async function goTo(page: Page, id: string, steps: readonly Step[]): Promise<void> {
  await page.goto(`/?project=${id}`)
  await toProjectScreen(page)
  const named = (name: Step) => page.getByRole('button', { name, exact: typeof name === 'string' }).or(page.getByRole('menuitem', { name, exact: typeof name === 'string' })).filter({ visible: true })
  await settled(page, 'body')
  // Shorts to cut belongs to the script, and the walk may have left another document open.
  if (steps[0] instanceof RegExp && (await named(steps[0]).count()) === 0) {
    await page.getByText(/^(Script|النص)$/).first().tap()
    await expect(writing(page)).toBeVisible()
    await toProjectScreen(page)
  }
  // A sheet from a menu shows what is under it for a moment, so none of these is the next screen.
  const passed: string[] = []
  for (const name of steps) {
    passed.push((await settled(page, 'body')).layer)
    await named(name).last().tap()
    await expect.poll(async () => passed.includes((await settled(page, 'body')).layer), { message: `${steps.join(' › ')}: ${name}` }).toBe(false)
  }
}

/** The walk in four, so that they can run side by side: what is reached through the script, what
 *  stands inside another of the video project's screens, those screens, and the Campaign. */
const PARTS = ['script', 'inside', 'video', 'campaign'] as const
type Part = (typeof PARTS)[number]
const partOf = ([which, steps]: ReturnType<typeof places>[number], language: RolesLanguage): Part =>
  which === 'campaign' ? which : steps[0] === ROLES[language].script ? 'script' : steps.length > 1 ? 'inside' : 'video'

/** Walk each of a part's places, and what each opens where the list above does not name it. */
async function walkAll(page: Page, walk: Walk, ids: Record<'video' | 'campaign', string>, language: RolesLanguage, part: Part): Promise<void> {
  const seen = new Set<string>()
  const back = async () => {
    const button = page.locator('.phone-bar:visible').last().getByRole('button', { name: /^Back to (?!the Library)/ })
    if ((await button.count()) > 0) await button.tap({ timeout: 1000 }).catch(() => undefined)
    await page.waitForTimeout(100)
  }
  const documents = [ROLES[language].script, ROLES[language].short, ROLES[language].message, ...ROLES[language].emails, ROLES[language].ad].map((title) => `“${title}”`)
  const options = { sentence: REFUSED, root: 'body', touch: true, skip: new RegExp([LEAVES.source, ...documents].join('|')), back }
  for (const [which, steps] of places(language).filter((place) => partOf(place, language) === part)) {
    const name = [which, ...steps].join(' › ')
    // A page interrupted on its way in is asked for once more; a second time it is a failure.
    const open = () => goTo(page, ids[which], steps).catch(() => goTo(page, ids[which], steps))
    await walkSurface(page, walk, name, open, { ...options, depth: steps.length === 0 || steps.at(-1) === 'More' ? 0 : 1 }, seen).catch((error: unknown) =>
      walk.leaks.push({ surface: name, control: `could not be walked: ${String(error).split('\n').slice(0, 3).join(' ')}` }),
    )
  }
}

for (const [role, language] of [
  ['viewer', 'en'],
  ['commenter', 'ar'],
] as const) for (const part of PARTS) {
  test(`${role}, ${language}, ${part}: no control tries what the role may not do`, async ({ browser, baseURL }) => {
    test.setTimeout(1_800_000)
    const server = new ShareStandIn(baseURL)
    const [owner, person] = [server.person('maya'), server.person('omar')]
    const [video, campaign] = [await server.createProject(owner, videoSeed(language)), await server.createProject(owner, campaignSeed(language))]
    for (const id of [video, campaign]) await server.share(id, owner, person, role)
    const page = await phone(browser, server, person, language)
    page.setDefaultTimeout(10_000)
    page.setDefaultNavigationTimeout(30_000)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const walk = newWalk()
    await walkAll(page, walk, { video, campaign }, language, part)
    if (OUT) {
      mkdirSync(OUT, { recursive: true })
      writeFileSync(`${OUT}/phone-${role}-${language}-${part}.json`, JSON.stringify({ ...walk, errors }, null, 1))
    }
    server.close()
    expect(errors).toEqual([])
    expect(walk.leaks).toEqual([])
    expect(walk.silent).toEqual([])
    // A place the walk never came to is one it has not checked.
    expect(walk.surfaces.length).toBeGreaterThan(2)
    if (part !== 'script') return
    const properties = walk.surfaces.filter((name) => name.startsWith(`video › ${ROLES[language].script} › More › Properties › button “More actions`))
    expect(properties.length).toBeGreaterThan(2)
  })
}

const line = (scope: Page | ReturnType<Page['locator']>, text: string | RegExp) => scope.locator('.phone-item').filter({ hasText: text })
const toast = (page: Page) => page.locator('.toast__text')

for (const language of ['en', 'ar'] as const) {
  const words = ROLES[language]
  const inspector = async (page: Page) => {
    await page.getByText(words.script, { exact: true }).first().tap()
    await expect(writing(page)).toContainText(words.sections[1])
    await (await openDocumentMore(page)).getByRole('menuitem', { name: 'Properties', exact: true }).tap()
  }

  for (const account of [true, false]) {
    test(`a press on a greyed control says why, and a role changed while it is open takes effect, ${account ? 'invited' : 'by the link'}, ${language}`, async ({ browser, baseURL }) => {
      const server = new ShareStandIn(baseURL)
      const [owner, person] = [server.person('maya'), server.person('omar')]
      const id = await server.createProject(owner, videoSeed(language))
      if (account) await server.share(id, owner, person, 'viewer')
      else await server.setLinkAccess(id, owner, 'viewer')
      const page = await phone(browser, server, account ? person : null, language)
      await page.goto(`/?project=${id}`)
      await toProjectScreen(page)
      await expect(toast(page)).toHaveCount(0)
      await inspector(page)
      const status = line(page, 'Status').locator('.phone-item__main').first()
      await status.scrollIntoViewIfNeeded()
      await expectGreyed(status)
      await status.tap({ force: true })
      await expect(toast(page)).toHaveText(MAY_NOT.viewer)
      await shot(page, `${language}-press`)
      const final = line(page, 'Final').locator('.phone-item__main').first()
      await expect(final).toHaveCount(0)
      if (account) {
        await server.setRole(id, owner, person, 'editor')
        await expect(page.locator('[data-limited]')).toHaveCount(0)
        await status.tap()
        await final.tap()
        await expect(status).toContainText('Final')
      }
      server.close()
      await page.context().close()
    })
  }
}

/**
 * What an editor has and a viewer has in another form: the page is a field for one and words for the
 * other, a breath mark an editor's press removes says so in its name, and Reading View, which an
 * editor turns on and off, is what a viewer always has.
 */
const OWN_TO_WRITING = /“(Manuscript|Breath mark — click to remove|Reading View)”$/

test('an editor’s screens have none greyed for a role; a viewer’s have every control an editor’s have', async ({ browser, baseURL }) => {
  test.setTimeout(1_200_000)
  const server = new ShareStandIn(baseURL)
  const [owner, editor, viewer] = [server.person('maya'), server.person('nour'), server.person('omar')]
  const [video, campaign] = [await server.createProject(owner, videoSeed('en')), await server.createProject(owner, campaignSeed('en'))]
  for (const id of [video, campaign]) for (const [person, role] of [[editor, 'editor'], [viewer, 'viewer']] as const) await server.share(id, owner, person, role)
  const has = new Map<number, string[]>()
  const missing: string[] = []
  for (const person of [owner, editor, viewer]) {
    const page = await phone(browser, server, person, 'en')
    page.setDefaultTimeout(10_000)
    page.setDefaultNavigationTimeout(30_000)
    for (const [index, [which, steps]] of places('en').entries()) {
      await goTo(page, which === 'video' ? video : campaign, steps)
      if (person !== viewer) expect(await page.locator('[data-limited]').count(), [which, ...steps].join(' › ')).toBe(0)
      if (person === editor) has.set(index, (await arrived(page, 'body')).controls.map(({ key }) => key))
      else if (person === viewer) missing.push(...(await neverThere(page, 'body', has.get(index)!.filter((key) => !OWN_TO_WRITING.test(key)))).map((key) => `${[which, ...steps].join(' › ')}: ${key}`))
    }
    await page.context().close()
  }
  server.close()
  expect(missing).toEqual([])
})
