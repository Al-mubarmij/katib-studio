/**
 * THE COMMAND PALETTE ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mock 81): the
 * desk's palette (`CommandPalette.tsx`) as the phone's window sheet, on the same registry and
 * the same search.
 *
 *  · The bar is the field ("Type a command…", 36px in the 48px bar, the magnifier before it),
 *    with "Cancel" last; the keyboard comes up with it.
 *  · The results: 48px rows in cards, each card under its menu path as a heading (FILE > EXPORT),
 *    no keys printed. A command that cannot run now is left out, as on the desk; so is one a
 *    phone has no use for, which no phone More offers either (the phone design's 1.6): Back up
 *    now, Show navigator, the editor widths, the layouts, Hide panels, Close and Back.
 *  · A tap runs the row's command and closes the palette.
 *
 * On a phone the field is a plain search field over a list of buttons, iOS's own search over a
 * list: there are no arrows to walk a list with, so the desk's combobox, whose active row the
 * arrows move, is not drawn here.
 *
 * Its own chunk, fetched only when a phone opens the palette.
 *
 * Precedent: `reference/patterns/a-window-on-a-phone.md`, with
 * `reference/patterns/search-on-a-phone.md` and `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { useEffect, useMemo, useRef, useState } from 'react'
import { fieldDir } from '@katib/ui'
import { SearchIcon } from '@/shared/icons'
import { Sheet } from '@/shared/phone/Sheet'
import { CANCEL_LABEL } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { buildCommandGroups } from './CommandPalette'
import type { CommandContext } from './commands'

/** The commands no phone More offers (the phone design's 1.6), left out here too. */
const LEFT_OUT_ON_A_PHONE: readonly string[] = [
  'file.backupNow',
  'view.toggleSections',
  'view.defaultLayout',
  'view.hidePanels',
  'view.saveLayout',
  'view.restoreLayout',
  'file.close',
  'view.back',
]
const LEFT_OUT_PREFIXES: readonly string[] = ['view.width.']

const leftOut = (id: string) => LEFT_OUT_ON_A_PHONE.includes(id) || LEFT_OUT_PREFIXES.some((prefix) => id.startsWith(prefix))

export default function PhoneCommandPalette({ ctx, onClose }: { ctx: CommandContext; onClose: () => void }) {
  const [query, setQuery] = useState('')
  // The keyboard comes up with the palette: the field takes it once the sheet has placed its own.
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => field.current?.focus(), [])
  const groups = useMemo(
    () =>
      buildCommandGroups(ctx, query)
        .map((group) => ({ ...group, rows: group.rows.filter((row) => !leftOut(row.command.id)) }))
        .filter((group) => group.rows.length > 0),
    [ctx, query],
  )
  return (
    <Sheet
      open
      kind="window"
      title="Command palette"
      onClose={onClose}
      close={null}
      barContent={
        <div className="phone-search__field phone-palette__field">
          <span className="phone-search__glyph" aria-hidden="true">
            <SearchIcon size={17} />
          </span>
          <input
            ref={field}
            className="phone-search__input"
            type="search"
            aria-label="Command palette"
            placeholder="Type a command…"
            enterKeyHint="search"
            autoComplete="off"
            value={query}
            {...fieldDir(query)}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      }
      barEnd={
        <button type="button" className="phone-sheet__word" onClick={onClose}>
          {CANCEL_LABEL}
        </button>
      }
      className="phone-window phone-window--palette"
    >
      {groups.length === 0 ? (
        <p className="phone-window__empty">No matching commands</p>
      ) : (
        groups.map((group) => (
          <ListGroup key={group.path} heading={group.path}>
            {group.rows.map((row) => (
              <ListRow
                key={row.command.id}
                title={row.label}
                onPress={() => {
                  onClose()
                  row.command.run(ctx)
                }}
              />
            ))}
          </ListGroup>
        ))
      )}
    </Sheet>
  )
}
