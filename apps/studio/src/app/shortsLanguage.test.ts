import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import ts from 'typescript'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import { buildMenus, commandLabel, resolveCommands, type CommandContext } from './commands'

/**
 * THE SHORT-LANGUAGE GUARD (D5; ADR 0030).
 *
 * One word for one thing. A writer marks a moment and then has to find it again, and
 * for a whole phase the marking surfaces said "Reel" while the tree, the deliverable
 * and the export all said "Short" — the split QA finding 13 documented in detail. It
 * was decided on 2026-08-16, only partly executed, and drifted for a phase because
 * nothing enforced it.
 *
 * So this is the enforcement, and it is deliberately not a grep. A grep cannot tell a
 * writer-facing sentence from `section.reel`, `edit.toggleReel` or `ed-reel-chip`, all
 * of which are ids that MUST NOT change — every document on disk carries `reel`, and
 * ADR 0030's rename is label-only. Instead the sources are PARSED, and only the nodes
 * a writer can actually read are examined:
 *
 *   · string literals and template literals (menu labels, aria-labels, empty states)
 *   · JSX text (the words between the tags)
 *
 * Identifiers, property names, import paths and comments are left alone, because none
 * of them reaches a writer. What remains is checked for `reel`/`reels` as a WORD, and
 * the technical literals that legitimately hold it are named one by one below. That
 * list is the point: a new writer-facing "Reel" cannot appear without somebody adding
 * it to a list that says, in writing, what each entry is for.
 *
 * The registry is checked separately, because a command label is COMPUTED — a function
 * of the context — so no amount of source scanning would see the string a writer reads
 * in the Edit menu.
 */

const BANNED = /\breels?\b/i

/**
 * WHOLE literals that legitimately are the word, every one an id ADR 0030 keeps: the
 * registry's stable command and lens identities, the timeline lane and the section
 * field itself, and the archive-field path a `.ktb` validation error names (which must
 * match the STORED field, not the writer's word for it).
 */
const TECHNICAL_LITERALS = new Set<string>([
  'edit.toggleReel',
  'view.lens.reels',
  'reels',
  'reel',
  '.reel',
])

/**
 * CLASS NAMES that carry the word, checked token by token so a `className` holding
 * three classes does not need every combination listed. Each is a selector in
 * `clips.css`, which keeps the `reel` id exactly as the ADR says it should.
 */
const TECHNICAL_CLASSES = new Set<string>([
  'ed-reel-chip',
  'ed-reel-val',
  'ed-reel-state',
  'ed-reel-toggle',
  'ed-reels',
  'ed-reels-head',
  'ed-reels-readout',
  'ed-reels-clip',
  'ed-reels-heading',
  'ed-reels-title',
  'ed-reels-clock',
  'ed-reels-open',
  'ed-reels-body',
  'ed-reels-none',
])

/**
 * Is this literal technical rather than something a writer reads?
 *
 * Whole-literal ids first, then the token rule: a `className` is technical when every
 * one of its words that trips the ban is a known class. That is deliberately strict —
 * "Mark for reel" tokenises to a bare `reel`, which is NOT a class, so it fails, while
 * `"w-value ed-insp-val ed-reel-val"` passes on its one offending token.
 */
function isTechnical(value: string): boolean {
  const trimmed = value.trim()
  if (TECHNICAL_LITERALS.has(trimmed)) return true
  const offending = trimmed.split(/\s+/).filter((word) => BANNED.test(word))
  return offending.length > 0 && offending.every((word) => TECHNICAL_CLASSES.has(word))
}

/** The trees whose writer-facing words this guard covers. */
const ROOTS = ['apps/studio/src', 'packages/core/src', 'packages/packs/src', 'packages/ui/src']

function repoRoot(): string {
  // Vitest runs with `apps/studio` as its root; the repo is two levels up.
  return resolve(process.cwd(), '../..')
}

function sourceFiles(dir: string): string[] {
  const out: string[] = []
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    if (statSync(full).isDirectory()) {
      out.push(...sourceFiles(full))
      continue
    }
    if (!/\.tsx?$/.test(entry)) continue
    // A test's own words are not writer-facing, and this file names the banned word
    // on purpose.
    if (/\.(test|spec)\.tsx?$/.test(entry)) continue
    out.push(full)
  }
  return out
}

interface Offence {
  file: string
  line: number
  text: string
}

/** Every string, template and JSX-text node in one file — the words, and nothing else. */
function writerFacingStrings(file: string): Offence[] {
  const text = readFileSync(file, 'utf8')
  // The script kind must follow the EXTENSION. Parsing a `.ts` file as TSX reads its
  // generic arrow functions as JSX tags, and everything after the first one is
  // mis-parsed into one enormous "string" — which is exactly how this guard first
  // reported chunks of `ktb.ts`'s source as writer-facing words.
  const source = ts.createSourceFile(
    file,
    text,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  )
  const found: Offence[] = []

  const record = (node: ts.Node, value: string): void => {
    if (!BANNED.test(value)) return
    if (isTechnical(value)) return
    const { line } = source.getLineAndCharacterOfPosition(node.getStart(source))
    found.push({ file, line: line + 1, text: value.trim() })
  }

  const walk = (node: ts.Node): void => {
    // An import path is a module name, never a sentence.
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) return
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      record(node, node.text)
    } else if (ts.isTemplateExpression(node)) {
      // Only the literal chunks — the ${...} holes are values, not words.
      record(node, node.head.text)
      for (const span of node.templateSpans) record(span, span.literal.text)
    } else if (ts.isJsxText(node)) {
      record(node, node.text)
    }
    ts.forEachChild(node, walk)
  }
  walk(source)
  return found
}

describe('one word for a Short (D5; ADR 0030)', () => {
  it('no writer-facing string in the studio says "Reel"', () => {
    const root = repoRoot()
    const offences: Offence[] = []
    for (const relativeRoot of ROOTS) {
      for (const file of sourceFiles(join(root, relativeRoot))) {
        offences.push(...writerFacingStrings(file))
      }
    }
    // The failure names the file, the line and the exact words, so the fix is obvious
    // and nobody has to re-derive what tripped it.
    expect(
      offences.map((o) => `${relative(root, o.file)}:${o.line} — ${JSON.stringify(o.text)}`),
    ).toEqual([])
  })

  it('the guard would actually catch a writer-facing "Reel"', () => {
    // A guard nobody has seen fail is a guard nobody knows works. This proves the two
    // halves of the rule at once: the sentence is caught, and the id beside it is not.
    expect(BANNED.test('Mark for reel')).toBe(true)
    expect(BANNED.test('Reels')).toBe(true)
    expect(BANNED.test('Nothing marked for reels yet')).toBe(true)
    expect(BANNED.test('Mark as a Short')).toBe(false)
    // Identifiers survive `\b` on their own, which is why the allowlist is short.
    expect(BANNED.test('toggleReel')).toBe(false)
    expect(BANNED.test('reelSections')).toBe(false)
    expect(BANNED.test('reelRuntimeMinutes')).toBe(false)
    // These do NOT survive it, which is exactly why they are named in the allowlist.
    expect(BANNED.test('ed-reel-chip')).toBe(true)
    expect(BANNED.test('view.lens.reels')).toBe(true)
    // …and the allowlist lets those through while still catching a sentence, including
    // the all-lowercase sentence that most resembles a list of class names.
    expect(isTechnical('w-value ed-insp-val ed-reel-val')).toBe(true)
    expect(isTechnical('ed-reels-none')).toBe(true)
    expect(isTechnical('view.lens.reels')).toBe(true)
    expect(isTechnical('Mark for reel')).toBe(false)
    expect(isTechnical('mark for reel')).toBe(false)
    expect(isTechnical('ed-reel-chip nothing marked for reels yet')).toBe(false)
  })
})

/* ---- the registry, whose labels are computed rather than written ------------- */

function ctx(overrides: Partial<CommandContext> = {}): CommandContext {
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Why Chernobyl Exploded',
    formatLabel: null,
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: [{ id: 'format.long-video', label: 'Video script' }],
    projectTypes: [{ id: 'project.long-video', label: 'Long video' }],
    formatsAtLimit: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'Why Chernobyl Exploded',
    exportEntries: [],
    editor: null,
    newDocument: () => {},
    newProjectOfType: () => {},
    addDocument: () => {},
    save: () => {},
    duplicate: () => {},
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
    materials: [],
    linkMaterial: () => {},
    undo: () => {},
    redo: () => {},
    openPalette: () => {},
    openPreferences: () => {},
    openHelp: () => {},
    openTutorial: () => {},
    ...overrides,
  }
}

/** A selected section, so the dynamic mark label resolves to real words. */
function withSection(marked: boolean, title: string): CommandContext {
  return ctx({
    editor: {
      selectedSection: { id: 's1', title, reel: marked },
      // View ▸ Marks reads this without optional chaining, and the menu is built here.
      marks: { comments: true, sourceLinks: true, screenNotes: true },
    } as unknown as EditorCommandBridge,
  })
}

describe('the command registry speaks the same word', () => {
  it('no command label or menu path says "Reel", in any of its four states', () => {
    const contexts = [
      ctx(),
      withSection(false, ''),
      withSection(false, 'The 2 a.m. test'),
      withSection(true, ''),
      withSection(true, 'The 2 a.m. test'),
    ]
    const said: string[] = []
    for (const context of contexts) {
      for (const command of resolveCommands(context)) {
        said.push(commandLabel(command, context), ...command.menu)
      }
      // The menus too, including the flyout rows under File ▸ Add document — the
      // labels a writer actually reads, after grouping and separators.
      for (const menu of buildMenus(context)) {
        said.push(menu.label)
        for (const item of menu.items) {
          if (item.kind === 'separator') continue
          said.push(item.label)
          if (item.kind === 'submenu') said.push(...item.items.map((row) => row.label))
        }
      }
    }
    expect(said.filter((phrase) => BANNED.test(phrase))).toEqual([])
  })

  it('the mark command names the act in the writer’s word, both ways', () => {
    const label = (context: CommandContext): string => {
      const command = resolveCommands(context).find((c) => c.id === 'edit.toggleReel')
      expect(command).toBeDefined()
      return commandLabel(command!, context)
    }
    expect(label(ctx())).toBe('Mark as a Short')
    expect(label(withSection(false, ''))).toBe('Mark as a Short')
    expect(label(withSection(false, 'The 2 a.m. test'))).toBe('Mark "The 2 a.m. test" as a Short')
    expect(label(withSection(true, ''))).toBe('Remove Short mark')
    expect(label(withSection(true, 'The 2 a.m. test'))).toBe(
      'Remove Short mark from "The 2 a.m. test"',
    )
  })
})
