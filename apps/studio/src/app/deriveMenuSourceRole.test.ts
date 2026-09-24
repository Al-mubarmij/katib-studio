import { readFileSync, readdirSync, type Dirent } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it, vi } from 'vitest'
import { repurposeTargetsFor, sourceRoleLabelFor, type Format } from '@katib/core'
import { defaultSourceRoleLabel, formatFor, listFormats } from '@katib/packs'
import { buildContextMenu } from './contextMenus'
import { buildMenus, deriveSubmenuPath, resolveCommands, type CommandContext } from './commands'

// A guard that reads the whole source tree takes seconds when other work shares the
// machine, and the suite's 5-second limit is for tests of behaviour, not for a walk of
// every file (the inefficiency audit of 2026-09-25, findings 4 and 5). This file alone
// gets a longer limit; no other test's limit changes.
vi.setConfig({ testTimeout: 30_000 })

/**
 * THE DERIVE MENU NAMES THE SOURCE DOCUMENT'S OWN ROLE (ADR 0167).
 *
 * `File ▸ Add document ▸ Add document from Script` had its rows read from pack data since
 * ADR 0038 — one per Format the OPEN document declares it turns into — while the submenu's
 * own LABEL stayed a literal in the command registry, and that literal said "Script". That
 * is the source role of ONE project type. A Campaign writer cutting an email out of the
 * campaign's Message was told they were adding a document from a Script, and every project
 * type after it would have read the same wrong word.
 *
 * The seam is `Format.sourceRoleLabel`: the word a document written in that Format is
 * called while another is cut from it, declared beside `repurposeTargets`, which is the
 * field that says a Format is a source at all. This file guards the three things that can
 * put the literal back:
 *
 *  1. Every Format that declares targets declares the word.
 *  2. The menu, and the document row's right-click menu, both read it.
 *  3. No product source file writes the label out by hand again.
 */

const HERE = dirname(fileURLToPath(import.meta.url))
const STUDIO_SRC = resolve(HERE, '..')
const REPO_ROOT = resolve(STUDIO_SRC, '../../..')

/** A Format with the fields this file needs and nothing else, for the second source. */
function stubFormat(overrides: Partial<Format>): Format {
  return {
    id: 'format.stub',
    family: 'stub',
    label: 'Stub',
    lengthUnit: 'words',
    editorSurface: 'prose',
    structureTemplate: [],
    timelineLanes: [],
    previewLenses: [],
    shipPresets: [],
    repurposeTargets: [],
    methodTags: [],
    ...overrides,
  }
}

/** The same shape `newFromScript.test.ts` uses: the fields these rows actually read. */
function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'The winter campaign',
    formatLabel: 'Video script',
    sourceRoleLabel: 'Script',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: listFormats().map((format) => ({ id: format.id, label: format.label })),
    projectTypes: [],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'A campaign',
    exportEntries: [],
    editor: null,
    newProjectOfType: () => {},
    addDocument: () => {},
    save: () => {},
    deleteDocument: () => {},
    close: () => {},
    exportProject: () => {},
    importProject: () => {},
    openBackCatalogueImport: () => {},
    exportFile: () => {},
    addSection: () => {},
    removeSection: () => {},
    addTake: () => {},
    toggleReel: () => {},
    promoteShort: () => {},
    shortPromotion: null,
    saveLine: () => {},
    openPromises: [],
    markPromiseSetup: () => {},
    markPromisePayoff: () => {},
  keepPromiseFromElsewhere: () => {},
    materials: [],
    linkMaterial: () => {},
    removeMaterial: () => {},
    undo: () => {},
    redo: () => {},
    ...overrides,
  } as CommandContext
}

function ctxWithSource(role: string, targets: readonly { id: string; label: string }[]): CommandContext {
  return ctx({ sourceRoleLabel: role, repurposeTargets: targets })
}

function submenuLabels(ctx: CommandContext): string[] {
  const file = buildMenus(ctx).find((menu) => menu.label === 'File')
  const addDocument = file?.items.find(
    (item) => item.kind === 'submenu' && item.label === 'Add document',
  )
  if (addDocument?.kind !== 'submenu') return []
  return addDocument.items.filter((item) => item.kind === 'submenu').map((item) => item.label)
}

describe('the source role is pack data', () => {
  it('every Format that declares repurpose targets declares what it is called as a source', () => {
    const formats = listFormats()
    const missing = formats
      .filter((format) => repurposeTargetsFor(format, formats).length > 0)
      .filter((format) => format.sourceRoleLabel === undefined)
      .map((format) => format.id)
    // A Format that is derived FROM is a document a writer reads a menu row about, and
    // the row has to call it something. The `?? label` fallback in `sourceRoleLabelFor`
    // exists for a pack this studio did not write; a first-party Format that leans on it
    // would put "Add document from Video script" in the menu, which names the Format
    // where the row means the document.
    expect(missing, `these Formats derive into others but do not say what they are called: ${missing.join(', ')}`).toEqual([])
  })

  it('is the document’s role, not the Format’s label — the two levels ADR 0023 keeps apart', () => {
    const script = formatFor('format.long-video')
    expect(script.label).toBe('Video script')
    expect(sourceRoleLabelFor(script)).toBe('Script')
  })

  it('falls back to the Format’s own label, so a pack that omits it still reads', () => {
    expect(sourceRoleLabelFor(stubFormat({ label: 'Letter' }))).toBe('Letter')
    expect(sourceRoleLabelFor(null)).toBeNull()
  })

  it('names the first offered production’s source document when nothing is open', () => {
    // The library still draws the submenu, greyed (ADR 0013's greyed-never-hidden rule),
    // so it still needs a name. Today that is the YouTube video's Script — the same word
    // the library's File menu has always shown — and it moves with the pack, not with a
    // literal.
    expect(defaultSourceRoleLabel()).toBe('Script')
  })
})

describe('the menu row is named after the open document', () => {
  it('reads "Add document from Script" for a video job, exactly as it always has', () => {
    const context = ctxWithSource('Script', [{ id: 'format.newsletter', label: 'Newsletter' }])
    expect(deriveSubmenuPath(context)).toEqual(['File', 'Add document', 'Add document from Script'])
    expect(submenuLabels(context)).toContain('Add document from Script')
  })

  it('reads "Add document from Message" for a campaign, with no code change', () => {
    // The Campaign project type's source document (ADR 0158). This is the whole defect in
    // one assertion: the same registry, the same rows, a different word, because the word
    // comes from the open document's Format.
    const context = ctxWithSource('Message', [{ id: 'format.article', label: 'Article' }])
    expect(submenuLabels(context)).toContain('Add document from Message')
    expect(submenuLabels(context)).not.toContain('Add document from Script')
  })

  it('the document row’s right-click menu resolves the same path, so it is never empty', () => {
    const context = ctxWithSource('Message', [
      { id: 'format.newsletter', label: 'Newsletter' },
      { id: 'format.article', label: 'Article' },
    ])
    const menu = buildContextMenu('tree-document', context)
    // The derive rows are this menu's FIRST group. The three cull rows below them joined
    // it in ADR 0231 and are asserted where they belong (`liveDocument.test.ts`); what
    // this test is for is that the PATH resolves, which an empty first group would deny.
    expect(
      menu.items
        .filter((item) => item.kind === 'action')
        .map((item) => item.label)
        .slice(0, 2),
    ).toEqual(['Newsletter', 'Article'])
  })

  it('says why a document is made into nothing without naming a script', () => {
    const context = ctx({
      sourceRoleLabel: 'Message',
      repurposeTargets: [],
      formatLabel: 'Newsletter',
    })
    const row = resolveCommands(context).find((command) => command.id === 'file.newFromScript.none')
    expect(row?.whyDisabled?.(context)).toBe('Nothing is made from a Newsletter.')
  })
})

/* ---- the literal cannot come back ------------------------------------------ */

/**
 * Product source only. Tests are excluded: pinning the rendered words is what a test is
 * for, and this file's own assertions above spell both rows out on purpose.
 */
const SCANNED_ROOTS = [
  'apps/studio/src',
  'packages/core/src',
  'packages/packs/src',
  'packages/ui/src',
]

/**
 * The complete, un-interpolated string LITERALS in a source file that begin "Add document
 * from" — the shape that puts a fixed source role into a menu.
 *
 * It reads the file rather than matching it, because a regex cannot tell a literal from
 * the same words quoted inside a comment, and this repository's comments quote menu rows
 * constantly (`commands.ts` alone names the old row five times while explaining it). A
 * comment is history; a literal is a label a writer reads.
 *
 * A template literal that INTERPOLATES is not a hardcoded label — `Add document from
 * ${ctx.sourceRoleLabel}` is the fix, not the defect — so any template holding `${` is
 * skipped. It looks for a string that IS the label, not one that contains the words: a
 * Help paragraph naming the YouTube video project type's own row inside a sentence about
 * that type is correct prose, and a menu label is always the whole string.
 */
function hardcodedLabels(text: string): string[] {
  const found: string[] = []
  let i = 0
  while (i < text.length) {
    const ch = text[i]
    const next = text[i + 1]
    if (ch === '/' && next === '/') {
      const end = text.indexOf('\n', i)
      i = end === -1 ? text.length : end + 1
      continue
    }
    if (ch === '/' && next === '*') {
      const end = text.indexOf('*/', i + 2)
      i = end === -1 ? text.length : end + 2
      continue
    }
    if (ch === "'" || ch === '"' || ch === '`') {
      const quote = ch
      let j = i + 1
      let body = ''
      while (j < text.length) {
        if (text[j] === '\\') {
          body += text.slice(j, j + 2)
          j += 2
          continue
        }
        if (text[j] === quote) break
        body += text[j]
        j += 1
      }
      if (body.startsWith('Add document from') && !body.includes('${')) {
        found.push(`${quote}${body}${quote}`)
      }
      i = j + 1
      continue
    }
    i += 1
  }
  return found
}

function sourceFiles(root: string): string[] {
  const out: string[] = []
  const walk = (dir: string, rel: string): void => {
    let entries: Dirent[]
    try {
      entries = readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const child = join(dir, entry.name)
      const childRel = rel ? `${rel}/${entry.name}` : entry.name
      if (entry.isDirectory()) {
        walk(child, childRel)
        continue
      }
      if (!/\.(ts|tsx)$/.test(entry.name)) continue
      if (/\.test\.tsx?$/.test(entry.name)) continue
      out.push(childRel)
    }
  }
  walk(resolve(REPO_ROOT, root), '')
  return out.map((rel) => `${root}/${rel}`)
}

describe('no surface writes the source role out by hand', () => {
  it('the label is built from pack data everywhere it is drawn', () => {
    const offenders: string[] = []
    for (const root of SCANNED_ROOTS) {
      for (const file of sourceFiles(root)) {
        const text = readFileSync(resolve(REPO_ROOT, file), 'utf8')
        const hits = hardcodedLabels(text)
        if (hits.length === 0) continue
        offenders.push(`${file}: ${hits.join(' · ')}`)
      }
    }
    expect(
      offenders,
      'build the row from `sourceRoleLabel` (deriveSubmenuPath) rather than writing the word in — ADR 0167',
    ).toEqual([])
  })
})
