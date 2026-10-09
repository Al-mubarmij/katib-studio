/**
 * THE STORAGE DOOR GUARD (T1-8, ADR 0235 §4/§5).
 *
 * The owner ruled that a co-writing guest opens the writer's whole project in the SAME
 * studio, with a browser that keeps nothing when the session ends. That promise only
 * holds if every place the studio touches storage sits behind ONE seam
 * (`shared/persistence/studioStorage.ts`) that a later unit can swap for an in-memory
 * one — a single missed `localStorage.getItem` anywhere else would be a channel a
 * guest's "keeps nothing" promise cannot see past.
 *
 * Two checks, over every non-test `.ts`/`.tsx` file under `apps/studio/src`, parsed
 * with the TypeScript compiler API (not grepped — the same discipline `patterns.test.ts`
 * uses beside this file, for the same reason: a grep matches a comment or a string
 * exactly as readily as real code):
 *
 *  (a) no file outside the door's own implementation names the globals `localStorage`,
 *      `sessionStorage`, `indexedDB`, `navigator.storage`, `showDirectoryPicker`,
 *      `showOpenFilePicker` or `showSaveFilePicker` — every real touch of browser
 *      storage lives inside `shared/persistence/`, nowhere else;
 *  (b) no file outside the door's own implementation imports a VALUE from
 *      `shared/persistence/*` other than the door's own module
 *      (`studioStorage.ts`) or a named, pure (no-I/O) helper — everything else must
 *      come from `storage.<member>.<fn>(...)`, reached through `useStudioStorage()` or
 *      a `storage`/`storage.<member>` parameter, never a top-level import of the store
 *      module itself. A type-only import is always fine (a type carries no runtime
 *      storage access).
 *
 * "The door's own implementation": every file under `shared/persistence/` itself (it
 * cannot avoid naming these globals — it IS the seam), plus two NAMED exceptions, each
 * with its own reason:
 *   - `shared/pwa/registerStudioSw.ts` caches the app's OWN code (the service worker's
 *     precache list, ADR 0113/vite-plugin-pwa) — never the writer's work — so it is not
 *     a project-data storage touch even if a future edit had it name one of these
 *     globals directly.
 *   - A DYNAMIC `import('@/shared/persistence/ktbArchive')` (five call sites in
 *     `features/session/StudioProvider.tsx`, one in `features/session/duplicateProject.ts`)
 *     is allowed by name: ADR 0190 lazy-loads
 *     the whole `.ktb` archive off the startup chunk, a bundle-size concern that
 *     predates and is orthogonal to this door. `ktbArchive.ts` is not one of
 *     `StudioStorage`'s members (T1-8's brief names thirteen; the archive is not among
 *     them) — instead, EVERY store `ktbArchive.ts` itself reads or writes is a REQUIRED
 *     `store`/`opts.store` parameter (`KtbExportStore`/`KtbImportStore`, a slice of
 *     `StudioStorage`), never a default to a real module. A THIRD check below holds
 *     that: `ktbArchive.ts` may not import a VALUE from any sibling store module at
 *     all, so the hole this file used to have (a caller that forgot an option quietly
 *     reaching the real store) cannot reopen without this guard catching it.
 *
 * A FOURTH thing this file does not check, named so it stays a decision rather than an
 * oversight: `ktbArchive.ts`'s File System Access dialogs (`saveKtb`, `pickAndReadKtb`,
 * `writeKtbToDirectory`) are untouched — they are a command-level guest-availability
 * question (grounding part 1 §5), not a storage-door one; T1-10 is where a guest's
 * command set is decided.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import ts from 'typescript'

const HERE = dirname(fileURLToPath(import.meta.url))
// `apps/studio/src/app` -> `apps/studio/src`
const STUDIO_SRC = resolve(HERE, '..')
const DOOR_DIR = join(STUDIO_SRC, 'shared', 'persistence')
const DOOR_MODULE = join(DOOR_DIR, 'studioStorage.ts')
const KTB_ARCHIVE_MODULE = join(DOOR_DIR, 'ktbArchive.ts')
/** Every module `ktbArchive.ts` may not reach by VALUE — the real stores its own
 *  `store`/`opts.store` parameter now stands in for. Named here, as data, so a later
 *  edit that adds one back is exactly the failure this check exists to catch. */
const KTB_ARCHIVE_FORBIDDEN_SIBLINGS = [
  'cutsStore.ts',
  'takesStore.ts',
  'versionsStore.ts',
  'savedLinesStore.ts',
  'trashStore.ts',
  'projectTrashStore.ts',
  'crashBackup.ts',
  'ktbImportJournal.ts',
  'backupFolderStore.ts',
  'indexeddbRepo.ts',
  'localStorageRepo.ts',
  'projectsStore.ts',
  'db.ts',
].map((file) => join(DOOR_DIR, file))
const REGISTER_SW_FILE = join(STUDIO_SRC, 'shared', 'pwa', 'registerStudioSw.ts')

function repoRoot(): string {
  // Vitest runs with `apps/studio` as its root; kept only for parity with the other
  // guards beside this one (`patterns.test.ts`) — unused here since every path this
  // file needs is relative to `STUDIO_SRC`.
  return resolve(process.cwd(), '../..')
}
void repoRoot()

function sourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      out.push(...sourceFiles(full))
      continue
    }
    if (!/\.tsx?$/.test(entry)) continue
    out.push(full)
  }
  return out
}

const isTestFile = (absPath: string): boolean => /\.(test|spec)\.tsx?$/.test(absPath)

/** `@/x` -> `STUDIO_SRC/x`; `./x`/`../x` -> resolved against the importing file;
 *  anything else (a package) -> `null`. Mirrors `guestIsolation.test.tsx`'s own
 *  resolver — the same specifier shapes, the same "not this app's own tree" answer
 *  for a bare package. */
function resolveSpecifier(specifier: string, fromFile: string): string | null {
  if (specifier.endsWith('.css')) return null
  let base: string
  if (specifier.startsWith('@/')) {
    base = join(STUDIO_SRC, specifier.slice(2))
  } else if (specifier.startsWith('.')) {
    base = resolve(dirname(fromFile), specifier)
  } else {
    return null
  }
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx')]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate
  }
  return null
}

/** Every VALUE this store module exports that does no I/O — importable from
 *  anywhere, unchanged, per the brief's step 6. Kept here, as data, with the reason
 *  beside each row, exactly as `patterns.test.ts` keeps its own table. */
const PURE_HELPERS: Record<string, { name: string; reason: string }[]> = {
  [join(DOOR_DIR, 'cutsStore.ts')]: [
    { name: 'makeCut', reason: 'builds a Cut value; mutates nothing, touches no storage' },
    { name: 'previewOf', reason: 'a string transform, no I/O' },
  ],
  [join(DOOR_DIR, 'takesStore.ts')]: [
    { name: 'lostTakesMessage', reason: 'formats a sentence from a count, no I/O' },
  ],
  [join(DOOR_DIR, 'versionsStore.ts')]: [
    { name: 'MAX_VERSIONS_PER_DOC', reason: "the store's own cap per document, a number; no I/O (S-8 keeps a shared document's history within it)" },
  ],
  [join(DOOR_DIR, 'backupFolderStore.ts')]: [
    { name: 'describeAutomaticBackup', reason: 'formats a sentence from already-read facts, no I/O' },
    { name: 'pruneBackupFileNames', reason: 'sorts/slices a filename list, no I/O' },
    { name: 'backupFileNamesForProject', reason: 'filters a filename list, no I/O' },
    { name: 'suggestedBackupFileName', reason: 'a string transform, no I/O' },
  ],
  [join(DOOR_DIR, 'storagePersistence.ts')]: [
    { name: 'storagePersistedSentence', reason: 'formats a sentence from an already-read status, no I/O' },
    { name: 'formatStorageEstimate', reason: 'formats a sentence from an already-read estimate, no I/O' },
    { name: 'approxMB', reason: 'rounds an already-read byte count to MB, no I/O — the phone Backups row\'s own value (P1E)' },
    { name: 'approxGB', reason: 'rounds an already-read byte count to GB (falling back to `approxMB`), no I/O — the phone Backups row\'s own value (P1E)' },
  ],
  [join(DOOR_DIR, 'ktbFileName.ts')]: [
    { name: 'suggestedKtbFileName', reason: 'a string transform, no I/O' },
  ],
  // S-12b: two readings of a device copy already read through the door's `sharedCopies`.
  [join(DOOR_DIR, 'sharedCopiesStore.ts')]: [
    { name: 'holdsUnsentWork', reason: "reads an already-read copy's outbox and steps, no I/O" },
    { name: 'copyName', reason: "reads an already-read copy's listing or record, no I/O" },
  ],
  // L13: what a failed read is, by the name of its error, and the library's row for a record
  // already read. None opens, reads or writes anything.
  [join(DOOR_DIR, 'keptConnection.ts')]: [
    { name: 'isNewerDatabase', reason: "reads an error's name, no I/O" },
    { name: 'isBlockedByAnotherTab', reason: "reads an error's name, no I/O" },
    { name: 'isStorageRefused', reason: "reads an error's name, no I/O" },
  ],
  [join(DOOR_DIR, 'librarySummaries.ts')]: [
    { name: 'readableSummary', reason: 'builds the library row of a document already read, or null; no I/O' },
    { name: 'newestFirst', reason: 'compares two rows already read, no I/O' },
  ],
  [KTB_ARCHIVE_MODULE]: [
    { name: 'suggestedKtbFileName', reason: 're-exported from ktbFileName.ts, no I/O' },
    { name: 'remapImportedDocument', reason: 'a pure, injectable-id re-key of a document tree, no I/O' },
  ],
  // The whole file is pure (types, a validator, shipped defaults, two key-name string
  // constants) — it lives in `shared/persistence/` only because `preferences.ts`
  // (features/, ADR 0002) may not be the one `shared/` reaches up to import from, and
  // the door's `preferences` member needs these to build its real read()/write()
  // (this file's own header explains the move). `features/preferences/preferences.ts`
  // re-exports every one of these so nothing that already imported them moved.
  [join(DOOR_DIR, 'preferencesRecord.ts')]: [
    { name: 'DEFAULT_PREFERENCES', reason: 'a shipped constant, no I/O' },
    { name: 'PREFERENCES_KEY', reason: 'a key-name string constant, no I/O' },
    { name: 'EDITOR_WIDTH_KEY', reason: 'a key-name string constant, no I/O' },
    { name: 'isEditorWidth', reason: 'a type guard, no I/O' },
    { name: 'isTextSize', reason: 'a type guard, no I/O' },
    { name: 'isRightClickChoice', reason: 'a type guard, no I/O' },
    { name: 'isThemeChoice', reason: 'a type guard, no I/O' },
    { name: 'parsePreferences', reason: 'a read-forward validator over already-read values, no I/O' },
  ],
}

const FORBIDDEN_GLOBALS = new Set([
  'localStorage',
  'sessionStorage',
  'indexedDB',
  'showDirectoryPicker',
  'showOpenFilePicker',
  'showSaveFilePicker',
])

interface Violation {
  file: string
  line: number
  message: string
}

/** True when `node` sits where a NAME is declared or bound, never where a VALUE is
 *  read — the shapes that would otherwise false-positive on an unrelated local of the
 *  same name (none exist today; kept so a real one does not become a false alarm). */
function isBindingPosition(node: ts.Identifier): boolean {
  const parent = node.parent
  if (ts.isImportSpecifier(parent) || ts.isExportSpecifier(parent)) return true
  if (ts.isPropertySignature(parent) && parent.name === node) return true
  if (ts.isMethodSignature(parent) && parent.name === node) return true
  if (ts.isPropertyAssignment(parent) && parent.name === node) return true
  if (ts.isEnumMember(parent) && parent.name === node) return true
  if ((ts.isLabeledStatement(parent) || ts.isBreakStatement(parent) || ts.isContinueStatement(parent)) && parent.label === node) {
    return true
  }
  // `foo.localStorage` — a property access on something that is not a known global
  // alias is a field on the app's OWN data, not a reference to the browser global.
  if (ts.isPropertyAccessExpression(parent) && parent.name === node) {
    const objectText = parent.expression.getText()
    return !(objectText === 'window' || objectText === 'globalThis' || objectText === 'self')
  }
  return false
}

function checkGlobals(sourceFile: ts.SourceFile, relPath: string): Violation[] {
  const violations: Violation[] = []
  const visit = (node: ts.Node) => {
    if (ts.isIdentifier(node) && FORBIDDEN_GLOBALS.has(node.text) && !isBindingPosition(node)) {
      const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile))
      violations.push({
        file: relPath,
        line: line + 1,
        message: `names the global \`${node.text}\` directly`,
      })
    }
    if (
      ts.isPropertyAccessExpression(node) &&
      node.name.text === 'storage' &&
      node.expression.getText().endsWith('navigator')
    ) {
      const { line } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile))
      violations.push({ file: relPath, line: line + 1, message: 'names `navigator.storage` directly' })
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  return violations
}

function importedName(element: ts.ImportSpecifier): string {
  return (element.propertyName ?? element.name).text
}

function checkImports(sourceFile: ts.SourceFile, relPath: string, filePath: string): Violation[] {
  const violations: Violation[] = []

  function flagSpecifier(specifierNode: ts.Expression, isTypeOnlyImport: boolean, namedText: string | null) {
    if (!ts.isStringLiteral(specifierNode)) return
    const resolved = resolveSpecifier(specifierNode.text, filePath)
    if (!resolved || !resolved.startsWith(DOOR_DIR + '/')) return
    if (resolved === DOOR_MODULE) return
    if (isTypeOnlyImport) return
    // ADR 0190 — see this file's own header.
    if (resolved === KTB_ARCHIVE_MODULE && namedText === null) return
    const allowed = PURE_HELPERS[resolved] ?? []
    if (namedText !== null && allowed.some((h) => h.name === namedText)) return
    const { line } = sourceFile.getLineAndCharacterOfPosition(specifierNode.getStart(sourceFile))
    const what = namedText ?? '(the whole module)'
    violations.push({
      file: relPath,
      line: line + 1,
      message: `imports \`${what}\` from \`${specifierNode.text}\` — not the door's module (shared/persistence/studioStorage.ts) and not a listed pure helper`,
    })
  }

  const visit = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const clause = node.importClause
      if (!clause) {
        // A bare side-effect import — no bindings to check purity against.
        flagSpecifier(node.moduleSpecifier, false, null)
      } else if (clause.isTypeOnly) {
        // Whole import is `import type ...` — no runtime access at all.
      } else {
        if (clause.name) flagSpecifier(node.moduleSpecifier, false, 'default')
        const bindings = clause.namedBindings
        if (bindings && ts.isNamespaceImport(bindings)) {
          flagSpecifier(node.moduleSpecifier, false, `* as ${bindings.name.text}`)
        } else if (bindings && ts.isNamedImports(bindings)) {
          for (const element of bindings.elements) {
            if (element.isTypeOnly) continue
            flagSpecifier(node.moduleSpecifier, false, importedName(element))
          }
        }
      }
    }
    // Dynamic `import('...')` — the ADR 0190 exception above is the only reason one
    // of these may name a door-adjacent module; anything else is a real value pull.
    if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments.length > 0 &&
      ts.isStringLiteral(node.arguments[0]!)
    ) {
      flagSpecifier(node.arguments[0], false, null)
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  return violations
}

/**
 * The THIRD check the coordinator asked for: `ktbArchive.ts` itself — exempt from the
 * two checks above only because it sits inside the door's own implementation — must
 * import no VALUE from any sibling store module. It may still import their TYPES (the
 * `Cut`/`ImportJournal` shapes its own options carry) and the door's own module
 * (`studioStorage.ts`, for the `StudioStorage` type its `KtbExportStore`/
 * `KtbImportStore` are built from). This is what makes "no default to a store module
 * remains in the file" (T1-8 coordinator review) an executable claim rather than a
 * one-time read of the source.
 */
function checkKtbArchiveHasNoSiblingStoreValueImports(): Violation[] {
  const violations: Violation[] = []
  const text = readFileSync(KTB_ARCHIVE_MODULE, 'utf8')
  const sourceFile = ts.createSourceFile(KTB_ARCHIVE_MODULE, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
  const relPath = KTB_ARCHIVE_MODULE.slice(STUDIO_SRC.length + 1)

  function flag(specifier: ts.StringLiteral, what: string) {
    const { line } = sourceFile.getLineAndCharacterOfPosition(specifier.getStart(sourceFile))
    violations.push({
      file: relPath,
      line: line + 1,
      message: `imports \`${what}\` from \`${specifier.text}\` — a sibling store module, by value; only its own required \`store\`/\`opts.store\` parameter may reach real storage`,
    })
  }

  for (const stmt of sourceFile.statements) {
    if (!ts.isImportDeclaration(stmt) || !ts.isStringLiteral(stmt.moduleSpecifier)) continue
    const resolved = resolveSpecifier(stmt.moduleSpecifier.text, KTB_ARCHIVE_MODULE)
    if (!resolved || !KTB_ARCHIVE_FORBIDDEN_SIBLINGS.includes(resolved)) continue
    const clause = stmt.importClause
    if (!clause || clause.isTypeOnly) continue // no bindings, or `import type ... from` — no value reaches in
    if (clause.name) flag(stmt.moduleSpecifier, 'default')
    const bindings = clause.namedBindings
    if (bindings && ts.isNamespaceImport(bindings)) flag(stmt.moduleSpecifier, `* as ${bindings.name.text}`)
    if (bindings && ts.isNamedImports(bindings)) {
      for (const element of bindings.elements) {
        if (element.isTypeOnly) continue
        flag(stmt.moduleSpecifier, importedName(element))
      }
    }
  }
  return violations
}

function collectViolations(): Violation[] {
  const violations: Violation[] = []
  for (const filePath of sourceFiles(STUDIO_SRC)) {
    if (isTestFile(filePath)) continue
    const relPath = filePath.slice(STUDIO_SRC.length + 1)
    if (filePath.startsWith(DOOR_DIR + '/')) continue // the door's own implementation
    const text = readFileSync(filePath, 'utf8')
    const sourceFile = ts.createSourceFile(filePath, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    if (filePath !== REGISTER_SW_FILE) {
      violations.push(...checkGlobals(sourceFile, relPath))
    }
    violations.push(...checkImports(sourceFile, relPath, filePath))
  }
  return violations
}

function formatViolation(v: Violation): string {
  return (
    `${v.file}:${v.line} ${v.message}\n` +
    `  Every store the studio touches sits behind one door — a guest's "keeps nothing"\n` +
    `  promise (ADR 0235 §5) depends on nothing else reaching storage directly. Route this\n` +
    `  through \`shared/persistence/studioStorage.ts\` (\`useStudioStorage()\` or a\n` +
    `  \`storage\`/\`storage.<member>\` parameter) instead.`
  )
}

describe('the storage door (T1-8, ADR 0235 §4/§5)', () => {
  it('really walked the tree — not an empty or broken resolver', () => {
    const files = sourceFiles(STUDIO_SRC).filter((f) => !isTestFile(f))
    expect(files.length).toBeGreaterThan(100)
    expect(files.some((f) => f.endsWith('main.tsx'))).toBe(true)
    expect(files.some((f) => f.endsWith('StudioProvider.tsx'))).toBe(true)
  })

  it('resolves the door module and the known exceptions to real files', () => {
    expect(existsSync(DOOR_MODULE)).toBe(true)
    expect(existsSync(KTB_ARCHIVE_MODULE)).toBe(true)
    expect(existsSync(REGISTER_SW_FILE)).toBe(true)
  })

  it('no file outside the door names a storage global or imports a store module directly', () => {
    const violations = collectViolations()
    if (violations.length > 0) {
      throw new Error(`${violations.length} storage-door violation(s):\n\n${violations.map(formatViolation).join('\n\n')}`)
    }
    expect(violations).toEqual([])
  })

  it('ktbArchive.ts imports no sibling store module by value — only its own required `store` parameter may reach real storage', () => {
    const violations = checkKtbArchiveHasNoSiblingStoreValueImports()
    if (violations.length > 0) {
      throw new Error(`${violations.length} ktbArchive.ts violation(s):\n\n${violations.map(formatViolation).join('\n\n')}`)
    }
    expect(violations).toEqual([])
  })
})
