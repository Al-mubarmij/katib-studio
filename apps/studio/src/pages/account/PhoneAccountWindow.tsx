/**
 * THE ACCOUNT ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mock 79): the desk's
 * Account window (`AccountWindow.tsx`) as the phone's window sheet, on the same state, acts and
 * forms (`useAccountSettings`).
 *
 *  · The bar: "Account" and the close glyph. Grouped rows that push their pages, as iOS
 *    Settings' Apple Account screen does: under "Profile", "Full name" (the name trailing) and
 *    "Email address" (the address trailing); "Notifications" (the choice trailing); "Export
 *    account data", an act row; "Delete account", in red.
 *  · FULL NAME: its field, and "Save" last in the bar; a saved name comes back to the list with
 *    the desk's notice.
 *  · EMAIL ADDRESS: the desk's change of address from its first form, its code and its end.
 *  · NOTIFICATIONS: "All comments", "Comments for you", "None", a checked list, each with its
 *    desk sentence as line 2, saved the moment one is picked.
 *  · DELETE ACCOUNT: the desk's words, the list of the person's projects, the typed phrase and
 *    the last button; Back instead of Cancel.
 *  · Opened at Notifications (a comment email's foot), it opens on that page.
 *
 * Its own chunk, fetched only when a phone opens the window.
 *
 * Precedent: `reference/patterns/a-window-on-a-phone.md`, with `reference/patterns/account-settings.md`,
 * `reference/patterns/notification-settings.md` and `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { useEffect, useRef } from 'react'
import { Sheet } from '@/shared/phone/Sheet'
import { OptionList } from '@/shared/phone/controls'
import { backTo } from '@/shared/phone/phoneWords'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import { usePushedPage } from '@/shared/windowPages'
import {
  DeleteConfirmation,
  EmailChange,
  ExportProblem,
  NameField,
  NOTIFICATION_CHOICES,
  NotificationsProblem,
  useAccountSettings,
} from './AccountWindow'

const TITLE = 'Account'

const PAGES = { name: 'Full name', email: 'Email address', notifications: 'Notifications', delete: 'Delete account' } as const
type PageId = keyof typeof PAGES

export default function PhoneAccountWindow({ onClose, section }: { onClose: () => void; section: 'notifications' | null }) {
  const a = useAccountSettings({ open: true, onClose, section })
  const { page, push, pop } = usePushedPage<PageId>()
  const rows = useRef(new Map<PageId, HTMLLIElement>())
  const nameForm = useRef<HTMLFormElement>(null)
  const rowRef = (id: PageId) => (row: HTMLLIElement | null) => {
    if (row) rows.current.set(id, row)
  }
  const pushFrom = (id: PageId) => push(id, rows.current.get(id)?.querySelector('button'))

  // Opened at Notifications (a comment email's foot): that page, over the list.
  useEffect(() => {
    if (section === 'notifications') push('notifications')
  }, [section, push])

  // A saved name ends its form: the page goes back to the list, as iOS's name page does.
  const editing = a?.editingProfile ?? false
  const wasEditing = useRef(false)
  useEffect(() => {
    if (wasEditing.current && !editing && page === 'name') pop()
    wasEditing.current = editing
  }, [editing, page, pop])

  if (!a) return null
  const { person, choice } = a

  // Leaving a page closes its form, as the desk's Cancel does.
  const back = () => {
    if (page === 'name') a.setEditingProfile(false)
    if (page === 'email') a.setEmailPhase({ kind: 'view' })
    if (page === 'delete') a.cancelDelete()
    pop()
  }

  return (
    <Sheet
      open
      kind="window"
      title={page ? PAGES[page] : TITLE}
      onClose={onClose}
      back={page ? { accessibleName: backTo(TITLE), onBack: back } : undefined}
      act={page === 'name' ? { label: 'Save', onAct: () => nameForm.current?.requestSubmit(), disabled: a.savingName } : undefined}
      className="phone-window phone-window--account"
    >
      {/* The list stays under a pushed page, so Back gives the keyboard to its row again. */}
      <div className="phone-window__list" hidden={page !== null}>
          <ListGroup heading="Profile">
            <ListRow
              title="Full name"
              value={person.name}
              chevron
              rowRef={rowRef('name')}
              onPress={() => {
                a.openProfile()
                pushFrom('name')
              }}
            />
            <ListRow
              title="Email address"
              value={person.email}
              chevron
              rowRef={rowRef('email')}
              onPress={() => {
                a.startAddressChange()
                pushFrom('email')
              }}
            />
          </ListGroup>
          <ListGroup>
            <ListRow
              title="Notifications"
              value={NOTIFICATION_CHOICES.find((option) => option.id === choice)?.label}
              chevron
              rowRef={rowRef('notifications')}
              onPress={() => pushFrom('notifications')}
            />
          </ListGroup>
          {a.storageUsed !== null ? (
            <ListGroup>
              <ListRow title="Storage used" value={a.storageUsed} />
            </ListGroup>
          ) : null}
          <ListGroup footer={a.exportFailed ? <ExportProblem a={a} /> : undefined}>
            <ListRow title="Export account data" tone="act" onPress={() => void a.startExport()} />
          </ListGroup>
          <ListGroup>
            <ListRow
              title="Delete account"
              tone="destructive"
              rowRef={rowRef('delete')}
              onPress={() => {
                a.setDeleteOpen(true)
                pushFrom('delete')
              }}
            />
          </ListGroup>
      </div>

      {page === 'name' ? (
        <form ref={nameForm} className="phone-window__form" noValidate onSubmit={(event) => void a.saveProfile(event)}>
          <NameField a={a} />
        </form>
      ) : null}

      {page === 'email' ? (
        <div className="phone-window__form">
          <EmailChange a={a} />
        </div>
      ) : null}

      {page === 'notifications' ? (
        <div ref={a.refs.choicesRef}>
          <OptionList
            className="phone-window__first"
            legend="Comments"
            options={NOTIFICATION_CHOICES}
            value={choice}
            onChoose={(id) => void a.choose(id as (typeof NOTIFICATION_CHOICES)[number]['id'])}
          />
          <div className="phone-window__form">
            <NotificationsProblem a={a} />
          </div>
        </div>
      ) : null}

      {page === 'delete' ? (
        <div className="phone-window__form">
          <DeleteConfirmation a={a} />
        </div>
      ) : null}
    </Sheet>
  )
}
