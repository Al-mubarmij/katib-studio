/**
 * A BIO, WRITTEN FOR AN ACCOUNT (ADR 0258 point 17). In the Inspector on a part of the Profile: the day its
 * words are used from, its count, Copy bio, and the posts pinned under it. In the Calendar, the bios
 * that begin on the day pressed.
 *
 * Precedent: `reference/patterns/a-bio-and-the-day-it-changes.md`, in the Inspector's own rows, and on a
 * phone those of `reference/patterns/rows-and-lists-on-a-phone.md`.
 */
import { useId } from 'react'
import { chromeCount, countGraphemes, type Section } from '@katib/core'
import { fromOf, setFrom, type Day } from '@katib/core/posts'
import { bioOf } from '@katib/packs/posts'
import { autoDir, Words } from '@katib/ui'
import { useStudio } from '@/features/session/StudioProvider'
import { factsLine } from '@/shared/FactsDot'
import { FactRow } from '@/shared/phone/controls'
import { ListGroup, ListRow } from '@/shared/phone/rows'
import type { TypeRowProps } from '../typeParts'
import { Row } from '../typeViews/facts'
import { asItGoesOut, postText } from './asPasted'
import { DayField, PickerRow } from './DayField'
import { useMonth } from './month'
import { NEW_BIO, type Month, type NewBio, type Post } from './monthActs'
import { CopyButton } from './PostCounts'
import './profile.css'

/** Under a bio's own words: from when, how long, and Copy. */
export function BioRows({ document, format, section, push }: TypeRowProps & { section: Section }) {
  const { activeProject, changeDocument } = useStudio()
  const { words } = useMonth()
  const id = useId()
  const out = asItGoesOut(document, activeProject)
  const part = out.sections.find((one) => one.id === section.id)
  const text = part ? postText(out, part) : ''
  const from = <DayField id={id} value={fromOf(section)} words={words} onChange={(day: Day | null) => void changeDocument(document.id, (doc) => setFrom(doc, section.id, day), `from:${section.id}`)} />
  // A platform that publishes a limit has its Length above, against it.
  const long = format.structureTemplate.find(({ role }) => role === section.role)?.cap ? null : `${chromeCount(countGraphemes(text))} characters`
  if (push)
    return (
      <>
        <PickerRow label="From" htmlFor={id}>
          {from}
        </PickerRow>
        {long ? <FactRow label="Length" value={long} /> : null}
        <CopyButton text={text} what="Bio" push={push} />
      </>
    )
  return (
    <>
      <Row label="From" htmlFor={id}>
        {from}
      </Row>
      {long ? (
        <Row label="Length">
          <span className="w-value ed-insp-val">{long}</span>
        </Row>
      ) : null}
      <CopyButton text={text} what="Bio" push={push} />
    </>
  )
}

/** The posts pinned on one platform, in the order they go out. */
export const pinnedOn = ({ posts }: Month, platform: string): Post[] => posts.filter((post) => post.pinned && post.platform === platform)

/** The posts that stay at the top of the account. */
export function PinnedCard({ section, push }: TypeRowProps & { section: Section }) {
  const month = useMonth()
  return <PostsCard name="Pinned" month={month} posts={pinnedOn(month, bioOf(section.role)!.id)} facts={(post) => (post.day ? [month.words.short(post.day)] : [])} phone={push !== undefined} />
}

/** The posts that go out on a creator's account, beside the page the creator is sent. */
export function CreatorPosts({ document, push }: TypeRowProps) {
  const month = useMonth()
  return <PostsCard name="Posts" month={month} posts={month.posts.filter(({ creator }) => creator?.id === document.id)} facts={(post) => [...(post.day ? [month.words.short(post.day)] : []), post.stage.label]} phone={push !== undefined} />
}

/** Some of the campaign's posts, in the order they go out. A press goes to one. */
function PostsCard({ name, month, posts, facts, phone }: { name: string; month: Month; posts: readonly Post[]; facts: (post: Post) => string[]; phone: boolean }) {
  if (posts.length === 0) return null
  const day = (post: Post) => facts(post).join(' · ')
  if (phone)
    return (
      <ListGroup heading={name}>
        {posts.map((post) => (
          <ListRow key={post.id} title={post.title} value={day(post)} onPress={() => month.open(post.id)} />
        ))}
      </ListGroup>
    )
  return (
    <section className="ed-insp-card" aria-label={name}>
      <h3 className="w-card-title ed-insp-card-title">{name}</h3>
      <ol className="bio-pinned">
        {posts.map((post) => (
          <li key={post.id} className="w-value">
            <button type="button" className="w-value bio-pinned__post" onClick={() => month.open(post.id)}>
              <Words>{post.title}</Words>
              <span className="w-meta">{factsLine(day(post))}</span>
            </button>
          </li>
        ))}
      </ol>
    </section>
  )
}

/** The facts of a day's new bios, pressed in the Calendar: the day, and each account's words. */
export function NewBioFacts({ month, bio }: { month: Month; bio: NewBio }) {
  const id = useId()
  return (
    <>
      <section className="ed-insp-card" aria-label={NEW_BIO}>
        <h3 className="w-card-title ed-insp-card-title">{NEW_BIO}</h3>
        <Row label="Day" htmlFor={id}>
          <DayField id={id} value={bio.day} words={month.words} onChange={(day) => day && month.moveBio(bio, day, { quiet: true })} />
        </Row>
      </section>
      {bio.parts.map((part) => {
        const { section, label } = part
        return (
          <section key={section.id} className="ed-insp-card" aria-label={label}>
            <h3 className="w-card-title ed-insp-card-title">{label}</h3>
            {section.body.trim() ? (
              <p className="w-body-sm w-cut cal-words" {...autoDir(section.body)}>
                {section.body.trim()}
              </p>
            ) : null}
            <button type="button" className="ed-control ed-control--accent" onClick={() => month.openBio(bio, part)}>
              Open
            </button>
          </section>
        )
      })}
    </>
  )
}
