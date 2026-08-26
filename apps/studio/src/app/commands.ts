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
 *  - rows that come from DATA, not code — File ▸ Add document (one row per format) and
 *    File ▸ Export (one row per the active format's presets). A registry entry may
 *    therefore be a FUNCTION that contributes rows from the live context.
 *  - labels that name what they act on ("Delete \"My essay\"") — a label may be a
 *    function of the context too.
 *
 * Layering (ADR 0002): this is the `app` layer, so it may read the types of the screens
 * below it. Nothing below imports from here — the menu bar is handed plain data.
 */
import {
  TEXT_MARK_KINDS,
  type ExportMenuEntry,
  type ExportPresetId,
} from '@katib/core'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import type { MenuBarAction, MenuBarMenu, MenuBarSubmenu } from '@/pages/editor/MenuBar'
import {
  ADD_COMMENT_SHORTCUT,
  BREATH_MARK_SURFACE_WHY,
  EMPHASIS_SURFACE_WHY,
  FORMAT_MARK_LABELS,
  FORMAT_MARK_SHORTCUTS,
  FORMAT_MARK_WHY,
  HANDOFF_LABEL,
  HANDOFF_NO_RECIPE_WHY,
  LINK_SOURCE_PASSAGE_WHY,
  NEEDS_MANUSCRIPT_WHY,
  SINGLE_SECTION_SELECTION_WHY,
} from '@/shared/commandFacts'
import { formatShortcut, onMac, parseShortcut, type ShortcutSpec } from '@/shared/shortcutLabel'

// The formatter belongs below this layer now, so the formatting toolbar can reach it
// too (ADR 0002 — a `pages/` file may not import from `app/`). Re-exported here because
// the palette and the context menus already ask this module for it.
export { formatShortcut } from '@/shared/shortcutLabel'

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
  /**
   * The open document's Format label, for the rows that name what KIND of thing is open
   * ("A Newsletter is not made into anything else"). Null in the library.
   */
  formatLabel: string | null
  /**
   * The open document's Format id — the companion to `formatLabel`, for the rows that
   * must ask whether the project can take ANOTHER document of this kind. Duplicate reads
   * it against `formatsAtLimit` so it obeys the one-Script limit the Add-document and
   * Move-to rows already enforce (ADR 0029; OPEN-QUESTIONS A2f). Null in the library.
   */
  formatId: string | null
  dirty: boolean
  saving: boolean
  canUndo: boolean
  canRedo: boolean
  /** The formats a document can be written in — DATA, so the rows are never hardcoded. */
  formats: readonly { id: string; label: string }[]
  /**
   * The project types that can be started — DATA (a pack), so File ▸ New project is one
   * row per production kind with no code change when another is added (ADR 0023).
   */
  projectTypes: readonly { id: string; label: string }[]
  /**
   * The Formats the open project may not take ANOTHER document of, because its type
   * declares a limit of one and it already has one (ADR 0029 — one project is one
   * video's job). Empty in the library and for a type with no limit.
   */
  formatsAtLimit: readonly string[]
  /** The open project's name, for the rows that say which project they act on. */
  projectTitle: string | null
  /** The active format's export rows — DATA, so File ▸ Export follows the format. */
  exportEntries: readonly ExportMenuEntry[]
  /** What the editor screen contributes; null while the library is showing. */
  editor: EditorCommandBridge | null

  /**
   * Where the OPEN document can be moved — DATA, exactly like `repurposeTargets`:
   * one row per destination project, with no code change when the writer makes
   * another. The list is already filtered (`offerableProjects`): the project the
   * document is in is not in it, and neither is the fallback "Writing", because
   * nobody chooses to move work INTO the container they never asked for
   * (ADR 0049 §2). Empty in the library and for a studio with one project.
   */
  moveTargets: readonly {
    id: string
    title: string
    /**
     * Why this destination cannot take the document, or absent when it can — one
     * project's job holds one Script (ADR 0029), and a destination that already has
     * its own is greyed with the same sentence `File ▸ Add document` uses rather than
     * letting the move break the rule the Add rows enforce.
     */
    blockedReason?: string
  }[]

  // The studio actions themselves (all from the provider, wired by the AppShell).
  /**
   * Start a project of a chosen TYPE and go to work inside it: the type seeds its
   * documents and you land in the one you write first (ADR 0023).
   */
  newProjectOfType: (typeId: string) => void
  /** Add a blank document to the project you are inside, in the chosen format. */
  addDocument: (formatId: string) => void
  /**
   * What the OPEN document turns into — its Format's own `repurposeTargets`, resolved
   * (ADR 0038). DATA, exactly like `formats` above, so `File ▸ Add document from Script` is one
   * row per declared target with no code change when a pack declares another. Empty in
   * the library and for a Format that declares none.
   */
  repurposeTargets: readonly { id: string; label: string }[]
  /**
   * Start a new document of that Format, seeded from the open document's own words and
   * stamped with where they came from (ADR 0038).
   */
  newFromScript: (formatId: string) => void
  save: () => void
  duplicate: () => void
  /**
   * File the open document under another project (ADR 0016's rules still apply — a
   * document still using Project-shared material refuses to move and says so). The
   * move announces itself with an Undo, so there is no confirmation step (ADR 0003).
   */
  moveDocumentTo: (projectId: string) => void
  deleteDocument: () => void
  close: () => void
  exportProject: () => void
  /**
   * `File ▸ Back up now` (ADR 0115): a connected folder backs up immediately; an
   * unconnected, capable browser opens the chooser first; an incapable browser
   * runs `exportProject` instead — one shared writer, no duplicate.
   */
  backupNow: () => void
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
   * Cut one marked short out into its own Short document, in the same project
   * (ADR 0037 §4). Nothing is removed from the script.
   */
  promoteShort: (sectionId: string) => void
  /**
   * How a marked short can be promoted right now, as DATA the registry reads rather
   * than as a rule it holds: the writer-facing name of the act, and whether THIS
   * section already has a document. Null when this production kind promotes nowhere —
   * and then the row is greyed with the same one-sentence reason (ADR 0013).
   */
  shortPromotion: {
    action: string
    alreadyPromoted: (sectionId: string) => boolean
  } | null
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
  /**
   * Remove a material outright (ADR 0040 second addendum's `edit.removeMaterial`, the
   * tree's own context-menu route now that the dock's row icon is gone). A top-level
   * provider action, exactly the shape `removeSection` above already has — the guard
   * against removing a still-linked material lives in the provider, unchanged here.
   */
  removeMaterial: (id: string) => void
  undo: () => void
  redo: () => void
  /** Open the ⌘K command palette — wired by the AppShell to its own `paletteOpen` state. */
  openPalette: () => void
  /** Open the Preferences window (N6). Available on both screens. */
  openPreferences: () => void
  /**
   * Open the Help window, optionally at one page. A view's own "How this works" link
   * passes its topic id so the writer lands on the page about the thing they were
   * looking at, which is VS Code's deep-linked-walkthrough idea without the walkthrough.
   */
  openHelp: (topic: string | null) => void
  /** Make and open the tutorial project — a real project, seeded from pack data (N6). */
  openTutorial: () => void
}

/**
 * WHETHER A COMMAND APPLIES, AND WHY NOT — one fact, never two (F4, C-041).
 *
 * The production run found the File menu greying four rows with nothing anywhere
 * saying why: no `title`, no description, no text. The instances were not the
 * problem. The SHAPE was: `enabled` answered "can this run?" and there was nowhere
 * at all for "why not", so every greyed row in the studio was silent by
 * construction and each one would have had to be fixed by hand, forever.
 *
 * So the two are now ONE declaration and TypeScript enforces it: a command either
 * says nothing about availability, or it says both. Writing `enabled` on its own is
 * a type error, which is a guard nobody has to remember to run — the same reasoning
 * ADR 0046 applies to the vocabulary and pattern tables, one level earlier.
 *
 * `whyDisabled` is only ever read when `enabled` is false, and it is written the way
 * Apple's HIG asks for: say what would make it available, in the writer's words, not
 * what is wrong ("Open a project first", never "No editor context").
 */
export type CommandAvailability =
  | { enabled?: undefined; whyDisabled?: undefined }
  | {
      /** A command that doesn't apply is GREYED, never hidden. */
      enabled: (ctx: CommandContext) => boolean
      /** What would make it available — shown on the greyed row itself. */
      whyDisabled: (ctx: CommandContext) => string
    }

export type Command = CommandAvailability & {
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
  /** Default true. Use sparingly — prefer disabled over hidden. */
  visible?: (ctx: CommandContext) => boolean
  /** When set, the row renders as a checkable toggle (a ✓ when true). */
  checked?: (ctx: CommandContext) => boolean
  run: (ctx: CommandContext) => void
}

/**
 * The studio's standing preconditions, each declared ONCE with the sentence that says
 * how to meet it. Spread into a command (`...NEEDS_PROJECT,`) so the test and its
 * reason can never drift apart, and so forty rows do not carry forty spellings of the
 * same sentence.
 */
const NEEDS_PROJECT = {
  enabled: (c: CommandContext) => inEditor(c),
  whyDisabled: () => 'Open a project first.',
} as const

const NEEDS_DOCUMENT = {
  enabled: (c: CommandContext) => c.hasDocument,
  whyDisabled: () => 'Open a document first.',
} as const

const NEEDS_EDITOR_VIEW = {
  enabled: (c: CommandContext) => c.view === 'editor',
  whyDisabled: () => 'Open a project first.',
} as const

/**
 * The writing itself has to be ON SCREEN, not merely open. A project view — the Brief,
 * Packaging, Deliverables, a material's page — HIDES the manuscript rather than
 * unmounting it (ADR 0023), and `transitionReadLens` does not clear it, so a lens has
 * nothing to switch while one is showing: it changes its own state and the writer sees
 * nothing happen, which is exactly what ADR 0047 exists to stop. Found in F5's review,
 * after the lens toggles moved from the manuscript masthead — where they were hidden
 * along with it — into the always-visible status bar.
 *
 * It is the LENSES only. `view.materialsBeside` looks like the same case and is not:
 * that one clears the project view on its way, so it always does what it says.
 */
const NEEDS_MANUSCRIPT = {
  enabled: (c: CommandContext) => inEditor(c) && c.editor?.manuscriptOnScreen !== false,
  whyDisabled: (c: CommandContext) =>
    inEditor(c) ? NEEDS_MANUSCRIPT_WHY : 'Open a project first.',
} as const

const NEEDS_LIBRARY_VIEW = {
  enabled: (c: CommandContext) => c.view === 'library',
  whyDisabled: () => 'Go back to the Library first.',
} as const

const NEEDS_SECTION = {
  enabled: (c: CommandContext) => c.editor?.selectedSection != null,
  whyDisabled: () => 'Put the cursor in a section first.',
} as const

const NEEDS_MATERIAL = {
  enabled: (c: CommandContext) => c.editor?.selectedMaterial != null,
  whyDisabled: () => 'Choose a material in the Navigator first.',
} as const

/** A row that exists to name a capability the studio does not have yet. */
const NOT_BUILT_YET = (what: string) =>
  ({ enabled: () => false, whyDisabled: () => what }) as const

/**
 * A registry entry: one command, or a contributor that builds commands from the live
 * context (the format list, the active format's export presets).
 */
export type CommandEntry = Command | ((ctx: CommandContext) => Command[])

/** In the editor and nowhere else — the library greys these out rather than hiding them. */
const inEditor = (ctx: CommandContext): boolean => ctx.editor !== null

/**
 * THE REGISTRY. Order here is the order on screen: within a menu, rows appear in this
 * order, and a top-level menu appears when its first command does. Labels are plain
 * user language, not internal feature names.
 *
 * THE SIX MENUS (N5): **File · Edit · Insert · Markers · View · Help.**
 *
 * It was File · Edit · View · Tools, and the menu audit
 * (`reference/menus-terminology-research-2026-08-17.md` Task 1) measured three faults
 * against the eight apps it compared — macOS HIG, Word, Google Docs, Scrivener, Final
 * Draft, Ulysses, Premiere and Final Cut:
 *
 *  · **Edit was the junk drawer.** Six section-scoped "mark this as X" rows sat flat
 *    beside Undo/Redo/Find. None of the eight put that many there; Final Draft and
 *    Premiere both give the shape its own menu (Production, Markers). The rows split
 *    into an **Insert** menu (things that put something into the piece) and a
 *    **Markers** menu (things that mark something already in it) — which fills the
 *    genuinely-missing Insert menu and decongests Edit with the same move, rather than
 *    adding an empty box.
 *  · **File interleaved four different promises** — save it here, get ONE file out,
 *    get a FOLDER out for somebody else, archive the WHOLE project in or out — as five
 *    nearly-adjacent rows distinguished only by their labels. The wording was fought
 *    over and settled (see `file.publish` below); the STRUCTURE never followed. Each
 *    promise is now its own separator group, so the menu draws the distinction the
 *    labels were carrying alone.
 *  · **Tools held exactly one row.** None of the eight ships a one-row menu. It folds
 *    into View, where `view.toggleShelf` already does the same job (raise the shelf) —
 *    and folding it is what leaves room for **Help**, since ADR 0013 caps the bar at
 *    six menus and a Help menu is one of the six the HIG says every app should carry.
 *
 * **No Window menu.** Not an oversight: there is no multi-window or multi-tab state to
 * manage, and a menu with nothing behind it would break this file's own disabled-never-
 * hidden law. It arrives with the state, or not at all.
 *
 * **IDS DO NOT MOVE WITH ROWS.** `edit.addSection` now lives on Insert and
 * `tools.review` on View, and both keep their ids — the same label-only discipline
 * ADR 0023 used for the Video script Format and ADR 0030 for "Short". An id is a stable
 * handle (saved layouts, the palette, tests); a menu is a place. Renaming ids to chase
 * a menu move would be churn with a migration attached.
 */
/**
 * One registry row per formatting mark (ADR 0035). Built from core's own declared order
 * rather than written out five times, so a kind cannot exist in the storage, on the bar
 * and in the stylesheet while quietly missing from the menu — which is exactly the drift
 * the Shorts label guard was added for in N3.
 *
 * They live in EDIT rather than in a Format menu of their own, and that is the six-menu
 * cap being kept rather than an opinion about where formatting belongs: ADR 0033 set the
 * bar at six and said a seventh needs its own decision, and N7 is not a chrome phase.
 * Edit is the honest second home — the history of your typing and what you do to the
 * words you have in hand — and the route a writer actually reaches for first is the
 * persistent formatting toolbar above the manuscript (ADR 0035 §7 made it the primary
 * one; the floating selection bar it once shared this row with was removed, ADR 0055).
 *
 * The label, the key and the greyed sentence all come from `shared/commandFacts.ts`,
 * which sits below this layer so the formatting TOOLBAR can read the same three facts
 * (ADR 0002 — a `pages/` file may not import from `app/`). F5's review found the toolbar
 * carrying a verbatim copy of the mark labels; one place is what stops that.
 *
 * Every row runs the SAME toggle the toolbar runs, which is what keeps "never the only
 * route" true in both directions.
 */
const FORMAT_COMMANDS: Command[] = TEXT_MARK_KINDS.map((kind) => {
  const shortcut = FORMAT_MARK_SHORTCUTS[kind]
  // Emphasis's second, stricter gate (ADR 0091): a spoken-delivery aid, so it also needs
  // `ctx.editor.spokenSurface` — a Format with a spoken read. The other six kinds never
  // check this. Worded and ordered exactly like `edit.addHeldBeat` below: the generic
  // "somewhere to act" condition first, the format-specific reason only once that one is
  // already true — the studio's law is disabled and never hidden, so a writer on a
  // Newsletter still sees the row and is told why.
  const spokenOk = (ctx: CommandContext) => kind !== 'emphasis' || ctx.editor?.spokenSurface === true
  const command: Command = {
    id: `edit.mark.${kind}`,
    label: FORMAT_MARK_LABELS[kind],
    menu: ['Edit'],
    group: 'formatting',
    // A caret in the writing is enough (F5): ⌘B with nothing selected arms the mark for
    // whatever is typed next, which is what every other editor does. This is the SAME
    // flag the toolbar greys on, so the key and the button can never disagree — and it
    // is deliberately NOT the stricter rule the three ANCHORED actions use (a comment, an
    // on-screen note, a passage link), which is about having words to anchor to.
    enabled: (ctx: CommandContext) =>
      inEditor(ctx) && ctx.editor?.canFormat === true && spokenOk(ctx),
    whyDisabled: (ctx: CommandContext) => {
      if (!inEditor(ctx)) return 'Open a project first.'
      if (ctx.editor?.canFormat !== true) return FORMAT_MARK_WHY
      return spokenOk(ctx) ? FORMAT_MARK_WHY : EMPHASIS_SURFACE_WHY
    },
    run: (ctx: CommandContext) => ctx.editor?.toggleFormatMark?.(kind),
  }
  return shortcut === undefined ? command : { ...command, shortcut }
})

const REGISTRY: CommandEntry[] = [
  // ---- File --------------------------------------------------------------
  //
  // `File ▸ New ▸ <format>` USED TO BE THE FIRST ROWS HERE, one per Format, and it is
  // gone (ADR 0049 §2). It was the menu-bar twin of the five loose-document tiles the
  // front door dropped one step earlier: the only two ways a document was ever born
  // outside a project. Dropping one and keeping the other would have left the fiction
  // standing in the harder-to-notice place, so both went together.
  //
  // Formats stay equal starting points (ADR 0007's rule, ADR 0049 §3's stated cut):
  // `File ▸ Add document ▸ <format>` below is the same one-row-per-Format list, built
  // from the same pack DATA, and it makes the document inside the project you are in.
  // What was removed is only the idea that a Format is a place to start living outside
  // one — which is also why there are not two near-identical Format submenus in this
  // menu, one greyed in the library and one greyed in the editor (ADR 0013).
  //
  // A project is a WORKSPACE YOU OPEN AND WORK INSIDE (ADR 0023, superseding the
  // earlier "a shelf in the library, never something you are inside" rule). So these
  // rows work from anywhere: starting a new project from inside another one simply
  // takes you into the new one, which is what every project-based tool does.
  //
  // One row per project TYPE, from the pack DATA — adding a type adds a row with no
  // code change here, exactly as the Format rows below do (ADR 0002).
  (ctx): Command[] =>
    ctx.projectTypes.map((type) => ({
      id: `file.newProject.${type.id}`,
      label: type.label,
      menu: ['File', 'New project'],
      group: 'new',
      run: (c: CommandContext) => c.newProjectOfType(type.id),
    })),
  // Add a blank document to the project you are already inside — the "+ by Documents"
  // action, as a menu row (ledger §1.6). One row per format, again from the DATA.
  //
  // A Format the project's TYPE caps at one, and already has, is GREYED rather than
  // hidden (ADR 0029; ADR 0013's own rule): a YouTube video project is one video's job and
  // holds one Script, and a row that vanished would leave the writer wondering where it
  // went instead of telling them the limit exists. Every other Format stays offered.
  (ctx): Command[] =>
    ctx.formats.map((format) => ({
      id: `file.addDocument.${format.id}`,
      label: format.label,
      menu: ['File', 'Add document'],
      group: 'new',
      enabled: (c: CommandContext) =>
        c.view === 'editor' && !c.formatsAtLimit.includes(format.id),
      whyDisabled: (c: CommandContext) =>
        c.view !== 'editor'
          ? 'Open a project first.'
          : `This project already has its ${format.label}.`,
      run: (c: CommandContext) => c.addDocument(format.id),
    })),
  /**
   * ADD DOCUMENT FROM SCRIPT (N9, ADR 0038) — one script, many outputs.
   *
   * One row per Format the OPEN document's Format declares it turns into. The list is
   * pack DATA read through `repurposeTargets`, the field ADR 0007 declared and nothing
   * ever read; adding a target is adding an id to a pack, exactly as File ▸ Add document
   * already works.
   *
   * **It was labelled "New from Script ▸" until F6 (C-049's naming half).** Three creation
   * submenus stood in one group under two leading verbs for one idea — New project ▸ ·
   * Add document ▸ · New from Script ▸ — so "New" meant a PROJECT in one row and a
   * DOCUMENT in the next, and the two rows that make a document did not look related at
   * all. The corpus entry
   * (`docs/studio/research/menu-ordering-and-command-names.md`) carries the published
   * rule: Microsoft's "Use modifiers as necessary to distinguish between similar
   * commands", whose own example is `Insert row above` / `Insert row below` — one stem,
   * the distinguishing word IN the label. So the two document-making rows now share the
   * stem and differ by the modifier, and each leading verb keeps exactly one meaning:
   * **New** brings a new PROJECT into being; **Add** puts a document into the project you
   * are already inside. That is Microsoft's fourth naming rule (one name, one command,
   * across the menu bar) applied to the verb, which is ADR 0039's law one level down.
   *
   * The guide's own remedy for three commands sharing a leading word — make that word a
   * submenu label — is **structurally unavailable here**: `Command.menu` is two levels
   * (`['File', 'Add document from Script']`), so `File ▸ Add ▸ document from Script ▸`
   * would need a third. Recorded rather than silently skipped; rule 1 is the remedy that
   * fits the model we have.
   *
   * **LABEL-ONLY.** Every id still says `file.newFromScript.*` (ADR 0039: ids, fields and
   * classes never move with a rename), which is why `contextMenus.ts` names the menu PATH
   * and had to follow, while nothing in the provider changed.
   *
   * It is NOT "Add document" with a copy step. Add document makes a BLANK document of any
   * Format; this one copies the words, records where they came from, and is offered only
   * where the pack says the two Formats are related. Keeping them apart is what lets the
   * blank route stay blank — and it is why the modifier says "from Script" rather than
   * the two rows being merged into one.
   *
   * GREYED, NEVER HIDDEN, in both off states. A submenu whose rows all vanished is a
   * submenu that vanished, so when a document turns into nothing the group still shows —
   * with ONE disabled row saying so in the Format's own word. That is the registry's own
   * rule for a command that does not apply (ADR 0013), and the same shape "Already a
   * Short document" takes one row up.
   */
  (ctx): Command[] => {
    if (ctx.repurposeTargets.length === 0) {
      const from = ctx.formatLabel
      return [
        {
          id: 'file.newFromScript.none',
          label: from ? `A ${from} is not made into anything else` : 'Open a document first',
          menu: ['File', 'Add document from Script'],
          group: 'new',
          ...NOT_BUILT_YET(
            from ? 'Only a script is made into other documents.' : 'Open a document first.',
          ),
          run: () => {},
        },
      ]
    }
    return ctx.repurposeTargets.map((target) => ({
      id: `file.newFromScript.${target.id}`,
      label: target.label,
      menu: ['File', 'Add document from Script'],
      group: 'new',
      ...NEEDS_EDITOR_VIEW,
      run: (c: CommandContext) => c.newFromScript(target.id),
    }))
  },
  // PROMISE 1 — "keep it here, in the studio."
  //
  // SAVE IS ALONE IN ITS GROUP, and that is the C-049 fix, not a tidy-up. Until F6 this
  // row shared a separator group with Rename…, Duplicate and Move to ▸ — Save sat one
  // (usually greyed) row from Duplicate, which is the single best-documented mis-pick
  // hazard in desktop software: OS X 10.7 Lion removed `Save As…` from the File menu and
  // put `Duplicate` in the slot it had occupied, and the conflation was bad enough that
  // 10.8 partly reversed it (`docs/studio/research/menu-ordering-and-command-names.md`).
  // The corpus's verdict is explicit about which lesson to take — Apple's own eventual
  // fix, one slot toggled by holding Option, is the WRONG one to copy; **separate them,
  // do not stack them.** Microsoft's Win32 guide supplies the mechanism ("Put separators
  // between the groups within a menu") and the reason the two were never one group in the
  // first place: its published standard File menu contains no Duplicate at all.
  //
  // F2 traced a live instance of this same mis-pick — a Save click landing on Duplicate —
  // to appearing chrome displacing rows under the pointer (ADR 0041). That fixed the
  // movement; this fixes the adjacency the movement exploited.
  {
    id: 'file.save',
    label: 'Save',
    menu: ['File'],
    group: 'save',
    shortcut: 'Mod+S',
    // The key and the menu tell the same story: nothing to save, nothing happens
    // (and never a second save on top of one still in flight).
    enabled: (c) => c.dirty && !c.saving,
    whyDisabled: (c) => (c.saving ? 'Saving now…' : 'Everything here is already saved.'),
    run: (c) => c.save(),
  },
  // THE DOCUMENT AS AN OBJECT — rename it, copy it, move it to another job. Three acts on
  // the document rather than on its words, and their own group since F6: nothing in here
  // saves anything, which is exactly what the separator above now says.
  {
    id: 'file.rename',
    label: 'Rename…',
    menu: ['File'],
    group: 'document',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.rename(),
  },
  {
    id: 'file.duplicate',
    label: 'Duplicate',
    menu: ['File'],
    group: 'document',
    shortcut: 'Mod+D',
    // Duplicate makes ANOTHER document of the open one's Format, so it obeys the same
    // one-Script limit `File ▸ Add document` and `Move to` do (ADR 0029 — one project is
    // one video's job). N3 enforced the cap at those two SURFACES and left Duplicate a
    // free second Script (OPEN-QUESTIONS A2f, confirmed from the owner's live tree). It
    // reads the SAME seam the Add rows read — `formatsAtLimit`, the Formats the project
    // may not take another of — against the open document's own `formatId`, and greys with
    // the Add row's own sentence. The label-null guard mirrors `Move to`: no document (or
    // a Format that resolves to no label) leaves the plain "Open a document first." reason.
    enabled: (c) =>
      c.hasDocument &&
      !(c.formatId !== null && c.formatLabel !== null && c.formatsAtLimit.includes(c.formatId)),
    whyDisabled: (c) =>
      c.hasDocument
        ? `This project already has its ${c.formatLabel}.`
        : 'Open a document first.',
    run: (c) => c.duplicate(),
  },
  /**
   * MOVE TO ▸ <project> — the document changes job (ADR 0016, re-homed by ADR 0049 §2).
   *
   * The act itself never went anywhere: `moveDocumentToProject` has been in the provider
   * since ADR 0016, with its dependency rule (a document still using Project-shared
   * material refuses to move) and its Undo. What it lost was its SURFACE — the old
   * document-first library listed every document with a "Move to ▸" pull-down on the row,
   * and the front door lists projects, not documents. Without a new home the studio would
   * have shipped a fallback project it asks writers to empty and no way to empty it.
   *
   * Its home is HERE, in the File menu, beside Rename and Duplicate — the other two acts
   * on the document as an object rather than on its words. Being a registry command is
   * what gives it three routes at once: the menu bar, the palette, and the project tree's
   * right-click on the document row, which names this menu PATH (`contextMenus.ts`) and
   * so cannot drift from it. That path form is the same one `File ▸ Add document from Script`
   * uses
   * and it exists precisely for a group whose rows are DATA — which is why this did not
   * need a submenu inside the context menu, a thing that file deliberately does not have.
   *
   * One row per destination, from `moveTargets`. GREYED, NEVER HIDDEN when there is
   * nowhere to go: a writer with one project is told that moving needs a second one
   * rather than finding an empty flyout (ADR 0013's rule, the shape
   * `Add document from Script` and `Link to source` already take).
   */
  (ctx): Command[] => {
    if (ctx.moveTargets.length === 0) {
      return [
        {
          id: 'file.moveTo.none',
          label: inEditor(ctx) ? 'No other project to move it to' : 'Open a project first',
          menu: ['File', 'Move to'],
          group: 'document',
          ...NOT_BUILT_YET(
            inEditor(ctx)
              ? 'Make another project first — File > New project.'
              : 'Open a project first.',
          ),
          run: () => {},
        },
      ]
    }
    return ctx.moveTargets.map((target) => ({
      id: `file.moveTo.${target.id}`,
      label: target.title.trim() || 'Untitled project',
      menu: ['File', 'Move to'],
      group: 'document',
      // ONE PROJECT, ONE SCRIPT — ON THE WAY IN TOO (ADR 0029). `File ▸ Add document`
      // has greyed the Script row on a project that already has one since N3; Move to
      // shipped without the same check and would happily carry a second Script into a
      // job that already had one, breaking D1 from the other direction. Same rule, same
      // sentence family, so a writer meets one explanation rather than two.
      enabled: (c: CommandContext) => c.hasDocument && target.blockedReason === undefined,
      whyDisabled: (c: CommandContext) =>
        !c.hasDocument ? 'Open a document first.' : (target.blockedReason ?? 'Open a document first.'),
      run: (c: CommandContext) => c.moveDocumentTo(target.id),
    }))
  },
  // PROMISE 2 — "one document, one file, for another program to read."
  // Format-aware: the rows come from the active format's `shipPresets` (DATA) resolved
  // to serializers, plus the universals every document can produce. A non-runnable
  // preset renders disabled, never faked.
  (ctx): Command[] =>
    ctx.exportEntries.map((entry) => ({
      // `entry.id` is already 'export.markdown' & co, so this reads 'file.export.markdown'.
      id: `file.${entry.id}`,
      label: entry.label,
      menu: ['File', 'Export'],
      group: 'export',
      enabled: (c: CommandContext) => c.hasDocument && !entry.disabled && entry.preset !== undefined,
      whyDisabled: (c: CommandContext) =>
        c.hasDocument
          ? `This document has nothing to put in a ${entry.label} yet.`
          : 'Open a document first.',
      run: (c: CommandContext) => {
        if (entry.preset) c.exportFile(entry.preset)
      },
    })),
  {
    // A folder to hand to somebody else. It sits between Export (one document, one
    // file) and the Project Copy pair (everything, so the studio can read it back).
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
    // The word itself lives in `shared/commandFacts.ts` now, because F6 gave the export
    // step a second standing surface — the project bar's trailing control (C-044) — and
    // the two must not be able to drift into two spellings. The "…" is the menu's own
    // convention for a row that opens something and stays this row's business.
    label: `${HANDOFF_LABEL}…`,
    // PROMISE 3, and its own group. Export above makes ONE file for another program;
    // this makes a FOLDER for another person. The two read alike in a flat list — that
    // is precisely the confusion the naming fight below was about — so the separator
    // now carries the distinction the two labels were carrying by themselves.
    menu: ['File'],
    group: 'handoff',
    enabled: (c) => c.editor?.canPublish === true,
    // Not "Write something first" any more (F6): `canPublish` is the project TYPE's
    // recipe and has never been about the words on the page — see the sentence's own
    // note in `commandFacts.ts` for why an imperative reason nobody can act on is worse
    // than a plain one.
    whyDisabled: (c) => (inEditor(c) ? HANDOFF_NO_RECIPE_WHY : 'Open a project first.'),
    run: (c) => c.editor?.publish?.(),
  },
  // PROMISE 4 — "the WHOLE project, out and back in." Neither of these is a document
  // and neither is for somebody else's program: they are the archive pair, and they
  // were the only two rows here that act on the project rather than on the writing —
  // ADR 0115 adds a third, `file.backupNow`, directly below in its own group. "The
  // only two" above described this menu before that unit; kept for its own historical
  // reasoning (why Export/Import naming was refused for THIS pair), superseded only
  // on that one count.
  {
    id: 'file.exportProject',
    /**
     * IT WAS "Save a Project Copy (.ktb)…" UNTIL F6, and the word that had to go is
     * **Save** (C-049's naming half). Two reasons, and the second is the decisive one.
     *
     *  · A writer scanning this menu met "Save" three times in three different senses —
     *    `Save`, `Save a Project Copy`, and the front door's own per-project button — with
     *    only the modifier telling them apart. Microsoft's fourth naming rule is one name,
     *    one command across the whole menu bar, which is ADR 0039's law stated for menus
     *    (`docs/studio/research/menu-ordering-and-command-names.md`).
     *  · **This row does not save.** It writes a file — including work you have not saved
     *    — and leaves the document exactly as dirty as it found it. A row wearing the word
     *    Save while the studio still says "unsaved" fails ADR 0047's whole test, and it is
     *    the shape of the corpus's best-documented mis-pick: OS X Lion's Duplicate in the
     *    Save As slot, whose lesson is *separate them, do not stack them*.
     *
     * The label now says the act and its destination, which is Microsoft's rule 1 (carry
     * the distinguishing modifier IN the label, as `Insert row above` does) — and it reads
     * nothing like its partner one row down, which was the defect.
     *
     * **Export/Import was considered for the pair and refused**, though it is the textbook
     * complementary naming: `Export ▸` two groups above already means one document → one
     * file for another PROGRAM, and giving the word a second scope here would blur exactly
     * the three-promise distinction the 2026-08-17 menu survey established and this menu's
     * separators now draw. "Open a Project Copy" was refused as untrue: the import is
     * additive — it mints fresh ids and adds to the Library — and opens nothing.
     *
     * AND THEN "Copy" HAD TO GO TOO (owner register issue 11, ADR 0134). The 2026-08-27
     * survey (`menu-ordering-and-command-names.md`, second pass §a) found the trade's own
     * working rule: **Export is for a format choice or a conversion; Download is the
     * one-click save of already-in-its-own-format bytes** (Twilio Paste #990; Microsoft
     * 365's own "Export ▸ Download as PDF"). `.ktb` offers no format choice — the closest
     * real precedent is Excalidraw's own menu row "Download as .excalidraw file", a tool
     * downloading ITS OWN native format. So the row now leads with the standard verb; the
     * "(.ktb)" suffix keeps the format named, and the "…" stays because the row still
     * opens a Save dialog (`saveKtb`'s native picker) before anything is written. The
     * noun "a copy" is deliberate: the file IS the Project Copy the row below reads back
     * (complementary nouns, different verbs — no rhyme, per the paragraph above).
     *
     * LABEL-ONLY: the id, the `.ktb` writer and every record's `exportProject` are
     * untouched.
     */
    label: 'Download a copy (.ktb)…',
    menu: ['File'],
    group: 'project-copy',
    // A COPY OF WHICH PROJECT? This row was live from the front door, where the answer
    // is "none" — it ran, found nothing to export and refused with a notice naming a
    // gesture that no longer exists ("Choose a Project in the Library…", the old
    // document-first home's project header). Its neighbours were already gated; this one
    // was simply missed. Greyed with the standing sentence now, exactly like them —
    // and the front door still offers a per-project "Download a copy" on every row, which
    // is the surface that CAN name one (ADR 0047: a greyed control carries its reason).
    ...NEEDS_PROJECT,
    run: (c) => c.exportProject(),
  },
  {
    id: 'file.importProject',
    // KEPT VERBATIM, deliberately. "Add" already means "bring one in" everywhere in this
    // menu, the act really is additive (fresh ids, nothing overwritten), and the front
    // door ships a button of the same name — one act, one name, on both surfaces. With
    // the row above renamed, the two no longer read as one sentence with a word swapped.
    label: 'Add a Project Copy (.ktb)…',
    menu: ['File'],
    group: 'project-copy',
    run: (c) => c.importProject(),
  },
  {
    id: 'file.backupNow',
    // "Back up now" is Time Machine's own menu-bar label for the same act — an
    // immediate, on-demand run of an automatic backup that otherwise happens on its
    // own cadence (research/local-first-data-safety.md §3). Its OWN group, not
    // `project-copy`'s: a backup and a manual export are close cousins a writer
    // would expect to find nearby (Microsoft's "complementary pairs stay adjacent"),
    // but they are not the same promise — one writes to a REMEMBERED folder on a
    // recurring cadence, the other opens a dialog every time — so they get their own
    // separator-fenced group, placed directly beside the pair they complement.
    label: 'Back up now',
    menu: ['File'],
    group: 'backup',
    ...NEEDS_PROJECT,
    run: (c) => c.backupNow(),
  },
  {
    id: 'file.importWriting',
    label: 'Import older writing (.txt, .md)…',
    menu: ['File'],
    group: 'import',
    ...NEEDS_LIBRARY_VIEW,
    run: (c) => c.openBackCatalogueImport(),
  },
  // The occasional actions on THIS document's history. Task 1 also recommended nesting
  // these under a submenu, because each is a second, thinner entrance to the Properties
  // dock's own History tab. Not taken here: nesting them is a navigation decision about
  // whether that second entrance should exist at all, and this phase's brief is the
  // grouping. They keep their own separator run, which is what stops them reading as
  // peers of Save and Export.
  {
    id: 'file.versionHistory',
    label: 'Version history',
    menu: ['File'],
    group: 'history',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.versionHistory(),
  },
  {
    id: 'file.compareVersions',
    label: 'Compare selected versions',
    menu: ['File'],
    group: 'history',
    enabled: (c) => c.editor?.canCompareVersions === true,
    whyDisabled: (c) =>
      inEditor(c) ? 'Tick two saved versions in History first.' : 'Open a project first.',
    run: (c) => c.editor?.compareVersions?.(),
  },
  {
    id: 'file.lockDraft',
    // "Name this draft…" — Google Docs' own "Name current version" family (owner register
    // issue 14, ADR 0134; `menu-ordering-and-command-names.md` second pass §c). It was
    // "Lock draft…", and no surveyed precedent for this act uses "Lock" — Docs names a
    // version, Scrivener takes a snapshot, and NEITHER locks anything, exactly like this
    // feature (the document stays fully editable). The word promised a protection that
    // was never built, failing ADR 0047's name-must-be-true test; the field this row
    // focuses was already labelled "Name this draft", so the menu now matches its own
    // form. The "…" is the promise every menu makes: this row settles nothing on the
    // spot, it opens the History tab with the cursor in the name field (non-modal).
    // LABEL-ONLY (ADR 0039): the id, `lockDraft` fields and `.ed-versions-lock-*`
    // classes never move.
    label: 'Name this draft…',
    menu: ['File'],
    group: 'history',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.lockDraft(),
  },
  {
    id: 'file.delete',
    // Says which document — and it is undoable (a sticky Undo notice), so it needs no
    // "are you sure?" gate in front of it (and so it correctly takes no "…", which is
    // the ellipsis rule: a row that will ask something first says so).
    label: (c) => (c.documentTitle ? `Delete "${shortenForLabel(c.documentTitle)}"` : 'Delete'),
    menu: ['File'],
    // FENCED ON BOTH SIDES, the same C-049 rule as the Save/Duplicate split above, applied
    // where the corpus found the other instance: Delete shared this group with Close, one
    // destructive row beside one that is not. Microsoft's published standard menu bar
    // fences Delete on both sides with separators (in Edit: Select all ⁄ Delete ⁄ Find…),
    // and Apple asks for destructive rows in a group of their own, marked
    // (`docs/studio/research/menu-ordering-and-command-names.md`).
    //
    // Apple's stronger form — destructive LAST in the menu — is not available and the
    // reason is written down rather than left to be re-derived: Preferences owns the tail
    // of this menu by an earlier decision (N6, the `File ▸ Preferences` convention), and
    // it acts on the studio rather than on this document. Fencing is the half of the rule
    // this menu can keep.
    group: 'delete',
    ...NEEDS_DOCUMENT,
    run: (c) => c.deleteDocument(),
  },
  {
    id: 'file.close',
    // NO SHORTCUT, on purpose (A2d, 2026-08-21). It used to print ⌘W, but browsers reserve
    // accel+W for closing the tab and never dispatch it to page content — `preventDefault`
    // cannot rescue it — so the row advertised a key that could never fire (Mozilla bug
    // 1052569; research/keyboard-and-popover-contracts.md). Do NOT re-add a Mod+W/T/N chord:
    // `shortcuts.test.ts`'s forbidden-key guard now fails the build on any of them.
    label: 'Close',
    menu: ['File'],
    group: 'close',
    ...NEEDS_EDITOR_VIEW,
    run: (c) => c.close(),
  },
  {
    id: 'file.preferences',
    // THE SETTINGS ROW, and its home is the convention rather than a preference of
    // ours. There is no application menu here (this is not a native Mac app), so the
    // two remaining conventions are Windows/Linux's `File ▸ Options`/`File ▸
    // Preferences` — Scrivener for Windows, and VS Code's `File ▸ Preferences ▸
    // Settings` on every platform. `Mod+,` is the shortcut every one of them uses, and
    // it is unclaimed here.
    //
    // Its own separator group: it acts on the STUDIO, while everything above it acts on
    // a document or a project. Enabled everywhere, including the library — a writer
    // must be able to set their pace or their theme before making a project (N6).
    label: 'Preferences…',
    menu: ['File'],
    group: 'preferences',
    shortcut: 'Mod+,',
    run: (c) => c.openPreferences(),
  },

  // ---- Edit --------------------------------------------------------------
  // What is left in Edit after N5 is what Edit means everywhere else: the history of
  // your typing, finding text, and the two link actions that operate on a text
  // SELECTION. The nine section-scoped rows that used to sit here moved to Insert and
  // Markers below — Edit was the largest menu in the app and none of the eight
  // compared tools puts that many "mark this as X" rows flat in it.
  {
    id: 'edit.undo',
    label: 'Undo',
    menu: ['Edit'],
    group: 'undo',
    shortcut: 'Mod+Z',
    enabled: (c) => c.canUndo,
    whyDisabled: () => 'Nothing to undo yet.',
    run: (c) => c.undo(),
  },
  {
    id: 'edit.redo',
    label: 'Redo',
    menu: ['Edit'],
    group: 'undo',
    shortcut: 'Mod+Shift+Z',
    enabled: (c) => c.canRedo,
    whyDisabled: () => 'Nothing to redo — you are at your latest change.',
    run: (c) => c.redo(),
  },
  ...FORMAT_COMMANDS,
  {
    id: 'edit.findReplace',
    label: 'Find and replace',
    menu: ['Edit'],
    group: 'find',
    shortcut: 'Mod+F',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.findReplace(),
  },
  {
    id: 'edit.linkSourcePassage',
    // The EXACT-pointer link (ADR 0020), as distinct from the coarse
    // Material↔Section link in the submenu below it (ADR 0008). Task 1 flagged that
    // the two labels read as one verb — "Link source passage" and, a row later,
    // "Link to source ▸" — and proposed relabelling both. Deliberately NOT done here:
    // that is a terminology change (the research's own Task 2), and this phase's brief
    // is the menu's STRUCTURE. Grouping them together is the structural half of the
    // answer, and it is the half that says they are two ways of doing one kind of
    // thing rather than two unrelated rows that happen to rhyme.
    label: 'Link source passage',
    menu: ['Edit'],
    group: 'links',
    enabled: (c) => inEditor(c) && c.editor?.canLinkSourcePassage === true,
    whyDisabled: (c) => (inEditor(c) ? LINK_SOURCE_PASSAGE_WHY : 'Open a project first.'),
    run: (c) => c.editor?.linkSourcePassage?.(),
  },
  // Link the section you are working in to one of your own sources. Rows come from the
  // DATA (this document's materials), the way File ▸ Add document comes from the formats — add a
  // material and it appears here, with no code change. Most links never come through
  // this menu at all: pasting from a material links itself (see `capturePaste`). This is
  // the way in for words you typed, or pasted from somewhere the studio can't recognise.
  (ctx): Command[] => {
    const rows: Command[] = ctx.materials.map((material) => ({
      id: `edit.link.${material.id}`,
      label: material.title.trim() || 'Untitled material',
      menu: ['Edit', 'Link to source'],
      group: 'links',
      ...NEEDS_SECTION,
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
        ...NOT_BUILT_YET('Add a material in the Navigator first.'),
        menu: ['Edit', 'Link to source'],
        group: 'links',
        run: () => {},
      },
    ]
  },
  /**
   * OPEN and REMOVE a material (ADR 0040 second addendum). The dock's own list is
   * gone, so these two rows — and the tree's right-click menu, which resolves to the
   * same registry commands (`contextMenus.ts`'s own parity rule) — are what makes a
   * material's own actions reachable from the menu bar and the palette too, exactly
   * like `edit.addSection`/`edit.removeSection` already do for a section. Both act on
   * `editor.selectedMaterial` — the material a right-click in the tree just picked —
   * which is null until then, so both sit greyed on an ordinary click through the menu.
   */
  {
    id: 'edit.openMaterial',
    label: (c) => {
      const name = c.editor?.selectedMaterial?.title
      const shown = name ? shortenForLabel(name) : null
      return shown ? `Open "${shown}"` : 'Open material'
    },
    menu: ['Edit'],
    group: 'materials',
    ...NEEDS_MATERIAL,
    run: (c) => {
      const id = c.editor?.selectedMaterial?.id
      if (id) c.editor?.openMaterial?.(id)
    },
  },
  {
    id: 'edit.removeMaterial',
    label: (c) => {
      const name = c.editor?.selectedMaterial?.title
      const shown = name ? shortenForLabel(name) : null
      return shown ? `Remove "${shown}"` : 'Remove material'
    },
    menu: ['Edit'],
    group: 'materials',
    ...NEEDS_MATERIAL,
    // The provider itself refuses to remove a still-linked material (unchanged by this
    // phase); this row does not duplicate that check, the same way `removeSection`
    // does not duplicate any of ITS own provider-side rules.
    run: (c) => {
      const id = c.editor?.selectedMaterial?.id
      if (id) c.removeMaterial(id)
    },
  },
  {
    id: 'edit.saveLine',
    // The craft drawer's memory (roadmap Phase 3). Deliberately plain: it keeps a COPY
    // of the words you highlighted, and they come back to you later while you are
    // writing something else. Available whenever a document is open — with nothing
    // selected it says so, rather than guessing which line was meant.
    //
    // Task 1 argues this row contradicts Craft's own "optional, pull-only, post-hoc"
    // posture by sitting in an always-visible menu, and would remove it. That is a
    // product call about a shipped feature's reachability, not a grouping one, so it
    // is left standing and left in Edit — it acts on the selection, which is what Edit
    // now means here. It takes its own separator run rather than joining the links.
    label: 'Save this line',
    menu: ['Edit'],
    group: 'memory',
    ...NEEDS_PROJECT,
    run: (c) => c.saveLine(),
  },

  // ---- Insert ------------------------------------------------------------
  /**
   * INSERT — the rows that put something INTO the piece (N5).
   *
   * Word, Google Docs and Scrivener all carry one; the studio had none, and Task 1's
   * finding is that its candidate content was already written and already in the wrong
   * place. The studio's document schema is plain prose (no images, no tables, no
   * footnotes), so an Insert menu here inserts what this product actually has:
   * structure (a section, a take, a held beat) and anchored notes (a comment, on-screen
   * text, a quote card). That makes this both the missing menu and the fix for Edit's
   * overcrowding, in one move rather than two.
   *
   * Add and Remove section sit together, against Task 1's skeleton, which put Remove
   * under Markers as "the delete-what-you-marked counterpart". Removing a section is
   * not a marking action and nothing else in Markers is about sections; a menu row's
   * nearest neighbour should be its own opposite. Markers keeps the marking verbs only.
   */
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
    menu: ['Insert'],
    group: 'sections',
    ...NEEDS_PROJECT,
    run: (c) => c.addSection(c.editor?.selectedSection?.id),
  },
  {
    id: 'edit.removeSection',
    label: (c) => {
      const name = c.editor?.selectedSection?.title
      const shown = name ? shortenForLabel(name) : null
      return shown ? `Remove "${shown}"` : 'Remove section'
    },
    menu: ['Insert'],
    group: 'sections',
    ...NEEDS_SECTION,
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
    menu: ['Insert'],
    group: 'alternates',
    enabled: (c) => (c.editor?.selectedSection?.body ?? '').trim().length > 0,
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : 'Write something in this section first — a take is an alternative to it.',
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
    menu: ['Insert'],
    group: 'alternates',
    enabled: (c) =>
      c.editor?.selectedSection != null && c.editor.heldBeatsDeclared,
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : 'This format does not use Held Beats.',
    run: (c) => c.editor?.addHeldBeat(),
  },
  {
    id: 'edit.addComment',
    label: 'Add comment',
    menu: ['Insert'],
    group: 'notes',
    shortcut: ADD_COMMENT_SHORTCUT,
    enabled: (c) => inEditor(c) && c.editor?.canAddComment === true,
    whyDisabled: (c) => (inEditor(c) ? SINGLE_SECTION_SELECTION_WHY : 'Open a project first.'),
    run: (c) => c.editor?.addComment?.(),
  },
  {
    // On-screen text and quote cards start from the same gesture a comment does — a
    // selected line — so they sit beside it and share its enabled state (ADR 0025). This
    // row and the right-click menu's own fenced group are the two standing routes now
    // that the floating selection bar, which once carried a third, is gone (ADR 0055).
    id: 'edit.addOnScreenText',
    label: 'Add on-screen text',
    menu: ['Insert'],
    group: 'notes',
    enabled: (c) => inEditor(c) && c.editor?.canAddScreenNote === true,
    whyDisabled: (c) =>
      inEditor(c)
        ? 'Select the line of script this belongs to first.'
        : 'Open a project first.',
    run: (c) => c.editor?.addOnScreenText?.(),
  },
  {
    id: 'edit.addQuoteCard',
    label: 'Add quote card',
    menu: ['Insert'],
    group: 'notes',
    enabled: (c) => inEditor(c) && c.editor?.canAddScreenNote === true,
    whyDisabled: (c) =>
      inEditor(c)
        ? 'Select the line of script this belongs to first.'
        : 'Open a project first.',
    run: (c) => c.editor?.addQuoteCard?.(),
  },
  {
    // A shot-list row starts from the same gesture — a selected passage the shot covers
    // (ADR 0025 addendum) — so it sits beside the two above and shares their shape.
    id: 'edit.addShotRow',
    label: 'Add to shot list',
    menu: ['Insert'],
    group: 'notes',
    enabled: (c) => inEditor(c) && c.editor?.canAddShotRow === true,
    whyDisabled: (c) =>
      inEditor(c)
        ? 'Select the passage in the script this shot covers first.'
        : 'Open a project first.',
    run: (c) => c.editor?.addShotRow?.(),
  },
  {
    // Mark a passage "keep as-is (do not translate)" — a brand, a legal name, a quotation
    // — from the same selection gesture (LEX-037, ADR 0072). Offered only where this
    // project type declares translations (the real condition; the mark is a translation
    // aid). The web's own words for the act are the label.
    id: 'edit.addDoNotTranslate',
    label: 'Keep as-is (do not translate)',
    menu: ['Insert'],
    group: 'notes',
    enabled: (c) => inEditor(c) && c.editor?.canAddDoNotTranslate === true,
    whyDisabled: (c) =>
      inEditor(c)
        ? 'Select the phrase in the script to keep as-is first.'
        : 'Open a project first.',
    run: (c) => c.editor?.addDoNotTranslate?.(),
  },
  {
    // Place a pronunciation guide at a word's first mention (ADR 0073) — the same selection
    // gesture, beside the two above. UNIVERSAL to any spoken script: unlike do-not-translate,
    // it is NOT gated on a deliverable node, only on a live selection to place it on. The
    // respelling shows in small print after the word and in the teleprompter.
    id: 'edit.addPronunciation',
    label: 'Add pronunciation guide',
    menu: ['Insert'],
    group: 'notes',
    enabled: (c) => inEditor(c) && c.editor?.canAddPronunciation === true,
    whyDisabled: (c) =>
      inEditor(c)
        ? 'Select the word at its first mention in the script first.'
        : 'Open a project first.',
    run: (c) => c.editor?.addPronunciation?.(),
  },
  {
    // A breath mark is a POINT, not a selection (ADR 0091 piece 2) — it shares Held
    // Beat's own gate shape (a caret in a section, plus a per-Format condition) rather
    // than the selection gate every row above it needs. Worded and ordered exactly like
    // `edit.mark.emphasis`'s own two-tier sentence: the generic "no section" condition
    // first, the format-specific one second.
    //
    // ⌥⌘R (2026-08-27, ADR 0091 addendum): the menu+shortcut pair is the surveyed
    // convention for a point-insert action (Word/Docs Insert ▸ Footnote Ctrl+Alt+F,
    // Insert ▸ Comment Ctrl+Alt+M — this studio's own ⌥⌘M sits in that family). R is
    // bReath: B itself is the Navigator's ⌥⌘B (Scrivener's Binder chord), so the
    // mnemonic falls to the second letter. Deliberately NO toolbar button (T5: the
    // toolbar's real common core is formatting, never object insertion).
    id: 'edit.addBreathMark',
    label: 'Add breath mark',
    menu: ['Insert'],
    group: 'notes',
    shortcut: 'Mod+Alt+R',
    enabled: (c) => c.editor?.selectedSection != null && c.editor?.spokenSurface === true,
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : BREATH_MARK_SURFACE_WHY,
    run: (c) => c.editor?.addBreathMark?.(),
  },

  // ---- Markers -----------------------------------------------------------
  /**
   * MARKERS — the rows that mark something already written (N5).
   *
   * The name is borrowed, not invented: Premiere's Markers menu and Final Draft's
   * Production menu are the two places this exact shape of command already lives in
   * the tools this studio is measured against. Three verbs, and every one of them
   * flips a mark on the section the writer is in, changing not one word of the prose.
   *
   * It is a small menu on purpose. A marking verb has a home that is obviously not
   * Edit and obviously not Insert, and three rows in the right place beat nine rows in
   * the wrong one.
   */
  {
    id: 'edit.toggleReel',
    // "Mark this moment as a Short" (surface brief 002). Same "acts on the section you
    // are in" story as the rows above, and the label says which WAY it will flip — a
    // menu row should never leave you guessing whether it marks or un-marks.
    //
    // The WORD is "Short" and the ID stays `edit.toggleReel`, which is the label-only
    // rule D5 confirmed and ADR 0030 wrote down: every document on disk carries
    // `section.reel`, and a writer who marks a moment here has to find it again under
    // "Shorts to cut" in the tree. A guard test fails if "Reel" comes back.
    label: (c) => {
      const selected = c.editor?.selectedSection
      if (!selected) return 'Mark as a Short'
      const name = selected.title ? shortenForLabel(selected.title) : null
      if (selected.reel) {
        return name ? `Remove Short mark from "${name}"` : 'Remove Short mark'
      }
      return name ? `Mark "${name}" as a Short` : 'Mark as a Short'
    },
    menu: ['Markers'],
    group: 'shorts',
    ...NEEDS_SECTION,
    run: (c) => {
      const id = c.editor?.selectedSection?.id
      if (id) c.toggleReel(id)
    },
  },
  {
    id: 'edit.promoteShort',
    /**
     * "Make this a Short document" (ADR 0037 §4) — the item ADR 0023 logged as deferred.
     *
     * It sits with the marking verbs because it acts on the section the writer is in,
     * exactly like the row above it, and because the mark is its precondition: a short
     * has to BE one before it can become a document. The word is the pack's, not this
     * file's, so a production kind that cuts into a different Format says so itself.
     *
     * GREYED, never hidden, in all three of its off states — no section, no mark, or
     * already promoted — which is the registry's own rule for a command that does not
     * apply, and the reason a writer can see the limit rather than wonder about it.
     */
    label: (c) => {
      const action = c.shortPromotion?.action ?? 'Make this a Short document'
      const selected = c.editor?.selectedSection
      if (selected && c.shortPromotion?.alreadyPromoted(selected.id)) {
        return 'Already a Short document'
      }
      const name = selected?.title ? shortenForLabel(selected.title) : null
      return name ? `${action}: “${name}”` : action
    },
    menu: ['Markers'],
    group: 'shorts',
    enabled: (c) => {
      const selected = c.editor?.selectedSection
      if (!selected || selected.reel !== true) return false
      if (!c.shortPromotion) return false
      return !c.shortPromotion.alreadyPromoted(selected.id)
    },
    whyDisabled: (c) => {
      const selected = c.editor?.selectedSection
      if (!selected) return 'Put the cursor in a section first.'
      if (selected.reel !== true) return 'Mark this section as a Short first.'
      if (c.shortPromotion?.alreadyPromoted(selected.id) === true) {
        return 'This Short already has its own document.'
      }
      return 'Open a project first.'
    },
    run: (c) => {
      const id = c.editor?.selectedSection?.id
      if (id) c.promoteShort(id)
    },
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
    menu: ['Markers'],
    group: 'promises',
    ...NEEDS_SECTION,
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
    menu: ['Markers'],
    group: 'promises',
    enabled: (c) => c.editor?.selectedSection != null && c.openPromises.length > 0,
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : 'Mark a section as a Setup first — a payoff answers one.',
    run: (c) => {
      const sectionId = c.editor?.selectedSection?.id
      const promise = c.openPromises.at(-1)
      if (sectionId && promise) c.markPromisePayoff(promise.id, sectionId)
    },
  },
  // ---- View --------------------------------------------------------------
  /**
   * THE WAY BACK, IN THE MENU BAR TOO (F6, C-045).
   *
   * The visible control is the project bar's leading slot; this is the same action, from
   * the registry, so the button, this row and the command palette cannot mean three
   * different things (ADR 0013 — one wiring seam). It matters most in the exact state the
   * defect is about: with `View ▸ Hide panels` used, the tree that was the way back is
   * gone, and the menu bar is still there.
   *
   * It also gives the studio's own greyed reason somewhere to point. Five lens rows and
   * the status bar's toggles have been telling writers "Go back to the script first."
   * (`NEEDS_MANUSCRIPT_WHY`) since F5, in a studio where no control did that.
   *
   * The label IS the destination sentence, from the page (`editor.back`), because only
   * the page knows what is showing — so this row reads "Back to the Library" over the
   * writing and "Back to “Script”" over Packaging, and never states a destination it
   * would not actually go to.
   *
   * **NO KEYBOARD SHORTCUT, deliberately, and neither of the two candidates is a
   * near miss.** Escape is dismissal, not navigation: the APG gives it to menus and
   * popovers, macOS gives it to Cancel, this studio already gives it to `useInlineRename`
   * and `useInlineConfirm` — and every project view is a FORM full of fields those
   * hooks' meaning applies inside. No source found extends Escape to a swapped surface
   * (`research/sub-surfaces-and-the-way-back.md`), and VS Code's Zen mode needs a DOUBLE
   * press for exactly this collision. ⌘[ is macOS's real Back key (Finder, Safari) but
   * it is punctuation, which the ARIA authoring practices single out as unsafe across
   * keyboard layouts — the same reason recorded in the F5 note above this section, in a
   * studio used in Arabic.
   */
  {
    id: 'view.back',
    label: (c) => c.editor?.back.accessibleName ?? 'Back',
    menu: ['View'],
    group: 'back',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.back.go(),
  },

  // The three container toggles. Each row is named for the panel it shows, so the menu
  // and the panel's own title bar always say the same word (ADR 0013's containers:
  // Navigator · Properties · Shelf).
  //
  // ── THE KEYS MOVED IN F5, AND THE REASON IS WORTH KEEPING ──────────────────
  //
  // This trio used to be ⌘B / ⌥⌘B / ⌘J, which is Zed's left/right/bottom dock scheme
  // key for key — and it is VS Code's ⌘B too. That works in a code editor for exactly
  // one reason: a code editor has no Bold. Ported into a writing studio the collision is
  // structural, not bad luck. `edit.mark.bold` also claims ⌘B, wins on registry order,
  // and the Navigator's binding was simply dead while its menu row went on printing
  // "⌘B" at the writer. `shortcuts.test.ts` now makes that class of defect fail a build.
  //
  // The fix moves BOTH, because moving only the Navigator would have landed it on the
  // Properties key. It is a swap onto each panel's own documented convention:
  //  · ⌥⌘B is Scrivener's Binder — the one shipping app whose left pane is literally a
  //    binder, and it carries ⌥⌘B for it while ⌘B stays Bold, which is the proof the
  //    pair coexists in a writing app rather than an argument that it should.
  //  · ⌥⌘I is the platform's own inspector key: Apple lists Option-Command-I as
  //    "display an inspector window", Scrivener's Inspector uses it, and so do Pages'
  //    right-hand sidebars. Properties is this studio's inspector (ADR 0013), so it was
  //    the odd one out at ⌥⌘B, matching nothing but Zed's right dock.
  // Both are LETTERS, which the ARIA spec singles out as the only key class safe across
  // keyboard layouts — digits and punctuation often need a modifier to type at all, and
  // this studio is used in Arabic. Recorded in the research corpus with the sources, and
  // with the one honest tension: Apple's HIG advises against building a shortcut by
  // adding a modifier to an unrelated command's key, which ⌥⌘B beside ⌘B does. Scrivener
  // does it anyway in this exact product category, and that precedent is what decided it.
  {
    id: 'view.toggleSections',
    label: 'Show navigator',
    menu: ['View'],
    shortcut: 'Mod+Alt+B',
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.showSections ?? false,
    run: (c) => c.editor?.toggleSections(),
  },
  {
    id: 'view.toggleProperties',
    label: 'Show properties',
    menu: ['View'],
    shortcut: 'Mod+Alt+I',
    ...NEEDS_PROJECT,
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
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.showShelf ?? false,
    run: (c) => c.editor?.toggleShelf(),
  },
  {
    id: 'tools.review',
    // Raises the shelf on Findings and runs the checks — the row starts the thing it
    // names, rather than just revealing a panel with a Run button in it.
    //
    // It was the ONLY row in a top-level Tools menu, and none of the eight tools Task 1
    // compared ships a one-row menu. It folds in here because that is what it actually
    // does: raise the shelf, exactly as `view.toggleShelf` above it does — it just
    // raises it on a particular tab and starts the checks. The id stays `tools.review`
    // (see the registry header: ids do not move with rows). Folding it is also what
    // frees the sixth menu slot for Help, since ADR 0013 caps the bar at six.
    //
    // Its own separator run: the three rows above are toggles that show a container,
    // and this one runs something.
    label: 'Review writing',
    menu: ['View'],
    group: 'review',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.review(),
  },
  {
    id: 'view.lens.focus',
    // The reading/writing LENSES — the same state the manuscript header's chips drive,
    // so menu, key and chip are three handles on one switch.
    label: 'Focus lens',
    menu: ['View'],
    group: 'lenses',
    shortcut: 'Mod+Shift+F',
    ...NEEDS_MANUSCRIPT,
    checked: (c) => c.editor?.focusLens ?? false,
    run: (c) => c.editor?.toggleFocusLens(),
  },
  {
    id: 'view.lens.skim',
    label: 'Skim',
    menu: ['View'],
    group: 'lenses',
    shortcut: 'Mod+Shift+K',
    ...NEEDS_MANUSCRIPT,
    checked: (c) => c.editor?.skimLens ?? false,
    run: (c) => c.editor?.toggleSkimLens(),
  },
  {
    id: 'view.lens.reels',
    // Shorts reads ONLY the marked sections, in order — the playback half of the mark
    // (ADR 0008). No shortcut: it is a lens you reach for now and then, not one you
    // flip mid-sentence. Turning it on turns Skim off (they both replace the page) —
    // that rule lives with the lens state, not here. The id stays `reels` and the word
    // is "Shorts" (ADR 0030, label-only).
    label: 'Shorts',
    menu: ['View'],
    group: 'lenses',
    ...NEEDS_MANUSCRIPT,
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
    ...NEEDS_MANUSCRIPT,
    checked: (c) => c.editor?.coverageLens ?? false,
    run: (c) => c.editor?.toggleCoverageLens(),
  },
  {
    id: 'view.lens.teleprompter',
    // The script as the presenter will read it (ADR 0036 §1) — prompter type, one
    // sentence to a line, playing at the labelled speaking clock. It is the fifth lens
    // and the fourth in this exclusive family, and the roadmap's own "cold read /
    // typeset lenses" row for this format.
    //
    // No shortcut, on the same rule as Shorts and Coverage: a lens you reach for between
    // passes, not one you flip mid-sentence.
    label: 'Teleprompter',
    menu: ['View'],
    group: 'lenses',
    ...NEEDS_MANUSCRIPT,
    checked: (c) => c.editor?.prompterLens ?? false,
    run: (c) => c.editor?.togglePrompterLens(),
  },
  {
    id: 'view.lens.preview',
    // The script played through as a video mockup (ADR 0074) — the fifth read lens and
    // the fifth in this exclusive family: turning it on puts whichever other lens was up
    // away. No shortcut, on the same rule as Shorts, Coverage and the Teleprompter: a lens
    // you reach for between passes, not one you flip mid-sentence. The word "Preview" is a
    // generic word (no vocabulary row).
    label: 'Preview',
    menu: ['View'],
    group: 'lenses',
    ...NEEDS_MANUSCRIPT,
    checked: (c) => c.editor?.previewLens ?? false,
    run: (c) => c.editor?.togglePreviewLens(),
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
   * actions lead and the four checkboxes follow, in declaration order (the fourth —
   * shot passages — arrived with ADR 0054).
   */
  {
    id: 'view.marks.all',
    label: 'All',
    menu: ['View', 'Marks'],
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.setAllMarks(true),
  },
  {
    id: 'view.marks.none',
    label: 'None',
    menu: ['View', 'Marks'],
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.setAllMarks(false),
  },
  {
    id: 'view.marks.comments',
    label: 'Comments',
    menu: ['View', 'Marks'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.marks.comments ?? true,
    run: (c) => c.editor?.toggleMark('comments'),
  },
  {
    id: 'view.marks.sourceLinks',
    // "Source links", the words the Edit menu and the Materials panel already use for
    // the exact Material-passage pointer (ADR 0020) — never "lineage" or "provenance".
    label: 'Source links',
    menu: ['View', 'Marks'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.marks.sourceLinks ?? true,
    run: (c) => c.editor?.toggleMark('sourceLinks'),
  },
  {
    id: 'view.marks.screenNotes',
    // One row for the family, not one per kind: on-screen text and quote cards are one
    // anchored family with two kinds (ADR 0025), and they mark the writing identically.
    label: 'Screen-note anchors',
    menu: ['View', 'Marks'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.marks.screenNotes ?? true,
    run: (c) => c.editor?.toggleMark('screenNotes'),
  },
  {
    id: 'view.marks.shotPassages',
    // The fourth anchored kind, drawn at last (ADR 0054, closing B9(1)). The label is
    // the deliverables pack's OWN word for the shot list — the same value the selection
    // bar, the menu row and the tree already show — resolved on the editor bridge, so
    // this row can never call the feature something the pack does not (ADR 0002).
    label: (c) => c.editor?.shotListLabel ?? 'Shot list',
    menu: ['View', 'Marks'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.marks.shotPassages ?? true,
    run: (c) => c.editor?.toggleMark('shotPassages'),
  },
  {
    id: 'view.marks.doNotTranslate',
    // The fifth anchored kind (LEX-037, ADR 0072). "Kept as-is" is the studio's own
    // universal word for the mark — like the "Comments" and "Source links" rows above it,
    // which are hardcoded here rather than pack-read, because a do-not-translate mark is a
    // studio-wide concept (not a per-deliverable node with a configurable pack label).
    label: 'Kept as-is',
    menu: ['View', 'Marks'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.marks.doNotTranslate ?? true,
    run: (c) => c.editor?.toggleMark('doNotTranslate'),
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
    ...NEEDS_PROJECT,
    checked: (c) => (c.editor?.editorWidth ?? 'standard') === 'standard',
    run: (c) => c.editor?.setEditorWidth('standard'),
  },
  {
    id: 'view.width.wide',
    label: 'Wide',
    menu: ['View', 'Editor width'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.editorWidth === 'wide',
    run: (c) => c.editor?.setEditorWidth('wide'),
  },
  {
    id: 'view.width.full',
    label: 'Full',
    menu: ['View', 'Editor width'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.editorWidth === 'full',
    run: (c) => c.editor?.setEditorWidth('full'),
  },

  /**
   * VIEW ▸ TEXT SIZE — how big the reading/writing text is (ADR 0057,
   * research/editor-zoom-and-type-size.md).
   *
   * The editor-font-size model iA Writer, Ulysses and Scrivener's own "Zoom" all use, not
   * page zoom (Word/Docs/Pages scale a whole page as a percentage, which this studio has
   * no page metaphor to preserve for — ADR 0003). No `⌘+`/`⌘−`/`⌘0`: confirmed three ways
   * in the research entry that chord is the BROWSER's own page-zoom shortcut in every
   * desktop browser and is never dispatched to page JavaScript, which is why Google Docs
   * — this studio's closest cohort member — ships the same click-only control this row
   * does. Three named steps, the exact `view.width.*` discipline right above, for the
   * exact same reason: "a drag would invite a writer to land on a measure nobody chose."
   * A plain writer preference, not part of the layout, so it is unaffected by Default
   * layout / Save layout / Restore layout, the same as `theme` and `rightClick`.
   */
  {
    id: 'view.textSize.standard',
    label: 'Standard',
    menu: ['View', 'Text size'],
    ...NEEDS_PROJECT,
    checked: (c) => (c.editor?.textSize ?? 'standard') === 'standard',
    run: (c) => c.editor?.setTextSize('standard'),
  },
  {
    id: 'view.textSize.large',
    label: 'Large',
    menu: ['View', 'Text size'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.textSize === 'large',
    run: (c) => c.editor?.setTextSize('large'),
  },
  {
    id: 'view.textSize.largest',
    label: 'Largest',
    menu: ['View', 'Text size'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.textSize === 'largest',
    run: (c) => c.editor?.setTextSize('largest'),
  },

  /**
   * VIEW ▸ MATERIALS BESIDE THE SCRIPT — the Centre's one companion pane, wholesale
   * (ADR 0031, reworked as an accordion of every material by ADR 0040). The masthead's
   * Materials chip drives the exact same switch; this is its View-menu handle.
   *
   * NOT `NEEDS_MANUSCRIPT`, unlike the five lenses above, and the difference is real:
   * `toggleBesidePane` clears the project view on its way (`EditorPage`), so asking for
   * the pane from inside Packaging takes you back to the script and opens it. It always
   * does what it says.
   */
  {
    id: 'view.materialsBeside',
    label: 'Materials beside the script',
    menu: ['View'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.besidePaneOpen ?? false,
    run: (c) => c.editor?.toggleBesidePane?.(),
  },

  /**
   * VIEW ▸ READ BESIDE — one material's OWN row in that pane (ADR 0031, N4; ADR 0040
   * changes what asking for a row DOES, not the row itself).
   *
   * Scrivener's `View ▸ Editor Layout ▸ Split`, Ulysses' Split View / Second Editor and
   * Word's `View ▸ View Side by Side` are the same command in three tools, and the
   * wording here is the plainest of the three. Rows come from the DATA — this
   * document's materials — exactly as `Edit ▸ Link to source` does, so adding a source
   * adds a row with no code change.
   *
   * `checked` is now "open AND this one expanded" — the pane holds every material at
   * once, so a tick says which are actually showing their text right now, not which one
   * swapped in.
   */
  (ctx): Command[] => {
    const rows: Command[] = ctx.materials.map((material) => ({
      id: `view.readBeside.${material.id}`,
      label: material.title.trim() || 'Untitled material',
      menu: ['View', 'Read beside'],
      ...NEEDS_PROJECT,
      checked: (c: CommandContext) =>
        (c.editor?.besidePaneOpen ?? false) && (c.editor?.isBesideExpanded?.(material.id) ?? false),
      run: (c: CommandContext) => c.editor?.readBeside?.(material.id),
    }))
    if (rows.length > 0) return rows
    // Disabled, never hidden: a submenu that vanishes teaches the writer nothing.
    return [
      {
        id: 'view.readBeside.none',
        label: 'No materials yet',
        ...NOT_BUILT_YET('Add a material in the Navigator first.'),
        menu: ['View', 'Read beside'],
        run: () => {},
      },
    ]
  },

  /**
   * READ BESIDE — the generic, single-target version (ADR 0040 second addendum), for
   * the material a right-click just picked in the tree rather than every material at
   * once. The `Read beside` submenu above is still the DATA-driven list ("adding a
   * source adds a row"); this is what the tree's own context menu resolves to, so that
   * menu carries a real menu-bar-reachable command the way `contextMenus.ts` requires,
   * without a submenu row of its own to reach for by id (its id is fixed; the
   * submenu's are not).
   */
  {
    id: 'view.readBesideMaterial',
    label: (c) => {
      const name = c.editor?.selectedMaterial?.title
      const shown = name ? shortenForLabel(name) : null
      return shown ? `Read "${shown}" beside the script` : 'Read beside the script'
    },
    menu: ['View'],
    ...NEEDS_MATERIAL,
    checked: (c) => {
      const id = c.editor?.selectedMaterial?.id
      if (!id) return false
      return (c.editor?.besidePaneOpen ?? false) && (c.editor?.isBesideExpanded?.(id) ?? false)
    },
    run: (c) => {
      const id = c.editor?.selectedMaterial?.id
      if (id) c.editor?.readBeside?.(id)
    },
  },

  {
    id: 'view.defaultLayout',
    label: 'Default layout',
    menu: ['View'],
    group: 'layout',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.defaultLayout(),
  },
  {
    id: 'view.hidePanels',
    // Named for what it does to the LAYOUT. "Focus" belongs to the writing lens above —
    // two different features must not share one word.
    label: 'Hide panels',
    menu: ['View'],
    group: 'layout',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.hidePanels(),
  },
  {
    id: 'view.saveLayout',
    label: 'Save current layout',
    menu: ['View'],
    group: 'layout',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.saveLayout(),
  },
  {
    id: 'view.restoreLayout',
    label: 'Restore saved layout',
    menu: ['View'],
    group: 'layout',
    enabled: (c) => c.editor !== null && c.editor.hasSavedLayout,
    whyDisabled: (c) =>
      inEditor(c)
        ? 'Use “Save this layout” first — then this puts the panels back where they were.'
        : 'Open a project first.',
    run: (c) => c.editor?.restoreLayout(),
  },

  // ---- Help --------------------------------------------------------------
  /**
   * HELP — the sixth menu, and the one Apple's HIG names as one of the six every Mac
   * app should carry. All eight tools Task 1 compared have one; the studio had none.
   *
   * It is deliberately thin, because the studio genuinely has almost nothing to put in
   * it yet. The real Help home — searchable in-app pages, and Scrivener's proven
   * tutorial-project pattern — is N6, the phase after this one, and it is the phase
   * that also removes the 60+ hardcoded instruction labels this product currently
   * teaches itself through. Shipping the menu now is what makes the ⌘K row conventional
   * and gives N6 somewhere to land.
   */
  {
    id: 'view.commandPalette',
    // The mouse/menu way into ⌘K — not just a keyboard shortcut. It sat at the end of
    // View, and Task 1's point is that a palette is not a View concern at all: it is a
    // power-user accelerator OVER the menus, which is why VS Code, Figma, Notion and
    // Linear either put it under Help ("Show All Commands") or leave it out of the bar
    // entirely. Now that Help exists, this is its home. The id keeps its `view.` prefix
    // for the same reason `tools.review` keeps its `tools.` one.
    //
    // Available everywhere (library or editor), same as the palette itself. The row
    // exists for discoverability and for a click to open it; ⌘K itself is still handled
    // directly in AppShell (see its comment) so the palette keeps opening even while a
    // menu is open.
    label: 'Command palette',
    menu: ['Help'],
    group: 'palette',
    shortcut: 'Mod+K',
    run: (c) => c.openPalette(),
  },
  {
    id: 'help.home',
    // Real as of N6. It was a labelled placeholder ("coming in a later phase") for
    // exactly one phase, which is what ADR 0004 asks of a row that does not work yet —
    // say so plainly rather than be absent or be present and silently dead.
    label: 'Studio help',
    menu: ['Help'],
    group: 'help',
    run: (c) => c.openHelp(null),
  },
  {
    id: 'help.tutorial',
    // Scrivener puts its interactive tutorial on the Help menu, and so does this. It is
    // not in `File ▸ New project` on purpose: that menu lists the kinds of production a
    // writer chooses between, and a tutorial is not one of them (the type carries
    // `hidden` for exactly this).
    //
    // It makes a REAL project — same records, same tree, same Save, deletable like any
    // other — so it goes through `newProjectOfType` like every other type rather than
    // through a route of its own.
    label: 'Open the tutorial project',
    menu: ['Help'],
    group: 'help',
    run: (c) => c.openTutorial(),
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

/**
 * Every command that has a keyboard shortcut, as plain rows for the Preferences window
 * (N6). Resolved from the ONE registry against the live context, so the Shortcuts page
 * cannot claim a key the menu bar does not have — and it is built HERE, in the app
 * layer, because a page may not import this file (ADR 0002).
 *
 * Commands with no shortcut are left out on purpose: that page answers "what are my
 * keys". The palette already answers "what can the studio do".
 */
export function buildShortcutRows(
  ctx: CommandContext,
): { id: string; path: string; label: string; keys: string }[] {
  const rows: { id: string; path: string; label: string; keys: string }[] = []
  for (const command of resolveCommands(ctx)) {
    if (!command.shortcut || command.menu.length === 0) continue
    rows.push({
      id: command.id,
      path: command.menu.join(' > '),
      label: commandLabel(command, ctx),
      keys: formatShortcut(command.shortcut),
    })
  }
  return rows
}

export function commandLabel(command: Command, ctx: CommandContext): string {
  return typeof command.label === 'function' ? command.label(ctx) : command.label
}

export function commandEnabled(command: Command, ctx: CommandContext): boolean {
  return command.enabled?.(ctx) ?? true
}

/**
 * Why this command is greyed, or null when it is not (F4, C-041). Every command that
 * can be disabled declares this — `CommandAvailability` makes the pair a type error to
 * separate — so this can never be the reason a greyed row says nothing.
 */
export function commandUnavailableReason(command: Command, ctx: CommandContext): string | null {
  if (commandEnabled(command, ctx)) return null
  return command.whyDisabled?.(ctx) ?? null
}

// ---- keyboard shortcuts ---------------------------------------------------
// How a shortcut is spelled and how it READS both live in `shared/shortcutLabel.ts`,
// one layer down, so the formatting toolbar can print the same keys the menus do.
// What a shortcut MEANS to this registry — which command a keypress runs — stays here.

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
      disabledReason: commandUnavailableReason(command, ctx) ?? undefined,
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

  /**
   * A submenu with nothing runnable in it greys out as a whole (still there, never
   * absent) — that is what File ▸ Export looks like from the library.
   *
   * ITS REASON COMES FROM ITS CHILDREN, and is set in the same statement that greys
   * it so the two cannot separate (F4, C-041). The type guard on `Command` cannot
   * reach here: a submenu's disabled state is COMPUTED, not declared, which is why a
   * fresh-tab check found "Add document ▸", "Add document from Script ▸" and "Export ▸" greyed
   * with nothing on them after the rest of C-041 was already fixed. Every child is
   * unavailable by definition here, so when they all give the same reason that reason
   * is the submenu's; when they disagree, no single child's sentence is the whole
   * truth and saying so plainly beats picking one arbitrarily.
   */
  for (const sub of submenus.values()) {
    sub.disabled = sub.items.length > 0 && sub.items.every((it) => it.disabled === true)
    if (!sub.disabled) continue
    const reasons = [...new Set(sub.items.map((it) => it.disabledReason ?? ''))]
    sub.disabledReason =
      reasons.length === 1 && reasons[0] ? reasons[0] : 'Nothing in here applies right now.'
  }

  return menus
}
