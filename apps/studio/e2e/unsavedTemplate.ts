/** AN EPISODE STARTED WHILE THE TEMPLATE WAITS FOR SAVE (ADR 0238 point 10): the press saves the
 *  template and the idea, so the words are in the episode and in both pages after a reload. By a
 *  mouse (`new-episode.spec.ts`) and a finger (`tablet-new-episode.spec.ts`). Not a `.spec` file. */
import { mkdirSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { SHOW, standingDocuments, writeSeason, type ShowLanguage } from './podcastSeed'
import { reloadInLibrary } from './library'

const TYPED = { en: { intro: 'New every Thursday. ', idea: 'Call first. ' }, ar: { intro: 'حلقة جديدة كل خميس. ', idea: 'اتصل أولًا. ' } } as const

/** Its row in the tree. */
const TEMPLATE = 'Episode template'

export async function startsWithUnsavedWords(page: Page, language: ShowLanguage, touch = false): Promise<void> {
  page.setDefaultTimeout(10_000)
  const { show, ideas } = SHOW[language]
  const { intro, idea } = TYPED[language]
  const press = (where: Locator) => (touch ? where.tap() : where.click())
  const tree = (label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
  const words = page.locator('.ProseMirror .pc-section').first().locator('p').first()
  const type = async (text: string) => {
    await press(words)
    await page.waitForTimeout(200)
    await page.keyboard.type(text)
    await expect(words).toContainText(text.trim())
  }
  const shot = async (name: string) => {
    const folder = process.env.PODCAST_SHOTS
    if (!folder) return
    mkdirSync(folder, { recursive: true })
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${folder}/${test.info().project.name}-unsaved-${language}-${name}.png` })
  }

  await writeSeason(page, language, standingDocuments(language))
  await press(page.getByText(show, { exact: true }).first())
  await press(tree(TEMPLATE))
  await type(intro)
  await press(tree('Ideas'))
  await type(idea)
  await press(page.getByRole('button', { name: 'Start episode' }))
  await press(page.getByRole('menuitem', { name: 'Interview', exact: true }))
  await expect(page.locator('.ProseMirror .pc-section')).toHaveCount(5)
  await expect(words).toContainText(intro.trim())
  await expect(page.locator('.ProseMirror .pc-section').nth(1)).toContainText(idea.trim())
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await shot('the-episode')

  await reloadInLibrary(page)
  await press(page.getByText(show, { exact: true }).first())
  await press(page.getByRole('grid', { name: 'Episodes' }).getByRole('button', { name: ideas[0], exact: true }))
  await expect(words).toContainText(intro.trim())
  for (const [name, text] of [[TEMPLATE, intro], ['Ideas', idea]] as const) {
    await press(tree(name))
    await expect(words).toContainText(text.trim())
    // Saved, not offered back.
    await expect(page.getByText('Unsaved changes from a previous session')).toHaveCount(0)
  }
  await shot('after-a-reload')
}
