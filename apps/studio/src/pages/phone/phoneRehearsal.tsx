/**
 * REHEARSE TIMINGS, ON A PHONE (VD-8, ADR 0257; ADR 0247): the Teleprompter's full screen with the
 * rehearsal's own bars. The section being read stands in the top bar with Done; at the foot, in
 * the thumb's reach, its time and the total over Repeat, Previous, Next as the one filled button,
 * and Pause. A tap on the text pauses too (`fullScreens.tsx`). Done and the browser's Back close
 * it, which asks whether to keep the times.
 *
 * Fetched the first time a phone opens a rehearsal (ADR 0129's budget).
 *
 * Precedent: `reference/patterns/timing-a-rehearsal.md`, in the bars of
 * `reference/patterns/the-prompter-on-a-phone-and-a-tablet.md`; its question is
 * `reference/patterns/an-alert-on-a-phone.md`.
 */
import { useState, type ReactNode } from 'react'
import { cn } from '@katib/ui'
import { useRehearsal, type RehearsalProps } from '@/pages/editor/rehearsal/useRehearsal'
import { FactsDot } from '@/shared/FactsDot'
import { ChevronDownIcon, ChevronUpIcon, PauseIcon, PlayTriangleIcon, RestartIcon, SettingsIcon } from '@/shared/icons'
import { Alert } from '@/shared/phone/Alert'
import { HistoryLayer } from '@/shared/phone/historyStack'
import { BarIconButton, TopBar } from '@/shared/phone/TopBar'
import { Tooltip } from '@/shared/Tooltip'

function Act({ label, off = false, className = 'phone-prompter__act', onPress, children }: { label: string; off?: boolean; className?: string; onPress: () => void; children: ReactNode }) {
  return (
    <Tooltip label={label}>
      <button type="button" className={className} aria-label={label} disabled={off} onClick={onPress}>
        {children}
      </button>
    </Tooltip>
  )
}

export function PhoneRehearsal(props: RehearsalProps) {
  const rehearsal = useRehearsal(props)
  const { paused, limit, result, close, back } = rehearsal
  const { settingsOpen, setSettingsOpen } = props.prompter
  // The browser's Back closes the rehearsal and not the Teleprompter under it. Its entry is taken
  // back out of the history as it does, and held again when the writer goes on.
  const [held, setHeld] = useState(true)
  const stopped = paused && !rehearsal.asking
  const goBack = () => {
    setHeld(true)
    back()
  }
  return (
    <>
      <div className="phone-prompter__top">
        <TopBar
          title={rehearsal.title}
          subtitle={rehearsal.place}
          lead={
            <BarIconButton
              label="Teleprompter settings"
              icon={<SettingsIcon size={24} />}
              expanded={settingsOpen}
              haspopup="dialog"
              onPress={() => setSettingsOpen(true)}
            />
          }
          primary={{ label: 'Done', onPress: close }}
        />
      </div>
      <div className="phone-prompter__foot" role="group" aria-label="Rehearse timings">
        <p className="phone-prompter__clock">
          <span role="status">{stopped ? 'Paused' : ''}</span>
          {stopped ? <FactsDot /> : null}
          <span role="timer" aria-live="off" aria-label="This section">
            {rehearsal.section}
          </span>
          <FactsDot />
          <span>
            Total{' '}
            <span role="timer" aria-live="off" aria-label="Total">
              {rehearsal.total}
            </span>
          </span>
        </p>
        <p className="w-visually-hidden" aria-live="polite">
          {rehearsal.place}
        </p>
        <div className="phone-prompter__acts">
          <Act label="Repeat" className={cn('phone-prompter__act', 'phone-prompter__restart')} onPress={rehearsal.repeat}>
            <RestartIcon size={24} />
          </Act>
          <div className="phone-prompter__transport">
            <Act label="Previous" off={rehearsal.atFirst} onPress={rehearsal.previous}>
              <ChevronUpIcon size={24} />
            </Act>
            <Act label="Next" className="phone-prompter__play" onPress={rehearsal.next}>
              <ChevronDownIcon size={24} />
            </Act>
            <Act label={paused ? 'Resume' : 'Pause'} onPress={rehearsal.pauseOrResume}>
              {paused ? <PlayTriangleIcon size={24} /> : <PauseIcon size={24} />}
            </Act>
          </div>
        </div>
      </div>
      {held ? (
        <HistoryLayer
          onBack={() => {
            setHeld(false)
            close()
          }}
        />
      ) : null}
      {limit ? (
        <Alert
          open={rehearsal.asking}
          title="Rehearse timings"
          message={`${result} ${limit}`}
          buttons={[{ label: 'Close', onPress: rehearsal.leave }]}
          onBack={goBack}
        />
      ) : (
        <Alert
          open={rehearsal.asking}
          title="Keep these timings?"
          message={result}
          buttons={[
            { label: 'No', onPress: rehearsal.leave },
            { label: 'Yes', onPress: rehearsal.keep, cancel: true },
          ]}
          onBack={goBack}
        />
      )}
    </>
  )
}
