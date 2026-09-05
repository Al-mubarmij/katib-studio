/**
 * WHAT IS TICKED IS WHAT IS THERE (ADR 0218), in a real browser.
 *
 * jsdom can read the report's text and the checkboxes' `checked`/`disabled`. What it
 * cannot do is the thing that made this defect a defect: put the report and the boxes it
 * describes on ONE 1280×720 screen, so the contradiction is a single glance rather than
 * two assertions. This spec opens Hand off on a written script and reads both — the
 * report at the head of the page, and the greyed box four screens down that it used to
 * complain about (HANDOFF constraint 7; ADR 0126).
 */
import { test, expect } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'

test('Hand off ticks only what is there, and reports nothing about what is not', async ({
  page,
}) => {
  await newProject(page)
  await typeInCanvas(page, 'A real opening line for the hook, typed by a real keyboard driver.')
  await page.getByRole('button', { name: /Hand off/ }).first().click()
  await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()

  // The report at the head of the page. Before this it opened on six of these at once.
  const report = page.locator('.pb-preflight')
  await expect(report).toBeVisible()
  await expect(report).not.toContainText('is ticked but has nothing written in it')

  // The work that IS there is ticked and pressable.
  await expect(page.locator('#pb-item-script')).toBeChecked()
  await expect(page.locator('#pb-item-script')).toBeEnabled()

  // The work that is NOT there is off, greyed, and says so on its own row — which is
  // where a writer reads it, rather than as a complaint at the top of the page.
  const quoteCards = page.locator('#pb-item-quote-cards')
  await expect(quoteCards).not.toBeChecked()
  await expect(quoteCards).toBeDisabled()
  await expect(page.locator('#pb-item-quote-cards-note')).toHaveText('Nothing in this yet.')

  // The writer's own material is off — unchanged, and the promise this view exists to
  // keep (ADR 0027). It is greyed here for the same reason the deliverables are: a
  // project opened a minute ago has no brief written in it either.
  await expect(page.locator('#pb-item-brief')).not.toBeChecked()
  await expect(page.locator('#pb-item-brief')).toBeDisabled()

  // A hand on a box outranks the default, in a real click, and goes on outranking it.
  await page.locator('#pb-item-script').uncheck()
  await expect(page.locator('#pb-item-script')).not.toBeChecked()
  await page.locator('#pb-item-brief').scrollIntoViewIfNeeded()
  await expect(page.locator('#pb-item-script')).not.toBeChecked()
})
