/**
 * THE MATERIALS BUTTON OPENS THE MATERIALS, WITHOUT THE NAVIGATOR (the owner, 2026-09-26:
 * "in materials you can't open it unless you use the navigator and it's not possible to use
 * the button of materials directly").
 *
 * The pane is its own door. The status bar's Materials button opens it: on the material
 * read last, or, with none, empty, its one line and "Add material" in the body (VS Code's
 * empty view). The chevron beside the pane's title lists every material by its title and
 * kind, the one showing ticked, and under them the Navigator's own "Add material" rows
 * (Scrivener's header bar names the one document shown and steps to the others from the bar
 * itself). The Navigator stays a second way in, and none of this opens it: every check
 * starts with it hidden and ends with it hidden.
 *
 * Every step is one a writer takes, with real input, in English and in Arabic.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject } from './helpers'

interface Content {
  lang: 'en' | 'ar'
  dir: 'ltr' | 'rtl'
  sources: readonly { title: string; text: string }[]
}

const ENGLISH: Content = {
  lang: 'en',
  dir: 'ltr',
  sources: [
    { title: 'Interview with the harbour master', text: 'The harbour master kept two clocks on the wall of his office.' },
    { title: 'The survey of the channel', text: 'The surveyors found that the tide tables were wrong for a decade.' },
    { title: 'Notes from the ledger room', text: 'The ledgers were kept in a room behind the office, stacked by year.' },
  ],
}

const ARABIC: Content = {
  lang: 'ar',
  dir: 'rtl',
  sources: [
    { title: 'مقابلة مع مدير الميناء', text: 'كان مدير الميناء يعلق ساعتين على جدار مكتبه.' },
    { title: 'مسح القناة', text: 'وجد المساحون أن جداول المد كانت خاطئة عشر سنوات.' },
    { title: 'ملاحظات من غرفة السجلات', text: 'كانت السجلات تحفظ في غرفة خلف المكتب.' },
  ],
}

const pane = (page: Page) => page.locator('#mr-pane')
const materialsButton = (page: Page) => page.locator('.ed-statusbar').getByRole('button', { name: 'Materials', exact: true })
const navigator = (page: Page) => page.locator('.ed-dock--left')
const switchMenu = (page: Page) => page.getByRole('menu', { name: 'Materials' })

/** The script open with the Navigator hidden, so any opening of it would show. */
async function openWithoutTheNavigator(page: Page): Promise<void> {
  await newProject(page)
  const toggle = page.locator('.ed-statusbar').getByRole('button', { name: 'Navigator', exact: true })
  if ((await toggle.getAttribute('aria-pressed')) === 'true') await toggle.click()
  await expect(navigator(page)).toHaveCount(0)
}

/** Type a pasted material's text into the page the pane opened editing, end the edit, name it. */
async function fillAndName(page: Page, source: Content['sources'][number]): Promise<void> {
  await expect(pane(page).getByRole('textbox', { name: /the source’s text/ })).toBeFocused()
  await page.keyboard.insertText(source.text)
  await page.keyboard.press('Escape')
  await expect(pane(page).locator('.mr-page--editing')).toHaveCount(0)
  await pane(page).getByRole('heading', { level: 2 }).dblclick()
  await pane(page).getByRole('textbox', { name: 'Title', exact: true }).fill(source.title)
  await page.keyboard.press('Enter')
  await expect(pane(page).getByRole('heading', { level: 2 })).toHaveText(source.title)
}

/** A material added from inside the pane: the chevron's "Paste text". */
async function addFromTheSwitch(page: Page, source: Content['sources'][number]): Promise<void> {
  await pane(page).getByRole('button', { name: 'Materials', exact: true }).click()
  await switchMenu(page).getByRole('menuitem', { name: 'Paste text' }).click()
  await fillAndName(page, source)
}

for (const content of [ENGLISH, ARABIC]) {
  test.describe(`the Materials button, ${content.lang}`, () => {
    test('with no materials it opens the pane empty, and a material is added from inside it', async ({ page }) => {
      await openWithoutTheNavigator(page)
      await materialsButton(page).click()
      await expect(pane(page)).toBeVisible()
      await expect(materialsButton(page)).toHaveAttribute('aria-pressed', 'true')
      await expect(pane(page).getByRole('heading', { level: 2 })).toHaveText('Materials')
      await expect(pane(page).getByText('No materials yet', { exact: true })).toBeVisible()
      const add = pane(page).getByRole('button', { name: 'Add material' })
      await expect(add).toBeFocused()
      await add.click()
      const ways = page.getByRole('menu', { name: 'Add material' })
      await expect(ways.getByRole('menuitem')).toHaveText(['From a file…', 'From a web address…', 'Paste text'])
      await ways.getByRole('menuitem', { name: 'Paste text' }).click()
      await fillAndName(page, content.sources[0]!)
      const body = pane(page).locator('.mr-page')
      await expect(body).toHaveText(content.sources[0]!.text)
      expect(await body.evaluate((el) => getComputedStyle(el).direction)).toBe(content.dir)
      await expect(navigator(page)).toHaveCount(0)
    })

    test('with three materials it opens the one read last, and the pane switches to each other one', async ({ page }) => {
      await openWithoutTheNavigator(page)
      await materialsButton(page).click()
      await pane(page).getByRole('button', { name: 'Add material' }).click()
      await page.getByRole('menu', { name: 'Add material' }).getByRole('menuitem', { name: 'Paste text' }).click()
      await fillAndName(page, content.sources[0]!)
      await addFromTheSwitch(page, content.sources[1]!)
      await addFromTheSwitch(page, content.sources[2]!)

      // Closed, and opened again from the button: the one read last.
      await materialsButton(page).click()
      await expect(pane(page)).toHaveCount(0)
      await materialsButton(page).click()
      await expect(pane(page).getByRole('heading', { level: 2 })).toHaveText(content.sources[2]!.title)

      // Every material by its title and kind, the one showing ticked; then each other one.
      for (const next of [content.sources[0]!, content.sources[1]!]) {
        await pane(page).getByRole('button', { name: 'Materials', exact: true }).click()
        const rows = switchMenu(page).getByRole('menuitemcheckbox')
        await expect(rows.locator('.ed-menu-label')).toHaveText(content.sources.map((source) => `${source.title} · Text`))
        await expect(switchMenu(page).locator('[aria-checked="true"]')).toHaveCount(1)
        await rows.filter({ hasText: next.title }).click()
        await expect(switchMenu(page)).toHaveCount(0)
        await expect(pane(page).getByRole('heading', { level: 2 })).toHaveText(next.title)
        await expect(pane(page).locator('.mr-page')).toHaveText(next.text)
      }
      await expect(navigator(page)).toHaveCount(0)
    })

    test('the keyboard alone: the button, the add, and the switch', async ({ page }) => {
      await openWithoutTheNavigator(page)
      await materialsButton(page).focus()
      await page.keyboard.press('Enter')
      const add = pane(page).getByRole('button', { name: 'Add material' })
      await expect(add).toBeFocused()
      await page.keyboard.press('Enter')
      const ways = page.getByRole('menu', { name: 'Add material' })
      await expect(ways.getByRole('menuitem', { name: 'From a file…' })).toBeFocused()
      await page.keyboard.press('End')
      await expect(ways.getByRole('menuitem', { name: 'Paste text' })).toBeFocused()
      await page.keyboard.press('Enter')
      await fillAndName(page, content.sources[0]!)

      // A second one from the chevron, by the keyboard.
      const chevron = pane(page).getByRole('button', { name: 'Materials', exact: true })
      await chevron.focus()
      await page.keyboard.press('Enter')
      await expect(switchMenu(page)).toBeVisible()
      await page.keyboard.press('End')
      await expect(switchMenu(page).getByRole('menuitem', { name: 'Paste text' })).toBeFocused()
      await page.keyboard.press('Enter')
      await fillAndName(page, content.sources[1]!)

      // Back to the first by the keyboard: the chevron, the first row, Enter.
      await chevron.focus()
      await page.keyboard.press('Enter')
      const first = switchMenu(page).getByRole('menuitemcheckbox').first()
      await expect(first).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(pane(page).getByRole('heading', { level: 2 })).toHaveText(content.sources[0]!.title)

      // And the button closes it again.
      await materialsButton(page).focus()
      await page.keyboard.press('Enter')
      await expect(pane(page)).toHaveCount(0)
      await expect(navigator(page)).toHaveCount(0)
    })
  })
}
