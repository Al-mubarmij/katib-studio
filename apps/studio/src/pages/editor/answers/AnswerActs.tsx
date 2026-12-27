/** APPROVE AND REQUEST A CHANGE, as buttons beside the answers. Somebody with no account signs in
 *  first; for a role that may not comment both stay, greyed, with the comments' own reason
 *  (`comments/CommentCard.tsx`, `CommentAction`). */
import { useStudio } from '@/features/session/StudioProvider'
import { SignInToComment } from '@/features/sharing/react/SignInToComment'
import { Tooltip } from '@/shared/Tooltip'
import { answerLimit } from './answering'

interface Act {
  label: string
  run: () => void
  off?: boolean
  primary?: boolean
}

export function AnswerActs({ acts }: { acts: readonly Act[] }) {
  const studio = useStudio()
  const limit = answerLimit(studio)
  if (studio.liveWithoutAccount && limit !== null && studio.liveRole !== 'viewer') return <SignInToComment />
  return acts.map(({ label, run, off = false, primary = false }) => (
    <Tooltip key={label} label={limit ?? undefined}>
      <button type="button" className={primary ? 'ed-control ed-control--primary' : 'ed-control'} {...(limit === null ? { onClick: run, disabled: off } : { 'aria-disabled': true })}>
        {label}
      </button>
    </Tooltip>
  ))
}
