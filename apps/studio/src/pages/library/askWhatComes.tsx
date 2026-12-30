/** What comes along into a copy, asked in its window (`DuplicateWindow.tsx`, fetched with the question). */
import { lazy, Suspense, useCallback, useState, type ComponentProps, type ReactNode } from 'react'
import type { AskWhatComes } from '@/features/session/duplicateProject'

const DuplicateWindow = lazy(() => import('./DuplicateWindow'))

export function useDuplicateWindow(): { ask: AskWhatComes; window: ReactNode } {
  const [asked, setAsked] = useState<ComponentProps<typeof DuplicateWindow> | null>(null)
  const ask = useCallback<AskWhatComes>((there, project) => new Promise((onAnswer) => setAsked({ there, project, onAnswer })), [])
  return {
    ask,
    window: asked && (
      <Suspense fallback={null}>
        <DuplicateWindow
          {...asked}
          onAnswer={(chosen) => {
            setAsked(null)
            asked.onAnswer(chosen)
          }}
        />
      </Suspense>
    ),
  }
}
