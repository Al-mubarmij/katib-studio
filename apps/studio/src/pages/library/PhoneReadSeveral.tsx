/** Several notes in the Teleprompter, on a phone (ADR 0262 point 8): the phone's own full screen of it, over
 *  the list they were chosen in. */
import { lazy, Suspense } from 'react'
import { useToRead } from '@/pages/editor/notes/toRead'

const LensScreen = lazy(() =>
  Promise.all([import('@/pages/phone/fullScreens'), import('@/pages/editor/readLenses')]).then(([screens, own]) => ({ default: screens.lensScreenOver(own) })),
)

export default function PhoneReadSeveral({ ids, onDone }: { ids: readonly string[]; onDone: () => void }) {
  const read = useToRead(ids, onDone)
  if (!read) return null
  return (
    <Suspense fallback={null}>
      <LensScreen lens="prompter" several={read} from={null} documentTitle="" profile={null} frame={null} tempo={0} rehearsing={false} onRehearsal={() => {}} onDone={onDone} />
    </Suspense>
  )
}
