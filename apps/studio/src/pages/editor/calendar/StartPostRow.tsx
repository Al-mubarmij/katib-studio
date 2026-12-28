/** START POST, on a pillar of the Message (ADR 0258): the menu of kinds, and the post opens empty with
 *  the pillar as its idea. On a phone the pillar's own menu has it (`commands.ts`).
 *
 *  Precedent: `reference/patterns/a-month-of-posts.md` (steps 1 and 2), as an idea starts an episode. */
import { MESSAGE_PAGE } from '@katib/packs/posts'
import { useStudio } from '@/features/session/StudioProvider'
import { ChevronDownIcon } from '@/shared/icons'
import { useType, type TypeRowProps } from '../typeParts'
import { Row } from '../typeViews/facts'
import { MenuButton } from '../typeViews/MenuButton'
import { NAME_FIRST } from './commands'
import { toSameIdea } from './monthActs'
import { kindRows, newPost } from './startPost'

export function StartPostRow({ format, section, push }: TypeRowProps) {
  const studio = useStudio()
  const acts = useType()?.acts
  if (push || !section || format.id !== MESSAGE_PAGE.id || section.role !== format.laneRole) return null
  const idea = section.title.trim()
  return (
    <>
      <Row label="Post">
        {idea ? (
          <MenuButton name="Start post" items={() => kindRows((formatId) => acts && void newPost(studio, acts.goToSection, formatId, { idea }))}>
            Start post
            <ChevronDownIcon size={14} />
          </MenuButton>
        ) : (
          <span className="w-meta ed-insp-val">{NAME_FIRST}</span>
        )}
      </Row>
      {idea ? (
        <Row label="">
          <button type="button" className="ed-control" onClick={() => acts && toSameIdea(acts, studio.activeProject?.id ?? null, [idea])}>
            Same idea
          </button>
        </Row>
      ) : null}
    </>
  )
}
