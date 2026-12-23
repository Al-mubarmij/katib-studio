/**
 * Packaging DESTINATION profiles (DATA, ADR 0002; contract in ADR 0024).
 *
 * A packaging profile is everything the studio knows about the place a video is
 * published to: the field limits that place enforces, the rules it applies to
 * chapters, the surfaces a viewer meets the packaging on, and the plain sentences
 * that say where each of those facts came from.
 *
 * It is DATA for the same reason a Format is: these numbers belong to somebody
 * else's product and they change. When YouTube moves a limit, this file changes and
 * no component does. A second destination is a second record, not a second panel.
 *
 * TWO KINDS OF NUMBER, kept apart on purpose (ADR 0004 — an honest label rides with
 * every proxy):
 *
 *  - a **limit** is enforced by the destination. Over it, the field is refused. We
 *    can state it as a fact, and we cite where it is written down.
 *  - an **estimate** is how much of the field a viewer typically sees before it is
 *    cut off. YouTube publishes NO number for this, and the figures in circulation
 *    come from creator tooling, disagree with each other, and depend on the viewer's
 *    screen. So an estimate is always labelled as an estimate, is never coloured as
 *    an error, and never blocks anything.
 *
 * A THIRD fact this profile deliberately does NOT carry (ADR 0208): the POSTURE — what
 * YouTube actually does with text past a limit, refuse it or accept and fold it. The
 * shape has a `posture` field and a `postureSource` beside it, and no field here
 * declares either, because the 2026-09-04 pass could not reach a first-party Google
 * page that states it (`research/destination-caps-and-counting.md` records the block
 * and the exact pages a later pass must fetch). An unstated posture is not "refuses";
 * it is a fact we do not have, and no surface claims one.
 *
 * Nothing here scores, grades or predicts. There is no "SEO score", no traffic
 * light, no click likelihood, and no verdict on the writer's sentence.
 *
 * `sponsorFields` (P5, ADR 0080) reuses `BriefField`'s own shape rather than inventing a
 * second one — the same "who funded/supplied/restricted this" fields the FTC's
 * disclosure rule (16 CFR 255.5) and YouTube's own paid-promotion tick-box both name,
 * composed into `disclosureLine`'s starting sentence rather than replacing it. They live
 * HERE rather than on the Brief because the Brief's own four fields are a closed,
 * owner-decided set (see its own file header) and because these compose directly into a
 * Packaging action, the same "closer USAGE fit" the grounding pass weighed
 * (`reference/p5-grounding-2026-08-22.md` §1, Fork B).
 */
import { type Format, type LengthCap } from '@katib/core'

import { type BriefField } from './briefProfiles'

/**
 * A field the destination enforces a hard character limit on.
 *
 * As of ADR 0208 this IS core's `LengthCap` — the same shape a Format's `hardCap` and
 * a `SectionSlot.cap` use, so one counter (`capCount`) reads all three and the studio
 * stopped spelling "a maximum somebody else published" three different ways. The
 * field names did not move: `max` and `limitSource` are what the shape already called
 * them, which is why every reader of this record is unchanged.
 *
 * What it gained: `countedIn` (some destinations count bytes, not characters),
 * `alsoCapped` (some state the SAME field's limit twice, in two units — see the
 * description below), and `posture` with its own citation (what the destination does
 * past the cap). All three are optional, and an undeclared one is not a default to be
 * assumed — it is a fact this profile does not have.
 */
export type PackagingFieldRule = LengthCap

/** The destination's rules for chapter timestamps written into the description. */
export interface PackagingChapterRule {
  /** The exact first timestamp the destination requires. */
  firstStamp: string
  /** How many timestamps it needs before it will read them as chapters at all. */
  minCount: number
  /** The shortest a single chapter may be, in seconds. */
  minSeconds: number
  limitSource: string
}

/** Guidance the destination does NOT enforce, kept plainly marked as convention. */
export interface PackagingConventionRule {
  low: number
  high: number
  /** Whose convention this is. Never presented as a rule the destination applies. */
  source: string
}

/**
 * A zone of a surface's frame the destination's own UI, or its own cropping, tends to
 * cover — a thumbnail/title SAFE-AREA guide (PRESS-004,
 * `reference/p6-grounding-2026-08-22.md` §1). Every number here is drawn from
 * `research/packaging-safe-area-and-crop-zones.md`: one real Google-published artifact
 * (the Shorts 9:16 safe-zone overlay) and, for everything else, the same
 * creator-tooling consensus tier `visibleEstimate` already carries — so every zone
 * states `estimateSource` and none is coloured as an error (ADR 0004).
 *
 * Positioned PHYSICALLY (top/left/width/height as percent of the frame), never with
 * logical (start/end) properties: a destination's own UI chrome — a duration badge, a
 * mobile crop — sits at a fixed screen position regardless of the writer's interface
 * language, unlike the writer's own text, which the frame already renders through
 * `<Bidi>`.
 */
export interface PackagingSafeZone {
  id: string
  /** Plain label, drawn on the zone and read out in the notes list beside it. */
  label: string
  /**
   * A COVER zone is a UI element likely to sit ON TOP of the writer's own words (a
   * badge, a progress bar). A CROP zone is cut AWAY entirely on some device/surface —
   * a different fact, so it draws differently (a dim, not a dashed box).
   */
  kind: 'cover' | 'crop'
  /** The zone's box within the frame, in percent (0–100) of its width/height. */
  box: { top: number; left: number; width: number; height: number }
  /** Never a `limitSource`: nothing here is a destination-published number. */
  estimateSource: string
}

/** One place a viewer meets the packaging. Drawn as a frame with slots. */
export interface PackagingSurface {
  id: string
  /** The name creators already use for this place. */
  label: string
  /** One plain sentence: where this is, and which fields it actually shows. */
  blurb: string
  /**
   * The safe-area zones to overlay on this surface's frame, if any (PRESS-004). Omitted
   * or empty means this surface draws no zones — most don't; only the surfaces where a
   * real, cited hazard exists (the plain thumbnail image, and the mobile crop) do.
   */
  safeAreas?: readonly PackagingSafeZone[]
}

export interface PackagingProfile {
  /** Stable id. Named by a project type; never renamed. */
  id: string
  /** The destination in plain words — the name the writer knows it by. */
  label: string
  title: PackagingFieldRule
  description: PackagingFieldRule & { foldEstimate: number }
  tags: PackagingFieldRule
  chapters: PackagingChapterRule
  thumbnailTextWords: PackagingConventionRule
  /** The surfaces the preview can draw, in the order the selector shows them. */
  surfaces: readonly PackagingSurface[]
  /**
   * What the destination itself says about how much a field matters. Quoted, with
   * the source, so it reads as their statement rather than our opinion.
   */
  tagsNote: string
  /** What the destination requires when a video is sponsored. */
  paidPromotionNote: string
  /**
   * A starting disclosure line the writer can drop into the description and then
   * edit. It is a starting point, not legal advice, and it says the one thing
   * writers most often get wrong: the description alone is not enough.
   */
  disclosureLine: string
  disclosureNote: string
  /**
   * The fields "Add a sponsorship line" composes into a starting sentence, in place of
   * `disclosureLine`'s one fixed string once any of them is filled (P5, ADR 0080). The
   * SAME `BriefField` shape ADR 0026's Brief fields use — id/label/help/shape/
   * placeholder — because a second destination with a different disclosure convention is
   * a second data record, not a second component (ADR 0002).
   */
  sponsorFields: readonly BriefField[]
  /** How the destination treats a pinned comment. */
  pinnedCommentNote: string
  /**
   * The destination's own SCHEDULED-START mechanism, when it has one (ADR 0144).
   *
   * OPTIONAL, and that is the point (ADR 0002, the feature-availability-is-data rule):
   * a destination that does not premiere a video at an announced moment declares
   * nothing here and the field never appears — the same posture `shortDocument` takes
   * one file over. It is DATA rather than a field in the view because the mechanism is
   * the destination's, not this studio's: another place would name it differently, or
   * not have it at all.
   *
   * It lives in PACKAGING and not with the teaser deliverable on purpose. A premiere
   * moment is a structured platform fact about the VIDEO, the same kind of thing as
   * the title, the description and the tags beside it — one fact, one home (ADR 0013).
   * The teaser page reads it back; it never keeps a second copy.
   */
  premiere?: {
    /** The writer-facing name of the field. Never an internal id. */
    label: string
    /** One plain sentence: what the moment is, and what the studio does and does not do with it. */
    note: string
    /** Where the mechanism is published, quoted the way every `limitSource` here is. */
    source: string
  }
  /** How long an opening the destination measures (ADR 0257 VD-12). Absent where it measures none. */
  opening?: {
    seconds: number
    limitSource: string
    /** The Formats it does not measure. */
    notFor: readonly string[]
  }
  /** The destination's own test of candidates against each other (ADR 0257 VD-12). */
  test?: {
    /** Its name there. */
    label: string
    /** The most of one kind it takes. */
    max: number
    limitSource: string
    /** The Formats it does not test. */
    notFor: readonly string[]
  }
}

/**
 * YouTube, as of the 2026-08-16 research pass. Every `limitSource` below points at
 * something published by Google; every estimate points at creator tooling and says
 * so. See `docs/_archive/2026-09-11/long-video-project-buildplan-WORKING-2026-08-16.md`
 * §4a and the ADR 0024 research record.
 */
export const YOUTUBE_PACKAGING_PROFILE: PackagingProfile = {
  id: 'packaging.youtube',
  label: 'YouTube',
  title: {
    max: 100,
    visibleEstimate: 60,
    limitSource: 'YouTube Help: video titles have a limit of 100 characters.',
    estimateSource:
      'An estimate from creator tooling, not a YouTube number — YouTube only says viewers may see part of your title. How much shows depends on the screen.',
  },
  description: {
    max: 5000,
    foldEstimate: 157,
    limitSource: 'YouTube Help: video descriptions have a limit of 5,000 characters.',
    estimateSource:
      'An estimate from creator tooling, not a YouTube number. Where “Show more” falls depends on the screen, and a line break moves it.',
    // The SECOND cap on the same field, and the reason `alsoCapped` exists (ADR 0208).
    // ADR 0024's own research note recorded it in 2026-08-16 and nothing was done with
    // it: "5,000 (stated as characters in the Help pages and as *bytes* in the Data API
    // — very different numbers for Arabic)". The description panel has shown the byte
    // count beside the character count ever since, as a footnote — while the COUNTER
    // beside it counted characters only. So an Arabic writer at 2,700 characters read
    // "2,300 characters remaining" of a field that YouTube's own API had already
    // refused. Declaring the byte limit as a cap of its own is what makes the sentence
    // under the field true in both languages.
    alsoCapped: [
      {
        max: 5000,
        countedIn: 'bytes',
        limitSource:
          'YouTube Data API: the same 5,000 limit, stated in bytes rather than characters. An Arabic letter is two bytes, so an Arabic description reaches it at about half the character count.',
      },
    ],
  },
  tags: {
    max: 500,
    limitSource:
      'YouTube Data API: 500 characters across all tags, including the commas between them.',
  },
  chapters: {
    firstStamp: '00:00',
    minCount: 3,
    minSeconds: 10,
    limitSource:
      'YouTube Help: the first timestamp must be 00:00, there must be at least three in ascending order, and each chapter must run at least 10 seconds.',
  },
  thumbnailTextWords: {
    low: 3,
    high: 5,
    source:
      'A creator-tooling convention, not a YouTube rule. YouTube only says to keep the design simple and the type readable at small sizes.',
  },
  surfaces: [
    {
      id: 'search',
      label: 'Search',
      blurb: 'A search result: the thumbnail beside the title, with the first line or two of the description.',
    },
    {
      id: 'suggested',
      label: 'Suggested',
      blurb: 'The rail beside a playing video. The thumbnail is small and the title has the least room here.',
    },
    {
      id: 'mobile',
      label: 'Mobile',
      blurb: 'A phone feed: a wide thumbnail with the title beneath it, on the narrowest screen.',
      /**
       * The mobile home-feed crop (PRESS-004) — a real, separately-corroborated YouTube
       * behaviour (creator-tooling sources agree it happens, not just what it looks
       * like): the mobile home/explore feed crops a 16:9 thumbnail toward roughly 4:5.
       * The two zone widths are WORKED OUT from those two stated ratios (1 − (4/5) ÷
       * (16/9), split each side), not a third practitioner number — so the crop itself
       * is cited, and the arithmetic that turns it into a percentage is shown, not
       * hidden behind a round guess.
       */
      safeAreas: [
        {
          id: 'mobile-crop-left',
          label: 'Cropped on mobile',
          kind: 'crop',
          box: { top: 0, left: 0, width: 27.5, height: 100 },
          estimateSource:
            'Creator-tooling consensus: YouTube’s mobile home feed crops a 16:9 thumbnail toward roughly 4:5 — worked out here as ~27.5% off each side. Keep faces and key text out of the outer thirds. Not a YouTube-published number.',
        },
        {
          id: 'mobile-crop-right',
          label: 'Cropped on mobile',
          kind: 'crop',
          box: { top: 0, left: 72.5, width: 27.5, height: 100 },
          estimateSource:
            'Creator-tooling consensus: YouTube’s mobile home feed crops a 16:9 thumbnail toward roughly 4:5 — worked out here as ~27.5% off each side. Keep faces and key text out of the outer thirds. Not a YouTube-published number.',
        },
      ],
    },
    {
      id: 'thumbnail',
      label: 'Thumbnail only',
      blurb: 'The image on its own, with your thumbnail text and the duration badge that sits over its corner.',
      /**
       * The two UI elements creator tooling agrees sit over a thumbnail's own corner
       * (PRESS-004) — the duration badge always visible, and the partial-watch progress
       * bar shown only once a viewer has started the video. Neither number is
       * YouTube-published (`research/packaging-safe-area-and-crop-zones.md`).
       */
      safeAreas: [
        {
          id: 'duration-badge',
          label: 'Duration badge',
          kind: 'cover',
          box: { top: 85, left: 85, width: 15, height: 15 },
          estimateSource:
            'Creator-tooling convention (thumbnail-tool guides): the duration badge sits in the bottom-right corner — avoid the bottom-right ~15% of the image. Not a YouTube-published number.',
        },
        {
          id: 'progress-bar',
          label: 'Progress bar (once partly watched)',
          kind: 'cover',
          box: { top: 95, left: 0, width: 100, height: 5 },
          estimateSource:
            'Creator-tooling convention: a red partial-watch progress bar covers roughly the bottom 5% of the thumbnail’s height, shown only once a viewer has partly watched the video. Not a YouTube-published number.',
        },
      ],
    },
    /**
     * HOME — added N5, and it is a DELIBERATE revisit of a deferral, not an oversight
     * being tidied up. ADR 0024 listed "fake neighbour tiles" and "a Home preview
     * surface" in its Not-included section, and the reason was sound: a home feed is
     * mostly OTHER people's videos, and drawing invented titles and view counts around
     * the writer's own would be exactly the fabrication ADR 0004 forbids.
     *
     * What changed is the drawing, not the rule. The neighbours are drawn as plainly
     * empty grey tiles — no titles, no channels, no counts, nothing invented — and the
     * frame says in words that they stand for other videos the studio knows nothing
     * about. That keeps every one of ADR 0024's own four rules, and it answers the one
     * question the other four surfaces cannot: a title that reads well alone reads
     * differently in a grid, where it is competing for the same glance.
     */
    {
      id: 'home',
      label: 'Home feed',
      blurb:
        'A grid of videos, with yours among them. The grey tiles stand for other videos the studio knows nothing about.',
    },
  ],
  tagsNote:
    'YouTube says tags “play a minimal role in your video’s discovery”, and that the title, thumbnail and description matter more.',
  paidPromotionNote:
    'If the video is sponsored, YouTube asks you to tick “paid promotion” in the upload details. That is separate from what you write here.',
  disclosureLine: 'This video is sponsored. Thank you to [sponsor] for supporting the channel.',
  disclosureNote:
    'A starting line to edit, not legal advice. The US FTC says a disclosure in the description alone is not enough for a video — it has to be in the video itself, where viewers will not miss it.',
  sponsorFields: [
    {
      id: 'funder',
      label: 'Who funded or supplied this',
      help: 'Who paid for, or gave you, what you are covering. The FTC calls this a material connection.',
      shape: 'line',
      placeholder: 'e.g. Acme Co. paid for this video · Acme Co. supplied the product free',
    },
    {
      id: 'restriction',
      label: 'What they restricted, if anything',
      help: 'A full sentence; it is appended as one.',
      shape: 'line',
      placeholder: 'e.g. They had no editorial control over the script · No restrictions',
    },
  ],
  pinnedCommentNote:
    'A normal comment you pin after publishing. Only one can be pinned at a time, and on a phone viewers have to open the comments to see it.',
  // ADR 0144. YouTube's own scheduled-start mechanism, from Google's own Help pages
  // "Premiere a new video" and "Customise your Premiere" (checked 2026-08-27;
  // `research/episode-teaser-and-announcement-assets.md` §1b). The countdown length is
  // deliberately NOT a field here: it is a platform setting, not written material (§3
  // item 4 of the same entry).
  premiere: {
    label: 'Premiere time',
    note: 'The moment the video goes live and its page starts counting down. You set it on YouTube when you schedule the upload; writing it here is how the teaser post knows what to announce.',
    source:
      'YouTube Help: scheduling a Premiere publishes a watch page straight away, and plays a countdown of one to five minutes at the time you set.',
  },
  // ADR 0257 VD-12. Both from YouTube Help, read 2026-12-23: answers 9314415 and 16391400
  // (`reference/patterns/a-set-of-candidates-to-test.md`). The intro report needs a video of 60
  // seconds, and the studio's Short stops at 45.
  opening: {
    seconds: 30,
    limitSource: 'YouTube Help: the intro is measured by how many viewers are still watching after the first 30 seconds.',
    notFor: ['format.short-video'],
  },
  test: {
    label: 'A/B test',
    max: 3,
    limitSource:
      'YouTube Help: a test takes up to 3 titles and 3 thumbnails. Shorts and scheduled lives cannot be tested, and a Premiere can only after it ends.',
    notFor: ['format.short-video'],
  },
}

const PROFILES: Record<string, PackagingProfile> = {
  [YOUTUBE_PACKAGING_PROFILE.id]: YOUTUBE_PACKAGING_PROFILE,
}

/** Every registered destination profile, in registration order. */
export function listPackagingProfiles(): PackagingProfile[] {
  return Object.values(PROFILES)
}

/**
 * Resolve a destination profile by id, or null when the project type declares none.
 * Null is a real answer — a project with no declared destination has no packaging
 * node — so this deliberately does NOT fall back to a default the way `formatFor`
 * does. An unknown id also reads as null rather than silently becoming YouTube.
 */
export function packagingProfileFor(id: string | null | undefined): PackagingProfile | null {
  if (!id) return null
  return PROFILES[id] ?? null
}

/**
 * The destination profile a DOCUMENT of this Format packages for, inside a project of
 * this type (ADR 0169) — the two declarations meeting.
 *
 * The project type names where its production is published; the Format names the
 * destinations it has packaging to write for (`Format.packagingProfileIds`). A Packaging
 * node exists where both say yes, and nowhere else. Before this, a Newsletter, Thread or
 * Article cut from a script inside a YouTube video project was handed the whole YouTube
 * Packaging record — thumbnail words, tags, a pinned comment, chapter findings — because
 * the profile was resolved from the project type alone and the document's own Format was
 * never consulted.
 *
 * Null is a real answer, exactly as it is for `packagingProfileFor` above: this document
 * has no packaging, so no node, no view and no packaging files in its hand-off.
 *
 * What the destination leaves this Format out of is left out here (`notFor`), so a view asks
 * only whether the profile has it.
 */
export function packagingProfileForDocument(
  typeProfileId: string | null | undefined,
  format: Format | null | undefined,
): PackagingProfile | null {
  const profile = packagingProfileFor(typeProfileId)
  if (profile === null) return null
  if (!format?.packagingProfileIds?.includes(profile.id)) return null
  const forThis = <Part extends { notFor: readonly string[] }>(part: Part | undefined) =>
    part?.notFor.includes(format.id) ? undefined : part
  return { ...profile, opening: forThis(profile.opening), test: forThis(profile.test) }
}
