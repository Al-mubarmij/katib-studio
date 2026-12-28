/**
 * A PODCAST'S JOURNEY FOR A SECOND PERSON (P-3c, ADR 0238, ADR 0236 §1.8): the show shared with a
 * commenter and with a viewer, in English and Arabic. At each of the journey's twelve rows, what
 * they read is there, and what would change the show is greyed with the reason; a commenter's
 * words on the page reach the owner, and either makes the folder. The owner's own walk is
 * `aPodcastEpisode.spec.ts`; every control for every role is `roles.spec.ts`'s.
 */
import { mkdirSync } from 'node:fs'
import { expect, test, type Browser, type Page } from '@playwright/test'
import type { StudioDocument } from '@katib/core'
import { buildProjectSeed } from '@katib/core/sharedProject'
import { expectGreyed } from './greyed'
import { readFolder } from './podcastFolder'
import { GUESTS, guestDocuments, LANGUAGES, seasonProject, SHOW, STANDING, type ShowLanguage } from './podcastSeed'
import { step } from './podcastWalk'
import { manuscript } from './rolesSeed'
import { RUN, runEpisode } from './runOfShowSeed'
import { ShareStandIn, STAND_IN_BROWSER, type StandInPerson } from './shareStandIn'

const SHOTS = process.env.PODCAST_SHOTS
const DESK = { width: 1440, height: 900 }
test.use({ serviceWorkers: 'block' })

/** The show with its pages written: an idea, two questions, a guest, and an episode over its time. */
const documents = (language: ShowLanguage): StudioDocument[] =>
  [...guestDocuments(language).filter(({ id }) => ['template', 'ideas', 'questions', 'salma'].includes(id)), { ...runEpisode(language), guestIds: ['salma'] }].map((document) =>
    document.id === 'ideas' ? { ...document, sections: document.sections.map((idea, at) => (at === 0 ? { ...idea, body: STANDING[language].idea } : idea)) } : document,
  )

async function desk(browser: Browser, server: ShareStandIn, person: StandInPerson, id: string, language: ShowLanguage): Promise<Page> {
  const context = await browser.newContext({ ...STAND_IN_BROWSER, viewport: DESK, locale: language === 'ar' ? 'ar-SA' : 'en-GB' })
  server.signIn(context, person)
  await server.attach(context)
  const page = await context.newPage()
  page.setDefaultTimeout(10_000)
  await page.addInitScript(() => void delete (window as unknown as Record<string, unknown>).showSaveFilePicker)
  await page.goto(`/?project=${id}`)
  await expect(page.getByRole('grid', { name: 'Episodes' })).toBeVisible({ timeout: 30_000 })
  return page
}

for (const language of LANGUAGES)
  for (const role of ['commenter', 'viewer'] as const)
    test(`${language}: a podcast's journey as a ${role} meets it`, async ({ browser, baseURL }) => {
      test.setTimeout(120_000)
      const r = RUN[language]
      const g = GUESTS[language]
      const server = new ShareStandIn(baseURL)
      const [ana, reader] = [server.person('ana'), server.person('basma')]
      const all = documents(language)
      const id = await server.createProject(ana, buildProjectSeed({ project: seasonProject(language, all), documents: all, takes: {}, cuts: {}, savedLines: [] }, manuscript))
      await server.share(id, ana, reader, role)
      const page = await desk(browser, server, reader, id, language)
      const shot = async (name: string) => {
        if (!SHOTS) return
        mkdirSync(SHOTS, { recursive: true })
        await page.waitForTimeout(300)
        await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${role}-${language}-${name}.png` })
      }
      const row = (label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
      const paper = page.locator('.ProseMirror')
      const titles = paper.locator('.pc-section .pc-heading-text')
      const words = (at: number) => paper.locator('.pc-section').nth(at).locator('p').first()
      const fact = (key: string) => page.locator('.ed-insp-row').filter({ has: page.locator('.ed-insp-key', { hasText: new RegExp(`^${key}$`) }) })
      const menuitem = (name: string | RegExp) => page.getByRole('menuitem', { name, exact: typeof name === 'string' })
      const status = page.locator('.ed-statusbar')
      const episode = page.getByRole('grid', { name: 'Episodes' }).getByRole('button', { name: r.episode })
      /** Typed at a page a viewer only reads, and nothing of it there; a commenter's is a suggestion
       *  (`suggestions.spec.ts`). */
      const typed = async () => {
        if (role === 'commenter') return
        await words(0).click()
        await page.keyboard.type('zzz')
        await expect(paper).not.toContainText('zzz')
      }

      await step(1, async () => {
        await expect(row('Episode template')).toBeVisible()
        await expectGreyed(page.getByRole('main').getByRole('button', { name: 'New episode' }).or(page.locator('.tv-view').getByRole('button', { name: 'New episode' })).first(), role)
        await row('Brief').click()
        await expect(page.getByRole('textbox', { name: 'What the show is' })).toHaveValue(SHOW[language].promise)
        await expect(page.getByRole('textbox', { name: 'What the show is' })).toHaveJSProperty('readOnly', true)
        // The show was opened over its Ideas, which have no runtime target to be shown.
        await expect(page.getByRole('button', { name: 'Show the runtime target' })).toHaveCount(0)
        await shot('01-the-brief')
      })
      await step(2, async () => {
        await row('Episode template').click()
        await expect(titles).toHaveText([...SHOW[language].template])
        await expect(paper).toContainText(g.told[0])
        await typed()
        await shot('02-the-template')
      })
      await step(3, async () => {
        await row('Ideas').click()
        await expect(titles).toHaveText([...SHOW[language].ideas])
        await typed()
      })
      await step(4, async () => {
        await words(0).click()
        await expectGreyed(page.getByRole('button', { name: 'Start episode' }), role)
        await shot('04-an-idea')
      })
      await step(5, async () => {
        await row('Episodes').click()
        await episode.click()
        await expect(titles).toHaveCount(r.parts.length)
        // Playwright scrolls to what it presses, and a menu closes when what is under it scrolls.
        await fact('Guest').scrollIntoViewIfNeeded()
        await page.waitForTimeout(400)
        await fact('Guest').getByRole('button').click()
        const guests = page.getByRole('menu', { name: 'Guest' })
        await expect(guests.getByRole('menuitemcheckbox')).toHaveAttribute('aria-disabled', 'true')
        await expect(menuitem('New guest')).toHaveAttribute('aria-disabled', 'true')
        await menuitem(`Open “${g.names[0]}”`).click()
        await expect(paper).toContainText(g.who)
        await shot('05-the-guest')
        await fact('Episodes').getByRole('button').click()
        await expect(titles).toHaveCount(r.parts.length)
      })
      await step(6, async () => {
        await menuitem('View').click()
        await page.getByRole('menuitemcheckbox', { name: 'Questions beside the episode' }).click()
        const pane = page.getByRole('complementary', { name: 'Questions' })
        await expectGreyed(pane.getByRole('button', { name: /^Insert “/ }), role)
        await shot('06-the-questions')
        await pane.getByRole('button', { name: 'Close the questions pane' }).click()
      })
      await step(7, async () => {
        await titles.nth(1).click()
        await expect(page.getByRole('textbox', { name: 'Length' })).toHaveValue('9:00')
        await expectGreyed(page.getByRole('textbox', { name: 'Length' }), role)
      })
      await step(8, async () => {
        await menuitem('Insert').click()
        await expect(menuitem(/^Add (break|sponsor read) after/)).toHaveCount(2)
        for (const add of await menuitem(/^Add (break|sponsor read) after/).all()) await expect(add).toHaveAttribute('aria-disabled', 'true')
        await shot('08-insert')
        await page.keyboard.press('Escape')
        await page.keyboard.press('Escape')
        await titles.nth(4).click()
        await expectGreyed(page.getByRole('textbox', { name: 'Must say' }), role)
      })
      await step(9, async () => {
        await status.getByRole('button', { name: 'Run of show' }).click()
        await expect(page.getByRole('grid', { name: 'Run of show' }).locator('tbody tr')).toHaveCount(9)
        await expect(page.locator('.rs-facts')).toContainText('Over by')
        await expectGreyed(page.getByRole('button', { name: /^Cut “/ }), role)
        await shot('09-the-run-of-show')
        await status.getByRole('button', { name: 'Run of show' }).click()
      })
      await step(10, async () => {
        if ((await row('Guest’s sheet').count()) === 0) await row('Deliverables').locator('.pt-twisty-hit').click()
        await row('Guest’s sheet').click()
        await expect(page.locator('.gs-paper')).toContainText(g.told[0])
        await expectGreyed(page.locator('.gs-ticks').getByRole('checkbox'), role)
        for (const name of ['Print', 'Download Word']) await expect(page.getByRole('button', { name, exact: true })).not.toHaveAttribute('aria-disabled', 'true')
        await shot('10-the-guests-sheet')
      })
      await step(11, async () => {
        await page.getByRole('button', { name: 'Hand off', exact: true }).first().click()
        await expect(page.locator('.pb-head')).toContainText(r.episode)
        await shot('11-hand-off')
        const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Make the folder' }).click()])
        const folder = await readFolder(download)
        expect(folder.file(/guests-sheet\.html$/)).toContain(r.parts[1])
        expect(folder.file(/script\.md$/)).toContain(r.tease)
      })
      await step(12, async () => {
        await row('Episodes').click()
        await expectGreyed(page.getByRole('grid', { name: 'Episodes' }).getByRole('combobox'), role)
        await shot('12-the-episodes')
      })

      // A commenter answers on the words, and the owner has it on their page.
      await episode.click()
      await expect(titles).toHaveCount(r.parts.length)
      // A real press: words selected without one lose their selection when the page takes the focus.
      await words(1).dblclick()
      await page.waitForTimeout(150)
      await page.keyboard.press('ControlOrMeta+Alt+m')
      const box = page.getByRole('textbox', { name: 'Comment' })
      if (role === 'viewer') {
        await page.waitForTimeout(400)
        await expect(box).toHaveCount(0)
      } else {
        const said = language === 'ar' ? 'هذا أول سؤال.' : 'Ask this first.'
        await box.fill(said)
        await shot('13-a-comment')
        await page.getByRole('button', { name: 'Comment', exact: true }).click()
        const owner = await desk(browser, server, ana, id, language)
        await owner.getByRole('grid', { name: 'Episodes' }).getByRole('button', { name: r.episode }).click()
        await owner.getByRole('tab', { name: 'Comments' }).click()
        await expect(owner.locator('.ed-comments-rows')).toContainText(said)
        await owner.context().close()
      }
      await page.context().close()
    })
