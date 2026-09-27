/**
 * Steps and readings for the checks of a writer's projects on the account (ADR 0248), on the
 * stand-in server (`shareStandIn.ts`): signing in with a code and out from the account menu,
 * and what this browser keeps of the account's projects. Selectors are the studio's own
 * accessible names. Not a `.spec` file: no assertions here.
 */
import { expect, type Page } from '@playwright/test'
import { isPhone, topBarOf } from './phoneHelpers'
import { SIGN_IN_CODE } from './shareStandIn'

/** What this browser keeps of shared projects: each copy's person and project, the person it
 *  would open as with no connection, and the document last open in each project. */
export interface KeptHere {
  copies: { userId: string; sharedId: string }[]
  people: string[]
  lastDocuments: Record<string, string>
}

/** Reads `katib-shared-copies` without creating it where the studio has not (an `open` with no
 *  version would make an empty database the studio's own upgrade then never runs on). */
export function keptHere(page: Page): Promise<KeptHere> {
  return page.evaluate(async () => {
    let lastDocuments: Record<string, string> = {}
    try {
      lastDocuments = JSON.parse(localStorage.getItem('katib.sharedProjects.lastDocument') ?? '{}') as Record<string, string>
    } catch {
      lastDocuments = {}
    }
    const known = await indexedDB.databases()
    if (!known.some((database) => database.name === 'katib-shared-copies')) return { copies: [], people: [], lastDocuments }
    return new Promise<KeptHere>((resolve, reject) => {
      const opening = indexedDB.open('katib-shared-copies')
      opening.onerror = () => reject(opening.error ?? new Error('katib-shared-copies did not open'))
      opening.onsuccess = () => {
        const db = opening.result
        const stores = ['copies', 'person'].filter((name) => db.objectStoreNames.contains(name))
        if (stores.length < 2) {
          db.close()
          resolve({ copies: [], people: [], lastDocuments })
          return
        }
        const tx = db.transaction(stores)
        const copies = tx.objectStore('copies').getAll()
        const people = tx.objectStore('person').getAll()
        tx.oncomplete = () => {
          db.close()
          resolve({
            copies: (copies.result as { userId: string; sharedId: string }[]).map(({ userId, sharedId }) => ({ userId, sharedId })),
            people: (people.result as { id: string }[]).map(({ id }) => id),
            lastDocuments,
          })
        }
        tx.onerror = () => reject(tx.error ?? new Error('katib-shared-copies could not be read'))
      }
    })
  })
}

/** The names of the projects this browser keeps as the writer's own (`katib-studio`'s
 *  `projects`), the default project aside; a project on the account is not among them. */
export function ownProjects(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    const known = await indexedDB.databases()
    if (!known.some((database) => database.name === 'katib-studio')) return []
    return new Promise<string[]>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
      opening.onsuccess = () => {
        const db = opening.result
        if (!db.objectStoreNames.contains('projects')) {
          db.close()
          resolve([])
          return
        }
        const read = db.transaction('projects').objectStore('projects').getAll()
        read.onsuccess = () => {
          db.close()
          resolve((read.result as { title: string }[]).map(({ title }) => title).sort())
        }
        read.onerror = () => reject(read.error ?? new Error('katib-studio could not be read'))
      }
    })
  })
}

/** The account menu's Sign out (`account-menu.md` row 7). */
export async function signOutFromMenu(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Open user menu' }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
}

/** Sign in with the stand-in's code (`sign-in-with-an-emailed-code.md`). On a phone Sign in
 *  is the Library's own More row, not a standalone button (HIG, "Delay sign-in";
 *  `PhoneLibrary.tsx`); the one way in, either side of that line (ADR 0046). */
export async function signInWithCode(page: Page, email: string): Promise<void> {
  // On a phone, signed out, Sign in is the first row of the Library's More (the phone design's
  // §1.6); from 600 it is the bar's own button.
  if (isPhone(page)) {
    await topBarOf(page).getByRole('button', { name: 'More' }).tap()
    await page.getByRole('menu', { name: 'More' }).getByRole('menuitem', { name: 'Sign in…' }).tap()
  } else {
    await page.getByRole('button', { name: 'Sign in', exact: true }).click()
  }
  const window = page.getByRole('dialog', { name: 'Sign in to Katib Studio' })
  await window.getByLabel('Email address').fill(email)
  await window.getByRole('button', { name: 'Continue', exact: true }).click()
  const code = window.getByLabel('Enter the code')
  await expect(code).toBeVisible()
  await code.fill(SIGN_IN_CODE)
  await window.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(page.getByRole('button', { name: 'Open user menu' })).toBeVisible()
}

/** The projects this device keeps whole for the person, fetched or opened here (ACCT-6): each
 *  copy in `katib-shared-copies` that holds the project, with the change time it was kept at. */
export function keptCopies(page: Page): Promise<{ sharedId: string; keptAt: number | null }[]> {
  return page.evaluate(async () => {
    const known = await indexedDB.databases()
    if (!known.some((database) => database.name === 'katib-shared-copies')) return []
    return new Promise<{ sharedId: string; keptAt: number | null }[]>((resolve, reject) => {
      const opening = indexedDB.open('katib-shared-copies')
      opening.onerror = () => reject(opening.error ?? new Error('katib-shared-copies did not open'))
      opening.onsuccess = () => {
        const db = opening.result
        if (!db.objectStoreNames.contains('copies')) {
          db.close()
          resolve([])
          return
        }
        const read = db.transaction('copies').objectStore('copies').getAll()
        read.onsuccess = () => {
          db.close()
          const rows = read.result as { sharedId: string; snapshot: unknown; keptAt?: number }[]
          resolve(rows.filter((row) => row.snapshot !== null).map((row) => ({ sharedId: row.sharedId, keptAt: row.keptAt ?? null })))
        }
        read.onerror = () => reject(read.error ?? new Error('katib-shared-copies could not be read'))
      }
    })
  })
}

/** Three projects' words, for the checks that keep every project on every device (ACCT-6). */
export const WORDS_ON_EVERY_DEVICE = {
  en: [
    { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'The river rose at night.' },
    { project: 'Episode 13', document: 'Episode 13 script', heading: 'The market', body: 'Prices doubled by noon.' },
    { project: 'Episode 14', document: 'Episode 14 script', heading: 'The border', body: 'Nobody crossed that day.' },
  ],
  ar: [
    { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ارتفع النهر في الليل.' },
    { project: 'الحلقة ١٣', document: 'نص الحلقة ١٣', heading: 'السوق', body: 'تضاعفت الأسعار قبل الظهر.' },
    { project: 'الحلقة ١٤', document: 'نص الحلقة ١٤', heading: 'الحدود', body: 'لم يعبر أحد ذلك اليوم.' },
  ],
} as const
