/**
 * SEVERAL NOTES IN THE TELEPROMPTER, AT THE DESK (ADR 0262 point 8, job 14): the studio's one Teleprompter in
 * the page's place, with each note's name before it. A name pressed opens its note.
 *
 * Precedent: `reference/patterns/the-prompter-on-a-phone-and-a-tablet.md`.
 */
import { lazy, Suspense } from 'react'
import { useWakeLock } from '@/shared/useWakeLock'
import { useType } from '../typeParts'
import { useChosenToRead } from './chosenToRead'
import { useToRead } from './toRead'

const TeleprompterLens = lazy(() => import('../readLenses').then((m) => ({ default: m.TeleprompterLens })))

export default function ReadSeveral() {
  const acts = useType()!.acts
  const close = () => acts.showView(null)
  const read = useToRead(useChosenToRead(), close)
  useWakeLock()
  if (!read) return null
  const open = (sectionId: string) => {
    const page = read.pages.find(({ document }) => document.sections.some(({ id }) => id === sectionId))
    if (page) acts.goToSection(page.document.id, sectionId)
  }
  return (
    <div className="nb-read">
      <Suspense fallback={null}>
        <TeleprompterLens several={read} onClose={close} onPick={open} rehearsing={false} onMove={() => {}} />
      </Suspense>
    </div>
  )
}
