/**
 * EACH PHONE SCREEN'S MORE, FROM THE ONE COMMAND REGISTRY (ADR 0247 point 2; the phone
 * design's §1.6 and §6.9, `reference/phone-design-2026-09-26/phone-design.md`).
 *
 * The desk shows the registry as six menus. A phone has one More per screen, and a More holds
 * only the commands whose object is on its screen (the design's rule 5). The tables below are
 * §1.6's and §6.9's, row by row, and nothing else; they are data, so a screen's More is changed
 * here and nowhere else.
 *
 * The registry stays the one source. Every row's words, availability, reason, checkmark and act
 * are the command's own (`commandLabel`, `commandEnabled`, `commandUnavailableReason`), so a
 * phone row can never drift from its desk twin. Three things are the phone's:
 *
 *  · WHAT IS LEFT OUT. A row that can never run on this screen, or in this type, is left out
 *    rather than dimmed (`the-overflow-menu.md`, Sizes): the registry's two scope sentences
 *    ("Open a project first." in the Library, "Go back to the Library first." inside a
 *    project), and the sentences it gives for a view the type does not declare
 *    (`NEVER_IN_THIS_TYPE`). Any other reason dims the row, which gives it as its second line.
 *    The desk-only families stay on the desk (§1.6's last paragraph).
 *  · A SCREEN'S OWN ACTS. A few rows have no registry command because their object is the
 *    screen's own ("Sign in…" in the Library, the project's "Rename…", the document's
 *    "Comments"): the screen hands them in by id (`LocalActs`), and a table names where each
 *    goes. A row the screen does not hand in is simply not there.
 *  · STUDIO HELP, the last row of every More but a destructive one, opened on the screen's own
 *    topic (Part 2, decision 8; `PHONE_HELP_TOPIC`).
 *
 * No row carries a desk shortcut. From 600 to 839 (the tablet's one screen of sidebar and page)
 * the document's More keeps the shape the tablet has had since ADR 0247, with the project's
 * rows as a group: the phone design does not reach the tablet.
 *
 * The document screen's top bar holds four of the registry's commands as buttons (Undo, Redo on
 * a held Undo, Save while there is something to save by hand, Show properties).
 * `buildPhoneBarActs` hands them over as the same rows.
 *
 * This file is the app layer's, beside `contextMenus.ts`, because only the shell holds the
 * command context; the screens are handed plain `MenuBarItem` rows.
 *
 * Precedent: `reference/patterns/the-overflow-menu.md` and
 * `reference/patterns/a-document-menu-in-the-title.md`, split by the phone design's §1.6 and
 * §6.9.
 */
import type { EditorScreen, ScreenBarActs } from '@/pages/editor/ContextMenu'
import type { MenuBarAction, MenuBarItem } from '@/pages/editor/MenuBar'
import { NO_LIVE_DOCUMENT_WHY, NO_PREVIEW_FRAME_WHY } from '@/shared/commandFacts'
import {
  commandEnabled,
  commandLabel,
  commandUnavailableReason,
  resolveCommands,
  type Command,
  type CommandContext,
} from './commands'

/** A screen of the phone's stack with a More, or the tablet's one screen of sidebar and page. */
export type PhoneScreen = 'library' | 'trash' | EditorScreen

/**
 * The registry's own sentences for its two scopes (`commands.ts`, `NEEDS_PROJECT` and
 * `NEEDS_LIBRARY_VIEW`): a command greyed with one of these on a screen cannot run on that
 * screen at all. `phoneMenus.test.ts` pins them against the registry, so a reworded sentence
 * fails there rather than quietly dimming another screen's rows.
 */
export const SCOPE_REASONS = {
  library: 'Open a project first.',
  editor: 'Go back to the Library first.',
} as const

/**
 * The registry's sentences for a view the project's type does not declare (ADR 0137): a row
 * greyed with one of these can never run in this type, so a phone leaves it out (§1.6, "on a
 * phone, in this type"). Pinned against the registry by `phoneMenus.test.ts`.
 */
export const NEVER_IN_THIS_TYPE: readonly string[] = [
  'This format does not use Shorts.',
  'This format is not read off a prompter.',
  NO_PREVIEW_FRAME_WHY,
  NO_LIVE_DOCUMENT_WHY,
]

/** Families that stay on the desk: an id, or a prefix ending in "." (§1.6's last paragraph). */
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

/** What the tablet's sidebar and page shows beside the phone: the editor width. The rest of
 *  `DESK_ONLY` stays on the desk there too. */
const SHOWN_FROM_600: readonly string[] = ['view.width.']

/**
 * A screen's own acts, handed in by the screen by these ids: a row whose object is the screen's
 * and has no registry command. Each is the design's row, in its words (§1.6, §4.2, §6.9).
 */
export const LOCAL_ACTS = {
  /** The Library, signed out: "Sign in…" (§1.6; HIG, "Delay sign-in"). */
  signIn: 'phone.signIn',
  /** The project's "Rename…": its title becomes a field in the bar (Part 5). */
  rename: 'phone.rename',
  /** The project's "Move to trash" for a writer's own project; a shared project's owner has the
   *  registry's `file.trashProject`, and the screen hands in only one of the two. */
  trash: 'phone.trash',
  /** The Trash's "Empty trash" (§4.2). */
  emptyTrash: 'phone.emptyTrash',
  /** The document's "Ask to edit", for a viewer or a commenter (§6.9, group 0). */
  askToEdit: 'phone.askToEdit',
  /** The document's "Comments", its count trailing (§6.9, group 2). */
  comments: 'phone.comments',
  /** The document's "Word count" (§6.9, group 2). */
  wordCount: 'phone.wordCount',
  /** The document's "Reading View", or "Edit" while in it (§6.9, group 3). */
  readingView: 'phone.readingView',
  /** View options' "Show Word Count" (§6.9). */
  showWordCount: 'phone.showWordCount',
} as const

/** The acts a screen hands in, each a row already built by the screen. */
export type LocalActs = readonly MenuBarAction[]

/** The destructive rows, drawn in red and last (the overflow record's row 6). */
export const PHONE_DESTRUCTIVE: readonly string[] = [
  'file.delete',
  'file.trashProject',
  LOCAL_ACTS.trash,
  LOCAL_ACTS.emptyTrash,
]

/** The Help page each screen's "Studio help" opens on (Part 2, decision 8). */
export const PHONE_HELP_TOPIC: Record<PhoneScreen, string> = {
  library: 'getting-started',
  trash: 'saving',
  project: 'project-tree',
  document: 'writing',
  'sidebar-and-page': 'writing',
}

/** A row of a screen's table. */
type Entry =
  /** Commands by id, in this order. */
  | { ids: readonly string[] }
  /** One command in the phone's word (a noun that opens its sheet: "Properties"), no tick. */
  | { id: string; as: string }
  /** Every command whose id starts so, in the registry's order. */
  | { prefix: string }
  /** A group: a row that opens its rows in place, its chosen answer trailing. */
  | { group: string; entries: readonly Entry[] }
  /** A screen's own act, where the screen hands it in. */
  | { local: string }
  /** "Studio help", on the screen's topic. */
  | 'help'
  /** A band between groups. */
  | 'break'

/** The Library's More (§1.6). The two ways to bring work in stay at its head until the
 *  Library's create button opens its New menu (§4.1, unit P1A), so no commit leaves them
 *  out of reach on a phone. */
const LIBRARY: readonly Entry[] = [
  { ids: ['file.importProject', 'file.importWriting'] },
  'break',
  { local: LOCAL_ACTS.signIn },
  { ids: ['file.preferences'] },
  'break',
  { ids: ['help.tutorial', 'view.commandPalette'] },
  'break',
  { ids: ['help.about'] },
  'help',
]

/** The Trash's More (§4.2). */
const TRASH: readonly Entry[] = [{ local: LOCAL_ACTS.emptyTrash }, 'break', 'help']

/** The project's More (§1.6; Part 5). "Hand off" is the bar's primary act, not a row. */
const PROJECT: readonly Entry[] = [
  { ids: ['file.share'] },
  { local: LOCAL_ACTS.rename },
  { group: 'Language', entries: [{ prefix: 'file.language.' }] },
  'break',
  { ids: ['file.exportProject', 'file.showDeletedDocuments'] },
  'break',
  'help',
  'break',
  { ids: ['file.trashProject'] },
  { local: LOCAL_ACTS.trash },
]

/** View options (§6.9): settings of the page, each the registry's own row. */
const VIEW_OPTIONS: readonly Entry[] = [
  { ids: ['view.lens.focus'] },
  // Skim, Coverage and Shorts go to the Outline's list and filter (§6.10); they stay here
  // until the Outline takes them (unit P1C), so none is out of reach on a phone meanwhile.
  { ids: ['view.lens.skim', 'view.lens.coverage', 'view.lens.reels'] },
  { group: 'Text size', entries: [{ prefix: 'view.textSize.' }] },
  { group: 'Marks', entries: [{ prefix: 'view.marks.' }] },
  { ids: ['view.comments.hide'] },
  { local: LOCAL_ACTS.showWordCount },
  { group: 'Read beside', entries: [{ prefix: 'view.readBeside.' }] },
]

/** The document's More (§6.9): a menu sheet, it is long. */
const DOCUMENT: readonly Entry[] = [
  { local: LOCAL_ACTS.askToEdit },
  'break',
  { ids: ['view.lens.teleprompter', 'view.lens.preview', 'view.lens.sideBySide'] },
  'break',
  { ids: ['edit.findReplace'] },
  { local: LOCAL_ACTS.comments },
  { ids: ['tools.review'] },
  { local: LOCAL_ACTS.wordCount },
  'break',
  { id: 'view.toggleProperties', as: 'Properties' },
  { local: LOCAL_ACTS.readingView },
  { group: 'View options', entries: VIEW_OPTIONS },
  'break',
  { ids: ['file.rename', 'document.useInHandoff', 'document.setAside', 'document.bringBack', 'file.versionHistory'] },
  { group: 'Export', entries: [{ prefix: 'file.export.' }] },
  'break',
  { ids: ['view.commandPalette'] },
  'help',
  'break',
  { ids: ['file.delete'] },
]

/** The tablet's View group: the Shelf, the lenses, then how the page is drawn. */
const TABLET_VIEW: readonly Entry[] = [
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

/** The tablet's one screen, sidebar and page: the document's commands, its View and Export
 *  groups, the project's title menu as a group of its own, and Delete last. */
const SIDEBAR_AND_PAGE: readonly Entry[] = [
  { ids: ['file.rename', 'document.useInHandoff', 'document.setAside', 'document.bringBack'] },
  'break',
  { ids: ['edit.findReplace', 'tools.review', 'file.versionHistory', 'file.lockDraft', 'file.backupNow'] },
  'break',
  { group: 'View', entries: TABLET_VIEW },
  { group: 'Export', entries: [{ prefix: 'file.export.' }] },
  'break',
  { ids: ['file.preferences', 'view.commandPalette'] },
  'help',
  {
    group: 'Project',
    entries: [
      { ids: ['file.share', 'file.exportProject', 'file.publish', 'file.showDeletedDocuments'] },
      'break',
      { ids: ['file.trashProject'] },
    ],
  },
  'break',
  { ids: ['file.delete'] },
]

const TABLES: Record<PhoneScreen, readonly Entry[]> = {
  library: LIBRARY,
  trash: TRASH,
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
    destructive: PHONE_DESTRUCTIVE.includes(command.id) || undefined,
    run: () => {
      if (commandEnabled(command, ctx)) command.run(ctx)
    },
  }
}

/** Can this command run on this screen, in this type, at all? */
function belongsHere(command: Command, ctx: CommandContext): boolean {
  const reason = commandUnavailableReason(command, ctx)
  if (reason === null || reason === undefined) return true
  return reason !== SCOPE_REASONS.library && reason !== SCOPE_REASONS.editor && !NEVER_IN_THIS_TYPE.includes(reason)
}

interface BuildInput {
  commands: readonly Command[]
  ctx: CommandContext
  screen: PhoneScreen
  locals: LocalActs
}

function build(entries: readonly Entry[], input: BuildInput, prefix: string): MenuBarItem[] {
  const { commands, ctx, screen, locals } = input
  const out: MenuBarItem[] = []
  let pendingBreak = false
  const push = (item: MenuBarItem) => {
    if (pendingBreak && out.length > 0) out.push({ kind: 'separator', id: `${prefix}sep-${out.length}` })
    pendingBreak = false
    out.push(item)
  }
  const commandRows = (matched: readonly Command[]) => {
    for (const command of matched) {
      if (deskOnly(command.id, screen) || !belongsHere(command, ctx)) continue
      push(rowFor(command, ctx))
    }
  }
  for (const entry of entries) {
    if (entry === 'break') {
      pendingBreak = true
      continue
    }
    if (entry === 'help') {
      const help = commands.find((command) => command.id === 'help.home')
      if (help) push({ ...rowFor(help, ctx), run: () => ctx.openHelp(PHONE_HELP_TOPIC[screen]) })
      continue
    }
    if ('local' in entry) {
      const act = locals.find((candidate) => candidate.id === entry.local)
      if (act) push(PHONE_DESTRUCTIVE.includes(act.id) ? { ...act, destructive: true } : act)
      continue
    }
    if ('group' in entry) {
      const items = build(entry.entries, input, `${prefix}${entry.group}/`)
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
    if ('as' in entry) {
      const command = commands.find((candidate) => candidate.id === entry.id)
      if (command && !deskOnly(command.id, screen) && belongsHere(command, ctx)) {
        push({ ...rowFor(command, ctx), label: entry.as, checked: undefined })
      }
      continue
    }
    commandRows(
      'ids' in entry
        ? entry.ids.flatMap((id) => commands.filter((command) => command.id === id))
        : commands.filter((command) => command.id.startsWith(entry.prefix)),
    )
  }
  return out
}

/** The rows of one screen's More, resolved against the live context, with the screen's own
 *  acts where its table places them. */
export function buildPhoneMore(screen: PhoneScreen, ctx: CommandContext, locals: LocalActs = []): MenuBarItem[] {
  return build(TABLES[screen], { commands: resolveCommands(ctx), ctx, screen, locals }, '')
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

/** The project's hand-off, the project bar's primary act (Part 5): the registry's own row. */
export function buildPhoneHandOff(ctx: CommandContext): MenuBarAction | null {
  const command = resolveCommands(ctx).find((candidate) => candidate.id === 'file.publish')
  return command ? rowFor(command, ctx) : null
}
