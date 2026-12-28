/**
 * A POST AMONG OTHERS, WHOLE (ADR 0258; drawing 05): its name, where it goes and when, its stage, and
 * the post as its feed draws it, nothing folded. It is read here and written on its own page.
 *
 * Precedent: `reference/patterns/a-month-in-its-feed.md`, and
 * `reference/patterns/one-idea-on-several-platforms.md`.
 */
import { memo } from 'react'
import type { Project, StudioDocument } from '@katib/core'
import { previewFrameFor, formatFor } from '@katib/packs'
import { autoDir } from '@katib/ui'
import { Facts } from '@/shared/phone/rows'
import type { Post } from './monthActs'
import { PostFeed } from './PostFeed'
import './wholePost.css'

/** Drawn again only when the post itself is another. */
const Feed = memo(function Feed({ document, project }: { document: StudioDocument; project: Project | null }) {
  const frame = previewFrameFor(formatFor(document.formatId))
  return frame?.post ? <PostFeed whole document={document} project={project} frame={{ ...frame, post: frame.post }} /> : null
})

interface WholePostProps {
  post: Post
  project: Project | null
  facts: readonly string[]
  level: 2 | 3
  selected?: boolean
  onPress: () => void
  onOpen?: () => void
}

export function WholePost({ post, project, facts, level, selected, onPress, onOpen }: WholePostProps) {
  const Name = level === 2 ? 'h2' : 'h3'
  return (
    <article className="post-whole">
      <Name className="post-whole__name">
        <button type="button" className="w-row-title post-whole__press" data-post={post.id} aria-pressed={selected} onClick={onPress} onDoubleClick={onOpen} {...autoDir(post.title)}>
          {post.title}
        </button>
      </Name>
      <p className="w-meta post-whole__name">
        <Facts facts={facts} />
      </p>
      <Feed document={post.doc} project={project} />
    </article>
  )
}
