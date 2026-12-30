/**
 * SAME IDEA (ADR 0258; drawing 05): the posts that carry one pillar of the Message side by side, each as
 * its platform shows it, in the order they go out, and the other pages that carry it by name. A press
 * goes to the page. On a phone they are one under another.
 *
 * Precedent: `reference/patterns/one-idea-on-several-platforms.md`.
 */
import { Bidi, Words } from '@katib/ui'
import { CloseIcon } from '@/shared/icons'
import { ListRow, PlainList } from '@/shared/phone/rows'
import { Tooltip } from '@/shared/Tooltip'
import { useCompactShell } from '@/shared/useCompactShell'
import { EmptyLine, InstrumentScreen } from '../deliverables/phoneInstrument'
import { PaneSwitch } from '../materials/PaneSwitch'
import { Picker } from '../typeViews/Picker'
import { factsOf, useIdea, type Idea } from './useIdea'
import { WholePost } from './WholePost'

const NONE = 'No posts carry this idea yet.'
const counted = ({ posts }: Idea) => `${posts.length} ${posts.length === 1 ? 'post' : 'posts'}`

export function SameIdea() {
  const idea = useIdea()
  return useCompactShell() ? <PhoneIdea idea={idea} /> : <DeskIdea idea={idea} />
}

const Whole = ({ idea, post }: { idea: Idea; post: Idea['posts'][number] }) => (
  <WholePost post={post} project={idea.month.project} level={2} facts={factsOf(idea, post)} onPress={() => idea.month.open(post.id)} />
)

function DeskIdea({ idea }: { idea: Idea }) {
  return (
    <div className="idea-stage">
      <header className="ed-dock-head idea-head">
        <h1 className="w-row-title idea-head__name">
          <span className="w-visually-hidden">Same idea: </span>
          <Bidi>{idea.idea}</Bidi>
        </h1>
        <PaneSwitch name="Idea" rows={idea.ideas.map((one) => ({ kind: 'action', id: `idea.${one}`, label: one, checked: one === idea.idea, run: () => idea.choose(one) }))} />
        <p className="w-meta idea-head__name idea-head__rest">
          {idea.ready ? counted(idea) : null}
          {idea.others.map(({ id, title, sectionId }) => (
            <span key={id}>
              {' · '}
              <button type="button" className="w-meta idea-page" onClick={() => idea.toPage(id, sectionId)}>
                <Words>{title}</Words>
              </button>
            </span>
          ))}
        </p>
        <Tooltip label="Close">
          <button type="button" className="ed-dock-collapse" aria-label="Close" onClick={idea.close}>
            <CloseIcon />
          </button>
        </Tooltip>
      </header>
      {idea.posts.length > 0 ? (
        <ul className="idea-posts" aria-label={idea.idea}>
          {idea.posts.map((post) => (
            <li key={post.id} className="idea-post">
              <Whole idea={idea} post={post} />
            </li>
          ))}
        </ul>
      ) : idea.ready ? (
        <p className="w-empty idea-post">{NONE}</p>
      ) : null}
    </div>
  )
}

function PhoneIdea({ idea }: { idea: Idea }) {
  return (
    <InstrumentScreen title="Same idea" back={{ accessibleName: 'Back', onBack: idea.close }} pushed helpTopic="calendar">
      <div className="tv-phone__pickers">
        <Picker label="Idea" value={idea.idea} rows={idea.ideas.map((one) => ({ id: one, label: one }))} onChoose={idea.choose} />
      </div>
      {idea.ready ? <p className="w-meta tv-phone__counts">{counted(idea)}</p> : null}
      {idea.others.length > 0 ? (
        <PlainList label="Pages">
          {idea.others.map(({ id, title, sectionId }) => (
            <ListRow key={id} title={title} chevron onPress={() => idea.toPage(id, sectionId)} />
          ))}
        </PlainList>
      ) : null}
      {idea.posts.length > 0 ? (
        <div className="post-days">
          {idea.posts.map((post) => (
            <Whole key={post.id} idea={idea} post={post} />
          ))}
        </div>
      ) : idea.ready ? (
        <EmptyLine>{NONE}</EmptyLine>
      ) : null}
    </InstrumentScreen>
  )
}
