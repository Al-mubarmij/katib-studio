/**
 * SHARE (S-5) — a `StudioWindow` variant, titled with the project's name, opened by the Share
 * button at the top right of the editor and by File ▸ Share…. Four parts, in Google Docs' own
 * order: "Add people by email" (the addresses, a role for them, "Notify people" with a note,
 * Send); "People with access" (the owner marked Owner, each other person with a role menu that
 * also holds "Remove access", each address still waiting for its first sign-in marked
 * "Invited"); "General access" (Restricted, or anyone with the link at a role); "Copy link".
 * Requests for access, when there are any, wait behind a banner at the top with Review (S-16),
 * which shows each one: who asked, their note, a role, Notify, Approve and Deny. A commenter or a
 * viewer sees the people and the link's access but changes neither, as in Docs; the owner and
 * every editor change both (`@katib/core/sharedProject`'s roles). The requests are read again
 * whenever the server says their number changed (`LiveChange` `requests`).
 *
 * Two views, as Docs' own dialog has them (ADR 0236, row T1). The first: the address field on
 * its own, the requests, the people and general access, and a footer with "Copy link" at the
 * start and "Done" at the end. The invite view, from the first character typed in the field
 * (Notion's own share field opens its invite view on typing, as the row's brief names it)
 * until the field is empty again, Cancel or Send: the field with a role beside it, "Notify
 * people", the note while Notify people is ticked, and a footer with Cancel and Send at the
 * end; the requests, the people and general access wait until it is over. The field is the
 * same element in both views, so the caret stays in it as the view changes, and goes back to
 * it after Cancel and after Send. A commenter or a viewer has no field: the people, the
 * link's access, and the first view's footer.
 *
 * The first act that needs the server (Send, a change to general access, Copy link) takes the
 * project there through the one mover (ACCT-2, `features/sharing/moveToAccount.ts`), the same
 * way a project made signed in goes to the account, and from then on the project IS the shared
 * one (S-12): the writer's own copy becomes this device's copy of the shared project
 * (`live.moveToAccount`), never a second project, and the page open in it becomes the
 * account's (`pageToAccount`). Nothing is said about it: the project simply becomes shared, as
 * a Google Doc does.
 *
 * The note is called a note, Docs' own word for what goes with a request for access: the
 * studio's word "message" is the campaign's Format (ADR 0158, `vocabulary.test.ts`).
 *
 * Members (S-8, S-16): the owner's role menu on another person also holds "Transfer ownership",
 * which sends the offer at once, as Docs' does; while one waits, "Cancel ownership transfer" on
 * the person it waits for, and "Transfer ownership" greyed on everyone else, as one transfer
 * waits at a time: its reason is the "Pending owner" in view on that person's row, since a
 * pop-up's option can carry no tooltip (ADR 0142). The person it waits for is marked "Pending owner", and when that
 * is the person here, the dialog opens with "Accept ownership?" at the top, which shows Accept
 * and Decline. Anyone but the owner in the project leaves it from their
 * own row, as Figma's share dialog has it (S-12, the pattern record `leaving-a-shared-item.md`):
 * their role opens its options, one of them "Leave", confirmed in place by "Remove my access"
 * (`useInlineConfirm`); it runs through `useSharedProjectActions.ts`, as the library's cards do.
 *
 * Every call to the server is a dynamic `import('@/features/sharing/sharingClient')`, the
 * account windows' idiom (ADR 0188). A call that fails says so in the dialog, under the control
 * it was made with: the address field's Send, a person's role, General access, Copy link
 * (`notices-that-pass.md` step 6, a failure in a dialog beside the field; ADR 0237 C-4).
 *
 * Precedent: Google Docs' share dialog, from `reference/patterns/the-share-dialog.md`; its
 * requests, from `reference/patterns/a-waiting-access-request.md`; its ownership transfer, from
 * `reference/patterns/transferring-ownership.md`; Leave, from
 * `reference/patterns/leaving-a-shared-item.md`; a failure to load, from
 * `reference/patterns/a-problem-with-the-service.md`; some pages and a last day, from
 * `reference/patterns/some-pages-until-a-day.md` (ADR 0237; ADR 0236 §1 points 2 and 9).
 */
import { useCallback, useEffect, useId, useRef, useState, type FormEvent, type RefObject } from 'react'
import type { Project } from '@katib/core'
import { autoDir, fieldDir } from '@katib/ui'
import { FailedLine, ServiceProblem } from '@/shared/NoticeToast'
import { StudioWindow } from '@/shared/StudioWindow'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { infoNotice } from '@/features/session/notice'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useCompactShell } from '@/shared/useCompactShell'
import { shownName } from '@/shared/shownName'
import { useInlineConfirm } from '@/shared/useInlineConfirm'
import { ChevronDownIcon } from '@/shared/icons'
import { PhoneField } from '@/shared/phone/controls'
import { useSharedProjectActions } from './useSharedProjectActions'
import { LimitsFields, LimitsLine, limitsStand, usePagesHere, WHOLE } from './limits'
import type {
  AccessRequest,
  Limits,
  LinkAccess,
  Outcome,
  PersonRole,
  ProjectPeople,
  ProjectPerson,
  ShareRole,
  WaitingAddress,
} from '@/features/sharing/sharingClient'
import { projectLink } from '@/features/sharing/projectLink'

const client = () => import('@/features/sharing/sharingClient')

/** Copy link's sentence when the browser refuses the clipboard, said under the button. */
const NOT_COPIED = 'The link could not be copied.'

const ROLE_LABELS: Record<PersonRole, string> = {
  owner: 'Owner',
  editor: 'Editor',
  commenter: 'Commenter',
  viewer: 'Viewer',
}

const SHARE_ROLES: readonly ShareRole[] = ['editor', 'commenter', 'viewer']

/** The role menu's last row, beside the three roles. */
const REMOVE = 'remove'

/** The owner's rows in another person's role menu (S-8): asking them to become the owner, or
 *  taking that request back while it waits for them. */
const TRANSFER = 'transfer'
const CANCEL_TRANSFER = 'cancel-transfer'

/** Which pages somebody has, and until when (C9-12): either opens the same two fields. */
const PAGES = 'pages'
const UNTIL = 'until'

/** The person's own row's option to give up their access (S-12). */
const LEAVE = 'leave'

/** Where a failed call is said: under the control it was made with (ADR 0237 C-4). */
type FailedAt = 'send' | 'offer' | 'access' | 'link' | 'limits' | `person:${string}` | `waiting:${string}` | `request:${string}`

export interface ShareWindowProps {
  open: boolean
  onClose: () => void
  /** The open project; `null` only in the library, where no Share reaches. */
  project: Project | null
  /** Addresses a comment just posted named after `@` that are not in the project (S-15,
   *  `features/sharing/askToShare.ts`): the window opens in its invite view with them in the
   *  field and Commenter as their role, the access Google Docs' ask gives. */
  invite?: readonly string[] | null
}

/** Somebody whose pages and last day are being changed: a member, or an address that was invited. */
type Whose = ProjectPerson | WaitingAddress

function RoleOptions() {
  return (
    <>
      {SHARE_ROLES.map((role) => (
        <option key={role} value={role}>
          {ROLE_LABELS[role]}
        </option>
      ))}
    </>
  )
}

/** Have they some pages, or a last day? */
const isLimited = ({ pages, untilDay }: Partial<Limits>) => Boolean(pages || untilDay)

/** May this person share it: its owner, and an editor of the whole of it, for good. */
const sharesWith = ({ role, people }: ProjectPeople, me: string | null) => role === 'owner' || (role === 'editor' && !people.some((row) => row.userId === me && isLimited(row)))

/** In a role menu, after the roles. */
function LimitOptions() {
  return (
    <>
      <option value={PAGES}>Some pages…</option>
      <option value={UNTIL}>Until…</option>
    </>
  )
}

export function ShareWindow({ open, onClose, project, invite = null }: ShareWindowProps) {
  const studio = useStudio()
  const { showNotice } = studio
  const account = useAccountContext()
  const isCompact = useCompactShell()
  const person = account.status.kind === 'signed-in' ? account.status.person : null
  const sharedId = project?.sharedId ?? null

  const [loaded, setLoaded] = useState<ProjectPeople | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [requests, setRequests] = useState<AccessRequest[]>([])
  const [requestRoles, setRequestRoles] = useState<Record<string, ShareRole>>({})
  /** Each request's Notify box, ticked unless the person answering unticks it (S-16). */
  const [requestNotify, setRequestNotify] = useState<Record<string, boolean>>({})
  /** Review pressed: the waiting requests are shown (S-16). */
  const [reviewing, setReviewing] = useState(false)
  /** Accept ownership? pressed: Accept and Decline are shown (S-16). */
  const [answeringOffer, setAnsweringOffer] = useState(false)
  const { live } = useStudioStorage()
  const [emails, setEmails] = useState('')
  const [role, setRole] = useState<ShareRole>('editor')
  const [notify, setNotify] = useState(true)
  /** What is being given with an invitation, or to `whose`. */
  const [limits, setLimits] = useState<Limits>(WHOLE)
  const [whose, setWhose] = useState<Whose | null>(null)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  /** The last call that failed: its sentence, said under the control it was made with. */
  const [failed, setFailed] = useState<{ at: FailedAt; why: string } | null>(null)
  const moving = useRef<Promise<{ id: string } | { failed: string }> | null>(null)
  const actions = useSharedProjectActions()
  const emailsId = useId()
  const roleId = useId()
  const noteId = useId()
  const accessId = useId()
  const peopleHeadingId = useId()
  const requestsHeadingId = useId()
  const emailsRef = useRef<HTMLInputElement | null>(null)
  const addForm = useRef<HTMLFormElement | null>(null)
  const formRef = useRef<HTMLDivElement | null>(null)

  const me = person?.id ?? null
  const here = usePagesHere(project, me)

  const load = useCallback(
    async (id: string) => {
      const { fetchPeople, fetchRequests } = await client()
      const people = await fetchPeople(id)
      setLoadFailed(people === null)
      setLoaded(people)
      setRequests(people && sharesWith(people, me) ? await fetchRequests(id) : [])
    },
    [me],
  )
  /** The invitation, or a person's limits, dropped: the dialog is back in its first view. */
  const backToFirst = useCallback(() => {
    setEmails('')
    setNote('')
    setRole('editor')
    setNotify(true)
    setLimits(WHOLE)
    setWhose(null)
    setFailed(null)
  }, [])

  useEffect(() => {
    if (!open) {
      backToFirst()
      setBusy(false)
      setReviewing(false)
      setAnsweringOffer(false)
      return
    }
    if (sharedId) void load(sharedId)
  }, [open, sharedId, load, backToFirst])
  // A request made or answered elsewhere while the dialog is open: the list is read again.
  useEffect(() => {
    if (!open || !sharedId) return
    return live.subscribe((change) => {
      if (change.kind === 'requests' && change.sharedId === sharedId) void load(sharedId)
    })
  }, [open, sharedId, live, load])
  // The ask to share (S-15): the invite view, with the addresses the comment named.
  useEffect(() => {
    if (!open || invite === null || invite.length === 0) return
    setEmails(invite.join(', '))
    setRole('commenter')
  }, [open, invite])

  // Before the first share there is nothing on the server to ask: the writer is its owner, alone.
  const view: ProjectPeople | null = sharedId
    ? loaded
    : person && project
      ? {
          name: project.title,
          role: 'owner',
          generalAccess: 'off',
          people: [{ userId: person.id, name: shownName(person), email: person.email, role: 'owner' }],
          waiting: [],
          transfer: null,
        }
      : null
  const mayShare = view !== null && sharesWith(view, me)
  const isOwner = view?.role === 'owner'
  const somebodyLimited = view !== null && [...view.people, ...view.waiting].some(({ pages }) => pages)
  const offeredToMe = sharedId !== null && person !== null && view?.transfer?.userId === person.id
  /** The invite view: someone is being added (the first non-space character in the field). */
  const inviting = mayShare && whose === null && emails.trim() !== ''
  /** The first view, with everybody in it: nobody is being added, and nobody's limits changed. */
  const everybody = !inviting && whose === null

  /** The project's id on the server, moving it there the first time. `null`: it could not be,
   *  and why is said at `at`, the control the call was made with. */
  const ensureShared = async (at: FailedAt): Promise<string | null> => {
    if (sharedId) return sharedId
    if (!project) return null
    if (!moving.current) {
      moving.current = (async () => {
        // The one mover (ACCT-2): the page open in the project becomes the account's as it
        // lands, with what was typed on it, so what is written next is shared as it is written.
        const outcome = await studio.moveToAccount(project.id)
        if (!outcome.ok) return { failed: outcome.message }
        return { id: outcome.sharedId }
      })().finally(() => {
        moving.current = null
      })
    }
    const moved = await moving.current
    if ('failed' in moved) {
      setFailed({ at, why: moved.failed })
      return null
    }
    return moved.id
  }

  /** A change to the list, then the list read again; a failure said under the control at `at`. */
  const act = async (at: FailedAt, run: (id: string) => Promise<Outcome>) => {
    setFailed(null)
    const id = await ensureShared(at)
    if (!id) return
    const outcome = await run(id)
    if (!outcome.ok) setFailed({ at, why: outcome.message })
    await load(id)
  }

  const send = async () => {
    const addresses = emails
      .split(/[\s,;]+/)
      .map((address) => address.trim())
      .filter((address) => address !== '')
    if (busy || addresses.length === 0) return
    setBusy(true)
    setFailed(null)
    const id = await ensureShared('send')
    if (!id) {
      setBusy(false)
      emailsRef.current?.focus()
      return
    }
    const { addPeople } = await client()
    const outcome = await addPeople(id, {
      emails: addresses,
      role,
      notify,
      note: notify ? note.trim() : '',
      ...((limits.pages || limits.untilDay) && { limits: { ...limits, timeZone: here.zone } }),
    })
    setBusy(false)
    // Send greyed while it ran; the keyboard goes back to the field either way.
    emailsRef.current?.focus()
    if (!outcome.ok) {
      setFailed({ at: 'send', why: outcome.message })
      return
    }
    // The field empties, so the dialog is back in its first view. The role stays for the next address.
    setEmails('')
    setNote('')
    setLimits(WHOLE)
    await load(id)
  }

  /** Save, on one person's pages and last day. What the server refuses stays to be mended. */
  const saveLimits = async () => {
    if (!sharedId || !whose || busy || !limitsStand(limits)) return
    setBusy(true)
    setFailed(null)
    const { changeLimits } = await client()
    const outcome = await changeLimits(sharedId, whose, { ...limits, timeZone: here.zone })
    setBusy(false)
    if (!outcome.ok) {
      setFailed({ at: 'limits', why: outcome.message })
      return
    }
    backToFirst()
    await load(sharedId)
  }

  /** A role menu's `Some pages…` or `Until…`: that person's two fields, the one asked for ready. */
  const ask = (row: Whose, asked: string) => {
    askedUntil.current = asked === UNTIL
    setFailed(null)
    setLimits({ pages: row.pages ?? (asked === PAGES ? { pages: [], folders: [] } : null), untilDay: row.untilDay ?? null })
    setWhose(row)
  }
  // The keyboard goes to the fields, and back to that person's role when they are done.
  const limitsRef = useRef<HTMLDivElement | null>(null)
  const askedUntil = useRef(false)
  const cameFrom = useRef<string | null>(null)
  useEffect(() => {
    if (whose) {
      cameFrom.current = whose.email
      const until = limitsRef.current?.querySelector<HTMLElement>(whose.untilDay ? 'input[type="date"]' : 'button')
      const first = limitsRef.current?.querySelector('select')
      if (askedUntil.current) until?.focus()
      else first?.focus()
      return
    }
    if (cameFrom.current === null) return
    const email = cameFrom.current
    cameFrom.current = null
    const row = [...(formRef.current?.querySelectorAll<HTMLElement>('li[data-email]') ?? [])].find((one) => one.dataset.email === email)
    row?.querySelector('select')?.focus()
  }, [whose])

  /** Return ends the address and goes on to the role, as Docs' turns it into a name; only Send sends. */
  const toRole = (event: FormEvent) => {
    event.preventDefault()
    addForm.current?.querySelector('select')?.focus()
  }

  /** Cancel: the invitation is dropped, the dialog is back in its first view, and the field
   *  keeps the caret. */
  const cancelInvite = () => {
    backToFirst()
    emailsRef.current?.focus()
  }

  // Transfer ownership sends the offer at once, as Docs' does (`transferring-ownership.md` row 1).
  const onPersonRole = (row: ProjectPerson, value: string) => {
    if (value === PAGES || value === UNTIL) return ask(row, value)
    void act(`person:${row.userId}`, async (id) => {
      const { cancelTransfer, changeRole, removeAccess, transferOwnership } = await client()
      if (value === TRANSFER) return transferOwnership(id, row.userId)
      if (value === CANCEL_TRANSFER) return cancelTransfer(id)
      return value === REMOVE ? removeAccess(id, row.userId) : changeRole(id, row.userId, value as ShareRole)
    })
  }

  const answerTransfer = (accept: boolean) =>
    void act('offer', async (id) => {
      const { answerTransfer } = await client()
      return answerTransfer(id, accept)
    })

  const leaving = useInlineConfirm(() => {
    if (!sharedId) return
    onClose()
    void actions.leave(sharedId)
  })
  // Escape or a click elsewhere keeps the person in: the keyboard goes back to their own role,
  // which the confirmation stood in for. `useInlineConfirm` moves the keyboard in; this is the
  // way back out.
  const ownRoleRef = useRef<HTMLSelectElement | null>(null)
  const wasLeaving = useRef(false)
  useEffect(() => {
    if (wasLeaving.current && !leaving.isConfirming) ownRoleRef.current?.focus()
    wasLeaving.current = leaving.isConfirming
  }, [leaving.isConfirming])

  const onWaitingRole = (row: WaitingAddress, value: string) => {
    if (value === PAGES || value === UNTIL) return ask(row, value)
    void act(`waiting:${row.id}`, async (id) => {
      const { changeWaitingRole, removeWaiting } = await client()
      return value === REMOVE ? removeWaiting(id, row.id) : changeWaitingRole(id, row.id, value as ShareRole)
    })
  }

  const onLinkAccess = (access: LinkAccess) =>
    void act('access', async (id) => {
      const { setLinkAccess } = await client()
      return setLinkAccess(id, access)
    })

  // A request from someone already here is a viewer's or a commenter's "Request edit access"
  // (S-16), so Approve offers the editor's role first; anyone else's starts at viewer.
  const requestRole = (request: AccessRequest): ShareRole =>
    requestRoles[request.userId] ?? (loaded?.people.some((person) => person.userId === request.userId) ? 'editor' : 'viewer')
  const requestNotifies = (request: AccessRequest): boolean => requestNotify[request.userId] ?? true
  const answer = (request: AccessRequest, approve: boolean) =>
    void act(`request:${request.userId}`, async (id) => {
      const { approveRequest, declineRequest } = await client()
      return approve ? approveRequest(id, request.userId, requestRole(request), requestNotifies(request)) : declineRequest(id, request.userId)
    })

  const copyLink = async () => {
    setFailed(null)
    const id = await ensureShared('link')
    if (!id) return
    const notCopied = () => setFailed({ at: 'link', why: NOT_COPIED })
    // `navigator.clipboard` can be absent (an insecure context), so it is checked first.
    try {
      void navigator.clipboard
        .writeText(projectLink(id))
        .then(() => showNotice(infoNotice('Link copied.')))
        .catch(notCopied)
    } catch {
      notCopied()
    }
  }

  /** The failed call's sentence, where it was made: the studio's field error in a window. */
  const failedAt = (at: FailedAt) => <FailedLine why={failed?.at === at && failed.why} className="is-error share-failed" />

  const windowTitle = project ? `Share “${project.title}”` : 'Share'

  return (
    <StudioWindow
      open={open}
      title={windowTitle}
      onClose={onClose}
      variant="share"
      // On a phone the footers' acts are the bar's (the phone design's Part 8, mock 80): "Done"
      // last; while an address is typed, "Cancel" first and "Send" last, and a swipe does not
      // drop what was typed. The field takes the keyboard only once the writer taps it, never
      // on open: it would else cover "People with access" the instant the sheet appears.
      phone={
        inviting
          ? {
              cancel: cancelInvite,
              act: { label: busy ? 'Sending…' : 'Send', onAct: () => void send(), disabled: busy || !limitsStand(limits) },
              close: null,
              holdOnSwipe: true,
              focusOnOpen: false,
            }
          : whose
            ? {
                cancel: backToFirst,
                act: { label: 'Save', onAct: () => void saveLimits(), disabled: busy || !limitsStand(limits) },
                close: null,
                holdOnSwipe: true,
                focusOnOpen: false,
              }
            : { act: { label: 'Done', onAct: onClose }, close: null, focusOnOpen: false }
      }
    >
      <div ref={formRef} className="share-form">
        {offeredToMe && everybody && (
          // The add form's shape: one row on the desk, the phone's full-width buttons on a phone.
          <div className="share-add">
            <div className="share-row">
              <button type="button" className="ed-control" aria-expanded={answeringOffer} onClick={() => setAnsweringOffer(true)}>
                Accept ownership?
              </button>
              {answeringOffer && (
                <>
                  <button type="button" className="ed-control ed-control--primary" onClick={() => answerTransfer(true)}>
                    Accept
                  </button>
                  <button type="button" className="ed-control" onClick={() => answerTransfer(false)}>
                    Decline
                  </button>
                </>
              )}
            </div>
            {failedAt('offer')}
          </div>
        )}

        {whose && (
          <div ref={limitsRef} className="share-add">
            <div className="share-person">
              <span className="share-who">
                <span className="w-value" {...autoDir('name' in whose ? whose.name : whose.email)}>
                  {'name' in whose ? whose.name : whose.email}
                </span>
                {'name' in whose && whose.name !== whose.email && <span className="w-meta">{whose.email}</span>}
              </span>
              <span className="w-meta">{ROLE_LABELS[whose.role]}</span>
            </div>
            <LimitsFields value={limits} onChange={setLimits} here={here} />
            {failedAt('limits')}
            <div className="share-footer share-footer--end">
              <button type="button" className="ed-control" disabled={busy} onClick={backToFirst}>
                Cancel
              </button>
              <button type="button" className="ed-control ed-control--primary" disabled={busy || !limitsStand(limits)} onClick={() => void saveLimits()}>
                Save
              </button>
            </div>
          </div>
        )}

        {mayShare && whose === null && (
          <form ref={addForm} className="share-add" onSubmit={toRole}>
            {!isCompact && (
              <label className="w-label" htmlFor={emailsId}>
                Add people by email
              </label>
            )}
            <div className="share-row">
              {isCompact ? (
                <PhoneField
                  inputRef={emailsRef}
                  label="Add people by email"
                  type="email"
                  inputMode="email"
                  autoComplete="off"
                  value={emails}
                  onChange={setEmails}
                  className="share-grow"
                />
              ) : (
                <input
                  ref={emailsRef}
                  id={emailsId}
                  className="ed-input ed-input--well share-grow"
                  type="text"
                  inputMode="email"
                  autoComplete="off"
                  value={emails}
                  onChange={(event) => setEmails(event.target.value)}
                />
              )}
              {inviting && (
                <>
                  <label className="w-visually-hidden" htmlFor={roleId}>
                    Role
                  </label>
                  <select id={roleId} className="ed-input ed-input--well" value={role} onChange={(event) => setRole(event.target.value as ShareRole)}>
                    <RoleOptions />
                  </select>
                </>
              )}
            </div>
            {inviting && (
              <>
                <LimitsFields value={limits} onChange={setLimits} here={here} />
                <label className="share-check">
                  <input type="checkbox" checked={notify} onChange={(event) => setNotify(event.target.checked)} />
                  <span className="w-value">Notify people</span>
                </label>
                {notify && (
                  <>
                    <label className="w-label" htmlFor={noteId}>
                      Add a note
                    </label>
                    <textarea
                      id={noteId}
                      className="ed-input ed-input--well share-note"
                      {...fieldDir(note)}
                      rows={3}
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                    />
                  </>
                )}
                {failedAt('send')}
                <div className="share-footer share-footer--end">
                  <button type="button" className="ed-control" disabled={busy} onClick={cancelInvite}>
                    Cancel
                  </button>
                  <button type="button" className="ed-control ed-control--primary" disabled={busy || !limitsStand(limits)} onClick={() => void send()}>
                    {busy ? 'Sending…' : 'Send'}
                  </button>
                </div>
              </>
            )}
          </form>
        )}

        {everybody && (
          <>
            {mayShare && requests.length > 0 && (
              <section className="share-section" aria-labelledby={requestsHeadingId}>
                {/* The banner at the top while a request waits, with Review (Docs). */}
                <div className="share-person">
                  <h3 id={requestsHeadingId} className="w-sub">
                    Pending access requests
                  </h3>
                  {!reviewing && (
                    <button type="button" className="ed-control" onClick={() => setReviewing(true)}>
                      Review
                    </button>
                  )}
                </div>
                {reviewing && (
                  <ul className="share-list">
                    {requests.map((request) => (
                      <li key={request.userId} className="share-add">
                        <span className="share-who">
                          <span className="w-value" {...autoDir(request.name)}>
                            {request.name}
                          </span>
                          {request.name !== request.email && <span className="w-meta">{request.email}</span>}
                        </span>
                        {request.note !== '' && (
                          <p className="w-note" {...autoDir(request.note)}>
                            {request.note}
                          </p>
                        )}
                        <span className="share-row">
                          <select
                            className="ed-input ed-input--well"
                            aria-label={`Role for ${request.name}`}
                            value={requestRole(request)}
                            onChange={(event) => setRequestRoles((roles) => ({ ...roles, [request.userId]: event.target.value as ShareRole }))}
                          >
                            <RoleOptions />
                          </select>
                          <label className="share-check">
                            <input
                              type="checkbox"
                              checked={requestNotifies(request)}
                              onChange={(event) => setRequestNotify((notifies) => ({ ...notifies, [request.userId]: event.target.checked }))}
                            />
                            <span className="w-value">Notify</span>
                          </label>
                          <button type="button" className="ed-control" onClick={() => answer(request, true)}>
                            Approve
                          </button>
                          <button type="button" className="ed-control" onClick={() => answer(request, false)}>
                            Deny
                          </button>
                        </span>
                        {failedAt(`request:${request.userId}`)}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            <section className="share-section" aria-labelledby={peopleHeadingId}>
              <h3 id={peopleHeadingId} className="w-sub">
                People with access
              </h3>
              {loadFailed ? (
                <ServiceProblem className="is-error" />
              ) : !view ? null : (
                <ul className="share-list">
                  {view.people.map((row) => (
                    <li key={row.userId} className="share-person" data-email={row.email}>
                      <span className="share-who">
                        <span className="w-value" {...autoDir(row.name)}>
                          {row.userId === person?.id ? `${row.name} (you)` : row.name}
                        </span>
                        {row.name !== row.email && <span className="w-meta">{row.email}</span>}
                        {view.transfer?.userId === row.userId && <span className="w-meta">Pending owner</span>}
                      </span>
                      {sharedId && row.userId === person?.id && row.role !== 'owner' ? (
                        // The person's own row (S-12): their role, and Leave among its options.
                        leaving.isConfirming ? (
                          <span ref={leaving.ref as RefObject<HTMLSpanElement>}>
                            <button type="button" className="ed-control" onClick={leaving.confirm}>
                              Remove my access
                            </button>
                          </span>
                        ) : (
                          <select
                            ref={ownRoleRef}
                            className="ed-input ed-input--well"
                            aria-label={`Role for ${row.name}`}
                            value={row.role}
                            onChange={(event) => {
                              if (event.target.value === LEAVE) leaving.request()
                            }}
                          >
                            <option value={row.role}>{ROLE_LABELS[row.role]}</option>
                            <option value={LEAVE}>Leave</option>
                          </select>
                        )
                      ) : row.role === 'owner' || !mayShare ? (
                        <span className="w-meta">{ROLE_LABELS[row.role]}</span>
                      ) : (
                        <select
                          className="ed-input ed-input--well"
                          aria-label={`Role for ${row.name}`}
                          value={row.role}
                          onChange={(event) => onPersonRole(row, event.target.value)}
                        >
                          <RoleOptions />
                          <LimitOptions />
                          {isOwner &&
                            !isLimited(row) &&
                            (view.transfer?.userId === row.userId ? (
                              <option value={CANCEL_TRANSFER}>Cancel ownership transfer</option>
                            ) : (
                              // One transfer waits at a time (S-16): greyed while "Pending owner" shows.
                              <option value={TRANSFER} disabled={view.transfer !== null}>
                                Transfer ownership
                              </option>
                            ))}
                          <option value={REMOVE}>Remove access</option>
                        </select>
                      )}
                      <LimitsLine {...row} here={here} />
                      {failedAt(`person:${row.userId}`)}
                    </li>
                  ))}
                  {view.waiting.map((row) => (
                    <li key={row.id} className="share-person" data-email={row.email}>
                      <span className="share-who">
                        <span className="w-value">{row.email}</span>
                        <span className="w-meta">Invited</span>
                      </span>
                      {mayShare ? (
                        <select
                          className="ed-input ed-input--well"
                          aria-label={`Role for ${row.email}`}
                          value={row.role}
                          onChange={(event) => onWaitingRole(row, event.target.value)}
                        >
                          <RoleOptions />
                          <LimitOptions />
                          <option value={REMOVE}>Remove access</option>
                        </select>
                      ) : (
                        <span className="w-meta">{ROLE_LABELS[row.role]}</span>
                      )}
                      <LimitsLine {...row} here={here} />
                      {failedAt(`waiting:${row.id}`)}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {view && (
              <section className="share-section">
                <label className="w-sub" htmlFor={accessId}>
                  General access
                </label>
                <div className="share-row">
                  {/* The select's own choice, wrapped so a phone can draw its own trailing
                      chevron: the native one sits on top of the native inset `appearance: auto`
                      still reserves even once `padding` is zeroed, which is what put "Restricted"
                      further in than the caption under it (mock 80's own left edge, ADR 0247 P1E
                      review). The desk keeps its native control untouched (`phone.css` only). */}
                  <span className="share-choice">
                    <select
                      id={accessId}
                      className="ed-input ed-input--well share-choice__select"
                      value={view.generalAccess === 'off' ? 'off' : 'link'}
                      disabled={!mayShare}
                      onChange={(event) => onLinkAccess(event.target.value === 'off' ? 'off' : 'viewer')}
                    >
                      <option value="off">Restricted</option>
                      <option value="link">Anyone with the link</option>
                    </select>
                    <ChevronDownIcon className="share-choice__chevron" size={16} />
                  </span>
                  {view.generalAccess !== 'off' && (
                    <select
                      className="ed-input ed-input--well"
                      aria-label="Role for anyone with the link"
                      value={view.generalAccess}
                      disabled={!mayShare}
                      onChange={(event) => onLinkAccess(event.target.value as ShareRole)}
                    >
                      <RoleOptions />
                    </select>
                  )}
                </div>
                <p className="w-meta">
                  {view.generalAccess === 'off'
                    ? 'Only people with access can open the project.'
                    : somebodyLimited
                      ? 'Anyone who has the link sees every page.'
                      : 'Anyone who has the link can use your project.'}
                </p>
                {failedAt('access')}
              </section>
            )}

            <div className="share-footer">
              <button type="button" className="ed-control" onClick={() => void copyLink()}>
                Copy link
              </button>
              <button type="button" className="ed-control ed-control--primary" onClick={onClose}>
                Done
              </button>
            </div>
            {failedAt('link')}
          </>
        )}
      </div>
    </StudioWindow>
  )
}
