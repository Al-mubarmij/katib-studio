/**
 * ACCOUNT (S-4; rebuilt from its pattern records by ADR 0237 C-2) — the person's account
 * settings, one `StudioWindow` titled "Account", opened from the account menu's "Manage
 * account" and, at its Notifications section, from the foot of every comment email
 * (`?notifications`, `useAccountState.ts`). Its sections, in the C-2 brief's order:
 *
 *   · Profile: the name, and "Update profile", which opens its form in place ("Update
 *     profile", "Full name", "Save", "Cancel"); Save says "Your profile has been updated." in
 *     the studio's one-line notice, and an empty name says "Enter your full name".
 *   · Email address: the address, and "Change email address": "Enter your new email address"
 *     with its field and "Continue", which sends a code to the new address (the email OTP
 *     plugin's own change of address, `apps/share/src/auth.ts`) and shows the code step
 *     (`EmailCodeStep.tsx`); the right code shows "You’ve changed your email address". One
 *     Login's check before the change (its row 14, a password) is left out: the studio has no
 *     password.
 *   · Notifications: "Comments", and its three choices, saved the moment one is picked and read
 *     from the server each time the window opens (the server's values stay `all`, `replies`,
 *     `none`); "Comments for you" carries the record's Differences line, "comments" standing in
 *     for "threads" (`vocabulary.test.ts` reserves "thread" for the Thread Format).
 *   · Storage used: what the projects the person owns hold on the account, of what they may
 *     ("12 MB of 1 GB"), read with their list each time the window opens (ACCT-7; ADR 0248
 *     point 9). The label and the shape are the ones Preferences ▸ Backups uses for the
 *     browser's own storage; nothing shows until the number has been read.
 *   · Export account data: "Start export" downloads one ZIP: every project the person owns
 *     as a `.ktb` the studio reads back, and the account's rows as `account.json` (ACCT-8;
 *     `accountExport.ts`), through the studio's one download helper (`shared/download.ts`).
 *   · Delete account: "Delete account" opens the confirmation in place; the phrase typed
 *     unlocks the last button. "This will permanently delete:" leads the list of the shared
 *     projects the person owns, only when there are any. When some of them have other people in
 *     them, the confirmation is Notion's instead (S-12,
 *     `deleting-an-account-that-owns-shared-items.md`, with its Differences): "Delete your
 *     entire account permanently?", its sentence, the name of each such project, the typed
 *     phrase, "Permanently delete account and [number] projects" and Cancel. Every project the
 *     person owns goes with the account, for everyone in it (the server, `apps/share`'s
 *     `releaseProjectsBeforeAccountDeletion`), so the sentence says all of them go, the
 *     number counts all of them (ACCT-8), and the button stays locked until the person's
 *     list has been read, and says the service's problem when it could not be. Once the
 *     account is gone this browser leaves it as it does at Sign out (`account.deleted`):
 *     nothing of the person's projects stays here, in this tab or another.
 *
 * A failure that is the service's, not the person's (a name, a new address, a notification
 * choice or an export the server could not take, the list of the person's projects, and the
 * account itself when its deletion fails) shows
 * `a-problem-with-the-service.md`'s two elements where the failed action is (`ServiceProblem`,
 * `FailedLine`'s pair, in `shared/NoticeToast.tsx`), `aria-describedby` linking it to the control
 * the way every other error here is. The person's own mistakes keep
 * their own records' words (an empty field, an address already in use).
 *
 * Focus follows each form: the field takes the caret when its form opens, and the control that
 * opened it takes it back when Cancel closes it, so the keyboard never falls to <body> out of
 * an open dialog (ADR 0236, row T1).
 *
 * ON A PHONE (ADR 0247 point 3; the phone design's Part 8, mock 79) the window is its own module,
 * fetched only there (`PhoneAccountWindow.tsx`): grouped rows that push their pages, on the same
 * state and acts (`useAccountSettings`) and the same forms (the components below).
 *
 * Every endpoint call is a dynamic `import()` of `@/features/account/accountClient` (and of
 * `@/features/sharing/sharingClient` for the owned projects), the on-demand idiom of ADR 0188.
 *
 * Precedent: account settings of Clerk, GOV.UK One Login and GitHub, the comment
 * notification settings of Google Docs, and GOV.UK's own words for a service-side failure,
 * copied from
 * `docs/studio/reference/patterns/account-settings.md`,
 * `docs/studio/reference/patterns/notification-settings.md`,
 * `docs/studio/reference/patterns/a-problem-with-the-service.md`, for the change of
 * address's code, `docs/studio/reference/patterns/sign-in-with-an-emailed-code.md`, and, for an
 * account that owns projects others are in, Notion's account deletion, copied from
 * `docs/studio/reference/patterns/deleting-an-account-that-owns-shared-items.md` (ADR 0237).
 */
import { lazy, Suspense, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { autoDir, fieldDir } from '@katib/ui'
import { StudioWindow } from '@/shared/StudioWindow'
import { useCompactShell } from '@/shared/useCompactShell'
import { useStudio } from '@/features/session/StudioProvider'
import { infoNotice } from '@/features/session/notice'
import { downloadBytes } from '@/shared/download'
import { useAccountContext } from '@/features/account/react/AccountContext'
import type { ActionOutcome, CommentEmails } from '@/features/account/accountClient'
import type { StorageOnTheAccount } from '@katib/core/sharedProject/limits'
import type { SharedProjectListing } from '@/features/sharing/sharingClient'
import { approxGB } from '@/shared/persistence/storagePersistence'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { ServiceProblem } from '@/shared/NoticeToast'
import { EmailCodeStep } from './EmailCodeStep'
import { submitOnEnter } from './submitOnEnter'

export interface AccountWindowProps {
  open: boolean
  onClose: () => void
  /** Opened at the Notifications section (a comment email's foot), or at the top. */
  section?: 'notifications' | null
}

/** Where the change of address stands (`account-settings.md` step 3). */
type EmailPhase = { kind: 'view' } | { kind: 'new-address' } | { kind: 'code'; newEmail: string } | { kind: 'changed'; newEmail: string }

/** 'service' is `a-problem-with-the-service.md`: any refusal that is not the address's own
 *  format or already in use. */
type NewAddressError = 'empty' | 'format' | 'same' | 'service'

/** The phrase the person types to confirm (`account-settings.md` row 31). */
const CONFIRM_PHRASE = 'Delete account'

/** Something with text either side of an `@`, and no space: an address to send a code to. */
function looksLikeAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@]+$/.test(value.trim())
}

/**
 * The account window's state and its acts (the head comment's sections): the desk's window and
 * the phone's pages draw from the same one. Null while no one is signed in.
 */
/** "12 MB of 1 GB": what is held of what may be, each rounded as Preferences rounds the
 *  browser's own storage. */
export function storageUsedWords({ usage, limit }: StorageOnTheAccount): string {
  return `${approxGB(usage)} of ${approxGB(limit)}`
}

export function useAccountSettings({ open, onClose, section = null }: AccountWindowProps, failedClass = 'is-error') {
  const account = useAccountContext()
  const { showNotice } = useStudio()
  const { materialFiles } = useStudioStorage()
  const person = account.status.kind === 'signed-in' ? account.status.person : null

  // Profile.
  const [editingProfile, setEditingProfile] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [nameMissing, setNameMissing] = useState(false)
  const [nameFailed, setNameFailed] = useState(false)
  const [savingName, setSavingName] = useState(false)
  // Email address.
  const [emailPhase, setEmailPhase] = useState<EmailPhase>({ kind: 'view' })
  const [newEmail, setNewEmail] = useState('')
  const [newEmailError, setNewEmailError] = useState<NewAddressError | null>(null)
  const [sendingCode, setSendingCode] = useState(false)
  // Notifications.
  const [choice, setChoice] = useState<CommentEmails | null>(null)
  const [notificationsFailed, setNotificationsFailed] = useState(false)
  // Export account data.
  const [exportFailed, setExportFailed] = useState(false)
  // Delete account.
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteFailed, setDeleteFailed] = useState(false)
  // The shared projects the person owns: `null` while their list is being read, `'failed'`
  // when it could not be.
  const [owned, setOwned] = useState<readonly SharedProjectListing[] | 'failed' | null>(null)
  // Room on the account (ACCT-7), read with the list.
  const [room, setRoom] = useState<StorageOnTheAccount | null>(null)

  const nameFieldId = useId()
  const nameErrorId = useId()
  const newEmailFieldId = useId()
  const newEmailErrorId = useId()
  const notificationsErrorId = useId()
  const exportErrorId = useId()
  const confirmFieldId = useId()
  const deleteErrorId = useId()

  // Every reopen starts with every form closed.
  useEffect(() => {
    if (open) return
    setEditingProfile(false)
    setNameMissing(false)
    setNameFailed(false)
    setEmailPhase({ kind: 'view' })
    setNewEmail('')
    setNewEmailError(null)
    setNotificationsFailed(false)
    setExportFailed(false)
    setDeleteOpen(false)
    setConfirmation('')
    setDeleting(false)
    setDeleteFailed(false)
    setOwned(null)
    setRoom(null)
  }, [open])

  // The choice of comment emails, read from the server each time the window opens.
  useEffect(() => {
    if (!open) return
    let cancelled = false
    setChoice(null)
    void (async () => {
      const { fetchNotifications } = await import('@/features/account/accountClient')
      const read = await fetchNotifications()
      if (!cancelled && read !== null) setChoice(read)
    })()
    return () => {
      cancelled = true
    }
  }, [open])

  // Opened at the Notifications section: the current choice takes the caret once it has been
  // read, "which opens the same choice" (`notification-settings.md` step 2).
  const choicesRef = useRef<HTMLDivElement | null>(null)
  const choiceFocused = useRef(false)
  useEffect(() => {
    if (!open) {
      choiceFocused.current = false
      return
    }
    if (section !== 'notifications' || choice === null || choiceFocused.current) return
    choiceFocused.current = true
    choicesRef.current?.querySelector<HTMLInputElement>('input:checked')?.focus()
  }, [open, section, choice])

  // The shared projects the person owns, read each time the window opens, so the confirmation
  // can name the ones that go with the account before it is shown.
  useEffect(() => {
    if (!open) return
    let cancelled = false
    void (async () => {
      const { fetchMyList } = await import('@/features/sharing/sharingClient')
      const list = await fetchMyList()
      if (cancelled) return
      setOwned(list === null ? 'failed' : list.projects.filter((project) => project.role === 'owner'))
      setRoom(list?.storage ?? null)
    })()
    return () => {
      cancelled = true
    }
  }, [open])

  // Focus follows each form, the sign-in window's rule (ADR 0236, row T1): the field takes the
  // caret as its form opens, and Cancel gives it back to the control that opened the form. The
  // pressed control leaves the page either way, and without this the keyboard would fall to
  // <body>, out of an open dialog.
  const nameFieldRef = useRef<HTMLInputElement | null>(null)
  const updateProfileRef = useRef<HTMLButtonElement | null>(null)
  const profileShown = useRef(false)
  useEffect(() => {
    if (editingProfile) nameFieldRef.current?.focus()
    else if (profileShown.current) updateProfileRef.current?.focus()
    profileShown.current = editingProfile
  }, [editingProfile])
  // The change of address: its field as its form opens (and again after "Edit email
  // address"), and its confirmation's heading once the code was right, since the code step
  // that held the caret has left the page.
  const newEmailFieldRef = useRef<HTMLInputElement | null>(null)
  const changedRef = useRef<HTMLHeadingElement | null>(null)
  useEffect(() => {
    if (emailPhase.kind === 'new-address') newEmailFieldRef.current?.focus()
    else if (emailPhase.kind === 'changed') changedRef.current?.focus()
  }, [emailPhase.kind])
  const confirmFieldRef = useRef<HTMLInputElement | null>(null)
  const deleteButtonRef = useRef<HTMLButtonElement | null>(null)
  const deleteShown = useRef(false)
  useEffect(() => {
    if (deleteOpen) confirmFieldRef.current?.focus()
    else if (deleteShown.current) deleteButtonRef.current?.focus()
    deleteShown.current = deleteOpen
  }, [deleteOpen])

  if (!person) return null

  const openProfile = () => {
    setDraftName(person.name)
    setNameMissing(false)
    setNameFailed(false)
    setEditingProfile(true)
  }

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (savingName) return
    const trimmed = draftName.trim()
    if (trimmed === '') {
      setNameMissing(true)
      nameFieldRef.current?.focus()
      return
    }
    setSavingName(true)
    setNameMissing(false)
    setNameFailed(false)
    const { updateName } = await import('@/features/account/accountClient')
    const outcome = await updateName(trimmed)
    setSavingName(false)
    if (outcome.ok) {
      account.refresh()
      setEditingProfile(false)
      showNotice(infoNotice('Your profile has been updated.'))
    } else {
      setNameFailed(true)
      nameFieldRef.current?.focus()
    }
  }

  const requestCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (sendingCode) return
    const trimmed = newEmail.trim()
    const error: NewAddressError | null =
      trimmed === ''
        ? 'empty'
        : !looksLikeAddress(trimmed)
          ? 'format'
          : trimmed.toLowerCase() === person.email.toLowerCase()
            ? 'same'
            : null
    if (error) {
      setNewEmailError(error)
      newEmailFieldRef.current?.focus()
      return
    }
    setSendingCode(true)
    setNewEmailError(null)
    const { requestEmailChange } = await import('@/features/account/accountClient')
    const outcome = await requestEmailChange(trimmed)
    setSendingCode(false)
    if (outcome.ok) {
      setEmailPhase({ kind: 'code', newEmail: trimmed })
      return
    }
    if (outcome.refusal === 'invalid-email') setNewEmailError('format')
    else if (outcome.refusal === 'same-email') setNewEmailError('same')
    else setNewEmailError('service')
    newEmailFieldRef.current?.focus()
  }

  const checkChangeCode = async (address: string, code: string): Promise<ActionOutcome> => {
    const { changeEmail } = await import('@/features/account/accountClient')
    const outcome = await changeEmail(address, code)
    if (!outcome.ok) return outcome
    account.refresh()
    setEmailPhase({ kind: 'changed', newEmail: address })
    return outcome
  }

  const resendChangeCode = async (address: string): Promise<ActionOutcome> => {
    const { requestEmailChange } = await import('@/features/account/accountClient')
    return requestEmailChange(address)
  }

  const choose = async (next: CommentEmails) => {
    const before = choice
    setChoice(next)
    setNotificationsFailed(false)
    const { saveNotifications } = await import('@/features/account/accountClient')
    const outcome = await saveNotifications(next)
    if (!outcome.ok) {
      setChoice(before)
      setNotificationsFailed(true)
    }
  }

  const startExport = async () => {
    setExportFailed(false)
    try {
      const [{ exportAccountData }, { ACCOUNT_EXPORT_FILENAME, buildAccountExport }] = await Promise.all([
        import('@/features/account/accountClient'),
        import('./accountExport'),
      ])
      const data = await exportAccountData()
      const bytes = await buildAccountExport(data, materialFiles, new Date().toISOString())
      downloadBytes({ filename: ACCOUNT_EXPORT_FILENAME, mime: 'application/zip', bytes })
    } catch {
      setExportFailed(true)
    }
  }

  const confirmed = confirmation.trim() === CONFIRM_PHRASE
  const ownedRead = owned !== null && owned !== 'failed'
  const ownedList = ownedRead ? owned : []
  // The projects others are in, which go with the account for everyone in them.
  const withOthers = ownedList.filter((project) => project.members > 1)
  const listFailed = owned === 'failed'
  const problemShown = deleteFailed || listFailed

  const deleteAccount = async () => {
    if (deleting || !confirmed || !ownedRead || !person) return
    setDeleting(true)
    setDeleteFailed(false)
    const { deleteAccount: doDelete } = await import('@/features/account/accountClient')
    const outcome = await doDelete()
    setDeleting(false)
    if (outcome.ok) {
      // The one way out of an account on this device, Sign out's (ACCT-4): the shell takes
      // everything of the person's projects off it, and this browser's other tabs follow.
      await account.deleted()
      onClose()
    } else {
      setDeleteFailed(true)
      confirmFieldRef.current?.focus()
    }
  }

  const cancelDelete = () => {
    setDeleteOpen(false)
    setConfirmation('')
    setDeleteFailed(false)
  }

  /** The change of address, from its first form (the phone's Email address page opens here). */
  const startAddressChange = () => {
    setNewEmail('')
    setNewEmailError(null)
    setEmailPhase({ kind: 'new-address' })
  }

  return {
    /** The class a failed act's line takes: a window's `is-error`, a phone screen's `phone-failed`. */
    failedClass,
    person,
    editingProfile,
    setEditingProfile,
    draftName,
    setDraftName,
    nameMissing,
    nameFailed,
    savingName,
    emailPhase,
    setEmailPhase,
    newEmail,
    setNewEmail,
    newEmailError,
    sendingCode,
    choice,
    notificationsFailed,
    exportFailed,
    deleteOpen,
    setDeleteOpen,
    confirmation,
    setConfirmation,
    deleting,
    ids: {
      nameFieldId,
      nameErrorId,
      newEmailFieldId,
      newEmailErrorId,
      notificationsErrorId,
      exportErrorId,
      confirmFieldId,
      deleteErrorId,
    },
    refs: { choicesRef, nameFieldRef, updateProfileRef, newEmailFieldRef, changedRef, confirmFieldRef, deleteButtonRef },
    openProfile,
    saveProfile,
    requestCode,
    checkChangeCode,
    resendChangeCode,
    startAddressChange,
    choose,
    startExport,
    confirmed,
    ownedRead,
    ownedList,
    withOthers,
    problemShown,
    storageUsed: room ? storageUsedWords(room) : null,
    deleteAccount,
    cancelDelete,
  }
}

/** The account's state and acts, as both forms draw them. */
export type AccountSettings = NonNullable<ReturnType<typeof useAccountSettings>>


/** The profile form's field ("Full name") and its errors. */
export function NameField({ a }: { a: AccountSettings }) {
  const { draftName, setDraftName, nameMissing, nameFailed, ids, refs } = a
  return (
    <div className="acct-group">
      <label className="w-label" htmlFor={ids.nameFieldId}>
        Full name
      </label>
      <input
        ref={refs.nameFieldRef}
        id={ids.nameFieldId}
        className="ed-input ed-input--well acct-field"
        type="text"
        {...fieldDir(draftName)}
        autoComplete="name"
        value={draftName}
        aria-describedby={nameMissing || nameFailed ? ids.nameErrorId : undefined}
        onChange={(event) => setDraftName(event.target.value)}
        onKeyDown={submitOnEnter}
      />
      {nameFailed ? (
        <ServiceProblem id={ids.nameErrorId} className={a.failedClass} />
      ) : (
        nameMissing && (
          <p id={ids.nameErrorId} className="w-note w-note--loud is-error" role="alert">
            Enter your full name
          </p>
        )
      )}
    </div>
  )
}

/** The change of address after its first form: the new address's form, its code, its end. */
export function EmailChange({ a }: { a: AccountSettings }) {
  const { emailPhase, setEmailPhase, newEmail, setNewEmail, newEmailError, ids, refs } = a
  if (emailPhase.kind === 'new-address') {
    return (
      <form noValidate onSubmit={(event) => void a.requestCode(event)}>
        <h3 className="w-view-title acct-heading">Enter your new email address</h3>
        <div className="acct-group">
          <label className="w-label" htmlFor={ids.newEmailFieldId}>
            Email address
          </label>
          <input
            ref={refs.newEmailFieldRef}
            id={ids.newEmailFieldId}
            className="ed-input ed-input--well acct-field"
            type="email"
            autoComplete="email"
            value={newEmail}
            aria-describedby={newEmailError ? ids.newEmailErrorId : undefined}
            onChange={(event) => setNewEmail(event.target.value)}
            onKeyDown={submitOnEnter}
          />
          {newEmailError === 'service' ? (
            <ServiceProblem id={ids.newEmailErrorId} className={a.failedClass} />
          ) : (
            newEmailError && (
              <p id={ids.newEmailErrorId} className="w-note w-note--loud is-error" role="alert">
                {newEmailError === 'empty'
                  ? 'Enter your email address'
                  : newEmailError === 'format'
                    ? 'Enter an email address in the correct format, like name@example.com'
                    : 'You are already using that email address. Enter a different email address.'}
              </p>
            )
          )}
        </div>
        <button type="submit" className="ed-control ed-control--primary acct-wide">
          Continue
        </button>
      </form>
    )
  }
  if (emailPhase.kind === 'code') {
    return (
      <EmailCodeStep
        email={emailPhase.newEmail}
        check={(code) => a.checkChangeCode(emailPhase.newEmail, code)}
        resend={() => a.resendChangeCode(emailPhase.newEmail)}
        onEdit={() => setEmailPhase({ kind: 'new-address' })}
      />
    )
  }
  if (emailPhase.kind === 'changed') {
    return (
      <div className="acct-group">
        <h3 ref={refs.changedRef} tabIndex={-1} className="w-view-title acct-heading">
          You’ve changed your email address
        </h3>
        <p className="w-note">Your email address has been changed to {emailPhase.newEmail}</p>
      </div>
    )
  }
  return null
}

/** The comment emails' three choices, each with its sentence. */
export const NOTIFICATION_CHOICES = [
  { id: 'all', label: 'All comments', help: 'You\'ll be notified about all new comments.' },
  { id: 'replies', label: 'Comments for you', help: 'You\'ll be notified about @mentions and comments involving you.' },
  { id: 'none', label: 'None', help: 'Never receive emails about comments.' },
] as const satisfies readonly { id: CommentEmails; label: string; help: string }[]

/** A notification choice or an export the service could not take. */
export function NotificationsProblem({ a }: { a: AccountSettings }) {
  return a.notificationsFailed ? <ServiceProblem id={a.ids.notificationsErrorId} className={a.failedClass} /> : null
}
export function ExportProblem({ a }: { a: AccountSettings }) {
  return a.exportFailed ? <ServiceProblem id={a.ids.exportErrorId} className={a.failedClass} /> : null
}

/**
 * The confirmation of Delete account, in its two forms (the head comment's last section): its
 * words, the list of the person's projects, the typed phrase and the last button; Cancel where
 * the desk opens it in place (a phone's page has Back instead).
 */
export function DeleteConfirmation({ a, onCancel }: { a: AccountSettings; onCancel?: () => void }) {
  const { confirmation, setConfirmation, deleting, confirmed, ownedRead, ownedList, withOthers, problemShown, ids, refs } = a
  const field = (
    <div className="acct-group">
      <label className="w-label" htmlFor={ids.confirmFieldId}>
        Confirmation
      </label>
      <input
        ref={refs.confirmFieldRef}
        id={ids.confirmFieldId}
        className="ed-input ed-input--well acct-field"
        type="text"
        autoComplete="off"
        placeholder="Delete account"
        value={confirmation}
        aria-describedby={problemShown ? ids.deleteErrorId : undefined}
        onChange={(event) => setConfirmation(event.target.value)}
      />
      {problemShown && <ServiceProblem id={ids.deleteErrorId} className={a.failedClass} />}
    </div>
  )
  const cancel = onCancel ? (
    <button type="button" className="ed-control" onClick={onCancel}>
      Cancel
    </button>
  ) : null
  if (withOthers.length > 0) {
    return (
      <div className="acct-delete-block">
        <h3 className="w-view-title acct-heading">Delete your entire account permanently?</h3>
        <p className="w-note">
          This action cannot be undone. This will permanently delete your entire account. All your projects will be deleted, and you will
          be removed from all shared projects.
        </p>
        <p className="w-note">These will be deleted for everyone in them:</p>
        <ul className="acct-list">
          {withOthers.map((project) => (
            <li key={project.id} className="w-value" {...autoDir(project.name)}>
              {project.name}
            </li>
          ))}
        </ul>
        <p className="w-note">Type "Delete account" below to continue.</p>
        {field}
        <div className="acct-actions">
          <button type="button" className="ed-control acct-delete" disabled={deleting || !confirmed} onClick={() => void a.deleteAccount()}>
            Permanently delete account and {ownedList.length === 1 ? '1 project' : `${ownedList.length} projects`}
          </button>
          {cancel}
        </div>
      </div>
    )
  }
  return (
    <div className="acct-delete-block">
      <h3 className="w-view-title acct-heading">Delete account</h3>
      <p className="w-note">Are you sure you want to delete your account?</p>
      {ownedList.length > 0 && (
        <>
          <p className="w-note">This will permanently delete:</p>
          <ul className="acct-list">
            {ownedList.map((project) => (
              <li key={project.id} className="w-value" {...autoDir(project.name)}>
                {project.name}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="w-note">This action is permanent and irreversible.</p>
      <p className="w-note">Type "Delete account" below to continue.</p>
      {field}
      <div className="acct-actions">
        <button type="button" className="ed-control acct-delete" disabled={deleting || !confirmed || !ownedRead} onClick={() => void a.deleteAccount()}>
          Delete account
        </button>
        {cancel}
      </div>
    </div>
  )
}

// The phone's form (the head comment), fetched only under 600px.
const PhoneAccountWindow = lazy(() => import('./PhoneAccountWindow'))

export function AccountWindow(props: AccountWindowProps) {
  const phone = useCompactShell()
  if (!phone) return <DeskAccountWindow {...props} />
  return props.open ? (
    <Suspense fallback={null}>
      <PhoneAccountWindow onClose={props.onClose} section={props.section ?? null} />
    </Suspense>
  ) : null
}

function DeskAccountWindow(props: AccountWindowProps) {
  const a = useAccountSettings(props)
  if (!a) return null
  const { person, editingProfile, setEditingProfile, emailPhase, choice, deleteOpen, setDeleteOpen, refs, ids } = a
  return (
    <StudioWindow open={props.open} title="Account" onClose={props.onClose} variant="account">
      <div className="acct-form">
        <section className="acct-section">
          <h3 className="w-view-title acct-heading">Profile</h3>
          {editingProfile ? (
            <form noValidate onSubmit={(event) => void a.saveProfile(event)}>
              <h4 className="w-label acct-heading">Update profile</h4>
              <NameField a={a} />
              <div className="acct-actions">
                <button type="submit" className="ed-control ed-control--primary">
                  Save
                </button>
                <button type="button" className="ed-control" onClick={() => setEditingProfile(false)}>
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <p className="w-value acct-value" {...autoDir(person.name)}>
                {person.name}
              </p>
              <button ref={refs.updateProfileRef} type="button" className="ed-control" onClick={a.openProfile}>
                Update profile
              </button>
            </>
          )}
        </section>

        <section className="acct-section">
          {emailPhase.kind === 'view' ? (
            <>
              <p className="w-label acct-heading">Email address</p>
              <p className="w-value acct-value">{person.email}</p>
              <button type="button" className="ed-link" onClick={a.startAddressChange}>
                Change email address
              </button>
            </>
          ) : (
            <EmailChange a={a} />
          )}
        </section>

        <section className="acct-section">
          <h3 className="w-view-title acct-heading">Notifications</h3>
          <fieldset className="pw-fieldset">
            <legend className="w-label pw-legend">Comments</legend>
            <div
              ref={refs.choicesRef}
              className="pw-choices"
              role="radiogroup"
              aria-label="Comments"
              aria-describedby={a.notificationsFailed ? ids.notificationsErrorId : undefined}
            >
              {NOTIFICATION_CHOICES.map((option) => (
                <label key={option.id} className="pw-choice-label">
                  <input
                    type="radio"
                    name="comment-emails"
                    value={option.id}
                    checked={choice === option.id}
                    disabled={choice === null}
                    onChange={() => void a.choose(option.id)}
                  />
                  <span className="pw-choice-text">
                    <span className="w-value pw-choice-name">{option.label}</span>
                    <span className="w-note pw-choice-blurb">{option.help}</span>
                  </span>
                </label>
              ))}
            </div>
            <NotificationsProblem a={a} />
          </fieldset>
        </section>

        {a.storageUsed !== null && (
          <section className="acct-section">
            <p className="w-label acct-heading">Storage used</p>
            <p className="w-value acct-value">{a.storageUsed}</p>
          </section>
        )}

        <section className="acct-section">
          <h3 className="w-view-title acct-heading">Export account data</h3>
          <button
            type="button"
            className="ed-control"
            aria-describedby={a.exportFailed ? ids.exportErrorId : undefined}
            onClick={() => void a.startExport()}
          >
            Start export
          </button>
          <ExportProblem a={a} />
        </section>

        <section className="acct-section">
          {deleteOpen ? (
            <DeleteConfirmation a={a} onCancel={a.cancelDelete} />
          ) : (
            <>
              <h3 className="w-view-title acct-heading">Delete account</h3>
              <button ref={refs.deleteButtonRef} type="button" className="ed-control" onClick={() => setDeleteOpen(true)}>
                Delete account
              </button>
            </>
          )}
        </section>
      </div>
    </StudioWindow>
  )
}
