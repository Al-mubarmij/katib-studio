/**
 * SHARE (S-5) — a `StudioWindow` variant, titled with the project's name, opened by the Share
 * button at the top right of the editor and by File ▸ Share…. Four parts, in Google Docs' own
 * order: "Add people by email" (the addresses, a role for them, "Notify people" with a note,
 * Send); "People with access" (the owner marked Owner, each other person with a role menu that
 * also holds "Remove access", each address still waiting for its first sign-in marked
 * "Invited"); "General access" (Restricted, or anyone with the link at a role); "Copy link".
 * Requests for access, when there are any, sit above the people, each with a role, Approve and
 * Decline. A commenter or a viewer sees the people and the link's access but changes neither,
 * as in Docs; the owner and every editor change both (`@katib/core/sharedProject`'s roles).
 *
 * The first time a project is shared, the window says once that sharing moves it to the Katib
 * server and this computer keeps a copy; the first act that needs the server (Send, a change
 * to general access, Copy link) moves it there (`moveProjectToServer.ts`) and keeps the
 * server's id on the local project (`linkProjectToServer`). Opening it through the server is
 * S-6; until then this computer's copy opens as it always has.
 *
 * The note is called a note, Docs' own word for what goes with a request for access: the
 * studio's word "message" is the campaign's Format (ADR 0158, `vocabulary.test.ts`).
 *
 * Every call to the server is a dynamic `import('@/features/sharing/sharingClient')`, the
 * account windows' idiom (ADR 0188).
 *
 * Precedent: Google Docs' share dialog, its roles, its "Remove access" and its request flow
 * (`reference/shared-projects-grounding-2026-09-23.md` part A §1, §2, §3, §8 and §9), as the
 * owner passed it on 2026-09-23 (ADR 0236 §1 points 2 and 9, the checkpoint's screens 3, 4
 * and 6).
 */
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { groupDocumentsByProject, type Project } from '@katib/core'
import { StudioWindow } from '@/shared/StudioWindow'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { useStudio } from '@/features/session/StudioProvider'
import { errorNotice, infoNotice } from '@/features/session/notice'
import { useAccountContext } from '@/features/account/react/AccountContext'
import { useOpenSharedProject } from '@/features/sharing/react/useOpenSharedProject'
import type {
  AccessRequest,
  LinkAccess,
  Outcome,
  PersonRole,
  ProjectPeople,
  ProjectPerson,
  ShareRole,
  WaitingAddress,
} from '@/features/sharing/sharingClient'

const client = () => import('@/features/sharing/sharingClient')

const ROLE_LABELS: Record<PersonRole, string> = {
  owner: 'Owner',
  editor: 'Editor',
  commenter: 'Commenter',
  viewer: 'Viewer',
}

const SHARE_ROLES: readonly ShareRole[] = ['editor', 'commenter', 'viewer']

/** The role menu's last row, beside the three roles. */
const REMOVE = 'remove'

export interface ShareWindowProps {
  open: boolean
  onClose: () => void
  /** The open project; `null` only in the library, where no Share reaches. */
  project: Project | null
}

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

export function ShareWindow({ open, onClose, project }: ShareWindowProps) {
  const studio = useStudio()
  const { showNotice } = studio
  const storage = useStudioStorage()
  const account = useAccountContext()
  const openSharedProject = useOpenSharedProject(account)
  const person = account.status.kind === 'signed-in' ? account.status.person : null
  const sharedId = project?.sharedId ?? null

  const [loaded, setLoaded] = useState<ProjectPeople | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [requests, setRequests] = useState<AccessRequest[]>([])
  const [requestRoles, setRequestRoles] = useState<Record<string, ShareRole>>({})
  const [emails, setEmails] = useState('')
  const [role, setRole] = useState<ShareRole>('editor')
  const [notify, setNotify] = useState(true)
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)
  const moving = useRef<Promise<string | null> | null>(null)
  const emailsId = useId()
  const roleId = useId()
  const noteId = useId()
  const accessId = useId()
  const peopleHeadingId = useId()
  const requestsHeadingId = useId()

  const load = useCallback(async (id: string) => {
    const { fetchPeople, fetchRequests } = await client()
    const people = await fetchPeople(id)
    setLoadFailed(people === null)
    setLoaded(people)
    setRequests(people && (people.role === 'owner' || people.role === 'editor') ? await fetchRequests(id) : [])
  }, [])

  useEffect(() => {
    if (!open) {
      setEmails('')
      setNote('')
      setRole('editor')
      setNotify(true)
      setSendError(null)
      setBusy(false)
      return
    }
    if (sharedId) void load(sharedId)
  }, [open, sharedId, load])

  // Before the first share there is nothing on the server to ask: the writer is its owner, alone.
  const view: ProjectPeople | null = sharedId
    ? loaded
    : person && project
      ? {
          name: project.title,
          role: 'owner',
          generalAccess: 'off',
          people: [{ userId: person.id, name: person.name.trim() || person.email, email: person.email, role: 'owner' }],
          waiting: [],
        }
      : null
  const mayShare = view !== null && (view.role === 'owner' || view.role === 'editor')

  /** The project's id on the server, moving it there the first time. `null`: it could not be. */
  const ensureShared = (): Promise<string | null> => {
    if (sharedId) return Promise.resolve(sharedId)
    if (!project) return Promise.resolve(null)
    if (!moving.current) {
      moving.current = (async () => {
        // What is on this machine is what moves: unsaved words are saved first.
        if (studio.dirty) await studio.save()
        const documentIds =
          groupDocumentsByProject(studio.documents, studio.projects)
            .find((group) => group.project.id === project.id)
            ?.documents.map((document) => document.id) ?? []
        const { moveProjectToServer } = await import('./moveProjectToServer')
        const outcome = await moveProjectToServer(project, documentIds, storage)
        if (!outcome.ok) {
          showNotice(errorNotice(outcome.message))
          return null
        }
        await studio.linkProjectToServer(project.id, outcome.value)
        // From now on the project is the server's (S-6a): the studio goes on in it there, in
        // the same document, so what is written next is shared as it is written.
        openSharedProject(outcome.value, studio.activeDocument?.id)
        return outcome.value
      })().finally(() => {
        moving.current = null
      })
    }
    return moving.current
  }

  /** A change to the list, then the list read again; a failure said in a notice. */
  const act = async (run: (id: string) => Promise<Outcome>) => {
    const id = await ensureShared()
    if (!id) return
    const outcome = await run(id)
    if (!outcome.ok) showNotice(errorNotice(outcome.message))
    await load(id)
  }

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const addresses = emails
      .split(/[\s,;]+/)
      .map((address) => address.trim())
      .filter((address) => address !== '')
    if (busy || addresses.length === 0) return
    setBusy(true)
    setSendError(null)
    const id = await ensureShared()
    if (!id) {
      setBusy(false)
      return
    }
    const { addPeople } = await client()
    const outcome = await addPeople(id, { emails: addresses, role, notify, note: notify ? note.trim() : '' })
    setBusy(false)
    if (!outcome.ok) {
      setSendError(outcome.message)
      return
    }
    setEmails('')
    setNote('')
    await load(id)
  }

  const onPersonRole = (row: ProjectPerson, value: string) =>
    void act(async (id) => {
      const { changeRole, removeAccess } = await client()
      return value === REMOVE ? removeAccess(id, row.userId) : changeRole(id, row.userId, value as ShareRole)
    })

  const onWaitingRole = (row: WaitingAddress, value: string) =>
    void act(async (id) => {
      const { changeWaitingRole, removeWaiting } = await client()
      return value === REMOVE ? removeWaiting(id, row.id) : changeWaitingRole(id, row.id, value as ShareRole)
    })

  const onLinkAccess = (access: LinkAccess) =>
    void act(async (id) => {
      const { setLinkAccess } = await client()
      return setLinkAccess(id, access)
    })

  // A request from someone already here is a viewer's or a commenter's "Ask to edit" (S-6b),
  // so Approve offers the editor's role first; anyone else's starts at viewer.
  const requestRole = (request: AccessRequest): ShareRole =>
    requestRoles[request.userId] ?? (loaded?.people.some((person) => person.userId === request.userId) ? 'editor' : 'viewer')
  const answer = (request: AccessRequest, approve: boolean) =>
    void act(async (id) => {
      const { approveRequest, declineRequest } = await client()
      return approve ? approveRequest(id, request.userId, requestRole(request)) : declineRequest(id, request.userId)
    })

  const copyLink = async () => {
    const id = await ensureShared()
    if (!id) return
    const { projectLink } = await client()
    // `navigator.clipboard` can be absent (an insecure context): Write together's own guard.
    try {
      void navigator.clipboard
        .writeText(projectLink(id))
        .then(() => showNotice(infoNotice('Link copied.')))
        .catch(() => showNotice(errorNotice('The link could not be copied.')))
    } catch {
      showNotice(errorNotice('The link could not be copied.'))
    }
  }

  const title = project ? `Share “${project.title}”` : 'Share'

  return (
    <StudioWindow open={open} title={title} onClose={onClose} variant="share">
      <div className="share-form">
        {!sharedId && <p className="w-note">Sharing moves this project to the Katib server. This computer keeps a copy.</p>}

        {mayShare && (
          <form className="share-add" onSubmit={(event) => void send(event)}>
            <label className="w-label" htmlFor={emailsId}>
              Add people by email
            </label>
            <div className="share-row">
              <input
                id={emailsId}
                className="ed-input ed-input--well share-grow"
                type="text"
                inputMode="email"
                autoComplete="off"
                value={emails}
                onChange={(event) => setEmails(event.target.value)}
              />
              <label className="w-visually-hidden" htmlFor={roleId}>
                Role
              </label>
              <select id={roleId} className="ed-input ed-input--well" value={role} onChange={(event) => setRole(event.target.value as ShareRole)}>
                <RoleOptions />
              </select>
            </div>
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
                  dir="auto"
                  rows={3}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              </>
            )}
            {sendError && (
              <p className="w-note w-note--loud" role="alert">
                {sendError}
              </p>
            )}
            <button type="submit" className="ed-control" disabled={busy || emails.trim() === ''}>
              {busy ? 'Sending…' : 'Send'}
            </button>
          </form>
        )}

        {mayShare && requests.length > 0 && (
          <section className="share-section" aria-labelledby={requestsHeadingId}>
            <h3 id={requestsHeadingId} className="w-sub">
              Requests
            </h3>
            <ul className="share-list">
              {requests.map((request) => (
                <li key={request.userId} className="share-person">
                  <span className="share-who">
                    <span className="w-value" dir="auto">
                      {request.name}
                    </span>
                    {request.name !== request.email && <span className="w-meta">{request.email}</span>}
                  </span>
                  <span className="share-row">
                    <select
                      className="ed-input ed-input--well"
                      aria-label={`Role for ${request.name}`}
                      value={requestRole(request)}
                      onChange={(event) => setRequestRoles((roles) => ({ ...roles, [request.userId]: event.target.value as ShareRole }))}
                    >
                      <RoleOptions />
                    </select>
                    <button type="button" className="ed-control" onClick={() => answer(request, true)}>
                      Approve
                    </button>
                    <button type="button" className="ed-control" onClick={() => answer(request, false)}>
                      Decline
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="share-section" aria-labelledby={peopleHeadingId}>
          <h3 id={peopleHeadingId} className="w-sub">
            People with access
          </h3>
          {loadFailed ? (
            <p className="w-note w-note--loud" role="alert">
              The people with access could not be loaded.
            </p>
          ) : !view ? (
            <p className="w-meta">Loading…</p>
          ) : (
            <ul className="share-list">
              {view.people.map((row) => (
                <li key={row.userId} className="share-person">
                  <span className="share-who">
                    <span className="w-value" dir="auto">
                      {row.userId === person?.id ? `${row.name} (you)` : row.name}
                    </span>
                    {row.name !== row.email && <span className="w-meta">{row.email}</span>}
                  </span>
                  {row.role === 'owner' || !mayShare ? (
                    <span className="w-meta">{ROLE_LABELS[row.role]}</span>
                  ) : (
                    <select
                      className="ed-input ed-input--well"
                      aria-label={`Role for ${row.name}`}
                      value={row.role}
                      onChange={(event) => onPersonRole(row, event.target.value)}
                    >
                      <RoleOptions />
                      <option value={REMOVE}>Remove access</option>
                    </select>
                  )}
                </li>
              ))}
              {view.waiting.map((row) => (
                <li key={row.id} className="share-person">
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
                      <option value={REMOVE}>Remove access</option>
                    </select>
                  ) : (
                    <span className="w-meta">{ROLE_LABELS[row.role]}</span>
                  )}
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
              <select
                id={accessId}
                className="ed-input ed-input--well"
                value={view.generalAccess === 'off' ? 'off' : 'link'}
                disabled={!mayShare}
                onChange={(event) => onLinkAccess(event.target.value === 'off' ? 'off' : 'viewer')}
              >
                <option value="off">Restricted</option>
                <option value="link">Anyone with the link</option>
              </select>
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
                ? 'Only people with access can open it.'
                : 'Anyone signed in who has the link can open it.'}
            </p>
          </section>
        )}

        <div className="share-row">
          <button type="button" className="ed-control" onClick={() => void copyLink()}>
            Copy link
          </button>
        </div>
      </div>
    </StudioWindow>
  )
}
