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
 *  - rows that come from DATA, not code — the from-scratch add (one row per Format
 *    that declares `standaloneCreation`) and File ▸ Export (one row per the active
 *    format's presets). A registry entry may therefore be a FUNCTION that contributes
 *    rows from the live context.
 *  - labels that name what they act on ("Delete \"My essay\"") — a label may be a
 *    function of the context too.
 *
 * Layering (ADR 0002): this is the `app` layer, so it may read the types of the screens
 * below it. Nothing below imports from here — the menu bar is handed plain data.
 */
import {
  ARABIC_OPERATION_IDS,
  TEXT_MARK_KINDS,
  type ExportMenuEntry,
  type ExportPresetId,
  type ForeignPromise,
} from '@katib/core'
import { materialName } from '@katib/core/materialName'
import { ARABIC_REGISTERS, TUTORIALS } from '@katib/packs'
import type { ProjectRole } from '@katib/core/sharedProject/roles'
import { roleLimit } from '@/features/sharing/roleLimits'
import type { EditorCommandBridge } from '@/pages/editor/EditorPage'
import type { MenuBarAction, MenuBarItem, MenuBarMenu, MenuBarSubmenu } from '@/pages/editor/MenuBar'
import { addedAs } from '@/pages/editor/folders/addedAs'
import { OUTLINE_COLUMNS } from '@/pages/editor/outlineColumns'
import {
  ADD_COMMENT_SHORTCUT,
  ARABIC_PARAGRAPH_WHY,
  ARABIC_OPERATION_LABELS,
  BREATH_MARK_SURFACE_WHY,
  PRONUNCIATION_SURFACE_WHY,
  EMPHASIS_SURFACE_WHY,
  ADD_TO_TERMS_LABEL,
  ADD_TO_TERMS_WHY,
  CLEAR_TEXT_FORMATTING_LABEL,
  CLEAR_TEXT_FORMATTING_SHORTCUT,
  FORMAT_MARK_LABELS,
  FORMAT_MARK_SHORTCUTS,
  FORMAT_MARK_WHY,
  HANDOFF_LABEL,
  HANDOFF_NO_RECIPE_WHY,
  LINK_SOURCE_PASSAGE_WHY,
  noArabicTextWhy,
  PARAGRAPH_DIRECTION_WHY,
  NO_BRIEF_WHY,
  NO_DELIVERABLES_WHY,
  NO_OTHER_LANGUAGE_WHY,
  NO_LIVE_DOCUMENT_WHY,
  NO_PACKAGING_WHY,
  NO_PREVIEW_FRAME_WHY,
  NO_WRITING_PAGE_WHY,
  SAVE_LINE_WHY,
  SINGLE_SECTION_SELECTION_WHY,
} from '@/shared/commandFacts'
import { shortenForLabel } from '@/shared/shortenForLabel'
import { formatShortcut, onMac, parseShortcut, type ShortcutSpec } from '@/shared/shortcutLabel'

// The formatter belongs below this layer now, so the formatting toolbar can reach it
// too (ADR 0002 — a `pages/` file may not import from `app/`). Re-exported here because
// the palette and the context menus already ask this module for it.
export { formatShortcut } from '@/shared/shortcutLabel'

/** Which screen is showing. Not a mode (ADR 0003) — just where the writer is. */
export type CommandView = 'library' | 'editor'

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
   * The open document's Format id — the companion to `formatLabel`, for any row that
   * must ask whether the project can take ANOTHER document of this kind against
   * `formatsAtLimit` (ADR 0029). Null in the library. (Its historical readers —
   * Duplicate and Move to — were cut by ADR 0135; the field stays because it is the
   * open document's identity, not those rows' property.)
   */
  formatId: string | null
  /**
   * What the open document is CALLED when another is cut from it — its Format's own
   * `sourceRoleLabel` (ADR 0167), which is "Script" for a video job and "Message" for a
   * campaign. Never null: with nothing open it is the source role of the production
   * `File ▸ New project` offers first, because the greyed submenu in the library still
   * has to be called something (`defaultSourceRoleLabel`).
   *
   * NOT `formatLabel` above. That is the Format ("Video script"); this is the document's
   * role in the job ("Script") — ADR 0023's two levels, and the derive menu names the
   * document.
   */
  sourceRoleLabel: string
  dirty: boolean
  saving: boolean
  /** The open document is in a shared project, which saves as it changes (ADR 0236 §1 point 5).
   *  Absent is false: the writer's own document, which waits for Save (ADR 0011). */
  savesAsItChanges?: boolean
  /** Someone is signed in, so their projects are kept on their account (ADR 0248). Absent is
   *  false. */
  signedIn?: boolean
  /** This person's role in the shared project the open document is in (ADR 0236 §1.8);
   *  absent or `null` for the writer's own, where every command is theirs. */
  projectRole?: ProjectRole | null
  /** For somebody with some pages of it (ADR 0259 point 10): why a command is not theirs, or null. */
  pagesLimit?: ((command: string, materialId?: string) => string | null) | null
  /** The open document is in the project everybody has, which cannot be shared, named or deleted
   *  (`isHomeProject`, ADR 0262), and whether its name is its own first line. */
  atHome?: boolean
  namedByItsWords?: boolean
  /** The open shared project was opened by its link with no account (S-13). */
  projectWithoutAccount?: boolean
  /** A shared project's page's own rows (S-17): View ▸ Mode and the suggestions' rows in Edit,
   *  made where they are drawn (`app/suggesting.tsx`), which loads with the page. */
  contributed?: readonly unknown[]
  canUndo: boolean
  canRedo: boolean
  /**
   * The formats a document can be written in — DATA, so the rows are never hardcoded.
   * `standaloneCreation` is the Format's own pack declaration (ADR 0135): only a Format
   * that declares it gets a from-scratch creation row in the File menu.
   */
  formats: readonly { id: string; label: string; word?: string; standaloneCreation?: boolean; stages?: unknown }[]
  /**
   * The Formats the open project may not take ANOTHER document of, because its type
   * declares a limit of one and it already has one (ADR 0029 — one project is one
   * video's job). Empty in the library and for a type with no limit.
   */
  formatsAtLimit: readonly string[]
  /**
   * The Formats the open project's TYPE offers from scratch (ADR 0207) — its own
   * `standaloneFormatIds`, already intersected with the Formats that declare the
   * capability. Empty in the library and for a type that offers none.
   *
   * `formats` above says which Formats CAN be born blank; this says which of them THIS
   * job offers, which is the half that was missing. Without it File ▸ Add document read
   * every registered Format that declared the capability, so a Campaign offered "Add a
   * Short" and a video project would have offered a campaign's naming sheet.
   */
  standaloneFormatIds: readonly string[]
  /** The open project's name, for the rows that say which project they act on. */
  projectTitle: string | null
  /**
   * The languages a project can be set to (ADR 0243 §1) — DATA (`PROJECT_LANGUAGE_CHOICES`),
   * so File ▸ Language is one row per choice. Absent where no provider is.
   */
  languageChoices?: readonly { id: string; label: string }[]
  /** The id of the open project's choice; `automatic` when it stores none. */
  projectLanguageId?: string
  /** Set the open project's language to the choice with this id. */
  setProjectLanguage?: (choiceId: string) => void
  /** The active format's export rows — DATA, so File ▸ Export follows the format. */
  exportEntries: readonly ExportMenuEntry[]
  /** What the editor screen contributes; null while the library is showing. */
  editor: EditorCommandBridge | null

  // The studio actions themselves (all from the provider, wired by the AppShell).
  /**
   * Open the New project window (ADR 0243): the project's TYPE and its language are
   * chosen there, and Create goes to work inside it (ADR 0023).
   */
  openNewProjectWindow: () => void
  /** Add a blank document to the project you are inside, in the chosen format. */
  addDocument: (formatId: string) => void
  /**
   * What the OPEN document turns into — its Format's own `repurposeTargets`, resolved
   * (ADR 0038). DATA, exactly like `formats` above, so `File ▸ Add document from Script` is one
   * row per declared target with no code change when a pack declares another. Empty in
   * the library and for a Format that declares none.
   */
  repurposeTargets: readonly { id: string; label: string }[]
  /** The project's type ends with nobody else and nothing else made of it (`handsOff`), so the group is not there. */
  neverDerives?: boolean
  /**
   * Start a new document of that Format, seeded from the open document's own words and
   * stamped with where they came from (ADR 0038).
   */
  newFromScript: (formatId: string) => void
  save: () => void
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
  /** The open project's deleted documents, to restore (S-12, File ▸ Show deleted documents). */
  showDeletedDocuments: () => void
  /** The owner's Move to trash of the open shared project, which asks first (S-12b, File ▸ Move
   *  to trash). Absent where there is no shared project to act on. */
  moveProjectToTrash?: () => void
  /** Write the open document out as a file (File ▸ Export ▸ …). */
  exportFile: (preset: ExportPresetId) => void
  addSection: (afterId?: string, role?: string) => void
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
  /** Whether there are words to keep (`useHasSelectedText`). Absent where no shell is. */
  hasLineToSave?: boolean
  /**
   * The promises still waiting for a payoff, oldest first (ADR 0015) — DATA, so the
   * Edit ▸ payoff row can name the one it will close instead of guessing.
   */
  openPromises: readonly { id: string; text: string; from?: ForeignPromise }[]
  /** Mark a section as a setup — "this section promises something". */
  markPromiseSetup: (sectionId: string) => void
  /** Mark a section as the payoff that keeps a given promise. */
  markPromisePayoff: (promiseId: string, sectionId: string) => void
  /**
   * Mark a section as the payoff for a promise made in ANOTHER document of the job
   * (ADR 0193). The same action from the writer's side, and a different record, because
   * the promise lives next door; the row above routes to whichever one it is naming.
   */
  keepPromiseFromElsewhere: (promise: ForeignPromise, sectionId: string) => void
  /**
   * The open document's research materials — DATA, so Edit ▸ Link to source is one row
   * per source the writer actually has, with no code change when they add another.
   */
  materials: readonly { id: string; title: string; address?: string }[]
  /** Say that a section rests on a material. Linking the same pair twice does nothing. */
  linkMaterial: (materialId: string, sectionId: string) => void
  /**
   * Remove a material outright (ADR 0040 second addendum's `edit.removeMaterial`, the
   * tree's own context-menu route now that the dock's row icon is gone). A top-level
   * provider action, exactly the shape `removeSection` above already has. It always
   * acts: the writing's links to the material detach, and ⌘Z brings it back with them
   * (ADR 0244 §6).
   */
  removeMaterial: (id: string) => void
  undo: () => void
  redo: () => void
  /** Open the ⌘K command palette — wired by the AppShell to its own `paletteOpen` state. */
  openPalette: () => void
  /** Open the Preferences window (N6). Available on both screens. */
  openPreferences: () => void
  /**
   * Whether accounts are shown at all (S-4's rule: the server's switch is open, or the address
   * carries `?preview=shared`). File ▸ Share… exists only then, so a writer who never signs in
   * meets a studio with nothing of sharing in it.
   */
  accountsShown: boolean
  /** Share the open project (S-5): the Share dialog, or sign-in first when signed out. */
  openShare: () => void
  /**
   * Open the Help window, optionally at one page. A view's own "How this works" link
   * passes its topic id so the writer lands on the page about the thing they were
   * looking at, which is VS Code's deep-linked-walkthrough idea without the walkthrough.
   */
  openHelp: (topic: string | null) => void
  /** Make and open the tutorial project — a real project, seeded from pack data (N6). */
  openTutorial: (tutorial: string) => void
  /** Open the About window — the standard About surface (ADR 0152 part d). */
  openAbout: () => void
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
  /**
   * What the command does to a shared project, when it changes it (S-6b; ADR 0236 §1.8):
   * `edit` changes the project, `comment` adds a comment. A role that may not (the one roles
   * table, `may()`, read through `roleLimit`) sees the row unavailable, with the reason; the
   * writer's own project has no roles, so there it changes nothing.
   */
  needs?: 'edit' | 'comment'
  /** Plain user language. A function when the label names what it acts on. */
  label: string | ((ctx: CommandContext) => string)
  /** Where it lives: ['File'] or ['File', 'New'] for a submenu row. [] = unlisted. */
  menu: string[]
  /** Platform-neutral, e.g. 'Mod+S' — ONE formatter turns it into ⌘S / Ctrl+S. */
  shortcut?: string
  /**
   * PRINTED, NEVER CLAIMED — a shortcut the row shows beside its label without
   * `commandForEvent` ever matching it, unlike `shortcut` above (ADR 0237's
   * `the-edit-menu.md`, rows 3-6 and 8: Cut, Copy, Paste, Paste without formatting,
   * Select All).
   *
   * Cut, Copy, Paste and Select All already work by the KEYBOARD today, through the
   * browser's own native handling of a focused ProseMirror view (Select All doubly so —
   * `shared/canvas/keymap.ts`'s own progressive `Mod-a`). Wiring the same chord into
   * this app's ONE shared dispatcher (`AppShell`'s keydown listener) would
   * `preventDefault()` it EVERYWHERE the chord is pressed, not only in the manuscript —
   * every other text field in the studio (the title, a comment, a search box) would
   * lose native Cut/Copy/Select-All the moment this file claimed the key, since the
   * dispatcher has no target of its own to scope a match to (see `commandForEvent`). And
   * for Select All specifically, claiming `Mod-a` here would fire ALONGSIDE the
   * keymap's own progressive handler on every press (nothing stops the event bubbling
   * from `view.dom` to `window`), overwriting its first, block-only stage with a jump
   * straight to "everything".
   *
   * So the label prints the record's true keyboard answer, and the row's own `run` is
   * the mouse-click's best effort — through the editor, never through this dispatcher.
   */
  displayShortcut?: string
  /** Rows sharing a group sit together; a separator is drawn where the group changes. */
  group?: string
  /** A row the open project's type adds, where it follows another in its menu: that one's id. */
  after?: string
  /** Default true. Use sparingly — prefer disabled over hidden. */
  visible?: (ctx: CommandContext) => boolean
  /** When set, the row renders as a checkable toggle (a ✓ when true). */
  checked?: (ctx: CommandContext) => boolean
  /**
   * The act's rule, stated once, for an act whose result the label cannot say: what a
   * split keeps and what a join keeps and drops (ADR 0242 §4, `split-and-join.md`
   * Differences). The row shows it when the pointer rests on it while it is available;
   * a greyed row shows its reason there instead. Most rows have none: a label that
   * already says what happens needs no second sentence.
   */
  help?: string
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

/** A place for materials: somebody with some of the pages who may add none, and has none, has no pane for them
 *  (ADR 0259 point 10; the bridge gives no act for it). */
const NEEDS_MATERIALS = {
  enabled: (c: CommandContext) => inEditor(c) && c.editor?.toggleBesidePane !== undefined,
  whyDisabled: (c: CommandContext) => (inEditor(c) && roleLimit(c.projectRole ?? null, 'edit')) || 'Open a project first.',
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
 * A project view the project's TYPE has to DECLARE (ADR 0137, the
 * feature-availability-is-data rule sharpening ADR 0002). The predicate reads the
 * bridge's `projectViews` fact — the same pack data the Navigator tree reads to decide
 * whether the row exists at all — and the sentence is the honest per-view one from
 * `commandFacts.ts` ("this kind of project has no…"), never an instruction the writer
 * cannot act on. Same shape as `file.publish`'s own recipe gate two hundred lines up.
 *
 * A `NEEDS_MANUSCRIPT` gate used to sit here, greying the six lens rows whenever a
 * project view hid the manuscript. ADR 0137 retired it: a lens press now GOES to the
 * script and applies the lens (the `toggleBesidePane` two-step, extended to the
 * lenses), so there is no state left for that grey to describe. A real view rail never
 * greys a button because its own view is not the one showing — Resolve's page bar,
 * Premiere's header tabs (`research/view-switchers-and-window-chrome.md`, third
 * addendum).
 */
const NEEDS_DECLARED_VIEW = (
  declared: (c: CommandContext) => boolean,
  why: string,
) =>
  ({
    enabled: (c: CommandContext) => inEditor(c) && declared(c),
    whyDisabled: (c: CommandContext) => (inEditor(c) ? why : 'Open a project first.'),
  }) as const

const NEEDS_LIBRARY_VIEW = {
  enabled: (c: CommandContext) => c.view === 'library',
  whyDisabled: () => 'Go back to the Library first.',
} as const

const NEEDS_SECTION = {
  enabled: (c: CommandContext) => c.editor?.selectedSection != null,
  whyDisabled: () => 'Put the cursor in a section first.',
} as const

/** Why neither of the two sections a join would make one may go (`SectionSlot.stays`). */
const joinStays = (c: CommandContext) => c.editor?.selectedSection?.stays ?? c.editor?.nextSection?.stays

/** A row's words with the picked material or section named in them, or without one. */
const naming =
  (picked: 'selectedMaterial' | 'selectedSection', named: (name: string) => string, without: string) =>
  (c: CommandContext): string => {
    const title = c.editor?.[picked]?.title
    const name = title ? shortenForLabel(title) : null
    return name ? named(name) : without
  }

/**
 * The section "Add section" adds after, with the name its row shows, or null for the end
 * of the piece. One answer for the label and the act (ADR 0242 §7): a section the row
 * cannot name, an untitled one, is not one the row may silently add after.
 */
function addSectionAfter(c: CommandContext): { id: string; shown: string } | null {
  const section = c.editor?.selectedSection
  const shown = section?.title ? shortenForLabel(section.title) : null
  return section && shown ? { id: section.id, shown } : null
}

/**
 * What a split and a join keep, each stated once (ADR 0242 §4), in the words of
 * `split-and-join.md` (Differences, rows 2 and 4) and the ADR's own exception for a role
 * whose slot allows one section.
 */
const SPLIT_HELP =
  'The first part keeps its Held Beats, promise marks, Short mark, takes and translation. The new part gets a copy of the role, unless the role allows one section, and the lanes and Material links. A comment, link or mark goes with its words.'
const JOIN_HELP =
  'The first section’s title and role stand, and the second’s are dropped. The second’s takes are re-filed under the joined section. A blank line separates two bodies that were written apart.'

const NEEDS_MATERIAL = {
  enabled: (c: CommandContext) => c.editor?.selectedMaterial != null,
  whyDisabled: () => 'Choose a material in the Navigator first.',
} as const

/**
 * CUT, COPY AND DELETE'S OWN CONDITION (`the-edit-menu.md` rows 3-4 and 7,
 * `the-text-context-menu.md` rows 5-6, ADR 0237) — a real range, not a bare caret. The
 * greyed reason itself is this rule the owner set for ADR 0236 §2a: a command that
 * cannot act is shown greyed WITH its reason, never hidden.
 */
const NEEDS_SELECTION = {
  enabled: (c: CommandContext) => inEditor(c) && c.editor?.hasSelection === true,
  whyDisabled: (c: CommandContext) => (inEditor(c) ? 'Select some words first.' : 'Open a project first.'),
} as const

/**
 * PASTE'S OWN CONDITION — whether this browser exposes a readable clipboard and the
 * person has not refused it (`the-edit-menu.md`'s own citation: "for security reasons,
 * most browsers don't allow web apps... to use your computer's clipboard through
 * menus"). The row stays offered, best-effort, wherever a click may still ask the
 * person's own say-so (`EditorCommandBridge.canPaste`, `useProseCanvas.ts`'s
 * `useClipboardReadable`).
 */
const NEEDS_READABLE_CLIPBOARD = {
  enabled: (c: CommandContext) => inEditor(c) && c.editor?.canPaste === true,
  whyDisabled: (c: CommandContext) =>
    inEditor(c) ? 'Most browsers will not let a menu read the clipboard. Use the keyboard shortcut.' : 'Open a project first.',
} as const

/**
 * THE CULL'S FOUR READINGS (ADR 0231), each asked of the bridge's one `handoff` fact.
 *
 * They are four small functions rather than one spread like `NEEDS_PROJECT` above,
 * because the three rows they serve disagree about which combination is available and
 * each needs its own sentence — the spread shape carries one condition and one reason.
 * `handoffState` returning null is "this kind of project has no live document", which is
 * a different answer from "not this one", and every row distinguishes the two.
 */
const handoffState = (c: CommandContext): NonNullable<EditorCommandBridge['handoff']> | null =>
  inEditor(c) ? (c.editor?.handoff ?? null) : null
/** The pack's own word for a document of the live Format — "Message". Never a literal. */
const liveFormatWord = (c: CommandContext): string => handoffState(c)?.word ?? ''
/** Is the OPEN document one of the alternatives at all — a document of the live Format? */
const ofLiveFormat = (c: CommandContext): boolean => handoffState(c)?.ofLiveFormat === true
/** Is the OPEN document the one that goes in the hand-off? */
const isLiveDocument = (c: CommandContext): boolean => handoffState(c)?.live === true
/** Has the writer set the OPEN document aside? */
const isSetAside = (c: CommandContext): boolean => handoffState(c)?.aside === true

/*
 * THE WHOLE JOB'S ANSWER, for the rows that exist only on a kind of project that has the
 * part at all (ADR 0002; the surface audit of 2026-09-25). `EditorCommandBridge.job` says
 * what any Format this project holds or can hold declares; a row whose part the job
 * cannot have is not shown — through `visible`, so the toolbar's icon, the Insert row,
 * the right-click row and the palette row leave together — where a row the open document
 * cannot use right now stays greyed with its reason (ADR 0047). Absent — the library, or a
 * bridge written before the field — reads as shown, because hiding is the exception
 * (ADR 0013). No project type is named here: the bridge resolved the facts from the pack.
 */
const jobHas = (
  c: CommandContext,
  has: (job: NonNullable<EditorCommandBridge['job']>) => boolean,
): boolean => c.editor?.job === undefined || has(c.editor.job)
/** Does this job's TYPE declare that deliverable node, for any of its documents? */
const jobHasNode = (c: CommandContext, id: string): boolean =>
  jobHas(c, (job) => job.deliverableNodeIds.includes(id))
/**
 * What this kind of project calls its main document inside a sentence — "script" in a
 * video job, "message" in a campaign — from the bridge, which read it from the pack
 * (`documentWordFor`). With nothing resolved it is the open document's own source
 * role in prose case, which in the library is the default production's ("script").
 */
const documentWordOf = (c: CommandContext): string =>
  c.editor?.documentWord ?? c.sourceRoleLabel.toLocaleLowerCase()

/**
 * THE DERIVE SUBMENU'S PATH — `File ▸ Add document ▸ Add document from <source role>`.
 *
 * The third segment was a LITERAL saying "Script" until ADR 0167, in this file and again
 * in `contextMenus.ts`. The rows under it have been pack data since ADR 0038 (one per
 * Format the OPEN document declares it turns into), so the one part of the submenu that
 * still named a project type by hand was its own label — and it named the video's. A
 * Campaign writer deriving an email from the campaign's Message read "Add document from
 * Script".
 *
 * One function, two callers, so the menu bar and the document row's right-click menu
 * cannot drift: a path that is computed in one place and matched in another has to be
 * computed by the same code in both.
 */
export function deriveSubmenuPath(ctx: CommandContext): string[] {
  return ['File', 'Add document', `Add document from ${ctx.sourceRoleLabel}`]
}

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
/** What the rows that set a paragraph share: a body paragraph in reach, since the title and a section
 *  heading take none of its settings. */
const setsParagraph = {
  menu: ['Edit'],
  group: 'paragraph',
  enabled: (c) => c.editor?.paragraph?.available === true,
  whyDisabled: (c) => (inEditor(c) ? PARAGRAPH_DIRECTION_WHY : 'Open a project first.'),
} satisfies Partial<Command>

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
    needs: 'edit',
    label: FORMAT_MARK_LABELS[kind],
    menu: ['Edit'],
    group: 'formatting',
    // The row is THERE only on a kind of project with a spoken read somewhere in it
    // (ADR 0002): the job's answer decides the row's existence, the document's answer
    // below decides whether it is live. The other six kinds are every writer's.
    visible: (ctx: CommandContext) => kind !== 'emphasis' || jobHas(ctx, (job) => job.spokenSurface),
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

/**
 * CLEAR TEXT FORMATTING (ADR 0245 §3; `stepping-out-of-a-mark.md` element 2): the one
 * step out of all seven kinds at once, in the same group as the rows above and live on
 * the same flag, since a caret is enough (it clears the next letters). It runs the
 * canvas's own `clearFormatting`, so the key, the menu and the palette are one call.
 */
const CLEAR_TEXT_FORMATTING_COMMAND: Command = {
  id: 'edit.clearTextFormatting',
  needs: 'edit',
  label: CLEAR_TEXT_FORMATTING_LABEL,
  menu: ['Edit'],
  group: 'formatting',
  shortcut: CLEAR_TEXT_FORMATTING_SHORTCUT,
  enabled: (ctx: CommandContext) => inEditor(ctx) && ctx.editor?.canFormat === true,
  whyDisabled: (ctx: CommandContext) => (inEditor(ctx) ? FORMAT_MARK_WHY : 'Open a project first.'),
  run: (ctx: CommandContext) => ctx.editor?.clearTextFormatting?.(),
}

const REGISTRY: CommandEntry[] = [
  // ---- File --------------------------------------------------------------
  //
  // `File ▸ New ▸ <format>` USED TO BE THE FIRST ROWS HERE, one per Format, and it is
  // gone (ADR 0049 §2). It was the menu-bar twin of the five loose-document tiles the
  // front door dropped one step earlier: the only two ways a document was ever born
  // outside a project. Dropping one and keeping the other would have left the fiction
  // standing in the harder-to-notice place, so both went together.
  //
  // What was removed there is the idea that a Format is a place to start living outside
  // a project — which is also why there are not two near-identical Format submenus in
  // this menu, one greyed in the library and one greyed in the editor (ADR 0013). The
  // in-project blank-add that replaced it was one row per Format until ADR 0135 narrowed
  // it to the Formats whose PACK declares from-scratch creation (see the generator
  // below) — from-scratch creation is a capability, and capability is DATA (ADR 0002).
  //
  // A project is a WORKSPACE YOU OPEN AND WORK INSIDE (ADR 0023, superseding the
  // earlier "a shelf in the library, never something you are inside" rule). So these
  // rows work from anywhere: starting a new project from inside another one simply
  // takes you into the new one, which is what every project-based tool does.
  //
  // ONE row, which opens the New project window (ADR 0243; the owner's ruling of
  // 2026-09-26): the project TYPE and its language are chosen there, as Pages' File ▸ New…
  // opens its template chooser with a Language pop-up. The types are still pack DATA, read
  // by the window (`listOfferedProjectTypes`), so adding a type adds a row there with no
  // code change (ADR 0002). The ellipsis says the row asks for more before it acts.
  {
    id: 'file.newProject',
    label: 'New project…',
    menu: ['File'],
    group: 'new',
    run: (c) => c.openNewProjectWindow(),
  },
  /**
   * ADD A DOCUMENT — ONE File-menu entry point, holding both ways a document is born
   * (ADR 0135's 2026-08-27 addendum, owner register row 31: "Add a Short should be a
   * part of Add a document, not a separate one" — grounded in
   * `research/menu-ordering-and-command-names.md`'s 2026-08-27 pass, §G13 of
   * `reference/build-wave-grounding-2026-08-27.md`).
   *
   * Until this addendum, the two creation acts below each had their OWN top-level File
   * row — a collapsed "Add a Short" beside a separately-named "Add document from
   * Script ▸". The evidence checked what real tools do with several genuinely
   * different KINDS of creatable object inside one project (Scrivener's own binder-add
   * is the one close precedent): ONE entry point revealing whatever kinds exist
   * underneath, never a family of separately-named top-level commands — but even
   * there, create-from-nothing and derive-from-existing stay two DISTINGUISHABLE rows
   * under that one entry, never merged into one indistinguishable pick. So the fix is
   * a MENU-STRUCTURE change only, nesting both under one parent:
   *
   * ```
   * Add document ▸
   *   Add a Short                 (this generator, unchanged act and id)
   *   Add document from Script ▸  (the generator below, unchanged act and id)
   * ```
   *
   * Mixing one leaf row and one nested submenu inside a single parent dropdown is
   * ordinary menu composition (Word's own File ▸ New mixes a direct "Blank document"
   * row with further template rows in the same list) — not a new construction, and not
   * a merge of the two ACTS, which stay exactly as ADR 0135 ruled them (below).
   *
   * ADD A DOCUMENT FROM SCRATCH — only the Formats whose PACK declares the capability
   * (ADR 0135; `standaloneCreation`, per-Format DATA per ADR 0002).
   *
   * This used to be `File ▸ Add document ▸ <every format>` — a generic blank-add of any
   * Format into any project. The owner's 2026-08-27 ruling cut that list at the model:
   * a YouTube video project holds the script and the documents RELATED to that one
   * video's job (ADR 0029's own logic, carried through), so a free-standing unrelated
   * companion — a blank Newsletter beside a Script that never derived it — has no
   * creation route any more. What SURVIVES from-scratch creation is a per-Format
   * declaration: a Short is legitimately born blank, because an original Short is
   * planned alongside the episode and shot with the video — related by production, not
   * derivation.
   *
   * WHICH ROWS A GIVEN PROJECT SEES is the project TYPE's own declaration (ADR 0207).
   * The Format says it can be born blank; the type says it offers it. Until a second
   * Format declared the capability this generator read the Format's half alone, which
   * already showed "Add a Short" inside a Campaign — a video's companion in a job with
   * no video in it — and would have shown a campaign's naming sheet inside a video
   * project. A type that declares nothing offers no from-scratch row, which is what the
   * fallback and the tutorial types mean by saying nothing.
   *
   * Every declared Format is now a DIRECT leaf row inside the "Add document" parent,
   * however many there are — Microsoft's submenu floor (three-or-more before a further
   * submenu earns its place, `research/menu-ordering-and-command-names.md`, third
   * pass) governed the OLD choice between a bare File-menu row and a further-nested
   * `File ▸ Add document ▸ <formats>` submenu; now that every from-scratch row already
   * lives one level inside "Add document ▸" (the parent this addendum adds), a SECOND
   * nested "Add document ▸" for the format list would repeat the same label two levels
   * deep, which no cited precedent does. "Add a Short" growing to "Add a Short" +
   * "Add a Newsletter" as two plain siblings beside "Add document from Script ▸" is the
   * data-driven growth ADR 0135 built, one level deeper, exactly as its addendum says —
   * this generator simply never re-collapses them into a further submenu.
   *
   * A declared Format the project's TYPE caps at one, and already has, is GREYED rather
   * than hidden (ADR 0029; ADR 0013's own rule) — the same `formatsAtLimit` seam as
   * before. Ids never moved (ADR 0039): the surviving row is still
   * `file.addDocument.<formatId>`.
   *
   * EXISTING documents are untouched: this cut is at the CREATION route only. A project
   * already holding a blank companion made under the old list keeps opening, editing
   * and exporting forever (ADR 0135's tolerant-data promise).
   */
  (ctx): Command[] => {
    const creatable = ctx.formats.filter(
      (format) =>
        // A Format with stages is started by its type's own New row, with what every one of
        // them has (`pages/editor/podcast/startEpisode.ts`).
        format.standaloneCreation === true && !format.stages && ctx.standaloneFormatIds.includes(format.id),
    )
    return creatable.map((format) => ({
      id: `file.addDocument.${format.id}`,
      needs: 'edit',
      label: `Add ${addedAs(format)}`,
      menu: ['File', 'Add document'],
      group: 'new',
      enabled: (c: CommandContext) =>
        c.view === 'editor' && !c.formatsAtLimit.includes(format.id),
      whyDisabled: (c: CommandContext) =>
        c.view !== 'editor'
          ? 'Open a project first.'
          : `This project already has its ${format.label}.`,
      run: (c: CommandContext) => c.addDocument(format.id),
    }))
  },
  /**
   * ADD DOCUMENT FROM SCRIPT (N9, ADR 0038) — one script, many outputs.
   *
   * One row per Format the OPEN document's Format declares it turns into. The list is
   * pack DATA read through `repurposeTargets`, the field ADR 0007 declared and nothing
   * ever read; adding a target is adding an id to a pack, exactly as the from-scratch
   * creation row above already works (`standaloneCreation`, ADR 0135).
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
   * **Nested one level deeper since ADR 0135's 2026-08-27 addendum (owner register row
   * 31).** The guide's own remedy for three commands sharing a leading word — make that
   * word a submenu label — used to be recorded as structurally unavailable, because
   * `Command.menu` carried only two segments. It now carries three
   * (`['File', 'Add document', 'Add document from Script']`): this submenu sits INSIDE
   * the "Add document ▸" parent the generator above also feeds, beside its sibling leaf
   * row(s), rather than at the top level. `MenuBar.tsx`'s rendering is general over
   * however many segments a command names, so this is a data change to the path alone
   * — the act, the id and the greyed states below are untouched.
   *
   * **LABEL-ONLY.** Every id still says `file.newFromScript.*` (ADR 0039: ids, fields and
   * classes never move with a rename), which is why `contextMenus.ts` names the menu PATH
   * and had to follow, while nothing in the provider changed.
   *
   * It is NOT the blank-add row with a copy step. "Add a Short" makes a BLANK document
   * of a Format whose pack declares from-scratch creation (ADR 0135); this one copies
   * the words, records where they came from, and is offered only where the pack says
   * the two Formats are related. Keeping them apart is what lets the blank route stay
   * blank — and it is why the modifier says "from Script" rather than the two rows
   * being merged into one indistinguishable pick (§G13's own distinction).
   *
   * GREYED, NEVER HIDDEN, in both off states. A submenu whose rows all vanished is a
   * submenu that vanished, so when a document turns into nothing the group still shows —
   * with ONE disabled row saying so in the Format's own word. That is the registry's own
   * rule for a command that does not apply (ADR 0013), and the same shape "Already a
   * Short document" takes one row up.
   */
  (ctx): Command[] => {
    if (ctx.neverDerives) return []
    if (ctx.repurposeTargets.length === 0) {
      const from = ctx.formatLabel && addedAs({ label: ctx.formatLabel, word: ctx.formats.find(({ id }) => id === ctx.formatId)?.word })
      return [
        {
          id: 'file.newFromScript.none',
          needs: 'edit',
          label: from ? `${from[0]!.toUpperCase()}${from.slice(1)} is not made into anything else` : 'Open a document first',
          menu: deriveSubmenuPath(ctx),
          group: 'new',
          ...NOT_BUILT_YET(
            // Was "Only a script is made into other documents." — true of one project
            // type, read by every one of them (ADR 0167). What is actually true is a
            // fact about the OPEN Format: its pack declares no targets.
            from ? `Nothing is made from ${from}.` : 'Open a document first.',
          ),
          run: () => {},
        },
      ]
    }
    return ctx.repurposeTargets.map((target) => ({
      id: `file.newFromScript.${target.id}`,
      needs: 'edit',
      label: target.label,
      menu: deriveSubmenuPath(ctx),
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
    // (and never a second save on top of one still in flight). A shared project saves as it
    // changes, so Save stays here, unavailable, and says why (S-6a; Google Docs has no Save).
    enabled: (c) => c.savesAsItChanges !== true && c.dirty && !c.saving,
    whyDisabled: (c) =>
      c.savesAsItChanges === true ? 'This project saves as it changes.' : c.saving ? 'Saving now…' : 'Everything here is already saved.',
    run: (c) => c.save(),
  },
  {
    id: 'file.share',
    // SHARE (S-5, ADR 0236 §1 point 2) — Google Docs' own File ▸ Share, the same act as the
    // Share button at the top right. Its own group right after Save: Google Docs' Share sits
    // at the very top of its File menu, and this studio's File menu order is otherwise fixed
    // by earlier decisions (C-049 above), so this is as near that position as the groups
    // allow. (The co-writing link's "Write together…" row held this place until S-10 removed
    // it, ADR 0236 §3.)
    //
    // THE ONE ROW THAT IS HIDDEN RATHER THAN GREYED, and on purpose: until accounts are shown
    // (the server's switch, or `?preview=shared`) the studio shows nothing of accounts at all
    // (S-4's rule, ADR 0236 §5), so a writer who never signs in has no row to wonder about.
    // Once shown, it follows the house rule: greyed with its reason outside a project.
    label: 'Share…',
    menu: ['File'],
    group: 'share',
    visible: (c) => c.accountsShown && c.atHome !== true,
    ...NEEDS_PROJECT,
    run: (c) => c.openShare(),
  },
  {
    id: 'file.sendPage',
    needs: 'edit',
    label: 'Send a page…',
    menu: ['File'],
    group: 'share',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.sendPage?.(),
  },
  // THE DOCUMENT AS AN OBJECT — rename it. This group held three acts (Rename ·
  // Duplicate · Move to ▸) until ADR 0135 cut the other two WITH their acts, on the
  // owner's 2026-08-27 ruling that a project holds one video's job and its own related
  // documents: Duplicate existed to mint a second document of the open one's Format —
  // permanently greyed on the one document a writer actually lives in (the Script, capped
  // at one since ADR 0029/A2f) — and Move to carried documents between jobs, an act the
  // closest closed-unit precedent (Obsidian: no built-in cross-vault move) does not ship
  // at all. Every route went together: these rows, ⌘D, the tree right-click, the palette
  // (which reads this registry), and the provider acts behind them. Existing projects
  // are untouched — the cut is at the acting routes, never at open/edit/export.
  //
  // Rename… opens the document's name as a field where the name is shown: its row in the
  // Navigator, or on a phone the top bar's title. The page shows no line for the name to
  // be typed into (the owner's ruling, 2026-09-26; `canvas/titleOffPage.ts`).
  {
    id: 'file.rename',
    needs: 'edit',
    label: 'Rename…',
    menu: ['File'],
    group: 'document',
    enabled: (c) => NEEDS_PROJECT.enabled(c) && c.namedByItsWords !== true,
    whyDisabled: (c) => (c.namedByItsWords ? 'Its first line is its name.' : NEEDS_PROJECT.whyDisabled()),
    run: (c) => c.editor?.rename(),
  },
  /**
   * WHICH ALTERNATIVE GOES IN THE HAND-OFF, AND WHICH ARE SET ASIDE (ADR 0231).
   *
   * A copywriter writes two or three whole alternatives from one brief and culls to the
   * one the client sees; the rest stay
   * (`research/copywriting-discovery-client-side-edges-and-unbuilt.md` F5, F13). These
   * three rows are that cull, and they sit in the document group for the reason the
   * group's own note gives above: they act on the document as an OBJECT — which one it
   * is in the job — rather than on the writing in it.
   *
   * THEY NAME THE ACT AND COIN NO NOUN, which was decided before the first label was
   * written. "Route" is the practitioner's own word and is not free on the screen (the
   * tutorial's trade routes, Help's "one route for everything"); "Take" already means a
   * section-grain alternative (ADR 0194); and "Message" is a reserved word homed in the
   * packs and Help (`vocabulary.test.ts`). So the labels say what pressing them does,
   * and every sentence that has to name the document takes the word from pack DATA —
   * the Format's own label — never a literal.
   *
   * ALL THREE ACT ON THE OPEN DOCUMENT, which is also what the tree's right-click acts
   * on: `EditorPage` offers the document menu on the OPEN row alone, deliberately, so a
   * closed document is never opened just to fill a menu.
   *
   * GREYED, NEVER HIDDEN, in every off state (ADR 0013), including a kind of project
   * that has no live document at all — a video job hands off every document it holds,
   * and the row says so rather than vanishing, the same posture `NEEDS_DECLARED_VIEW`
   * takes for a project view a type does not declare.
   */
  {
    id: 'document.useInHandoff',
    needs: 'edit',
    label: 'Use this one in the hand-off',
    menu: ['File'],
    group: 'document',
    enabled: (c) => handoffState(c) !== null && ofLiveFormat(c) && !isLiveDocument(c),
    whyDisabled: (c) =>
      !inEditor(c)
        ? 'Open a project first.'
        : handoffState(c) === null
          ? NO_LIVE_DOCUMENT_WHY
          : !ofLiveFormat(c)
            ? `Only a ${liveFormatWord(c)} goes in the hand-off.`
            : 'This one is already in the hand-off.',
    run: (c) => c.editor?.handoff?.use(),
  },
  {
    id: 'document.setAside',
    needs: 'edit',
    label: 'Set aside',
    menu: ['File'],
    group: 'document',
    enabled: (c) =>
      handoffState(c) !== null && ofLiveFormat(c) && !isLiveDocument(c) && !isSetAside(c),
    whyDisabled: (c) =>
      !inEditor(c)
        ? 'Open a project first.'
        : handoffState(c) === null
          ? NO_LIVE_DOCUMENT_WHY
          : !ofLiveFormat(c)
            ? `Only a ${liveFormatWord(c)} can be set aside.`
            : isLiveDocument(c)
              ? 'The one in the hand-off cannot be set aside.'
              : 'This one is already set aside.',
    run: (c) => c.editor?.handoff?.setAside(true),
  },
  {
    id: 'document.bringBack',
    needs: 'edit',
    label: 'Bring back',
    menu: ['File'],
    group: 'document',
    enabled: (c) => handoffState(c) !== null && isSetAside(c),
    whyDisabled: (c) =>
      !inEditor(c)
        ? 'Open a project first.'
        : handoffState(c) === null
          ? NO_LIVE_DOCUMENT_WHY
          : 'This one is not set aside.',
    run: (c) => c.editor?.handoff?.setAside(false),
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
    needs: 'edit',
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
    whyDisabled: (c) => (inEditor(c) ? (c.editor?.publishWhyNot ?? HANDOFF_NO_RECIPE_WHY) : 'Open a project first.'),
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
    // Not in the menu while signed in (ACCT-5; ADR 0248 point 7): no backup folder is kept for
    // work the account keeps. Word takes Save As out of the File menu for a file on the
    // account the same way, and shows Save a Copy, here Download a copy (.ktb)….
    visible: (c) => c.signedIn !== true,
    run: (c) => c.backupNow(),
  },
  {
    id: 'file.importWriting',
    label: 'Import older writing (.txt, .md, .docx)…',
    menu: ['File'],
    group: 'import',
    ...NEEDS_LIBRARY_VIEW,
    run: (c) => c.openBackCatalogueImport(),
  },
  // VERSION HISTORY (S-14, `version-history-in-a-document.md` rows 2 to 4): Google Docs' File ▸
  // Version history submenu, "See version history" and "Name current version". The list opens
  // in the Properties dock's place with the newest version on the page; naming the document as
  // it is now opens its window. The ellipsis is the menus' own rule for a row that asks for
  // more before it acts (`menu-ordering-and-command-names.md`). LABEL-ONLY (ADR 0039): the ids
  // and the `lockDraft` fields never moved.
  {
    id: 'file.versionHistory',
    label: 'See version history',
    menu: ['File', 'Version history'],
    group: 'history',
    // A visitor with no account does not see the history, as FigJam's may not "View the
    // file's version history" (`a-link-visitor-without-an-account.md` step 6); the server
    // answers it only to an account. The words are in the form of tldraw's "Sign in to
    // comment" (`sign-in-when-an-app-works-signed-out.md`).
    ...NEEDS_DECLARED_VIEW((c) => c.projectWithoutAccount !== true, 'Sign in to see version history.'),
    run: (c) => c.editor?.versionHistory(),
  },
  {
    id: 'file.lockDraft',
    needs: 'edit',
    label: 'Name current version…',
    menu: ['File', 'Version history'],
    group: 'history',
    // A visitor with no account has no version history to name into (S-13), so the row is
    // greyed with its submenu's reason.
    ...NEEDS_DECLARED_VIEW((c) => c.projectWithoutAccount !== true, 'Sign in to see version history.'),
    run: (c) => c.editor?.lockDraft(),
  },
  // THE PROJECT'S DELETED DOCUMENTS (S-12, `restoring-a-deleted-page-inside-a-shared-item.md`
  // row 2, Notion's "Show deleted pages" on a page's own menu, beside its page history): the
  // documents deleted from inside the open project, each with Restore. In a shared project they
  // are kept on the server for every editor; in the writer's own, they are in the Trash. Beside
  // Version history, the other way back the record names.
  {
    id: 'file.showDeletedDocuments',
    label: 'Show deleted documents',
    menu: ['File'],
    group: 'history',
    ...NEEDS_PROJECT,
    run: (c) => c.showDeletedDocuments(),
  },
  /**
   * FILE ▸ LANGUAGE (ADR 0243 §1) — the project's language, set once and remembered.
   * Google Docs keeps the document's language at File ▸ Language, so this studio does
   * (`reference/patterns/a-documents-language-and-direction.md`); the status bar shows the
   * one in force and opens these same rows (Obsidian's indicator that is the control).
   * Automatic, the first row and the default, stores nothing: the writing decides, as it
   * always has. Nothing asks for a language when a project is made.
   *
   * One radio run: the ✓ is on the choice in force. Its own group after the document's
   * history, where Docs puts it, before Delete's fence. It acts on the PROJECT, so it
   * needs a project open, and a role that may edit it.
   */
  (ctx): Command[] =>
    (ctx.languageChoices ?? []).map((choice) => ({
      id: `file.language.${choice.id.replace(/\s+/g, '-')}`,
      needs: 'edit',
      label: choice.label,
      menu: ['File', 'Language'],
      group: 'language',
      checked: (c: CommandContext) => (c.projectLanguageId ?? 'automatic') === choice.id,
      ...NEEDS_PROJECT,
      run: (c: CommandContext) => c.setProjectLanguage?.(choice.id),
    })),
  {
    id: 'file.delete',
    needs: 'edit',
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
  // MOVE TO TRASH, FROM THE OPEN PROJECT (S-12b, `deleting-a-shared-item.md` row 1: "also in
  // the File menu with the item open"; Figma: "From the open file: Click the arrow next to the
  // file name and select Trash. Select Move file to trash to confirm."). The owner's act on a
  // shared project, the same one as the card's Move to trash in the library, with the card's
  // words: it asks first, in its own window, and the project then leaves the owner's list,
  // still shared with everyone else until it is deleted forever.
  //
  // THE OWNER'S ROW, shown to the owner alone, as the card's menu shows Move to trash to the
  // owner and Leave to anyone else (`a-shared-item-in-the-file-list.md` rows 11 and 12): for
  // everyone else it is not their act to be kept from, it is an act they do not have. A writer's
  // own project has no row here: the library's Delete moves it to the Trash (ADR 0141).
  //
  // FENCED IN A GROUP OF ITS OWN, the C-049 rule Delete above keeps: two destructive rows side by
  // side, one for a document and one for the whole project, are the mis-pick that rule is for.
  // Its id is not `file.moveTo…`: that prefix is ADR 0135's cut "Move to ▸", kept out for good
  // (`fileMenuNamesAndGroups.test.ts`).
  {
    id: 'file.trashProject',
    label: 'Move to trash',
    menu: ['File'],
    group: 'project-trash',
    visible: (c) => c.savesAsItChanges === true && c.atHome !== true && c.projectRole === 'owner' && c.moveProjectToTrash !== undefined,
    ...NEEDS_PROJECT,
    run: (c) => c.moveProjectToTrash?.(),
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
    needs: 'edit',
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
    needs: 'edit',
    label: 'Redo',
    menu: ['Edit'],
    group: 'undo',
    shortcut: 'Mod+Shift+Z',
    enabled: (c) => c.canRedo,
    whyDisabled: () => 'Nothing to redo — you are at your latest change.',
    run: (c) => c.redo(),
  },
  /**
   * CUT, COPY, PASTE, PASTE WITHOUT FORMATTING, DELETE, SELECT ALL (ADR 0237) — the
   * surface audit's rows 3 and 10 (`reference/research-2026-09-25-surface-audit.md`):
   * "No Cut, Copy, Paste or Select all", which every document app has. Transcribed from
   * `reference/patterns/the-edit-menu.md` rows 3-8, one group (the record's own words:
   * "rows 3-8 are the clipboard and selection"), right where the record puts them —
   * beside Undo and Redo above, and Find and replace below (moved up to sit beside them,
   * its own behaviour unchanged).
   *
   * Each acts on the page's selection through the editor the studio already uses
   * (ProseMirror): `useProseCanvas.ts` implements Cut and Copy through the browser's own
   * clipboard command, and Paste through the Clipboard API, as far as the browser
   * allows. See `displayShortcut` on the `Command` type for why none of the six claims
   * its own keyboard chord the way Undo and Redo above do.
   */
  {
    id: 'edit.cut',
    needs: 'edit',
    label: 'Cut',
    menu: ['Edit'],
    group: 'clipboard',
    displayShortcut: 'Mod+X',
    ...NEEDS_SELECTION,
    run: (c) => c.editor?.cut?.(),
  },
  {
    id: 'edit.copy',
    label: 'Copy',
    menu: ['Edit'],
    group: 'clipboard',
    displayShortcut: 'Mod+C',
    // No `needs`: copying changes nothing in a shared project, so every role may do it.
    ...NEEDS_SELECTION,
    run: (c) => c.editor?.copy?.(),
  },
  {
    id: 'edit.paste',
    needs: 'edit',
    label: 'Paste',
    menu: ['Edit'],
    group: 'clipboard',
    displayShortcut: 'Mod+V',
    ...NEEDS_READABLE_CLIPBOARD,
    run: (c) => c.editor?.paste?.(),
  },
  {
    id: 'edit.pasteWithoutFormatting',
    needs: 'edit',
    // The record's row 6: the clipboard's text only, where Paste above keeps its
    // formatting (`pasteIntoCanvas`'s `plain`), the same split Shift+Ctrl+V/⇧⌘V makes.
    label: 'Paste without formatting',
    menu: ['Edit'],
    group: 'clipboard',
    displayShortcut: 'Mod+Shift+V',
    ...NEEDS_READABLE_CLIPBOARD,
    run: (c) => c.editor?.paste?.(true),
  },
  {
    id: 'edit.delete',
    needs: 'edit',
    label: 'Delete',
    menu: ['Edit'],
    group: 'clipboard',
    // No shortcut, displayed or claimed: the record's own row 7 gives none beyond "the
    // Delete key itself", which this app has never bound and does not need to — the
    // browser already removes a selection on Delete/Backspace in a focused ProseMirror
    // view (`shared/canvas/keymap.ts`'s own refusals guard the document's STRUCTURE,
    // never plain deletion within a paragraph).
    ...NEEDS_SELECTION,
    run: (c) => c.editor?.deleteSelection?.(),
  },
  {
    id: 'edit.selectAll',
    label: 'Select All',
    menu: ['Edit'],
    group: 'clipboard',
    displayShortcut: 'Mod+A',
    // No `needs`: selecting changes nothing in a shared project, so every role may do it.
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.selectAll?.(),
  },
  // FIND AND REPLACE moved up from below the formatting marks (unchanged: its own
  // behaviour, its own `Mod+F`) — the record's rows 3-9 read as one contiguous run
  // (Undo, Redo, the clipboard group, Find), and this is the same row that used to sit
  // lower in this file, not a new one.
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
    id: 'edit.findInProject',
    label: 'Find in project',
    menu: ['Edit'],
    group: 'find',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.findInProject?.(),
  },
  {
    id: 'edit.searchWriting',
    label: 'Search all your writing',
    menu: ['Edit'],
    group: 'find',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.searchWriting?.(),
  },
  ...FORMAT_COMMANDS,
  CLEAR_TEXT_FORMATTING_COMMAND,
  /**
   * PARAGRAPH DIRECTION (ADR 0175) — the two rows that sit beside the seven marks
   * because they answer the same kind of question about the same writing, one level up:
   * a mark is a property of characters, a direction is a property of the paragraph. Word
   * puts its own pair in Home ▸ Paragraph, immediately beside the character formatting
   * these rows follow (`research/arabic-invocable-operations.md`).
   *
   * NO SHORTCUT, and the reason is evidence rather than caution. Of the five products
   * that ship the control, Google Docs and Apple Pages ship no chord at all; Word's and
   * LibreOffice's shared pair is **Ctrl+Right Shift** / **Ctrl+Left Shift**, a Windows
   * RichEdit-level behaviour with no macOS equivalent and no way to be written in a menu
   * label this studio's `formatShortcut` can print; and LibreOffice's second, expressible
   * pair — Ctrl+Shift+D / Ctrl+Shift+A — is one product's own, not a convention. A chord
   * invented here would advertise a key with nothing behind it, which is exactly the lie
   * `shortcuts.test.ts` exists to stop (A2d).
   *
   * The gate is a BODY paragraph in reach, not has-Arabic-content: a bilingual writer
   * setting an English pull-quote left-to-right inside an Arabic script needs it as much
   * as the reverse, and the two directions are equal in this studio by law.
   */
  ...([
    { dir: 'rtl' as const, label: 'Right-to-left text direction' },
    { dir: 'ltr' as const, label: 'Left-to-right text direction' },
  ].map(({ dir, label }): Command => ({
    id: `edit.paragraphDirection.${dir}`,
    needs: 'edit',
    label,
    ...setsParagraph,
    // Second press goes home: the row for the direction the paragraph already carries
    // hands it back to auto, the same behaviour the two toolbar buttons have and the
    // only way to reach auto again once a direction is set.
    run: (c) =>
      c.editor?.setParagraph?.({ dir: c.editor.paragraph?.dir === dir ? '' : dir }),
  }))),
  /**
   * "DO NOT CHECK" (ADR 0257 VD-18): Word's "Do not check spelling or grammar" on the words
   * chosen, LibreOffice's Language ▸ For Paragraph ▸ None. A setting of the paragraph, so it
   * stands with the paragraph's other rows; in any language, and a second press takes it off
   * (`reference/patterns/the-language-of-a-passage.md`).
   */
  {
    id: 'edit.doNotCheck',
    needs: 'edit',
    label: 'Do not check',
    ...setsParagraph,
    checked: (c) => c.editor?.paragraph?.unchecked === true,
    run: (c) => c.editor?.setParagraph?.({ unchecked: !c.editor.paragraph?.unchecked }),
  },
  /**
   * THE ARABIC OPERATIONS (ADR 0174) — the doing half of ADR 0163's six detectors.
   *
   * WHY THEY SIT HERE, BESIDE FIND AND REPLACE. Each one rewrites words across the
   * script on one press, which is the act `edit.findReplace` above already stands for —
   * the studio's own precedent for a sweep, and the shape these rows borrow, since no
   * mainstream editor ships a document-wide Arabic clean-up to copy
   * (`research/arabic-invocable-operations.md`). Grouping them under one named submenu
   * rather than scattering six rows through Edit is InDesign's answer to the same
   * question: its Middle-Eastern items sit together in one group inside a menu they
   * share with everything else.
   *
   * WHY THEY ARE GREYED ON has-Arabic-content AND NOT ON A PACK DECLARATION. A project
   * type does not decide whether a writer typed Arabic. The real condition is the one
   * the check itself uses, and it is universal (CLAUDE.md's feature-availability rule
   * asks for exactly this distinction).
   *
   * NO SHORTCUTS. Of the products that ship Arabic operations at all, only paragraph
   * direction carries a chord anywhere; the transforms carry none in Word, Docs, Pages,
   * LibreOffice or InDesign. A chord invented here would be one more thing to collide
   * with (`shortcuts.test.ts`) and nothing to point at as its source.
   *
   * NOT ON THE RIGHT-CLICK MENU, which holds only its pattern record's rows
   * (`reference/patterns/the-text-context-menu.md`, ADR 0237 C-4).
   * The palette lists all six, because every row here has a menu path.
   */
  ...ARABIC_OPERATION_IDS.map(
    (op): Command => ({
      id: `edit.arabic.${op}`,
      needs: 'edit',
      label: ARABIC_OPERATION_LABELS[op] ?? op,
      menu: ['Edit', 'Arabic'],
      group: 'arabic',
      enabled: (c) => inEditor(c) && c.editor?.hasArabic === true,
      whyDisabled: (c) => (inEditor(c) ? noArabicTextWhy(documentWordOf(c)) : 'Open a project first.'),
      run: (c) => c.editor?.runArabicOperation?.(op),
    }),
  ),
  /**
   * WHICH ARABIC THE PASSAGE IS IN (ADR 0257 VD-18): the names a translation chooses its Arabic
   * by, on the paragraphs chosen. The ✓ is on what the passage itself says; with none, it is in
   * what the script is in (File ▸ Language), and a second press hands it back to that.
   */
  ...ARABIC_REGISTERS.map(
    ({ id, label }): Command => ({
      id: `edit.arabic.variety.${id}`,
      needs: 'edit',
      label,
      menu: ['Edit', 'Arabic'],
      group: 'arabicVariety',
      enabled: (c) => inEditor(c) && c.editor?.paragraph?.arabic === true,
      checked: (c) => c.editor?.paragraph?.lang === id,
      whyDisabled: (c) => (!inEditor(c) ? 'Open a project first.' : c.editor?.hasArabic ? ARABIC_PARAGRAPH_WHY : noArabicTextWhy(documentWordOf(c))),
      run: (c) => c.editor?.setParagraph?.({ lang: c.editor.paragraph?.lang === id ? '' : id }),
    }),
  ),
  /**
   * ADD THE SELECTED WORDS TO THIS PROJECT'S OWN NAMES AND TERMS (ADR 0186).
   *
   * WHY IT IS A MENU ROW AND NOT ONLY A FINDING'S BUTTON. Every checker surveyed offers
   * this from two places — the flag in the text, and a page of its own — and this studio
   * has a third problem neither of them has: it ships no English spell check at all, so
   * for a writer working in English NOTHING is ever flagged and the finding row is a
   * route they will never see. Without this row, half the studio's writers could only
   * reach the list through its own page
   * (research/writers-own-words-dictionaries-and-glossaries.md §1; §2 for the practice it
   * follows, a style sheet's line added the moment the decision is made, while reading).
   *
   * NO SHORTCUT, for the reason the paragraph-direction rows above have none: nothing in
   * the trade ships a chord for it, and a chord invented here would advertise a key with
   * nothing behind it (`shortcuts.test.ts`).
   *
   * GREYED ON A SELECTION, not on a language and not on a pack declaration. A writer's
   * own name is a writer's own name in either script, which is the same distinction the
   * Arabic operations below draw from the other side.
   */
  {
    id: 'edit.addToTerms',
    needs: 'edit',
    label: ADD_TO_TERMS_LABEL,
    menu: ['Edit'],
    group: 'links',
    enabled: (c) => inEditor(c) && c.editor?.canAddToTerms === true,
    whyDisabled: (c) => (inEditor(c) ? ADD_TO_TERMS_WHY : 'Open a project first.'),
    run: (c) => c.editor?.addToTerms?.(),
  },
  {
    id: 'edit.linkSourcePassage',
    needs: 'edit',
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
      needs: 'edit',
      label: materialName(material),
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
        needs: 'edit',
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
    label: naming('selectedMaterial', (name) => `Open "${name}"`, 'Open material'),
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
    needs: 'edit',
    label: naming('selectedMaterial', (name) => `Remove "${name}"`, 'Remove material'),
    menu: ['Edit'],
    group: 'materials',
    // Removing always works (ADR 0244 §6): the writing's links to the material detach,
    // and ⌘Z brings it back with them, so nothing greys it but having no material to
    // name.
    ...NEEDS_MATERIAL,
    run: (c) => {
      const id = c.editor?.selectedMaterial?.id
      if (id) c.removeMaterial(id)
    },
  },
  // Out of every earlier version too, never to come back (C9-4): it asks first. The owner's row,
  // shown to the owner alone, as the project's own Move to trash is.
  {
    id: 'edit.deleteMaterialForGood',
    label: naming('selectedMaterial', (name) => `Delete "${name}" for good…`, 'Delete material for good…'),
    menu: ['Edit'],
    group: 'materials',
    visible: (c) => c.editor?.deleteForGood !== undefined,
    ...NEEDS_MATERIAL,
    run: (c) => c.editor?.deleteForGood?.(c.editor.selectedMaterial!.id),
  },
  {
    id: 'edit.saveLine',
    needs: 'edit',
    // The craft drawer's memory (roadmap Phase 3). Deliberately plain: it keeps a COPY
    // of the words you highlighted, and they come back to you later while you are
    // writing something else. Available whenever a document is open and there are words
    // to keep; greyed with that reason until there are, rather than guessing which line
    // was meant (ADR 0047; since ADR 0237 C-4 the refusal says nothing of its own).
    //
    // Task 1 argues this row contradicts Craft's own "optional, pull-only, post-hoc"
    // posture by sitting in an always-visible menu, and would remove it. That is a
    // product call about a shipped feature's reachability, not a grouping one, so it
    // is left standing and left in Edit — it acts on the selection, which is what Edit
    // now means here. It takes its own separator run rather than joining the links.
    label: 'Save this line',
    menu: ['Edit'],
    group: 'memory',
    enabled: (c) => inEditor(c) && c.hasLineToSave !== false,
    whyDisabled: (c) => (inEditor(c) ? SAVE_LINE_WHY : NEEDS_PROJECT.whyDisabled()),
    run: (c) => c.saveLine(),
  },
  {
    id: 'edit.parkWorry',
    needs: 'edit',
    // The Worry Ledger's capture (ADR 0187). It sits in the same group as "Save this
    // line" because it is the same act one layer over: something goes beside the piece
    // without a word of the prose moving. It is the only one of the four reclaimed
    // instruments with a shortcut, and it has one for the reason the instrument exists —
    // a worry parked three keystrokes later has already broken the writing.
    //
    // The row opens Craft ▸ Memory and puts the caret in the capture field; it does not
    // open a box over the manuscript, because ADR 0013 allows none.
    label: 'Park a worry',
    menu: ['Edit'],
    group: 'memory',
    shortcut: 'Mod+Alt+W',
    ...NEEDS_PROJECT,
    run: (c) => c.editor?.parkWorry?.(),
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
    needs: 'edit',
    // Both section commands act on the section you are working IN, so both say which
    // one that is. With nothing selected, Add still has an honest home (the end of the
    // piece) and Remove has nothing to aim at, so it greys out.
    label: (c) => {
      const after = addSectionAfter(c)
      return after ? `Add section after "${after.shown}"` : 'Add section at end'
    },
    menu: ['Insert'],
    group: 'sections',
    ...NEEDS_PROJECT,
    // The words and the act read the same one answer, so "at end" adds after the last
    // section, never after an untitled one the label could not name (ADR 0242 §7).
    run: (c) => c.addSection(addSectionAfter(c)?.id),
  },
  // A type's own sections to add (`typeParts.ts`), under the one every type has.
  (c) => contributedRows(c, 'insert'),
  {
    id: 'edit.removeSection',
    needs: 'edit',
    label: naming('selectedSection', (name) => `Remove "${name}"`, 'Remove section'),
    menu: ['Insert'],
    group: 'sections',
    enabled: (c) => NEEDS_SECTION.enabled(c) && !c.editor?.selectedSection?.stays,
    whyDisabled: (c) => c.editor?.selectedSection?.stays ?? NEEDS_SECTION.whyDisabled(),
    run: (c) => {
      const id = c.editor?.selectedSection?.id
      if (id) c.removeSection(id)
    },
  },
  /**
   * SPLIT AND JOIN (ADR 0166) — the pair that divides one section at the writer's own
   * place in the words, and puts it back.
   *
   * They sit here, after Add and Remove, because the file's own rule for this group is
   * that a row's nearest neighbour should be its own opposite, and Microsoft say the same
   * thing as a published rule: "For pairs of complementary commands, choose clearly
   * complementary names" (`research/menu-ordering-and-command-names.md`). Split/Join is
   * the pair memoQ ships as one ribbon group called "Split/join", with the same downward
   * default this studio takes — "if you do not select the segments, memoQ will join the
   * current segment with the next" (`research/splitting-and-joining-text-units.md` §4).
   *
   * Neither row takes an ellipsis: they ask nothing and confirm nothing, which is the
   * ellipsis rule from the menu-ordering entry, and which matches Scrivener's own
   * `Documents ▸ Split ▸ at Selection` and `Documents ▸ Merge` (§2).
   *
   * Precedent: `reference/patterns/split-and-join.md`, whose rows these are (its table
   * "The studio's rows against the pattern"), each with its greyed reason and, for the
   * split and the join, the help that states the rule (ADR 0242 §4).
   */
  {
    id: 'edit.splitSection',
    needs: 'edit',
    // "here" is Ulysses' own word for this act — "right-click the sheet right where you
    // want to split it and select Split Here…" (§1) — and it is the word that says the
    // command acts on the CARET rather than on the section as a whole.
    label: naming('selectedSection', (name) => `Split "${name}" here`, 'Split section here'),
    menu: ['Insert'],
    group: 'sections',
    // Scrivener binds its split to a K chord (⌥⌘K on L&L's own shortcut page; a second
    // first-party PDF says ⌘K, so the corpus records the STRUCTURE as confirmed and the
    // exact glyphs as mixed — §2). ⌘K is the palette here, so this takes the studio's own
    // established way to a free chord, the ⌥ the Navigator and Properties rows already use.
    shortcut: 'Mod+Alt+K',
    ...NEEDS_PROJECT,
    // The caret is the argument, so the gate is "is there a place in the writing at all",
    // the same one `edit.addBreathMark` uses; an impossible offset is refused by the
    // provider, which says nothing more: this row is greyed with its reason (ADR 0047).
    enabled: (c) => c.editor?.selectedSection != null,
    whyDisabled: () => 'Put the cursor where the new section should start.',
    help: SPLIT_HELP,
    run: (c) => c.editor?.splitSection?.(),
  },
  {
    id: 'edit.insertSectionHere',
    needs: 'edit',
    // The other half of the same cut: divide, and stand an empty section between the
    // halves. Descript draws exactly this distinction in a script editor — typing "/"
    // mid-script divides and carries the words on, on an empty line it opens an empty
    // scene (§8) — and the studio's own "Add section" cannot reach it, because it adds
    // after the WHOLE section rather than at the place the writer is reading.
    label: 'Insert a section here',
    menu: ['Insert'],
    group: 'sections',
    ...NEEDS_PROJECT,
    enabled: (c) => c.editor?.selectedSection != null,
    whyDisabled: () => 'Put the cursor where the new section should start.',
    run: (c) => c.editor?.insertSectionHere?.(),
  },
  {
    id: 'edit.joinSectionWithNext',
    needs: 'edit',
    // The row names what it will absorb, which is the modifier-in-the-label rule the
    // menu-ordering entry records; an untitled next section is named by its place instead,
    // because a row that says "" would tell the writer nothing.
    label: (c) => {
      const next = c.editor?.nextSection
      if (!next) return 'Join with the next section'
      const shown = next.title ? shortenForLabel(next.title) : null
      return shown ? `Join with "${shown}"` : 'Join with the next section'
    },
    menu: ['Insert'],
    group: 'sections',
    // The split's own chord plus Shift, because a join is exactly the split undone and
    // this registry already says an inverse is written that way: ⌘Z / ⇧⌘Z. Neither
    // published precedent transfers — ⇧⌘M names a command Scrivener calls *Merge*, a word
    // this studio does not use, and it is Chrome's profile switcher; memoQ's Ctrl+J is the
    // Shelf here and ⌥⌘J is the browser's console on macOS — and the corpus records that
    // no standard chord for this act exists at all (§11). So the studio's own convention
    // decides it rather than a borrowed letter.
    shortcut: 'Mod+Alt+Shift+K',
    ...NEEDS_PROJECT,
    enabled: (c) => c.editor?.selectedSection != null && c.editor?.nextSection != null && !joinStays(c),
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : (joinStays(c) ?? 'This is the last section — there is nothing after it to join.'),
    help: JOIN_HELP,
    run: (c) => c.editor?.joinWithNext?.(),
  },
  /**
   * MOVE THE SECTION YOU ARE IN, one place (ADR 0242 §5), from the page or the tree: the
   * keyboard's way to what the tree's drag and its Move pair already do. The words are the
   * tree pair's (`reordering-sections-by-drag.md`, Differences 5 and 6), with the title
   * quoted the way this group's rows quote it. The chord is Scrivener's Edit ▸ Move pair,
   * ⌃⌘↑ and ⌃⌘↓ (the same record, element 7); a keyboard without a ⌘ takes the APG's own
   * Alt+↑ and Alt+↓ from that element, which the canvas leaves free (it refuses the base
   * keymap's Alt-Arrow).
   */
  {
    id: 'edit.moveSectionUp',
    needs: 'edit',
    label: naming('selectedSection', (name) => `Move "${name}" up`, 'Move section up'),
    menu: ['Insert'],
    group: 'sections',
    shortcut: 'Ctrl+Mod+ArrowUp | Alt+ArrowUp',
    ...NEEDS_PROJECT,
    enabled: (c) => c.editor?.selectedSection != null && c.editor?.previousSection != null,
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : 'This is the first section — there is nothing before it.',
    run: (c) => c.editor?.moveSection?.('up'),
  },
  {
    id: 'edit.moveSectionDown',
    needs: 'edit',
    label: naming('selectedSection', (name) => `Move "${name}" down`, 'Move section down'),
    menu: ['Insert'],
    group: 'sections',
    shortcut: 'Ctrl+Mod+ArrowDown | Alt+ArrowDown',
    ...NEEDS_PROJECT,
    enabled: (c) => c.editor?.selectedSection != null && c.editor?.nextSection != null,
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : 'This is the last section — there is nothing after it.',
    run: (c) => c.editor?.moveSection?.('down'),
  },
  {
    id: 'edit.addTake',
    needs: 'edit',
    // Same "acts on the section you're in" story as Add/Remove above — but a take
    // needs actual words to keep, so an empty section leaves this greyed out (the
    // same rule the Inspector's own "Add take" button uses).
    label: naming('selectedSection', (name) => `Add take to "${name}"`, 'Add take'),
    menu: ['Insert'],
    group: 'alternates',
    enabled: (c) => c.editor?.selectedSection?.hasContent === true && c.editor.takesDeclared !== false,
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : c.editor.takesDeclared === false
          ? 'This format does not use takes.'
          : 'Write something in this section first — a take is an alternative to it.',
    run: (c) => {
      const id = c.editor?.selectedSection?.id
      if (id) c.addTake(id)
    },
  },
  {
    id: 'edit.addHeldBeat',
    needs: 'edit',
    label: naming('selectedSection', (name) => `Add Held Beat to "${name}"`, 'Add Held Beat'),
    menu: ['Insert'],
    group: 'alternates',
    // There only where some Format this job can hold declares the lane (ADR 0002).
    visible: (c) => jobHas(c, (job) => job.heldBeatsDeclared),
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
    needs: 'comment',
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
    // row and the toolbar's own button are the two standing routes now that the floating
    // selection bar (ADR 0055) and the right-click row (ADR 0237 C-4: the text menu's
    // pattern record holds none of these acts) are gone.
    id: 'edit.addOnScreenText',
    needs: 'edit',
    label: 'Add on-screen text',
    menu: ['Insert'],
    group: 'notes',
    // THERE only on a kind of project whose deliverables declare the node (ADR 0002; the
    // surface audit of 2026-09-25): a campaign's toolbar carried this icon greyed with a
    // sentence that no selection could make true. The same rule, one node each, on the
    // four rows below it. The document's word in the reason is the type's own.
    visible: (c) => jobHasNode(c, 'deliverable.on-screen-text'),
    enabled: (c) => inEditor(c) && c.editor?.canAddScreenNote === true,
    whyDisabled: (c) =>
      inEditor(c)
        ? `Select the line of ${documentWordOf(c)} this belongs to first.`
        : 'Open a project first.',
    run: (c) => c.editor?.addOnScreenText?.(),
  },
  {
    id: 'edit.addQuoteCard',
    needs: 'edit',
    label: 'Add quote card',
    menu: ['Insert'],
    group: 'notes',
    visible: (c) => jobHasNode(c, 'deliverable.quote-cards'),
    enabled: (c) => inEditor(c) && c.editor?.canAddScreenNote === true,
    whyDisabled: (c) =>
      inEditor(c)
        ? `Select the line of ${documentWordOf(c)} this belongs to first.`
        : 'Open a project first.',
    run: (c) => c.editor?.addQuoteCard?.(),
  },
  {
    // A shot-list row starts from the same gesture — a selected passage the shot covers
    // (ADR 0025 addendum) — so it sits beside the two above and shares their shape.
    id: 'edit.addShotRow',
    needs: 'edit',
    label: 'Add to shot list',
    menu: ['Insert'],
    group: 'notes',
    visible: (c) => jobHasNode(c, 'deliverable.shot-list'),
    enabled: (c) => inEditor(c) && c.editor?.canAddShotRow === true,
    whyDisabled: (c) =>
      inEditor(c)
        ? `Select the passage in the ${documentWordOf(c)} this shot covers first.`
        : 'Open a project first.',
    run: (c) => c.editor?.addShotRow?.(),
  },
  {
    // Mark a passage "keep as-is (do not translate)" — a brand, a legal name, a quotation
    // — from the same selection gesture (LEX-037, ADR 0072). Offered only where this
    // project type declares translations (the real condition; the mark is a translation
    // aid). The web's own words for the act are the label.
    id: 'edit.addDoNotTranslate',
    needs: 'edit',
    label: 'Keep as-is (do not translate)',
    menu: ['Insert'],
    group: 'notes',
    visible: (c) => jobHasNode(c, 'deliverable.translations'),
    enabled: (c) => inEditor(c) && c.editor?.canAddDoNotTranslate === true,
    whyDisabled: (c) =>
      inEditor(c)
        ? `Select the phrase in the ${documentWordOf(c)} to keep as-is first.`
        : 'Open a project first.',
    run: (c) => c.editor?.addDoNotTranslate?.(),
  },
  {
    // Place a pronunciation guide at a word's first mention (ADR 0073) — the same selection
    // gesture, beside the two above. UNIVERSAL to any SPOKEN script, and ADR 0169 made the
    // second word the gate: it is still NOT gated on a deliverable node the way
    // do-not-translate is, but it now needs the Format whose words are said out loud, the
    // same `spokenSurface` the breath mark below already reads. The respelling shows in
    // small print after the word and in the teleprompter — neither of which a Newsletter,
    // Thread or Article has.
    id: 'edit.addPronunciation',
    needs: 'edit',
    label: 'Add pronunciation guide',
    menu: ['Insert'],
    group: 'notes',
    // THERE only on a kind of project with a spoken read somewhere in it (ADR 0002).
    visible: (c) => jobHas(c, (job) => job.spokenSurface),
    enabled: (c) =>
      inEditor(c) && c.editor?.canAddPronunciation === true && c.editor?.spokenSurface === true,
    whyDisabled: (c) =>
      !inEditor(c)
        ? 'Open a project first.'
        : c.editor?.spokenSurface === true
          ? `Select the word at its first mention in the ${documentWordOf(c)} first.`
          : PRONUNCIATION_SURFACE_WHY,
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
    needs: 'edit',
    label: 'Add breath mark',
    menu: ['Insert'],
    group: 'notes',
    shortcut: 'Mod+Alt+R',
    // THERE only on a kind of project with a spoken read somewhere in it (ADR 0002).
    visible: (c) => jobHas(c, (job) => job.spokenSurface),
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
    // The writer's own mark on a claim (ADR 0257 VD-15), Wikipedia's "Citation needed" in the
    // studio's word for a source. It changes no word, and is asked of a selection, as a link is.
    id: 'edit.markSourceNeed',
    needs: 'edit',
    label: 'Needs a source',
    menu: ['Markers'],
    group: 'sources',
    enabled: (c) => inEditor(c) && c.editor?.canLinkSourcePassage === true,
    whyDisabled: (c) => (inEditor(c) ? SINGLE_SECTION_SELECTION_WHY : 'Open a project first.'),
    run: (c) => c.editor?.markSourceNeed?.(),
  },
  {
    id: 'edit.toggleReel',
    needs: 'edit',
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
    // Capability follows the format (ADR 0149 phase 2b): only a long-form video has
    // moments to cut into Shorts (`Format.reelCapable`). A Short is already a short, a
    // Newsletter/Thread/Article is text — so this greys with its reason there rather than
    // marking a Short on a format that has none.
    // THERE only on a kind of project some Format of which can mark a Short (ADR 0002).
    visible: (c) => jobHas(c, (job) => job.reelCapable),
    enabled: (c) => c.editor?.selectedSection != null && c.editor?.reelCapable === true,
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : 'This format does not use Shorts.',
    run: (c) => {
      const id = c.editor?.selectedSection?.id
      if (id) c.toggleReel(id)
    },
  },
  {
    id: 'edit.promoteShort',
    needs: 'edit',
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
    // The same job-level gate the row above carries (ADR 0002).
    visible: (c) => jobHas(c, (job) => job.reelCapable),
    enabled: (c) => {
      const selected = c.editor?.selectedSection
      if (!selected || selected.reel !== true) return false
      // The reel-capability gate (ADR 0149 phase 2b): a section could carry a stale
      // `reel: true` from an import or a pre-gate mark, so check the format itself, not
      // only the section's flag.
      if (c.editor?.reelCapable !== true) return false
      if (!c.shortPromotion) return false
      return !c.shortPromotion.alreadyPromoted(selected.id)
    },
    whyDisabled: (c) => {
      const selected = c.editor?.selectedSection
      if (!selected) return 'Put the cursor in a section first.'
      if (c.editor?.reelCapable !== true) return 'This format does not use Shorts.'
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
    needs: 'edit',
    // "This part promises something" (ADR 0015). Same "acts on the section you are in"
    // story as the rows above it, and the same plain writer's word the Inspector uses:
    // Setup. Never an internal or trademarked craft name.
    label: naming('selectedSection', (name) => `Mark "${name}" as a setup`, 'Mark as setup'),
    menu: ['Markers'],
    group: 'promises',
    // Capability follows the format (ADR 0149 phase 2b): Promises are a section-level
    // narrative marker only where the Format declares the lane. A Thread declares
    // neither Promises nor Held Beats, so this greys with its reason — never hidden —
    // exactly as Held Beats does, rather than acting on a format it does not belong to.
    enabled: (c) => c.editor?.selectedSection != null && c.editor?.promisesDeclared === true,
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : 'This format does not use promises.',
    run: (c) => {
      const id = c.editor?.selectedSection?.id
      if (id) c.markPromiseSetup(id)
    },
  },
  {
    id: 'edit.markPromisePayoff',
    needs: 'edit',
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
    enabled: (c) =>
      c.editor?.selectedSection != null &&
      c.editor?.promisesDeclared === true &&
      c.openPromises.length > 0,
    whyDisabled: (c) =>
      c.editor?.selectedSection == null
        ? 'Put the cursor in a section first.'
        : c.editor?.promisesDeclared !== true
          ? 'This format does not use promises.'
          : 'No setup is waiting for a payoff.',
    run: (c) => {
      const sectionId = c.editor?.selectedSection?.id
      const promise = c.openPromises.at(-1)
      if (!sectionId || !promise) return
      // One row, two records: a promise made here closes with `payoffSectionId`, one
      // made in another document of the job is kept HERE (ADR 0193). The writer's
      // action is the same either way, which is why it is one menu row.
      if (promise.from) c.keepPromiseFromElsewhere(promise.from, sectionId)
      else c.markPromisePayoff(promise.id, sectionId)
    },
  },
  {
    // A phrase the writer repeats on purpose (ADR 0257 VD-16), beside the promises: it too is planted
    // and comes back. It is asked of a selection, as a link is, where the Format declares the lane.
    id: 'edit.markMotif',
    needs: 'edit',
    label: 'Mark as motif',
    menu: ['Markers'],
    group: 'promises',
    enabled: (c) => inEditor(c) && c.editor?.motifsDeclared === true && c.editor.canLinkSourcePassage === true,
    whyDisabled: (c) => (!inEditor(c) ? 'Open a project first.' : c.editor?.motifsDeclared ? SINGLE_SECTION_SELECTION_WHY : 'This format does not use motifs.'),
    run: (c) => c.editor?.markMotif?.(),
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
   * It also, at the time, gave the studio's own greyed reason somewhere to point: from
   * F5 the lens rows and the status bar's toggles told writers "Go back to the script
   * first." in a studio where no control did that. ADR 0137 retired that grey — a lens
   * press now goes back to the script itself — but this row keeps its own job: the one
   * control that goes UP a level and names where that is, from anywhere.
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
  (c) => contributedRows(c, null),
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
    id: 'view.readAloud',
    // Word's Read Aloud (ADR 0257 VD-7), beside Review writing as Word files it under Review:
    // a voice reads from the caret, and the page stays. No shortcut: Word's own are taken, by
    // the keyboard's language key on a Mac (Ctrl+Space), the browser's Back (Alt+Left) and
    // VoiceOver (`reference/patterns/hearing-the-writing-read-aloud.md`).
    label: 'Read Aloud',
    menu: ['View'],
    group: 'review',
    // Every kind of project holds a Format that states a pace, so the row is always there and
    // greys on the ones that do not (an ad, a name, a line).
    ...NEEDS_DECLARED_VIEW((c) => Boolean(c.editor?.readAloud), 'This format is not read aloud.'),
    checked: (c) => Boolean(c.editor?.readAloud && c.editor.readAloud.on),
    run: (c) => c.editor?.readAloud && c.editor.readAloud.toggle(),
  },
  {
    id: 'view.lens.focus',
    // The reading/writing LENSES — the same state the manuscript header's chips drive,
    // so menu, key and chip are three handles on one switch.
    //
    // GO-THERE FROM ANYWHERE (ADR 0137): these six rows were `NEEDS_MANUSCRIPT` from F5
    // until ADR 0137 — greyed "Go back to the script first." whenever a project view hid
    // the manuscript. The bridge's toggle now performs that step itself (clear the
    // project view, then apply the lens — `toggleBesidePane`'s own shipped two-step,
    // extended), so the rows stay live with any project open, like every real view
    // rail's buttons (Resolve's page bar, Premiere's header tabs — the corpus's third
    // addendum). `checked` reads "actually showing", not just "switched on": a lens
    // left on behind a Brief must not tick a row whose press would visibly NAVIGATE,
    // and it is the same `manuscriptOnScreen && on` formula the status bar's pressed
    // state has always used, so the two surfaces cannot disagree.
    label: 'Focus lens',
    menu: ['View'],
    group: 'lenses',
    shortcut: 'Mod+Shift+F',
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.manuscriptOnScreen !== false && (c.editor?.focusLens ?? false),
    run: (c) => c.editor?.toggleFocusLens(),
  },
  {
    id: 'view.lens.outline',
    // The Outline (ADR 0250): every section as a row of a table, the Skim and Coverage
    // lenses in one. It keeps Skim's shortcut; Coverage had none to free.
    label: 'Outline',
    menu: ['View'],
    group: 'lenses',
    shortcut: 'Mod+Shift+K',
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.manuscriptOnScreen !== false && (c.editor?.outlineLens ?? false),
    run: (c) => c.editor?.toggleOutlineLens(),
  },
  (c) => contributedRows(c, 'lens'),
  {
    id: 'view.lens.reels',
    // Shorts reads ONLY the marked sections, in order — the playback half of the mark
    // (ADR 0008). No shortcut: it is a lens you reach for now and then, not one you
    // flip mid-sentence. Turning it on turns the Outline off (they both replace the page) —
    // that rule lives with the lens state, not here. The id stays `reels` and the word
    // is "Shorts" (ADR 0030, label-only).
    label: 'Shorts',
    menu: ['View'],
    group: 'lenses',
    // The lens reads the sections MARKED as Shorts, so it belongs to the one Format that
    // can mark them (ADR 0169, the same `Format.reelCapable` ADR 0149 phase 2b gave the
    // mark itself). On a Newsletter, Thread or Article it opened onto a page that could
    // never have anything in it. Greyed with its reason, not hidden — a menu command
    // that does not apply is greyed (ADR 0013).
    // THERE only on a kind of project some Format of which can mark a Short (ADR 0002).
    visible: (c) => jobHas(c, (job) => job.reelCapable),
    ...NEEDS_DECLARED_VIEW(
      (c) => c.editor?.reelCapable === true,
      'This format does not use Shorts.',
    ),
    checked: (c) => c.editor?.manuscriptOnScreen !== false && (c.editor?.reelsLens ?? false),
    run: (c) => c.editor?.toggleReelsLens(),
  },
  {
    id: 'view.lens.teleprompter',
    // The script as the presenter will read it (ADR 0036 §1) — prompter type, one
    // sentence to a line, playing at the labelled speaking clock. It is the fifth lens
    // and the fourth in this exclusive family, and the roadmap's own "cold read /
    // typeset lenses" row for this format.
    //
    // No shortcut, on the same rule as Shorts: a lens you reach for between
    // passes, not one you flip mid-sentence.
    label: 'Teleprompter',
    menu: ['View'],
    group: 'lenses',
    // Prompter type for words somebody will say out loud. The Video script and the Short
    // declare `'preview.teleprompter'` in their `previewLenses`; no text Format does, and
    // that list is the pack's own declaration of which reads a Format offers (ADR 0169).
    // THERE only on a kind of project some Format of which is read off a prompter (ADR 0002).
    visible: (c) => jobHas(c, (job) => job.prompterDeclared),
    ...NEEDS_DECLARED_VIEW(
      (c) => c.editor?.prompterDeclared === true,
      'This format is not read off a prompter.',
    ),
    checked: (c) => c.editor?.manuscriptOnScreen !== false && !!c.editor?.prompterLens,
    run: (c) => c.editor?.togglePrompterLens(),
  },
  {
    id: 'view.lens.rehearse',
    // PowerPoint's Rehearse Timings on the prompter (ADR 0257 VD-8), after it and by its rules.
    label: 'Rehearse timings',
    menu: ['View'],
    group: 'lenses',
    visible: (c) => jobHas(c, (job) => job.prompterDeclared),
    ...NEEDS_DECLARED_VIEW(
      (c) => c.editor?.prompterDeclared === true,
      'This format is not read off a prompter.',
    ),
    run: (c) => c.editor?.rehearse?.('rehearse'),
  },
  {
    id: 'view.lens.record',
    // The same with the microphone on (VD-9), as Record Slide Show stands beside Rehearse Timings.
    label: 'Record the read',
    menu: ['View'],
    group: 'lenses',
    visible: (c) => jobHas(c, (job) => job.prompterDeclared),
    ...NEEDS_DECLARED_VIEW(
      (c) => c.editor?.prompterDeclared === true,
      'This format is not read off a prompter.',
    ),
    run: (c) => c.editor?.rehearse?.('record'),
  },
  {
    id: 'view.lens.preview',
    // The script played through as a video mockup (ADR 0074) — the fifth read lens and
    // the fifth in this exclusive family: turning it on puts whichever other lens was up
    // away. No shortcut, on the same rule as Shorts and the Teleprompter: a lens
    // you reach for between passes, not one you flip mid-sentence. The word "Preview" is a
    // generic word (no vocabulary row).
    label: 'Preview',
    menu: ['View'],
    group: 'lenses',
    // The lens draws the piece inside the frame its destination gives it, and a Format
    // declares which frame that is through DATA (ADR 0233): a video frame through
    // `Format.aspectRatio`, or a search result card or feed card through the id it names
    // in `previewLenses` (`previewFrames.ts`). The gate used to ask only for the video
    // frame — one kind of frame standing in for all of them — so an ad greyed on a lens
    // that had something to draw. One flag now, resolved once on the page.
    // THERE only on a kind of project some Format of which declares a frame (ADR 0002).
    visible: (c) => jobHas(c, (job) => job.previewFrameDeclared),
    ...NEEDS_DECLARED_VIEW(
      (c) => c.editor?.previewFrameDeclared === true,
      NO_PREVIEW_FRAME_WHY,
    ),
    checked: (c) => c.editor?.manuscriptOnScreen !== false && (c.editor?.previewLens ?? false),
    run: (c) => c.editor?.togglePreviewLens(),
  },
  {
    id: 'view.lens.sideBySide',
    // The job's alternatives read against each other, role beside role, with the choice
    // and the one line of why (ADR 0232) — the reading half of ADR 0231's record, and
    // the SEVENTH lens: ADR 0013 caps the centre at ten.
    //
    // No shortcut, on the same rule as Shorts, the Teleprompter and Preview: a
    // lens you reach for between passes, not one you flip mid-sentence. Choosing which
    // alternative the client sees is about as far from mid-sentence as this studio goes.
    label: 'Side by side',
    menu: ['View'],
    group: 'lenses',
    // A campaign names the Message as the one document it hands off (ADR 0231's
    // `liveDocumentFormatId`), so its Messages are alternatives to read against each other,
    // on a Message. Any other page is read beside its other language, and on one that has
    // none the row is greyed with that sentence (`commandFacts.ts`), never the Messages'.
    ...NEEDS_DECLARED_VIEW(
      (c) => ofLiveFormat(c) || c.editor?.languages != null,
      NO_OTHER_LANGUAGE_WHY,
    ),
    // A page that has another language stands beside it, to write in both (ADR 0259 point 12). The job's
    // alternatives have a row of their own then, and on every page but theirs (`otherLanguage/languageParts.tsx`).
    checked: (c) => (c.editor?.languages ? c.editor.languages.showing : c.editor?.manuscriptOnScreen !== false && (c.editor?.sideBySideLens ?? false)),
    run: (c) => (c.editor?.languages ? c.editor.languages.toggle() : c.editor?.toggleSideBySideLens()),
  },

  /**
   * THE PROJECT VIEWS AS COMMANDS — Brief, Packaging, Deliverables (ADR 0137).
   *
   * Until this ADR the three views were not commands at all: `setProjectView` was local
   * `EditorPage` state, set only from the Navigator tree's own click handlers — so a
   * whole class of destinations was reachable from exactly one surface, which is the
   * architectural gap behind the owner's "the view buttons need to be accessed from
   * everywhere" (the corpus's third addendum names it plainly). Now each is a registry
   * row like any other, so the View menu, the ⌘K palette and the status bar's view rail
   * are three handles on the one switch (ADR 0013 — one wiring seam).
   *
   * Their own separator group, after the lenses: the six lens rows switch how the
   * SCRIPT is drawn, these three switch what the centre SHOWS — one view-switching
   * family, two bounded runs, the same split the status bar draws. Ordered as the
   * Navigator tree already orders them top to bottom (Brief at the root, then the
   * document's own Packaging and Deliverables), which is also the workflow order a
   * page bar reads in (Resolve's Media→…→Deliver).
   *
   * Each row is gated on the SAME per-project-type pack data the tree reads to decide
   * whether its row exists at all (`projectViews` on the bridge — rootNodes/profiles,
   * never hardcoded; the feature-availability-is-data rule). The menu greys with the
   * honest per-type sentence where the tree would simply not draw the row, because a
   * menu row that vanishes teaches the writer nothing (ADR 0047).
   *
   * `checked` is a radio-style "this is what the centre shows now", and running a
   * checked row goes back to the script — the same second-press-goes-home answer the
   * tree's own active-document row and the Findings toggle already ship. Hand off needs
   * no row here: `file.publish` and the project bar's trailing control already carry
   * the identical reachable-from-anywhere contract (F6, C-044).
   *
   * No shortcuts: none of the surveyed rails keys its pages, and a destination you
   * visit between passes is not a thing you flip mid-sentence (the Shorts
   * rule, one group up).
   */
  {
    id: 'view.brief',
    label: 'Brief',
    menu: ['View'],
    group: 'projectViews',
    ...NEEDS_DECLARED_VIEW((c) => c.editor?.projectViews?.brief === true, NO_BRIEF_WHY),
    checked: (c) => c.editor?.projectViewOnScreen === 'brief',
    run: (c) => c.editor?.showProjectView?.('brief'),
  },
  {
    id: 'view.packaging',
    label: 'Packaging',
    menu: ['View'],
    group: 'projectViews',
    ...NEEDS_DECLARED_VIEW((c) => c.editor?.projectViews?.packaging === true, NO_PACKAGING_WHY),
    checked: (c) => c.editor?.projectViewOnScreen === 'packaging',
    run: (c) => c.editor?.showProjectView?.('packaging'),
  },
  {
    id: 'view.deliverables',
    label: 'Deliverables',
    menu: ['View'],
    group: 'projectViews',
    ...NEEDS_DECLARED_VIEW(
      (c) => c.editor?.projectViews?.deliverables === true,
      NO_DELIVERABLES_WHY,
    ),
    checked: (c) => c.editor?.projectViewOnScreen === 'deliverables',
    run: (c) => c.editor?.showProjectView?.('deliverables'),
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
  /**
   * VIEW ▸ COMMENTS — how many comment cards the page shows at once (ADR 0237 C-4;
   * `reference/patterns/comments-in-a-document.md` rows 37 to 39: Google Docs' own three
   * under View ▸ Comments). Expand: every card beside its words. Minimize: each an icon
   * in the margin, the name on hover. Hide: no cards and no fill — the comments' row of
   * View ▸ Marks, which these three replace. One is ticked at a time.
   */
  {
    id: 'view.comments.expand',
    label: 'Expand comments',
    menu: ['View', 'Comments'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.commentsView === 'expand',
    run: (c) => c.editor?.setCommentsView?.('expand'),
  },
  {
    id: 'view.comments.minimize',
    label: 'Minimize comments',
    menu: ['View', 'Comments'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.commentsView === 'minimize',
    run: (c) => c.editor?.setCommentsView?.('minimize'),
  },
  {
    id: 'view.comments.hide',
    label: 'Hide comments',
    menu: ['View', 'Comments'],
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.commentsView === 'hide',
    run: (c) => c.editor?.setCommentsView?.('hide'),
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
    // Only where the open document carries a screen note to anchor (ADR 0169). A
    // Newsletter, Thread or Article has neither node, so the row would toggle the drawing
    // of a mark that can never be there.
    // THERE only on a kind of project whose deliverables declare either node (ADR 0002).
    visible: (c) =>
      jobHasNode(c, 'deliverable.on-screen-text') || jobHasNode(c, 'deliverable.quote-cards'),
    ...NEEDS_DECLARED_VIEW(
      (c) =>
        (c.editor?.deliverableNodeIds ?? []).includes('deliverable.on-screen-text') ||
        (c.editor?.deliverableNodeIds ?? []).includes('deliverable.quote-cards'),
      'This format has no screen notes.',
    ),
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
    // Same rule as the screen-note row above (ADR 0169), one node over.
    visible: (c) => jobHasNode(c, 'deliverable.shot-list'),
    ...NEEDS_DECLARED_VIEW(
      (c) => (c.editor?.deliverableNodeIds ?? []).includes('deliverable.shot-list'),
      'This format has no shot list.',
    ),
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
    // THERE only on a kind of project whose deliverables declare translations, the node
    // the mark writes into (ADR 0002) — the same gate `edit.addDoNotTranslate` carries.
    visible: (c) => jobHasNode(c, 'deliverable.translations'),
    ...NEEDS_PROJECT,
    checked: (c) => c.editor?.marks.doNotTranslate ?? true,
    run: (c) => c.editor?.toggleMark('doNotTranslate'),
  },

  /**
   * VIEW ▸ OUTLINE COLUMNS — which columns the Outline shows (ADR 0250), the list Scrivener's
   * Outliner offers from View ▸ Outliner Options and from its header row (whose right-click
   * opens these same rows, `contextMenus.ts`). One tick per column, in the default order.
   * Title is always shown, checked and greyed, as Scrivener draws it. Runtime and Your
   * read are there on a kind of project with a spoken format and live on one; Keywords live on a format with the
   * lane, the Inspector's own two rules. A tick is one studio-wide layout, kept.
   */
  ...OUTLINE_COLUMNS.map(
    (column): Command => ({
      id: `view.outline.column.${column.id}`,
      label: column.label,
      menu: ['View', 'Outline columns'],
      ...(column.spoken ? { visible: (c: CommandContext) => jobHas(c, (job) => job.spokenSurface) } : {}),
      ...(column.id === 'title'
        ? { enabled: () => false, whyDisabled: () => 'The Title column is always shown.' }
        : column.spoken
          ? NEEDS_DECLARED_VIEW((c) => c.editor?.spokenSurface === true, 'This format has no runtime.')
          : column.id === 'keywords'
            ? NEEDS_DECLARED_VIEW((c) => c.editor?.threadsDeclared === true, 'This format does not use keywords.')
            : NEEDS_PROJECT),
      checked: (c) => column.id === 'title' || (c.editor?.outlineColumns ?? []).includes(column.id),
      run: (c) => c.editor?.toggleOutlineColumn?.(column.id),
    }),
  ),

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
   * VIEW ▸ MATERIALS BESIDE THE SCRIPT — the Centre's one companion pane, opened or
   * closed (ADR 0031; one material since ADR 0244 §3, the one read last or the first).
   * The status bar's Materials button drives the exact same switch; this is its
   * View-menu handle.
   *
   * Never greyed by the view on screen: `toggleBesidePane` clears the project view on
   * its way (`EditorPage`), so asking for the pane from inside Packaging takes you back
   * to the script and opens it. It always does what it says — and that two-step is the
   * exact shape ADR 0137 extended to the six lens rows above, which used to grey here
   * instead.
   */
  {
    id: 'view.materialsBeside',
    // The document's word is the kind of project's own, from the pack (ADR 0002).
    label: (c) => `Materials beside the ${documentWordOf(c)}`,
    menu: ['View'],
    ...NEEDS_PROJECT,
    ...NEEDS_MATERIALS,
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
   * `checked` ticks the one material the pane shows (ADR 0244 §3): asking for another
   * puts it in that one's place, and asking for the one shown closes the pane.
   */
  (ctx): Command[] => {
    const rows: Command[] = ctx.materials.map((material) => ({
      id: `view.readBeside.${material.id}`,
      label: materialName(material),
      menu: ['View', 'Read beside'],
      ...NEEDS_PROJECT,
      checked: (c: CommandContext) =>
        c.editor?.isBeside?.(material.id) ?? false,
      run: (c: CommandContext) => c.editor?.readBeside?.(material.id),
    }))
    if (rows.length > 0) return rows
    // Disabled, never hidden: a submenu that vanishes teaches the writer nothing.
    return [
      {
        id: 'view.readBeside.none',
        label: 'No materials yet',
        ...NOT_BUILT_YET('Add a material in the Navigator first.'),
        whyDisabled: (c: CommandContext) => roleLimit(c.projectRole ?? null, 'edit') ?? 'Add a material in the Navigator first.',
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
      const word = documentWordOf(c)
      return shown ? `Read "${shown}" beside the ${word}` : `Read beside the ${word}`
    },
    menu: ['View'],
    ...NEEDS_MATERIAL,
    checked: (c) => {
      const id = c.editor?.selectedMaterial?.id
      if (!id) return false
      return c.editor?.isBeside?.(id) ?? false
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
  ...TUTORIALS.map((tutorial, at): CommandEntry => ({
    id: at === 0 ? 'help.tutorial' : `help.${tutorial.id}`,
    // Scrivener puts its interactive tutorial on the Help menu, and so does this. It is
    // not in the New project window on purpose: that window lists the kinds of production a
    // writer chooses between, and a tutorial is not one of them (the type carries
    // `hidden` for exactly this).
    //
    // It makes a REAL project — same records, same tree, same Save, deletable like any
    // other — so it goes through `createProjectOfType` like every other type rather than
    // through a route of its own. There is one of a video and one of a campaign, each by its name.
    label: tutorial.label,
    menu: ['Help'],
    group: 'help',
    run: (c) => c.openTutorial(tutorial.id),
  })),
  {
    id: 'help.about',
    // The standard About surface — the one dedicated identity surface every desktop
    // app structurally has (research/in-app-identity-placement.md §1: macOS's own
    // `orderFrontStandardAboutPanel`, Electron's `setAboutPanelOptions`), reached as
    // Help ▸ About in VS Code and the Electron family (§2). Last row, its own
    // separator group: VS Code's shipped Help menu closes with About after a
    // separator, and macOS's app menu isolates About the same way — this app has no
    // app menu, so Help-last is the convention that applies. No ellipsis: the
    // menu-ordering corpus records Microsoft's own rule that About opens a window
    // and correctly takes none (research/menu-ordering-and-command-names.md).
    label: 'About Katib Studio',
    menu: ['Help'],
    group: 'about',
    run: (c) => c.openAbout(),
  },
]

/** The rows made where they are drawn: a type's sections to add, or the rest. */
const contributedRows = (c: CommandContext, among: 'insert' | 'lens' | null) =>
  ((c.contributed ?? []) as Command[]).filter(({ id }) => (/^type\.(insert|lens)\./.exec(id)?.[1] ?? null) === among)

/** Every command that applies right now, in registry order (contributors expanded). */
export function resolveCommands(ctx: CommandContext): Command[] {
  const out: Command[] = []
  for (const entry of REGISTRY) {
    const produced = typeof entry === 'function' ? entry(ctx) : [entry]
    for (const command of produced) {
      if (command.visible?.(ctx) === false) continue
      // A row the open project's type adds stands with its menu's rows of the same group.
      let at = out.length
      if (ctx.contributed?.includes(command)) {
        const kin = out.map((row) => row.menu[0] === command.menu[0] && row.group === command.group).lastIndexOf(true)
        if (kin !== -1) at = kin + 1
      }
      out.splice(at, 0, command)
    }
  }
  for (const row of out.filter(({ after }) => after)) {
    out.splice(out.indexOf(row), 1)
    out.splice(out.findIndex(({ id }) => id === row.after) + 1, 0, row)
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
  return forPart(typeof command.label === 'function' ? command.label(ctx) : command.label, ctx)
}

/** A row's words in a Format whose parts have a name (`Format.part`): "Add joke at end". What is in
 *  quotes is the writer's. */
export function forPart(label: string, { editor }: CommandContext): string {
  const word = editor?.partWord?.toLowerCase()
  return word ? label.replace(/^([^"“]*?)\b([Ss])ection\b/, (_all, before: string, s: string) => before + (s === 'S' ? editor!.partWord! : word)) : label
}

/**
 * The accelerator text a MENU BAR row prints — `shortcut` when this app's own
 * dispatcher claims the key, `displayShortcut` when it is printed but left to the
 * browser (see that field's own note on why). Menu-bar only: a context menu never
 * prints a shortcut at all (`the-text-context-menu.md`, Apple's own rule quoted there),
 * so `contextMenus.ts`'s row-builder reads `shortcut` alone and never this function.
 */
function menuBarShortcutText(command: Command): string | undefined {
  const spec = command.shortcut ?? command.displayShortcut
  return spec ? formatShortcut(spec) : undefined
}

/** The acts on a page of writing. A Format whose page is its own, a count's, has none (ADR 0261). */
const ON_WRITING = /^(edit\.(paste|select|findR|\w+S)|tools\.r|view\.(lens\.(focus|outline)$|outline)|file\.(export\.|sendP))/

/** Why the person's role in a shared project keeps this command from them, or their document has
 *  nothing for it to act on; or null. */
function roleWithholds(command: Command, ctx: CommandContext): string | null {
  const limit = command.needs ? roleLimit(ctx.projectRole ?? null, command.needs) : null
  return limit ?? ctx.pagesLimit?.(command.id, ctx.editor?.selectedMaterial?.id) ?? (ctx.editor?.ownPage && ON_WRITING.test(command.id) ? NO_WRITING_PAGE_WHY : null)
}

export function commandEnabled(command: Command, ctx: CommandContext): boolean {
  if (roleWithholds(command, ctx) !== null) return false
  return command.enabled?.(ctx) ?? true
}

/**
 * Why this command is greyed, or null when it is not (F4, C-041). Every command that
 * can be disabled declares this — `CommandAvailability` makes the pair a type error to
 * separate — so this can never be the reason a greyed row says nothing. A role's limit in
 * a shared project (S-6b) is the first reason, since no other change would make it available.
 */
export function commandUnavailableReason(command: Command, ctx: CommandContext): string | null {
  const withheld = roleWithholds(command, ctx)
  if (withheld !== null) return withheld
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
  // On a Mac the Control key is its own modifier (⌃), held only when the chord names it.
  const otherMod = mac ? event.ctrlKey !== spec.ctrl : event.metaKey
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
    // A chord on a named key (an arrow) types no character, so Alt with one is not
    // typing either; Alt with a letter is (⌥A writes å on a Mac).
    if (typing && !spec.mod && !spec.ctrl && !(spec.alt && spec.key.length > 1)) continue
    if (matchesEvent(spec, event)) return command
  }
  return null
}

// ---- the menu model -------------------------------------------------------

/**
 * What lets a menu row's `run` be made once and kept (ADR 0153's first leftover). The
 * menus are rebuilt on every keystroke, since a row's label and greyed state must be
 * live; without this each rebuild also made one new `run` for every command. A kept
 * `run` finds its command by id in the context that is `current` when it is run, the
 * way the keyboard listener reads its own. The shell hands in the ref that listener
 * reads, and the kept runs ride on it.
 */
export interface LiveContext {
  current: CommandContext
  runs?: Record<string, () => void>
}

/** 'File' → 'file'. Menu ids are stable handles for the bar's keyboard navigation. */
const menuId = (label: string): string => label.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/**
 * Turn the registry into the plain data the menu bar renders: top-level menus in the
 * order their first command appears, submenus where a command names one, and a
 * separator wherever the `group` changes. The bar knows nothing about commands.
 *
 * `command.menu` is a PATH, not a fixed `[top]` / `[top, sub]` pair — since ADR 0135's
 * 2026-08-27 addendum it can name a submenu nested inside another submenu
 * (`['File', 'Add document', 'Add document from Script']`), so this walks however many
 * segments a command actually declares, creating each named submenu on first sight and
 * reusing it for every later command that names the same path.
 */
export function buildMenus(
  ctx: CommandContext,
  // With none handed in, each row runs in the context it was built from.
  live: LiveContext = { current: ctx },
): MenuBarMenu[] {
  const runs = (live.runs ??= {})
  const menus: MenuBarMenu[] = []
  // Keyed by the joined LABEL path to one submenu ('File/Add document/Add document
  // from Script') → the submenu node itself, so a second command naming the same path
  // appends into it rather than creating a sibling copy.
  const submenusByPath = new Map<string, MenuBarSubmenu>()
  // Keyed by the joined ID path to whichever items array separators get drawn into
  // ('file' for File's own top-level rows, 'file/add-document' for rows placed
  // directly inside "Add document ▸") → the group of the last thing placed there.
  const lastGroupInContainer = new Map<string, string>()

  for (const command of resolveCommands(ctx)) {
    const [topLabel, ...subLabels] = command.menu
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
      shortcut: menuBarShortcutText(command),
      disabled: !enabled,
      disabledReason: commandUnavailableReason(command, ctx) ?? undefined,
      help: command.help,
      checked: command.checked ? command.checked(ctx) : undefined,
      run: (runs[command.id] ??= () => {
        const now = live.current
        const found = resolveCommands(now).find((candidate) => candidate.id === command.id)
        if (found && commandEnabled(found, now)) found.run(now)
      }),
    }

    const group = command.group ?? ''

    // Walk down (creating as needed) each named submenu on the way to wherever this
    // row actually lands. A separator is only ever drawn in the CONTAINER a row is
    // placed directly into — a submenu's own rows are one flat run (New ▸ formats,
    // Export ▸ presets, and now the mixed leaf-row-plus-nested-submenu shape "Add
    // document ▸" holds) — so the group bookkeeping below tracks one container at a
    // time, the same as before, just walked one more step for a nested path.
    let containerId = top.id
    let containerItems = top.items
    let labelPath = topLabel
    for (const subLabel of subLabels) {
      labelPath = `${labelPath}/${subLabel}`
      let sub = submenusByPath.get(labelPath)
      if (!sub) {
        sub = { kind: 'submenu', id: menuId(subLabel), label: subLabel, items: [] }
        submenusByPath.set(labelPath, sub)
        // The submenu takes its place in ITS OWN parent container where its first row
        // was declared, exactly like a plain row does below.
        const parentGroup = lastGroupInContainer.get(containerId)
        if (parentGroup !== undefined && parentGroup !== group) {
          containerItems.push({
            kind: 'separator',
            id: `sep-${containerId}-${containerItems.length}`,
          })
        }
        lastGroupInContainer.set(containerId, group)
        containerItems.push(sub)
      }
      containerId = `${containerId}/${sub.id}`
      containerItems = sub.items
    }

    // The row itself lands in whichever container the walk above ended at — a
    // separator only when it sits DIRECTLY there (not inside a submenu just created
    // for it, which starts empty and needs none).
    const previous = lastGroupInContainer.get(containerId)
    if (previous !== undefined && previous !== group) {
      containerItems.push({ kind: 'separator', id: `sep-${containerId}-${containerItems.length}` })
    }
    lastGroupInContainer.set(containerId, group)
    containerItems.push(item)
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
   *
   * Walked BOTTOM-UP (a submenu's own nested submenu is greyed before the outer one is
   * judged), so a submenu nested inside another — "Add document from Script ▸" inside
   * "Add document ▸" — greys its parent correctly by its own already-computed state,
   * not its unresolved default.
   */
  const greyOutSubmenus = (items: MenuBarItem[]): void => {
    for (const it of items) {
      if (it.kind !== 'submenu') continue
      greyOutSubmenus(it.items)
      const children = it.items.filter(
        (child): child is MenuBarAction | MenuBarSubmenu => child.kind !== 'separator',
      )
      it.disabled = children.length > 0 && children.every((child) => child.disabled === true)
      if (!it.disabled) continue
      const reasons = [...new Set(children.map((child) => child.disabledReason ?? ''))]
      it.disabledReason =
        reasons.length === 1 && reasons[0] ? reasons[0] : 'Nothing in here applies right now.'
    }
  }
  for (const top of menus) greyOutSubmenus(top.items)

  return menus
}
