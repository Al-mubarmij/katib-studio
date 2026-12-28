/** The account's page beside the Profile (ADR 0258 point 17): the bio the writer is in, or the one used
 *  today, over the posts pinned there. Greys and words, as a post's feed is.
 *
 *  Precedent: `reference/patterns/a-bio-and-the-day-it-changes.md`, where
 *  `reference/patterns/the-reading-pane-beside-the-editor.md` puts it. */
import { wordingOn } from '@katib/core/posts'
import { bioOf } from '@katib/packs/posts'
import { autoDir } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import type { ReadBesidePaneProps } from '../materials/ReadBesidePane'
import { BesidePane } from '../typeViews/BesidePane'
import { asItGoesOut, postText } from './asPasted'
import { pinnedOn } from './BioFacts'
import { useMonth } from './month'
import './feed.css'

export function ProfilePane(pane: ReadBesidePaneProps) {
  const { activeDocument, activeProject } = useStudio()
  const month = useMonth()
  if (!activeDocument) return null
  const bios = asItGoesOut(activeDocument, activeProject).sections.filter(({ role }) => bioOf(role))
  const picked = bios.find(({ id }) => id === pane.section)
  const account = bioOf(picked?.role ?? bios[0]?.role)
  const bio = picked ?? wordingOn(bios.filter(({ role }) => bioOf(role) === account), month.today)
  const words = bio ? postText(activeDocument, bio) : ''
  const pinned = account ? pinnedOn(month, account.id) : []
  return (
    <BesidePane pane={pane} title={account ? `${account.label} profile` : 'Profile'} close="Close preview" resize="Resize preview">
      <div className="profile" dir={month.words.rtl ? 'rtl' : 'ltr'}>
        <div className="feed-account profile__account" aria-hidden="true">
          <span className="feed-account__picture" />
          <span className="feed-account__name" />
        </div>
        {words ? (
          <p className="w-body-sm profile__bio" {...autoDir(words)}>
            {words}
          </p>
        ) : null}
        {pinned.length > 0 ? (
          <ul className="profile__pinned" aria-label="Pinned">
            {pinned.map((post) => (
              <li key={post.id} className="w-label" {...autoDir(post.title)}>
                {post.title}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </BesidePane>
  )
}
