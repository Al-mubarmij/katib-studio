import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { TEXT_MARK_KINDS } from '@katib/core'
import { PROJECT_LANGUAGE_CHOICES } from '@katib/packs'
import {
  CONTEXT_MENUS,
  ENTRY_ACT_IDS,
  atMenuCommandIds,
  buildAtMenu,
  buildContextMenu,
  buildSlashMenu,
  buildToolbarOverflowMenu,
  contextMenuCommandIds,
  slashMenuCommandIds,
  toolbarOverflowCommandIds,
} from './contextMenus'
import { resolveCommands, type CommandContext } from './commands'
import { type ContextMenuKind } from '@/pages/editor/ContextMenu'

/**
 * THE PARITY GUARD (N5).
 *
 * The rule the probe set down, and the one that has already been broken once in this
 * product's history: **a context menu is never the ONLY route to a command.** The
 * comment feature shipped reachable mainly by a gesture nobody performed, and the
 * lesson recorded on 2026-08-15 was that an invisible affordance is not an affordance.
 * A right-click menu is invisible until you right-click, so anything that lives only
 * there is worse than not shipped — it looks done.
 *
 * Intent does not enforce that; this file does. Every id named in `contextMenus.ts`
 * must resolve to a real registry command AND that command must carry a menu path,
 * because a menu path is what puts a command in the menu bar and — since the palette
 * lists exactly the commands that have one (`CommandPalette.tsx`) — in the palette too.
 * Adding a context-menu row for something that is not already reachable two other ways
 * fails the build.
 */

/** A context with an editor attached, so editor-only rows resolve rather than vanish. */
function contextWithEditor(): CommandContext {
  const noop = () => {}
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'Script',
    formatLabel: null,
    formatId: null,
    sourceRoleLabel: 'Script',
    dirty: false,
    saving: false,
    canUndo: false,
    canRedo: false,
    formats: [{ id: 'format.long-video', label: 'Video script' }],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'A project',
    // The status bar's language menu is File ▸ Language's rows (ADR 0243 §1).
    languageChoices: PROJECT_LANGUAGE_CHOICES,
    projectLanguageId: 'automatic',
    setProjectLanguage: noop,
    exportEntries: [],
    editor: {
      selectedSection: { id: 's1', title: 'Hook', hasContent: true, reel: false },
      showSections: true,
      showProperties: true,
      showShelf: false,
      hasSavedLayout: false,
      focusLens: false,
      outlineLens: false,
      reelsLens: false,
      prompterLens: false,
      previewLens: false,
      sideBySideLens: false,
      marks: { comments: true, sourceLinks: true, screenNotes: true, shotPassages: true, doNotTranslate: true },
      shotListLabel: 'Shot list',
      setAllMarks: noop,
      toggleMark: noop,
      editorWidth: 'standard',
      setEditorWidth: noop,
      textSize: 'standard',
      setTextSize: noop,
      addSection: noop,
      toggleSections: noop,
      toggleProperties: noop,
      toggleShelf: noop,
      manuscriptOnScreen: true,
      back: { label: 'Library', accessibleName: 'Back to the Library', go: () => {} },
      toggleFocusLens: noop,
      toggleOutlineLens: noop,
      toggleReelsLens: noop,
      togglePrompterLens: noop,
      togglePreviewLens: noop,
      toggleSideBySideLens: noop,
      defaultLayout: noop,
      hidePanels: noop,
      saveLayout: noop,
      restoreLayout: noop,
      rename: noop,
      review: noop,
      versionHistory: noop,
      lockDraft: noop,
      findReplace: noop,
      heldBeatsDeclared: true,
      addHeldBeat: noop,
      canAddComment: true,
      addComment: noop,
      canLinkSourcePassage: true,
      linkSourcePassage: noop,
      readBeside: noop,
      toggleBesidePane: noop,
      besidePaneOpen: false,
      isBeside: () => false,
      addOnScreenText: noop,
      addQuoteCard: noop,
      canAddScreenNote: true,
      addShotRow: noop,
      canAddShotRow: true,
      canPublish: true,
      publish: noop,
      // The project's owner has it, and nobody else (C9-4).
      deleteForGood: noop,
    },
    openNewProjectWindow: noop,
    addDocument: noop,
    save: noop,
    deleteDocument: noop,
    close: noop,
    exportProject: noop,
    backupNow: noop,
    importProject: noop,
    openBackCatalogueImport: noop,
    showDeletedDocuments: noop,
    exportFile: noop,
    addSection: noop,
    removeSection: noop,
    addTake: noop,
    toggleReel: noop,
    promoteShort: noop,
    shortPromotion: null,
    saveLine: noop,
    openPromises: [{ id: 'p1', text: 'A promise' }],
    markPromiseSetup: noop,
    markPromisePayoff: noop,
    keepPromiseFromElsewhere: noop,
    materials: [],
    linkMaterial: noop,
    removeMaterial: noop,
    undo: noop,
    redo: noop,
    openPalette: noop,
    openPreferences: () => {},
    openHelp: () => {},
    openTutorial: () => {},
    openAbout: () => {},
    accountsShown: false,
    openShare: () => {},
  }
}

const KINDS = Object.keys(CONTEXT_MENUS) as ContextMenuKind[]

describe('context menus are accelerators, never the only route', () => {
  it('names only commands that exist in the registry', () => {
    const known = new Set(resolveCommands(contextWithEditor()).map((c) => c.id))
    const unknown = contextMenuCommandIds().filter((id) => !known.has(id))
    expect(unknown).toEqual([])
  })

  it('names only commands that also have a menu-bar home (and so a palette entry)', () => {
    const byId = new Map(resolveCommands(contextWithEditor()).map((c) => [c.id, c]))
    const orphans = contextMenuCommandIds().filter((id) => {
      const command = byId.get(id)
      // No menu path means no menu-bar row, and the palette skips it too — which would
      // make this context menu the only way to reach it.
      return command === undefined || command.menu.length === 0
    })
    expect(orphans).toEqual([])
  })

  it('renders every kind with rows, and never a leading or doubled separator', () => {
    const ctx = contextWithEditor()
    for (const kind of KINDS) {
      const built = buildContextMenu(kind, ctx)
      expect(built.label, `${kind} names what it acts on`).toBeTruthy()
      expect(built.items.length, `${kind} has rows`).toBeGreaterThan(0)
      expect(built.items[0]?.kind, `${kind} does not open with a rule`).not.toBe('separator')
      expect(built.items.at(-1)?.kind, `${kind} does not end with a rule`).not.toBe('separator')
      built.items.forEach((item, i) => {
        if (item.kind === 'separator') {
          expect(built.items[i - 1]?.kind, `${kind} draws no doubled rule`).not.toBe('separator')
        }
      })
    }
  })

  it('carries the SAME label and greyed-out state the menu bar would show, or the words its pattern record gives the row', () => {
    const ctx = contextWithEditor()
    const byId = new Map(resolveCommands(ctx).map((c) => [c.id, c]))
    for (const kind of KINDS) {
      // A row a menu's pattern record words differently (the text menu's "Select all").
      const recordWords = new Map<string, string>()
      for (const row of CONTEXT_MENUS[kind].rows) {
        if (typeof row === 'object' && 'words' in row) recordWords.set(row.id, row.words)
      }
      for (const item of buildContextMenu(kind, ctx).items) {
        if (item.kind !== 'action') continue
        const command = byId.get(item.id)!
        const menuLabel =
          typeof command.label === 'function' ? command.label(ctx) : command.label
        expect(item.label).toBe(recordWords.get(item.id) ?? menuLabel)
        expect(item.disabled).toBe(!(command.enabled?.(ctx) ?? true))
      }
    }
  })

  it('the toolbar overflow (ADR 0136) carries EXACTLY the five selection acts, grouped creation-then-attach', () => {
    const built = buildToolbarOverflowMenu(contextWithEditor())
    expect(built.label).toBe('More actions')
    expect(built.items.map((i) => (i.kind === 'action' ? i.id : i.kind))).toEqual([
      'edit.addOnScreenText',
      'edit.addQuoteCard',
      'edit.addShotRow',
      'separator',
      'edit.addDoNotTranslate',
      'edit.addPronunciation',
    ])
  })

  it('every toolbar-overflow row has a menu-bar home — the overflow is an accelerator, never a route of its own (ADR 0136)', () => {
    const byId = new Map(resolveCommands(contextWithEditor()).map((c) => [c.id, c]))
    for (const id of toolbarOverflowCommandIds()) {
      const command = byId.get(id)
      expect(command, `${id} must resolve in the registry`).toBeTruthy()
      expect(command!.menu.length, `${id} must keep a menu-bar home`).toBeGreaterThan(0)
    }
  })

  it('a greyed toolbar-overflow row carries the registry\'s own reason (disabledSaysWhy)', () => {
    const ctx = contextWithEditor()
    // No selection to act on: the three creation acts and the two attach acts all grey.
    ctx.editor!.canAddScreenNote = false
    ctx.editor!.canAddShotRow = false
    const built = buildToolbarOverflowMenu(ctx)
    const greyed = built.items.filter((i) => i.kind === 'action' && i.disabled)
    expect(greyed.length).toBeGreaterThan(0)
    for (const item of greyed) {
      if (item.kind !== 'action') continue
      expect(item.disabledReason, `${item.id} says why it is greyed`).toBeTruthy()
    }
  })

  /**
   * THE "@" MENU (ADR 0145) — the fourth surface reading the one registry, and the
   * first one a writer reaches without taking their hands off the keys. Its two halves
   * are pinned here for the same reason the toolbar overflow's are: it must stay an
   * ACCELERATOR over rows that already have a menu-bar home, never a route of its own.
   */
  it('holds the document\'s own sources, then the marking acts, in that order', () => {
    const ctx = contextWithEditor()
    ctx.materials = [
      { id: 'm1', title: 'INSAG-7 report' },
      { id: 'm2', title: 'Interview transcript' },
    ]
    const built = buildAtMenu(ctx)
    expect(built.label).toBe('Sources and actions')
    expect(built.items.map((i) => (i.kind === 'action' ? i.id : i.kind))).toEqual([
      'edit.link.m1',
      'edit.link.m2',
      'separator',
      // Add comment leads the acts since ADR 0145 addendum 2 — the order the approved
      // held-"@" screens put it in.
      'edit.addComment',
      'edit.addOnScreenText',
      'edit.addQuoteCard',
      'edit.addShotRow',
      'separator',
      'edit.addDoNotTranslate',
      'edit.addPronunciation',
      'separator',
      'edit.addBreathMark',
    ])
  })

  it('names each source by its own title, so typing part of the name finds it', () => {
    const ctx = contextWithEditor()
    ctx.materials = [{ id: 'm1', title: 'INSAG-7 report' }]
    const labels = buildAtMenu(ctx).items.flatMap((i) => (i.kind === 'action' ? [i.label] : []))
    expect(labels).toContain('INSAG-7 report')
  })

  it('still offers the sources group with no materials — greyed, saying what to do', () => {
    const built = buildAtMenu(contextWithEditor())
    const first = built.items[0]
    expect(first?.kind).toBe('action')
    if (first?.kind !== 'action') return
    expect(first.id).toBe('edit.link.none')
    expect(first.disabled).toBe(true)
    expect(first.disabledReason).toBeTruthy()
  })

  it('every named "@" row keeps a menu-bar home — the menu is an accelerator, never a route of its own', () => {
    const byId = new Map(resolveCommands(contextWithEditor()).map((c) => [c.id, c]))
    for (const id of atMenuCommandIds()) {
      const command = byId.get(id)
      expect(command, `${id} must resolve in the registry`).toBeTruthy()
      expect(command!.menu.length, `${id} must keep a menu-bar home`).toBeGreaterThan(0)
    }
  })

  it('"@" carries Add comment — the first act the approved held-"@" screens name', () => {
    // ADR 0145 addendum 2 (register row 67). The design's own held-"@" list is
    // "Comment · On-screen text · Quote card · Link source · Keep as-is · Pronunciation";
    // five of those already shipped and the sources ARE the link-source half, so the
    // comment is the one row the menu was missing.
    expect(atMenuCommandIds()).toContain('edit.addComment')
    const ids = buildAtMenu(contextWithEditor()).items.flatMap((i) =>
      i.kind === 'action' ? [i.id] : [],
    )
    expect(ids).toContain('edit.addComment')
  })

  it('a greyed "@" row carries the registry\'s own reason (disabledSaysWhy)', () => {
    const ctx = contextWithEditor()
    // No selection to act on: every selection-gated act greys, and each says why.
    ctx.editor!.canAddScreenNote = false
    ctx.editor!.canAddShotRow = false
    ctx.editor!.canAddDoNotTranslate = false
    ctx.editor!.canAddPronunciation = false
    const greyed = buildAtMenu(ctx).items.filter((i) => i.kind === 'action' && i.disabled)
    expect(greyed.length).toBeGreaterThan(0)
    for (const item of greyed) {
      if (item.kind !== 'action') continue
      expect(item.disabledReason, `${item.id} says why it is greyed`).toBeTruthy()
    }
  })

  /**
   * THE "/" MENU (ADR 0145 addendum 2, register row 67) — the fifth surface reading the
   * one registry, and now a CURATED one.
   *
   * It shipped as the whole registry in menu order (addendum 1). The owner's reply was
   * that a directory of everything is not a tool, and Notion's own slash menu — where
   * this trigger comes from — holds only what you can do AT THE CARET: never settings,
   * export, or navigation. So the spec below is the assertion, and the old
   * "every resolvable command is a row" test is gone with the behaviour it pinned.
   */
  it('"/" is the curated at-the-caret spec, in its four groups — not the whole registry', () => {
    const ctx = contextWithEditor()
    const built = buildSlashMenu(ctx)
    expect(built.label).toBe('Commands')
    const actionIds = built.items.flatMap((i) => (i.kind === 'action' ? [i.id] : []))
    expect(actionIds).toEqual(slashMenuCommandIds())
    // Far fewer rows than the registry has: the point of the re-scope.
    expect(actionIds.length).toBeLessThan(resolveCommands(ctx).length)
    // Three rules, one between each pair of the four groups.
    expect(built.items.filter((i) => i.kind === 'separator')).toHaveLength(3)
  })

  it('"/" excludes navigation, File, View and app commands — Notion\'s own scoping rule', () => {
    const ctx = contextWithEditor()
    // Read the BUILT surface, not the spec, so this guards what actually renders.
    const ids = new Set(
      buildSlashMenu(ctx).items.flatMap((i) => (i.kind === 'action' ? [i.id] : [])),
    )
    const byId = new Map(resolveCommands(ctx).map((c) => [c.id, c]))
    for (const id of ids) {
      const top = byId.get(id)?.menu[0]
      expect(top, `${id} must resolve and keep a menu-bar home`).toBeTruthy()
      // Only the three menus whose rows act on the words or the section you are in.
      expect(['Edit', 'Insert', 'Markers'], `${id} sits under ${top}`).toContain(top)
    }
    for (const command of byId.values()) {
      if ((command.menu[0] ?? '') === 'File' || (command.menu[0] ?? '') === 'View') {
        expect(ids.has(command.id), `${command.id} must NOT be a "/" row`).toBe(false)
      }
    }
    // The four groups the design names, each with rows in it.
    expect(ids.has('edit.mark.bold')).toBe(true)
    expect(ids.has('edit.addComment')).toBe(true)
    expect(ids.has('edit.addBreathMark')).toBe(true)
    expect(ids.has('edit.toggleReel')).toBe(true)
    // And the ones it deliberately drops.
    expect(ids.has('edit.undo')).toBe(false)
    expect(ids.has('edit.findReplace')).toBe(false)
    expect(ids.has('file.publish')).toBe(false)
  })

  it('every "/" row keeps a menu-bar home — the trigger is an accelerator, never a route of its own', () => {
    const byId = new Map(resolveCommands(contextWithEditor()).map((c) => [c.id, c]))
    for (const id of slashMenuCommandIds()) {
      const command = byId.get(id)
      expect(command, `${id} must resolve in the registry`).toBeTruthy()
      expect(command!.menu.length, `${id} must keep a menu-bar home`).toBeGreaterThan(0)
    }
  })

  it('a greyed "/" row keeps the registry\'s own reason — the palette\'s drop-disabled rule deliberately does NOT apply', () => {
    const ctx = contextWithEditor()
    ctx.editor!.canAddScreenNote = false
    ctx.editor!.canAddShotRow = false
    const greyed = buildSlashMenu(ctx).items.filter((i) => i.kind === 'action' && i.disabled)
    expect(greyed.length).toBeGreaterThan(0)
    for (const item of greyed) {
      if (item.kind !== 'action') continue
      expect(item.disabledReason, `${item.id} says why it is greyed`).toBeTruthy()
    }
  })
})

/**
 * THE INLINE ENTRY ACTS (unit 2, ADR 0145 addendum 3). The acts Tab can open an inline
 * entry for are DATA — the four the design's part 1.2 names, each an act that carries
 * text of its own. Each must resolve in the one registry, keep a menu-bar home (the
 * standing never-the-only-route rule), and sit in a menu one of the two triggers
 * already draws — the entry is a deeper way THROUGH those menus, never its own route.
 */
describe('the inline entry acts', () => {
  it('every entry act resolves, keeps its menu-bar home, and rides a trigger menu', () => {
    expect(ENTRY_ACT_IDS.length).toBeGreaterThan(0)
    const byId = new Map(resolveCommands(contextWithEditor()).map((c) => [c.id, c]))
    const triggerRows = new Set([...atMenuCommandIds(), ...slashMenuCommandIds()])
    for (const id of ENTRY_ACT_IDS) {
      const command = byId.get(id)
      expect(command, `${id} must resolve in the registry`).toBeTruthy()
      expect(command!.menu.length, `${id} must keep a menu-bar home`).toBeGreaterThan(0)
      expect(triggerRows.has(id), `${id} must sit in the "@" or "/" menu`).toBe(true)
    }
  })

  it('names exactly the four text-carrying acts the design grounds', () => {
    expect([...ENTRY_ACT_IDS].sort()).toEqual([
      'edit.addComment',
      'edit.addHeldBeat',
      'edit.addOnScreenText',
      'edit.addPronunciation',
    ])
  })
})

/**
 * THE TEXT MENU OVER SELECTED WORDS, FROM ITS PATTERN RECORD (ADR 0237 C-4).
 *
 * The record is `reference/patterns/the-text-context-menu.md`. Every row the menu shows
 * is one of its rows, in its order, in its words or its Differences' words; nothing else
 * is in the menu; no row prints a shortcut; a row that cannot act is left out, except
 * Cut, Copy and Paste, which stay greyed with their reason. The acts that used to crowd
 * this menu keep their homes in the menu bar and on the toolbar. `precedents.test.ts`
 * cannot read these words (they are the registry's), so this file checks them against
 * the record itself.
 */
describe('the text menu over selected words, from its pattern record', () => {
  const RECORD = resolve(
    dirname(fileURLToPath(import.meta.url)),
    '../../../../docs/studio/reference/patterns/the-text-context-menu.md',
  )

  /** One column of the table under a `## heading` of the record, cell by cell. */
  function column(heading: string, name: string): string[] {
    const lines = readFileSync(RECORD, 'utf8').split('\n')
    const start = lines.findIndex((line) => line.trim() === `## ${heading}`)
    if (start < 0) return []
    const rows: string[][] = []
    for (const line of lines.slice(start + 1)) {
      if (line.startsWith('## ')) break
      const trimmed = line.trim()
      if (!trimmed.startsWith('|') || /^\|[\s:|-]+\|$/.test(trimmed)) continue
      rows.push(trimmed.replace(/^\||\|$/g, '').split('|').map((cell) => cell.trim()))
    }
    const [head, ...body] = rows
    const at = (head ?? []).map((cell) => cell.toLowerCase().replace(/’/g, "'")).indexOf(name)
    return at < 0 ? [] : body.map((row) => row[at] ?? '')
  }

  /** The record's Words, and its Differences' Studio's words, as written. */
  const recordWords = () =>
    new Set([...column('Elements', 'words'), ...column('Differences', "studio's words")])

  /** Words in hand in one section, a clipboard the menu can read, and a change to undo. */
  function overSelection(): CommandContext {
    const ctx = contextWithEditor()
    ctx.canUndo = true
    ctx.editor!.canFormat = true
    ctx.editor!.hasSelection = true
    ctx.editor!.canPaste = true
    return ctx
  }

  const rowsOf = (ctx: CommandContext) =>
    buildContextMenu('manuscript', ctx).items.map((item) =>
      item.kind === 'action' ? item.label : item.kind,
    )

  it("holds the record's rows, in the record's order, in three groups, and nothing else", () => {
    expect(rowsOf(overSelection())).toEqual([
      // Rows 1-3 and 5-7: Microsoft's primary row. Proofing (row 4) is the browser's.
      'Bold',
      'Italic',
      'Underline',
      'Cut',
      'Copy',
      'Paste',
      'separator',
      // Rows 8-9: the secondary group, in the same list rather than behind "see more".
      'Undo',
      'Select all',
      'separator',
      // Rows 10-11 in the Differences' words.
      'Add comment',
      'Link source passage',
    ])
  })

  it("shows only the record's words: its Elements' Words or its Differences' Studio's words", () => {
    const words = recordWords()
    // The reader found both tables; an empty set would pass nothing, a partial one too little.
    expect(words.has('Select all')).toBe(true)
    expect(words.has('Add comment')).toBe(true)
    for (const label of rowsOf(overSelection()).filter((row) => row !== 'separator')) {
      expect(words.has(label), `"${label}" is not a word of the-text-context-menu.md`).toBe(true)
    }
  })

  it('prints no shortcut on any row, though the menu bar prints them for Bold, Undo and Add comment', () => {
    const ctx = overSelection()
    const byId = new Map(resolveCommands(ctx).map((c) => [c.id, c]))
    // The control: these three carry a real shortcut on their menu-bar rows.
    for (const id of ['edit.mark.bold', 'edit.undo', 'edit.addComment']) {
      expect(byId.get(id)?.shortcut, `${id} has a shortcut in the menu bar`).toBeTruthy()
    }
    const actions = buildContextMenu('manuscript', ctx).items.filter((item) => item.kind === 'action')
    expect(actions.length).toBeGreaterThan(0)
    for (const item of actions) expect(item.shortcut, item.id).toBeUndefined()
  })

  it('leaves out a row that cannot act, and leaves no rule behind it', () => {
    const ctx = overSelection()
    // Nothing to undo (row 8: "shown whenever there is one to reverse").
    ctx.canUndo = false
    // A selection across a section break: a comment and a link need one section.
    ctx.editor!.canAddComment = false
    ctx.editor!.canLinkSourcePassage = false
    expect(rowsOf(ctx)).toEqual(['Bold', 'Italic', 'Underline', 'Cut', 'Copy', 'Paste', 'separator', 'Select all'])
  })

  it('keeps Cut, Copy and Paste greyed with their reason when they cannot act (the Differences, ADR 0236 §2a)', () => {
    const ctx = overSelection()
    ctx.editor!.hasSelection = false
    ctx.editor!.canPaste = false
    const built = buildContextMenu('manuscript', ctx)
    const row = (id: string) => built.items.find((i) => i.kind === 'action' && i.id === id)
    for (const id of ['edit.cut', 'edit.copy']) {
      const item = row(id)
      expect(item?.kind === 'action' ? item.disabled : undefined, id).toBe(true)
      expect(item?.kind === 'action' ? item.disabledReason : undefined, id).toBe('Select some words first.')
    }
    const paste = row('edit.paste')
    expect(paste?.kind === 'action' ? paste.disabled : undefined).toBe(true)
    expect(paste?.kind === 'action' ? paste.disabledReason : undefined).toBeTruthy()
    // No other row is greyed: any other row that cannot act has left the menu.
    const greyed = built.items.flatMap((i) => (i.kind === 'action' && i.disabled ? [i.id] : []))
    expect(greyed).toEqual(['edit.cut', 'edit.copy', 'edit.paste'])
  })

  it("for someone who may only comment, keeps Cut and Paste greyed with the role's reason and leaves out what they cannot do", () => {
    const ctx = overSelection()
    ctx.projectRole = 'commenter'
    expect(rowsOf(ctx)).toEqual(['Cut', 'Copy', 'Paste', 'separator', 'Select all', 'separator', 'Add comment'])
    const cut = buildContextMenu('manuscript', ctx).items.find((i) => i.kind === 'action' && i.id === 'edit.cut')
    expect(cut?.kind === 'action' ? cut.disabledReason : undefined).toBe(
      'You can comment on this project but not change it.',
    )
  })

  it('every act that left the menu is still reachable from the menu bar, most from the toolbar, and all from "@" or "/"', () => {
    const ctx = overSelection()
    const byId = new Map(resolveCommands(ctx).map((c) => [c.id, c]))
    const inMenu = new Set(
      buildContextMenu('manuscript', ctx).items.flatMap((i) => (i.kind === 'action' ? [i.id] : [])),
    )
    // Each act, the menu-bar menu that holds it, and whether the toolbar carries it too:
    // the four marks through the toolbar's formatting controls (every `TEXT_MARK_KINDS`
    // kind, `FormatMarkControls.tsx`), five acts through its trailing buttons
    // (`TOOLBAR_OVERFLOW_ROWS`).
    const LEFT: readonly (readonly [string, string, boolean])[] = [
      ['edit.mark.strikethrough', 'Edit', true],
      ['edit.mark.emphasis', 'Edit', true],
      ['edit.mark.highlight', 'Edit', true],
      ['edit.mark.color', 'Edit', true],
      ['edit.addOnScreenText', 'Insert', true],
      ['edit.addQuoteCard', 'Insert', true],
      ['edit.addShotRow', 'Insert', true],
      ['edit.addDoNotTranslate', 'Insert', true],
      ['edit.addPronunciation', 'Insert', true],
      ['edit.addBreathMark', 'Insert', false],
      ['edit.toggleReel', 'Markers', false],
    ]
    const onToolbar = new Set([
      ...TEXT_MARK_KINDS.map((kind) => `edit.mark.${kind}`),
      ...toolbarOverflowCommandIds(),
    ])
    const inTriggers = new Set([...atMenuCommandIds(), ...slashMenuCommandIds()])
    for (const [id, menu, toolbar] of LEFT) {
      expect(inMenu.has(id), `${id} has left the right-click menu`).toBe(false)
      const command = byId.get(id)
      expect(command, `${id} resolves in the registry`).toBeTruthy()
      expect(command!.menu[0], `${id} keeps its ${menu} menu row`).toBe(menu)
      expect(onToolbar.has(id), `${id} ${toolbar ? 'is' : 'is not'} on the toolbar`).toBe(toolbar)
      expect(inTriggers.has(id), `${id} is in the "@" or "/" menu`).toBe(true)
    }
  })
})

describe('the open type’s own rows on a section (ADR 0238)', () => {
  const start = (label: string, whyDisabled?: string) => ({
    id: `type.section.start.${label}`, label, menu: ['File', 'Start episode'], group: 'start', enabled: () => whyDisabled === undefined, whyDisabled: () => whyDisabled, run: () => {},
  })
  const rowsWith = (typeRows: unknown[]) => {
    const ctx = contextWithEditor()
    return buildContextMenu('tree-section', { ...ctx, contributed: typeRows }).items
  }

  it('come first, each named with the submenu a right-click does not have', () => {
    const items = rowsWith([start('Interview'), start('Solo', 'Select an idea first.')])
    expect(items.slice(0, 3)).toEqual([
      expect.objectContaining({ id: 'type.section.start.Interview', label: 'Start episode: Interview' }),
      expect.objectContaining({ id: 'type.section.start.Solo', disabled: true }),
      expect.objectContaining({ kind: 'separator' }),
    ])
  })

  it('leave nothing behind in a project whose type has none', () => {
    expect(rowsWith([])[0]).toMatchObject({ id: 'edit.addSection' })
  })
})
