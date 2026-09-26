import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it, vi } from 'vitest'
import { PROJECT_LANGUAGE_CHOICES } from '@katib/packs'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import type { MenuBarItem, MenuBarMenu } from '@/pages/editor/MenuBar'
import { buildMenus, type CommandContext } from './commands'

// A guard that reads the whole source tree takes seconds when other work shares the
// machine, and the suite's 5-second limit is for tests of behaviour, not for a walk of
// every file (the inefficiency audit of 2026-09-25, findings 4 and 5). This file alone
// gets a longer limit; no other test's limit changes.
vi.setConfig({ testTimeout: 30_000 })

/**
 * THE FILE MENU'S NAMES AND ITS SEPARATORS (F6, C-049's surviving half).
 *
 * C-049 said the File menu had "no structure a writer can scan". Half of that was fixed
 * in N5, when the menu grew nine separator-drawn groups. What survived was two things a
 * separator count cannot see, and both are guarded here rather than left to a reviewer:
 *
 *  1. **Save sat one row from Duplicate**, in the same group. That adjacency has the
 *     best-documented failure in desktop software behind it — OS X 10.7 Lion put
 *     `Duplicate` in the slot `Save As…` had occupied, and 10.8 partly reversed it — and
 *     the corpus's verdict on Apple's eventual fix (one slot toggled by holding Option)
 *     is that it is the WRONG lesson to copy: *separate them, do not stack them*
 *     (`docs/studio/research/menu-ordering-and-command-names.md`). Microsoft's published
 *     standard File menu has no Duplicate in it at all, and fences `Delete` on both sides
 *     with separators wherever it does appear.
 *
 *  2. **Near-identical names.** Three creation submenus stood under two leading verbs for
 *     one idea, and three rows carried the word "Save" in three different senses. The
 *     rules are Microsoft's: carry the distinguishing modifier IN the label (`Insert row
 *     above` / `Insert row below`), give complementary commands complementary names, and
 *     one name means one command across the whole menu bar.
 *
 * These are written as RULES with their exceptions stated as data, in the shape
 * `vocabulary.test.ts` and `patterns.test.ts` already use, because the lesson those two
 * taught is that a guard hard-coded to today's instance cannot notice tomorrow's.
 */

/* ---- one realistic context: a script open, in a studio with real data ------- */

function editorBridge(): EditorCommandBridge {
  return {
    selectedSection: null,
    showSections: false,
    showProperties: false,
    showShelf: false,
    hasSavedLayout: false,
    focusLens: false,
    skimLens: false,
    reelsLens: false,
    prompterLens: false,
    previewLens: false,
    sideBySideLens: false,
    coverageLens: false,
    marks: { comments: true, sourceLinks: true, screenNotes: true, shotPassages: true, doNotTranslate: true },
    shotListLabel: 'Shot list',
    setAllMarks: () => {},
    toggleMark: () => {},
    editorWidth: 'standard',
    setEditorWidth: () => {},
    textSize: 'standard',
    setTextSize: () => {},
    addSection: () => {},
    toggleSections: () => {},
    toggleProperties: () => {},
    toggleShelf: () => {},
    manuscriptOnScreen: true,
    back: { label: 'Library', accessibleName: 'Back to the Library', go: () => {} },
    toggleFocusLens: () => {},
    toggleSkimLens: () => {},
    toggleReelsLens: () => {},
    togglePrompterLens: () => {},
    togglePreviewLens: () => {},
    toggleSideBySideLens: () => {},
    toggleCoverageLens: () => {},
    defaultLayout: () => {},
    hidePanels: () => {},
    saveLayout: () => {},
    restoreLayout: () => {},
    rename: () => {},
    review: () => {},
    versionHistory: () => {},
    lockDraft: () => {},
    findReplace: () => {},
    heldBeatsDeclared: false,
    addHeldBeat: () => {},
    addComment: () => {},
    canAddComment: false,
  } as unknown as EditorCommandBridge
}

/** Every File row a writer can actually meet — the fullest the menu ever gets. */
function fullCtx(): CommandContext {
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Why Chernobyl Exploded',
    formatLabel: 'Video script',
    formatId: null,
    sourceRoleLabel: 'Script',
    dirty: true,
    saving: false,
    canUndo: true,
    canRedo: false,
    formats: [
      { id: 'format.long-video', label: 'Video script' },
      // The one Format whose pack declares from-scratch creation (ADR 0135) — the
      // File menu's collapsed "Add a Short" row comes from this flag, so the fullest
      // menu this file tests carries it.
      { id: 'format.short-video', label: 'Short', standaloneCreation: true },
      { id: 'format.newsletter', label: 'Newsletter' },
    ],
    projectTypes: [{ id: 'project.long-video', label: 'YouTube video' }],
    formatsAtLimit: [],
    // The type's half of the from-scratch declaration (ADR 0207). This file tests the
    // menu's SHAPE, so it offers what its own `formats` list declares.
    standaloneFormatIds: ['format.short-video'],
    repurposeTargets: [{ id: 'format.newsletter', label: 'Newsletter' }],
    newFromScript: () => {},
    projectTitle: 'Why Chernobyl Exploded',
    // File ▸ Language's rows (ADR 0243 §1), so the fullest menu holds them.
    languageChoices: PROJECT_LANGUAGE_CHOICES,
    projectLanguageId: 'automatic',
    setProjectLanguage: () => {},
    exportEntries: [{ id: 'export.markdown', label: 'Markdown', preset: 'export.markdown' }],
    editor: editorBridge(),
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
    openPalette: () => {},
    openPreferences: () => {},
    openHelp: () => {},
    openTutorial: () => {},
    openAbout: () => {},
  } as unknown as CommandContext
}

function fileMenu(ctx: CommandContext = fullCtx()): MenuBarMenu {
  const menu = buildMenus(ctx).find((m) => m.label === 'File')
  if (!menu) throw new Error('the File menu is not in the bar')
  return menu
}

/** The label of a top-level File item, action or submenu. */
function labelOf(item: MenuBarItem): string {
  return item.kind === 'separator' ? '' : item.label
}

/* ---- 1. the rows that must stand alone in their separator group ------------ */

/**
 * A row is fenced when nothing shares its separator group: the item on each side is a
 * separator, or the edge of the menu. Both hazards below are about a MIS-PICK, so what
 * matters is the neighbour, not the group name.
 */
const MUST_STAND_ALONE: { id: string; why: string }[] = [
  {
    id: 'file.save',
    why:
      'Save shared a group with Rename…, Duplicate and Move to ▸ — one greyed row from ' +
      'Duplicate. OS X Lion put Duplicate in the Save As… slot and had to partly reverse ' +
      'it; the lesson is separate them, not stack them.',
  },
  {
    id: 'file.delete',
    why:
      'Delete is the one destructive row in this menu and it shared a group with Close. ' +
      'Microsoft fences Delete on both sides with separators; Apple asks for destructive ' +
      'rows in a group of their own.',
  },
]

describe('the hazardous rows stand alone in their group (C-049)', () => {
  for (const { id, why } of MUST_STAND_ALONE) {
    it(`${id} is fenced — ${why.split('.')[0]}`, () => {
      const items = fileMenu().items
      const at = items.findIndex((item) => item.kind !== 'separator' && item.id === id)
      expect(at, `${id} is not in the File menu`).toBeGreaterThanOrEqual(0)
      const before = items[at - 1]
      const after = items[at + 1]
      expect(before === undefined || before.kind === 'separator', why).toBe(true)
      expect(after === undefined || after.kind === 'separator', why).toBe(true)
    })
  }

  it('in a shared project, the owner\'s Move to trash stands alone, and Delete stays fenced (S-12b)', () => {
    const shared = (projectRole: 'owner' | 'editor' | 'commenter' | 'viewer') =>
      fileMenu({ ...fullCtx(), savesAsItChanges: true, projectRole, moveProjectToTrash: () => {} }).items
    const items = shared('owner')
    for (const id of ['file.trashProject', 'file.delete']) {
      const at = items.findIndex((item) => item.kind !== 'separator' && item.id === id)
      expect(at, `${id} is not in the File menu`).toBeGreaterThanOrEqual(0)
      expect(items[at - 1] === undefined || items[at - 1]!.kind === 'separator', id).toBe(true)
      expect(items[at + 1] === undefined || items[at + 1]!.kind === 'separator', id).toBe(true)
    }
    expect(labelOf(items.find((item) => item.kind !== 'separator' && item.id === 'file.trashProject')!)).toBe('Move to trash')
    // The owner's act alone, as the card's menu gives it; the writer's own project has none.
    for (const role of ['editor', 'commenter', 'viewer'] as const) {
      expect(shared(role).some((item) => item.kind !== 'separator' && item.id === 'file.trashProject'), role).toBe(false)
    }
    expect(fileMenu().items.some((item) => item.kind !== 'separator' && item.id === 'file.trashProject')).toBe(false)
  })

  it('and the cut document-scope acts stay cut — no Duplicate, no Move to, anywhere (ADR 0135)', () => {
    // The Lion-mis-pick guard above used to keep Save AWAY from Duplicate; ADR 0135
    // removed Duplicate (and Move to ▸) outright — the acts, not just the rows — so
    // the pin now is absence: neither id may come back through any menu or generator.
    const ids = buildMenus(fullCtx())
      .flatMap((menu) => menu.items)
      .flatMap((item) =>
        item.kind === 'separator' ? [] : item.kind === 'submenu' ? item.items.map((row) => row.id) : [item.id],
      )
    expect(ids).not.toContain('file.duplicate')
    expect(ids.filter((id) => id.startsWith('file.moveTo'))).toEqual([])
  })
})

/* ---- 2. one leading word, one idea ----------------------------------------- */

/**
 * Microsoft's third naming rule — three or more commands beginning with the same word
 * should become a submenu with that word as its label — used to be one the studio
 * COULD NOT apply to its two document-creation rows, because `Command.menu` only ever
 * carried two segments. ADR 0135's 2026-08-27 addendum (owner register row 31) is that
 * fix: "Add a Short" and "Add document from Script ▸" both moved one level deeper,
 * under a real "Add document ▸" submenu, so at the TOP LEVEL "Add" now heads only that
 * one submenu plus "Add a Project Copy (.ktb)…" — two rows, below the pile-up floor.
 * No exception is needed for "add" any more; this table stays for whatever word piles
 * up next. Where a pile-up remains, it is written down with what closing it would
 * take, never left unstated.
 */
const LEADING_WORD_EXCEPTIONS: Record<string, string> = {}

const leadingWord = (label: string): string => (label.trim().split(/\s+/)[0] ?? '').toLowerCase()

describe('one leading word, one idea (C-049)', () => {
  it('no word heads three or more File rows without a stated reason', () => {
    const counts = new Map<string, string[]>()
    for (const item of fileMenu().items) {
      if (item.kind === 'separator') continue
      const word = leadingWord(labelOf(item))
      counts.set(word, [...(counts.get(word) ?? []), labelOf(item)])
    }
    const pileUps = [...counts.entries()].filter(([word, rows]) => rows.length >= 3 && !(word in LEADING_WORD_EXCEPTIONS))
    expect(
      pileUps.map(([word, rows]) => `"${word}" heads ${rows.length} rows: ${rows.join(' · ')}`),
    ).toEqual([])
  })

  it('every stated exception is still real, so a licence cannot outlive its need', () => {
    // The half `patterns.test.ts` learned to add: an exception that no longer describes
    // anything is a stale licence, and the failure says DELETE THE ROW rather than
    // leaving it to be inherited.
    const counts = new Map<string, number>()
    for (const item of fileMenu().items) {
      if (item.kind === 'separator') continue
      const word = leadingWord(labelOf(item))
      counts.set(word, (counts.get(word) ?? 0) + 1)
    }
    for (const word of Object.keys(LEADING_WORD_EXCEPTIONS)) {
      expect(
        counts.get(word) ?? 0,
        `"${word}" no longer heads three rows — DELETE its row from LEADING_WORD_EXCEPTIONS`,
      ).toBeGreaterThanOrEqual(3)
    }
  })

  it('only one row in File says "Save", and it is the one that saves', () => {
    // The fix this pins: `Save a Project Copy (.ktb)…` wore the word while leaving the
    // document exactly as unsaved as it found it — a row that does not do what it says
    // (ADR 0047), in the shape of the Lion mis-pick.
    //
    // THE SCOPE IS THE FILE MENU, and the reason is a finding this guard produced the
    // first time it ran: `Edit ▸ Save this line` (craft memory) and `View ▸ Save current
    // layout` also begin with the word. Neither is a defect. Microsoft's fourth rule
    // forbids the same NAME in two categories, not the same first word, and both of those
    // carry their object as a modifier in exactly the form rule 1 asks for — they keep a
    // named thing for later, which is what Save means here. What could not stand was two
    // Save-headed rows in ONE menu where only one of them saved.
    const saving: string[] = []
    // Walks every depth, not just one level in — a submenu's own row can now be a
    // FURTHER submenu ("Add document from Script ▸" nested inside "Add document ▸",
    // ADR 0135's 2026-08-27 addendum), and "Save" must not head a row at any depth.
    const walk = (items: MenuBarItem[], trail: string): void => {
      for (const it of items) {
        if (it.kind === 'separator') continue
        const path = trail ? `${trail} ▸ ${it.label}` : it.label
        if (leadingWord(it.label) === 'save') saving.push(path)
        if (it.kind === 'submenu') walk(it.items, path)
      }
    }
    walk(fileMenu().items, '')
    expect(saving).toEqual(['Save'])
  })

  it('the two routes that make a document share one stem, nested under one "Add document ▸" (ADR 0135, 2026-08-27 addendum, owner register row 31)', () => {
    // From scratch or seeded from the script, both put a document into the project you
    // are in, so both lead with Add and differ by their modifiers (rule 1). The leading
    // verbs stay split on purpose: New brings a PROJECT into being, Add puts a document
    // into one. The 2026-08-27 addendum nests BOTH routes under one "Add document ▸"
    // entry point — a plain leaf row ("Add a Short") beside a nested submenu ("Add
    // document from Script ▸"), never merged into one indistinguishable pick (§G13).
    const topItems = fileMenu().items
    const topSubmenus = topItems.filter((item) => item.kind === 'submenu')
    const topLabels = topSubmenus.map((item) => labelOf(item))
    expect(topLabels).toContain('Add document')
    expect(topLabels).toContain('New project')
    // Neither creation row lives at the top level any more — both moved one level in.
    expect(topLabels).not.toContain('Add document from Script')
    expect(topItems.map((item) => labelOf(item))).not.toContain('Add a Short')

    const newProject = topSubmenus.find((item) => labelOf(item) === 'New project')
    expect(
      newProject?.kind === 'submenu' &&
        newProject.items.every((row) => row.kind !== 'separator' && row.id.startsWith('file.newProject.')),
    ).toBe(true)

    const addDocument = topSubmenus.find((item) => labelOf(item) === 'Add document')
    if (addDocument?.kind !== 'submenu') throw new Error('"Add document" is not a submenu')

    const addAShort = addDocument.items.find(
      (item) => item.kind === 'action' && item.label === 'Add a Short',
    )
    expect(addAShort?.kind === 'action' && addAShort.id).toBe('file.addDocument.format.short-video')

    const fromScript = addDocument.items.find((item) => labelOf(item) === 'Add document from Script')
    if (fromScript?.kind !== 'submenu') {
      throw new Error('"Add document from Script" is not nested inside "Add document"')
    }
    expect(
      fromScript.items.every((row) => row.kind !== 'separator' && row.id.startsWith('file.newFromScript.')),
    ).toBe(true)
  })

  it('every declared from-scratch Format is a direct leaf row inside "Add document ▸" (ADR 0135, 2026-08-27 addendum)', () => {
    // Microsoft's own submenu floor ("the submenu would have three or more items")
    // used to govern a DIFFERENT choice: a bare File-menu row (fewer than three
    // declared Formats) versus a further-nested `File ▸ Add document ▸ <formats>`
    // submenu (three or more). Now that every from-scratch row already lives one
    // level inside the "Add document ▸" parent the addendum adds, a SECOND nested
    // "Add document ▸" for the format list would repeat the parent's own label two
    // levels deep — no cited precedent does that — so the generator never re-collapses
    // them: at ANY declared count they are plain leaf rows beside the still-nested
    // "Add document from Script ▸" sibling. Pinned at 0 / 1 / 2 / 3 declared Formats,
    // the way ADR 0135 originally pinned its own (now-retired) collapse.
    const declare = (
      rows: { id: string; label: string; standaloneCreation?: boolean }[],
    ): CommandContext => {
      const base = fullCtx()
      return {
        ...base,
        formats: rows,
        // The type offers whatever these rows declare, so this helper keeps testing the
        // menu's shape rather than ADR 0207's availability rule (`oneScript.test.ts`).
        standaloneFormatIds: rows.filter((row) => row.standaloneCreation === true).map((row) => row.id),
      }
    }
    const addDocumentChildren = (context: CommandContext): MenuBarItem[] => {
      const items = buildMenus(context).find((m) => m.label === 'File')?.items ?? []
      const addDocument = items.find(
        (item) => item.kind === 'submenu' && item.label === 'Add document',
      )
      return addDocument?.kind === 'submenu' ? addDocument.items : []
    }
    const fromScratchLabels = (context: CommandContext): string[] =>
      addDocumentChildren(context)
        .filter((item) => item.kind === 'action' && item.id.startsWith('file.addDocument.'))
        .map((item) => labelOf(item))

    // Zero declared: no from-scratch row at all — a data fact, not a greyed state —
    // but "Add document ▸" still exists, holding its "from Script ▸" sibling alone.
    const none = declare([{ id: 'format.long-video', label: 'Video script' }])
    expect(fromScratchLabels(none)).toEqual([])
    expect(addDocumentChildren(none).map((item) => labelOf(item))).toEqual([
      'Add document from Script',
    ])

    // One declared (today's data): one direct leaf row.
    const one = declare([{ id: 'format.short-video', label: 'Short', standaloneCreation: true }])
    expect(fromScratchLabels(one)).toEqual(['Add a Short'])

    // Two declared: still two direct leaf rows, no further nesting.
    const two = declare([
      { id: 'format.short-video', label: 'Short', standaloneCreation: true },
      { id: 'format.newsletter', label: 'Newsletter', standaloneCreation: true },
    ])
    expect(fromScratchLabels(two)).toEqual(['Add a Short', 'Add a Newsletter'])

    // Three declared: the OLD floor would have regrouped these into a FURTHER-nested
    // submenu. The addendum retires that special case — three (or more) still land as
    // plain leaf rows, and no second "Add document" submenu appears inside the first.
    const three = declare([
      { id: 'format.short-video', label: 'Short', standaloneCreation: true },
      { id: 'format.newsletter', label: 'Newsletter', standaloneCreation: true },
      { id: 'format.thread', label: 'Thread', standaloneCreation: true },
    ])
    expect(fromScratchLabels(three)).toEqual(['Add a Short', 'Add a Newsletter', 'Add a Thread'])
    expect(
      addDocumentChildren(three).some(
        (item) => item.kind === 'submenu' && item.label === 'Add document',
      ),
    ).toBe(false)
  })

  it('the archive pair no longer reads as one sentence with a word swapped', () => {
    const labels = fileMenu().items.map((item) => labelOf(item))
    expect(labels).toContain('Download a copy (.ktb)…')
    expect(labels).toContain('Add a Project Copy (.ktb)…')
    // The two are still one group — the pair belongs together; it is their WORDS that
    // had to stop rhyming.
    const items = fileMenu().items
    const out = items.findIndex(
      (item) => item.kind !== 'separator' && item.id === 'file.exportProject',
    )
    const back = items.findIndex(
      (item) => item.kind !== 'separator' && item.id === 'file.importProject',
    )
    expect(back).toBe(out + 1)
  })

  /**
   * A RENAME MUST REACH EVERY SURFACE THAT NAMES THE ROW — including pack DATA.
   *
   * F6's own acceptance walkthrough found the one place step 7's rename missed: the
   * long-video publish recipe's "Never in the folder" prose still pointed writers at
   * `File ▸ Save a Project Copy`, a row that no longer exists — on the Hand off page,
   * and in the handed-off index file itself. The registry-reading tests above cannot
   * see pack prose, so this sweep reads the pack sources as text (comments stripped,
   * the same technique `theFoldHasACue.test.ts` uses) and fails on any retired menu
   * path. Add a retired label here whenever a writer-facing row is renamed.
   */
  it('no retired menu path survives in pack prose', () => {
    const RETIRED = ['Save a Project Copy', 'New from Script', 'Copy this project to a file', 'Lock draft']
    const root = resolve(process.cwd(), '../../packages/packs/src')
    const strip = (css: string): string => css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    const offenders: string[] = []
    const walk = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const path = join(dir, entry)
        if (statSync(path).isDirectory()) walk(path)
        else if (entry.endsWith('.ts') && !entry.endsWith('.test.ts')) {
          const text = strip(readFileSync(path, 'utf8'))
          for (const retired of RETIRED) {
            if (text.includes(retired)) offenders.push(`${entry}: "${retired}"`)
          }
        }
      }
    }
    walk(root)
    expect(
      offenders,
      `pack prose names a menu row that no longer exists — rename it to the current label:\n` +
        offenders.join('\n'),
    ).toEqual([])
  })
})
