/** WHAT OF THE FOLDERS IS UP OVER THE PAGE, as one id (`TypeActs.over`): a window, or a row's own menu where it
 *  was asked for. */
export type Asked =
  /** A name for a folder, with this page in it. */
  | { kind: 'new'; id?: string }
  /** The folder this page goes to. */
  | { kind: 'move'; id: string }
  /** Another name, for a folder or a page that is not open. */
  | { kind: 'name'; id: string; folder?: true }
  /** A row's menu, and what can be added in a folder. On a phone it hangs from the row. */
  | { kind: 'menu' | 'add'; id: string; folder?: true; x: number; y: number }

const FOLDERS = 'folders:'
export const ask = (asked: Asked): string => FOLDERS + JSON.stringify(asked)
export const askedOf = (over: string | null | undefined): Asked | null => (over?.startsWith(FOLDERS) ? (JSON.parse(over.slice(FOLDERS.length)) as Asked) : null)
