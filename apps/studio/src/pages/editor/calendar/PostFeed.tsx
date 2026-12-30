/**
 * A POST AS ITS FEED DRAWS IT (ADR 0258; the frames of ADR 0233): at a phone's width, the plate where
 * the picture will be, and the words folded, which `more` opens. A thread is its posts one under
 * another, whole, each with the room X leaves in it. The words are the ones Copy gives, drawn a line at
 * a time in the direction each will be read in.
 *
 * Which parts stand where is the frame's record (`packs/src/posts.ts`), so no platform is named here. What
 * the studio does not hold is a grey bar or an empty plate, as on the ad cards.
 *
 * Precedent: `reference/patterns/a-post-as-the-feed-draws-it.md`.
 */
import { Suspense, lazy, useEffect, useRef, useState, type CSSProperties } from 'react'
import { capSentence, firstStrongDirection, type RowSlot, type LengthCap, type Project, type Section, type StudioDocument } from '@katib/core'
import { autoDir, cn, Words } from '@katib/ui'
import type { PostFrame, PreviewFrame } from '@katib/packs'
import { formatFor } from '@katib/packs'
import { usePictureDrop } from '../pictures/drop'
import { useType } from '../typeParts'
import { asItGoesOut, countPasted, postText } from './asPasted'
import { pictureOfFrame, placeAt, placesIn, shownIn } from './postPictures'
import { digitsOf, sideOfRows } from './slideRows'
import { Film } from './Film'
import { SlidePlate, SlideStrip } from './Slides'
import './feed.css'

/** Fetched with the first post that has a picture. */
const PictureOn = lazy(() => import('../pictures/PictureOn').then((m) => ({ default: m.PictureOn })))

interface PostFeedProps {
  document: StudioDocument
  project?: Pick<Project, 'metadata'> | null
  frame: PreviewFrame & { post: PostFrame }
  /** The part of the page that is selected: a carousel's slide or a film's shot is the one that shows. */
  section?: string | null
  /** Read as a follower reads it, all of it: nothing folded, no count of the room left, and nothing moved. */
  whole?: boolean
  /** Changes the post, where it can be changed here: a picture dropped on its place goes in. */
  change?: (edit: (doc: StudioDocument) => StudioDocument) => void
  /** A slide pressed in the strip, or reached there by a key. */
  onPick?: (sectionId: string, how: 'press' | 'key') => void
}

/** The side the words begin on: by the mark in front of them where there is one, else by their first letter. */
const sideOf = (words: string) => firstStrongDirection(words) ?? undefined

/** The words of a post, folded at so many lines where the frame folds. */
function FeedText({ text, fold }: { text: string; fold?: number }) {
  const words = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [cut, setCut] = useState(false)
  useEffect(() => {
    const element = words.current
    if (!element || !fold) return
    // What is cut is what the browser cut, at the width the feed is drawn: no count foretells it.
    const measure = () => {
      if (!element.classList.contains('w-cut')) return
      const keep = (lines: number) => element.style.setProperty('--lines', String(lines))
      keep(fold)
      setCut(element.scrollHeight > element.clientHeight + 1)
      // Where the cut meets an empty line it moves up to the words before it, so “…” ends them.
      const ends = (line: Element) => Math.abs(line.getBoundingClientRect().bottom - element.getBoundingClientRect().bottom) < 2
      for (let lines = fold - 1; lines > 0 && element.scrollHeight > element.clientHeight + 1 && [...element.children].some((line) => !line.textContent && ends(line)); lines -= 1) keep(lines)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [text, fold, open])
  const folded = fold !== undefined && !open
  return (
    <>
      <div ref={words} className={cn('w-body-sm feed-words', folded && 'w-cut')} style={folded ? ({ '--lines': fold } as CSSProperties) : undefined}>
        {/* A line stands in its own direction, as in the app it is pasted into; an empty one, where the cut may fall, on the side of the words. */}
        {text.split('\n').map((line, at) => (
          <p key={at} {...(line.trim() && autoDir(line))}>
            {line || <br />}
          </p>
        ))}
      </div>
      {cut ? (
        <button type="button" className="w-body-sm feed-more" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'less' : 'more'}
        </button>
      ) : null}
    </>
  )
}

/** The picture in one place of a post, as its feed crops it, or nothing. Its own words say it, and where it
 *  has none, its alt text. */
export function PostPicture({ document, on }: { document: StudioDocument; on: string }) {
  const [shown, frame] = [shownIn(document, on), pictureOfFrame(document)]
  if (!shown || !frame) return null
  const alt = document.sections.find(({ role }) => role !== undefined && role === frame.alt)?.body.trim() ?? ''
  return (
    <Suspense fallback={null}>
      <PictureOn document={document} {...shown} shape={frame.shape} alt={on === '' ? alt : ''} />
    </Suspense>
  )
}

const Account = () => (
  <div className="feed-account" aria-hidden="true">
    <span className="feed-account__picture" />
    <span className="feed-account__name" />
  </div>
)

/** The slide that shows: the one the caret is in, or the last one looked at. */
function useOpenSlide(slides: readonly Section[], section: string | null | undefined, caret: () => string | undefined, onPick: PostFeedProps['onPick']) {
  const [held, setHeld] = useState<{ section: typeof section; id: typeof section }>(() => ({ section, id: section ?? caret() }))
  if (held.section !== section) setHeld({ section, id: slides.some(({ id }) => id === section) ? section : held.id })
  return {
    open: Math.max(0, slides.findIndex(({ id }) => id === held.id)),
    onOpen: (at: number, how: 'press' | 'key') => {
      const id = slides[at]!.id
      setHeld({ section, id })
      onPick?.(id, how)
    },
  }
}

export function PostFeed({ document, project, frame: { post }, section: selected, onPick, change, whole = false }: PostFeedProps) {
  const out = asItGoesOut(document, project)
  const written = (roles: readonly string[]) => out.sections.filter(({ role, body }) => role !== undefined && roles.includes(role) && body.trim())
  const textOf = (section: Section | undefined) => section && postText(out, section)
  const posts = written(post.words)
  const thread = post.words.length > 1
  const on = textOf(post.plate && written(post.plate.on)[0])
  const shows = textOf(post.plate && written(post.plate.shows)[0])
  const slot = formatFor(document.formatId)?.structureTemplate.find((one): one is RowSlot => one.rows !== undefined && one.role === post.slides)
  const slides = slot ? out.sections.filter(({ role }) => role === slot.role) : []
  const acts = useType()?.acts
  const fold = whole ? undefined : post.fold
  const { open, onOpen } = useOpenSlide(slides, selected, () => (whole ? undefined : acts?.caret()?.sectionId), onPick)
  const side = sideOfRows(out, slides, 'ltr')
  const cover = post.picture?.cover ? shownIn(document, '')?.picture.id : undefined
  const drop = usePictureDrop(document, change ? (slides[open]?.id ?? placeAt(document, selected) ?? placesIn(document)[0] ?? null) : null, change ?? (() => {}))
  const caps = thread && !whole ? formatFor(document.formatId)?.structureTemplate : undefined
  const roomIn = (section: Section, cap: LengthCap | undefined) => cap && capSentence(countPasted(document, project, section, cap), cap.unit)

  const card = (section: Section | undefined, plate: boolean) => {
    const words = textOf(section)
    const place = thread ? (section?.id ?? '') : ''
    const shot = slides.length === 0 && shownIn(document, place) !== null
    const under = post.picture?.under === true
    const picture = <PostPicture document={document} on={place} />
    const plated = plate || (shot && !thread) ? (
      <div className={under ? 'feed-plate feed-shot' : 'feed-plate'}>
        {on ? <Words as="p" className="w-prose feed-plate__words">{on}</Words> : null}
        {shows ? <Words as="p" className="w-meta feed-plate__shows">{shows}</Words> : null}
        {shot ? picture : null}
      </div>
    ) : null
    const room = section && caps && roomIn(section, caps.find(({ role }) => role === section.role)?.cap)
    return (
      <div className="feed-card picture-drop" key={section?.id ?? 'none'} {...drop}>
        {post.account ? <Account /> : null}
        {slides.length > 0 ? (
          <SlidePlate slides={slides} open={open} side={side} digits={digitsOf(project, side)} picture={<PostPicture document={document} on={slides[open]!.id} />} />
        ) : under ? null : (
          plated
        )}
        {words === undefined ? (
          <p className="w-empty feed-text">Nothing written yet</p>
        ) : (
          // `more` stands on the side the words begin; each line below has a direction of its own.
          <div className="feed-text" dir={sideOf(words)}>
            <FeedText text={words} fold={fold} />
          </div>
        )}
        {under ? (thread && shot ? <div className="feed-shot">{picture}</div> : plated) : null}
        {room ? <p className="w-meta feed-room">{room}</p> : null}
      </div>
    )
  }
  if (post.film) {
    const words = textOf(posts[0])
    return (
      <div className="feed">
        <Film document={out} project={project} film={post.film} coverId={cover} cover={cover && <PostPicture document={document} on="" />} pictureAt={(id) => <PostPicture document={document} on={placeAt(document, id) ?? ''} />} drop={drop} caption={words && <FeedText text={words} fold={fold} />} section={selected ?? (whole ? undefined : acts?.caret()?.sectionId)} onPick={onPick} />
      </div>
    )
  }
  const plate = post.plate !== undefined && (!post.plate.ifShown || on !== undefined || shows !== undefined)
  return (
    <div className="feed">
      {thread && posts.length > 0 ? posts.map((section) => card(section, false)) : card(posts[0], plate)}
      {slot && slides.length > 1 ? (
        <SlideStrip slides={slides} open={open} side={side} word={slot.label} pictureAt={(id) => <PostPicture document={document} on={id} />} many={slot.rows.many} onOpen={onOpen} onMove={whole ? undefined : (from, to) => acts?.moveSection(slides[from]!.id, slides[to]!.id)} />
      ) : null}
    </div>
  )
}
