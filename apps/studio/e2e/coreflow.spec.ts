/**
 * The core flow, per engine: new project → a really-typed script → Hand off →
 * "Make the folder" → a REAL download → REAL extraction with macOS's own `ditto`.
 * The studio's zip writer is hand-rolled (packages/core/src/zip.ts) and nothing in the
 * app ever reads a packet back, so the only honest verification of the archive is an
 * independent, real-world extractor — exactly the check the browser-pane harness could
 * never perform (HANDOFF constraint 7; ADR 0126).
 */
import { test, expect } from '@playwright/test'
import { newProject, typeInCanvas } from './helpers'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

test('idea to Hand off: a project, a script, a real ZIP that really extracts', async ({ page }) => {
  await newProject(page)
  await typeInCanvas(page, 'A real opening line for the hook, typed by a real keyboard driver.')
  await expect(page.locator('.ProseMirror').first()).toContainText('real opening line')

  await page.getByRole('button', { name: /Hand off/ }).first().click()
  await expect(page.getByRole('heading', { name: 'Hand off', exact: true, level: 1 })).toBeVisible()

  const downloadPromise = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Make the folder' }).click()
  const download = await downloadPromise
  const dir = mkdtempSync(join(tmpdir(), 'katib-e2e-'))
  const zipPath = join(dir, download.suggestedFilename())
  await download.saveAs(zipPath)

  const outDir = join(dir, 'out')
  execFileSync('/usr/bin/ditto', ['-x', '-k', zipPath, outDir])
  const walk = (d: string): string[] =>
    readdirSync(d, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? walk(join(d, entry.name)) : [join(d, entry.name)],
    )
  const files = walk(outDir)
  expect(files.length).toBeGreaterThan(3)
  expect(files.some((f) => f.endsWith('.html') || f.endsWith('.txt') || f.endsWith('.md'))).toBe(true)
})
