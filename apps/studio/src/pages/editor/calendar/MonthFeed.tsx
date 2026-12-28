/**
 * THE MONTH AS ITS FEED (ADR 0258): the posts of the month the Calendar shows, one under another in the
 * order they go out, each whole as a follower reads it, under its day and the day's note. The platform
 * and the idea chosen over the month narrow it too.
 *
 * Precedent: `reference/patterns/a-month-in-its-feed.md`.
 */
import { useEffect, useRef } from 'react'
import { Bidi } from '@katib/ui'
import { monthOf } from '@katib/core/posts'
import { inView, type Month } from './monthActs'
import { WholePost } from './WholePost'

export function MonthFeed({ month, onPress }: { month: Month; onPress: (id: string) => void }) {
  const { words, look } = month
  const list = useRef<HTMLDivElement>(null)
  const posts = inView(month).filter(({ day }) => day !== null && monthOf(day) === month.month)
  const days = [...new Set(posts.map(({ day }) => day!))]
  // The post that was pressed in the month is the one it opens on.
  useEffect(() => {
    // Not returned: scrolling answers with a promise in some browsers, and an effect's answer is its undoing.
    list.current?.querySelector('[aria-pressed="true"]')?.closest('article')?.scrollIntoView({ block: 'start' })
  }, [])
  if (posts.length === 0) return <p className="w-empty post-days">No posts this month.</p>
  return (
    <div ref={list} className="post-days">
      {days.map((day) => (
        <section key={day} className="post-day" aria-label={words.day(day)}>
          <h2 className="w-label post-day__head">
            <Bidi>{words.day(day)}</Bidi>
            {month.notes[day] ? (
              <>
                {' · '}
                <Bidi>{month.notes[day]}</Bidi>
              </>
            ) : null}
          </h2>
          {posts
            .filter((post) => post.day === day)
            .map((post) => (
              <WholePost
                key={post.id}
                post={post}
                project={month.project}
                level={3}
                facts={[...(post.hour ? [words.hour(post.hour)] : []), post.place, post.stage.label, ...(post.unsaved ? ['Unsaved'] : [])]}
                selected={post.id === look.selected}
                onPress={() => onPress(post.id)}
                onOpen={() => month.open(post.id)}
              />
            ))}
        </section>
      ))}
    </div>
  )
}
