/**
 * A CONTROL A ROLE CANNOT USE DOES NOT LIGHT UP UNDER THE POINTER (ADR 0236 §1.8). A viewer's pointer is
 * put on every greyed control the video's surfaces show, and its fill, its edge and its icon's colour stay
 * as they were. In English and Arabic, on the desk; a phone has no pointer to rest.
 */
import { expect, test, type Page } from '@playwright/test'
import { ROLES, videoSeed, type RolesLanguage } from './rolesSeed'
import { ShareStandIn, STAND_IN_BROWSER } from './shareStandIn'

const GREYED = 'button[aria-disabled="true"], select[aria-disabled="true"], input[aria-disabled="true"]'

/** `seen` holds the looks already tried, so that twenty rows of one kind are tried once. */
async function unmoved(page: Page, where: string, seen: Set<string>): Promise<void> {
  const lit: string[] = []
  const face = (element: Element) => [element, ...element.querySelectorAll('svg')].map((part) => {
    const { backgroundColor, borderColor, color } = getComputedStyle(part)
    return `${backgroundColor} | ${borderColor} | ${color}`
  })
  for (const control of await page.locator(GREYED).filter({ visible: true }).all()) {
    if (!(await control.isVisible())) continue
    const look = await control.evaluate((element) => `${element.tagName} ${element.className} in ${element.parentElement?.className ?? ''}`)
    if (seen.has(look)) continue
    await page.mouse.move(2, 2)
    await page.waitForTimeout(220)
    const before = await control.evaluate(face)
    try {
      await control.hover({ timeout: 400 })
    } catch {
      continue
    }
    await page.waitForTimeout(220)
    seen.add(look)
    const after = await control.evaluate(face)
    if (String(before) !== String(after)) lit.push(await control.evaluate((element) => `${element.className} “${element.getAttribute('aria-label') ?? element.textContent ?? ''}”`))
  }
  expect.soft(lit, where).toEqual([])
}

for (const language of ['en', 'ar'] as RolesLanguage[]) {
  test(`no greyed control takes its hover fill, ${language}`, async ({ browser, baseURL }) => {
    test.setTimeout(600_000)
    const server = new ShareStandIn(baseURL)
    const [owner, person] = [server.person('maya'), server.person('omar')]
    const id = await server.createProject(owner, videoSeed(language))
    await server.share(id, owner, person, 'viewer')
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, ...STAND_IN_BROWSER })
    server.signIn(context, person)
    await server.attach(context)
    const page = await context.newPage()
    await page.goto(`/?project=${id}`)
    await expect(page.locator('.ProseMirror').first()).toContainText(ROLES[language].sections[1])
    await expect(page.locator('.ed-dock--right [role="tabpanel"]')).toBeVisible()
    const seen = new Set<string>()
    await unmoved(page, 'the script and the Inspector', seen)
    const row = (label: string) => page.getByRole('treeitem').filter({ has: page.locator('.pt-label', { hasText: new RegExp(`^${label}$`) }) }).first()
    for (const view of ['Packaging', 'Brief', 'Keywords', 'Names and terms']) {
      await row(view).click()
      await page.waitForTimeout(500)
      await unmoved(page, view, seen)
    }
    expect(seen.size).toBeGreaterThan(10)
    server.close()
    await context.close()
  })
}
