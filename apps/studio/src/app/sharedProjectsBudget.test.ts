import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

/**
 * THE SHARED PROJECTS' ON-DEMAND CHUNKS, GATED AS ONE FAMILY (S-6a; ADR 0129's 2026-09-05
 * addendum, ADR 0143's precedent). Accounts and shared projects load only for a writer who
 * signs in, so their chunks leave the `every JS chunk` total the way the Word encoder left the
 * always-loaded one: each keeps a row of its own, and one row sums the family. "Excluded is
 * not unwatched", and this file holds it so: every family row names a chunk that really
 * exists, because Vite names a chunk after the module an `import()` reaches (or, for a chunk
 * several of them share, after its first module), so a rename fails HERE instead of leaving a
 * row that measures nothing — the same pin `scriptExportRoutes.test.ts` puts on the Word
 * chunk. And the ProseMirror packages ride in one chunk of their own name, so no vendor chunk
 * is ever counted by the entry row's `index-*` glob.
 */

const HERE = dirname(fileURLToPath(import.meta.url))
const STUDIO = resolve(HERE, '../..')
const REPO = resolve(STUDIO, '../..')

interface Row {
  name: string
  path: string | string[]
  limit: string
}

const budget = JSON.parse(readFileSync(join(STUDIO, '.size-limit.json'), 'utf8')) as Row[]
const row = (name: string): Row | undefined => budget.find((entry) => entry.name === name)
const paths = (entry: Row | undefined): string[] => (entry === undefined ? [] : Array.isArray(entry.path) ? entry.path : [entry.path])

/**
 * Each chunk of the family: its row, its glob, the module the chunk is named after, and the
 * file whose `import()` (or, for the shared chunk, whose import) makes it a chunk at all.
 */
const FAMILY = [
  { row: 'Sign in window chunk (gzip, on demand)', glob: 'dist/assets/SignInWindow-*.js', module: 'apps/studio/src/pages/account/SignInWindow.tsx', importer: 'apps/studio/src/app/AppShell.tsx', reach: "import('@/pages/account/SignInWindow')" },
  { row: 'Account window chunk (gzip, on demand)', glob: 'dist/assets/AccountWindow-*.js', module: 'apps/studio/src/pages/account/AccountWindow.tsx', importer: 'apps/studio/src/app/AppShell.tsx', reach: "import('@/pages/account/AccountWindow')" },
  // The code step, shared by the sign-in window and the account window's change of address
  // (ADR 0237 C-2), so Rollup gives it a chunk named after it.
  { row: 'Code step chunk (gzip, on demand)', glob: 'dist/assets/EmailCodeStep-*.js', module: 'apps/studio/src/pages/account/EmailCodeStep.tsx', importer: 'apps/studio/src/pages/account/SignInWindow.tsx', reach: "import { EmailCodeStep } from './EmailCodeStep'" },
  { row: 'Account client chunk (gzip, on demand)', glob: 'dist/assets/accountClient-*.js', module: 'apps/studio/src/features/account/accountClient.ts', importer: 'apps/studio/src/features/account/react/useAccountState.ts', reach: "import('../accountClient')" },
  { row: 'Share window chunk (gzip, on demand)', glob: 'dist/assets/ShareWindow-*.js', module: 'apps/studio/src/pages/share/ShareWindow.tsx', importer: 'apps/studio/src/app/AppShell.tsx', reach: "import('@/pages/share/ShareWindow')" },
  { row: 'You need access window chunk (gzip, on demand)', glob: 'dist/assets/NoAccessWindow-*.js', module: 'apps/studio/src/pages/share/NoAccessWindow.tsx', importer: 'apps/studio/src/app/AppShell.tsx', reach: "import('@/pages/share/NoAccessWindow')" },
  { row: "A project's deleted documents window chunk (gzip, on demand)", glob: 'dist/assets/DeletedDocumentsWindow-*.js', module: 'apps/studio/src/pages/share/DeletedDocumentsWindow.tsx', importer: 'apps/studio/src/app/AppShell.tsx', reach: "import('@/pages/share/DeletedDocumentsWindow')" },
  { row: 'Move to trash window chunk (gzip, on demand)', glob: 'dist/assets/MoveToTrashWindow-*.js', module: 'apps/studio/src/pages/share/MoveToTrashWindow.tsx', importer: 'apps/studio/src/app/AppShell.tsx', reach: "import('@/pages/share/MoveToTrashWindow')" },
  { row: 'Offline changes windows chunk (gzip, on demand)', glob: 'dist/assets/OfflineChangesWindow-*.js', module: 'apps/studio/src/pages/share/OfflineChangesWindow.tsx', importer: 'apps/studio/src/app/AppShell.tsx', reach: "import('@/pages/share/OfflineChangesWindow')" },
  { row: 'Sharing client chunk (gzip, on demand)', glob: 'dist/assets/sharingClient-*.js', module: 'apps/studio/src/features/sharing/sharingClient.ts', importer: 'apps/studio/src/features/sharing/react/useSharedProjects.ts', reach: "import('../sharingClient')" },
  // The seed of a project moving to the account (ACCT-2), fetched the first time one moves.
  { row: 'First share chunk (gzip, on demand)', glob: 'dist/assets/moveProjectToServer-*.js', module: 'apps/studio/src/features/sharing/moveProjectToServer.ts', importer: 'apps/studio/src/features/sharing/sharedProjectsEngine.ts', reach: "import('./moveProjectToServer')" },
  { row: 'Shared project chunk (gzip, on demand)', glob: 'dist/assets/sharedManuscript-*.js', module: 'apps/studio/src/pages/share/sharedManuscript.ts', importer: 'apps/studio/src/main.tsx', reach: "import('@/pages/share/sharedManuscript')" },
  // The one mover (ACCT-2), loaded once someone signs in.
  { row: 'Moving work to the account chunk (gzip, on demand)', glob: 'dist/assets/moveToAccount-*.js', module: 'apps/studio/src/features/sharing/moveToAccount.ts', importer: 'apps/studio/src/features/sharing/react/useAccountMover.ts', reach: "import('../moveToAccount')" },
  { row: "A project's files to and from the server chunk (gzip, on demand)", glob: 'dist/assets/projectFiles-*.js', module: 'apps/studio/src/features/sharing/projectFiles.ts', importer: 'apps/studio/src/features/sharing/sharedProjectsEngine.ts', reach: "import('./projectFiles')" },
  // The account's export as files (ACCT-8), fetched when "Start export" is pressed.
  { row: "The account's export chunk (gzip, on demand)", glob: 'dist/assets/accountExport-*.js', module: 'apps/studio/src/pages/account/accountExport.ts', importer: 'apps/studio/src/pages/account/AccountWindow.tsx', reach: "import('./accountExport')" },
] as const

describe("the shared projects' on-demand chunks (S-6a)", () => {
  it('each has a row of its own, with a limit, measuring a chunk named after a real module', () => {
    for (const chunk of FAMILY) {
      const entry = row(chunk.row)
      expect(entry, `${chunk.row} is a row`).toBeDefined()
      expect(entry!.path).toBe(chunk.glob)
      expect(entry!.limit, `${chunk.row} has a limit — excluded is not unwatched`).toBeDefined()
      expect(existsSync(join(REPO, chunk.module)), `${chunk.module} is the module ${chunk.glob} is named after`).toBe(true)
      expect(readFileSync(join(REPO, chunk.importer), 'utf8'), `${chunk.importer} reaches ${chunk.module}`).toContain(chunk.reach)
    }
  })

  it('are summed on one row, and left out of the every-chunk total', () => {
    const globs = FAMILY.map((chunk) => chunk.glob)
    const family = row('Shared projects, all on-demand chunks (gzip)')
    expect(family?.limit).toBeDefined()
    // A sum and a set of exclusions, so their order does not matter.
    expect([...paths(family)].sort()).toEqual([...globs].sort())
    const every = paths(row('every JS chunk (gzip)'))
    expect(every[0]).toBe('dist/assets/*.js')
    // The total leaves out other on-demand chunks with rows of their own too (C-4's comment
    // card and box, its Comments tab and Find and replace); `startupChunks.test.ts` holds
    // that each exclusion is measured somewhere.
    for (const glob of globs) expect(every, `${glob} is left out of the total`).toContain(`!${glob}`)
    const writerLoads = paths(row('all JS a writer loads (gzip)'))
    for (const glob of globs) expect(writerLoads, `${glob} is on demand`).not.toContain(glob)
  })

  it('never shares the entry row with a vendor chunk: ProseMirror has a chunk of its own name', () => {
    expect(paths(row('entry JS (gzip)'))).toEqual(['dist/assets/index-*.js'])
    const config = readFileSync(join(STUDIO, 'vite.config.ts'), 'utf8')
    expect(config).toContain('manualChunks(id)')
    expect(config).toContain("return 'prosemirror'")
    // A writer loads it with the editor, so the row for what a writer loads counts it.
    expect(paths(row('all JS a writer loads (gzip)'))).toContain('dist/assets/prosemirror-*.js')
  })
})
