/**
 * EVERY SCREEN OF THE PHONE WITH ARABIC IN EVERY FIELD, MEASURED (ADR 0243, "What holds it"). The desk's walk
 * is `arabicEverywhere.spec.ts`, which says how the walk is read; what is measured is `arabicMeasure.ts`.
 */
import { devices, test, type Browser, type BrowserContextOptions } from '@playwright/test'
import { buildProjectSeed } from '@katib/core/sharedProject'
import type { Project, StudioDocument } from '@katib/core'
import { ArabicWalk } from './arabicMeasure'
import { ARABIC } from './arabicSeed'
import { byTouch, firstRow, OTHER, OWNER, pageOf, type PhoneStep } from './arabicWalk'
import { putKeptBefore, SENT } from './clientSent'
import { cafeRecords } from './calendarSeed'
import { movedAndOwed } from './movedDaySeed'
import { AGAIN, answerJanuary } from './countAgainSeed'
import { COUNT, countedShort, paste, writeFromIt } from './countSeed'
import { gigDocument, NIGHT } from './gigSeed'
import { openLibrary, reloadInLibrary } from './library'
import { seedDays, seedFour, seedTalk } from './notebookSeed'
import { ASKING, guestDocuments, seasonProject, standingDocuments } from './podcastSeed'
import { campaignSeed, manuscript, videoSeed } from './rolesSeed'
import { makeProjectByTouch, openProjectByTouch, openProjectRow, topBarOf, toProjectScreen } from './phoneHelpers'
import { RUN, runDocuments } from './runOfShowSeed'
import { ACT, actDocuments, actProject } from './setSeed'
import { PRICE } from './priceSaidTwiceSeed'
import { duplicateWindow, landingOf, ROUND, secondRound } from './secondRoundSeed'
import { ShareStandIn } from './shareStandIn'

test.describe.configure({ mode: 'parallel' })

const { defaultBrowserType: _engine, ...IPHONE } = devices['iPhone 15']
const PHONE: BrowserContextOptions = { ...IPHONE, viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 }

const seedOf = (project: object, documents: StudioDocument[]): unknown =>
  buildProjectSeed({ project: { ...(project as Project), documentIds: documents.map(({ id }) => id) }, documents: documents.map((page) => ({ ...page, projectId: (project as Project).id })), takes: {}, cuts: {}, savedLines: [] }, manuscript)

const escaped = (words: string) => words.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const starts = (words: string) => new RegExp(`^${escaped(words)}`)
const has = (words: string) => new RegExp(escaped(words))

async function mine(browser: Browser, baseURL: string | undefined, seed: unknown) {
  const server = new ShareStandIn(baseURL)
  const [owner, other] = [server.person(...OWNER), server.person(...OTHER)]
  const id = await server.createProject(owner, seed)
  await server.share(id, owner, other, 'editor')
  return { server, owner, other, id, page: await pageOf(browser, server, owner, PHONE) }
}

test('a video', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('phone, a video', info)
  const { page, id, server } = await mine(browser, baseURL, videoSeed('ar', ARABIC))
  const at = (...steps: PhoneStep[]) => byTouch(walk, page, id, 'A video', steps, ARABIC.script)
  await at()
  await at(ARABIC.script)
  await at(ARABIC.script, 'More')
  for (const name of ['Properties', 'View options', 'Version history', 'Review writing', 'Teleprompter', 'Preview', 'Read Aloud', 'Find and replace']) await at(ARABIC.script, 'More', name)
  await at(ARABIC.script, 'More', 'Properties', /^Needs a source/)
  await at(ARABIC.script, 'More', 'Properties', has(`“${ARABIC.phrase}”`))
  await at(ARABIC.script, 'More', 'Teleprompter', 'Teleprompter settings', 'Rehearse timings')
  await at(ARABIC.script, 'Outline')
  await at(ARABIC.script, /^Comments/)
  for (const name of ['Add', 'More', 'Hand off']) await at(name)
  server.close()
  walk.end()
})

test('a video’s instruments', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('phone, its instruments', info)
  const { page, id, server, owner } = await mine(browser, baseURL, videoSeed('ar', ARABIC))
  await server.createProject(owner, campaignSeed('ar', ARABIC))
  const at = (...steps: PhoneStep[]) => byTouch(walk, page, id, 'A video', steps, ARABIC.script)
  for (const name of ['Packaging', 'Deliverables', 'Shorts to cut', 'Cuts', 'Brief', 'Materials', 'Names and terms', 'Keywords']) await at(starts(name))
  for (const name of ['Shot list', 'On-screen text', 'Quote cards', 'Captions', 'Translations', 'Pronunciation', 'Dubbing script']) await at(/^Deliverables/, starts(name))
  for (const name of ['Shot list', 'On-screen text', 'Quote cards', 'Translations', 'Pronunciation', 'Dubbing script']) await at(/^Deliverables/, starts(name), firstRow)
  await at(/^Deliverables/, starts('Shot list'), firstRow, starts('المتحدث'))
  await at(/^Shorts to cut/, firstRow)
  await at(/^Materials/, starts(ARABIC.quote))
  await at(ARABIC.script, 'More', 'Properties', (page) => page.getByRole('tab', { name: 'Craft' }), /^Method/, /^Constraints/, 'Copy rules from another project…')
  await at('More', 'Find in project')
  await walk.to(page, 'Find in project, found', () => page.getByRole('searchbox', { name: 'Find' }).or(page.getByRole('textbox', { name: 'Find' })).first().fill('الباب'))
  await at(/^Brief/, 'More', 'Prep sheet')
  await at(/^Names and terms/, has(ARABIC.name))
  await at(/^Keywords/, has(ARABIC.keyword))
  server.close()
  walk.end()
})

test('a campaign', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('phone, a campaign', info)
  const { page, id, server, owner } = await mine(browser, baseURL, campaignSeed('ar', ARABIC))
  const at = (...steps: PhoneStep[]) => byTouch(walk, page, id, 'A campaign', steps)
  await at()
  await at(ARABIC.message)
  await at(ARABIC.ad)
  await at(ARABIC.ad, 'More', 'Properties')
  await at(ARABIC.emails[1])
  for (const name of ['Brief', 'Sequence', 'Facts', 'Ads', 'Calendar', 'Show all', 'Names and terms']) await at(starts(name))
  await at(/^Facts/, has(ARABIC.name))
  await at(/^Facts/, has(ARABIC.phrase))
  await at(/^Brief/, has(ARABIC.phrase))
  await at(/^Ads/, firstRow)
  await at(/^Sequence/, firstRow)
  await at(/^Brief/, 'Add a line')
  await at('Hand off')
  const sent = await pageOf(browser, null, null, PHONE)
  await putKeptBefore(sent, 'ar')
  await walk.to(sent, 'A client’s sheet', async () => {
    await openProjectByTouch(sent, SENT.ar.project)
    await toProjectScreen(sent)
    await openProjectRow(sent, 'Materials')
    await sent.locator('.phone-item__main:visible').filter({ hasText: SENT.ar.reviews }).first().tap()
    await sent.locator('.phone-table__count').waitFor()
  })
  await walk.to(sent, 'A client’s sheet, one review', () => sent.locator('.phone-table__row').first().tap())
  const { project, documents } = cafeRecords('ar')
  const month = await server.createProject(owner, seedOf(project, documents))
  await byTouch(walk, page, month, 'A month', [starts('Calendar')])
  const post = has(documents.find(({ formatId }) => /instagram|tiktok|x-post/.test(formatId))!.title)
  await byTouch(walk, page, month, 'A month', [starts('Calendar'), post])
  await byTouch(walk, page, month, 'A month', [starts('Calendar'), post, 'More', 'Properties'])
  // The second round: what went live, what comes along, and where it came from.
  const first = secondRound('ar')
  const round = await server.createProject(owner, seedOf(first.project, first.documents))
  await byTouch(walk, page, round, 'What went live', [landingOf('ar').title])
  await walk.to(page, 'What went live, compared', async () => {
    await toProjectScreen(page)
    await openProjectRow(page, 'Materials')
    await page.locator('.phone-item__main:visible').filter({ hasText: ROUND.live.ar }).first().tap()
    await page.locator('.phone-material > .phone-bar').getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitemcheckbox', { name: /^Compare with the/ }).tap()
    await page.locator('.lw-line').first().waitFor()
  })
  await walk.to(page, 'Duplicate project', async () => {
    await openLibrary(page)
    await page.locator('.phone-item').filter({ hasText: PRICE.project.ar }).getByRole('button', { name: /^(More|Options)/ }).tap()
    await page.getByRole('menuitem', { name: 'Duplicate', exact: true }).tap()
    await duplicateWindow(page).waitFor()
  })
  server.close()
  const two = await movedAndOwed(browser, baseURL, PHONE)
  await walk.to(two.reem, 'A post that moved', async () => (await toProjectScreen(two.reem), await two.reem.getByText('Moved from').first().waitFor()))
  await walk.to(two.noura, 'All one person owes', async () => (await toProjectScreen(two.noura), await two.noura.getByRole('button', { name: 'Show all' }).tap(), await two.noura.getByRole('button', { name: 'Remind of all' }).waitFor()))
  two.close()
  walk.end()
})

test('a podcast and stand-up', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('phone, a podcast and stand-up', info)
  const season = standingDocuments('ar')
  const { page, id, server, owner } = await mine(browser, baseURL, seedOf(seasonProject('ar', season), season))
  await byTouch(walk, page, id, 'A season', [])
  for (const name of ['Brief', 'All episodes', 'Ideas', 'Guests', 'Questions', 'Episode template']) await byTouch(walk, page, id, 'A season', [starts(name)])
  await byTouch(walk, page, id, 'A season', [starts('Episode template'), 'More', 'Properties'])
  const guests = guestDocuments('ar')
  const second = await server.createProject(owner, seedOf(seasonProject('ar', guests), guests))
  await byTouch(walk, page, second, 'A guest', [])
  await byTouch(walk, page, second, 'A guest', [has(ASKING.ar.title)])
  const run = runDocuments('ar')
  const third = await server.createProject(owner, seedOf(seasonProject('ar', run), run))
  await byTouch(walk, page, third, 'An episode', [has(RUN.ar.episode)])
  await byTouch(walk, page, third, 'An episode', [has(RUN.ar.episode), 'More'])
  await byTouch(walk, page, third, 'An episode', [has(RUN.ar.episode), 'More', 'Run of show'])
  await byTouch(walk, page, third, 'An episode', [has(RUN.ar.episode), 'More', 'Properties'])
  await byTouch(walk, page, third, 'An episode', [/^Deliverables/, 'Chapters'], RUN.ar.episode)
  await byTouch(walk, page, third, 'An episode', [/^Deliverables/, 'Chapters', firstRow], RUN.ar.episode)
  await byTouch(walk, page, second, 'A guest', [/^Deliverables/, 'Guest’s sheet'], ASKING.ar.title)
  const w = NIGHT.ar
  const act = [...actDocuments('ar'), gigDocument('ar', { id: 'g1', place: w.club, day: '2026-12-20', about: w.about, told: [[0, 'laugh', w.found], [1, 'no-laugh'], [4, 'laugh', w.more]] })]
  const fourth = await server.createProject(owner, seedOf(actProject('ar', act), act))
  await byTouch(walk, page, fourth, 'An act', [])
  await byTouch(walk, page, fourth, 'An act', [has(ACT.ar.set)])
  await byTouch(walk, page, fourth, 'An act', [/^Gigs/])
  await byTouch(walk, page, fourth, 'An act', [/^Gigs/, has(w.club)])
  server.close()
  walk.end()
})

test('the Library, the Notebook and the windows', async ({ browser, baseURL }, info) => {
  test.setTimeout(240_000)
  const walk = new ArabicWalk('phone, the Library', info)
  for (const [name, seed] of [['notes', seedFour], ['days', seedDays], ['a talk', seedTalk]] as const) {
    const page = await pageOf(browser, null, null, PHONE)
    await openLibrary(page)
    await page.waitForTimeout(900)
    await seed(page, 'ar')
    await reloadInLibrary(page)
    await walk.to(page, `The Library with ${name}`, () => page.getByRole('button', { name: /^Notebook/ }).first().waitFor())
    await walk.to(page, `The Notebook, ${name}`, () => page.getByRole('button', { name: /^Notebook/ }).first().tap())
    await walk.to(page, `The Notebook, ${name}, a note`, () => page.locator('.phone-note:visible').first().tap())
    await walk.to(page, `The Notebook, ${name}, several`, async () => {
      await page.locator('.phone-bar:visible').getByRole('button').first().tap()
      await page.locator('.phone-bar:visible').getByRole('button', { name: 'More' }).tap()
      await page.getByRole('menuitem', { name: 'Select notes' }).tap()
      for (const at of [0, 1]) await page.locator('.phone-note:visible').nth(at).tap()
    })
    if (name === 'a talk') await walk.to(page, 'The Notebook, several read', () => page.getByRole('button', { name: 'Teleprompter' }).tap())
    if (name === 'days') await walk.to(page, 'The Notebook, its days', async () => (await reloadInLibrary(page), await page.getByRole('button', { name: /^Notebook/ }).first().tap(), await page.getByRole('button', { name: /^Calendar/ }).tap()))
    await page.context().close()
  }
  const { page, id, server, owner, other } = await mine(browser, baseURL, videoSeed('ar', ARABIC))
  await server.createProject(owner, campaignSeed('ar', ARABIC))
  const theirs = await server.createProject(other, campaignSeed('ar', ARABIC))
  await server.share(theirs, other, owner, 'editor')
  void id
  await openLibrary(page)
  await walk.to(page, 'The Library', () => page.locator('.phone-project__title').nth(2).waitFor())
  await walk.to(page, 'The Library, searched', () => page.getByRole('searchbox').or(page.getByPlaceholder(/Search/)).first().fill('الباب'))
  await walk.to(page, 'New project', async () => (await openLibrary(page), await page.getByRole('button', { name: 'New project' }).first().tap()))
  await walk.to(page, 'The account', async () => (await openLibrary(page), await page.locator('.acct-avatar').first().tap()))
  await walk.to(page, 'The account, open', () => page.getByRole('menuitem', { name: 'Manage account' }).or(page.getByRole('dialog').getByRole('button', { name: 'Manage account' })).first().tap())
  await walk.to(page, 'Older writing', async () => {
    await openLibrary(page)
    await page.locator('.phone-bar:visible').getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menuitem', { name: /^Import older writing/ }).tap()
  })
  await walk.to(page, 'The Library’s More', async () => (await openLibrary(page), await page.getByRole('button', { name: /^(More|Options)/ }).first().tap()))
  for (const name of [/^Preferences/, /help$/, /^About/, 'Command palette']) {
    await walk.to(page, `The Library › More › ${String(name)}`, async () => {
      await openLibrary(page)
      await page.getByRole('button', { name: /^(More|Options)/ }).first().tap()
      await page.getByRole('menuitem', { name }).or(page.getByRole('dialog').getByRole('button', { name })).first().tap()
    })
  }
  await walk.to(page, 'The Library, a project to the trash', async () => {
    await openLibrary(page)
    await page.locator('.phone-item').filter({ hasText: ARABIC.project }).getByRole('button', { name: /^(More|Options)/ }).tap()
    await page.getByRole('menuitem', { name: 'Move to trash' }).tap()
    await page.getByRole('button', { name: 'Move project to trash' }).tap()
  })
  await walk.to(page, 'The Library, the trash', () => page.getByRole('button', { name: /^Trash, / }).tap())
  const counting = await pageOf(browser, null, null, PHONE)
  await walk.to(counting, 'A count, empty', async () => (await openLibrary(counting), await makeProjectByTouch(counting, 'Count it yourself', 'Arabic')))
  await walk.to(counting, 'A count, its end', () => countedShort(counting, 'ar'))
  await walk.to(counting, 'A count, counted again', async () => {
    await topBarOf(counting).getByRole('button', { name: 'More' }).tap()
    await counting.getByRole('menuitem', { name: 'Count again' }).tap()
    await counting.locator('.count-name').waitFor()
  })
  await walk.to(counting, 'A count, two months of it', async () => {
    await paste(counting.getByRole('textbox', { name: COUNT.ar.paste }), AGAIN.ar.flats.join('\n'))
    await counting.getByRole('button', { name: COUNT.ar.start, exact: true }).tap()
    await answerJanuary(counting, 'ar')
  })
  await walk.to(counting, 'A count, the older one', () => counting.locator('.count-head').last().tap())
  await walk.to(counting, 'A count, written from', () => writeFromIt(counting, 'ar').tap())
  server.close()
  walk.end()
})
