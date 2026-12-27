/**
 * EACH PHONE SCREEN'S MORE, FROM THE ONE REGISTRY (ADR 0247 point 2; the phone design's §1.6
 * and §6.9).
 *
 * A More holds only the commands whose object is on its screen, in the design's order: a row
 * that can never run on a screen or in a type is left out, not dimmed (`the-overflow-menu.md`);
 * a screen's own acts go where its table places them; every More ends with Studio help on the
 * screen's topic. Words, availability and the act stay the registry's; no row prints a desk
 * shortcut; the desk-only families stay on the desk.
 */
import { describe, expect, it, vi } from 'vitest'
import type { MenuBarAction, MenuBarItem, MenuBarSubmenu } from '@/pages/editor/MenuBar'
import { ADD_MATERIAL_ROW } from '@/pages/phone/localActs'
import { HANDOFF_NO_RECIPE_WHY } from '@/shared/commandFacts'
import { buildMenus, commandUnavailableReason, resolveCommands, type CommandContext } from './commands'
import {
  ADD_A_MATERIAL,
  DESK_ONLY,
  LOCAL_ACTS,
  NEVER_IN_THIS_TYPE,
  PHONE_DESTRUCTIVE,
  PHONE_HELP_TOPIC,
  SCOPE_REASONS,
  buildPhoneBarActs,
  buildPhoneLibraryMenu,
  buildPhoneMore,
  buildPhoneProjectMenu,
  phoneSeams,
} from './phoneMenus'

function context(overrides: Partial<CommandContext> = {}): CommandContext {
  const noop = () => {}
  return {
    view: 'editor',
    hasDocument: true,
    documentTitle: 'The Andalus episode',
    formatLabel: 'Video script',
    formatId: 'format.long-video',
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
    projectTitle: 'The Andalus episode',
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
      back: { label: 'Library', accessibleName: 'Back to the Library', go: noop },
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
      addOnScreenText: noop,
      addQuoteCard: noop,
      canAddScreenNote: true,
      addShotRow: noop,
      canAddShotRow: true,
      canPublish: true,
      publish: noop,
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
    openPromises: [],
    markPromiseSetup: noop,
    markPromisePayoff: noop,
    keepPromiseFromElsewhere: noop,
    materials: [],
    linkMaterial: noop,
    removeMaterial: noop,
    undo: noop,
    redo: noop,
    openPalette: noop,
    openPreferences: noop,
    openHelp: noop,
    openTutorial: noop,
    openAbout: noop,
    accountsShown: false,
    openShare: noop,
    ...overrides,
  }
}

const LIBRARY = () =>
  context({ view: 'library', hasDocument: false, documentTitle: null, formatLabel: null, formatId: null, projectTitle: null, editor: null })

/** Every action row, at any depth, with the path of group labels above it. */
function actions(items: readonly MenuBarItem[], path: string[] = []): { path: string[]; row: MenuBarAction }[] {
  return items.flatMap((item) =>
    item.kind === 'action'
      ? [{ path, row: item }]
      : item.kind === 'submenu'
        ? actions(item.items, [...path, item.label])
        : [],
  )
}

const labels = (items: readonly MenuBarItem[]) =>
  items.filter((item) => item.kind !== 'separator').map((item) => item.label)

/** A screen's own act, as a screen hands it in. */
const local = (id: string, label: string, run = vi.fn()): MenuBarAction => ({ kind: 'action', id, label, run })

const groupOf = (items: readonly MenuBarItem[], label: string) =>
  items.find((item): item is MenuBarSubmenu => item.kind === 'submenu' && item.label === label)

/** The rows before the first band, between bands, and after the last: the More's groups. */
function groups(items: readonly MenuBarItem[]): string[][] {
  const out: string[][] = [[]]
  for (const item of items) {
    if (item.kind === 'separator') out.push([])
    else out.at(-1)!.push(item.label)
  }
  return out
}

describe("the Library's More (the phone design's §1.6)", () => {
  it('holds Sign in… (signed out), Preferences, the tutorial, the palette, About and Studio help, in the desk\'s words', () => {
    const more = buildPhoneMore('library', LIBRARY(), [local(LOCAL_ACTS.signIn, 'Sign in…')])
    expect(groups(more)).toEqual([
      ['Sign in…', 'Preferences…'],
      ['Open the tutorial project', 'Command palette'],
      ['About Katib Studio', 'Studio help'],
    ])
  })

  it('leaves the two ways to bring work in to the create button\'s New menu, each with its glyph (§4.1, mock 05b)', () => {
    const more = labels(buildPhoneMore('library', LIBRARY()))
    expect(more).not.toContain('Add a Project Copy (.ktb)…')
    expect(more).not.toContain('Import older writing (.txt, .md, .docx)…')
    const made = buildPhoneLibraryMenu('new', LIBRARY())
    expect(groups(made)).toEqual([['New project…'], ['Add a Project Copy (.ktb)…', 'Import older writing (.txt, .md, .docx)…']])
    expect(actions(made).every(({ row }) => row.icon !== undefined)).toBe(true)
    // The Library's and the Trash's More come through the same door.
    expect(labels(buildPhoneLibraryMenu('library', LIBRARY()))).toEqual(labels(buildPhoneMore('library', LIBRARY())))
  })

  it('has no Sign in… where the screen does not hand it in (signed in)', () => {
    expect(labels(buildPhoneMore('library', LIBRARY()))).not.toContain('Sign in…')
  })

  it('leaves out a row whose scope is an open project, rather than dimming it (Back up now, the document\'s)', () => {
    const ids = actions(buildPhoneMore('library', LIBRARY())).map(({ row }) => row.id)
    expect(ids).not.toContain('file.backupNow')
    const backup = resolveCommands(LIBRARY()).find((command) => command.id === 'file.backupNow')
    expect(backup && commandUnavailableReason(backup, LIBRARY())).toBe(SCOPE_REASONS.library)
  })

  it('runs the registry\'s own act', () => {
    const openPreferences = vi.fn()
    const row = actions(buildPhoneMore('library', context({ ...LIBRARY(), openPreferences }))).find(
      ({ row }) => row.id === 'file.preferences',
    )
    row?.row.run()
    expect(openPreferences).toHaveBeenCalledOnce()
  })
})

describe('Studio help, the last row of every More (Part 2, decision 8)', () => {
  it('ends every More but a destructive last row, and opens Help on that screen\'s topic', () => {
    for (const screen of ['library', 'trash', 'project', 'document'] as const) {
      const openHelp = vi.fn()
      const ctx = screen === 'library' || screen === 'trash' ? context({ ...LIBRARY(), openHelp }) : context({ openHelp })
      const rows = buildPhoneMore(screen, ctx).filter((item) => item.kind !== 'separator')
      const help = rows.filter((item) => item.label === 'Studio help')
      expect(help, screen).toHaveLength(1)
      const after = rows.slice(rows.indexOf(help[0]!) + 1)
      for (const row of after) expect(PHONE_DESTRUCTIVE, `${screen}: ${row.label}`).toContain(row.id)
      ;(help[0] as MenuBarAction).run()
      expect(openHelp).toHaveBeenCalledWith(PHONE_HELP_TOPIC[screen])
    }
  })

  it('opens on a topic Help has', async () => {
    const { buildHelpPages } = await import('@/pages/help/helpContent')
    const ids = new Set(buildHelpPages().map((page) => page.id))
    for (const topic of Object.values(PHONE_HELP_TOPIC)) expect(ids.has(topic), topic).toBe(true)
  })
})

describe("the Trash's More (§4.2)", () => {
  it('holds Empty trash, in red, then Studio help', () => {
    const more = buildPhoneMore('trash', LIBRARY(), [local(LOCAL_ACTS.emptyTrash, 'Empty trash')])
    expect(groups(more)).toEqual([['Empty trash'], ['Studio help']])
    expect(PHONE_DESTRUCTIVE).toContain(LOCAL_ACTS.emptyTrash)
    // The row carries its red itself, so every screen draws it without being told.
    expect(more.find((item) => item.kind === 'action' && item.label === 'Empty trash')).toMatchObject({ destructive: true })
  })
})

describe("the project's More (§1.6; Part 5)", () => {
  const languages = [
    { id: 'automatic', label: 'Automatic' },
    { id: 'ar', label: 'Arabic' },
    { id: 'en', label: 'English' },
  ]

  it('holds Share, Rename, Language, the copy out, the deleted documents, Command palette, Studio help, and Move to trash last', () => {
    const ctx = context({ accountsShown: true, languageChoices: languages, projectLanguageId: 'ar' })
    const more = buildPhoneMore('project', ctx, [
      local(LOCAL_ACTS.rename, 'Rename…'),
      local(LOCAL_ACTS.trash, 'Move to trash'),
    ])
    expect(groups(more)).toEqual([
      ['Share…', 'Rename…', 'Language'],
      ['Find in project'],
      ['Download a copy (.ktb)…', 'Show deleted documents'],
      ['Command palette', 'Studio help'],
      ['Move to trash'],
    ])
    // Language opens File ▸ Language's rows, the one in force ticked.
    const language = groupOf(more, 'Language')
    expect(labels(language?.items ?? [])).toEqual(['Automatic', 'Arabic', 'English'])
    expect(actions(language?.items ?? []).filter(({ row }) => row.checked).map(({ row }) => row.label)).toEqual(['Arabic'])
  })

  it('holds no Hand off: it is the bar\'s primary act, the registry\'s own row', () => {
    const more = buildPhoneMore('project', context())
    expect(actions(more).map(({ row }) => row.id)).not.toContain('file.publish')
  })

  it('opens with Hand off, dimmed with its reason, where the type has no hand-off', () => {
    const ctx = context({ editor: { ...context().editor!, canPublish: false } })
    const more = buildPhoneMore('project', ctx, [
      { ...local(LOCAL_ACTS.handOff, 'Hand off'), disabled: true, disabledReason: HANDOFF_NO_RECIPE_WHY },
      local(LOCAL_ACTS.rename, 'Rename…'),
    ])
    expect(groups(more)[0]).toEqual(['Hand off'])
    expect(more[0]).toMatchObject({ disabled: true, disabledReason: HANDOFF_NO_RECIPE_WHY })
  })
})

describe("the project screen's Add menu and a document row's menu (Part 5, mock 10)", () => {
  const kinds = () =>
    context({
      formats: [
        { id: 'format.long-video', label: 'Video script' },
        { id: 'format.short', label: 'Short', standaloneCreation: true },
      ],
      standaloneFormatIds: ['format.short'],
      repurposeTargets: [
        { id: 'format.newsletter', label: 'Newsletter' },
        { id: 'format.thread', label: 'Thread' },
      ],
    })
  const materials = [local('material.add-file', 'From a file…'), local('material.add-address', 'From a web address…'), local('material.add-paste', 'Paste text')]

  it('holds each kind a writer may start, File ▸ Add document\'s derive group in its words, then a band and Add a material', () => {
    const add = buildPhoneProjectMenu('add', kinds(), materials)
    // The derive group names the open document by its title (mock 10).
    expect(groups(add)).toEqual([['Add a Short', 'Add document from "The Andalus episode"'], [ADD_A_MATERIAL]])
    expect(labels(groupOf(add, 'Add document from "The Andalus episode"')?.items ?? [])).toEqual(['Newsletter', 'Thread'])
    const material = groupOf(add, ADD_A_MATERIAL)
    expect(material?.id).toBe(ADD_MATERIAL_ROW)
    expect(labels(material?.items ?? [])).toEqual(['From a file…', 'From a web address…', 'Paste text'])
    // Every row wears its glyph (mock 10).
    for (const item of add) if (item.kind !== 'separator') expect(item.icon, item.label).toBeDefined()
  })

  it('runs the registry\'s own acts', () => {
    const addDocument = vi.fn()
    const newFromScript = vi.fn()
    const add = buildPhoneProjectMenu('add', context({ ...kinds(), addDocument, newFromScript }))
    actions(add).find(({ row }) => row.label === 'Add a Short')?.row.run()
    actions(add).find(({ row }) => row.label === 'Thread')?.row.run()
    expect(addDocument).toHaveBeenCalledWith('format.short')
    expect(newFromScript).toHaveBeenCalledWith('format.thread')
  })

  it('greys the derive group, with its reason, where the open document turns into nothing', () => {
    const add = buildPhoneProjectMenu('add', context({ formatLabel: 'Short', documentTitle: 'Coffee, the Short', repurposeTargets: [] }))
    expect(groupOf(add, 'Add document from "Coffee, the Short"')).toMatchObject({ disabled: true, disabledReason: 'Nothing is made from a Short.' })
    // A title too long for a menu row trails off, as the desk's rows that name one do.
    const long = buildPhoneProjectMenu('add', context({ documentTitle: 'Where the word coffee comes from, and why' }))
    expect(long.map((item) => item.kind === 'separator' ? '' : item.label)).toContain('Add document from "Where the word coffee c…"')
  })

  it('gives the open document\'s row Rename…, then its Delete, in red and last', () => {
    const row = buildPhoneProjectMenu('document-row', context())
    const rows = groups(row)
    expect(rows[0]).toEqual(['Rename…'])
    expect(rows.at(-1)).toEqual(['Delete "The Andalus episode"'])
    expect(row.at(-1)).toMatchObject({ id: 'file.delete', destructive: true })
  })
})

describe("the document's More (§6.9)", () => {
  const LOCALS = [
    local(LOCAL_ACTS.askToEdit, 'Request edit access'),
    local(LOCAL_ACTS.comments, 'Comments'),
    local(LOCAL_ACTS.wordCount, 'Word count'),
    local(LOCAL_ACTS.readingView, 'Reading View'),
    local(LOCAL_ACTS.showWordCount, 'Show Word Count'),
  ]
  const script = () =>
    context({
      exportEntries: [{ id: 'export.markdown', label: 'Markdown (.md)', preset: 'export.markdown' }],
      editor: { ...context().editor!, prompterDeclared: true, previewFrameDeclared: true, liveDocumentDeclared: false },
    })

  it('holds its groups in §6.9\'s order, with the screen\'s own acts where the table places them', () => {
    const more = buildPhoneMore('document', script(), LOCALS)
    expect(groups(more)).toEqual([
      ['Request edit access'],
      ['Read Aloud', 'Teleprompter', 'Preview'],
      ['Find and replace', 'Find in project', 'Comments', 'Review writing', 'Word count'],
      ['Properties', 'Reading View', 'View options'],
      ['Rename…', 'Version history', 'Export', 'Send a page…'],
      ['Command palette', 'Studio help'],
      ['Delete "The Andalus episode"'],
    ])
    expect(PHONE_DESTRUCTIVE).toContain('file.delete')
    const rows = more.filter((item): item is MenuBarAction => item.kind === 'action')
    expect(rows.filter((row) => row.destructive).map((row) => row.id)).toEqual(['file.delete'])
  })

  it('opens View options with the page\'s settings, Text size and Marks as groups inside it', () => {
    const view = groupOf(buildPhoneMore('document', script(), LOCALS), 'View options')
    // The Outline is the top bar's button (ADR 0250), and on a phone its filter holds Shorts
    // (§6.10, P2A), so neither is listed here.
    expect(labels(view?.items ?? [])).toEqual(['Focus lens', 'Text size', 'Marks', 'Hide comments', 'Show Word Count', 'Read beside'])
    expect(labels(groupOf(view?.items ?? [], 'Text size')?.items ?? [])).toEqual(['Standard', 'Large', 'Largest'])
  })

  it('calls the Inspector "Properties", a row that opens its sheet, with no tick', () => {
    const row = actions(buildPhoneMore('document', script())).find(({ row }) => row.id === 'view.toggleProperties')?.row
    expect(row?.label).toBe('Properties')
    expect(row?.checked).toBeUndefined()
  })

  it('leaves out an instrument this type does not declare, rather than dimming it', () => {
    const ids = actions(buildPhoneMore('document', context())).map(({ row }) => row.id)
    for (const id of ['view.lens.teleprompter', 'view.lens.preview', 'view.lens.sideBySide']) expect(ids).not.toContain(id)
    // The hand-off rows too, in a type that hands off every document it holds.
    for (const id of ['document.useInHandoff', 'document.setAside', 'document.bringBack']) expect(ids).not.toContain(id)
  })

  it('leaves out what §1.6 sends elsewhere: Back up now, Preferences, Name current version, the Shelf', () => {
    const ids = actions(buildPhoneMore('document', script(), LOCALS)).map(({ row }) => row.id)
    for (const id of ['file.backupNow', 'file.preferences', 'file.lockDraft', 'view.toggleShelf']) expect(ids).not.toContain(id)
  })

  it('Back up now is not in the menu while signed in: no folder is kept for work the account keeps (ACCT-5)', () => {
    const ids = (ctx: CommandContext) => resolveCommands(ctx).map((command) => command.id)
    expect(ids(context())).toContain('file.backupNow')
    expect(ids(context({ signedIn: true }))).not.toContain('file.backupNow')
    // Download a copy stays either way, as Word keeps Save a Copy.
    expect(ids(context({ signedIn: true }))).toContain('file.exportProject')
  })

  it('pins the registry\'s sentences for a view a type does not declare', () => {
    const ctx = context()
    const commands = resolveCommands(ctx)
    const reasons = ['view.lens.reels', 'view.lens.teleprompter', 'view.lens.preview', 'view.lens.sideBySide'].map((id) => {
      const command = commands.find((candidate) => candidate.id === id)
      return command ? commandUnavailableReason(command, ctx) : null
    })
    expect(reasons).toEqual([...NEVER_IN_THIS_TYPE])
  })

  it('prints no desk shortcut on any row', () => {
    for (const screen of ['library', 'project', 'document'] as const) {
      const ctx = screen === 'library' ? LIBRARY() : context()
      for (const { row } of actions(buildPhoneMore(screen, ctx))) expect(row.shortcut).toBeUndefined()
    }
  })

  it('keeps the desk-only families on the desk', () => {
    const everywhere = [
      ...actions(buildPhoneMore('library', LIBRARY())),
      ...actions(buildPhoneMore('project', context())),
      ...actions(buildPhoneMore('document', context())),
    ].map(({ row }) => row.id)
    for (const id of everywhere) {
      expect(DESK_ONLY.some((desk) => (desk.endsWith('.') ? id.startsWith(desk) : id === desk))).toBe(false)
    }
    expect(DESK_ONLY).toEqual(
      expect.arrayContaining(['view.toggleSections', 'view.width.', 'view.defaultLayout', 'view.hidePanels', 'view.saveLayout', 'view.restoreLayout', 'file.close', 'view.back']),
    )
  })

  it('a dimmed row keeps the registry\'s reason, and a row of another screen is left out', () => {
    const more = actions(buildPhoneMore('document', context()))
    for (const { row } of more) {
      if (row.disabled) expect(row.disabledReason).toBeTruthy()
      expect(row.disabledReason).not.toBe(SCOPE_REASONS.editor)
    }
  })
})

describe("the tablet's page and its sidebar (from 600)", () => {
  it('holds the document\'s More, the project\'s rows as a group, and the editor width, with Delete last', () => {
    const more = buildPhoneMore('sidebar-and-page', context())
    const project = groupOf(more, 'Project')
    expect(labels(project?.items ?? [])).toEqual(expect.arrayContaining(['Download a copy (.ktb)…']))
    // Hand off is the bar's primary act on a tablet, never a row (the tablet design's Part 4.6).
    expect(actions(more).map(({ row }) => row.id)).not.toContain('file.publish')
    const view = groupOf(more, 'View')
    const width = groupOf(view?.items ?? [], 'Editor width')
    expect(labels(width?.items ?? [])).toEqual(['Standard', 'Wide', 'Full'])
    expect(more.filter((item) => item.kind !== 'separator').at(-1)?.id).toBe('file.delete')
    // The rest of the desk-only families stay on the desk from 600 to 839 too.
    const ids = actions(more).map(({ row }) => row.id)
    for (const id of ['view.toggleSections', 'view.defaultLayout', 'view.hidePanels', 'file.close', 'view.back']) {
      expect(ids).not.toContain(id)
    }
    for (const { row } of actions(more)) expect(row.shortcut).toBeUndefined()
  })

  it('beside its sidebar the page\'s More has no project group: the sidebar\'s head holds the project\'s More', () => {
    const beside = buildPhoneMore('page-beside-sidebar', context())
    expect(groupOf(beside, 'Project')).toBeUndefined()
    const hidden = buildPhoneMore('sidebar-and-page', context())
    const rest = (items: typeof beside) => actions(items).map(({ row }) => row.id).filter((id) => !id.startsWith('file.share') && id !== 'file.exportProject' && id !== 'file.showDeletedDocuments' && id !== 'file.trashProject')
    expect(rest(beside)).toEqual(rest(hidden))
    expect(beside.filter((item) => item.kind !== 'separator').at(-1)?.id).toBe('file.delete')
  })

  it('the bar\'s own rows land in their places: Redo first, Word count after Review, Show Word Count in View', () => {
    const run = () => undefined
    const more = buildPhoneMore('page-beside-sidebar', context(), [
      { kind: 'action', id: LOCAL_ACTS.redo, label: 'Redo', run },
      { kind: 'action', id: LOCAL_ACTS.wordCount, label: 'Word count', run },
      { kind: 'action', id: LOCAL_ACTS.showWordCount, label: 'Show Word Count', checked: false, run },
    ])
    expect(more[0]?.id).toBe(LOCAL_ACTS.redo)
    expect(actions(more).map(({ row }) => row.label)).toContain('Word count')
    expect(labels(groupOf(more, 'View')?.items ?? [])).toContain('Show Word Count')
  })

  it('a phone keeps the editor width on the desk', () => {
    const ids = actions(buildPhoneMore('document', context())).map(({ row }) => row.id)
    expect(ids.some((id) => id.startsWith('view.width.'))).toBe(false)
  })
})

describe("the document screen's top bar", () => {
  it('holds Undo, Redo, Save and Show properties as the registry\'s own rows', () => {
    const undo = vi.fn()
    const acts = buildPhoneBarActs(context({ canUndo: true, undo, dirty: true }))
    expect(acts?.undo.label).toBe('Undo')
    expect(acts?.redo.label).toBe('Redo')
    expect(acts?.redo.disabled).toBe(true)
    expect(acts?.redo.disabledReason).toBeTruthy()
    expect(acts?.save.label).toBe('Save')
    expect(acts?.save.disabled).toBe(false)
    expect(acts?.properties.label).toBe('Show properties')
    acts?.undo.run()
    expect(undo).toHaveBeenCalledOnce()
  })

  it('Save is never live where the project saves as it changes', () => {
    const acts = buildPhoneBarActs(context({ dirty: true, savesAsItChanges: true }))
    expect(acts?.save.disabled).toBe(true)
  })
})

describe("the shell's seams to these menus (ADR 0129's budget)", () => {
  it('build each menu from the context as it stands when the menu opens', () => {
    const ref = { current: LIBRARY() }
    const seams = phoneSeams(ref)
    expect(labels(seams.library('library'))).toEqual(labels(buildPhoneMore('library', LIBRARY())))
    ref.current = context()
    expect(labels(seams.editor.buildMore!('document'))).toEqual(labels(buildPhoneMore('document', context())))
    expect(seams.editor.buildBarActs!()?.undo.id).toBe('edit.undo')
    expect(labels(seams.editor.buildProjectMenu!('document-row'))).toEqual(labels(buildPhoneProjectMenu('document-row', context())))
  })
})

describe("a type's own rows (`pages/editor/typeParts.ts`, ADR 0238)", () => {
  const row = (id: string, label: string, menu: string[], group: string) => ({ id, label, menu, group, run: () => {} })
  const own = context({
    formats: [{ id: 'talk', label: 'Talk', standaloneCreation: true, stages: [] }, { id: 'page', label: 'Page', standaloneCreation: true }],
    standaloneFormatIds: ['talk', 'page'],
    contributed: [
      row('type.new.a', 'Long', ['File', 'New talk'], 'new'),
      row('type.new.b', 'Short', ['File', 'New talk'], 'new'),
      row('type.new.c', 'New page', ['File'], 'new'),
      row('type.section.a', 'Long', ['Markers', 'Start talk'], 'shorts'),
      row('type.section.b', 'Short', ['Markers', 'Start talk'], 'shorts'),
    ],
  })

  it('stand on the create button and a heading\'s menu, in a group of the submenu they are in on the desk', () => {
    const add = buildPhoneProjectMenu('add', own)
    expect(labels(add).slice(0, 2)).toEqual(['New talk', 'New page'])
    expect((add[0] as MenuBarSubmenu).items.map((item) => (item as MenuBarAction).label)).toEqual(['Long', 'Short'])
    expect(labels(phoneSeams({ current: own }).editor.buildSectionMenu!().items)).toContain('Start talk')
  })

  it('stand in the desk\'s menu with the rows of their group, and a Format with stages is started only by them', () => {
    const file = buildMenus(own).find(({ label }) => label === 'File')!
    const names = file.items.map((item) => (item.kind === 'separator' ? '—' : item.label))
    expect(names.slice(names.indexOf('Add document'), names.indexOf('New page') + 1)).toEqual(['Add document', 'New talk', 'New page'])
    expect(resolveCommands(own).map(({ id }) => id)).toContain('file.addDocument.page')
    expect(resolveCommands(own).map(({ id }) => id)).not.toContain('file.addDocument.talk')
  })
})

describe('a section whose job is to stay where it is (`SectionSlot.stays`)', () => {
  const why = 'Each episode’s own parts go here.'
  const at = (selected: string | undefined, next: string | undefined) => {
    const base = context()
    return { ...base, editor: { ...base.editor!, selectedSection: { ...base.editor!.selectedSection!, stays: selected }, nextSection: { id: 's2', title: 'Next', stays: next } } }
  }
  const reasonOf = (id: string, ctx: CommandContext) => commandUnavailableReason(resolveCommands(ctx).find((command) => command.id === id)!, ctx)

  it('cannot be removed, or joined from either side, and says why', () => {
    expect(reasonOf('edit.removeSection', at(why, undefined))).toBe(why)
    expect(reasonOf('edit.joinSectionWithNext', at(why, undefined))).toBe(why)
    expect(reasonOf('edit.joinSectionWithNext', at(undefined, why))).toBe(why)
    expect(reasonOf('edit.removeSection', at(undefined, why)) ?? null).toBeNull()
    expect(reasonOf('edit.joinSectionWithNext', at(undefined, undefined)) ?? null).toBeNull()
  })
})
