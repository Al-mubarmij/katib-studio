/** Where the writer is with a prep sheet (ADR 0257 VD-20): when Back leads to it, and when it is let go. */
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import type { SaidPlace } from '@katib/core'
import { placeOf, usePrepVisit, type HeldPrep } from './usePrepVisit'

const PLACE = { documentId: 'other', projectTitle: 'Last year' } as SaidPlace

function sheet() {
  const calls = { goTo: vi.fn(), openShared: vi.fn(), homeOf: vi.fn((): Promise<string | undefined> => Promise.resolve(undefined)) }
  let go!: (documentId: string, view: string | null, within?: string | null) => void
  let prep!: ReturnType<typeof usePrepVisit>
  let away!: (away: boolean) => void
  function Host() {
    const [held, setHeld] = useState<HeldPrep | null>(null)
    const [at, setAt] = useState<{ documentId: string; view: string | null; within: string | null }>({ documentId: 'doc', view: 'brief', within: null })
    const [isAway, setAway] = useState(false)
    go = (documentId, view, within = null) => setAt({ documentId, view, within })
    away = setAway
    prep = usePrepVisit({
      held,
      setHeld,
      documentId: at.documentId,
      sharedId: undefined,
      now: placeOf(at.documentId, at.view, at.within),
      away: isAway,
      showBrief: () => setAt((was) => ({ ...was, view: 'brief', within: null })),
      // Opening a document closes every view, as the editor does.
      openDocument: (documentId) => {
        setAt({ documentId, view: null, within: null })
        return Promise.resolve()
      },
      openShared: calls.openShared,
      homeOf: calls.homeOf,
      goTo: calls.goTo,
    })
    return null
  }
  const root = createRoot(document.createElement('div'))
  act(() => root.render(<Host />))
  act(() => prep.onVisit({ ticked: ['name:1'] }))
  return { calls, prep: () => prep, go: (...to: Parameters<typeof go>) => act(() => go(...to)), away: () => act(() => away(true)) }
}

/** A press, and the asking where a document is that follows it. */
const pressed = (press: () => void) =>
  act(() => {
    press()
    return Promise.resolve()
  })

describe('usePrepVisit', () => {
  it('goes to a place in another document, and Back shows the sheet with its ticks', async () => {
    const { prep, calls } = sheet()
    await pressed(() => prep().leaveForPlace(PLACE, 'name:1/p'))
    expect(calls.goTo).toHaveBeenCalledTimes(1)
    expect(prep().visit).toBeNull()
    await pressed(() => prep().back!.onBack())
    expect(prep().visit).toEqual({ ticked: ['name:1'], entry: 'name:1/p' })
    expect(prep().back).toBeUndefined()
  })

  it('opens a place in a shared project through the server', () => {
    const { prep, calls } = sheet()
    act(() => prep().leaveForPlace({ ...PLACE, sharedId: 'srv' }, 'x'))
    expect(calls.openShared).toHaveBeenCalledWith('srv', 'other')
  })

  it('finds a project that moved to the account while the sheet, or a place gone to from it, showed', async () => {
    const { prep, calls } = sheet()
    calls.homeOf.mockResolvedValueOnce('moved')
    await pressed(() => prep().leaveForPlace(PLACE, 'x'))
    expect(calls.openShared).toHaveBeenLastCalledWith('moved', 'other')

    const back = sheet()
    await pressed(() => back.prep().leaveForPlace(PLACE, 'x'))
    back.calls.homeOf.mockResolvedValueOnce('too')
    await pressed(() => back.prep().back!.onBack())
    expect(back.calls.openShared).toHaveBeenLastCalledWith('too', 'doc')
  })

  it('lets the sheet go when the writer goes on from a place, or leaves the sheet for anywhere else', () => {
    const from = sheet()
    act(() => from.prep().leaveFor('name:1', placeOf('doc', 'terms', '1'), () => from.go('doc', 'terms', '1')))
    expect(from.prep().back).toBeDefined()
    from.go('doc', 'terms')
    expect(from.prep().back).toBeUndefined()
    from.go('doc', 'brief')
    expect(from.prep().visit).toBeNull()

    const other = sheet()
    other.go('doc', null)
    other.go('doc', 'brief')
    expect(other.prep().visit).toBeNull()
  })

  it('lets go of a place that never opened, and of the sheet under a phone’s project screen', () => {
    const stopped = sheet()
    act(() => stopped.prep().leaveForPlace({ ...PLACE, sharedId: 'srv' }, 'x'))
    expect(stopped.prep().visit).not.toBeNull()
    stopped.go('doc', 'packaging')
    stopped.go('doc', 'brief')
    expect(stopped.prep().visit).toBeNull()

    const phone = sheet()
    phone.away()
    expect(phone.prep().visit).toBeNull()
  })
})
