/** THE NOTES CHOSEN FOR THE TELEPROMPTER (ADR 0262 point 8), as they read when it opens, in the order they
 *  were chosen. */
import { useEffect, useRef, useState } from 'react'
import { fetchTypeData, findFormat } from '@katib/packs'
import { homeOf } from '@/features/session/notes'
import { partNotLoaded } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import type { SeveralRead } from '../TeleprompterLens'
import { pagesOf } from './several'

/** Null until they are here; `onNone` where there is nothing to read, or the names of their kinds did not
 *  arrive. */
export function useToRead(ids: readonly string[], onNone: () => void): SeveralRead | null {
  const latest = { studio: useStudio(), onNone }
  const now = useRef(latest)
  now.current = latest
  const [read, setRead] = useState<SeveralRead | null>(null)
  useEffect(() => {
    let live = true
    void (async () => {
      const pages = await pagesOf(() => now.current.studio, ids)
      await fetchTypeData(pages.map(({ formatId }) => formatId))
      if (!live) return
      if (pages.length === 0) now.current.onNone()
      else setRead({ project: homeOf(now.current.studio.projects) ?? null, pages: pages.map((document) => ({ document, format: findFormat(document.formatId) ?? null })) })
    })().catch(() => {
      if (!live) return
      now.current.studio.showNotice(partNotLoaded())
      now.current.onNone()
    })
    return () => void (live = false)
  }, [ids])
  return read
}
