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
import { createElement } from 'react'
import type { BuiltContextMenu, ContextMenuSeam, EditorScreen, ProjectScreenMenu, ScreenBarActs } from '@/pages/editor/ContextMenu'
import type { MenuBarAction, MenuBarItem } from '@/pages/editor/MenuBar'
import { ADD_MATERIAL_ROW, LOCAL_ACTS, type LibraryMenu, type LibraryMenus, type LocalActs } from '@/pages/phone/localActs'
import { BookIcon, PlusIcon } from '@/shared/icons'
import { DocumentIcon, FolderIcon } from '@/shared/phone/icons'
import { NO_LIVE_DOCUMENT_WHY, NO_PREVIEW_FRAME_WHY } from '@/shared/commandFacts'
import {
  commandEnabled,
  commandLabel,
  commandUnavailableReason,
  resolveCommands,
  type Command,
  type CommandContext,
} from './commands'
import { shortenForLabel } from '@/shared/shortenForLabel'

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

export { LOCAL_ACTS }
export type { LocalActs }

/** The destructive rows, drawn in red and last (the overflow record's row 6). */
export const PHONE_DESTRUCTIVE: readonly string[] = [
  'file.delete',
  'file.trashProject',
  'edit.removeSection',
  LOCAL_ACTS.trash,
  LOCAL_ACTS.emptyTrash,
]

/**
 * A row whose resolved LABEL already says why it cannot run ("Already a Short document") —
 * §1.6's own rule: a reason line is never printed under a label that has already given it,
 * so the second line does not repeat what the first just said.
 */
const SELF_EXPLAINING_LABELS: readonly string[] = ['Already a Short document']

/** The Help page each screen's "Studio help" opens on (Part 2, decision 8). */
export const PHONE_HELP_TOPIC: Record<PhoneScreen, string> = {
  library: 'getting-started',
  trash: 'saving',
  project: 'project-tree',
  document: 'writing',
  'sidebar-and-page': 'writing',
  'page-beside-sidebar': 'writing',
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

/** The Library's More (§1.6, §4.1). The two ways to bring work in are the create button's
 *  (`NEW`, below). */
const LIBRARY: readonly Entry[] = [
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

/** The Library's create button's menu, a sheet titled "New" (§4.1, mock 05b; Drive's New): a
 *  new project, then the two ways to bring work in (ADR 0247 point 4). No Studio help: it is a
 *  menu of things to make, not a screen's More. */
const NEW: readonly Entry[] = [{ ids: ['file.newProject'] }, 'break', { ids: ['file.importProject', 'file.importWriting'] }]

/** The glyph a row of the New menu leads with (mock 05b): a folder for a project, a page for
 *  what comes in from a file. */
const NEW_GLYPHS: Readonly<Record<string, typeof FolderIcon>> = {
  'file.newProject': FolderIcon,
  'file.importProject': DocumentIcon,
  'file.importWriting': DocumentIcon,
}

/** The project's More (§1.6; Part 5). "Hand off" is the bar's primary act, not a row; where
 *  the type has no hand-off, the screen hands in its dimmed row, whose reason is then the
 *  More's first line. */
const PROJECT: readonly Entry[] = [
  { local: LOCAL_ACTS.handOff },
  'break',
  { prefix: 'type.project.' },
  { ids: ['file.share'] },
  { local: LOCAL_ACTS.rename },
  { group: 'Language', entries: [{ prefix: 'file.language.' }] },
  'break',
  { ids: ['edit.findInProject'] },
  'break',
  { ids: ['file.exportProject', 'file.showDeletedDocuments'] },
  'break',
  { ids: ['view.commandPalette'] },
  'help',
  'break',
  { ids: ['file.trashProject'] },
  { local: LOCAL_ACTS.trash },
]

/** A document row's menu on the project's screen (Part 5): the open document's, as the desk's
 *  tree row menu is (`contextMenus.ts`, `tree-document`), in the design's order. */
const DOCUMENT_ROW: readonly Entry[] = [
  { ids: ['file.rename'] },
  'break',
  { ids: ['document.useInHandoff', 'document.setAside', 'document.bringBack'] },
  'break',
  { ids: ['file.delete'] },
]

/** View options (§6.9): settings of the page, each the registry's own row. */
const VIEW_OPTIONS: readonly Entry[] = [
  { ids: ['view.lens.focus'] },
  // Skim and Coverage are the Outline (ADR 0250), which the top bar opens; on a phone its
  // filter holds them and Shorts: "Linked to a source", "No source linked", "Marked as a
  // Short" (§6.10, P2A).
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
  { prefix: 'type.document.' },
  'break',
  { prefix: 'type.lens.' },
  { ids: ['view.readAloud', 'view.lens.teleprompter', 'view.lens.preview', 'view.lens.sideBySide'] },
  'break',
  { ids: ['edit.findReplace', 'edit.findInProject'] },
  { local: LOCAL_ACTS.comments },
  { ids: ['tools.review'] },
  { local: LOCAL_ACTS.wordCount },
  'break',
  { id: 'view.toggleProperties', as: 'Properties' },
  { local: LOCAL_ACTS.readingView },
  { group: 'View options', entries: VIEW_OPTIONS },
  'break',
  { ids: ['file.rename', 'document.useInHandoff', 'document.setAside', 'document.bringBack'] },
  // The desk's File ▸ Version history ▸ See version history, in the phone's word for the screen it opens (§6.20).
  { id: 'file.versionHistory', as: 'Version history' },
  { group: 'Export', entries: [{ prefix: 'file.export.' }] },
  { ids: ['file.sendPage'] },
  'break',
  { ids: ['view.commandPalette'] },
  'help',
  'break',
  { ids: ['file.delete'] },
]

/** The tablet's View group: the Shelf, the lenses, then how the page is drawn. */
const TABLET_VIEW: readonly Entry[] = [
  { ids: ['view.toggleShelf', 'view.readAloud'] },
  'break',
  { prefix: 'view.lens.' },
  { prefix: 'type.lens.' },
  'break',
  // Pages on iPad: the counter is off until View Options turns it on (the tablet design's
  // Part 4.6), as on a phone.
  { local: LOCAL_ACTS.showWordCount },
  { group: 'Marks', entries: [{ prefix: 'view.marks.' }] },
  { group: 'Text size', entries: [{ prefix: 'view.textSize.' }] },
  { group: 'Editor width', entries: [{ prefix: 'view.width.' }] },
  'break',
  { ids: ['view.materialsBeside', 'view.readBesideMaterial'] },
  { group: 'Read beside', entries: [{ prefix: 'view.readBeside.' }] },
]

/** The tablet's page, its More's rows before and after the project's group: the document's
 *  commands, its View and Export groups, and Delete last. Redo is a row here while the bar is
 *  too narrow for its button (the tablet design's Part 4.1). */
const TABLET_PAGE_HEAD: readonly Entry[] = [
  { local: LOCAL_ACTS.redo },
  { ids: ['file.rename', 'document.useInHandoff', 'document.setAside', 'document.bringBack'] },
  'break',
  { ids: ['edit.findReplace', 'edit.findInProject', 'tools.review'] },
  { local: LOCAL_ACTS.wordCount },
  { id: 'file.versionHistory', as: 'Version history' },
  { ids: ['file.lockDraft', 'file.backupNow'] },
  'break',
  { prefix: 'type.document.' },
  { prefix: 'type.insert.' },
  { prefix: 'type.keep.' },
  'break',
  { group: 'View', entries: TABLET_VIEW },
  { group: 'Export', entries: [{ prefix: 'file.export.' }] },
  { ids: ['file.sendPage'] },
  'break',
  { ids: ['file.preferences', 'view.commandPalette'] },
  'help',
]
const TABLET_PAGE_FOOT: readonly Entry[] = ['break', { ids: ['file.delete'] }]

/** The page beside the tablet's sidebar, whose head holds the project's own More. */
const PAGE_BESIDE_SIDEBAR: readonly Entry[] = [...TABLET_PAGE_HEAD, ...TABLET_PAGE_FOOT]

/** The tablet's page with its sidebar hidden: the project's menu is a group here, so nothing
 *  of the project's is out of reach. Hand off is the bar's primary act, not a row. */
const SIDEBAR_AND_PAGE: readonly Entry[] = [
  ...TABLET_PAGE_HEAD,
  {
    group: 'Project',
    entries: [
      { prefix: 'type.project.' },
      { ids: ['file.share', 'file.exportProject', 'file.showDeletedDocuments'] },
      'break',
      { ids: ['file.trashProject'] },
    ],
  },
  ...TABLET_PAGE_FOOT,
]

const TABLES: Record<PhoneScreen, readonly Entry[]> = {
  library: LIBRARY,
  trash: TRASH,
  project: PROJECT,
  document: DOCUMENT,
  'sidebar-and-page': SIDEBAR_AND_PAGE,
  'page-beside-sidebar': PAGE_BESIDE_SIDEBAR,
}

const matches = (families: readonly string[], id: string) =>
  families.some((family) => (family.endsWith('.') ? id.startsWith(family) : id === family))

/** Is this command kept off this screen, as the desk's own? */
const deskOnly = (id: string, screen: PhoneScreen) =>
  matches(DESK_ONLY, id) && !((screen === 'sidebar-and-page' || screen === 'page-beside-sidebar') && matches(SHOWN_FROM_600, id))

/** The one row a command makes on a phone: the desk's, less its shortcut. */
function rowFor(command: Command, ctx: CommandContext): MenuBarAction {
  const enabled = commandEnabled(command, ctx)
  const label = commandLabel(command, ctx)
  const reason = commandUnavailableReason(command, ctx) ?? undefined
  return {
    kind: 'action',
    id: command.id,
    label,
    disabled: !enabled,
    // §1.6: a label that already says why ("Already a Short document") carries no second,
    // repeating reason line.
    disabledReason: SELF_EXPLAINING_LABELS.includes(label) ? undefined : reason,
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

/** A type's own rows (`typeParts.ts`), under the group each names on the desk's menu. */
function typeEntries(commands: readonly Command[], prefix: string): Entry[] {
  const out: Entry[] = []
  for (const { id, menu } of commands.filter((command) => command.id.startsWith(prefix))) {
    const group = menu[1]
    const last = out.at(-1)
    if (group && typeof last === 'object' && 'group' in last && last.group === group) out.splice(-1, 1, { group, entries: [...last.entries, { ids: [id] }] })
    else out.push(group ? { group, entries: [{ ids: [id] }] } : { ids: [id] })
  }
  return out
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
  // A row the table names itself is not among its type's again.
  const named = new Set(entries.flatMap((entry) => (typeof entry !== 'string' && 'as' in entry ? entry.id : [])))
  const others = commands.filter(({ id }) => !named.has(id))
  const all = entries.flatMap((entry): readonly Entry[] => (typeof entry !== 'string' && 'prefix' in entry && entry.prefix.startsWith('type.') ? typeEntries(others, entry.prefix) : [entry]))
  for (const entry of all) {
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

/** One of the Library's three menus on a phone (`LibraryMenu`): its More, the Trash's More,
 *  or its create button's New menu, each row with its glyph. */
export function buildPhoneLibraryMenu(menu: LibraryMenu, ctx: CommandContext, locals: LocalActs = []): MenuBarItem[] {
  if (menu !== 'new') return buildPhoneMore(menu, ctx, locals)
  return build(NEW, { commands: resolveCommands(ctx), ctx, screen: 'library', locals }, 'new/').map((row) => {
    const glyph = row.kind === 'action' ? NEW_GLYPHS[row.id] : undefined
    return glyph ? { ...row, icon: createElement(glyph, { size: 20 }) } : row
  })
}

/** The project screen's two menus besides its More (Part 5): the create button's Add menu,
 *  and a document row's menu. */
export type ProjectMenu = ProjectScreenMenu

/** The Add menu's word for the ways a material comes in (the phone design's Part 5; the
 *  desk's "+" on the Materials row is named "Add material"). */
export const ADD_A_MATERIAL = 'Add a material'

/**
 * The project screen's Add menu (Part 5, mock 10), a sheet titled "Add": each format the type
 * lets a writer start ("Add a Short"), then File ▸ Add document's derive group, named for the
 * open document by its title as the design names it ("Add document from "The word for
 * coffee"" ▸; the desk's menu names its role, "from Script"), then a band and "Add a
 * material" ▸, whose rows the editor page holds (the Navigator's "+", ADR 0244 §2). Each row
 * wears its glyph. Or a document row's menu (`DOCUMENT_ROW`).
 */
export function buildPhoneProjectMenu(menu: ProjectMenu, ctx: CommandContext, materials: readonly MenuBarItem[] = []): MenuBarItem[] {
  const commands = resolveCommands(ctx)
  const input: BuildInput = { commands, ctx, screen: 'project', locals: [] }
  if (menu === 'document-row') return build(DOCUMENT_ROW, input, 'row/')
  const rows: MenuBarItem[] = build([{ prefix: 'type.new.' }, { prefix: 'file.addDocument.' }], input, 'add/').map((row) =>
    row.kind === 'separator' ? row : { ...row, icon: createElement(PlusIcon, { size: 20 }) },
  )
  // The derive group names the open document by its title (Part 5), shortened as the desk's
  // rows shorten a title they name; with no title, File ▸ Add document's own label.
  const deskLabel = commands.find((command) => command.id.startsWith('file.newFromScript.'))?.menu[2]
  const title = ctx.documentTitle?.trim()
  const deriveLabel = deskLabel && title ? `Add document from "${shortenForLabel(title)}"` : deskLabel
  const derive = build([{ prefix: 'file.newFromScript.' }], input, 'add/derive/')
  if (deriveLabel && derive.length > 0) {
    // Greyed, never hidden, when the open document turns into nothing: its one row's reason
    // is the group's (ADR 0013; "Nothing is made from a Short.").
    const derivable = derive.filter((row): row is MenuBarAction => row.kind === 'action')
    const greyed = derivable.every((row) => row.disabled)
    rows.push({
      kind: 'submenu',
      id: 'phone-add/derive',
      label: deriveLabel,
      items: derive,
      disabled: greyed || undefined,
      disabledReason: greyed ? derivable[0]?.disabledReason : undefined,
      icon: createElement(DocumentIcon, { size: 20 }),
    })
  }
  if (materials.length > 0) {
    if (rows.length > 0) rows.push({ kind: 'separator', id: 'phone-add/sep-material' })
    rows.push({
      kind: 'submenu',
      id: ADD_MATERIAL_ROW,
      label: ADD_A_MATERIAL,
      items: [...materials],
      icon: createElement(BookIcon, { size: 20 }),
    })
  }
  return rows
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

/**
 * THE SHELL'S SEAMS TO THESE MENUS: the editor's (a screen's More, a document screen's bar
 * buttons, the project screen's Add and document-row menus) and the Library's, each reading
 * the command context as it opens. Made here, in the chunk fetched under 840, so the desk's
 * entry carries one call for all of them (`AppShell.tsx`, ADR 0129's budget).
 */
export function phoneSeams(ctx: { readonly current: CommandContext }): {
  editor: Pick<
    ContextMenuSeam,
    'buildMore' | 'buildBarActs' | 'buildProjectMenu' | 'buildSectionMenu' | 'buildInsertMenu' | 'buildArabicMenu'
  >
  library: LibraryMenus
} {
  return {
    editor: {
      buildMore: (screen, locals) => buildPhoneMore(screen, ctx.current, locals),
      buildBarActs: () => buildPhoneBarActs(ctx.current),
      buildProjectMenu: (menu, materials) => buildPhoneProjectMenu(menu, ctx.current, materials),
      buildSectionMenu: () => buildPhoneSectionMenu(ctx.current),
      buildInsertMenu: () => buildPhoneInsertMenu(ctx.current),
      buildArabicMenu: () => buildPhoneFormatArabic(ctx.current),
    },
    library: (menu, locals) => buildPhoneLibraryMenu(menu, ctx.current, locals),
  }
}

/**
 * INSERT (the bar on the keyboard's "+"; §6.6): the desk's Insert and Edit menus' groups and
 * words, in the phone design's order. "View comment" and "Open "[material]"", the caret's own
 * place shown only when it is in such a mark, are put first by the editor page, which knows the
 * marks (`EditorPage.tsx`'s `insertMenuWithCaret`, P2G).
 */
const INSERT: readonly Entry[] = [
  {
    ids: [
      'edit.addComment',
      'edit.linkSourcePassage',
      'edit.markSourceNeed',
      'edit.markMotif',
      'edit.addToTerms',
      'edit.addOnScreenText',
      'edit.addQuoteCard',
      'edit.addShotRow',
      'edit.addDoNotTranslate',
      'edit.doNotCheck',
      'edit.addPronunciation',
      'edit.saveLine',
      'edit.parkWorry',
    ],
  },
  'break',
  { ids: ['edit.addBreathMark', 'edit.insertSectionHere'] },
  { prefix: 'type.insert.' },
  { ids: ['edit.splitSection'] },
  'break',
  { ids: ['edit.addTake', 'edit.addHeldBeat'] },
  'break',
  { prefix: 'type.keep.' },
]

/** The Insert sheet's rows, resolved against the live context (§6.6). */
export function buildPhoneInsertMenu(ctx: CommandContext): BuiltContextMenu {
  return { label: 'Insert', items: build(INSERT, { commands: resolveCommands(ctx), ctx, screen: 'document', locals: [] }, 'insert/') }
}

/**
 * THE SECTION'S MENU (the heading's ⋯, or a long press on its Outline row; §6.7). Its own
 * rows, in the design's groups, with the desk's SHORT labels (`as`) where the desk's own name
 * repeats the section — the sheet's title already does that. Studio help opens on "writing",
 * the document screen's own topic.
 */
const SECTION: readonly Entry[] = [
  { id: 'view.toggleProperties', as: 'Properties' },
  'break',
  { id: 'type.section.approve', as: 'Approve section' },
  { id: 'type.section.change', as: 'Request a change…' },
  'break',
  { prefix: 'type.section.' },
  'break',
  { id: 'edit.addSection', as: 'Add section' },
  { ids: ['edit.joinSectionWithNext'] },
  { id: 'edit.moveSectionUp', as: 'Move section up' },
  { id: 'edit.moveSectionDown', as: 'Move section down' },
  'break',
  { ids: ['edit.toggleReel', 'edit.promoteShort'] },
  // Short labels (the sheet's title already names the section, head comment): the registry's
  // own carry the section's title in a quote, which would repeat it on every row here.
  { id: 'edit.markPromiseSetup', as: 'Mark as setup' },
  { id: 'edit.markPromisePayoff', as: 'Mark as the payoff' },
  'break',
  { id: 'edit.addTake', as: 'Add take' },
  { id: 'edit.addHeldBeat', as: 'Add Held Beat' },
  'break',
  'help',
  'break',
  { id: 'edit.removeSection', as: 'Remove section' },
]

/**
 * The section's menu, titled with the section's own title (the caller supplies it).
 *
 * `edit.toggleReel`'s own label carries the section's title too, in EITHER of its two
 * verbs ("Mark [title] as a Short" / "Remove Short mark from [title]") — unlike the other
 * three title-carrying rows above, so its short form (the phone design's §6.7 row 3, "Mark
 * as a Short" / "Remove Short mark") cannot be one static `as`: it is fixed up here, after
 * `build`, against the same fact (`selectedSection.reel`) the command's own label reads.
 */
export function buildPhoneSectionMenu(ctx: CommandContext): BuiltContextMenu {
  const reel = ctx.editor?.selectedSection?.reel === true
  const items = build(SECTION, { commands: resolveCommands(ctx), ctx, screen: 'document', locals: [] }, 'section/').map(
    (item) =>
      item.kind === 'action' && item.id === 'edit.toggleReel'
        ? { ...item, label: reel ? 'Remove Short mark' : 'Mark as a Short' }
        : item,
  )
  return {
    label: 'Section',
    items,
  }
}

/** Format ▸ Arabic (§6.6): the registry's own `edit.arabic.*` rows, the desk's Edit ▸ Arabic. */
export function buildPhoneFormatArabic(ctx: CommandContext): BuiltContextMenu {
  return {
    label: 'Arabic',
    items: build([{ prefix: 'edit.arabic.' }], { commands: resolveCommands(ctx), ctx, screen: 'document', locals: [] }, 'arabic/'),
  }
}
