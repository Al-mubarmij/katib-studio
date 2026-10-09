/**
 * Steps and readings for the checks that the library loads for someone invited to a shared
 * project (roadmap row L13; `research/a-failed-or-dropped-indexeddb-connection.md`), on the share
 * server's stand-in (`shareStandIn.ts`): the invited person's device, their arrival from the
 * project's link through sign-in, and the browser's own storage made to fail the ways the
 * research names. Not a `.spec` file: no assertions here beyond the steps' own.
 *
 * WHAT IS STOOD IN FOR, AND HOW. A browser cannot be asked to drop its database connection or to
 * fail an open, so each is produced in the page before the studio starts (`watchStorage`):
 *  - an open that fails: the first `indexedDB.open` of the studio's database answers with the
 *    error WebKit gives for a lost database server (WebKit bug 273827), then opens work again;
 *  - a dropped connection: every connection the studio holds is closed under it and hears the
 *    `close` event a browser sends when it ends one itself (`dropConnections`);
 *  - a newer studio in another tab: the database opened one version up (`openNewerDatabase`);
 *  - a browser set to keep no site data: `localStorage` throws the `SecurityError` such a browser
 *    gives (`refuseLocalStorageFromNowOn`).
 * Everything else is the browser's own: the records, the read, the versions.
 */
import { expect, type Browser, type BrowserContext, type Page, type TestInfo } from '@playwright/test'
import { SIGN_IN_CODE, STAND_IN_BROWSER, type ShareStandIn } from './shareStandIn'

export const DESK = { width: 1280, height: 720 }
export const PHONE = { width: 375, height: 812 }

/** The shared project and the invited person's own, in each language. */
export const WORDS = {
  en: {
    locale: 'en-GB',
    shared: { project: 'Episode 12', document: 'Episode 12 script', heading: 'The cold open', body: 'The river rose at night.' },
    own: { project: 'My own notes', document: 'Notes on Cordoba', heading: 'First notes', body: 'An opening line of my own.' },
  },
  ar: {
    locale: 'ar-SA',
    shared: { project: 'الحلقة ١٢', document: 'نص الحلقة ١٢', heading: 'الافتتاحية', body: 'ارتفع النهر في الليل.' },
    own: { project: 'ملاحظاتي', document: 'ملاحظات عن قرطبة', heading: 'ملاحظات أولى', body: 'هذه فقرة من كتابتي.' },
  },
} as const
export type Language = keyof typeof WORDS

/** The studio's two sentences for a library or a project list it could not read. */
export const COULD_NOT_LOAD = /could not be loaded/
/** What the studio writes to the console when the library could not be read. */
export const NOT_READ = 'The library could not be read'

declare global {
  interface Window {
    /** Every `console.error` of this page, each argument in words. */
    __said: string[]
    /** Every connection this page opened to an IndexedDB database. */
    __connections: IDBDatabase[]
  }
}

/**
 * Before the studio starts, on every load of the page: keeps what the studio writes to the
 * console's error line, keeps each database connection it opens, and, as `sessionStorage` says,
 * fails the next opens of the studio's database (`l13.failOpens`, how many) and refuses
 * `localStorage` (`l13.refuseLocalStorage`).
 */
export async function watchStorage(context: BrowserContext): Promise<void> {
  await context.addInitScript(() => {
    window.__said = []
    window.__connections = []
    const say = console.error.bind(console)
    console.error = (...args: unknown[]) => {
      window.__said.push(args.map((arg) => (arg instanceof Error || arg instanceof DOMException ? `${arg.name}: ${arg.message}` : String(arg))).join(' '))
      say(...args)
    }
    let refused = false
    try {
      refused = sessionStorage.getItem('l13.refuseLocalStorage') !== null
    } catch {
      refused = false
    }
    if (refused) {
      Object.defineProperty(window, 'localStorage', {
        configurable: true,
        get() {
          throw new DOMException('The operation is insecure.', 'SecurityError')
        },
      })
    }
    // eslint-disable-next-line @typescript-eslint/unbound-method -- invoked immediately via .call below
    const open = IDBFactory.prototype.open
    IDBFactory.prototype.open = function (name: string, version?: number): IDBOpenDBRequest {
      let left = 0
      try {
        left = Number(sessionStorage.getItem('l13.failOpens') ?? '0')
      } catch {
        left = 0
      }
      if (name === 'katib-studio' && left > 0) {
        sessionStorage.setItem('l13.failOpens', String(left - 1))
        // A request that fails as WebKit's does when its database server is gone.
        const failed = Object.create(IDBOpenDBRequest.prototype) as IDBOpenDBRequest
        const events = new EventTarget()
        Object.defineProperty(failed, 'addEventListener', { value: events.addEventListener.bind(events) })
        Object.defineProperty(failed, 'removeEventListener', { value: events.removeEventListener.bind(events) })
        Object.defineProperty(failed, 'error', { value: new DOMException('Connection to Indexed Database server lost. Refresh the page to try again', 'UnknownError') })
        setTimeout(() => events.dispatchEvent(new Event('error')), 0)
        return failed
      }
      const request = version === undefined ? open.call(this, name) : open.call(this, name, version)
      request.addEventListener('success', () => window.__connections.push(request.result))
      return request
    }
  })
}

/** What the page wrote to the console's error line. */
export function said(page: Page): Promise<string[]> {
  return page.evaluate(() => window.__said)
}

/** The next `count` opens of the studio's database fail, on this page and after a reload. */
export async function failNextOpens(page: Page, count: number): Promise<void> {
  await page.evaluate((left) => sessionStorage.setItem('l13.failOpens', String(left)), count)
}

/** The browser ends every database connection this page holds, as Safari sometimes does
 *  (idb-keyval's own note; WebKit bug 273827): each closes, and hears `close`. How many it ended. */
export function dropConnections(page: Page): Promise<number> {
  return page.evaluate(() => {
    const held = window.__connections.splice(0)
    for (const connection of held) {
      connection.close()
      connection.dispatchEvent(new Event('close'))
    }
    return held.length
  })
}

/** Another tab's newer studio: the studio's database opened one version above `version`, then
 *  closed. Answers `blocked` when a connection that would not close kept it from opening. */
export function openNewerDatabase(page: Page, version: number): Promise<'opened' | 'blocked'> {
  return page.evaluate(
    (next) =>
      new Promise<'opened' | 'blocked'>((resolve, reject) => {
        const opening = indexedDB.open('katib-studio', next)
        const waited = setTimeout(() => resolve('blocked'), 3_000)
        opening.onsuccess = () => {
          clearTimeout(waited)
          opening.result.close()
          resolve('opened')
        }
        opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
      }),
    version + 1,
  )
}

/** One record written into this browser's library as it stands, by its store. */
export function putRecord(page: Page, store: 'documents' | 'projects', record: Record<string, unknown>): Promise<void> {
  return page.evaluate(
    async ({ name, value }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const opening = indexedDB.open('katib-studio')
        opening.onsuccess = () => resolve(opening.result)
        opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
      })
      const tx = db.transaction(name, 'readwrite')
      tx.objectStore(name).put(value)
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve()
        tx.onerror = () => reject(tx.error ?? new Error('the record was not written'))
      })
      db.close()
    },
    { name: store, value: record },
  )
}

/** The ids of the documents this browser's own library holds. */
export function documentIds(page: Page): Promise<string[]> {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const read = db.transaction('documents').objectStore('documents').getAllKeys()
    const keys = await new Promise<IDBValidKey[]>((resolve, reject) => {
      read.onsuccess = () => resolve(read.result)
      read.onerror = () => reject(read.error ?? new Error('the documents were not read'))
    })
    db.close()
    return keys.map(String).sort()
  })
}

/** From the next load of this page on, the browser refuses `localStorage`, as one set to keep no
 *  site data does (a `SecurityError` on every use). Named in `sessionStorage`, which `watchStorage`
 *  reads before the studio starts. */
export async function refuseLocalStorageFromNowOn(page: Page): Promise<void> {
  await page.evaluate(() => sessionStorage.setItem('l13.refuseLocalStorage', 'yes'))
}

/** The invited person's device in the test's own profile: a desk at 1280×720 in the desk's
 *  engines, a phone at 375×812 in the phone profiles. Attached to the stand-in, signed out. */
export async function deviceOf(browser: Browser, server: ShareStandIn, testInfo: TestInfo, language: Language): Promise<{ context: BrowserContext; page: Page }> {
  const phone = testInfo.project.name.startsWith('mobile-')
  const context = await browser.newContext({
    ...(phone ? testInfo.project.use : {}),
    viewport: phone ? PHONE : DESK,
    locale: WORDS[language].locale,
    ...STAND_IN_BROWSER,
  })
  await watchStorage(context)
  await server.attach(context)
  return { context, page: await context.newPage() }
}

/** The Sign in window a link that needs an account opens, with the stand-in's code. */
export async function signInFromTheLink(page: Page, email: string): Promise<void> {
  const window = page.getByRole('dialog', { name: 'Sign in to Katib Studio' })
  await expect(window).toBeVisible({ timeout: 20_000 })
  await window.getByLabel('Email address').fill(email)
  await window.getByRole('button', { name: 'Continue', exact: true }).click()
  const code = window.getByLabel('Enter the code')
  await expect(code).toBeVisible()
  await code.fill(SIGN_IN_CODE)
  await window.getByRole('button', { name: 'Continue', exact: true }).click()
  await expect(window).toBeHidden({ timeout: 20_000 })
}
