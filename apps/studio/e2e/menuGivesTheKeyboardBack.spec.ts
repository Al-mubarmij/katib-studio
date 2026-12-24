/**
 * An act chosen from the menu bar gives the keyboard back to the page, as a word processor's does:
 * the next key types where the caret was. An act that moves the keyboard itself keeps it.
 */
import { expect, test, type Page } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

const choose = async (page: Page, menu: string, act: RegExp) => {
  await page.getByRole('menuitem', { name: menu, exact: true }).click()
  await page.getByRole('menuitem', { name: act }).or(page.getByRole('menuitemcheckbox', { name: act })).first().click()
}

test.beforeEach(async ({ page }) => {
  await newProject(page)
  await typeInCanvas(page, 'One two')
})

test('with the pointer: after a breath mark the next key types on the page', async ({ page }) => {
  await choose(page, 'Insert', /breath mark/i)
  await expect(page.locator('.ed-breath-marker')).toHaveCount(1)
  await expect(page.locator('.ProseMirror')).toBeFocused()
  await page.keyboard.type(' three')
  await expect(page.locator('.ProseMirror')).toContainText('One two/ three')
})

test('with the keyboard: Enter on a row does the same, and Escape leaves the bar as it was', async ({ page }) => {
  const insert = page.getByRole('menuitem', { name: 'Insert', exact: true })
  await insert.focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.locator('.ed-menu-drop [role^="menuitem"]').first()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(insert).toBeFocused()

  await page.keyboard.press('ArrowDown')
  await page.getByRole('menuitem', { name: /breath mark/i }).focus()
  await page.keyboard.press('Enter')
  await expect(page.locator('.ed-breath-marker')).toHaveCount(1)
  await expect(page.locator('.ProseMirror')).toBeFocused()
  await page.keyboard.type(' three')
  await expect(page.locator('.ProseMirror')).toContainText('One two/ three')
})

test('an act that opens something of its own keeps the keyboard there', async ({ page }) => {
  await choose(page, 'Edit', /^find/i)
  await expect(page.locator('.ProseMirror')).not.toBeFocused()
  await page.keyboard.type('two')
  await expect(page.locator('input:focus')).toHaveValue('two')
})
