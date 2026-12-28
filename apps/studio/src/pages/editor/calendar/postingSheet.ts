/**
 * THE SHEET SOMEBODY POSTS FROM, out of a campaign's posts (ADR 0258 point 14; jobs 28 and 69): the file in
 * the folder and the page behind a link are both made here. How it reads is `core/postingSheet.ts`'s to
 * say, and which parts of which kind are pasted is the pack's (`packs/postingSheet.ts`).
 *
 * Each text is the one Copy caption gives (`core/postText.ts`). A post with no day is not on it, and one
 * that may not go out yet carries its name, its hour and its stage alone.
 *
 * Drawn from `reference/social-media-in-the-campaign-2026-12-26/07-the-sheet-to-post-from.png`.
 */
import { fileNameStem, type Project, type PublishLanguage, type StudioDocument } from '@katib/core'
import { stageOf } from '@katib/core/episodes'
import { toDo, zoneHere, zoneName, type PostingSheet, type SheetPost } from '@katib/core/postingSheet'
import { dayOf, dayWordsIn, fromOf, hourOf, inOrder, isPinned, makesOf, timeZoneOf } from '@katib/core/posts'
import { bioOf, isFilmed, POST_STAGES } from '@katib/packs/posts'
import { BIO_SAID, MAY_GO_OUT, PASTED, PICTURE_ROLE, STAGES_AR } from '@katib/packs/postingSheet'
import type { PictureOf, Placed } from '../pictures/toSend'
import { asItGoesOut, postText } from './asPasted'
import { creatorIn, creatorsIn } from './creators'
import { pictureOfFrame, placedOn } from './postPictures'
import { postSaid } from './postSaid'
import { sheetNumerals } from './sheetWords'

const WORDS = {
  en: {
    picture: (name: string, by: string) => (name ? `Picture: ${name}${by && `, by ${by}`}` : by && `Picture by ${by}`),
    film: (by: string) => by && `Film by ${by}`,
  },
  ar: {
    picture: (name: string, by: string) => (name ? `الصورة: ${name}${by && `، من ${by}`}` : by && `الصورة من ${by}`),
    film: (by: string) => by && `الفيلم من ${by}`,
  },
}

const rankOf = (role: string | undefined) => PASTED.findIndex((roles) => role !== undefined && roles.includes(role))

/** `posts` with the creators' pages: a post that goes out on a creator's account is theirs to post, and not on it.
 *  `platforms` are the accounts chosen; none given is every one. */
export function postingSheetOf(posts: readonly StudioDocument[], project: Pick<Project, 'id' | 'title' | 'metadata'> | null, language: PublishLanguage, platforms?: ReadonlySet<string>, pictureOf?: PictureOf): PostingSheet {
  const arabic = language.dir === 'rtl'
  const words = arabic ? WORDS.ar : WORDS.en
  const numerals = sheetNumerals(project, arabic)
  const zone = timeZoneOf(project) ?? zoneHere()

  const creators = creatorsIn(posts)
  const sheetPost = (written: StudioDocument): SheetPost[] => {
    if (creatorIn(creators, written)) return []
    const day = dayOf(written)
    const doc = asItGoesOut(written, project)
    const post = postSaid(doc, project, arabic)
    if (!post || !day || (platforms && !platforms.has(post.platform.id))) return []

    const stage = stageOf(doc, POST_STAGES)
    const state = stage.out ? 'published' : MAY_GO_OUT.includes(stage.id) ? 'ready' : 'held'
    const pasted = doc.sections.flatMap((section, at) => (rankOf(section.role) < 0 ? [] : [{ section, at, text: postText(doc, section) }])).filter(({ text }) => text !== '')
    pasted.sort((a, b) => rankOf(a.section.role) - rankOf(b.section.role) || a.at - b.at)
    const picture = doc.sections.find(({ role }) => role === PICTURE_ROLE)?.body.trim().split('\n')[0]?.trim() ?? ''
    const by = makesOf(doc).trim()
    const title = doc.title.trim() || post.said
    const pictures = state === 'held' ? [] : placedOn(written)
    const alt = doc.sections.find(({ role }) => role !== undefined && role === pictureOfFrame(doc)?.alt)?.body.trim() ?? ''
    return [
      {
        on: doc.id,
        day,
        hour: hourOf(doc),
        title,
        place: post.place,
        pinned: isPinned(doc),
        made: isFilmed(doc.formatId) ? words.film(by) : words.picture(picture, by),
        state,
        stage: (arabic && STAGES_AR[stage.id]) || stage.label,
        texts: state === 'held' ? [] : pasted.map(({ section: { id, role }, at, text }) => ({ id, name: post.numbered(at, rankOf(role) === 1) ?? post.labelOf(role), text })),
        ...(pictures.length > 0 && {
          pictures: pictures.map(({ on, file }, at) => ({ key: file.key, alt: on === '' ? alt : '', file: `${fileNameStem(title)}${pictures.length > 1 ? `-${at + 1}` : ''}.jpg`, picture: pictureOf?.(written, on) })),
        }),
      },
    ]
  }

  /** Each bio that begins on a day, first on that day: whoever posts puts it on the account. */
  const said = arabic ? BIO_SAID.ar : BIO_SAID.en
  const bios = posts.flatMap((written) =>
    asItGoesOut(written, project).sections.flatMap((section): SheetPost[] => {
      const [day, account, text] = [fromOf(section), bioOf(section.role), section.body.trim()]
      if (!day || !account || !text || (platforms && !platforms.has(account.id))) return []
      return [{ on: toDo(section.id), day, hour: null, title: said.new, place: account.label, pinned: false, made: '', state: 'ready', stage: '', texts: [{ id: section.id, name: said.one, text: postText(written, section) }] }]
    }),
  )

  return {
    id: project?.id ?? '',
    project: project?.title.trim() ?? '',
    zone: { id: zone, name: zoneName(zone, arabic) },
    posts: [...bios, ...inOrder(posts).flatMap(sheetPost)].sort((a, b) => (a.day < b.day ? -1 : a.day > b.day ? 1 : 0)),
    language,
    numerals,
    days: dayWordsIn(language.code, project),
  }
}

/** The pictures on a sheet: those of the posts that may go out. */
export const picturesOnIt = (sheet: PostingSheet, posts: readonly StudioDocument[]): Placed[] =>
  sheet.posts.flatMap(({ on, pictures }) => (pictures ? placedOn(posts.find(({ id }) => id === on)!) : []))
