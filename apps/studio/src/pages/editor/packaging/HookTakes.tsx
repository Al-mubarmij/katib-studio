/**
 * THE HOOK, in Packaging (VD-12, ADR 0257): every take of the section the video opens on, how
 * long each runs, and which one is in the script. The takes are the section's own (ADR 0140);
 * choosing here is the choice made there, one step to undo, and the group points to the section
 * for the rest (ADR 0013). The phone's rows (`PhonePackaging.tsx`) read the same `useHook`.
 *
 * The time is counted at the writer's pace, or is the time of a kept read of the same words. It
 * says when the destination's window is near and how far past it a take runs: in the words, with
 * no colour, since the window is what is measured and not a limit.
 *
 * Precedent: `reference/patterns/a-set-of-candidates-to-test.md` (YouTube's intro and its A/B
 * test), in the form of the title candidates above it (ADR 0024).
 */
import { directionOfText, hookSection, hookTakes, paceBasis, type HookTake } from '@katib/core'
import { Bidi, Lines, Words } from '@katib/ui'
import { usePreferences } from '@/features/preferences/PreferencesProvider'
import { useStudio } from '@/features/session/StudioProvider'
import { WhoseRead } from '../rehearsal/YourRead'
import type { PackagingViewProps } from './PackagingView'
import { useWrites } from '@/shared/projectLimit'

/** From this share of the window its time says what the destination measures (`CharacterCount`). */
const NEAR = 0.75

export function useHook({ document, format, profile, onOpenSection }: PackagingViewProps) {
  const { takes, chooseTake } = useStudio()
  const { pace, requestPaceFocus } = usePreferences()
  const basis = paceBasis(document, format, pace)
  const section = hookSection(document)
  return {
    /** Null where this Format's opening is not measured. */
    opening: profile.opening ?? null,
    takes: profile.opening ? hookTakes(document, takes, basis.wpm, format?.timelineLanes.includes('held-beats') === true) : [],
    choose: (id: string | null) => section && id && chooseTake(section.id, id),
    /** Whose pace it is timed at, said where it is not the writer's language's (ADR 0163). */
    note: basis.caution ? (
      <>
        {' '}
        Counted {basis.sentence}{' '}
        <button type="button" className="ed-link" onClick={requestPaceFocus}>
          Set your own pace
        </button>
      </>
    ) : null,
    goTo: section && { title: <>Go to <Bidi>{section.title.trim() || 'Untitled section'}</Bidi></>, run: () => onOpenSection(section.id) },
  }
}

export function HookTime({ take: { seconds, read }, window, destination }: { take: HookTake; window: number; destination: string }) {
  const beside =
    seconds > window
      ? `, ${seconds - window} more than the ${window} ${destination} measures.`
      : seconds >= window * NEAR
        ? `. ${destination} measures the first ${window}.`
        : ''
  const long = `${seconds} ${seconds === 1 ? 'second' : 'seconds'}${beside}`
  return read ? <><WhoseRead by={read.by} />: {long}</> : <>About {long}</>
}

export function HookField(props: PackagingViewProps) {
  const edits = useWrites()
  const { opening, takes, choose, note, goTo } = useHook(props)
  if (!opening) return null
  return (
    <section className="pk-field" aria-labelledby="pk-hook-label">
      <h2 className="w-view-title pk-field__title" id="pk-hook-label">
        Hook
      </h2>
      <p className="w-note pk-field__note">
        {opening.limitSource}
        {note}
      </p>
      <div className="pk-options" role="radiogroup" aria-labelledby="pk-hook-label">
        {takes.map((take, index) => (
          <div className="pk-option" key={take.id ?? ''}>
            <label className="w-label pk-option__primary" {...edits.around}>
              <input type="radio" name="pk-hook" checked={take.live} {...edits.tick(() => choose(take.id))} aria-describedby={edits.described(`pk-hook-${index}`)} />
              <span className="pk-option__primary-label">{take.live ? 'Chosen' : `Choose ${index + 1}`}</span>
            </label>
            <div className="pk-option__field" dir={directionOfText(take.text) ?? undefined}>
              {take.name ? (
                <Words as="p" className="w-label pk-spine__label">
                  {take.name}
                </Words>
              ) : null}
              {take.text.trim() ? (
                <>
                  <Lines className="pk-fold__text" text={take.text} />
                  <span className="w-meta pk-count" id={`pk-hook-${index}`}>
                    <bdi dir="ltr"><HookTime take={take} window={opening.seconds} destination={props.profile.label} /></bdi>
                  </span>
                </>
              ) : (
                <p className="w-empty pk-empty">Nothing written yet.</p>
              )}
            </div>
          </div>
        ))}
      </div>
      {goTo ? (
        <button type="button" className="ed-control pk-btn" onClick={goTo.run}>
          {goTo.title}
        </button>
      ) : null}
    </section>
  )
}
