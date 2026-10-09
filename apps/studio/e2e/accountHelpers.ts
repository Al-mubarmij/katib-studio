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

/** The files of a ZIP that compresses nothing (core's `zip.ts`), by name, read off its local
 *  headers: the account's export (ACCT-8). */
export function storedZipFiles(archive: Uint8Array): Map<string, string> {
  const view = new DataView(archive.buffer, archive.byteOffset, archive.byteLength)
  const decoder = new TextDecoder()
  const files = new Map<string, string>()
  let at = 0
  while (at + 30 <= archive.length && view.getUint32(at, true) === 0x04034b50) {
    const size = view.getUint32(at + 18, true)
    const start = at + 30 + view.getUint16(at + 26, true) + view.getUint16(at + 28, true)
    const name = decoder.decode(archive.subarray(at + 30, at + 30 + view.getUint16(at + 26, true)))
    if (!name.endsWith('/')) files.set(name, decoder.decode(archive.subarray(start, start + size)))
    at = start + size
  }
  return files
}

/** Whether this browser's own projects (`katib-studio`) hold `words` in a document. */
export function ownDocumentsHold(page: Page, words: string): Promise<boolean> {
  return page.evaluate(async (line) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const all = await new Promise<unknown[]>((resolve, reject) => {
      const read = db.transaction('documents').objectStore('documents').getAll()
      read.onsuccess = () => resolve(read.result as unknown[])
      read.onerror = () => reject(read.error ?? new Error('katib-studio could not be read'))
    })
    db.close()
    return JSON.stringify(all).includes(line)
  }, words)
}

/** The page goes out of sight, as a tab left or a phone locked does it. */
export async function hideThePage(page: Page): Promise<void> {
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' })
    document.dispatchEvent(new Event('visibilitychange'))
  })
}

/** Whether this browser's copy of a project on the account holds `words`. */
export function copyHolds(page: Page, words: string): Promise<boolean> {
  return page.evaluate(async (line) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-shared-copies')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-shared-copies did not open'))
    })
    const all = await new Promise<unknown[]>((resolve, reject) => {
      const read = db.transaction('copies').objectStore('copies').getAll()
      read.onsuccess = () => resolve(read.result as unknown[])
      read.onerror = () => reject(read.error ?? new Error('katib-shared-copies could not be read'))
    })
    db.close()
    return JSON.stringify(all).includes(line)
  }, words)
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

/** A document of a project seeded in this browser (`seedThisBrowser`). */
export interface HereDocument {
  id: string
  title: string
  heading: string
  body: string
}

/** A project of this browser's own, as the move at sign-in finds it (ACCT-3). */
export interface HereProject {
  id: string
  title: string
  documents: HereDocument[]
  /** A saved version of its first document, named so. */
  named?: string
  /** In this browser's Trash since then (ISO). */
  trashedAt?: string
  /** Its documents already in this browser's Trash, each since `deletedAt`. */
  trashedDocuments?: (HereDocument & { deletedAt: string })[]
}

/**
 * Projects written straight into this browser's stores, as the studio keeps them signed out
 * (`katib-studio`'s `projects` and `documents`, and the saved versions and the Trash in
 * `localStorage`): the seeding idiom, since the studio's own acts would take a check minutes to
 * make ten. The page must have loaded the studio once, so its database exists at its own version;
 * reload after, so the studio reads them.
 */
export async function seedThisBrowser(page: Page, projects: readonly HereProject[]): Promise<void> {
  await page.evaluate(async (seed) => {
    const day = (index: number) => new Date(Date.UTC(2026, 8, 10 + index, 9)).toISOString()
    const documentOf = (projectId: string, document: HereDocument, at: string) => ({
      id: document.id,
      projectId,
      title: document.title,
      formatId: 'format.long-video',
      status: 'draft',
      sections: [{ id: `${document.id}-s1`, title: document.heading, body: document.body }],
      notes: '',
      materials: [],
      createdAt: at,
      updatedAt: at,
    })
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const opening = indexedDB.open('katib-studio')
      opening.onsuccess = () => resolve(opening.result)
      opening.onerror = () => reject(opening.error ?? new Error('katib-studio did not open'))
    })
    const versions: Record<string, unknown[]> = JSON.parse(localStorage.getItem('katib.versions.v1') ?? '{}') as Record<string, unknown[]>
    const trash: Record<string, unknown> = JSON.parse(localStorage.getItem('katib.trash.v1') ?? '{}') as Record<string, unknown>
    const projectTrash: Record<string, unknown> = JSON.parse(localStorage.getItem('katib.projectTrash.v1') ?? '{}') as Record<string, unknown>
    const empty = { cuts: [], takes: { anchors: [], takes: [] } }
    const tx = db.transaction(['projects', 'documents'], 'readwrite')
    seed.forEach((project, index) => {
      const at = day(index)
      const record = {
        id: project.id,
        title: project.title,
        createdAt: at,
        updatedAt: at,
        documentIds: project.documents.map((document) => document.id),
        sharedMaterials: [],
        metadata: { projectTypeId: 'project.long-video', nameChosen: true },
      }
      const documents = project.documents.map((document) => documentOf(project.id, document, at))
      if (project.named && documents[0]) {
        const named = documents[0]
        versions[named.id] = [{ id: `${named.id}-v1`, docId: named.id, label: project.named, createdAt: at, wordCount: named.sections[0]!.body.split(/\s+/).length, note: '', snapshot: named }]
      }
      for (const kept of project.trashedDocuments ?? []) {
        trash[kept.id] = { id: kept.id, deletedAt: kept.deletedAt, state: 'trashed', document: documentOf(project.id, kept, at), versions: [], ...empty }
      }
      if (project.trashedAt) {
        for (const document of documents) trash[document.id] = { id: document.id, deletedAt: project.trashedAt, state: 'trashed', document, versions: versions[document.id] ?? [], ...empty }
        for (const document of documents) delete versions[document.id]
        projectTrash[project.id] = {
          id: project.id,
          deletedAt: project.trashedAt,
          state: 'trashed',
          project: record,
          documentIds: documents.map((document) => document.id),
          keptInTrashIds: (project.trashedDocuments ?? []).map((kept) => kept.id),
        }
        return
      }
      tx.objectStore('projects').put(record)
      for (const document of documents) tx.objectStore('documents').put(document)
    })
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('the projects were not written'))
    })
    db.close()
    localStorage.setItem('katib.versions.v1', JSON.stringify(versions))
    localStorage.setItem('katib.trash.v1', JSON.stringify(trash))
    localStorage.setItem('katib.projectTrash.v1', JSON.stringify(projectTrash))
  }, projects)
}

/** What this browser's Trash still holds of the writer's own: projects and documents. */
export function trashHere(page: Page): Promise<{ projects: string[]; documents: string[] }> {
  return page.evaluate(() => ({
    projects: Object.keys(JSON.parse(localStorage.getItem('katib.projectTrash.v1') ?? '{}') as Record<string, unknown>),
    documents: Object.keys(JSON.parse(localStorage.getItem('katib.trash.v1') ?? '{}') as Record<string, unknown>),
  }))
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
