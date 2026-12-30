/**
 * OVER THE PAGE, wherever answers are: the window a change is asked for in, the one that sends pages
 * as a link, the two acts at the foot of a phone's page for somebody who is here to answer, and the
 * answers given on links this device sent, brought home when the project opens and when the writer
 * comes back to the window. An answer a commenter gave in the project moves its page's stage as it comes.
 *
 * Precedent: `reference/patterns/an-approval.md`, a review's acts at the foot of a phone's page.
 */
import { lazy, Suspense, useEffect, useRef } from 'react'
import { alreadyApproved, answerers, writtenSections } from '@katib/core/answers'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { SignInToComment } from '@/features/sharing/react/SignInToComment'
import { useStudioStorage } from '@/shared/persistence/studioStorage'
import { DockedToolbar } from '@/shared/phone/DockedToolbar'
import { writesUnder } from '@/shared/projectLimit'
import { sayDimmedReason } from '@/shared/dimmedReason'
import { CatchUp } from '../catchUp/catchingUp'
import { useMayAsk } from '../comments/mayAsk'
import { useType } from '../typeParts'
import { answeredAt, answerLimit, giveAnswer, type Studio } from './answering'
import { RequestChangeWindow } from './RequestChangeWindow'
import './answers.css'

const SendPages = lazy(() => import('./SendPages'))
/** How long the studio waits before it asks the server again. */
const AGAIN_AFTER = 60_000
/** Several changes of one moment are read together. */
const AFTER_A_CHANGE = 300

export function AnswersOver({ page: onPhone }: { page: boolean }) {
  const acts = useType()?.acts
  // The Notebook can hold a thousand notes, so its pages are not read for what waits on them (ADR 0262).
  const alone = !useMayAsk()
  useAnswersComeHome()
  useAnswersGivenHere(!alone)
  if (!acts) return null
  const { over, showOver } = acts
  const close = () => showOver(null)
  const [act, on] = over?.split(/:(.*)/s) ?? []
  return (
    <>
      {alone ? null : <CatchUp onPhone={onPhone} />}
      {onPhone ? <Foot onAsk={() => showOver('change')} /> : null}
      {act === 'change' ? <RequestChangeWindow key={over} on={on} onClose={close} /> : null}
      {act === 'send' ? (
        <Suspense fallback={null}>
          <SendPages own={on === 'own'} onClose={close} />
        </Suspense>
      ) : null}
    </>
  )
}

/** Approve and Request a change where a phone's page is read: the drawing's docked bar. */
function Foot({ onAsk }: { onAsk: () => void }) {
  const studio = useStudio()
  const { activeDocument: page, liveRole, liveMe, liveWithoutAccount } = studio
  if (!page || (liveRole !== 'commenter' && liveRole !== 'viewer') || writtenSections(page).length === 0) return null
  if (liveWithoutAccount && liveRole === 'commenter')
    return (
      <DockedToolbar label="Answers" className="an-foot">
        <SignInToComment />
      </DockedToolbar>
    )
  const limit = answerLimit(studio)
  const may = writesUnder(limit)
  const mine = liveMe && alreadyApproved(page, { page: true }, liveMe.id) ? answerers(page).find(({ who }) => who === liveMe.id) : undefined
  const press = (run: () => void) => (limit === null ? may.press(run) : { ...may.press(run), onClick: () => sayDimmedReason(limit) })
  return (
    <DockedToolbar label="Answers" className={limit === null ? 'an-foot an-foot--may' : 'an-foot'}>
      {mine ? (
        <span className="w-meta an-foot__said">Approved, {answeredAt(mine.last.createdAt)}</span>
      ) : (
        <button type="button" className="ed-control ed-control--primary" {...press(() => giveAnswer(studio, { said: 'approved', on: { page: true } }))}>
          Approve
        </button>
      )}
      <button type="button" className="ed-control" {...press(onAsk)}>
        Request a change
      </button>
    </DockedToolbar>
  )
}

/** What came is told while its project is the open one, and not only while the effect that asked still is: that one
 *  runs again as the type's parts and the page list arrive, and what it had brought was then never told. */
function tell(studio: Studio, projectId: string, said: string | null) {
  if (said && studio.activeProject?.id === projectId) studio.showNotice(infoNotice(said))
}

/** The stage of a page a commenter answered, moved by a studio that may (`givenHere.ts`). */
function useAnswersGivenHere(withOthers: boolean): void {
  const studio = useStudio()
  const { live } = useStudioStorage()
  const latest = useRef<Studio>(studio)
  useEffect(() => {
    latest.current = studio
  })
  const projectId = studio.activeProject?.id
  const mayWrite = withOthers && (studio.liveRole === 'editor' || studio.liveRole === 'owner')
  // Again when a page joins them: a shared project's are listed a moment after it opens.
  const listed = studio.documents.length
  useEffect(() => {
    if (projectId === undefined || !mayWrite) return
    let on = true
    let timer: ReturnType<typeof setTimeout> | undefined
    const waiting = new Set<string>()
    const run = async (ids?: ReadonlySet<string>) => {
      const { takeAnswersGivenHere } = await import('./givenHere')
      const said = on ? await takeAnswersGivenHere(() => latest.current, ids) : null
      tell(latest.current, projectId, said)
    }
    void run().catch(() => {})
    const stop = live.subscribe((change) => {
      if (change.kind !== 'document') return
      waiting.add(change.documentId)
      clearTimeout(timer)
      timer = setTimeout(() => {
        const ids = new Set(waiting)
        waiting.clear()
        void run(ids).catch(() => {})
      }, AFTER_A_CHANGE)
    })
    return () => {
      on = false
      clearTimeout(timer)
      stop()
    }
  }, [projectId, mayWrite, live, listed])
}

/** What readers of this device's links have answered since it last asked. */
function useAnswersComeHome(): void {
  const studio = useStudio()
  const { viewState } = useStudioStorage()
  const sends = useType()?.parts.sends
  const latest = useRef<Studio>(studio)
  const turn = useRef<Promise<void>>(Promise.resolve())
  useEffect(() => {
    latest.current = studio
  })
  const projectId = studio.activeProject?.id
  const mayWrite = studio.liveRole === null || studio.liveRole === 'editor' || studio.liveRole === 'owner'
  useEffect(() => {
    if (projectId === undefined || !mayWrite) return
    let live = true
    let asked = 0
    const ask = async () => {
      if (!live || document.visibilityState !== 'visible' || Date.now() - asked < AGAIN_AFTER) return
      asked = Date.now()
      const { bringProjectHome } = await import('./bringHome')
      tell(latest.current, projectId, await bringProjectHome(viewState, () => latest.current, sends))
    }
    // One at a time: two that ask together share the answers between them, and neither has them all to tell.
    const run = () => void (turn.current = turn.current.then(ask).catch(() => {}))
    run()
    window.addEventListener('focus', run)
    return () => {
      live = false
      window.removeEventListener('focus', run)
    }
  }, [projectId, mayWrite, viewState, sends])
}
