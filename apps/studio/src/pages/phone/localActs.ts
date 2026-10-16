/**
 * A PHONE SCREEN'S OWN ACTS, BY ID (ADR 0247 point 2; the phone design's §1.6): a row of a More
 * whose object is the screen's own and has no registry command ("Sign in…" in the Library,
 * "Empty trash" in the Trash, the project's "Rename…"). The screen builds the row and hands it in
 * under one of these ids; `app/phoneMenus.ts` places it where its table says, and leaves out a
 * row the screen does not hand in. The ids live on this side of the layering line (ADR 0002), so
 * the screens that build the rows can name them.
 */
import type { MenuBarAction, MenuBarItem } from '@/pages/editor/MenuBar'

export const LOCAL_ACTS = {
  /** The project's "Hand off", dimmed with its reason where the type has no hand-off: the
   *  first row of the project's More (Part 5). */
  handOff: 'phone.handOff',
  /** The Library, signed out: "Sign in…" (§1.6; HIG, "Delay sign-in"). */
  signIn: 'phone.signIn',
  /** The project's "Rename…": its title becomes a field in the bar (Part 5). */
  rename: 'phone.rename',
  /** The project's "Move to trash" for a writer's own project; a shared project's owner has the
   *  registry's `file.trashProject`, and the screen hands in only one of the two. */
  trash: 'phone.trash',
  /** The Trash's "Empty trash" (§4.2). */
  emptyTrash: 'phone.emptyTrash',
  /** The document's "Request edit access", for a viewer or a commenter (§6.9, group 0; S-16). */
  askToEdit: 'phone.askToEdit',
  /** The document's "Comments", its count trailing (§6.9, group 2). */
  comments: 'phone.comments',
  /** The document's "Word count" (§6.9, group 2). */
  wordCount: 'phone.wordCount',
  redo: 'phone.redo',
  /** The document's "Reading View", or "Edit" while in it (§6.9, group 3). */
  readingView: 'phone.readingView',
  /** View options' "Show Word Count" (§6.9). */
  showWordCount: 'phone.showWordCount',
} as const

/** The project screen's Add menu's "Add a material" ▸, whose rows the editor page holds and
 *  runs itself (a file is chosen before anything shows). */
export const ADD_MATERIAL_ROW = 'phone-add/material'

/** The acts a screen hands in, each a row already built by the screen. */
export type LocalActs = readonly MenuBarAction[]

/** The Library's menus on a phone: its More, the Trash's More, and its create button's New
 *  menu (§4.1, §4.2). */
export type LibraryMenu = 'library' | 'trash' | 'new'

/** What builds one of them from the registry as it opens, with the screen's own acts; the
 *  shell's, since only the shell holds the command context. */
export type LibraryMenus = (menu: LibraryMenu, locals?: LocalActs) => MenuBarItem[]
