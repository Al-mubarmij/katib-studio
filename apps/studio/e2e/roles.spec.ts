/**
 * EVERY CONTROL A ROLE CANNOT USE STAYS, GREYED, AND SAYS WHY, ON THE DESK (ADR 0236 §1.8). The
 * phone's checks are `phone-roles.spec.ts`; the walk is `rolesCrawl.ts`; the projects are
 * `rolesSeed.ts`.
 *
 * Two checks hold every surface. The WALK presses, types in and chooses in every control a person
 * who may not change the project is shown, menus and windows included, and fails on one that is
 * neither greyed nor harmless. The COMPARISON opens the same surfaces as an editor and fails on a
 * control the editor has and the person does not, since a control is never hidden for a role.
 *
 * What they cannot see: a surface not in the lists below; what only a drag, a second press on a
 * name or a chord does; a control that shows only for a record the seed does not have; what leaves
 * the project (`LEAVES`), which the walk does not press; and an act that does nothing for a role
 * and says nothing, which the walk writes down (`idle`) for a person to read. A new surface is
 * found by the source: `app/projectLimitCensus.test.ts`.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { expect, test, type Browser, type Page } from '@playwright/test'
import { expectGreyed, MAY_NOT } from './greyed'
import { arrived, neverThere, newWalk, REFUSED, walkSurface, type Walk } from './rolesCrawl'
import { campaignSeed, ROLES, videoSeed, type RolesLanguage } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const OUT = process.env.ROLES_OUT

async function shot(page: Page, name: string): Promise<void> {
  if (!OUT) return
  mkdirSync(OUT, { recursive: true })
  await page.waitForTimeout(250)
  await page.screenshot({ path: `${OUT}/desk-${test.info().project.name}-${name}.png` })
}

const row = (page: Page, label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()

async function desk(browser: Browser, server: ShareStandIn, person: StandInPerson | null, language: RolesLanguage): Promise<Page> {
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: language === 'ar' ? 'ar-SA' : 'en-GB', ...STAND_IN_BROWSER })
  if (person) server.signIn(context, person)
  await server.attach(context)
  // Copying is open to every role; whether the browser lets a page near the clipboard is not asked here.
  await context.addInitScript(() => Object.defineProperty(navigator.clipboard, 'writeText', { value: () => Promise.resolve() }))
  // Nor is printing, which every role may do: Firefox holds the page until its print window closes.
  await context.addInitScript(() => {
    window.print = () => {}
  })
  return context.newPage()
}

async function openProject(page: Page, id: string, words: string): Promise<void> {
  await page.goto(`/?project=${id}`)
  // A walk opens it many times over many minutes, and how long that takes is not what is asked here.
  const writing = page.locator('.ProseMirror').first()
  await expect(writing).toContainText(/\S/, { timeout: 20_000 })
  // It opens on the page last open in this browser, and a place before this one may have led to another.
  if (!(await writing.innerText()).includes(words)) await page.getByRole('tree', { name: 'Project' }).getByRole('treeitem', { level: 2 }).first().click()
  await expect(writing).toContainText(words, { timeout: 20_000 })
  await expect(page.locator('.ed-dock--right [role="tabpanel"]')).toBeVisible()
  await page.waitForTimeout(300)
}

/** Everything open over the page put away. */
async function clear(page: Page): Promise<void> {
  for (let press = 0; press < 4 && (await page.locator('[role="menu"]:visible, [role="dialog"]:visible, [role="listbox"]:visible').count()) > 0; press++) {
    await page.keyboard.press('Escape')
    await page.waitForTimeout(60)
  }
  // The tree is how the walk goes from one surface to the next.
  const navigator = page.locator('.ed-statusbar').getByRole('button', { name: 'Navigator', exact: true })
  if ((await navigator.getAttribute('aria-pressed').catch(() => null)) === 'false') await navigator.click()
}

const tabKey = (page: Page) => (page.context().browser()?.browserType().name() === 'webkit' ? 'Alt+Tab' : 'Tab')

interface Place {
  name: string
  root: string
  open: (page: Page) => Promise<void>
  /** How many screens, menus and windows in to walk; one when it does not say. */
  depth?: number
  /** Controls to leave alone here, beside what leaves the project. */
  skip?: RegExp
}

const STAGE = '.ed-project-stage'
const LEFT = '.ed-dock--left'
const RIGHT = '.ed-dock--right'

/** A row of the tree, its parents opened on the way. */
const byRow = (...path: string[]) => async (page: Page) => {
  for (const [index, label] of path.entries()) {
    const at = row(page, label)
    if (index === path.length - 1) await at.locator('.pt-label').click()
    else if ((await at.getAttribute('aria-expanded')) === 'false') await at.locator('.pt-twisty-hit').click()
  }
}
const byMenu = (menu: string, item: RegExp) => async (page: Page) => {
  await page.getByRole('menuitem', { name: menu, exact: true }).click()
  await page.getByRole('menu', { name: menu }).getByRole('menuitem', { name: item }).or(page.getByRole('menu', { name: menu }).getByRole('menuitemcheckbox', { name: item })).first().click()
}
/** The writing, with the caret's section first. */
const writing = (script: string) => async (page: Page) => {
  await byRow('Documents', script)(page)
  await expect(page.locator('.ProseMirror').first()).toBeVisible()
  await page.locator('.ProseMirror .pc-para').first().click({ position: { x: 5, y: 5 } })
}

/** The dock's tabs, pressed in the Inspector: from one of Craft's three they would lead to another, and
 *  its instruments would be seen from there and not gone into. */
const TABS = /^tab “/

/** The three of Craft, each a place of its own. */
const craft = (called: string, open: (page: Page) => Promise<void>): Place[] =>
  ['Method', 'Ideate', 'Memory'].map((name) => ({ name: `${called}, ${name}`, root: RIGHT, skip: TABS, open: async (page) => (await open(page), await page.locator(RIGHT).getByRole('tab', { name, exact: true }).click()) }))

function videoPlaces(language: RolesLanguage): Place[] {
  const words = ROLES[language]
  const script = writing(words.script)
  const tab = (name: string) => async (page: Page) => {
    await script(page)
    if ((await page.locator(RIGHT).count()) === 0) await byMenu('View', /^Show properties/)(page)
    await page.getByRole('tab', { name, exact: true }).click()
  }
  const shelf = (name: string) => async (page: Page) => {
    await script(page)
    if ((await page.locator('.ed-shelf:visible').count()) === 0) await byMenu('View', /^Show shelf/)(page)
    await page.locator('.ed-shelf').getByRole('tab', { name: new RegExp(`^${name}`) }).click()
  }
  const deliverable = (name: string): Place => ({ name, root: STAGE, open: byRow('Deliverables', name) })
  return [
    { name: 'Menu bar', root: '[role="menubar"]', depth: 2, open: script },
    { name: 'Top bar', root: '.ed-topbar', open: script },
    { name: 'Navigator', root: LEFT, open: script },
    { name: 'The page', root: 'main', open: script },
    // Craft before the Inspector, whose own tabs lead to it: it is walked once, and from here its instruments are gone into.
    ...craft('Craft', tab('Craft')),
    { name: 'Inspector', root: RIGHT, open: tab('Inspector') },
    { name: 'Comments', root: RIGHT, open: tab('Comments') },
    { name: 'Shelf, Findings', root: '.ed-shelf', open: shelf('Findings') },
    { name: 'Shelf, Rhythm', root: '.ed-shelf', open: shelf('Rhythm') },
    { name: 'Status bar', root: '.ed-statusbar', open: script },
    { name: 'Brief', root: STAGE, open: byRow('Brief') },
    { name: 'Prep sheet', root: STAGE, open: async (page) => (await byRow('Brief')(page), await page.locator(STAGE).getByRole('button', { name: 'Prep sheet', exact: true }).click()) },
    { name: 'Packaging', root: STAGE, open: byRow('Packaging') },
    { name: 'Shorts to cut', root: STAGE, open: byRow('Shorts to cut') },
    ...['Shot list', 'On-screen text', 'Quote cards', 'Captions', 'Translations', 'Pronunciation', 'Dubbing script'].map(deliverable),
    { name: 'Hand off', root: STAGE, open: async (page) => (await script(page), await page.locator('.ed-topbar').getByRole('button', { name: /Hand off/ }).click()) },
    { name: 'Cuts', root: `${STAGE}, ${RIGHT}, .ed-shelf`, open: byRow('Cuts') },
    {
      name: 'Versions',
      root: `${STAGE}, ${RIGHT}`,
      open: async (page) => {
        await byRow('Versions')(page)
        await expect(page.getByRole('complementary', { name: 'Version history' }).getByRole('button', { name: 'More' }).first()).toBeVisible()
        // The page before it stands in the middle until the newest version has come.
        await expect(page.locator(STAGE).getByRole('button', { name: 'Make the folder' })).toHaveCount(0)
      },
    },
    { name: 'Names and terms', root: STAGE, open: byRow('Names and terms') },
    { name: 'Keywords', root: STAGE, open: byRow('Keywords') },
    { name: 'A material', root: STAGE, open: byRow('Materials', words.quote) },
    // The Outline puts the caret in a section's title. A title is the page's writing and not a control, so
    // there is nothing to grey: what a commenter types there has its own check below.
    { name: 'Outline', root: 'main', skip: /“Manuscript”/, open: async (page) => (await script(page), await byMenu('View', /^Outline$/)(page), await expect(page.getByRole('main').getByRole('combobox', { name: 'Filter' })).toBeVisible()) },
    { name: 'A name', root: STAGE, open: async (page) => (await byRow('Names and terms')(page), await page.locator(STAGE).getByRole('button', { name: `Open ${words.name}` }).click()) },
    { name: 'Shorts', root: 'main', open: async (page) => (await script(page), await byMenu('View', /^Shorts/)(page)) },
    { name: 'Teleprompter', root: 'main', open: async (page) => (await script(page), await byMenu('View', /^Teleprompter/)(page)) },
    { name: 'Read beside the script', root: 'main', open: async (page) => (await script(page), await byRow('Materials', words.quote)(page), await row(page, words.quote).locator('.pt-label').click({ button: 'right' }), await page.getByRole('menu').getByRole('menuitemcheckbox', { name: /beside the script$/ }).click()) },
    // The menus a second press opens, each on the row or the words it belongs to.
    { name: 'A section’s menu', root: '[role="menu"]', open: async (page) => (await script(page), await row(page, words.sections[0]).locator('.pt-label').click({ button: 'right' })) },
    { name: 'A document’s menu', root: '[role="menu"]', open: async (page) => (await script(page), await row(page, words.short).locator('.pt-label').click({ button: 'right' })) },
    { name: 'A material’s menu', root: '[role="menu"]', open: async (page) => (await byRow('Materials', words.quote)(page), await row(page, words.quote).locator('.pt-label').click({ button: 'right' })) },
    { name: 'The menu on chosen words', root: '[role="menu"]', open: async (page) => (await script(page), await page.locator('.ProseMirror .pc-para').first().dblclick({ position: { x: 60, y: 10 } }), await page.locator('.ProseMirror .pc-para').first().click({ button: 'right', position: { x: 60, y: 10 } })) },
    { name: 'Command palette', root: '[role="dialog"]', depth: 0, open: async (page) => (await script(page), await page.keyboard.press('ControlOrMeta+k')) },
  ]
}

function campaignPlaces(language: RolesLanguage): Place[] {
  const words = ROLES[language]
  const message = writing(words.message)
  const fact = (name: string) => async (page: Page) => (await byRow('Facts')(page), await page.locator(STAGE).getByRole('list', { name: 'Facts' }).getByRole('button').filter({ hasText: name }).first().click())
  return [
    ...craft('Campaign: Craft', async (page) => (await message(page), await page.getByRole('tab', { name: 'Craft', exact: true }).click())),
    { name: 'Campaign: Navigator', root: LEFT, open: message },
    { name: 'Campaign: Inspector', root: RIGHT, open: message },
    { name: 'Campaign: the ad’s Inspector', root: RIGHT, open: writing(words.ad) },
    { name: 'Campaign: Side by side', root: 'main', open: async (page) => (await message(page), await byMenu('View', /^Side by side/)(page)) },
    { name: 'Campaign: Brief', root: STAGE, open: byRow('Brief') },
    { name: 'Campaign: Sequence', root: STAGE, open: byRow('Sequence') },
    { name: 'Campaign: Facts', root: STAGE, open: byRow('Facts') },
    { name: 'Campaign: a fact', root: `${STAGE}, ${RIGHT}`, open: fact(words.name) },
    { name: 'Campaign: a fact nobody has ruled on', root: `${STAGE}, ${RIGHT}`, open: fact(words.phrase) },
    { name: 'Campaign: Names and terms', root: STAGE, open: byRow('Names and terms') },
    { name: 'Campaign: Keywords', root: STAGE, open: byRow('Keywords') },
  ]
}

/** What leaves the project, the page or the browser, or puts the panels away; and Help, which is no project's. */
const LEAVES = /“(Show navigator|Show properties|Show shelf|Hide panels|Hide navigator|Hide properties|Default layout|Restore saved layout|Back to the Library|Library|Close|New project…|Open the YouTube video tutorial project|Open the Campaign tutorial project|Sign out|Download|Add a Project Copy|Reload|Studio help|How this works|What is this|Preferences)/

/** A few of what a role never limits, one from each kind (ADR 0236 §1.8). */
const OPEN_TO_ALL = ['Download a copy (.ktb)…', 'Teleprompter', 'Read Aloud', 'Find and replace', 'Outline', 'Hand off']

/**
 * What the last visit left open, put away: Craft keeps the instrument that was open and Findings its
 * filter, a reload or not, and the walk comes back for the rows they stand in front of.
 */
async function uncover(page: Page): Promise<void> {
  for (const over of [page.locator(RIGHT).getByRole('button', { name: /^‹/ }), page.locator('.ed-shelf').getByRole('button', { name: /^All ?\d*$/ })])
    if (await over.first().isVisible()) await over.first().click({ timeout: 2000 }).catch(() => undefined)
}

/** A place brought up from wherever the walk is, or from the project's address when it cannot be. */
async function bring(page: Page, id: string, words: string, place: Place): Promise<void> {
  await clear(page)
  try {
    await place.open(page)
  } catch {
    await openProject(page, id, words)
    await place.open(page)
  }
  await page.waitForTimeout(150)
}

async function walkAll(page: Page, walk: Walk, id: string, words: string, places: Place[]): Promise<void> {
  await openProject(page, id, words)
  const seen = new Set<string>()
  for (const place of places) {
    await walkSurface(
      page,
      walk,
      place.name,
      () => bring(page, id, words, place),
      { sentence: REFUSED, root: place.root, depth: place.depth ?? 1, skip: place.skip ? new RegExp(`${LEAVES.source}|${place.skip.source}`) : LEAVES, uncover: () => uncover(page) },
      seen,
    ).catch((error: unknown) => walk.leaks.push({ surface: place.name, control: `could not be walked: ${String(error).split('\n').slice(0, 3).join(' ')}` }))
  }
}

for (const [role, language] of [
  ['viewer', 'en'],
  ['commenter', 'ar'],
] as const) for (const kind of ['video', 'campaign'] as const) {
  // One walk for each kind of project, so that two can run side by side.
  test(`${role}, ${language}, ${kind}: no control tries what the role may not do`, async ({ browser, baseURL }) => {
    test.setTimeout(1_800_000)
    const server = new ShareStandIn(baseURL)
    const [owner, person] = [server.person('maya'), server.person('omar')]
    const [seed, places] = kind === 'video' ? [videoSeed, videoPlaces] : [campaignSeed, campaignPlaces]
    const id = await server.createProject(owner, seed(language))
    await server.share(id, owner, person, role)
    const page = await desk(browser, server, person, language)
    page.setDefaultTimeout(10_000)
    page.setDefaultNavigationTimeout(30_000)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    const walk = newWalk()
    const words = ROLES[language]
    await walkAll(page, walk, id, words.sections[1], places(language))
    if (OUT) {
      mkdirSync(OUT, { recursive: true })
      writeFileSync(`${OUT}/desk-${role}-${language}-${kind}.json`, JSON.stringify({ ...walk, errors }, null, 1))
    }
    server.close()
    expect(errors).toEqual([])
    expect(walk.leaks).toEqual([])
    expect(walk.silent).toEqual([])
    if (kind !== 'video') return
    // What changes nothing is open to them.
    const open = walk.open.map(({ control }) => control.replace(/^\S+ “|”.*$/g, '').replace(/[⌃⌥⇧⌘].*$|Ctrl\+.*$/, ''))
    expect(open).toEqual(expect.arrayContaining(OPEN_TO_ALL))
  })
}

const inspector = (page: Page) => page.locator(RIGHT)
const status = (page: Page, name: string) => inspector(page).getByRole('radio', { name, exact: true })
/** A radio drawn by its label is pressed on it. */
const press = async (page: Page, name: string) => {
  const label = inspector(page).locator('label').filter({ has: page.getByRole('radio', { name, exact: true }) })
  await label.scrollIntoViewIfNeeded()
  // What a press says goes away when the page moves, so the page is still first.
  await page.waitForTimeout(300)
  const box = (await label.boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await page.waitForTimeout(300)
  // The panel holds its place, and with it what the press said.
  expect(await page.locator(RIGHT).evaluate((dock) => dock.scrollTop)).toBe(0)
}

for (const language of ['en', 'ar'] as const) {
  const words = ROLES[language]

  test(`a greyed control says why on hover, on focus and on a press, and its words can be copied, ${language}`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [owner, viewer] = [server.person('maya'), server.person('omar')]
    const id = await server.createProject(owner, videoSeed(language))
    await server.share(id, owner, viewer, 'viewer')
    const page = await desk(browser, server, viewer, language)
    await openProject(page, id, words.sections[1])
    await expect(page.locator('.toast')).toHaveCount(0)
    const tip = page.getByRole('tooltip')
    const add = inspector(page).getByRole('button', { name: /^Add take/ })
    await expectGreyed(add)
    await add.hover()
    await expect(tip).toHaveText(MAY_NOT.viewer)
    await shot(page, `${language}-hover`)
    await page.mouse.move(700, 500)
    await expect(tip).toHaveCount(0)
    await add.click({ force: true })
    await expect(tip).toHaveText(MAY_NOT.viewer)
    await expect(page.locator('.toast')).toHaveCount(0)
    await page.keyboard.press('Escape')
    // The keyboard reaches it, and Return on it does nothing.
    await inspector(page).getByRole('button', { name: /^Next version/ }).focus()
    await page.keyboard.press(tabKey(page))
    await expect(add).toBeFocused()
    await expect(tip).toHaveText(MAY_NOT.viewer)
    await page.keyboard.press('Enter')
    await expect(page.locator('.toast')).toHaveCount(0)
    // An icon alone says why, not its name as well.
    const unlink = inspector(page).getByRole('button', { name: /^Remove keyword/ })
    await expectGreyed(unlink)
    // What is open goes away when the page moves, so the page is still first.
    await unlink.scrollIntoViewIfNeeded()
    await page.waitForTimeout(300)
    await unlink.hover()
    await expect(tip).toHaveText([MAY_NOT.viewer])
    // The two of Hand off that are the project's are greyed as a field is, and not the rest of it.
    await byRow('Brief')(page)
    const faint = await page.locator(STAGE).getByRole('textbox', { name: 'The one idea' }).first().evaluate((field) => getComputedStyle(field).color)
    await page.locator('.ed-topbar').getByRole('button', { name: /Hand off/ }).click()
    for (const name of ['Numerals', 'Dates']) {
      const pick = page.locator(STAGE).getByRole('combobox', { name })
      await expectGreyed(pick)
      expect(await pick.evaluate((field) => getComputedStyle(field).color)).toBe(faint)
    }
    await expect(page.locator(STAGE).getByRole('button', { name: 'Make the folder' })).toBeEnabled()
    await shot(page, `${language}-hand-off`)
    // A field is read, selected and copied, and takes no letter.
    await byRow('Brief')(page)
    const idea = page.locator(STAGE).getByRole('textbox', { name: 'The one idea' }).first()
    await expectGreyed(idea)
    await idea.selectText()
    expect(await page.evaluate(() => (document.activeElement as HTMLTextAreaElement).value.slice((document.activeElement as HTMLTextAreaElement).selectionStart, (document.activeElement as HTMLTextAreaElement).selectionEnd))).toBe(words.kept)
    await page.keyboard.type('x')
    await expect(idea).toHaveValue(words.kept)
    await expect(page.locator('.toast')).toHaveCount(0)
    await shot(page, `${language}-brief`)
    server.close()
    await page.context().close()
  })

  test(`a section’s title keeps its words when a commenter types in it, and the reason is said, ${language}`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [owner, person] = [server.person('maya'), server.person('omar')]
    const id = await server.createProject(owner, videoSeed(language))
    await server.share(id, owner, person, 'commenter')
    const page = await desk(browser, server, person, language)
    await openProject(page, id, words.sections[1])
    const written = page.locator('.ProseMirror').first()
    const before = await written.innerText()
    await byMenu('View', /^Outline$/)(page)
    await page.locator('.ed-outline-open').filter({ hasText: words.sections[1] }).click()
    await expect(written).toBeFocused()
    await page.keyboard.type('xyz')
    await expect(page.locator('.toast')).toHaveText([new RegExp(MAY_NOT.commenter)])
    expect(await written.innerText()).toBe(before)
    await shot(page, `${language}-title`)
    server.close()
  })

  test(`a role changed while the project is open takes effect at once, ${language}`, async ({ browser, baseURL }) => {
    const server = new ShareStandIn(baseURL)
    const [owner, person] = [server.person('maya'), server.person('omar')]
    const id = await server.createProject(owner, videoSeed(language))
    await server.share(id, owner, person, 'viewer')
    const [mine, theirs] = [await desk(browser, server, owner, language), await desk(browser, server, person, language)]
    await openProject(mine, id, words.sections[1])
    await openProject(theirs, id, words.sections[1])
    await expect(mine.locator('[data-limited]')).toHaveCount(0)
    await expectGreyed(status(theirs, 'Final'))
    await press(theirs, 'Final')
    await expect(theirs.getByRole('tooltip')).toHaveText(MAY_NOT.viewer)
    await expect(status(theirs, 'Final')).not.toBeChecked()

    await server.setRole(id, owner, person, 'editor')
    await expect(theirs.locator('[data-limited]')).toHaveCount(0)
    await press(theirs, 'Final')
    await expect(status(theirs, 'Final')).toBeChecked()
    await expect(status(mine, 'Final')).toBeChecked()
    const target = inspector(theirs).getByRole('spinbutton', { name: 'Runtime target' })
    await target.focus()

    // Taken away while they are in a field: it is theirs to read, and nothing is said until they press.
    await server.setRole(id, owner, person, 'commenter')
    await expectGreyed(status(theirs, 'Final'), 'commenter')
    await expectGreyed(target, 'commenter')
    await theirs.keyboard.type('9')
    await expect(target).toHaveValue('4')
    await press(theirs, 'Draft')
    await expect(theirs.getByRole('tooltip')).toHaveText(MAY_NOT.commenter)
    await expect(status(theirs, 'Final')).toBeChecked()
    await expect(status(mine, 'Final')).toBeChecked()
    server.close()
    for (const page of [mine, theirs]) await page.context().close()
  })

  test(`someone with the link and no account has the same limits, ${language}`, async ({ browser, baseURL }) => {
    test.setTimeout(1_200_000)
    const server = new ShareStandIn(baseURL)
    const owner = server.person('maya')
    const id = await server.createProject(owner, videoSeed(language))
    await server.setLinkAccess(id, owner, 'viewer')
    const page = await desk(browser, server, null, language)
    page.setDefaultTimeout(10_000)
    page.setDefaultNavigationTimeout(30_000)
    const walk = newWalk()
    await walkAll(page, walk, id, words.sections[1], videoPlaces(language).filter(({ name }) => ['Navigator', 'Inspector', 'Craft, Memory', 'Packaging', 'Shot list', 'Brief'].includes(name)))
    server.close()
    expect(walk.leaks).toEqual([])
    expect(walk.silent).toEqual([])
    expect(walk.greyed.length).toBeGreaterThan(40)
    await page.context().close()
  })
}

/**
 * What an editor has and the others have in another form: the page is written on or read, so it is a
 * field for one and words for the other, and a breath mark an editor's press removes says so in its
 * name. The palette lists what can be run now and nothing greyed, for everybody (ADR 0145).
 */
const OWN_TO_EDITING = /“(Manuscript|Breath mark — click to remove)”$/

/** The controls a surface shows, by what they are and what they are called. */
const controlsOf = async (page: Page, root: string) => (await arrived(page, root)).controls.map(({ key }) => key)

for (const kind of ['video', 'campaign'] as const)
  test(`an editor has every control and none greyed for a role; a viewer and a commenter have every one of them too, ${kind}`, async ({ browser, baseURL }) => {
  test.setTimeout(1_200_000)
  const server = new ShareStandIn(baseURL)
  const [owner, editor, viewer, commenter] = [server.person('maya'), server.person('nour'), server.person('omar'), server.person('lina')]
  const [seed, places, words] = kind === 'video' ? [videoSeed, videoPlaces('en'), ROLES.en.script] : [campaignSeed, campaignPlaces('en'), ROLES.en.message]
  const id = await server.createProject(owner, seed('en'))
  for (const [person, role] of [[editor, 'editor'], [viewer, 'viewer'], [commenter, 'commenter']] as const) await server.share(id, owner, person, role)
  const has = new Map<string, string[]>()
  const missing: string[] = []
  for (const person of [owner, editor, viewer, commenter]) {
    const page = await desk(browser, server, person, 'en')
    page.setDefaultTimeout(10_000)
    page.setDefaultNavigationTimeout(30_000)
    const mayChange = person === owner || person === editor
    await openProject(page, id, ROLES.en.sections[1])
    const menus = ['File', 'Edit', 'Insert', 'Markers', 'View', 'Help'].map((name): Place => ({ name: `${name} menu`, root: '[role="menu"]', open: async (on) => (await writing(words)(on), await on.getByRole('menuitem', { name, exact: true }).click()) }))
    let before = { root: '', controls: [] as string[] }
    for (const place of [...places, ...menus]) {
      await bring(page, id, ROLES.en.sections[1], place)
      let now = await controlsOf(page, place.root)
      // A page in the middle looked at before it has come is the one before it.
      if (place.root === STAGE && before.root === STAGE) await expect.poll(async () => (now = await controlsOf(page, place.root)), { message: place.name }).not.toEqual(before.controls)
      before = { root: place.root, controls: now }
      if (mayChange) expect(await page.locator('[data-limited]').count(), place.name).toBe(0)
      const at = place.name
      if (person === editor) has.set(at, now)
      else if (!mayChange && place.name !== 'Command palette') missing.push(...(await neverThere(page, place.root, has.get(at)!.filter((key) => !OWN_TO_EDITING.test(key)))).map((key) => `${person === viewer ? 'viewer' : 'commenter'}: ${at}: ${key}`))
    }
    // The reason is fetched for a role that has a limit, and by nobody else.
    expect(await page.evaluate(() => performance.getEntriesByType('resource').some(({ name }) => name.includes('limitReasons')))).toBe(!mayChange)
    await page.context().close()
  }
  server.close()
  expect(missing).toEqual([])
})
