/**
 * WHO IS HERE, AND FOLLOWING ONE OF THEM (S-6b, S-16; ADR 0236 §1.4) — the faces of everyone
 * else in the open shared project, at the top right of the editor just before Share, each name
 * on hover. Pressing a face follows that person: their document opens here when they are in
 * another, the page keeps their caret in view as they move, a border in their colour goes
 * round the page, and their name with "Stop following" stands before the faces. Following ends
 * on "Stop following", on a press of the same face, when the follower scrolls, presses or types
 * on the page or opens another document themselves, and when the person followed leaves. The
 * person followed is not told. Nothing for the writer's own project, or while nobody else is
 * here; mounted whenever the open project is shared, for the dot on Share below.
 *
 * A face is the person's profile picture when their account has one (Google sign-in's), else
 * their initial; someone in by the link alone shows as their animal, named "Anonymous Panda"
 * (S-13). A face fades while that person's studio is out of sight. More than five people: four
 * faces, then "+N", which lists the rest, each one to follow.
 *
 * THE DOT ON SHARE (S-16): while a request for access waits, the owner and every editor see a
 * dot on Share. The count comes from the server as the project opens and as it changes
 * (`LiveChange` `requests`). This module marks the root element with `data-requests`, and its
 * stylesheet draws the dot, so no code for the dot is in the first download.
 *
 * Precedent: `reference/patterns/faces-of-who-is-here.md` (Docs', Figma's and Atlassian's
 * faces), `reference/patterns/following-a-collaborator.md` (Figma's follow, tldraw's ways it
 * ends) and `reference/patterns/a-waiting-access-request.md` row 6 (Docs' dot), each with its
 * Differences. The faces load with the first shared project (`AppShell.tsx`), animals and all,
 * so a writer alone downloads none of it.
 */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Bidi } from '@katib/ui'
import { initialOf } from '@/features/account/initialOf'
import { useStudio } from '@/features/session/StudioProvider'
import { useStudioStorage, type LivePerson } from '@/shared/persistence/studioStorage'
import { AnimalIcon } from '@/shared/animalIcons'
import { Tooltip } from '@/shared/Tooltip'
import { ContextMenu } from './ContextMenu'
import './peopleHere.css'

/** Atlassian's avatar group: five places, and past five people four faces and the count. */
const PLACES = 5

/**
 * Who this studio follows, kept outside React so a document opening (which may remount the
 * corner) does not end it: one store for each studio's storage, so two studios in one page (the
 * tests') follow apart. `documentId` is the document the follower is meant to be in, and `from`
 * the one a document opening for the follow is leaving.
 */
interface Following {
  readonly userId: string
  readonly color: number
  readonly sharedId: string | null
  documentId: string | null
  from: string | null
}
interface FollowStore {
  now: Following | null
  readonly listeners: Set<() => void>
  /** The follow ends once the corner has gone for good, not while it remounts. */
  leaving: ReturnType<typeof setTimeout> | null
}
const stores = new WeakMap<object, FollowStore>()

function storeFor(key: object): FollowStore {
  let store = stores.get(key)
  if (!store) stores.set(key, (store = { now: null, listeners: new Set(), leaving: null }))
  return store
}

const FOLLOW_COLORS = ['teal', 'yellow-ink', 'green', 'blue', 'purple']

function setFollowing(store: FollowStore, next: Following | null): void {
  store.now = next
  const root = document.documentElement
  // The page's border takes the person's caret colour, one of the five the faces use.
  if (next) {
    root.dataset.following = String(next.color)
    root.style.setProperty('--following', `var(--w-mark-${FOLLOW_COLORS[next.color % 5]})`)
  } else {
    delete root.dataset.following
    root.style.removeProperty('--following')
  }
  for (const listener of [...store.listeners]) listener()
}

function useFollowing(store: FollowStore): Following | null {
  return useSyncExternalStore(
    (listener) => {
      store.listeners.add(listener)
      return () => store.listeners.delete(listener)
    },
    () => store.now,
  )
}

/** The person's caret on the page, brought into view (`carets.ts` draws it, keyed by client id). */
function showCaretOf(person: LivePerson): void {
  requestAnimationFrame(() => {
    const caret = [...document.querySelectorAll<HTMLElement>('.ed-centre .people-caret')].find((element) => element.dataset.peer === person.id)
    caret?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  })
}

function Face({ person }: { person: LivePerson }) {
  const [broken, setBroken] = useState(false)
  if (person.picture && !broken) {
    return <img className="people-picture" src={person.picture} alt="" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
  }
  return person.animal ? <AnimalIcon animal={person.animal} /> : <>{initialOf(person.name)}</>
}

export function PeopleHere() {
  const { livePeople, goToPerson, activeDocument, activeProject, liveRole } = useStudio()
  const { live } = useStudioStorage()
  const store = storeFor(live)
  const followed = useFollowing(store)
  const stop = () => setFollowing(store, null)
  const activeId = activeDocument?.id ?? null
  const sharedId = activeProject?.sharedId ?? null
  const mayAnswer = liveRole === 'owner' || liveRole === 'editor'
  const [waiting, setWaiting] = useState(0)
  const [restAt, setRestAt] = useState<{ x: number; y: number } | null>(null)
  const restButton = useRef<HTMLButtonElement | null>(null)

  // The requests waiting, read as the project opens, then told by the server as they change.
  useEffect(() => {
    setWaiting(0)
    if (!sharedId || !mayAnswer) return
    let stale = false
    void import('@/features/sharing/sharingClient').then(async ({ fetchRequests }) => {
      const requests = await fetchRequests(sharedId)
      if (!stale) setWaiting(requests.length)
    })
    const unsubscribe = live.subscribe((change) => {
      if (change.kind === 'requests' && change.sharedId === sharedId) setWaiting(change.waiting)
    })
    return () => {
      stale = true
      unsubscribe()
    }
  }, [live, sharedId, mayAnswer])
  useEffect(() => {
    const root = document.documentElement
    if (waiting > 0) root.dataset.requests = String(waiting)
    else delete root.dataset.requests
    return () => {
      delete root.dataset.requests
    }
  }, [waiting])

  // The follow keeps up with the person followed, and ends when they go or the follower moves on.
  useEffect(() => {
    const now = store.now
    if (!now) return
    const person = livePeople.find((candidate) => candidate.userId === now.userId)
    if (!person || now.sharedId !== sharedId || (activeId !== now.documentId && activeId !== now.from)) {
      setFollowing(store, null)
      return
    }
    if (person.documentId !== null && person.documentId !== activeId) {
      now.from = activeId
      now.documentId = person.documentId
      goToPerson(person.id)
      return
    }
    now.from = null
    now.documentId = activeId
    showCaretOf(person)
  }, [store, livePeople, activeId, sharedId, goToPerson])

  // The follower's own hand on the page ends it, as moving the view does in tldraw.
  useEffect(() => {
    if (!followed) return
    const onOwnMove = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('.ed-centre')) setFollowing(store, null)
    }
    const kinds = ['wheel', 'touchmove', 'pointerdown', 'keydown'] as const
    for (const kind of kinds) document.addEventListener(kind, onOwnMove, { capture: true, passive: true })
    return () => {
      for (const kind of kinds) document.removeEventListener(kind, onOwnMove, { capture: true })
    }
  }, [store, followed])

  // Leaving the editor ends the follow; a remount while a document opens does not.
  useEffect(() => {
    if (store.leaving !== null) clearTimeout(store.leaving)
    store.leaving = null
    return () => {
      store.leaving = setTimeout(() => setFollowing(store, null), 1000)
    }
  }, [store])

  const follow = (person: LivePerson) => {
    if (store.now?.userId === person.userId) {
      stop()
      return
    }
    const away = person.documentId !== null && person.documentId !== activeId
    setFollowing(store, {
      userId: person.userId,
      color: person.color,
      sharedId,
      documentId: away ? person.documentId : activeId,
      from: away ? activeId : null,
    })
    if (away) goToPerson(person.id)
    else showCaretOf(person)
  }

  if (livePeople.length === 0) return null
  const crowded = livePeople.length > PLACES
  const shown = crowded ? livePeople.slice(0, PLACES - 1) : livePeople
  const rest = crowded ? livePeople.slice(PLACES - 1) : []
  const followedPerson = followed ? livePeople.find((person) => person.userId === followed.userId) : undefined

  return (
    <>
      {followedPerson && (
        <span className="people-following">
          <span className="role-pill people-face" data-color-index={followedPerson.color}>
            <Bidi>{followedPerson.name}</Bidi>
          </span>
          <button type="button" className="ed-control share-button" onClick={stop}>
            Stop following
          </button>
        </span>
      )}
      <ul className="people-here" aria-label="People here">
        {shown.map((person) => (
          <li key={person.userId}>
            <Tooltip label={person.name}>
              <button
                type="button"
                className="acct-avatar people-face"
                data-color-index={person.color}
                data-away={person.away ? '' : undefined}
                aria-label={person.name}
                aria-pressed={followed?.userId === person.userId}
                onClick={() => follow(person)}
              >
                <Face person={person} />
              </button>
            </Tooltip>
          </li>
        ))}
        {rest.length > 0 && (
          <li>
            <button
              type="button"
              ref={restButton}
              className="acct-avatar people-face people-more"
              aria-label={`${rest.length} more people`}
              aria-haspopup="menu"
              aria-expanded={restAt !== null}
              onClick={() => {
                const rect = restButton.current?.getBoundingClientRect()
                if (!rect) return
                // Under the count, as a card's ⋯ drops its menu (`ProjectRow.tsx`).
                const rtl = getComputedStyle(document.documentElement).direction === 'rtl'
                setRestAt(restAt ? null : { x: rtl ? rect.right : rect.left, y: rect.bottom + 4 })
              }}
            >
              {`+${Math.min(rest.length, 99)}`}
            </button>
            {restAt && (
              <ContextMenu
                label="People here"
                items={rest.map((person) => ({ kind: 'action', id: person.userId, label: person.name, checked: followed?.userId === person.userId, run: () => follow(person) }))}
                x={restAt.x}
                y={restAt.y}
                onClose={() => setRestAt(null)}
              />
            )}
          </li>
        )}
      </ul>
    </>
  )
}
