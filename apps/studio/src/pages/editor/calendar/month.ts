/**
 * THE POSTS OF A CAMPAIGN, READ WHOLE (ADR 0258): each with its day, its hour, where it goes, its
 * idea and its stage, for the Calendar, the Inspector beside it and a phone's rows. The pages are
 * read and changed by `typeViews/heldPages.ts`.
 *
 * AN IDEA IS A PILLAR OF THE MESSAGE, by its name, which a post carries as a keyword as every page
 * made from the Message does.
 *
 * WHAT IS LOOKED AT (the month, a platform, an idea, the post pressed) is held here for as long as
 * the studio is open, since the Calendar and the Inspector both read it.
 *
 * THE LAST MOVE can be taken back. The studio's Undo is the open page's, and the post that moves is
 * seldom that page: so a move says where the post went, with Undo beside it, and Undo on the
 * keyboard, in the Calendar, takes back the same one.
 */
import { useMemo } from 'react'
import { isolateAuto, type Format, type Section, type StudioDocument } from '@katib/core'
import { stageOf, withStageChosen } from '@katib/core/episodes'
import {
  dayNotesOf,
  dayOf,
  dayWordsIn,
  fromOf,
  hourOf,
  ideaOf,
  inOrder,
  isPinned,
  makesOf,
  monthOf,
  setCreator,
  setDay,
  setFrom,
  setHour,
  setMakes,
  setPinned,
  setPostStage,
  timeZoneOf,
  todayIn,
  weekStartsOf,
  withDayNote,
  withIdea,
  withTimeZone,
  withWeekStarts,
  type Day,
  type WeekStart,
} from '@katib/core/posts'
import { bioOf, CREATOR_PAGE, MESSAGE_PAGE, placeOf, POST_FORMAT_IDS, POST_STAGES, PROFILE_PAGE } from '@katib/packs/posts'
import { infoNotice } from '@/features/session/notice'
import { useStudio } from '@/features/session/StudioProvider'
import { currentWindowClass } from '@/shared/useCompactShell'
import { creatorIn, creatorsIn, type Creator } from './creators'
import type { ProjectViewId } from '../projectTreeModel'
import { useType, type TypeActs } from '../typeParts'
import { changed, useHeldPages } from '../typeViews/heldPages'

export interface Post {
  id: string
  /** Its title, or "Untitled". */
  title: string
  doc: StudioDocument
  day: Day | null
  hour: string | null
  platform: string
  /** "Instagram · Post", and after it whose account it is where that is a creator's. */
  place: string
  creator: Creator | null
  idea: string | null
  stage: NonNullable<Format['stages']>[number]
  pinned: boolean
  /** It has words that wait for Save. */
  unsaved: boolean
}

/** The bios that change on one day, a part of the Profile for each account: one thing to do. */
export interface NewBio {
  /** What the Calendar knows it by, beside its posts. */
  id: string
  day: Day
  /** "Instagram · TikTok". */
  place: string
  parts: readonly { doc: StudioDocument; section: Section; platform: string; label: string }[]
}
export const NEW_BIO = 'New bio'
export const bioId = (day: Day) => `bio:${day}`

/** The days new bios begin, in their order. */
function newBios(pages: readonly StudioDocument[], platform: string | null): NewBio[] {
  const parts = pages.flatMap((doc) =>
    doc.sections.flatMap((section) => {
      const [day, account] = [fromOf(section), bioOf(section.role)]
      return day && account && (platform === null || platform === account.id) ? [{ day, doc, section, platform: account.id, label: account.label }] : []
    }),
  )
  return [...new Set(parts.map(({ day }) => day))].sort().map((day) => {
    const its = parts.filter((part) => part.day === day)
    return { id: bioId(day), day, place: [...new Set(its.map(({ label }) => label))].join(' · '), parts: its }
  })
}

/** "34 posts · 6 approved", one count for each stage in use but the first, which is the rest. */
export const countsOf = (posts: readonly Post[]): string[] => [
  `${posts.length} ${posts.length === 1 ? 'post' : 'posts'}`,
  ...POST_STAGES.slice(1).flatMap((stage) => {
    const at = posts.filter((post) => post.stage === stage).length
    return at === 0 ? [] : [`${at} ${stage.count[at === 1 ? 0 : 1]}`]
  }),
]

const IS_HELD = new Set([...POST_FORMAT_IDS, MESSAGE_PAGE.id, PROFILE_PAGE.id, CREATOR_PAGE.id])
const isHeld = (formatId: string) => IS_HELD.has(formatId)

/** The ideas a Message carries, by name, in its order. */
export const ideasIn = (message: StudioDocument): string[] => message.sections.filter(({ role }) => role === MESSAGE_PAGE.laneRole).flatMap(({ title }) => title.trim() || [])

export interface Look {
  /** The month shown; null is the one with the next post in it. */
  month: string | null
  platform: string | null
  idea: string | null
  selected: string | null
  /** The day whose posts are all shown, or the day a phone's list begins at. */
  day: Day | null
  /** The posts with no day are shown. */
  tray: boolean
  /** The month as its days, or its posts one under another. */
  as: 'month' | 'feed'
  /** The idea Same idea is about, by the names one post carries, and what it was opened from. */
  same: { names: readonly string[]; from: ProjectViewId | null }
}
const FRESH: Look = { month: null, platform: null, idea: null, selected: null, day: null, tray: false, as: 'month', same: { names: [], from: null } }
let look: { projectId: string | null; now: Look } = { projectId: null, now: FRESH }
const seenIn = (projectId: string | null): Look => (look.projectId === projectId ? look.now : FRESH)
const seeIn = (projectId: string | null, next: Partial<Look>) => {
  look = { projectId, now: { ...seenIn(projectId), ...next } }
  changed()
}

/** The view that lays out what carries an idea. */
export const SAME_IDEA = 'type.idea'
/** To what carries the first of these names that is a pillar, and back from there to what is open now. */
export function toSameIdea(acts: Pick<TypeActs, 'view' | 'showView'>, projectId: string | null, names: readonly string[]) {
  seeIn(projectId, { same: { names, from: acts.view === SAME_IDEA ? seenIn(projectId).same.from : acts.view } })
  acts.showView(SAME_IDEA)
}

/** What puts the last move back, page by page. */
let lastMove: { projectId: string | null; back: readonly { id: string; edit: (doc: StudioDocument) => StudioDocument }[] } | null = null

/** The first day of a week where the device is set, or Monday. */
export function deviceWeekStart(): WeekStart {
  const locale = new Intl.Locale(navigator.language) as Intl.Locale & { weekInfo?: { firstDay: number }; getWeekInfo?: () => { firstDay: number } }
  const first = (locale.getWeekInfo?.() ?? locale.weekInfo)?.firstDay
  return first === 7 ? 0 : first === 6 ? 6 : 1
}

export function useMonth() {
  const { activeProject, changeProject, projectLanguage, openDocument, showNotice, unsaved } = useStudio()
  const acts = useType()?.acts
  const { projectId, openId, pages, ready, change } = useHeldPages(isHeld)
  const seen = seenIn(projectId)
  const see = (next: Partial<Look>) => seeIn(projectId, next)

  const ideas = useMemo(() => [...new Set(pages.filter(({ formatId }) => formatId === MESSAGE_PAGE.id).flatMap(ideasIn))], [pages])
  const creators = useMemo(() => creatorsIn(pages), [pages])
  const posts = useMemo<Post[]>(
    () =>
      inOrder(pages.filter(({ formatId }) => placeOf(formatId))).map((doc) => {
        const { platform, kind } = placeOf(doc.formatId)!
        const creator = creatorIn(creators, doc)
        return {
          id: doc.id,
          title: doc.title.trim() || 'Untitled',
          doc,
          day: dayOf(doc),
          hour: hourOf(doc),
          platform: platform.id,
          place: [platform.label, kind, ...(creator ? [isolateAuto(creator.name)] : [])].join(' · '),
          creator,
          idea: ideaOf(doc, ideas),
          stage: stageOf(doc, POST_STAGES),
          pinned: isPinned(doc),
          unsaved: unsaved.has(doc.id),
        }
      }),
    [pages, ideas, creators, unsaved],
  )
  const bios = useMemo(() => newBios(pages, seen.platform), [pages, seen.platform])
  const words = useMemo(() => dayWordsIn(projectLanguage.language, activeProject), [projectLanguage.language, activeProject])
  const today = todayIn(timeZoneOf(activeProject) ?? undefined, new Date())
  const next = posts.find(({ day }) => day !== null && day >= today) ?? posts.findLast(({ day }) => day !== null)

  /** `from` is where it stood before several moves that are one, days tried in the date picker. */
  const move = (id: string, to: Day | null, { quiet = false, from }: { quiet?: boolean; from?: Day | null } = {}) => {
    const post = posts.find((one) => one.id === id)
    if (!post || post.day === to) return
    const was = from === undefined ? post.day : from
    lastMove = { projectId, back: [{ id, edit: (doc) => (dayOf(doc) === to ? setDay(doc, was) : doc) }] }
    change(id, (doc) => setDay(doc, to))
    if (!quiet) showNotice({ ...infoNotice(moved(post.title, to)), action: { label: 'Undo', run: undoMove } })
  }
  const moved = (title: string, to: Day | null) => (to ? `“${isolateAuto(title)}” moved to ${isolateAuto(words.day(to))}` : `“${isolateAuto(title)}” has no day now`)
  /** Takes the last move back, while the post is still where it went. False where there is none. */
  const undoMove = (): boolean => {
    const last = lastMove
    if (!last || last.projectId !== projectId) return false
    lastMove = null
    for (const { id, edit } of last.back) change(id, edit)
    return true
  }
  /** Every bio that begins on one day, to another day. */
  const moveBio = (bio: NewBio, to: Day, { quiet = false, from = bio.day }: { quiet?: boolean; from?: Day } = {}) => {
    const onIts = (edit: (doc: StudioDocument, part: string) => StudioDocument) => [...new Set(bio.parts.map(({ doc }) => doc.id))].map((id) => ({ id, edit: (doc: StudioDocument) => bio.parts.reduce((now, part) => (part.doc.id === id ? edit(now, part.section.id) : now), doc) }))
    lastMove = { projectId, back: onIts((doc, part) => (doc.sections.some((section) => section.id === part && fromOf(section) === to) ? setFrom(doc, part, from) : doc)) }
    for (const { id, edit } of onIts((doc, part) => setFrom(doc, part, to))) change(id, edit)
    see({ selected: bioId(to) })
    if (!quiet) showNotice({ ...infoNotice(moved(NEW_BIO, to)), action: { label: 'Undo', run: undoMove } })
  }

  return {
    /** Every post has been read. */
    ready,
    /** The project as it goes out with a post: its numerals. */
    project: activeProject,
    posts,
    /** The bios that change, of the platform in view. An idea is a post's, and a bio is under none. */
    bios: seen.idea === null ? bios : [],
    ideas,
    creators,
    words,
    today,
    notes: dayNotesOf(activeProject),
    weekStarts: weekStartsOf(activeProject) ?? deviceWeekStart(),
    look: seen,
    month: seen.month ?? monthOf(next?.day ?? today),
    /** The post the Inspector describes: the one pressed. */
    selected: posts.find(({ id }) => id === seen.selected) ?? null,
    see,
    /** The day's new bios, where they are what is pressed. */
    selectedBio: bios.find(({ id }) => id === seen.selected) ?? null,
    move,
    moveBio,
    moved,
    undoMove,
    change,
    /** Opens a post, the caret after the words of its first part; on a phone at its top, with no keyboard. */
    open: (id: string) => {
      const first = posts.find((post) => post.id === id)?.doc.sections[0]
      if (acts && first && currentWindowClass() !== 'compact') acts.goToSection(id, first.id, { start: first.body.length, end: first.body.length })
      else if (id === openId) acts?.showView(null)
      else void openDocument(id)
    },
    /** To the first of a day's bios, on its page. */
    openBio: ({ parts }: NewBio, { doc, section } = parts[0]!) => acts?.goToSection(doc.id, section.id, currentWindowClass() === 'compact' ? undefined : { start: section.body.length, end: section.body.length }),
    /** What else carries a post's idea. */
    sameIdea: (idea: string) => acts && toSameIdea(acts, projectId, [idea]),
    note: (day: Day, note: string) => changeProject((project) => withDayNote(project, day, note)),
    setWeekStarts: (starts: WeekStart | null) => changeProject((project) => withWeekStarts(project, starts)),
    setTimeZone: (zone: string | null) => changeProject((project) => withTimeZone(project, zone)),
    timeZone: timeZoneOf(activeProject),
    chosenWeekStart: weekStartsOf(activeProject),
  }
}

export type Month = ReturnType<typeof useMonth>

/** The posts in view: one platform's, or one idea's. */
export const inView = ({ posts, look: { platform, idea } }: Month): Post[] => posts.filter((post) => (platform === null || post.platform === platform) && (idea === null || post.idea === idea))

/** What the writer can change about one post, for a desk's fields and a phone's alike. */
export const actsOn = (month: Month, { id, doc }: Pick<Post, 'id' | 'doc'>) => ({
  title: (title: string) => month.change(id, (cur) => (cur.title === title ? cur : { ...cur, title }), 'title'),
  day: (day: Day | null) => month.move(id, day, { quiet: true }),
  hour: (hour: string | null) => month.change(id, (cur) => setHour(cur, hour), 'hour'),
  idea: (idea: string | null) => month.change(id, (cur) => withIdea(cur, idea, month.ideas)),
  stage: (stage: string) => month.change(id, (cur) => withStageChosen(setPostStage(cur, stage, POST_STAGES), POST_STAGES)),
  creator: (creator: string | null) => month.change(id, (cur) => setCreator(cur, creator)),
  makes: (makes: string) => month.change(id, (cur) => setMakes(cur, makes), 'makes'),
  pinned: (pinned: boolean) => month.change(id, (cur) => setPinned(cur, pinned)),
  typed: { title: doc.title, makes: makesOf(doc) },
})
