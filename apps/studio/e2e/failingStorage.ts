/**
 * Steps for the checks that a failed act says why beside the control it was made with (ADR 0237
 * C-4; `reference/patterns/notices-that-pass.md` step 6): the browser's own storage made to
 * refuse, and a project of two documents written into this browser's library. Not a `.spec`
 * file: no assertions here beyond the steps' own.
 *
 * WHAT IS STOOD IN FOR. A browser cannot be asked to fail one write, so each refusal is made in
 * the page at the moment the act runs, and taken back after it:
 *  - the Cuts tray's own `localStorage` key refuses writes, as a full or blocked storage does
 *    (`QuotaExceededError`): Restore cannot take a Cut out of the tray, and a version's restore
 *    cannot rewrite the tray it has to change;
 *  - the library's database refuses reads (`getAll`, and `getAllKeys` and `get`, by which the
 *    library reads one record at a time when the whole read fails) or writes (`put`), as WebKit's
 *    does when its database server is gone (`UnknownError`; WebKit bug 273827).
 * Everything else is the browser's own.
 */
import { expect, type Page } from '@playwright/test'
import { putRecord } from './libraryLoadHelpers'
import { openLibrary, reloadInLibrary } from './library'

/** The Cuts tray's key (`shared/persistence/cutsStore.ts`). */
const CUTS_KEY = 'katib.cuts.v1'

/** From now on the Cuts tray cannot be written, or, with `false`, it can again. */
export async function refuseCutWrites(page: Page, refuse: boolean): Promise<void> {
  await page.evaluate(
    ({ on, key }) => {
      const held = window as unknown as { __setItem?: Storage['setItem'] }
      // eslint-disable-next-line @typescript-eslint/unbound-method -- kept to be called with its storage below
      held.__setItem ??= Storage.prototype.setItem
      const setItem = held.__setItem
      Storage.prototype.setItem = on
        ? function (this: Storage, name: string, value: string) {
            if (name === key) throw new DOMException('The quota has been exceeded.', 'QuotaExceededError')
            setItem.call(this, name, value)
          }
        : setItem
    },
    { on: refuse, key: CUTS_KEY },
  )
}

/** From now on the library's database refuses its reads or its writes; `null` takes it back. */
export async function refuseDatabase(page: Page, what: 'reads' | 'writes' | null): Promise<void> {
  await page.evaluate((mode) => {
    const held = window as unknown as { __idb?: Pick<IDBObjectStore, 'getAll' | 'getAllKeys' | 'get' | 'put'> }
    const store = IDBObjectStore.prototype
    /* eslint-disable @typescript-eslint/unbound-method -- kept to be put back on the prototype */
    held.__idb ??= { getAll: store.getAll, getAllKeys: store.getAllKeys, get: store.get, put: store.put }
    /* eslint-enable @typescript-eslint/unbound-method */
    const lost = () => {
      throw new DOMException('Connection to Indexed Database server lost. Refresh the page to try again', 'UnknownError')
    }
    Object.assign(store, held.__idb)
    if (mode === 'reads') Object.assign(store, { getAll: lost, getAllKeys: lost, get: lost })
    if (mode === 'writes') store.put = lost
  }, what)
}

/** From now on the browser refuses to write to the clipboard, as it does when it is not allowed. */
export async function refuseClipboard(page: Page): Promise<void> {
  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, 'writeText', {
      configurable: true,
      value: () => Promise.reject(new DOMException('Write permission denied.', 'NotAllowedError')),
    })
  })
}

/** The words of a two-document project, each document carrying the same name and keyword. */
export interface TwoDocuments {
  project: string
  titles: readonly [string, string]
  headings: readonly [string, string]
  /** Each document's one paragraph; both spell `name`. */
  bodies: readonly [string, string]
  /** A name both documents spell, for Names and terms. */
  name: string
  /** A keyword on both documents' first section, for Keywords. */
  keyword: string
}

/**
 * A YouTube video project of two documents written into this browser's library, as the studio
 * keeps them (`indexeddbRepo.ts`, `projectsStore.ts`), then the library read again from a
 * reload. Each document's one section carries `keyword`.
 */
export async function writeTwoDocumentProject(page: Page, words: TwoDocuments): Promise<void> {
  await openLibrary(page)
  await expect(page.locator('body')).not.toBeEmpty()
  const now = new Date().toISOString()
  const ids = ['doc-two-1', 'doc-two-2'] as const
  for (const [index, id] of ids.entries()) {
    await putRecord(page, 'documents', {
      id,
      projectId: 'project-two',
      title: words.titles[index],
      formatId: 'format.long-video',
      status: 'draft',
      sections: [{ id: `${id}-s1`, title: words.headings[index], body: words.bodies[index], threads: [words.keyword] }],
      notes: '',
      materials: [],
      createdAt: now,
      updatedAt: now,
    })
  }
  await putRecord(page, 'projects', {
    id: 'project-two',
    title: words.project,
    createdAt: now,
    updatedAt: now,
    documentIds: [...ids],
    sharedMaterials: [],
    metadata: { projectTypeId: 'project.long-video' },
  })
  await reloadInLibrary(page)
}

/** What the page throws from now on. Safari also counts a refused request as one: the studio's question
 *  to its server, which a local address may not ask, is left out. */
export function whatIsThrown(page: Page): string[] {
  const thrown: string[] = []
  page.on('pageerror', ({ message }) => {
    if (!message.includes('due to access control checks')) thrown.push(message)
  })
  return thrown
}
