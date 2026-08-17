/**
 * The command registry — ONE list of everything the studio can do.
 *
 * Before this file, every action was hand-wired per surface: the menu bar knew how to
 * save, the editor page knew that ⌘S saves, and nothing knew what a menu row's keyboard
 * shortcut was. Three places to change for one action, so they drifted apart.
 *
 * Now there is one list. A command says what it is called, where it lives in the menus,
 * what key runs it, when it applies, and what it does — and every surface READS that
 * list instead of repeating it:
 *
 *  - the menu bar renders the rows (labels, ✓ toggles, greyed-out items, accelerators),
 *  - the app shell listens once for the keyboard and runs the matching command,
 *  - anything later (a command palette, a context menu) plugs into the same list.
 *
 * Two things the list must handle that a plain array cannot:
 *  - rows that come from DATA, not code — File ▸ New (one row per format) and
 *    File ▸ Export (one row per the active format's presets). A registry entry may
 *    therefore be a FUNCTION that contributes rows from the live context.
 *  - labels that name what they act on ("Delete \"My essay\"") — a label may be a
 *    function of the context too.
 *
 * Layering (ADR 0002): this is the `app` layer, so it may read the types of the screens
 * below it. Nothing below imports from here — the menu bar is handed plain data.
 */
import { type ExportMenuEntry, type ExportPresetId } from '@katib/core'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import type { MenuBarAction, MenuBarMenu, MenuBarSubmenu } from '@/pages/editor/MenuBar'

/** Which screen is showing. Not a mode (ADR 0003) — just where the writer is. */
export type CommandView = 'library' | 'editor'

/** How much of a title a menu label shows before it trails off. */
const MAX_TARGET_CHARS = 24

/** Fit a title into a menu label without letting it run off the menu. */
function shortenForLabel(text: string): string {
  const trimmed = text.trim()
  if (trimmed.length <= MAX_TARGET_CHARS) return trimmed
  return `${trimmed.slice(0, MAX_TARGET_CHARS - 1).trimEnd()}…`
}

/**
 * Everything a command may need, assembled once per render by the AppShell from
 * `useStudio()` plus whatever the open screen contributes (`editor`, null in the
 * library). Commands never reach for state themselves — they are handed it.
 */
export interface CommandContext {
  view: CommandView
  /** Is a document open at all (the library has none). */
  hasDocument: boolean
  /** The open document's title, for labels that name what they act on. */
  documentTitle: string | null
  dirty: boolean
  saving: boolean
  canUndo: boolean
  canRedo: boolean
  /** The formats that can be started — DATA, so File ▸ New is never hardcoded. */
  formats: readonly { id: string; label: string }[]
  /**
   * The project types that can be started — DATA (a pack), so File ▸ New project is one
   * row per production kind with no code change when another is added (ADR 0023).
   */
  projectTypes: readonly { id: string; label: string }[]
  /** The open project's name, for the rows that say which project they act on. */
  projectTitle: string | null
  /** The active format's export rows — DATA, so File ▸ Export follows the format. */
  exportEntries: readonly ExportMenuEntry[]
  /** What the editor screen contributes; null while the library is showing. */
  editor: EditorCommandBridge | null

  // The studio actions themselves (all from the provider, wired by the AppShell).
  newDocument: (formatId: string) => void
  /**
   * Start a project of a chosen TYPE and go to work inside it: the type seeds its
   * documents and you land in the one you write first (ADR 0023).
   */
  newProjectOfType: (typeId: string) => void
  /** Add a blank document to the project you are inside, in the chosen format. */
  addDocument: (formatId: string) => void
  save: () => void
  duplicate: () => void
  deleteDocument: () => void
  close: () => void
  exportProject: () => void
  importProject: () => void
  openBackCatalogueImport: () => void
  /** Write the open document out as a file (File ▸ Export ▸ …). */
  exportFile: (preset: ExportPresetId) => void
  addSection: (afterId?: string) => void
  removeSection: (id: string) => void
  /** File a new take for a section — keeps the current words, opens it up to rewrite. */
  addTake: (sectionId: string) => void
  /** Mark a section for a reel, or take the mark off again (surface brief 002). */
  toggleReel: (sectionId: string) => void
  /**
   * Keep the selected words in the craft drawer's memory. The shell reads the writer's
   * selection — the registry only says WHEN the action applies, never where the words
   * came from.
   */
  saveLine: () => void
  /**
   * The promises still waiting for a payoff, oldest first (ADR 0015) — DATA, so the
   * Edit ▸ payoff row can name the one it will close instead of guessing.
   */
  openPromises: readonly { id: string; text: string }[]
  /** Mark a section as a setup — "this section promises something". */
  markPromiseSetup: (sectionId: string) => void
  /** Mark a section as the payoff that keeps a given promise. */
  markPromisePayoff: (promiseId: string, sectionId: string) => void
  /**
   * The open document's research materials — DATA, so Edit ▸ Link to source is one row
   * per source the writer actually has, with no code change when they add another.
   */
  materials: readonly { id: string; title: string }[]
  /** Say that a section rests on a material. Linking the same pair twice does nothing. */
  linkMaterial: (materialId: string, sectionId: string) => void
  undo: () => void
  redo: () => void
  /** Open the ⌘K command palette — wired by the AppShell to its own `paletteOpen` state. */
  openPalette: () => void
}

export interface Command {
  /** Stable identity, e.g. 'file.save'. Also the menu row's key. */
  id: string
  /** Plain user language. A function when the label names what it acts on. */
  label: string | ((ctx: CommandContext) => string)
  /** Where it lives: ['File'] or ['File', 'New'] for a submenu row. [] = unlisted. */
  menu: string[]
  /** Platform-neutral, e.g. 'Mod+S' — ONE formatter turns it into ⌘S / Ctrl+S. */
  shortcut?: string
  /** Rows sharing a group sit together; a separator is drawn where the group changes. */
  group?: string
  /** Default true. A command that doesn't apply is GREYED, never hidden. */
  enabled?: (ctx: CommandContext) => boolean
  /** Default true. Use sparingly — prefer disabled over hidden. */
  visible?: (ctx: CommandContext) => boolean
  /** When set, the row renders as a checkable toggle (a ✓ when true). */
  checked?: (ctx: CommandContext) => boolean
  run: (ctx: CommandContext) => void
}

/**
 * A registry entry: one command, or a contributor that builds commands from the live
 * context (the format list, the active format's export presets).
 */
export type CommandEntry = Command | ((ctx: CommandContext) => Command[])

/** In the editor and nowhere else — the library greys these out rather than hiding them. */
const inEditor = (ctx: CommandContext): boolean => ctx.editor !== null

/**
 * THE REGISTRY. Order here is the order on screen: within a menu, rows appear in this
 * order, and a top-level menu appears when its first command does (File · Edit · View ·
 * Tools). Labels are plain user language, not internal feature names.
 */
const REGISTRY: CommandEntry[] = [
  // ---- File --------------------------------------------------------------
  // Every format is an equal starting point (ADR 0007), and the rows come from the
  // pack DATA — adding a format adds a row, with no code change here.
  (ctx) =>
    ctx.formats.map((format) => ({
      id: `file.new.${format.id}`,
      label: format.label,
      menu: ['File', 'New'],
      run: (c: CommandContext) => c.newDocument(format.id),
    })),
  // A project is a WORKSPACE YOU OPEN AND WORK INSIDE (ADR 0023, superseding the
  // earlier "a shelf in the library, never something you are inside" rule). So these
  // rows work from anywhere: starting a new project from inside another one simply
  // takes you into the new one, which is what every project-based tool does.
  //
  // One row per project TYPE, from the pack DATA — adding a type adds a row with no
  // code change here, exactly as File ▸ New does for formats (ADR 0002).
  (ctx) =>
    ctx.projectTypes.map((type) => ({
      id: `file.newProject.${type.id}`,
      label: type.label,
      menu: ['File', 'New project'],
      run: (c: CommandContext) => c.newProjectOfType(type.id),
    })),
  // Add a blank document to the project you are already inside — the "+ by Documents"
  // action, as a menu row (ledger §1.6). One row per format, again from the DATA.
  (ctx) =>
    ctx.formats.map((format) => ({
      id: `file.addDocument.${format.id}`,
      label: format.label,
      menu: ['File', 'Add document'],
      enabled: (c: CommandContext) => c.view === 'editor',
      run: (c: CommandContext) => c.addDocument(format.id),
    })),
  {
    id: 'file.save',
    label: 'Save',
    menu: ['File'],
    shortcut: 'Mod+S',
    // The key and the menu tell the same story: nothing to save, nothing happens
    // (and never a second save on top of one still in flight).
    enabled: (c) => c.dirty && !c.saving,
    run: (c) => c.save(),
  },
  {
    id: 'file.rename',
    label: 'Rename…',
    menu: ['File'],
    enabled: inEditor,
    run: (c) => c.editor?.rename(),
  },
  {
    id: 'file.duplicate',
    label: 'Duplicate',
    menu: ['File'],
    shortcut: 'Mod+D',
    enabled: (c) => c.hasDocument,
    run: (c) => c.duplicate(),
  },
  // Format-aware: the rows come from the active format's `shipPresets` (DATA) resolved
  // to serializers, plus the universals every document can produce. A non-runnable
  // preset renders disabled, never faked.
  (ctx) =>
    ctx.exportEntries.map((entry) => ({
      // `entry.id` is already 'export.markdown' & co, so this reads 'file.export.markdown'.
      id: `file.${entry.id}`,
      label: entry.label,
      menu: ['File', 'Export'],
      enabled: (c: CommandContext) => c.hasDocument && !entry.disabled && entry.preset !== undefined,
      run: (c: CommandContext) => {
        if (entry.preset) c.exportFile(entry.preset)
      },
    })),
  {
    // A folder to hand to somebody else. It sits between Export (one document, one
    // file) and Save a Project Copy (everything, so the studio can read it back).
    //
    // The ledger called this "Publish" and the owner renamed it (2026-08-16), for two
    // reasons that between them ruled out every borrowed word:
    //
    //  · "Publish" is wrong because in Obsidian, Notion, Google Docs and Ulysses it
    //    means PUT IT ON THE WEB, and this puts nothing anywhere;
    //  · "Package" — InDesign's word, and the right one in general — is wrong HERE,
    //    because this studio already has a **Packaging** node meaning the title,
    //    description and tags (ADR 0024). One word, two meanings, one File menu.
    //    Scrivener's "Compile" was also refused: it promises one merged file, and this
    //    makes a folder of many.
    //
    // "Hand off" is this product's OWN word for this act, already in use on the
    // Deliverables node's "Hand to my editor" and its editor-handoff page. It is plain,
    // it collides with nothing, and it says who the folder is for. Only the LABEL
    // changed — the command id, the recipe ids and every module name still say
    // `publish`, the same label-only rename ADR 0023 made for the Video script Format.
    id: 'file.publish',
    label: 'Hand off…',
    menu: ['File'],
    enabled: (c) => c.editor?.canPublish === true,
    run: (c) => c.editor?.publish?.(),
  },
  {
    id: 'file.exportProject',
    label: 'Save a Project Copy (.ktb)…',
    menu: ['File'],
    run: (c) => c.exportProject(),
  },
  {
    id: 'file.importProject',
    label: 'Add a Project Copy (.ktb)…',
    menu: ['File'],
    run: (c) => c.importProject(),
  },
  {
    id: 'file.importWriting',
    label: 'Import older writing (.txt, .md)…',
    menu: ['File'],
    enabled: (c) => c.view === 'library',
    run: (c) => c.openBackCatalogueImport(),
  },
  {
    id: 'file.versionHistory',
    label: 'Version history',
    menu: ['File'],
    enabled: inEditor,
    run: (c) => c.editor?.versionHistory(),
  },
  {
    id: 'file.compareVersions',
    label: 'Compare selected versions',
    menu: ['File'],
    enabled: (c) => c.editor?.canCompareVersions === true,
    run: (c) => c.editor?.compareVersions?.(),
  },
  {
    id: 'file.lockDraft',
    // The "…" is the promise every menu makes: this one doesn't lock anything on the
    // spot, it opens the History tab with the cursor in the name field (non-modal).
    label: 'Lock draft…',
    menu: ['File'],
    enabled: inEditor,
    run: (c) => c.editor?.lockDraft(),
  },
  {
    id: 'file.delete',
    // Says which document — and it is undoable (a sticky Undo notice), so it needs no
    // "are you sure?" gate in front of it.
    label: (c) => (c.documentTitle ? `Delete "${shortenForLabel(c.documentTitle)}"` : 'Delete'),
    menu: ['File'],
    group: 'close',
    enabled: (c) => c.hasDocument,
    run: (c) => c.deleteDocument(),
  },
  {
    id: 'file.close',
    label: 'Close',
    menu: ['File'],
    group: 'close',
    shortcut: 'Mod+W',
    enabled: (c) => c.view === 'editor',
    run: (c) => c.close(),
  },

  // ---- Edit --------------------------------------------------------------
  {
    id: 'edit.undo',
    label: 'Undo',
    menu: ['Edit'],
    shortcut: 'Mod+Z',
    enabled: (c) => c.canUndo,
    run: (c) => c.undo(),
  },
  {
    id: 'edit.redo',
    label: 'Redo',
    menu: ['Edit'],
    shortcut: 'Mod+Shift+Z',
    enabled: (c) => c.canRedo,
    run: (c) => c.redo(),
  },
  {
    id: 'edit.addSection',
    // Both section commands act on the section you are working IN, so both say which
    // one that is. With nothing selected, Add still has an honest home (the end of the
    // piece) and Remove has nothing to aim at, so it greys out.
    label: (c) => {
      const name = c.editor?.selectedSection?.title
      const shown = name ? shortenForLabel(name) : null
      return shown ? `Add section after "${shown}"` : 'Add section at end'
    },
    menu: ['Edit'],
    group: 'sections',
    enabled: inEditor,
    run: (c) => c.addSection(c.editor?.selectedSection?.id),
  },
  {
    id: 'edit.removeSection',
    label: (c) => {
      const name = c.editor?.selectedSection?.title
      const shown = name ? shortenForLabel(name) : null
      return shown ? `Remove "${shown}"` : 'Remove section'
    },
    menu: ['Edit'],
    group: 'sections',
    enabled: (c) => c.editor?.selectedSection != null,
    run: (c) => {
      const id = c.editor?.selectedSection?.id
      if (id) c.removeSection(id)
    },
  },
  {
    id: 'edit.addTake',
    // Same "acts on the section you're in" story as Add/Remove above — but a take
    // needs actual words to keep, so an empty section leaves this greyed out (the
    // same rule the Inspector's own "Add take" button uses).
    label: (c) => {
      const name = c.editor?.selectedSection?.title
      const shown = name ? shortenForLabel(name) : null
      return shown ? `Add take to "${shown}"` : 'Add take'
    },
    menu: ['Edit'],
    group: 'sections',
    enabled: (c) => (c.editor?.selectedSection?.body ?? '').trim().length > 0,
    run: (c) => {
      const id = c.editor?.selectedSection?.id
      if (id) c.addTake(id)
    },
  },
  {
    id: 'edit.addHeldBeat',
    label: (c) => {
      const name = c.editor?.selectedSection?.title
      const shown = name ? shortenForLabel(name) : null
      return shown ? `Add Held Beat to "${shown}"` : 'Add Held Beat'
    },
    menu: ['Edit'],
    group: 'sections',
    enabled: (c) =>
      c.editor?.selectedSection != null && c.editor.heldBeatsDeclared,
    run: (c) => c.editor?.addHeldBeat(),
  },
  {
    id: 'edit.addComment',
    label: 'Add comment',
    menu: ['Edit'],
    group: 'comments',
    shortcut: 'Mod+Alt+M',
    enabled: (c) => inEditor(c) && c.editor?.canAddComment === true,
    run: (c) => c.editor?.addComment?.(),
  },
  {
    // On-screen text and quote cards start from the same gesture a comment does — a
    // selected line — so they sit beside it in Edit, share its enabled state, and run
    // the same route the selection bar's own buttons do (ADR 0025).
    id: 'edit.addOnScreenText',
    label: 'Add on-screen text',
    menu: ['Edit'],
    group: 'comments',
    enabled: (c) => inEditor(c) && c.editor?.canAddScreenNote === true,
    run: (c) => c.editor?.addOnScreenText?.(),
  },
  {
    id: 'edit.addQuoteCard',
    label: 'Add quote card',
    menu: ['Edit'],
    group: 'comments',
    enabled: (c) => inEditor(c) && c.editor?.canAddScreenNote === true,
    run: (c) => c.editor?.addQuoteCard?.(),
  },
  {
    id: 'edit.linkSourcePassage',
    label: 'Link source passage',
    menu: ['Edit'],
    group: 'sources',
    enabled: (c) => inEditor(c) && c.editor?.canLinkSourcePassage === true,
    run: (c) => c.editor?.linkSourcePassage?.(),
  },
  {
    id: 'edit.toggleReel',
    // "Mark this moment for a reel" (surface brief 002). Same "acts on the section you
    // are in" story as the rows above, and the label says which WAY it will flip — a
    // menu row should never leave you guessing whether it marks or un-marks.
    label: (c) => {
      const selected = c.editor?.selectedSection
      if (!selected) return 'Mark for reel'
      const name = selected.title ? shortenForLabel(selected.title) : null
      if (selected.reel) {
        return name ? `Remove reel mark from "${name}"` : 'Remove reel mark'
      }
      return name ? `Mark "${name}" for reel` : 'Mark for reel'
    },
    menu: ['Edit'],
    group: 'sections',
    enabled: (c) => c.editor?.selectedSection != null,
    run: (c) => {
      const id = c.editor?.selectedSection?.id
      if (id) c.toggleReel(id)
    },
  },
  // Link the section you are working in to one of your own sources. Rows come from the
  // DATA (this document's materials), the way File ▸ New comes from the formats — add a
  // material and it appears here, with no code change. Most links never come through
  // this menu at all: pasting from a material links itself (see `capturePaste`). This is
  // the way in for words you typed, or pasted from somewhere the studio can't recognise.
  (ctx) => {
    const rows: Command[] = ctx.materials.map((material) => ({
      id: `edit.link.${material.id}`,
      label: material.title.trim() || 'Untitled material',
      menu: ['Edit', 'Link to source'],
      group: 'sections',
      enabled: (c: CommandContext) => c.editor?.selectedSection != null,
      run: (c: CommandContext) => {
        const sectionId = c.editor?.selectedSection?.id
        if (sectionId) c.linkMaterial(material.id, sectionId)
      },
    }))
    if (rows.length > 0) return rows
    // No materials yet: the submenu still exists, greyed, saying why — a row that
    // vanishes teaches the writer nothing (the law: disabled, never hidden).
    return [
      {
        id: 'edit.link.none',
        label: 'No materials yet',
        menu: ['Edit', 'Link to source'],
        group: 'sections',
        enabled: () => false,
        run: () => {},
      },
    ]
  },
  {
    id: 'edit.markPromiseSetup',
    // "This part promises something" (ADR 0015). Same "acts on the section you are in"
    // story as the rows above it, and the same plain writer's word the Inspector uses:
    // Setup. Never an internal or trademarked craft name.
    label: (c) => {
      const name = c.editor?.selectedSection?.title
      const shown = name ? shortenForLabel(name) : null
      return shown ? `Mark "${shown}" as a setup` : 'Mark as setup'
    },
    menu: ['Edit'],
    group: 'promises',
    enabled: (c) => c.editor?.selectedSection != null,
    run: (c) => {
      const id = c.editor?.selectedSection?.id
      if (id) c.markPromiseSetup(id)
    },
  },
  {
    id: 'edit.markPromisePayoff',
    // The menu closes the MOST RECENT open promise — the one a writer almost always
    // means, and the only one a single row can honestly mean. The label SAYS which
    // one, so it is never a guess; the Inspector's Promises group is where a different
    // one is picked. Nothing to pay off, and the row greys out.
    label: (c) => {
      const promise = c.openPromises.at(-1)
      if (!promise) return 'Mark as the payoff'
      const setup = promise.text ? shortenForLabel(promise.text) : null
      return setup ? `Mark as the payoff for "${setup}"` : 'Mark as the payoff'
    },
    menu: ['Edit'],
    group: 'promises',
    enabled: (c) => c.editor?.selectedSection != null && c.openPromises.length > 0,
    run: (c) => {
      const sectionId = c.editor?.selectedSection?.id
      const promise = c.openPromises.at(-1)
      if (sectionId && promise) c.markPromisePayoff(promise.id, sectionId)
    },
  },
  {
    id: 'edit.saveLine',
    // The craft drawer's memory (roadmap Phase 3). Deliberately plain: it keeps a COPY
    // of the words you highlighted, and they come back to you later while you are
    // writing something else. Available whenever a document is open — with nothing
    // selected it says so, rather than guessing which line was meant.
    label: 'Save this line',
    menu: ['Edit'],
    group: 'sections',
    enabled: inEditor,
    run: (c) => c.saveLine(),
  },
  {
    id: 'edit.findReplace',
    label: 'Find and replace',
    menu: ['Edit'],
    group: 'find',
    shortcut: 'Mod+F',
    enabled: inEditor,
    run: (c) => c.editor?.findReplace(),
  },

  // ---- View --------------------------------------------------------------
  // The three container toggles. Each row is named for the panel it shows, so the menu
  // and the panel's own title bar always say the same word (ADR 0013's containers:
  // Navigator · Properties · Shelf).
  {
    id: 'view.toggleSections',
    label: 'Show navigator',
    menu: ['View'],
    shortcut: 'Mod+B',
    enabled: inEditor,
    checked: (c) => c.editor?.showSections ?? false,
    run: (c) => c.editor?.toggleSections(),
  },
  {
    id: 'view.toggleProperties',
    label: 'Show properties',
    menu: ['View'],
    shortcut: 'Mod+Alt+B',
    enabled: inEditor,
    checked: (c) => c.editor?.showProperties ?? false,
    run: (c) => c.editor?.toggleProperties(),
  },
  {
    id: 'view.toggleShelf',
    // ⌘J is the panel key every VS Code user already has in their fingers, and the
    // shelf is the same idea: the strip along the bottom you raise and drop.
    label: 'Show shelf',
    menu: ['View'],
    shortcut: 'Mod+J',
    enabled: inEditor,
    checked: (c) => c.editor?.showShelf ?? false,
    run: (c) => c.editor?.toggleShelf(),
  },
  {
    id: 'view.lens.focus',
    // The reading/writing LENSES — the same state the manuscript header's chips drive,
    // so menu, key and chip are three handles on one switch.
    label: 'Focus lens',
    menu: ['View'],
    group: 'lenses',
    shortcut: 'Mod+Shift+F',
    enabled: inEditor,
    checked: (c) => c.editor?.focusLens ?? false,
    run: (c) => c.editor?.toggleFocusLens(),
  },
  {
    id: 'view.lens.skim',
    label: 'Skim',
    menu: ['View'],
    group: 'lenses',
    shortcut: 'Mod+Shift+K',
    enabled: inEditor,
    checked: (c) => c.editor?.skimLens ?? false,
    run: (c) => c.editor?.toggleSkimLens(),
  },
  {
    id: 'view.lens.reels',
    // Reels reads ONLY the sections marked for a reel, in order — the playback half of
    // the reel marker (ADR 0008). No shortcut: it is a lens you reach for now and then,
    // not one you flip mid-sentence. Turning it on turns Skim off (they both replace
    // the page) — that rule lives with the lens state, not here.
    label: 'Reels',
    menu: ['View'],
    group: 'lenses',
    enabled: inEditor,
    checked: (c) => c.editor?.reelsLens ?? false,
    run: (c) => c.editor?.toggleReelsLens(),
  },
  {
    id: 'view.lens.coverage',
    // Coverage reads the whole page and says which parts rest on a source — the other
    // half of the Material↔Section link (ADR 0008). Named for what the writer sees, never
    // "lineage" or "provenance", and it reports presence, never a score (ADR 0004). No
    // shortcut, for the same reason Reels has none: a lens you reach for between
    // passes, not one you flip mid-sentence.
    label: 'Coverage',
    menu: ['View'],
    group: 'lenses',
    enabled: inEditor,
    checked: (c) => c.editor?.coverageLens ?? false,
    run: (c) => c.editor?.toggleCoverageLens(),
  },
  /**
   * VIEW ▸ MARKS — what the manuscript draws over the writing (N1).
   *
   * Word's Show Markup submenu and Premiere's marker swatches, in this studio's own
   * terms: a global All / None, then one checkbox per anchored kind. It is a submenu
   * rather than five more rows in View because the kinds belong together and the menu
   * already carries three container toggles, four lenses and four layout rows.
   *
   * Every one of them is show/hide and nothing else — the record under a hidden mark is
   * untouched, it is still counted, still in Findings and the Inspector, and Add comment
   * / Link source passage / On-screen text stay enabled on exactly the same selections
   * (Google Docs says the same thing about its own switch: hiding "won't remove them
   * from the document").
   *
   * No `group` on these rows: a submenu is one flat run and draws no separators (see
   * `buildMenus`), so a group here would be configuration that does nothing. The two
   * actions lead and the three checkboxes follow, in declaration order.
   */
  {
    id: 'view.marks.all',
    label: 'All',
    menu: ['View', 'Marks'],
    enabled: inEditor,
    run: (c) => c.editor?.setAllMarks(true),
  },
  {
    id: 'view.marks.none',
    label: 'None',
    menu: ['View', 'Marks'],
    enabled: inEditor,
    run: (c) => c.editor?.setAllMarks(false),
  },
  {
    id: 'view.marks.comments',
    label: 'Comments',
    menu: ['View', 'Marks'],
    enabled: inEditor,
    checked: (c) => c.editor?.marks.comments ?? true,
    run: (c) => c.editor?.toggleMark('comments'),
  },
  {
    id: 'view.marks.sourceLinks',
    // "Source links", the words the Edit menu and the Materials panel already use for
    // the exact Material-passage pointer (ADR 0020) — never "lineage" or "provenance".
    label: 'Source links',
    menu: ['View', 'Marks'],
    enabled: inEditor,
    checked: (c) => c.editor?.marks.sourceLinks ?? true,
    run: (c) => c.editor?.toggleMark('sourceLinks'),
  },
  {
    id: 'view.marks.screenNotes',
    // One row for the family, not one per kind: on-screen text and quote cards are one
    // anchored family with two kinds (ADR 0025), and they mark the writing identically.
    label: 'Screen-note anchors',
    menu: ['View', 'Marks'],
    enabled: inEditor,
    checked: (c) => c.editor?.marks.screenNotes ?? true,
    run: (c) => c.editor?.toggleMark('screenNotes'),
  },

  /**
   * VIEW ▸ EDITOR WIDTH — how wide the writing runs (N1).
   *
   * Three named steps, the way iA Writer and Ulysses expose the same setting, with the
   * studied 70ch measure as the unchanged default. Not a drag handle: the default was
   * chosen typographically, and a drag would invite a writer to land on a measure nobody
   * chose. It travels with the layout, because it answers "how do I have my workspace".
   */
  {
    id: 'view.width.standard',
    label: 'Standard',
    menu: ['View', 'Editor width'],
    enabled: inEditor,
    checked: (c) => (c.editor?.editorWidth ?? 'standard') === 'standard',
    run: (c) => c.editor?.setEditorWidth('standard'),
  },
  {
    id: 'view.width.wide',
    label: 'Wide',
    menu: ['View', 'Editor width'],
    enabled: inEditor,
    checked: (c) => c.editor?.editorWidth === 'wide',
    run: (c) => c.editor?.setEditorWidth('wide'),
  },
  {
    id: 'view.width.full',
    label: 'Full',
    menu: ['View', 'Editor width'],
    enabled: inEditor,
    checked: (c) => c.editor?.editorWidth === 'full',
    run: (c) => c.editor?.setEditorWidth('full'),
  },

  {
    id: 'view.defaultLayout',
    label: 'Default layout',
    menu: ['View'],
    group: 'layout',
    enabled: inEditor,
    run: (c) => c.editor?.defaultLayout(),
  },
  {
    id: 'view.hidePanels',
    // Named for what it does to the LAYOUT. "Focus" belongs to the writing lens above —
    // two different features must not share one word.
    label: 'Hide panels',
    menu: ['View'],
    group: 'layout',
    enabled: inEditor,
    run: (c) => c.editor?.hidePanels(),
  },
  {
    id: 'view.saveLayout',
    label: 'Save current layout',
    menu: ['View'],
    group: 'layout',
    enabled: inEditor,
    run: (c) => c.editor?.saveLayout(),
  },
  {
    id: 'view.restoreLayout',
    label: 'Restore saved layout',
    menu: ['View'],
    group: 'layout',
    enabled: (c) => c.editor !== null && c.editor.hasSavedLayout,
    run: (c) => c.editor?.restoreLayout(),
  },
  {
    id: 'view.commandPalette',
    // The mouse/menu way into ⌘K — not just a keyboard shortcut. Sits in its own
    // group at the end of View, on its own because it isn't a screen toggle or a
    // layout row like everything above it. Available everywhere (library or editor),
    // same as the palette itself. The row exists for discoverability and for a click
    // to open it; ⌘K itself is still handled directly in AppShell (see its comment)
    // so the palette keeps opening even while a menu is open.
    label: 'Command palette',
    menu: ['View'],
    group: 'palette',
    shortcut: 'Mod+K',
    run: (c) => c.openPalette(),
  },

  // ---- Tools -------------------------------------------------------------
  {
    id: 'tools.review',
    // Raises the shelf on Findings and runs the checks — the row starts the thing it
    // names, rather than just revealing a panel with a Run button in it.
    label: 'Review writing',
    menu: ['Tools'],
    enabled: inEditor,
    run: (c) => c.editor?.review(),
  },
]

/** Every command that applies right now, in registry order (contributors expanded). */
export function resolveCommands(ctx: CommandContext): Command[] {
  const out: Command[] = []
  for (const entry of REGISTRY) {
    const produced = typeof entry === 'function' ? entry(ctx) : [entry]
    for (const command of produced) {
      if (command.visible?.(ctx) === false) continue
      out.push(command)
    }
  }
  return out
}

export function commandLabel(command: Command, ctx: CommandContext): string {
  return typeof command.label === 'function' ? command.label(ctx) : command.label
}

export function commandEnabled(command: Command, ctx: CommandContext): boolean {
  return command.enabled?.(ctx) ?? true
}

// ---- keyboard shortcuts ---------------------------------------------------

interface ShortcutSpec {
  /** The platform's command key: ⌘ on a Mac, Ctrl everywhere else. */
  mod: boolean
  shift: boolean
  alt: boolean
  key: string
}

/** Mac-style keyboard? Decides both how a shortcut READS and which key runs it. */
function onMac(): boolean {
  if (typeof navigator === 'undefined') return false
  return /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
}

function parseShortcut(shortcut: string): ShortcutSpec {
  const spec: ShortcutSpec = { mod: false, shift: false, alt: false, key: '' }
  for (const raw of shortcut.split('+')) {
    const part = raw.trim()
    const lower = part.toLowerCase()
    if (lower === 'mod') spec.mod = true
    else if (lower === 'shift') spec.shift = true
    else if (lower === 'alt' || lower === 'option') spec.alt = true
    else spec.key = part
  }
  return spec
}

/**
 * The ONE place a shortcut is turned into something a writer reads: the familiar
 * glyphs on a Mac (in Apple's own order ⌃⌥⇧⌘), spelled-out names everywhere else.
 */
export function formatShortcut(shortcut: string): string {
  const { mod, shift, alt, key } = parseShortcut(shortcut)
  const label = key.length === 1 ? key.toUpperCase() : key
  if (onMac()) {
    return `${alt ? '⌥' : ''}${shift ? '⇧' : ''}${mod ? '⌘' : ''}${label}`
  }
  const parts: string[] = []
  if (mod) parts.push('Ctrl')
  if (alt) parts.push('Alt')
  if (shift) parts.push('Shift')
  parts.push(label)
  return parts.join('+')
}

/** Is the writer typing into a field right now? */
function isTextEntry(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable) return true
  const tag = target.tagName
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
}

function matchesEvent(spec: ShortcutSpec, event: KeyboardEvent): boolean {
  const mac = onMac()
  const mod = mac ? event.metaKey : event.ctrlKey
  const otherMod = mac ? event.ctrlKey : event.metaKey
  if (spec.mod !== mod || otherMod) return false
  if (spec.shift !== event.shiftKey) return false
  if (spec.alt !== event.altKey) return false
  // Letters are matched by their PHYSICAL key, so ⌥⌘B still reads as "B" (on a Mac,
  // holding ⌥ changes the character the key produces).
  if (/^[a-z]$/i.test(spec.key)) return event.code === `Key${spec.key.toUpperCase()}`
  return event.key.toLowerCase() === spec.key.toLowerCase()
}

/**
 * The command this keypress means, or null. Typing must never be swallowed: inside a
 * text field only CHORDED shortcuts (the command key held) count.
 */
export function commandForEvent(event: KeyboardEvent, ctx: CommandContext): Command | null {
  const typing = isTextEntry(event.target)
  for (const command of resolveCommands(ctx)) {
    if (!command.shortcut) continue
    const spec = parseShortcut(command.shortcut)
    if (typing && !spec.mod) continue
    if (matchesEvent(spec, event)) return command
  }
  return null
}

// ---- the menu model -------------------------------------------------------

/** 'File' → 'file'. Menu ids are stable handles for the bar's keyboard navigation. */
const menuId = (label: string): string => label.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/**
 * Turn the registry into the plain data the menu bar renders: top-level menus in the
 * order their first command appears, submenus where a command names one, and a
 * separator wherever the `group` changes. The bar knows nothing about commands.
 */
export function buildMenus(ctx: CommandContext): MenuBarMenu[] {
  const menus: MenuBarMenu[] = []
  const submenus = new Map<string, MenuBarSubmenu>()
  const lastGroup = new Map<string, string>()

  for (const command of resolveCommands(ctx)) {
    const [topLabel, subLabel] = command.menu
    if (!topLabel) continue // unlisted: a shortcut with no home in the menus

    let top = menus.find((m) => m.label === topLabel)
    if (!top) {
      top = { id: menuId(topLabel), label: topLabel, items: [] }
      menus.push(top)
    }

    const enabled = commandEnabled(command, ctx)
    const item: MenuBarAction = {
      kind: 'action',
      id: command.id,
      label: commandLabel(command, ctx),
      shortcut: command.shortcut ? formatShortcut(command.shortcut) : undefined,
      disabled: !enabled,
      checked: command.checked ? command.checked(ctx) : undefined,
      run: () => {
        if (commandEnabled(command, ctx)) command.run(ctx)
      },
    }

    // A separator marks where one group of rows ends and the next begins.
    const key = `${top.id}/${subLabel ?? ''}`
    const group = command.group ?? ''
    const previous = lastGroup.get(key)
    const changedGroup = previous !== undefined && previous !== group

    if (subLabel) {
      let sub = submenus.get(key)
      if (!sub) {
        sub = { kind: 'submenu', id: menuId(subLabel), label: subLabel, items: [] }
        submenus.set(key, sub)
        // The submenu takes its place in the parent where its FIRST row was declared.
        const parentGroup = lastGroup.get(`${top.id}/`)
        if (parentGroup !== undefined && parentGroup !== group) {
          top.items.push({ kind: 'separator', id: `sep-${top.id}-${top.items.length}` })
        }
        lastGroup.set(`${top.id}/`, group)
        top.items.push(sub)
      }
      // Submenus are one flat run of rows (New ▸ formats, Export ▸ presets) — no
      // groups inside them, so no separators to draw.
      sub.items.push(item)
    } else {
      if (changedGroup) {
        top.items.push({ kind: 'separator', id: `sep-${top.id}-${top.items.length}` })
      }
      top.items.push(item)
    }
    lastGroup.set(key, group)
  }

  // A submenu with nothing runnable in it greys out as a whole (still there, never
  // absent) — that is what File ▸ Export looks like from the library.
  for (const sub of submenus.values()) {
    sub.disabled = sub.items.length > 0 && sub.items.every((it) => it.disabled === true)
  }

  return menus
}
