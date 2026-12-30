/**
 * EVERY SCREEN OF THE DESK WITH ARABIC IN EVERY FIELD, MEASURED (ADR 0243, "What holds it"). The phone's walk
 * is `phone-arabic-everywhere.spec.ts` and the tablet's `tablet-arabic-everywhere.spec.ts`. What is measured is
 * in `arabicMeasure.ts`, with the one list of what stands as it does on purpose; which screen belongs to which
 * part is in `arabicScreens.ts`, whose unit test names a screen that no part comes to.
 *
 * A part runs by itself, so they can go side by side (`--workers=2`). It walks to its end whatever it
 * meets, and says at the end each screen, the words on it, what is wrong with them and where the picture is.
 */
import { test, type Browser } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import type { Project, StudioDocument } from '@katib/core'
import { ArabicWalk } from './arabicMeasure'
import { ARABIC, everyKind } from './arabicSeed'
import { putKeptBefore, SENT } from './clientSent'
import { client, fillWindow, newPages, noura, openProject as openTheMonth, toMarch } from './approvePostsHelpers'
import { openSending } from './postingSheetHelpers'
import { away, DESK, eachFresh, everyRow, everyWindow, menu, NARROW_DESK, navigator, openProject, OTHER, OWNER, pageOf, press } from './arabicWalk'
import { comeIn, sharedCase } from './askHelpers'
import { cafeRecords } from './calendarSeed'
import { AGAIN, answerJanuary } from './countAgainSeed'
import { bringIn, COUNT, countedShort, newCount, paste, writeFromIt } from './countSeed'
import { gigDocument, NIGHT } from './gigSeed'
import { openLibrary, reloadInLibrary } from './library'
import { launchRecords } from './launchSeed'
import { seedDays, seedFour, seedTalk } from './notebookSeed'
import { folderRecords, makeFolder, openHandOff, SARA } from './oneFolderSeed'
import { ASKING, guestDocuments, seasonProject, standingDocuments } from './podcastSeed'
import { movedAndOwed } from './movedDaySeed'
import { PRICE } from './priceSaidTwiceSeed'
import { campaignSeed, manuscript, videoSeed } from './rolesSeed'
import { RUN, runDocuments } from './runOfShowSeed'
import { duplicateWindow, landingOf, liveOnItsPage, ROUND, secondRound } from './secondRoundSeed'
import { ACT, actDocuments, actProject } from './setSeed'
import { ShareStandIn } from './shareStandIn'
import { smallRecords } from './smallFormsSeed'
import { marchRecords, NAMES, TIED } from './twoLanguagesSeed'

test.describe.configure({ mode: 'parallel' })

const seedOf = ({ project, documents }: { project: Project | object; documents: StudioDocument[] }): unknown =>
  buildProjectSeed({ project: { ...(project as Project), documentIds: documents.map(({ id }) => id) }, documents: documents.map((page) => ({ ...page, projectId: (project as Project).id })), takes: {}, cuts: {}, savedLines: [] }, manuscript)

/** One project of a person's own, on their desk. */
async function mine(browser: Browser, baseURL: string | undefined, seed: unknown, use = DESK) {
  const server = new ShareStandIn(baseURL)
  const [owner, other] = [server.person(...OWNER), server.person(...OTHER)]
  const id = await server.createProject(owner, seed)
  const page = await pageOf(browser, server, owner, use)
  await openProject(page, id)
  return { server, owner, other, id, page }
}

const RIGHT = '.ed-dock--right'
const STAGE = '.ed-project-stage'

test('a video', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, a video', info)
  const { page, id, server } = await mine(browser, baseURL, videoSeed('ar', ARABIC))
  await everyRow(walk, page, 'A video')
  const material = () => press(page, ARABIC.quote, 'right')
  await eachFresh(walk, page, id, 'A video', {
    'the Comments': () => page.getByRole('tab', { name: 'Comments', exact: true }).click(),
    ...Object.fromEntries(['Method', 'Ideate', 'Memory'].map((name) => [`Craft, ${name}`, async () => {
      await page.getByRole('tab', { name: 'Craft', exact: true }).click()
      await page.locator(RIGHT).getByRole('tab', { name, exact: true }).click()
    }])),
    'the Prep sheet': async () => (await press(page, 'Brief'), await page.locator(STAGE).getByRole('button', { name: 'Prep sheet', exact: true }).click()),
    'a name': async () => (await press(page, 'Names and terms'), await page.locator(STAGE).getByRole('button', { name: `Open ${ARABIC.name}` }).click()),
    'the Hand off': () => page.locator('.ed-topbar').getByRole('button', { name: /Hand off/ }).click(),
    'a material’s menu': material,
    'a material beside the script': async () => (await press(page, ARABIC.quote), await material(), await page.getByRole('menu').getByRole('menuitemcheckbox', { name: /beside the / }).or(page.getByRole('menu').getByRole('menuitem', { name: /beside the / })).first().click()),
  })
  server.close()
  walk.end()
})

test('a video’s views', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, its views', info)
  const { page, id, server } = await mine(browser, baseURL, videoSeed('ar', ARABIC))
  await eachFresh(walk, page, id, 'A video', {
    ...Object.fromEntries(['Focus lens', 'Outline', 'Shorts', 'Teleprompter', 'Rehearse timings', 'Record the read', 'Preview', 'Review writing', 'Read Aloud', 'Materials beside the script'].map((name) => [name, () => menu(page, 'View', name)])),
    'the Shelf': async () => { await menu(page, 'View', /^Show shelf/) },
    Rhythm: async () => (await menu(page, 'View', /^Show shelf/), await page.locator('.ed-shelf').getByRole('tab', { name: /^Rhythm/ }).click()),
    'Find and replace': async () => (await menu(page, 'Edit', 'Find and replace'), await page.locator('.ed-find-row input').first().fill('النهر')),
    'Find in project': async () => (await menu(page, 'Edit', 'Find in project'), await page.locator('.fp-fields input, .fp-bar input').first().fill('الباب')),
    'Search all your writing': () => menu(page, 'Edit', 'Search all your writing'),
    'the command palette': async () => (await page.keyboard.press('ControlOrMeta+k'), await page.locator('.cmdk-input').fill('ارتفع')),
    'a version beside the script': async () => (await press(page, 'Versions'), await page.locator('.vh-pick').first().click()),
    'a section’s menu': () => press(page, ARABIC.sections[0], 'right'),
    'the menu on chosen words': async () => {
      const words = page.locator('.ProseMirror .pc-para').first()
      await words.dblclick({ position: { x: 60, y: 10 } })
      await words.click({ button: 'right', position: { x: 60, y: 10 } })
    },
  })
  server.close()
  walk.end()
})

test('a video’s windows', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, its windows', info)
  const { page, id, server, owner, other } = await mine(browser, baseURL, videoSeed('ar', ARABIC))
  await server.share(id, owner, other, 'editor')
  await server.createProject(owner, campaignSeed('ar', ARABIC))
  await everyWindow(walk, page, id, 'A video')
  await eachFresh(walk, page, id, 'A video', {
    'the Help menu': () => menu(page, 'Help'),
    Help: async () => (await menu(page, 'Help', 'Studio help'), await page.locator('.hw-search').fill('اتجاه الفقرة')),
    About: () => menu(page, 'Help', /^About/),
    'deleted documents': async () => (await menu(page, 'File', 'Show deleted documents'), await page.getByRole('dialog').locator('input[type=search], input[type=text]').first().fill('مسودة')),
    'naming a version': () => menu(page, 'File', /^Version history/, /^Name/),
    'the account’s menu': () => page.locator('.acct-avatar').first().click(),
    'the account': async () => (await page.getByRole('button', { name: 'Open user menu' }).click(), await page.getByRole('menuitem', { name: 'Manage account' }).click()),
    'another project’s rules': async () => (await page.getByRole('tab', { name: 'Craft', exact: true }).click(), await page.getByRole('button', { name: /^Constraints/ }).click(), await page.getByRole('button', { name: 'Copy rules from another project…' }).click()),
    'a material deleted for good': async () => (await press(page, ARABIC.quote, 'right'), await page.getByRole('menuitem', { name: /for good…$/ }).click()),
    'a page in a folder': async () => (await press(page, ARABIC.short, 'right'), await page.getByRole('menuitem', { name: 'Move to a folder…' }).click()),
    'a new folder': async () => (await press(page, ARABIC.short, 'right'), await page.getByRole('menuitem', { name: 'Move to a folder…' }).click(), await page.getByRole('dialog').getByRole('button', { name: 'Move', exact: true }).click()),
    'sharing with somebody': async () => {
      await menu(page, 'File', 'Share…')
      const add = page.getByRole('dialog').getByLabel('Add people by email')
      await add.fill('new@example.com')
      await add.press('Enter')
      await page.getByRole('dialog').locator('textarea:visible').first().fill('هذا هو المشروع (الجزء الأول)!')
      const pages = page.getByRole('dialog').getByRole('combobox', { name: 'Pages' })
      if (await pages.count()) await pages.selectOption('some')
    },
    'somebody named in a comment': async () => {
      await page.getByRole('tab', { name: 'Comments', exact: true }).click()
      await page.locator(RIGHT).locator('.ed-comment').filter({ hasText: ARABIC.reply }).first().click()
      await page.locator('.ed-comment-reply-form textarea').filter({ visible: true }).first().pressSequentially('مرحبًا @احمد')
      await page.locator('[role=listbox] [role=option]').first().waitFor()
    },
    // These two leave the project without the page or without its place in the Library, so they come last.
    'deleting a page': () => menu(page, 'File', /^Delete/),
    'moving to the trash': () => menu(page, 'File', 'Move to trash'),
  })
  server.close()
  walk.end()
})

test('a campaign', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, a campaign', info)
  const { page, id, server, owner } = await mine(browser, baseURL, campaignSeed('ar', ARABIC))
  await everyRow(walk, page, 'A campaign')
  await eachFresh(walk, page, id, 'A campaign', {
    'words that change on a day': async () => {
      await press(page, ARABIC.message)
      await page.locator('.ProseMirror .pc-para').first().dblclick({ position: { x: 60, y: 10 } })
      await menu(page, 'Edit', 'Change until…')
    },
    'Side by side': async () => (await press(page, ARABIC.message), await menu(page, 'View', /^Side by side/)),
    'the ad’s card': async () => (await press(page, ARABIC.ad), await menu(page, 'View', /^Preview/)),
    'the ad’s Outline': async () => (await press(page, ARABIC.ad), await menu(page, 'View', /^Outline$/)),
    'the Hand off': () => page.locator('.ed-topbar').getByRole('button', { name: /Hand off/ }).click(),
    ...Object.fromEntries(['Method', 'Ideate', 'Memory'].map((name) => [`Craft, ${name}`, async () => {
      await page.getByRole('tab', { name: 'Craft', exact: true }).click()
      const tab = page.locator(RIGHT).getByRole('tab', { name, exact: true })
      if (await tab.count()) await tab.click()
    }])),
  })
  await everyWindow(walk, page, id, 'A campaign')
  // The second round: what went live, what comes along, and where it came from.
  const round = await server.createProject(owner, seedOf(secondRound('ar', { wrong: true })))
  await eachFresh(walk, page, round, 'The first round', {
    'what went live': () => liveOnItsPage(page, 'ar'),
    'a number no fact holds': async () => (await press(page, landingOf('ar').title), await menu(page, 'View', /^Review writing/)),
  })
  await walk.to(page, 'Duplicate project', async () => {
    await openLibrary(page)
    await page.locator('.project-open').filter({ hasText: PRICE.project.ar }).click({ button: 'right' })
    await page.getByRole('menuitem', { name: 'Duplicate' }).click()
    await duplicateWindow(page).waitFor()
  })
  await walk.to(page, 'The second round, a page of it', async () => {
    await duplicateWindow(page).getByRole('textbox', { name: 'Name' }).fill(ROUND.second.ar)
    await duplicateWindow(page).getByRole('button', { name: 'Duplicate', exact: true }).click()
    await page.locator('.project-open').filter({ hasText: ROUND.second.ar }).click()
    await press(page, landingOf('ar').title)
    await page.locator('.cf-first').scrollIntoViewIfNeeded()
  })
  server.close()
  walk.end()
})

test('a launch', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, a launch', info)
  const { page, id, server, owner } = await mine(browser, baseURL, seedOf(launchRecords('ar')))
  await everyRow(walk, page, 'A launch')
  const card = page.locator('.cal-card', { hasText: 'الكيس الفارغ' })
  await eachFresh(walk, page, id, 'A launch', {
    'a post on its day': async () => (await press(page, 'Calendar'), await card.click()),
    'Same idea': async () => (await press(page, 'Calendar'), await card.click(), await page.getByRole('button', { name: 'Same idea', exact: true }).click()),
    'a post beside its words': async () => (await press(page, 'Calendar'), await card.dblclick(), await menu(page, 'View', /^Preview/)),
    'a post’s picture': async () => (await press(page, 'Calendar'), await card.click(), await page.locator(RIGHT).getByRole('button', { name: 'Choose…' }).first().click()),
  })
  const small = await server.createProject(owner, seedOf(smallRecords('ar')))
  await openProject(page, small)
  await everyRow(walk, page, 'The small forms')
  await eachFresh(walk, page, small, 'The small forms', { 'two versions of an ad': async () => (await press(page, 'B-1'), await menu(page, 'View', 'Compare with another page')) })
  const march = await server.createProject(owner, seedOf(marchRecords('ar', TIED, 4)))
  await openProject(page, march)
  await everyRow(walk, page, 'A page in two languages', { most: 14 })
  await eachFresh(walk, page, march, 'A page in two languages', { 'side by side': async () => (await press(page, NAMES.arabic), await page.getByRole('button', { name: 'Side by side', exact: true }).click()) })
  server.close()
  walk.end()
})

test('a folder', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, a folder', info)
  const { page, id, server } = await mine(browser, baseURL, seedOf(folderRecords('ar')), NARROW_DESK)
  await everyRow(walk, page, 'A folder')
  await openProject(page, id)
  await walk.to(page, 'A folder, its Hand off', () => openHandOff(page, SARA.ar))
  await walk.to(page, 'A folder, made', () => makeFolder(page))
  server.close()
  // A sheet of what customers wrote, as a client sends it, and a page as a search and a shared link show it.
  const sent = await pageOf(browser, null, null, NARROW_DESK)
  await putKeptBefore(sent, 'ar')
  await sent.locator('.project-card', { hasText: SENT.ar.project }).locator('.project-open').click()
  await walk.to(sent, 'A client’s campaign, a page as a link', () => menu(sent, 'View', /^Preview/))
  await walk.to(sent, 'A client’s campaign, a sheet', async () => {
    await navigator(sent)
    const branch = sent.locator('[data-materials-branch]')
    if ((await branch.getAttribute('aria-expanded')) !== 'true') await branch.click()
    await sent.locator('[data-tree-material-id]', { hasText: SENT.ar.reviews }).click()
    await sent.locator('.mr-table__count').waitFor()
  })
  walk.end()
})

test('a calendar', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, a calendar', info)
  const { page, id, server } = await mine(browser, baseURL, seedOf(cafeRecords('ar')))
  const calendar = () => press(page, 'Calendar')
  await walk.to(page, 'The calendar', calendar)
  const ways = await page.locator(STAGE).getByRole('radio').evaluateAll((all) => all.map((one) => one.getAttribute('aria-label') ?? one.textContent ?? ''))
  for (const way of ways) await walk.to(page, `The calendar, ${way}`, () => page.locator(STAGE).getByRole('radio', { name: way, exact: true }).click())
  await openProject(page, id)
  await everyRow(walk, page, 'The calendar’s posts', { most: 16 })
  server.close()
  // The month sent on a link, and read on the client's phone and desk.
  const pages = newPages(baseURL)
  const writer = await noura(browser, pages, 'ar')
  await openTheMonth(writer, 'ar')
  await toMarch(writer)
  await openSending(writer)
  await walk.look(writer, 'Send a page')
  const url = await fillWindow(writer, 'لينا (مقهى روا)')
  await walk.look(writer, 'Send a page, made')
  await away(writer)
  const { page: read } = await client(browser, pages, url, 'ar')
  await walk.look(read, 'The page on a link, on a phone')
  const { page: wide } = await client(browser, pages, url, 'ar', { viewport: { width: 1200, height: 900 } })
  await walk.look(wide, 'The page on a link, on a desk')
  walk.end()
})

test('a podcast', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, a podcast', info)
  const season = standingDocuments('ar')
  const { page, server, owner } = await mine(browser, baseURL, seedOf({ project: seasonProject('ar', season), documents: season }))
  await everyRow(walk, page, 'A season', { skip: /^No / })
  const guests = guestDocuments('ar', ['salma'])
  const second = await server.createProject(owner, seedOf({ project: seasonProject('ar', guests), documents: guests }))
  await openProject(page, second)
  await everyRow(walk, page, 'A guest', { skip: /^No / })
  await eachFresh(walk, page, second, 'A guest', { 'beside the episode': async () => (await press(page, ASKING.ar.title), await menu(page, 'View', /^Guest beside/)) })
  const run = runDocuments('ar')
  const third = await server.createProject(owner, seedOf({ project: seasonProject('ar', run), documents: run }))
  const episode = () => press(page, RUN.ar.episode)
  await openProject(page, third)
  await everyRow(walk, page, 'An episode', { skip: /^No / })
  await eachFresh(walk, page, third, 'An episode', {
    'the page': episode,
    'its Run of show': async () => (await episode(), await menu(page, 'View', 'Run of show')),
    'its Outline': async () => (await episode(), await menu(page, 'View', 'Outline')),
    'its chapters pasted': async () => (await press(page, 'Chapters'), await page.getByRole('button', { name: 'Times from the cut…' }).click()),
    'its Questions': async () => (await episode(), await menu(page, 'View', /^Questions beside/)),
  })
  server.close()
  walk.end()
})

test('stand-up and a count', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, stand-up and a count', info)
  const w = NIGHT.ar
  const documents = [
    ...actDocuments('ar'),
    gigDocument('ar', { id: 'g1', place: w.club, day: '2026-12-20', about: w.about, told: [[0, 'laugh', w.found], [1, 'no-laugh'], [4, 'laugh', w.more]] }),
    gigDocument('ar', { id: 'g2', place: w.other, day: '2026-12-22', told: [[0, 'laugh'], [2, 'not-told']] }),
  ]
  const { page, id, server } = await mine(browser, baseURL, seedOf({ project: actProject('ar', documents), documents }))
  await everyRow(walk, page, 'An act')
  await openProject(page, id)
  await walk.to(page, 'An act, a joke beside its other language', async () => {
    await press(page, 'Jokes')
    await page.locator('.ProseMirror p').filter({ hasText: ACT.ar.jokes[1]![1] }).first().click()
    await page.getByRole('region', { name: 'Other language' }).getByRole('button', { name: 'Choose a joke…' }).click()
    await page.getByRole('menuitem', { name: 'New joke' }).click()
    await page.getByRole('button', { name: 'Close the joke pane' }).waitFor()
  })
  const set = () => press(page, ACT.ar.set)
  await eachFresh(walk, page, id, 'An act', {
    'on stage': async () => (await set(), await page.getByRole('region', { name: 'Set', exact: true }).getByRole('button', { name: 'On stage' }).click()),
    'on stage, the next joke': async () => (await set(), await page.getByRole('region', { name: 'Set', exact: true }).getByRole('button', { name: 'On stage' }).click(), await page.keyboard.press(' ')),
  })
  server.close()
  const counting = await pageOf(browser, null, null, DESK)
  await walk.to(counting, 'A count, empty', () => newCount(counting, 'ar'))
  await walk.to(counting, 'A count, an example', async () => {
    await bringIn(counting, 'ar', COUNT.ar.adverts.slice(0, 3).join('\n'))
    await counting.locator('.count').getByRole('button', { name: COUNT.ar.start, exact: true }).click()
  })
  await newCount(counting, 'ar')
  await walk.to(counting, 'A count, its end', () => countedShort(counting, 'ar'))
  await walk.to(counting, 'A count, counted again', async () => {
    await counting.getByRole('menuitem', { name: 'File', exact: true }).click()
    await counting.getByRole('menuitem', { name: 'Count again' }).click()
    await counting.locator('.count-name').waitFor()
  })
  await walk.to(counting, 'A count, two months of it', async () => {
    await paste(counting.getByRole('textbox', { name: COUNT.ar.paste }), AGAIN.ar.flats.join('\n'))
    await counting.locator('.count').getByRole('button', { name: COUNT.ar.start, exact: true }).click()
    await answerJanuary(counting, 'ar')
  })
  await walk.to(counting, 'A count, an example of the older one', () => counting.locator('.is-older .count-line__go').first().click())
  await counting.locator('.count-figure').click()
  await walk.to(counting, 'A count, written from', () => writeFromIt(counting, 'ar').click())
  walk.end()
})

test('the Notebook and the Library', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, the Notebook and the Library', info)
  for (const [name, seed] of [['notes', seedFour], ['days', seedDays], ['a talk', seedTalk]] as const) {
    const page = await pageOf(browser, null, null, DESK)
    await openLibrary(page)
    await page.locator('#root > *').first().waitFor()
    await page.waitForTimeout(600)
    await seed(page, 'ar')
    await reloadInLibrary(page)
    await walk.to(page, `The Library with ${name}`, () => page.getByRole('button', { name: /^Notebook/ }).waitFor())
    await walk.to(page, `The Notebook, ${name}`, () => page.getByRole('button', { name: /^Notebook/ }).click())
    for (let at = 0; at < Math.min(6, await page.locator('.nb-row').count()); at++) await walk.to(page, `The Notebook, ${name}, row ${at + 1}`, () => page.locator('.nb-row').nth(at).click())
    if (name === 'notes') {
      await walk.to(page, 'The Notebook, several notes', async () => {
        await page.locator('.nb-row__open').first().click({ modifiers: ['ControlOrMeta'] })
        await page.locator('.nb-row__open').nth(1).click({ modifiers: ['ControlOrMeta'] })
      })
      await walk.to(page, 'The Notebook, several notes moved', () => page.locator('.nb-several').getByRole('button', { name: 'Move', exact: true }).click())
      const into = async (...path: string[]) => {
        await page.getByRole('menuitem', { name: 'Turn into' }).click()
        for (const name of path) await page.locator('.ed-menu-drop').last().locator('[role^=menuitem]').filter({ hasText: name }).first().click()
      }
      await walk.to(page, 'The Notebook, a note as a post', async () => (await away(page), await page.locator('.nb-row__open').first().click(), await into('X', 'Post')))
      await walk.to(page, 'The Notebook, the post for another platform', () => into('Also for', 'Instagram · Post'))
    }
    if (name === 'a talk') {
      await walk.to(page, 'The Notebook, its points', () => menu(page, 'View', 'Points'))
      await walk.to(page, 'The Notebook, the next point', () => page.keyboard.press(' '))
    }
    await page.context().close()
  }
  const server = new ShareStandIn(baseURL)
  const [owner, other] = [server.person(...OWNER), server.person(...OTHER)]
  const video = await server.createProject(owner, videoSeed('ar', ARABIC))
  await server.createProject(owner, campaignSeed('ar', ARABIC))
  const theirs = await server.createProject(other, campaignSeed('ar', ARABIC))
  await server.share(theirs, other, owner, 'editor')
  await server.share(video, owner, other, 'editor')
  const page = await pageOf(browser, server, owner, DESK)
  await openLibrary(page)
  await walk.to(page, 'The Library', () => page.locator('.project-open').nth(2).waitFor())
  await walk.to(page, 'The Library, searched', () => page.locator('.library-search').getByRole('searchbox').or(page.locator('input.library-search')).first().fill('الباب'))
  const stranger = await pageOf(browser, server, null, DESK)
  await walk.to(stranger, 'Signing in', async () => (await openLibrary(stranger), await stranger.getByRole('button', { name: 'Sign in', exact: true }).click()))
  await walk.to(page, 'A project of somebody else’s', async () => {
    await page.goto(`/?project=${await server.createProject(other, campaignSeed('ar', ARABIC))}`)
    await page.getByRole('dialog', { name: 'You need access' }).waitFor()
  })
  await walk.to(page, 'New project', async () => (await openLibrary(page), await page.getByRole('button', { name: 'New project' }).click()))
  await walk.to(page, 'A project’s menu', async () => (await openLibrary(page), await page.locator('.project-open').filter({ hasText: ARABIC.project }).click({ button: 'right' }), await page.getByRole('menu').first().waitFor()))
  await walk.to(page, 'Moving a project to the trash', () => page.getByRole('menuitem', { name: /Trash|Delete/i }).last().click())
  await walk.to(page, 'The trash', async () => {
    await page.getByRole('button', { name: 'Move project to trash' }).click()
    await page.locator('.trash-card').click()
  })
  await openProject(page, video)
  await walk.to(page, 'Changes made with no connection', async () => {
    server.cut(page.context())
    await page.locator('.ProseMirror .pc-para').first().click()
    await page.keyboard.insertText('الماء')
    await page.getByRole('button', { name: 'Open user menu' }).click()
    await page.getByRole('menuitem', { name: 'Sign out' }).click()
    await page.getByRole('dialog', { name: 'Sync your offline changes' }).getByRole('button', { name: 'Show changes' }).click()
    await page.getByRole('button', { name: 'Open to sync' }).first().waitFor()
  })
  server.close()
  walk.end()
})

test('every kind of page', async ({ browser, baseURL }, info) => {
  test.setTimeout(300_000)
  const walk = new ArabicWalk('desk, every kind of page', info)
  const server = new ShareStandIn(baseURL)
  const owner = server.person(...OWNER)
  const page = await pageOf(browser, server, owner, NARROW_DESK)
  for (const { type, seed } of await everyKind()) {
    const id = await server.createProject(owner, seed)
    await openProject(page, id)
    const rows = page.locator('[data-tree-document-id]')
    if (!(await walk.to(page, `${type}, as it opens`, () => rows.first().waitFor()))) continue
    const ids = await rows.evaluateAll((all) => all.map((one) => (one as HTMLElement).dataset.treeDocumentId!))
    for (const one of ids) await walk.to(page, `${type} › ${one}`, async () => (await navigator(page), await page.locator(`[data-tree-document-id="${one}"] .pt-label`).first().click()))
  }
  server.close()
  walk.end()
})

test('two people', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('desk, two people', info)
  const all = await sharedCase(baseURL, 'ar')
  const page = await comeIn(browser, all, all.lina, 'ar')
  await walk.to(page, 'Somebody asked, as she comes', () => page.locator('.ProseMirror, .cu-view').first().waitFor())
  await walk.to(page, 'Catch up', () => page.getByRole('treeitem', { name: /^Catch up/ }).click())
  await walk.to(page, 'Comments, For you', async () => (await page.getByRole('tab', { name: 'Comments', exact: true }).click(), await page.getByRole('tab', { name: /^For you/ }).click()))
  await walk.to(page, 'A change asked for', () => menu(page, 'File', 'Approvals', 'Request a change…'))
  all.server.close()
  const { reem, noura, close } = await movedAndOwed(browser, baseURL, DESK)
  await walk.to(reem, 'Catch up, a post that moved', async () => (await reem.getByRole('treeitem', { name: /^Catch up/ }).click(), await reem.getByText('Moved from').first().waitFor()))
  await walk.to(noura, 'Catch up, all one person owes', async () => (await noura.getByRole('treeitem', { name: /^Catch up/ }).click(), await noura.getByRole('button', { name: 'Remind of all' }).waitFor()))
  close()
  walk.end()
})
