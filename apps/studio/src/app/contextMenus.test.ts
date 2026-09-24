import { describe, expect, it } from 'vitest'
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
    projectTypes: [{ id: 'type.long-video', label: 'YouTube video' }],
    formatsAtLimit: [],
    standaloneFormatIds: [],
    repurposeTargets: [],
    newFromScript: () => {},
    projectTitle: 'A project',
    exportEntries: [],
    editor: {
      selectedSection: { id: 's1', title: 'Hook', hasContent: true, reel: false },
      showSections: true,
      showProperties: true,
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
      toggleSkimLens: noop,
      toggleReelsLens: noop,
      togglePrompterLens: noop,
      togglePreviewLens: noop,
      toggleSideBySideLens: noop,
      toggleCoverageLens: noop,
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
      isBesideExpanded: () => false,
      addOnScreenText: noop,
      addQuoteCard: noop,
      canAddScreenNote: true,
      addShotRow: noop,
      canAddShotRow: true,
      canPublish: true,
      publish: noop,
    },
    newProjectOfType: noop,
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

  it('carries the SAME label and greyed-out state the menu bar would show', () => {
    const ctx = contextWithEditor()
    const byId = new Map(resolveCommands(ctx).map((c) => [c.id, c]))
    for (const kind of KINDS) {
      for (const item of buildContextMenu(kind, ctx).items) {
        if (item.kind !== 'action') continue
        const command = byId.get(item.id)!
        const menuLabel =
          typeof command.label === 'function' ? command.label(ctx) : command.label
        expect(item.label).toBe(menuLabel)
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

  it('every toolbar-overflow row is also a manuscript right-click row AND has a menu-bar home — the overflow is an accelerator, never a route of its own (ADR 0136)', () => {
    const manuscriptIds = new Set(
      CONTEXT_MENUS.manuscript.rows.filter((row): row is string => typeof row === 'string'),
    )
    const byId = new Map(resolveCommands(contextWithEditor()).map((c) => [c.id, c]))
    for (const id of toolbarOverflowCommandIds()) {
      expect(manuscriptIds.has(id), `${id} must be one of the manuscript menu's own rows`).toBe(true)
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

  it('offers the selection commands D2 names, in that order, ahead of the seven formatting/delivery marks (F5 + ADR 0035 addendum, ADR 0025 addendum, ADR 0072, ADR 0073, ADR 0091) — with Cut, Copy, Paste, Undo and Select all now first (ADR 0237, the-text-context-menu.md)', () => {
    const built = buildContextMenu('manuscript', contextWithEditor())
    expect(built.items.filter((i) => i.kind === 'action').map((i) => i.id)).toEqual([
      'edit.cut',
      'edit.copy',
      'edit.paste',
      'edit.undo',
      'edit.selectAll',
      'edit.mark.bold',
      'edit.mark.italic',
      'edit.mark.underline',
      'edit.mark.strikethrough',
      'edit.mark.emphasis',
      'edit.mark.highlight',
      'edit.mark.color',
      'edit.addOnScreenText',
      'edit.addQuoteCard',
      'edit.addShotRow',
      'edit.toggleReel',
      'edit.addComment',
      'edit.linkSourcePassage',
      // Keep as-is (do not translate) attaches to the selection without changing it (LEX-037).
      'edit.addDoNotTranslate',
      // A pronunciation guide likewise attaches to the selected word without changing it (ADR 0073).
      'edit.addPronunciation',
      // A breath mark is a POINT (ADR 0091 piece 2) — placed at the selection's end.
      'edit.addBreathMark',
    ])
  })

  it('Cut, Copy, Paste, Undo and Select all print NO shortcut here (Apple\'s own rule the record quotes: "Show keyboard shortcuts in your app\'s main menus, not in context menus") even though Undo carries a real ⌘Z on its own Edit-menu row', () => {
    const built = buildContextMenu('manuscript', contextWithEditor())
    for (const id of ['edit.cut', 'edit.copy', 'edit.paste', 'edit.undo', 'edit.selectAll']) {
      const item = built.items.find((i) => i.kind === 'action' && i.id === id)
      expect(item?.kind === 'action' ? item.shortcut : 'missing', id).toBeUndefined()
    }
  })

  it('carries the record\'s own words: "Cut", "Copy", "Paste", "Select All" — capitalised as the Edit menu\'s own record states it, since one command carries one label across every surface (the-text-context-menu.md\'s own "Select all" is the one word this unit could not also show — see the report)', () => {
    const ctx = contextWithEditor()
    const built = buildContextMenu('manuscript', ctx)
    const labelOf = (id: string) => built.items.find((i) => i.kind === 'action' && i.id === id)
    expect((labelOf('edit.cut') as { label: string }).label).toBe('Cut')
    expect((labelOf('edit.copy') as { label: string }).label).toBe('Copy')
    expect((labelOf('edit.paste') as { label: string }).label).toBe('Paste')
    expect((labelOf('edit.selectAll') as { label: string }).label).toBe('Select All')
  })

  it('Cut, Copy and Paste grey with their own reason inside this menu too (ADR 0236 §2a), through the SAME registry the Edit menu reads', () => {
    const ctx = contextWithEditor()
    ctx.editor!.hasSelection = false
    ctx.editor!.canPaste = false
    const built = buildContextMenu('manuscript', ctx)
    for (const id of ['edit.cut', 'edit.copy']) {
      const item = built.items.find((i) => i.kind === 'action' && i.id === id)
      expect(item?.kind === 'action' ? item.disabled : undefined, id).toBe(true)
      expect(item?.kind === 'action' ? item.disabledReason : undefined, id).toBe('Select some words first.')
    }
    const paste = built.items.find((i) => i.kind === 'action' && i.id === 'edit.paste')
    expect(paste?.kind === 'action' ? paste.disabled : undefined).toBe(true)

    ctx.editor!.hasSelection = true
    ctx.editor!.canPaste = true
    const liveBuilt = buildContextMenu('manuscript', ctx)
    for (const id of ['edit.cut', 'edit.copy', 'edit.paste']) {
      const item = liveBuilt.items.find((i) => i.kind === 'action' && i.id === id)
      expect(item?.kind === 'action' ? item.disabled : undefined, id).toBe(false)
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
