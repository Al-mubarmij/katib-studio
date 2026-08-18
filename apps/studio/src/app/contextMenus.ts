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
import { type MenuBarAction, type MenuBarItem } from '@/pages/editor/MenuBar'
import {
  type BuiltContextMenu,
  type ContextMenuKind,
} from '@/pages/editor/ContextMenu'
import {
  commandEnabled,
  commandLabel,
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

/** A row: one registry command id, or `SEPARATOR`. */
type SpecRow = string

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
   */
  manuscript: {
    label: 'Selection',
    rows: [
      'edit.addOnScreenText',
      'edit.addQuoteCard',
      SEPARATOR,
      'edit.toggleReel',
      SEPARATOR,
      'edit.addComment',
      'edit.linkSourcePassage',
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
    rows: ['file.publish', SEPARATOR, 'edit.addOnScreenText', 'edit.addQuoteCard'],
  },
}

/** Every command id a context menu names. The parity guard test reads this. */
export function contextMenuCommandIds(): string[] {
  const ids = new Set<string>()
  for (const spec of Object.values(CONTEXT_MENUS)) {
    for (const row of spec.rows) if (row !== SEPARATOR) ids.add(row)
  }
  return [...ids]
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
  const byId = new Map(resolveCommands(ctx).map((command) => [command.id, command]))
  const items: MenuBarItem[] = []

  for (const row of spec.rows) {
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
    const action: MenuBarAction = {
      kind: 'action',
      id: command.id,
      label: commandLabel(command, ctx),
      shortcut: command.shortcut ? formatShortcut(command.shortcut) : undefined,
      disabled: !commandEnabled(command, ctx),
      checked: command.checked ? command.checked(ctx) : undefined,
      run: () => {
        if (commandEnabled(command, ctx)) command.run(ctx)
      },
    }
    items.push(action)
  }

  // A trailing rule is the same defect as a leading one.
  while (items.length > 0 && items[items.length - 1]?.kind === 'separator') items.pop()

  return { label: spec.label, items }
}
