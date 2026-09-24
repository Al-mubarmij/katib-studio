/**
 * THE CONTEXT MENUS — right-click, as an accelerator over commands that already exist.
 *
 * Built in N5 from the probe at `reference/ui-depth-and-context-menu-probe-2026-08-16.md`
 * §5, which tested a custom right-click menu over the manuscript and found it read
 * immediately as an application rather than a web page. Overriding the context menu is
 * the established desktop pattern — Premiere, Resolve, Figma, VS Code, Scrivener and
 * Finder all do it — and in every one of them the menu is an ACCELERATOR over commands
 * that also live in the menu bar.
 *
 * ── THE ONE REAL OBJECTION, AND THE ANSWER (option C) ─────────────────────────────
 *
 * Overriding right-click over prose destroys the browser's own spellcheck menu: the
 * suggestion list, "Add to dictionary", "Look up", the macOS Services items. A page
 * cannot re-create those — the browser does not expose the suggestions to script. For a
 * studio whose main surface is text in two languages that is a real loss, not a
 * theoretical one, and it is why "override everywhere" (option A) was refused.
 *
 * The probe's option C is what ships, and the rule is one line: **in the manuscript,
 * the studio menu appears only on a NON-COLLAPSED SELECTION.** A plain caret
 * right-click stays native. That is not a compromise between A and B — it is the only
 * option where each menu appears exactly when it is the more useful one. A selection is
 * when the studio has something better to offer ("On-screen text", "Quote card", "Mark
 * as a Short"); a caret sitting in a misspelled word is when the browser does. The
 * check lives in `EditorPage`'s one delegated handler; this file only says what the
 * menus hold.
 *
 * ── THE RULE THAT MUST HOLD, AND HOW IT IS ENFORCED ───────────────────────────────
 *
 * **A context menu is never the ONLY route to a command.** That is the comment-
 * discoverability failure (NOW, 2026-08-15) restated: a right-click menu is invisible
 * until you right-click, so anything reachable only that way is not reachable.
 *
 * It is not enough to intend that. Every row below is a command ID resolved out of the
 * ONE registry (`commands.ts`) at render time — this file cannot express a row that is
 * not already a command, so a context-menu item necessarily carries the same label, the
 * same greyed-out state and the same behaviour as its menu-bar row. And because the
 * palette lists every command that has a menu path, a command with a menu-bar home has
 * a palette entry too. `contextMenus.test.ts` asserts exactly that for every id here:
 * it resolves, and its `menu` is non-empty. A row that ever became context-menu-only
 * would fail the build rather than ship invisible.
 */
import { TEXT_MARK_KINDS } from '@katib/core'
import { type MenuBarAction, type MenuBarItem } from '@/pages/editor/MenuBar'
import {
  type BuiltContextMenu,
  type ContextMenuKind,
} from '@/pages/editor/ContextMenu'
import {
  commandEnabled,
  commandLabel,
  commandUnavailableReason,
  deriveSubmenuPath,
  formatShortcut,
  resolveCommands,
  type CommandContext,
} from './commands'

/*
 * `ContextMenuKind` is defined one layer down, beside the renderer, and imported here —
 * the editor page has to name a kind when it reports a right-click, and the layering
 * law (ADR 0002) forbids it importing from `app/`. Each kind is a real surface with a
 * real answer to "what can I do with THIS?"; there is deliberately no generic fallback
 * menu, because one that appeared everywhere would say nothing about where you are and
 * would swallow the native menu on surfaces — fields, research text — where the
 * browser's own is the better one.
 */

/**
 * The rule between two groups. It is a RESERVED command id rather than its own type,
 * so the tables below stay a flat list that reads like the menu it describes — the same
 * shape `commands.ts` uses, where a `group` change is what draws a separator. No
 * command is called "separator", and the parity test would fail on one that tried.
 */
const SEPARATOR = 'separator'

/**
 * A row: one registry command id, `SEPARATOR`, or a whole MENU PATH.
 *
 * The path form exists for one honest reason: a menu group whose rows come from pack
 * DATA cannot be listed here. `File ▸ Add document from …` is one row per Format the open
 * document declares it turns into (ADR 0038), which is known at render time and nowhere
 * else. Naming the PATH keeps every rule this file is built on: the rows are still
 * commands resolved out of the one registry, they still carry the same labels and greyed
 * states as the menu bar, and they are by construction reachable from the menu bar,
 * because the path IS their menu-bar home.
 */
type SpecRow = string | { readonly menuPath: MenuPathSpec }

/**
 * A menu path, or a function of the live context that returns one.
 *
 * The function form exists because one submenu's own LABEL is pack data: `File ▸ Add
 * document ▸ Add document from <source role>` names the open document's role, so its path
 * is only knowable at render time (ADR 0167). A fixed array would match the video's
 * "Add document from Script" and silently draw an EMPTY right-click menu inside a
 * campaign, which is the worst of the available failures.
 */
type MenuPathSpec = readonly string[] | ((ctx: CommandContext) => readonly string[])

interface ContextMenuSpec {
  /** Names the menu for screen readers — what it acts on, not what it is called. */
  label: string
  rows: readonly SpecRow[]
}

export const CONTEXT_MENUS: Record<ContextMenuKind, ContextMenuSpec> = {
  /**
   * THE SELECTION MENU (D2). The five things the studio can do with words the writer
   * has just chosen, in the order the phase brief names them. Grouped to mirror the
   * menu bar's own new shape, so the right-click menu teaches where these rows live
   * permanently rather than being a separate vocabulary: the two screen-note kinds
   * (Insert ▸ notes), the Short mark (Markers), then the two that attach something to
   * the selection without changing it.
   *
   * **The formatting marks joined this menu in F5 (C-053), and there are seven now** — "the right-click
   * menu carries no formatting at all" was the exact finding — in the same order the
   * persistent toolbar uses, ahead of everything else, since "make this bold" is the
   * most reached-for thing a selection is for. Emphasis (ADR 0091) joined at the same
   * spot the toolbar puts it — greyed here exactly as it is there when the open
   * document has no spoken read to deliver, never hidden.
   */
  manuscript: {
    label: 'Selection',
    rows: [
      // CUT, COPY, PASTE, UNDO, SELECT ALL (ADR 0237) — the surface audit's row 10
      // ("no Cut, Copy or Paste"), transcribed from `reference/patterns/the-
      // text-context-menu.md`: Microsoft's own TextCommandBarFlyout table, the one
      // source with an itemized order for exactly this menu. Its own primary row
      // (shown at once: Bold, Italic, Underline, Cut, Copy, Paste) and secondary group
      // (behind "see more": Undo, Select all) become, in this flat vertical menu, two
      // groups at the TOP, above the studio's own rows below — Cut/Copy/Paste first,
      // then Undo and Select all. No shortcuts print on any of the five (Apple's own
      // rule the record quotes: "Show keyboard shortcuts in your app's main menus, not
      // in context menus") — Cut/Copy/Paste/Select all carry no claimed shortcut to
      // print at all (`displayShortcut` on the `Command` type, `commands.ts`), and
      // `edit.undo`'s real ⌘Z is named in `NO_SHORTCUT_IN_CONTEXT_MENU` below so this
      // ONE row prints without it here while its Edit-menu row keeps it.
      'edit.cut',
      'edit.copy',
      'edit.paste',
      SEPARATOR,
      'edit.undo',
      'edit.selectAll',
      SEPARATOR,
      'edit.mark.bold',
      'edit.mark.italic',
      'edit.mark.underline',
      'edit.mark.strikethrough',
      'edit.mark.emphasis',
      'edit.mark.highlight',
      'edit.mark.color',
      SEPARATOR,
      'edit.addOnScreenText',
      'edit.addQuoteCard',
      'edit.addShotRow',
      SEPARATOR,
      'edit.toggleReel',
      SEPARATOR,
      'edit.addComment',
      'edit.linkSourcePassage',
      // Keep as-is (do not translate) attaches to the selection without changing it, the
      // same as the two above it (LEX-037, ADR 0072).
      'edit.addDoNotTranslate',
      // A pronunciation guide likewise attaches to the selected word without changing it,
      // placing the respelling at its first mention (ADR 0073).
      'edit.addPronunciation',
      // A breath mark is a POINT, not a selection (ADR 0091 piece 2) — this menu only
      // opens over a real selection (D2's own rule keeps the browser's native menu on a
      // bare caret), so a right-click here places it at the selection's END, the honest
      // "here" a right-click over words can offer.
      'edit.addBreathMark',
    ],
  },

  /**
   * A DOCUMENT ROW IN THE TREE (N9, ADR 0038). The project tree is how a writer moves
   * around a job, so it is where "and now the newsletter" is asked for — right on the
   * Script it comes from, which is also the only place the act is unambiguous with two
   * documents in the job.
   *
   * The rows are the File menu's own derive submenu, resolved live, so a Format
   * that turns into nothing shows the same single greyed row here that it shows there.
   *
   * **Duplicate and `File ▸ Move to` are gone from here because the ACTS are gone
   * (ADR 0135)**, not because this menu dropped them: the owner's 2026-08-27 ruling is
   * that a project holds one video's job and its own related documents, so the two
   * document-object acts that contradicted it — minting a second document of the same
   * Format, and carrying a document to another job — were cut at every route at once
   * (File menu, ⌘D, the palette, and this right-click). Deriving from the Script is the
   * act that remains on a document row, so it is the whole menu now. (The older note
   * that Move to was deliberately left OUT of this menu while it lived — ADR 0049 §2's
   * flat-renderer reasoning — is preserved in that ADR; it is history, not a live rule.)
   */
  'tree-document': {
    label: 'Document',
    // Nested one level deeper since ADR 0135's 2026-08-27 addendum (owner register row
    // 31): the derive submenu now sits inside the File menu's own "Add document ▸"
    // parent rather than at the top level, so the path this row matches against has to
    // name that parent too — the act and its rows are unchanged.
    //
    // The path is RESOLVED rather than written out, because its last segment is the open
    // document's own source role and not a literal (ADR 0167): `deriveSubmenuPath` is
    // the one function both the menu bar and this menu compute it with.
    //
    // THE CULL JOINED IT (ADR 0231), in its own group below the derive submenu. The
    // tree's document list is exactly where "this one is the one, set that one aside" is
    // asked, and all three rows act on the OPEN document — which is the only row this
    // menu ever opens on (the gate in `EditorPage` above). They carry the File menu's own
    // labels and greyed sentences by construction, because this file resolves ids out of
    // the one registry and can express nothing else.
    rows: [
      { menuPath: deriveSubmenuPath },
      SEPARATOR,
      'document.useInHandoff',
      'document.setAside',
      'document.bringBack',
    ],
  },

  /**
   * A SECTION ROW IN THE TREE. Everything the studio does to a whole section, which is
   * exactly the set that moved into Insert and Markers — right-clicking a section is
   * the fastest way to reach rows whose menu-bar labels already say they act on "the
   * section you are in". Right-clicking a row PICKS it first (see EditorPage), so the
   * labels name the row under the pointer and never a stale earlier selection.
   */
  'tree-section': {
    label: 'Section',
    rows: [
      'edit.addSection',
      'edit.removeSection',
      // JOIN, but not Split (ADR 0166). A join acts on the row under the pointer and
      // needs no caret, which is why Scrivener's `Merge` and Ulysses' `Merge Sheets` both
      // live on the unit list while their split lives in the text
      // (`research/splitting-and-joining-text-units.md` §1–2). Split is a caret gesture,
      // and a row a writer right-clicked is not where their caret is, so it is offered
      // where the caret is instead — the "/" menu and the Insert menu.
      'edit.joinSectionWithNext',
      SEPARATOR,
      'edit.addTake',
      'edit.addHeldBeat',
      SEPARATOR,
      'edit.toggleReel',
      // Right beside the mark it needs, because that mark is its precondition and the
      // tree row is where a writer looks at one short at a time (ADR 0037 §4).
      'edit.promoteShort',
      'edit.markPromiseSetup',
      'edit.markPromisePayoff',
    ],
  },

  /**
   * A MATERIAL CHILD ROW IN THE TREE (ADR 0040 second addendum). The dock's own
   * Materials section is gone, so this is the material's own accelerator menu now —
   * Open its full page, read it beside the script, or remove it outright. All three
   * resolve to the SAME generic "acts on the row a right-click just picked" commands
   * `tree-section`'s own rows use (`edit.openMaterial`, `view.readBesideMaterial`,
   * `edit.removeMaterial`), never a per-material dynamic id: the row under the pointer
   * IS the target, the same way `EditorPage` picks it before opening this menu.
   */
  'tree-material': {
    label: 'Material',
    rows: ['edit.openMaterial', 'view.readBesideMaterial', SEPARATOR, 'edit.removeMaterial'],
  },

  /**
   * A PANEL HEADER. The container toggles and the two layout resets — VS Code puts
   * exactly this menu on its own panel headers, and it is the answer to the question a
   * writer actually has with the pointer on a title bar: what else can be open, and
   * how do I get back to normal. Every row is a View-menu row.
   */
  panel: {
    label: 'Panel',
    rows: [
      'view.toggleSections',
      'view.toggleProperties',
      'view.toggleShelf',
      SEPARATOR,
      'view.defaultLayout',
      'view.hidePanels',
    ],
  },

  /**
   * A DELIVERABLE ROW. What the edit needs, and what you do with it: hand the folder
   * off, and — the part that earns its place — the two commands that MAKE the derived
   * deliverables. Those two are greyed here unless words are selected in the script,
   * and that is the point rather than a defect: the studio's law is disabled and never
   * hidden, so a writer right-clicking an empty "Quote cards" row is told where quote
   * cards come from instead of being shown nothing. A vanished row teaches nothing.
   */
  deliverable: {
    label: 'Deliverable',
    rows: ['file.publish', SEPARATOR, 'edit.addOnScreenText', 'edit.addQuoteCard', 'edit.addShotRow'],
  },
}

/**
 * THE TOOLBAR'S FIVE SELECTION-ACTION ROWS (ADR 0136 + its addendum). The manuscript
 * toolbar is the action home: formatting plus the Docs-shaped Link/Comment pair, then
 * these five as the bar's own trailing ICON buttons (the owner's register-row-30
 * correction, 2026-08-27 — icons on the bar, not a text menu). The kebab this list
 * once fed full-time is now only the RESPONSIVE overflow: when the bar is too narrow,
 * the trailing buttons tuck into it — Fluent UI CommandBar's dynamic overflow /
 * PatternFly's Toolbar/Overflow pattern (`research/icon-systems.md`, G12 section;
 * `research/toolbars-and-formatting-controls.md`, seventh pass).
 *
 * The rows are LITERALLY the same five command ids the manuscript right-click menu
 * above already resolves — the three object-creation acts, then the two that attach
 * something to the selection without changing it — read through the one registry,
 * never a second hand-kept list. `contextMenus.test.ts` pins that: every id here must
 * also sit in the manuscript menu AND carry a menu-bar home, so the toolbar can
 * never become a route of its own or drift from the right-click.
 *
 * What is deliberately NOT here, per the same evidence: the breath mark (a POINT
 * insert — menu row + ⌥⌘R is every surveyed tool's home for it, sixth pass), and the
 * section/marker commands (they act on "the section you are in", not the selection —
 * no surveyed formatting toolbar carries section management).
 */
export const TOOLBAR_OVERFLOW_ROWS: readonly SpecRow[] = [
  'edit.addOnScreenText',
  'edit.addQuoteCard',
  'edit.addShotRow',
  SEPARATOR,
  'edit.addDoNotTranslate',
  'edit.addPronunciation',
]

/** Every command id the toolbar overflow names. The parity guard test reads this. */
export function toolbarOverflowCommandIds(): string[] {
  return TOOLBAR_OVERFLOW_ROWS.filter(
    (row): row is string => typeof row === 'string' && row !== SEPARATOR,
  )
}

/**
 * Resolve the toolbar's five action rows against the live context — the same rows,
 * the same greyed-with-reason states, through the same `buildRows` the right-click
 * menus use, so the three surfaces (menu bar, right-click, toolbar) cannot drift.
 * The toolbar renders these as its own icon buttons and, at narrow widths, as the
 * kebab's menu rows (ADR 0136 addendum) — the label names that menu.
 */
export function buildToolbarOverflowMenu(ctx: CommandContext): BuiltContextMenu {
  return { label: 'More actions', items: buildRows(TOOLBAR_OVERFLOW_ROWS, ctx) }
}

/**
 * THE "@" MENU'S ROWS (ADR 0145) — the fourth surface reading the one registry.
 *
 * Typing `@` at the start of a word in the script opens a menu at the caret. What it
 * holds is the studio's own answer to "what would a writer reach for from inside a
 * sentence", and both halves are rows that already exist elsewhere — this file adds no
 * command and keeps no second list:
 *
 *  · **The SOURCES**, one row per research material this document has, taken as the
 *    whole `Edit ▸ Link to source` menu PATH. That is the same data-driven form the
 *    menu bar draws (add a material, get a row, no code change), and it is what makes
 *    `@` worth having in a prose tool at all: Google Docs' own `@` is a way of reaching
 *    the things around the document from inside the writing, and in this studio the
 *    things around the writing are the sources it rests on.
 *
 *  · **The MARKING ACTS** — literally `TOOLBAR_OVERFLOW_ROWS`, spread rather than
 *    re-listed, plus the breath mark. The toolbar carries those five as icons and the
 *    right-click menu carries them as rows; `@` is the third route to the SAME five, for
 *    a writer whose hands are on the keys. The breath mark joins them here (and not on
 *    the toolbar, where ADR 0136's survey found no precedent for it) because it is the
 *    one act in the family that works from a plain caret — which is exactly the state a
 *    writer is in when they type `@`.
 *
 * Greyed rows are KEPT, as everywhere else in this file: a writer who types `@shot` with
 * nothing selected is told "Select the passage in the script this shot covers first"
 * instead of being shown an empty menu. That is deliberately NOT the command palette's
 * rule (which drops disabled rows) — the palette searches the whole registry, where a
 * greyed row is noise; this is a bounded menu of nine, where it is the answer.
 */
const AT_MENU_ROWS: readonly SpecRow[] = [
  { menuPath: ['Edit', 'Link to source'] },
  SEPARATOR,
  // ADD COMMENT joined the acts in ADR 0145 addendum 2 (register row 67), and it is a
  // one-row correction rather than a new idea: the approved held-"@" screens list
  // "Comment · On-screen text · Quote card · Link source · Keep as-is · Pronunciation",
  // and five of those six already shipped here — the sources above ARE the link-source
  // half, in the data-driven form the menu bar draws. Held mode is what makes the
  // omission visible: a writer who picks words and types "@" is asking to annotate them,
  // and a comment is the commonest annotation there is. It keeps its menu-bar home
  // (Insert), its toolbar button and its right-click row; this is a fourth route.
  'edit.addComment',
  ...TOOLBAR_OVERFLOW_ROWS,
  SEPARATOR,
  'edit.addBreathMark',
]

/**
 * THE INLINE ENTRY ACTS (unit 2, ADR 0145 addendum 3) — the acts that carry TEXT of
 * their own, so Tab on their row opens the inline entry instead of committing: the
 * annotation is typed right there in the line and Enter lifts it out into the record
 * (`reference/inline-syntax-design-2026-08-28.md` part 1.2 names exactly these four —
 * a comment's words, on-screen text's words, a pronunciation guide, a held beat's
 * intention). DATA, like every menu in this file: the guard test pins that each id
 * resolves in the one registry, keeps its menu-bar home, and sits in a menu one of the
 * two triggers already draws — the entry is a deeper way THROUGH those menus, never a
 * route of its own.
 */
export const ENTRY_ACT_IDS: readonly string[] = [
  'edit.addComment',
  'edit.addOnScreenText',
  'edit.addPronunciation',
  'edit.addHeldBeat',
]

/** Every named command id the "@" menu holds. The parity guard test reads this. */
export function atMenuCommandIds(): string[] {
  return AT_MENU_ROWS.filter(
    (row): row is string => typeof row === 'string' && row !== SEPARATOR,
  )
}

/**
 * Resolve the "@" menu against the live context — the same `buildRows` every other
 * surface here uses, so a row's label and its greyed-with-reason sentence are the menu
 * bar's own and cannot drift.
 */
export function buildAtMenu(ctx: CommandContext): BuiltContextMenu {
  return { label: 'Sources and actions', items: buildRows(AT_MENU_ROWS, ctx) }
}

/**
 * THE "/" MENU — "do something HERE" (ADR 0145 addendum 2, register row 67).
 *
 * Where `@` reaches the things AROUND the writing, `/` reaches the ACTS that work from
 * the point the caret is at. It first shipped (addendum 1) as the whole registry in menu
 * order, and the owner's reply was that a directory of everything is not a tool. The
 * scoping rule comes from the place the trigger itself comes from: **Notion's own slash
 * menu holds only things you can put in or do at the caret — never settings, export or
 * navigation** (`research/inline-slash-commands.md`). Everything this list drops still
 * lives where it always lived: the menu bar, and ⌘K, which searches the WHOLE studio.
 * That is the honest split — the palette searches, `/` acts.
 *
 * Four groups, in the design's own order (`reference/inline-syntax-design-2026-08-28.md`
 * part 1.4), separated the way every other menu here separates:
 *
 *  · **Format** — the marks, straight from core's declared order rather than written out
 *    seven times, the same reason `FORMAT_COMMANDS` is built that way in `commands.ts`.
 *  · **Attach** — the annotate family `@` carries, so either trigger gets you there.
 *  · **Insert** — what goes INTO the piece at this point.
 *  · **This section** — the acts that name the section the caret is in.
 *
 * Greyed rows are KEPT with their reasons, the same call every menu in this file makes.
 */
const SLASH_MENU_ROWS: readonly SpecRow[] = [
  // Format.
  ...TEXT_MARK_KINDS.map((kind) => `edit.mark.${kind}`),
  SEPARATOR,
  // Attach — the same acts the `@` menu offers, plus the two Docs-shaped ones (a
  // comment, a source link) that sit beside them on the toolbar. `Save this line` joins
  // them because it too acts on the words in hand; leaving it out would have been half
  // a family.
  'edit.addComment',
  'edit.linkSourcePassage',
  ...TOOLBAR_OVERFLOW_ROWS.filter((row) => row !== SEPARATOR),
  'edit.saveLine',
  SEPARATOR,
  // Insert.
  'edit.addBreathMark',
  'edit.addHeldBeat',
  SEPARATOR,
  // This section.
  'edit.addSection',
  'edit.removeSection',
  // The caret's own two structural acts (ADR 0166). This menu is the studio's nearest
  // thing to the gesture the trade actually ships for a split: Descript divides a script
  // by typing "/" at the caret, and Ulysses by right-clicking "right where you want to
  // split it" (`research/splitting-and-joining-text-units.md` §1, §8). Join rides with
  // them so the pair is never half-present.
  'edit.splitSection',
  'edit.insertSectionHere',
  'edit.joinSectionWithNext',
  'edit.addTake',
  'edit.toggleReel',
  'edit.promoteShort',
  'edit.markPromiseSetup',
  'edit.markPromisePayoff',
]

/** Every command id the "/" menu holds, in order. The guard tests read this. */
export function slashMenuCommandIds(): string[] {
  return SLASH_MENU_ROWS.filter(
    (row): row is string => typeof row === 'string' && row !== SEPARATOR,
  )
}

export function buildSlashMenu(ctx: CommandContext): BuiltContextMenu {
  return { label: 'Commands', items: buildRows(SLASH_MENU_ROWS, ctx) }
}

/** Every command id a context menu names. The parity guard test reads this. */
export function contextMenuCommandIds(): string[] {
  const ids = new Set<string>()
  for (const spec of Object.values(CONTEXT_MENUS)) {
    for (const row of spec.rows) {
      // A path row names no id: its rows are whatever the registry puts under that menu
      // path at render time, and they carry that path by construction.
      if (typeof row !== 'string' || row === SEPARATOR) continue
      ids.add(row)
    }
  }
  return [...ids]
}

/**
 * Ids whose shortcut is claimed elsewhere but must not PRINT in this menu — Apple's own
 * context-menu rule the record quotes, "Show keyboard shortcuts in your app's main
 * menus, not in context menus" (`the-text-context-menu.md`). Narrower than suppressing
 * every row's shortcut here: `edit.undo` is the one row this unit newly places in a
 * context menu (`CONTEXT_MENUS.manuscript`) that also carries a real, claimed shortcut
 * (`edit.addComment`'s own pre-existing one in this same menu is a different row's
 * behaviour, out of this unit's reach — "do not remove or reword the studio's own
 * rows"). `edit.cut`/`edit.copy`/`edit.paste`/`edit.selectAll` need no entry here: none
 * of the four carries a claimed `shortcut` at all (see `displayShortcut`, `commands.ts`).
 */
const NO_SHORTCUT_IN_CONTEXT_MENU = new Set<string>(['edit.undo'])

/**
 * One registry command as the row both surfaces render. Shared by the id form and the
 * path form so a path row can never drift from a named one.
 */
function toAction(
  command: ReturnType<typeof resolveCommands>[number],
  ctx: CommandContext,
): MenuBarAction {
  const printShortcut = command.shortcut && !NO_SHORTCUT_IN_CONTEXT_MENU.has(command.id)
  return {
    kind: 'action',
    id: command.id,
    label: commandLabel(command, ctx),
    shortcut: printShortcut ? formatShortcut(command.shortcut!) : undefined,
    disabled: !commandEnabled(command, ctx),
    disabledReason: commandUnavailableReason(command, ctx) ?? undefined,
    checked: command.checked ? command.checked(ctx) : undefined,
    run: () => {
      if (commandEnabled(command, ctx)) command.run(ctx)
    },
  }
}

/**
 * Resolve one context menu against the live context. Rows are the SAME objects the
 * menu bar renders (`MenuBarItem`), so the two surfaces cannot drift: the label, the
 * ✓, the accelerator and the greyed-out state are all computed once, here, from the
 * registry.
 *
 * An id with no matching command is dropped rather than rendered dead — it can only
 * mean the registry moved under this file, which the guard test fails on, so dropping
 * it keeps a broken build from also drawing a broken menu.
 */
export function buildContextMenu(
  kind: ContextMenuKind,
  ctx: CommandContext,
): BuiltContextMenu {
  const spec = CONTEXT_MENUS[kind]
  return { label: spec.label, items: buildRows(spec.rows, ctx) }
}

/**
 * The one row-resolution loop, shared by every context menu AND the toolbar's
 * overflow menu — extracted (ADR 0136) so a third surface reading the registry could
 * not grow a second copy of the separator and drop-a-dead-id rules.
 */
function buildRows(rows: readonly SpecRow[], ctx: CommandContext): MenuBarItem[] {
  const byId = new Map(resolveCommands(ctx).map((command) => [command.id, command]))
  const items: MenuBarItem[] = []

  const commands = resolveCommands(ctx)
  for (const row of rows) {
    if (typeof row !== 'string') {
      // Every command whose menu path is exactly this one, in registry order — the same
      // rows, in the same order, as the menu bar's own submenu.
      const path = typeof row.menuPath === 'function' ? row.menuPath(ctx) : row.menuPath
      for (const command of commands) {
        const menu = command.menu ?? []
        if (menu.length !== path.length) continue
        if (!menu.every((part, i) => part === path[i])) continue
        items.push(toAction(command, ctx))
      }
      continue
    }
    if (row === SEPARATOR) {
      // Never open with a rule, and never draw two in a row — a group whose every row
      // was dropped must not leave its separator behind.
      if (items.length > 0 && items[items.length - 1]?.kind !== 'separator') {
        items.push({ kind: 'separator', id: `ctx-sep-${items.length}` })
      }
      continue
    }
    const command = byId.get(row)
    if (!command) continue
    items.push(toAction(command, ctx))
  }

  // A trailing rule is the same defect as a leading one.
  while (items.length > 0 && items[items.length - 1]?.kind === 'separator') items.pop()

  return items
}
