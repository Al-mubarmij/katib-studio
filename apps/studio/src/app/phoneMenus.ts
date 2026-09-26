/**
 * EACH PHONE SCREEN'S MORE, FROM THE ONE COMMAND REGISTRY (ADR 0247 point 2).
 *
 * The desk shows the registry as six menus. A phone has one More per screen, holding that
 * screen's commands grouped by task, as Pages groups them ("Tap [the More button] in the
 * toolbar"). The split is `journeys/every-command-on-a-phone.md`'s "Where each command
 * goes", command by command; the tables below are that journey's, and nothing else.
 *
 * The registry stays the one source. Every row's words, availability, reason, checkmark
 * and act are the command's own (`commandLabel`, `commandEnabled`,
 * `commandUnavailableReason`), so a phone row can never drift from its desk twin. What the
 * phone adds is only the screen, and it reads each command's SCOPE, not its desk menu: a row
 * the registry greys for this screen's scope ("Open a project first." in the library, "Go
 * back to the Library first." inside a project) can never run here, so it belongs to another
 * screen's More and is left out rather than dimmed (`the-overflow-menu.md`, Sizes: "A row
 * that can never run on this screen belongs to another screen's menu"). Any other reason
 * dims the row, which keeps its reason as its second line (`ContextMenu` on a phone).
 *
 * No row carries a desk shortcut (the overflow record's row 2). The desk-only families stay
 * on the desk, each cut on purpose (ADR 0008; the journey's Coverage): the dock layouts, the
 * editor width, Show navigator, and Close and Back, which the phone's Back replaces. From 600
 * to 839 (the tablet's sidebar and page, one screen) the editor width comes back, as the
 * journey's last column has it, and the project's rows join the document's as a group.
 *
 * The document screen's top bar holds four of the registry's commands as buttons (the
 * journey's "top bar" rows): Undo, Redo on a held Undo, Save while there is something to save
 * by hand, and Show properties. `buildPhoneBarActs` hands them over as the same rows.
 *
 * This file is the app layer's, beside `contextMenus.ts`, because only the shell holds the
 * command context; the screens are handed plain `MenuBarItem` rows.
 *
 * Precedent: `reference/patterns/the-overflow-menu.md` and
 * `reference/patterns/a-document-menu-in-the-title.md`, split by
 * `reference/patterns/journeys/every-command-on-a-phone.md`.
 */
import type { EditorScreen, ScreenBarActs } from '@/pages/editor/ContextMenu'
import type { MenuBarAction, MenuBarItem } from '@/pages/editor/MenuBar'
import {
  commandEnabled,
  commandLabel,
  commandUnavailableReason,
  resolveCommands,
  type Command,
  type CommandContext,
} from './commands'

/** A screen of the phone's stack, or the tablet's one screen of sidebar and page. */
export type PhoneScreen = 'library' | EditorScreen

/**
 * The registry's own sentences for its two scopes (`commands.ts`, `NEEDS_PROJECT` and
 * `NEEDS_LIBRARY_VIEW`): a command greyed with one of these on a screen cannot run on that
 * screen at all. `phoneMenus.test.ts` pins them against the registry, so a reworded
 * sentence fails there rather than quietly dimming another screen's rows.
 */
export const SCOPE_REASONS = {
  library: 'Open a project first.',
  editor: 'Go back to the Library first.',
} as const

/** Families that stay on the desk: an id, or a prefix ending in "." (the journey's Coverage). */
export const DESK_ONLY: readonly string[] = [
  'view.toggleSections',
  'view.width.',
  'view.defaultLayout',
  'view.hidePanels',
  'view.saveLayout',
  'view.restoreLayout',
  'file.close',
  'view.back',
]

/** What the tablet's sidebar and page shows beside the phone: the editor width (the journey's
 *  "600-839" column, "shown"). The rest of `DESK_ONLY` stays on the desk there too. */
const SHOWN_FROM_600: readonly string[] = ['view.width.']

/** The destructive rows, drawn last and in red (the overflow record's row 6). */
export const PHONE_DESTRUCTIVE: readonly string[] = ['file.delete', 'file.trashProject']

/** A row of a screen's table: commands by id or id prefix, a group of them, or a break. */
type Entry =
  | { ids: readonly string[] }
  | { prefix: string }
  | { group: string; entries: readonly Entry[] }
  | 'break'

/** The library's More: the two ways to bring work in, the settings, then help. The two
 *  imports were the create button's menu until that button opened the New project window
 *  (ADR 0243); on the desk they are the library's own header buttons. "Back up now" is the
 *  document's: it backs up the open project (its scope, `NEEDS_PROJECT`; the main session's
 *  ruling, 2026-09-26). */
const LIBRARY: readonly Entry[] = [
  { ids: ['file.importProject', 'file.importWriting'] },
  'break',
  { ids: ['file.preferences'] },
  'break',
  { ids: ['view.commandPalette', 'help.home', 'help.tutorial', 'help.about'] },
]

/** The project's title menu (`a-document-menu-in-the-title.md` rows 4 to 8, the registry's
 *  half; the project's Rename and Duplicate are the stack's own acts). */
const PROJECT: readonly Entry[] = [
  { ids: ['file.share', 'file.exportProject', 'file.publish', 'file.showDeletedDocuments'] },
  'break',
  { ids: ['file.trashProject'] },
]

/** The document's View group: the Shelf, the lenses, then how the page is drawn. */
const VIEW: readonly Entry[] = [
  { ids: ['view.toggleShelf'] },
  'break',
  { prefix: 'view.lens.' },
  'break',
  { group: 'Marks', entries: [{ prefix: 'view.marks.' }] },
  { group: 'Text size', entries: [{ prefix: 'view.textSize.' }] },
  { group: 'Editor width', entries: [{ prefix: 'view.width.' }] },
  'break',
  { ids: ['view.materialsBeside', 'view.readBesideMaterial'] },
  { group: 'Read beside', entries: [{ prefix: 'view.readBeside.' }] },
]

/** The document's own commands, before its groups. */
const DOCUMENT_OWN: readonly Entry[] = [
  { ids: ['file.rename', 'document.useInHandoff', 'document.setAside', 'document.bringBack'] },
  'break',
  { ids: ['edit.findReplace', 'tools.review', 'file.versionHistory', 'file.lockDraft', 'file.backupNow'] },
  'break',
  { group: 'View', entries: VIEW },
  { group: 'Export', entries: [{ prefix: 'file.export.' }] },
  'break',
  { ids: ['file.preferences', 'view.commandPalette', 'help.home'] },
]

/** The document's More: the document's own commands, its View and Export groups, the
 *  palette and help, and Delete last. */
const DOCUMENT: readonly Entry[] = [...DOCUMENT_OWN, 'break', { ids: ['file.delete'] }]

/** The tablet's one screen, sidebar and page: the document's More, with the project's title
 *  menu as a group of its own before Delete (the project has no screen of its own there). */
const SIDEBAR_AND_PAGE: readonly Entry[] = [
  ...DOCUMENT_OWN,
  { group: 'Project', entries: PROJECT },
  'break',
  { ids: ['file.delete'] },
]

const TABLES: Record<PhoneScreen, readonly Entry[]> = {
  library: LIBRARY,
  project: PROJECT,
  document: DOCUMENT,
  'sidebar-and-page': SIDEBAR_AND_PAGE,
}

const matches = (families: readonly string[], id: string) =>
  families.some((family) => (family.endsWith('.') ? id.startsWith(family) : id === family))

/** Is this command kept off this screen, as the desk's own? */
const deskOnly = (id: string, screen: PhoneScreen) =>
  matches(DESK_ONLY, id) && !(screen === 'sidebar-and-page' && matches(SHOWN_FROM_600, id))

/** The one row a command makes on a phone: the desk's, less its shortcut. */
function rowFor(command: Command, ctx: CommandContext): MenuBarAction {
  const enabled = commandEnabled(command, ctx)
  return {
    kind: 'action',
    id: command.id,
    label: commandLabel(command, ctx),
    disabled: !enabled,
    disabledReason: commandUnavailableReason(command, ctx) ?? undefined,
    help: command.help,
    checked: command.checked ? command.checked(ctx) : undefined,
    run: () => {
      if (commandEnabled(command, ctx)) command.run(ctx)
    },
  }
}

/** Can this command run on this screen at all, by its scope? */
function inScope(command: Command, ctx: CommandContext): boolean {
  const reason = commandUnavailableReason(command, ctx)
  return reason !== SCOPE_REASONS.library && reason !== SCOPE_REASONS.editor
}

function build(
  entries: readonly Entry[],
  commands: readonly Command[],
  ctx: CommandContext,
  screen: PhoneScreen,
  prefix: string,
): MenuBarItem[] {
  const out: MenuBarItem[] = []
  let pendingBreak = false
  const push = (item: MenuBarItem) => {
    if (pendingBreak && out.length > 0) out.push({ kind: 'separator', id: `${prefix}sep-${out.length}` })
    pendingBreak = false
    out.push(item)
  }
  for (const entry of entries) {
    if (entry === 'break') {
      pendingBreak = true
      continue
    }
    if ('group' in entry) {
      const items = build(entry.entries, commands, ctx, screen, `${prefix}${entry.group}/`)
      if (items.some((item) => item.kind !== 'separator')) {
        const runnable = items.some((item) => item.kind !== 'separator' && !item.disabled)
        push({
          kind: 'submenu',
          id: `phone-${prefix}${entry.group}`,
          label: entry.group,
          items,
          disabled: !runnable || undefined,
        })
      }
      continue
    }
    const matched =
      'ids' in entry
        ? entry.ids.flatMap((id) => commands.filter((command) => command.id === id))
        : commands.filter((command) => command.id.startsWith(entry.prefix))
    for (const command of matched) {
      if (deskOnly(command.id, screen) || !inScope(command, ctx)) continue
      push(rowFor(command, ctx))
    }
  }
  return out
}

/** The rows of one screen's More, resolved against the live context. */
export function buildPhoneMore(screen: PhoneScreen, ctx: CommandContext): MenuBarItem[] {
  return build(TABLES[screen], resolveCommands(ctx), ctx, screen, '')
}

/** The document screen's top-bar buttons, by the registry's ids. */
const BAR: Record<keyof ScreenBarActs, string> = {
  undo: 'edit.undo',
  redo: 'edit.redo',
  save: 'file.save',
  properties: 'view.toggleProperties',
}

/** The document screen's top-bar acts, resolved against the live context. */
export function buildPhoneBarActs(ctx: CommandContext): ScreenBarActs | null {
  const commands = resolveCommands(ctx)
  const row = (id: string) => {
    const command = commands.find((candidate) => candidate.id === id)
    return command ? rowFor(command, ctx) : null
  }
  const undo = row(BAR.undo)
  const redo = row(BAR.redo)
  const save = row(BAR.save)
  const properties = row(BAR.properties)
  return undo && redo && save && properties ? { undo, redo, save, properties } : null
}
