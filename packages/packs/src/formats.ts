/**
 * First-party Format records (DATA, ADR 0002). Ported from the `tableread`
 * prototype's cluster. Three peers to start (ADR 0007 — every format is a
 * first-class starting point, none is THE source you must go through):
 * Video script, Short, Newsletter. N9 adds two more, both of them things a video
 * script is repurposed INTO rather than started as: Thread and Article (ADR 0038).
 * They are peers too — File ▸ New offers every Format, as it always has.
 *
 * Roadmap row 0 adds the sixth, and the first that belongs to no video's job at all: the
 * Message, the source document of the Campaign project type (ADR 0158). It is where this
 * file's video assumption first shows itself — every Format above it points
 * `deliverableSetIds` at `publish.long-video`, the Message points at its own campaign
 * set, and the three written Formats now declare BOTH, because a newsletter, an article
 * and a thread are assets of a campaign as truly as they are cuts of a video script.
 *
 * A Format is a document's WRITING SURFACE. The production kind of a whole project
 * is a project type (`projectTypes.ts`) — "YouTube video" is one of those, and it
 * contains a Script document written in the "Video script" format (ADR 0023).
 *
 * Leaf-pack ids referenced here (previewLenses / shipPresets) are seeded now and
 * wired as those surfaces land; dangling ids stay inert. `repurposeTargets` is no
 * longer one of those: N9 made it live, and it is now the declaration seam File ▸ New
 * from Script reads (ADR 0038).
 */
import { ENGLISH_SPEAKING_SOURCE, READING_PACE_SOURCE, type Format, type LengthCap } from '@katib/core'

export const LONG_VIDEO_FORMAT: Format = {
  // The stored id and family stay `long-video` on purpose: every document already on
  // disk carries this `formatId`, and renaming it would silently fall every one of
  // them through `formatFor`'s fallback. Only the writer-facing label changes here
  // (ADR 0023) — the rename is data-only and nothing on disk is rewritten.
  id: 'format.long-video',
  family: 'long-video',
  label: 'Video script',
  lengthUnit: 'run-min',
  tempoWpm: 150, // spoken tempo, slower than the 240-wpm reading default
  // The honest clock (ADR 0042 §1): this is the published ENGLISH speaking range, cited
  // by `pace.ts`'s own constant — never restated in this file's own words.
  tempoSource: ENGLISH_SPEAKING_SOURCE,
  // A long-form video is landscape, and its Preview frame falls back to a talking head where
  // a passage carries no shot mark — both DATA per Format (ADR 0076, ADR 0002), read by the
  // Preview lens rather than hardcoded to appear for every project.
  aspectRatio: '16:9',
  defaultFrameKind: 'footage.talking-head',
  editorSurface: 'teleprompter',
  structureTemplate: [
    { role: 'hook', label: 'Hook', max: 1, hint: 'Earn the next 30 seconds.' },
    { role: 'context', label: 'Context' },
    { role: 'payoff', label: 'Payoff beat' },
    // A neutral role for a long script's middle stretches that are not a special beat
    // (C-072, ADR 0097). Labelled "Section" rather than "Chapter": Packaging already
    // shows an automatic, per-section "Chapter" timestamp list derived from the WHOLE
    // document (`derivedChapters()`), so that word already means something else and
    // different here. "Section" is not new vocabulary — Newsletter and Article already
    // use the identical role for the identical generic-content meaning, just extended to
    // a third Format. `seed: false` for the same reason `sponsor` below has it: this is a
    // role the writer can GIVE a section, not one every new script starts with.
    { role: 'section', label: 'Section', seed: false, hint: 'An ordinary part of the script.' },
    // A sponsor read is a real kind of beat in a video script and is marked as one in
    // trade practice, so it is a ROLE here rather than a section the writer has to
    // remember to label by hand. `seed: false` keeps it out of a new script: most
    // videos have no sponsor, and starting every one with an empty "Sponsor read"
    // would be the studio assuming something about the writer's video.
    //
    // Marking it is what makes it visible in the outline and in the shot list; the
    // DISCLOSURE itself is a separate promise the Packaging node already carries
    // (ADR 0024's FTC line), because a description alone is not a disclosure.
    {
      role: 'sponsor',
      label: 'Sponsor read',
      seed: false,
      hint: 'A paid read. Say it in the video itself, not only in the description.',
    },
    { role: 'cta', label: 'CTA', max: 1 },
  ],
  /**
   * THE SHELF'S LANES — what the bottom dock shows that nothing else does (revised N5,
   * design audit §C, cited there as DA-C).
   *
   * Two lanes came off, both because they were a THIRD rendering of data that already
   * had two homes:
   *  · `sections` duplicated the Navigator tree (every section, in order) AND the Skim
   *    lens (title + opening line + count for every section). Its card even derived the
   *    same opening line Skim does.
   *  · `reels` duplicated the Shorts lens — a whole centre-pane view of exactly this —
   *    and the Inspector's own "Mark as a Short" control. Three places for one mark.
   *
   * One lane went on: `takes`. It is the mirror-image case, and the reason the audit
   * asked for it — every other per-section instrument (threads, promises, held beats,
   * the Short mark) already had a document-wide view, and takes had none at all. The
   * shelf's job is precisely the readings that exist nowhere else.
   *
   * Threads, promises and held beats stay for the same reason: the Inspector only ever
   * shows the CURRENT section's, so these lanes are the only way to see them across the
   * whole script. Curves stays as the one genuinely positional strip.
   *
   * Net: six lanes to five, none of them a duplicate. ADR 0013's two-tab budget for the
   * shelf is untouched — this is what a tab HOLDS, not a new tab.
   *
   * `exposure` joins here only (P7 Feature B, ADR 0095) — a video script is the one
   * Format with footage/shots to cover in the first place; a plain-text Format (Thread,
   * Article, Newsletter) has no shot list and so no gaps to show (ADR 0002/the
   * feature-availability-is-data rule).
   */
  timelineLanes: ['threads', 'promises', 'held-beats', 'curves', 'takes', 'exposure'],
  previewLenses: ['preview.teleprompter', 'preview.skim'],
  // PDF and Word join the two SPOKEN Formats first (ADR 0143, owner register issue
  // 19): a script that leaves the studio to be read on paper, or opened by someone
  // who does not have the studio, is what a video script is FOR. They sit before the
  // greyed captions row so the runnable rows read as a block. Availability is DATA
  // (ADR 0002) — a Format that omits these two ids simply does not offer them, and a
  // second project type inherits nothing by accident.
  shipPresets: ['export.autocue', 'export.docx', 'export.pdf', 'export.captions-srt', 'export.plaintext'],
  /**
   * WHAT THIS SCRIPT TURNS INTO (N9, ADR 0038). This field has been declared and read by
   * NOTHING since ADR 0007; N9 revives it as the DECLARATION SEAM, so `File ▸ New from
   * Script` is exactly this list and adding a target is adding an id here.
   *
   * The order is the ranking both of the studio's own research waves arrived at
   * independently: newsletter, then thread, then article
   * (`reference/repurposing-research-2026-08-17.md` §1).
   *
   * `format.short-video` CAME OFF, and that is a decision rather than an omission
   * (ADR 0038). Once the field means "what New from Script offers", a Short does not
   * belong in it: a Short is cut from ONE MARKED SECTION and already has its own better
   * route (`edit.promoteShort`, ADR 0037 §4), which carries the mark, the hook, the title,
   * the cover line and the caption. Seeding a whole 12-minute script into a Format capped
   * at 45 seconds would be the studio doing something no writer asked for. Nothing is lost:
   * Shorts still work, from the other direction.
   */
  repurposeTargets: ['format.newsletter', 'format.thread', 'format.article'],
  /**
   * WHAT A WRITER CALLS THIS DOCUMENT WHILE CUTTING ANOTHER FROM IT (ADR 0167). The
   * derive menu reads it, so `File ▸ Add document ▸ Add document from Script` is this
   * word — the same row it has always shown, now said by the pack instead of by a
   * literal in the command registry.
   *
   * "Script" rather than the Format's own label "Video script", because the two are the
   * two levels ADR 0023 keeps apart: a YouTube video project holds a SCRIPT document
   * written in the VIDEO SCRIPT format, and the menu names the document.
   */
  sourceRoleLabel: 'Script',
  // The FIRST real deliverable set (ADR 0021 shipped the engine with none). It names
  // the long-video publish recipe, which is what File ▸ Publish assembles — the
  // engine refuses to assemble a set the Format has not declared, so this line is
  // what makes the recipe legitimate rather than merely present (ADR 0027).
  deliverableSetIds: ['publish.long-video'],
  // A video really is PACKAGED where it is published — a title, the words on the
  // thumbnail, the description, the chapters, the tags, the pinned comment (ADR 0169).
  // The project type names the destination (`packagingProfileId: 'packaging.youtube'`);
  // this says the Video script is the Format with packaging to write for it, so the
  // Packaging node appears under THIS document and not under the newsletter cut from it.
  packagingProfileIds: ['packaging.youtube'],
  // Only a long-form video has moments to cut into vertical Shorts (ADR 0149 phase 2b):
  // "Mark as a Short" and Promote-to-Short belong here and nowhere else. Every other
  // Format omits it — a Short is already a short, text formats have none — so the act
  // greys there rather than acting on a format it does not belong to.
  reelCapable: true,
  /**
   * WHICH CHECKS RUN over a Video script (ADR 0191). The six writing checks, Coverage,
   * and the job's own must-say and must-not-say terms.
   *
   * The two copy checks are here and not only on the campaign's Formats because their
   * real condition is not what kind of writing this is: it is whether the job's brief
   * carries terms at all, and the brief profile says where those live
   * (`mustSayFieldId`). The video brief declares no such field today, so both are
   * silent in a video job — and the day a video brief asks for mandatories, a sponsor's
   * required line is checked in the script without this file being touched.
   *
   * Superlative is NOT here: it is a check against advertising claim rules, and it is
   * declared by the Formats a copy job hands off (see the Newsletter below).
   */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'coverage',
    'constraint',
    'must-say',
    'must-not-say',
  ],
  methodTags: ['long-video'],
}

export const SHORT_VIDEO_FORMAT: Format = {
  id: 'format.short-video',
  family: 'short-video',
  label: 'Short',
  lengthUnit: 'sec',
  tempoWpm: 150, // same spoken tempo as long-video — a Short is a cut, not a re-read
  // Same citation as the Video script above (ADR 0042 §1) — one Short cut from a video
  // script speaks at the same English-band clock the script it came from does.
  tempoSource: ENGLISH_SPEAKING_SOURCE,
  // 45 seconds is THIS STUDIO'S working target, not a number YouTube publishes, and
  // ADR 0208 made it say so. `hardCap` carried `{ unit, value }` and no source until
  // then, which is why no surface ever showed it: an uncited maximum cannot be stated
  // honestly to a writer, so it sat declared and unread. It is still not shown, and the
  // sentence below is why — the first Format to declare a cap with a real published
  // source is the one that lights the readout up.
  hardCap: {
    max: 45,
    unit: 'sec',
    limitSource:
      'This studio’s own working target for a Short, not a YouTube limit. YouTube’s own maximum for a Short is longer and is not cited here.',
  },
  // A Short is vertical-native (ADR 0076): its Preview frame is 9:16, not the 16:9 box a
  // long-form script gets. `defaultFrameKind` is omitted — the same talking-head last resort
  // the lens uses covers a Short too, and omission is the per-Format-data rule in action.
  aspectRatio: '9:16',
  editorSurface: 'teleprompter',
  structureTemplate: [
    { role: 'cold-open', label: 'Cold open', max: 1, hint: 'Earn the scroll in the first second.' },
    { role: 'turn', label: 'Turn' },
    { role: 'cta', label: 'CTA', max: 1 },
  ],
  // Same de-duplication as the Video script above (DA-C): the tree and the Shorts lens
  // already carry `sections` and `reels`. A Short is one cut, so its whole shelf is the
  // two readings that have no other home.
  timelineLanes: ['promises', 'held-beats', 'takes'],
  previewLenses: ['preview.teleprompter', 'preview.skim'],
  // PDF and Word join the two SPOKEN Formats first (ADR 0143, owner register issue
  // 19): a script that leaves the studio to be read on paper, or opened by someone
  // who does not have the studio, is what a video script is FOR. They sit before the
  // greyed captions row so the runnable rows read as a block. Availability is DATA
  // (ADR 0002) — a Format that omits these two ids simply does not offer them, and a
  // second project type inherits nothing by accident.
  shipPresets: ['export.autocue', 'export.docx', 'export.pdf', 'export.captions-srt', 'export.plaintext'],
  repurposeTargets: [],
  // A Short cut from a video's script is part of that video's JOB, and a job hands off
  // under ONE recipe named by its project type (ADR 0027, ADR 0037 §3). The engine
  // requires the document's Format to vouch for the set being assembled (ADR 0021), so
  // a Format a YouTube video job may hold has to declare that job's set — otherwise Hand
  // off refuses the whole folder the moment a Short is ticked, which is exactly what the
  // N8 walkthrough found. It is not a fiction: a Short document has its own sections,
  // its own packaging and its own deliverables, and it really does produce these files.
  deliverableSetIds: ['publish.long-video'],
  // A Short is published as a video too, with its own title, description and tags, so it
  // declares the same destination the Video script does (ADR 0169).
  packagingProfileIds: ['packaging.youtube'],
  // A Short is the ONE Format a writer can add from scratch (ADR 0135): an original
  // Short planned alongside the episode and shot with the video is part of the same
  // job — related by production, not derivation — so the pack declares the capability
  // here as DATA (ADR 0002). Every other Format omits the flag and is derive-only:
  // the generic blank "Add document ▸ <any format>" list was cut with the owner's
  // 2026-08-27 ruling that a project holds the script and its RELATED documents only.
  standaloneCreation: true,
  /** The Video script's list exactly — a Short is the same writing, shorter (ADR 0191). */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'coverage',
    'constraint',
    'must-say',
    'must-not-say',
  ],
  methodTags: ['short-video'],
}

export const NEWSLETTER_FORMAT: Format = {
  id: 'format.newsletter',
  family: 'newsletter',
  label: 'Newsletter',
  lengthUnit: 'read-min',
  tempoWpm: 240,
  // The honest clock (ADR 0042 §1): silent reading, not a speaking rate, so it carries
  // the reading proxy's own citation rather than the English speaking band.
  tempoSource: READING_PACE_SOURCE,
  editorSurface: 'prose',
  // CONFIRMED rather than changed in N9 (ADR 0038): the roles, the unit and the reading
  // pace were already right, and the only thing missing was the trade's own conventions
  // beside them. Subject lines are quoted at 30–40 characters because that is what a
  // phone shows; the dek is the preheader, which every email client treats as its own
  // field beside the subject rather than as the body's first line.
  structureTemplate: [
    { role: 'subject', label: 'Subject', max: 1, hint: 'A phone shows about 30–40 characters.' },
    { role: 'dek', label: 'Dek', max: 1, hint: 'The preheader. It sits beside the subject, not inside the body.' },
    { role: 'section', label: 'Section', hint: 'Short paragraphs read better here than dense blocks.' },
    { role: 'ps', label: 'P.S.', max: 1 },
  ],
  // The same de-duplication as the two video Formats (DA-C): the tree and the Skim lens
  // already carry `sections`. `reels` goes too — a newsletter is not cut into Shorts,
  // so the lane was declaring a mark this Format's writer never makes. `takes` joins
  // for the same reason it joins the others: alternates had no document-wide view.
  timelineLanes: ['threads', 'promises', 'takes'],
  previewLenses: ['preview.paginated', 'preview.skim'],
  shipPresets: ['export.email-html', 'export.plaintext'],
  repurposeTargets: [],
  // The same reason the Short Format declares it above: a newsletter version of a video
  // belongs to that video's job, and a job hands off under one recipe (ADR 0037 §3).
  // It produces fewer files than the script does, because `buildPublishRegistry` leaves
  // an empty artifact out — which is the shape that keeps one empty list from costing
  // the writer the rest.
  // TWO SETS since roadmap row 0 (ADR 0158), and that is the point rather than a
  // widening: a job hands off under ONE recipe named by its project TYPE, and this
  // Format now belongs to two job kinds — a video's, where it is a cut of the script,
  // and a campaign's, where it is an asset cut from the Message. The engine requires the
  // document's Format to vouch for the set being assembled (ADR 0021), so a Format two
  // kinds of job may hold has to declare both, or Hand off refuses the whole folder the
  // moment that document is ticked (the N8 walkthrough's finding, ADR 0037 §3).
  deliverableSetIds: ['publish.long-video', 'publish.campaign'],
  // NO `packagingProfileIds`, and that is a decision rather than an omission (ADR 0169).
  // A newsletter is packaged by its own first two slots — the `subject` line and the
  // `dek` preheader in the structure above — so a second, YouTube-shaped Packaging record
  // beside them would be one fact with two homes (ADR 0013), and the wrong fact: a
  // newsletter has no thumbnail, no tags and no pinned comment. Until this line existed,
  // a newsletter cut from a script showed the whole YouTube Packaging node.
  /**
   * The video script's list PLUS Superlative (ADR 0191).
   *
   * A Newsletter is one of the three written Formats that belong to two job kinds since
   * ADR 0158 — a script's newsletter and a campaign's — and both of them are marketing
   * writing that makes claims to a reader. That is the condition the check is about, so
   * it is declared here rather than reserved for the campaign's own Format: a Format
   * carries what its writing needs, not what the project it happens to sit in is called.
   */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'coverage',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
  ],
  methodTags: ['newsletter'],
}

/**
 * THREAD (N9, ADR 0038) — the second-most-named thing a long video is repurposed into,
 * in both of this studio's own research waves (`reference/repurposing-research-2026-08-17.md`
 * §1, §4). It is pack DATA like every other Format: adding it is adding this record.
 *
 * THE LENGTH UNIT IS THE POINT. `LengthUnit` has reserved `'posts'` since the type was
 * written and NO Format has ever used it (`packages/core/src/types.ts`) — a breadcrumb
 * left for exactly this Format. A thread's length is not words and not minutes: it is a
 * count of posts, and one section here IS one post, which is why the count the ticker
 * reads is the section count.
 *
 * THE STRUCTURE is the convention every cited guide describes: a hook post, then one
 * clear point per post, then a closing post. It mirrors the Short Format's
 * `cold-open / turn / cta` almost exactly — the same pattern in a different medium — and
 * it deliberately shares the `hook` and `cta` ROLE IDS with the Video script, which is
 * what lets "New from Script" put the script's hook in the thread's hook without any
 * mapping table (ADR 0038).
 *
 * THE NUMBERS in the hints are the trade's, not this studio's: X's standard post limit is
 * 280 characters, and the guides put the readable length at 5–10 posts, past which
 * drop-off is significant. They are hints on a slot — the writer is never stopped, and no
 * count here is a score (ADR 0004).
 */
/**
 * X's own per-post cap, as DATA on every slot of the Thread (ADR 0208).
 *
 * It was prose until then. ADR 0038 wrote "About 280 characters" into the hook slot's
 * `hint` and said why it could not do better: `Format.hardCap` means the WHOLE
 * document, and "X's 280 is per POST while `hardCap` means the whole document, so
 * declaring it would state something false." A cap in a hint is a cap nothing counts —
 * the writer reads the number and then counts by eye. `SectionSlot.cap` is the field
 * that was missing, and every post of a thread is a slot with this cap on it.
 *
 * TWO honest labels ride with it, and neither is optional.
 *
 * The POSTURE is declared, and it is the one destination posture this studio has a
 * checked source for: `research/newsletter-and-thread-tools.md` (2026-08-28) found
 * that for X, Threads, Bluesky and Mastodon alike "every POST is a hard,
 * platform-enforced, PER-UNIT limit", validated before publishing. YouTube's is not
 * declared, because no such statement was reachable for it.
 *
 * The COUNTING is an approximation and the sentence says so. The same entry records
 * that Bluesky and Threads count grapheme clusters — "what you see is what's
 * counted" — while X uses its own weighted method. The studio does not have X's
 * algorithm and will not invent one, so it counts what a reader counts and states
 * plainly that X's own count may differ. An honest labelled proxy, the same posture
 * the speaking clock takes (ADR 0004, ADR 0042 §1).
 */
const X_POST_CAP: LengthCap = {
  max: 280,
  unit: 'chars',
  limitSource:
    'X’s post limit is 280 characters on a standard account (checked 2026-08-28, research/newsletter-and-thread-tools.md). X counts by its own weighted method rather than by characters as you read them, so this count is close but is not X’s own.',
  posture: 'refuses',
  postureSource:
    'Every post limit in this family is hard and platform-enforced: the post is validated before it can be published, not trimmed afterwards (research/newsletter-and-thread-tools.md, checked 2026-08-28).',
}

export const THREAD_FORMAT: Format = {
  id: 'format.thread',
  family: 'social',
  label: 'Thread',
  lengthUnit: 'posts',
  tempoWpm: 240, // read, not spoken — the same reading pace the Newsletter uses
  tempoSource: READING_PACE_SOURCE, // ADR 0042 §1 — same citation as the Newsletter
  editorSurface: 'post-composer',
  structureTemplate: [
    {
      role: 'hook',
      label: 'Hook',
      max: 1,
      hint: 'The first post. It is the whole thread’s advert.',
      cap: X_POST_CAP,
    },
    {
      role: 'point',
      label: 'Point',
      hint: 'One clear point per post. Threads read best at 5–10 posts.',
      cap: X_POST_CAP,
    },
    {
      role: 'cta',
      label: 'Closing post',
      max: 1,
      hint: 'What you want read, watched or subscribed to next.',
      cap: X_POST_CAP,
    },
  ],
  // A thread has no spoken clock and no shorts cut from it, so the two lanes it keeps are
  // the ones with no other home: named lanes across the posts, and the alternates.
  timelineLanes: ['threads', 'takes'],
  previewLenses: ['preview.skim'],
  shipPresets: ['export.plaintext'],
  repurposeTargets: [],
  // The same reason the Short and the Newsletter declare it (ADR 0037 §3): a thread cut
  // from a video's script belongs to that video's job, and a job hands off under ONE
  // recipe. The packet engine requires the document's Format to vouch for the set being
  // assembled (ADR 0021), so a Format a YouTube video job may hold has to declare that set.
  // TWO SETS since roadmap row 0 (ADR 0158), and that is the point rather than a
  // widening: a job hands off under ONE recipe named by its project TYPE, and this
  // Format now belongs to two job kinds — a video's, where it is a cut of the script,
  // and a campaign's, where it is an asset cut from the Message. The engine requires the
  // document's Format to vouch for the set being assembled (ADR 0021), so a Format two
  // kinds of job may hold has to declare both, or Hand off refuses the whole folder the
  // moment that document is ticked (the N8 walkthrough's finding, ADR 0037 §3).
  deliverableSetIds: ['publish.long-video', 'publish.campaign'],
  // No `packagingProfileIds`, for the Newsletter's reason (ADR 0169): a thread's advert
  // is its own hook post, which the structure above already names, and X has no thumbnail
  // words, no tag field and no pinned comment to write.
  /** The Newsletter's list, and for the same reason (ADR 0191). */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'coverage',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
  ],
  methodTags: ['thread', 'social'],
}

/**
 * ARTICLE (N9, ADR 0038) — the "pillar" derivative, Tier-A in both research waves
 * (`reference/repurposing-research-2026-08-17.md` §1, §4).
 *
 * It is close to the Newsletter on purpose and is NOT a copy of it: the two open
 * differently. A newsletter opens with a SUBJECT LINE, which is an email field with an
 * email's constraints; an article opens with a HEADLINE and a DEK — the subhead that
 * "expands on the main points the headline addresses" — which is the trade's own two-part
 * opening for a piece of writing on a page.
 *
 * It ends with a `cta`, and that role id is shared with the Video script deliberately, so
 * a script's closing ask lands in the article's closing ask when it is seeded (ADR 0038).
 * The blog anatomy the guides describe names that closing ask as a part of the piece.
 *
 * `lengthUnit: 'words'` — the unit the whole trade quotes an article in, and the reason
 * the current guidance ("usually between 1,500 and 2,500 words") is a hint here rather
 * than a cap: this studio states conventions and never gates a keystroke (ADR 0026).
 */
export const ARTICLE_FORMAT: Format = {
  id: 'format.article',
  family: 'article',
  label: 'Article',
  lengthUnit: 'words',
  tempoWpm: 240, // read, not spoken
  tempoSource: READING_PACE_SOURCE, // ADR 0042 §1 — same citation as the Newsletter
  editorSurface: 'prose',
  structureTemplate: [
    { role: 'headline', label: 'Headline', max: 1, hint: 'What the piece is, in one line.' },
    {
      role: 'dek',
      label: 'Dek',
      max: 1,
      hint: 'The subhead under the headline. It expands on what the headline says.',
    },
    {
      role: 'section',
      label: 'Section',
      hint: 'One idea under its own heading. Current guidance runs 1,500–2,500 words in all.',
    },
    { role: 'cta', label: 'Closing ask', max: 1, hint: 'What the reader should do next.' },
  ],
  timelineLanes: ['threads', 'promises', 'takes'],
  previewLenses: ['preview.paginated', 'preview.skim'],
  shipPresets: ['export.plaintext', 'export.email-html'],
  repurposeTargets: [],
  // See THREAD_FORMAT above, and ADR 0037 §3.
  // TWO SETS since roadmap row 0 (ADR 0158), and that is the point rather than a
  // widening: a job hands off under ONE recipe named by its project TYPE, and this
  // Format now belongs to two job kinds — a video's, where it is a cut of the script,
  // and a campaign's, where it is an asset cut from the Message. The engine requires the
  // document's Format to vouch for the set being assembled (ADR 0021), so a Format two
  // kinds of job may hold has to declare both, or Hand off refuses the whole folder the
  // moment that document is ticked (the N8 walkthrough's finding, ADR 0037 §3).
  deliverableSetIds: ['publish.long-video', 'publish.campaign'],
  // No `packagingProfileIds`, for the Newsletter's reason (ADR 0169): an article's
  // packaging is its `headline` and `dek`, both slots in the structure above.
  /** The Newsletter's list, and for the same reason (ADR 0191). */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'coverage',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
  ],
  methodTags: ['article'],
}

/**
 * MESSAGE (roadmap row 0, ADR 0158) — the campaign's source document, and the studio's
 * first Format that exists to be CUT FROM rather than to be finished.
 *
 * THE PAIN IT ANSWERS. A copywriter's unit of work is not a document: it is one idea that
 * has to become thirty assets, and they drift apart — the proposition changes on Tuesday
 * and the writer hunts for it in fourteen assets by hand
 * (`reference/copywriting-studio/01-pains-and-answers.md` §1, the pain the page names as
 * the one no tool solves). The studio already holds the mechanism: a derived document
 * keeps a birth record of the section it was cut from and the exact words (ADR 0149
 * phases 1–2). What was missing was something to cut FROM that is not a video script.
 *
 * THE SLOTS are the message hierarchy's own parts, from that page:
 *  · PROPOSITION — the one thing the campaign promises. Every asset is cut from it, and
 *    it is the field the promise strip pins above the work.
 *  · PILLAR — one of the three to five ideas the campaign carries. Repeatable and seeded,
 *    because a campaign with no pillars has not been thought about yet.
 *  · PROOF — a number, a result, or a customer's own words that a claim can rest on.
 *    `seed: false`: real proof is gathered, not started with.
 *  · BOILERPLATE — the standing paragraph about the client that an asset can end with,
 *    written ONCE here rather than pasted into every asset (the copy deck's own
 *    de-duplication convention, `research/copywriting-deliverables-and-tools.md` §1).
 *    `seed: false`, because most campaigns are not a press push.
 *
 * WHAT IS DELIBERATELY NOT A SLOT: the mandatories. Part 1 lists them among what a
 * Message holds, and the campaign BRIEF asks for them (`brief.campaign`). One fact, one
 * home (ADR 0013) — a Message slot for them would be a second place to keep them in step.
 *
 * THE LANES. `threads` is the pillar lane doing its real job: a pillar is declared here
 * and named on the sections of every asset that carries it, so the campaign can be read
 * pillar by pillar. `promises` is here because a campaign's promise is made in one
 * document and paid off in another (§2), and `takes` because every line of it was chosen
 * over others (§6). No held beats, no curves, no exposure: those are a script's.
 */
export const MESSAGE_FORMAT: Format = {
  id: 'format.message',
  family: 'campaign',
  label: 'Message',
  lengthUnit: 'words',
  tempoWpm: 240, // read, not spoken — the same reading pace the Newsletter uses
  tempoSource: READING_PACE_SOURCE, // ADR 0042 §1 — same citation as the Newsletter
  editorSurface: 'prose',
  structureTemplate: [
    {
      role: 'proposition',
      label: 'Proposition',
      max: 1,
      hint: 'The one thing this campaign promises. Every asset is cut from it.',
    },
    {
      role: 'pillar',
      label: 'Pillar',
      hint: 'One of the three to five ideas the campaign carries.',
    },
    {
      role: 'proof',
      label: 'Proof',
      seed: false,
      hint: 'A number, a result, or a customer’s own words a claim can rest on.',
    },
    {
      role: 'boilerplate',
      label: 'Boilerplate',
      max: 1,
      seed: false,
      hint: 'The standing paragraph about the client. Written once here, not in every asset.',
    },
  ],
  timelineLanes: ['threads', 'promises', 'takes'],
  previewLenses: ['preview.skim'],
  // The deck the campaign hands over is a Word file in the trade
  // (`research/copywriting-deliverables-and-tools.md` §1), and a Message is part of it.
  // Plain text and Markdown arrive as universals (`exportMenuEntries`).
  shipPresets: ['export.docx', 'export.pdf'],
  /**
   * WHAT A MESSAGE IS CUT INTO — the same declaration seam the Video script uses
   * (ADR 0038), so `File ▸ Add document ▸ Add document from …` is exactly this list and
   * adding an asset kind is adding an id here.
   *
   * The three named are the written Formats the studio already ships and has already
   * grounded. The SEARCH-AD SET and the LANDING PAGE — which part 1 names as the
   * campaign's first two assets — are deliberately NOT here yet: an ad set is only real
   * once its slots carry the platform's published caps and its card is drawn, and a
   * landing page is only real once its search-result row and its fold are, and both need
   * the destination-profile seam that part 2 §5 lists first. Naming them here before
   * those exist would be an id with nothing behind it, and this file's own header rule is
   * that a dangling id stays inert rather than being rendered as a promise kept.
   */
  repurposeTargets: [
    'format.newsletter',
    'format.article',
    'format.thread',
    // The LONG SALES PAGE joins them (ADR 0216). It needed no seam that did not exist —
    // its parts are sections, its ladder is pack data, and nobody publishes a cap on a
    // sentence of it — which is what separates it from the two assets still absent.
    'format.sales-page',
  ],
  /**
   * A campaign's source document is the Message, so the derive menu says so (ADR 0167).
   * Without this line a writer cutting an email out of a Message would read "from Script",
   * the video type's word — the literal that ADR is about.
   */
  sourceRoleLabel: 'Message',
  deliverableSetIds: ['publish.campaign'],
  /**
   * THE MESSAGE'S CHECKS, AND THE ONE IT DOES NOT DECLARE (ADR 0191).
   *
   * Everything a written Format runs, EXCEPT Coverage — and that omission is the seam
   * doing its job the day it landed. Coverage calls a section a "stub" when its body is
   * under a quarter of the piece's average section length (`STUB_FRACTION`, three real
   * bodies needed). Every other Format this studio ships is made of comparable
   * stretches of prose, so the comparison means something. A Message is not: its slots
   * are deliberately unequal, a one-sentence Proposition standing above paragraph-length
   * Pillars, and the moment the pillars average about four times the proposition — the
   * ordinary shape of a message hierarchy, not an edge case — Coverage reports the one
   * line the whole campaign hangs on as too short. `copyChecks.test.ts` writes that
   * document out and shows it happening.
   *
   * The empty-section half of Coverage would still have been useful here, and losing it
   * is the honest cost of the check being one check. Splitting it is not this unit's, and
   * a Message's four slots are few enough to see empty at a glance.
   */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
  ],
  methodTags: ['campaign', 'message'],
}

/* ---- the long sales page: the campaign's stage-sequenced argument (ADR 0216) ---------
 *
 * The archive's Long Sales-Page Editor, one of the eight surface archetypes its research
 * says a copywriter's work actually needs:
 *
 *   "Long-form editor with **section blocks tagged to awareness stage**; a framework rail
 *    (AIDA/PAS/FAB) and an **awareness-ladder ribbon**; runtime/read-length meter …
 *    Long-form persuasion is *stage-sequenced argument*; needs structure overlays a plain
 *    editor lacks"
 *   — `docs/_archive/2026-08-12/studio-vision/market-research/RESEARCH-copywriting-deliverables.md`
 *     §2A, line 82.
 *
 * WHAT IT IS THAT THE LANDING PAGE IS NOT. Both are pages that sell, and they are not the
 * same deliverable. A landing page is one offer and one action a visitor meets without
 * scrolling (ADR 0211); a long sales page is the direct-response tradition's sales LETTER,
 * read at length, and its distinguishing claim is the one the archive gives above — the
 * argument is sequenced by where the READER is standing, block by block. So the two share
 * the roles that are the same thing (`headline`, `subhead`, `proof`, `objection`, `cta` —
 * one word, one thing, ADR 0039) and this one adds the parts only the long-form tradition
 * names: a lead, a story, the benefit bullets, a guarantee, urgency and a P.S.
 *
 * WHERE THE PARTS COME FROM, and what the sources do NOT settle.
 * `research/long-form-sales-page-structure.md` (2026-09-05) §1 checked what the published
 * record says such a page is built from and found strong convergence on the SET of jobs
 * across Copyhackers, AWAI, CoSchedule, Systeme.io, ThriveThemes and two practitioners'
 * own guides — and NO convergence on one canonical order: "No two secondary sources
 * checked this pass gave an identical page-by-page anatomy; what converges is the SET of
 * jobs, not one canonical sequence." So the order below is the one those accounts most
 * commonly present, and it is a STARTING ARRANGEMENT the writer reorders on the canvas,
 * never a schema a draft is checked against. Only the four parts every account names —
 * the headline, the lead, the offer and the ask — are seeded; the rest are declared roles
 * a writer gives a section they add (`seed: false`, ADR 0026's sponsor-read rule), because
 * seeding a twelve-part skeleton the trade itself does not agree on would be the studio
 * deciding something about the writer's page it has no business deciding.
 *
 * NO CAP ON ANY SLOT, and it is the finding rather than a gap (ADR 0208's rule 1: a number
 * whose source cannot be named is not a cap). §2 of the same pass went looking for a
 * published length and found none: nobody states a maximum, the reference word counts that
 * circulate disagree with each other (short-form under about 1,200 words; "long-form"
 * variously 2,500 to 8,000; one platform's own stated average of 5,000), every teller
 * frames their own number as non-binding, and the trade's own maxim is "as long as it takes
 * to make the sale, no longer" — whose usual attribution the pass could not verify. A
 * disputed range from secondary sources is not a cap, so nothing here declares one.
 *
 * WHAT IS DELIBERATELY NOT HERE. A coverage meter over the stage marks — "which awareness
 * stages / framework beats are present or missing" — which the archive itself ranks as an
 * idea (§4, line 167). It is refused twice over: this corpus already checked and found NO
 * real shipped tool that scores a draft's framework coverage
 * (`research/copywriting-studio-features.md`, correcting the archived idea), and a
 * structural verdict over a writer's page is exactly what ADR 0004 forbids. The marks are
 * a reading, never a readout.
 */
export const SALES_PAGE_FORMAT: Format = {
  id: 'format.sales-page',
  // The archive's own tier for this kind of writing (§1D, "Long-form & sequenced"), which
  // is also where the spot and the VSL land when they arrive as timed variants of this
  // surface (§2A, line 85) — grouping only, and it groups the right things.
  family: 'long-form',
  label: 'Sales page',
  // Read, not spoken, and counted by nobody but a reader — so the reading clock, at the
  // Article's number and with the Article's citation (ADR 0042 §1). This is also §2A:82's
  // own "runtime/read-length meter": a long page's length is the thing a writer of it
  // most wants stated, and `tempoWpm` is what turns the word count into the estimate the
  // Inspector and the status bar already show. No new instrument is built for it.
  lengthUnit: 'words',
  tempoWpm: 240,
  tempoSource: READING_PACE_SOURCE,
  editorSurface: 'prose',
  /**
   * THE LADDER A BLOCK MAY BE MARKED AGAINST (`ladders.ts`, ADR 0216) — Schwartz's five
   * stages of awareness, the one thing every source on this kind of page names as what
   * orders it. Declared HERE and on no other Format, which is what makes it a capability
   * of this kind of writing rather than a control wired to appear everywhere: a video
   * script's beats have no reader-stage to be written for, and a landing page is one
   * stage by definition.
   */
  sectionLadderId: 'ladder.reader-awareness',
  structureTemplate: [
    {
      // Named first by every account in the pass (§1). Seeded: a sales page without a
      // headline is not one.
      role: 'headline',
      label: 'Headline',
      max: 1,
      hint: 'The promise the whole page has to earn, in one line.',
    },
    {
      // "a headline (and often a sub-headline)" — OFTEN, not always, so it is offered
      // rather than seeded. The same word the landing page uses for the same thing.
      role: 'subhead',
      label: 'Subhead',
      max: 1,
      seed: false,
      hint: 'Under the headline: the claim made specific, or who it is for.',
    },
    {
      // The long-form tradition's own named opener, and the part a landing page has no
      // equivalent of: it names the reader's problem or desire in the reader's own
      // language before anything is offered (§1, block 2).
      role: 'lead',
      label: 'Lead',
      max: 1,
      hint: 'The opening. The reader’s own problem or want, in their words, before a word about the thing.',
    },
    {
      // THE RUNNING ARGUMENT, and the slot that makes a derived page work. AWAI's own
      // account of a long sales letter is "a headline and lead as foundational elements;
      // a **body** built around a core story or big idea" (§1) — the middle of the page
      // is prose under its own headings, and the named blocks below are the parts of it
      // the trade singles out, not a replacement for it. It is also the FIRST seeded slot
      // with no maximum, which is what `deriveDocumentFromSource` means by "the body": a
      // Message's proposition and its pillars land HERE when a page is cut from one, which
      // is right, because a proposition and its pillars are the material a page is written
      // from. Without it they landed on the ask, which is where the browser pass found
      // them. Same role and same word as the Message's own body sections (ADR 0039).
      role: 'section',
      label: 'Section',
      hint: 'One part of the argument under its own heading. It reads better as what the reader gets than as a list of what the thing has.',
    },
    {
      // §1 block 3, "Story or agitation" — narrative or amplification of the pain. No
      // maximum: the accounts differ on whether it is one passage or several.
      role: 'story',
      label: 'Story',
      seed: false,
      hint: 'What the problem costs, or the story that makes it felt. Written to be stayed with, not hurried past.',
    },
    {
      // §1 block 4. The SAME role and the same word the Message already uses for the same
      // thing (ADR 0158, ADR 0039) — and it is SEEDED for that reason: a Message's Proof
      // sections then land in this slot BY ROLE when a page is cut from one, rather than
      // being poured into the body with everything else.
      role: 'proof',
      label: 'Proof',
      hint: 'A testimonial, a number, a result or a credential a claim can rest on.',
    },
    {
      // §1 block 5. Seeded: the page exists to make one.
      role: 'offer',
      label: 'Offer',
      max: 1,
      hint: 'What is actually being sold, what is included, and what it costs.',
    },
    {
      // §1 block 6 — a distinct, named block in the trade rather than a bulleted list
      // inside the body. AWAI's own term of art for the kind that teases a result without
      // revealing how it is reached is a "fascination"; the studio uses the plain word
      // and names the trade's in the hint, the rule ADR 0004 sets for a trade label.
      role: 'benefits',
      label: 'Benefits',
      seed: false,
      hint: 'One-line benefits, each its own line. The trade calls the kind that tease a result without giving away how “fascinations”.',
    },
    {
      // §1 block 7, and the accounts split on whether it is its own block or part of the
      // offer — so it is declared and not seeded. Same role and word as the landing page.
      role: 'objection',
      label: 'Objections',
      max: 1,
      seed: false,
      hint: 'The reasons not to buy, answered before the last ask. Often written as questions and answers.',
    },
    {
      // §1 block 8, "a named, recurring block across nearly every source". Nearly is not
      // every: a page for something free has no guarantee, so it is offered, not seeded.
      role: 'guarantee',
      label: 'Guarantee',
      max: 1,
      seed: false,
      hint: 'What the reader risks, and who carries it instead of them.',
    },
    {
      // §1 block 9. Not seeded, and worth saying why: a deadline that is not real is the
      // one part of this page a writer can invent, and the studio will not put an empty
      // one in front of them.
      role: 'urgency',
      label: 'Urgency',
      max: 1,
      seed: false,
      hint: 'The real reason to act now — a date, a number left, a price that changes. Only if there is one.',
    },
    {
      // §1 block 10, and the one slot with no maximum on purpose: the accounts converge
      // on the ask being made "repeated multiple times down the page in most accounts,
      // not only once at the end". Seeded once. Same word as every other Format's ask.
      role: 'cta',
      label: 'Call to action',
      hint: 'What to do next, said plainly. A long page asks more than once.',
    },
    {
      // §1 block 11 — named as its own separately-read block, carried over from the print
      // sales-letter tradition. The same role id and the same label the Newsletter
      // already uses for the same thing.
      role: 'ps',
      label: 'P.S.',
      max: 1,
      seed: false,
      hint: 'The last thing read first. It restates the offer or the deadline, never a new one.',
    },
  ],
  /**
   * The Message's own three lanes, for the Message's own reasons (ADR 0158), plus this
   * Format's own fourth: `stages`, the awareness-ladder ribbon — the page's blocks in
   * order, each showing the rung it is written for. It is declared HERE and nowhere else
   * for the same reason `sectionLadderId` is, and it is the archive's own mapping of that
   * overlay onto this studio rather than a new strip invented beside the writing:
   * "Structure overlays (awareness stages, framework beats) | Promise primitive + timeline
   * shelf | Repurpose as 'beat/stage coverage' lanes on a sales page"
   * (`RESEARCH-copywriting-deliverables.md` line 183).
   */
  timelineLanes: ['threads', 'promises', 'takes', 'stages'],
  // Skim alone, the landing page's reason (ADR 0211): a sales page is one continuous page
  // a reader scrolls, not a thing cut into pages, so the lens that reads it as its own
  // blocks is the one that tells the truth about it. Neither lens draws a designed page.
  previewLenses: ['preview.skim'],
  // The deck a copywriter hands over is a Word file across three practitioner sources
  // (`research/copywriting-deliverables-and-tools.md` §1); PDF is the approval copy. Plain
  // text and Markdown arrive as universals (`exportMenuEntries`).
  shipPresets: ['export.docx', 'export.pdf'],
  // Nothing is cut FROM a sales page: it is a destination, so the derive menu is empty and
  // `sourceRoleLabel` is omitted with it (`deriveMenuSourceRole.test.ts`'s rule).
  repurposeTargets: [],
  // One set: a video job has no sales page in it.
  deliverableSetIds: ['publish.campaign'],
  // No `packagingProfileIds`, for the Newsletter's and the Article's reason (ADR 0169): a
  // YouTube-shaped Packaging record beside a sales page would be the wrong fact in a
  // second home (ADR 0013). What packages this page is its own headline.
  /**
   * EVERY DECLARABLE CHECK (ADR 0191's seam), which is the Newsletter's and the Article's
   * list exactly — and it is the only Format in the campaign that takes `coverage`
   * alongside the copy checks.
   *
   * The reasoning, per half. The prose checks and `coverage` belong because this is LONG
   * running prose read by one reader — coverage needs the piece's own average length to
   * mean anything, which is why the Message declines it (its parts are short declared
   * blocks) and why a page of several thousand words is exactly what it was built for.
   * The copy checks belong for the campaign's reason: a sales page is where a client's
   * must-say terms are actually said and where a must-not-say claim would do real damage,
   * and `superlative` matters here more than anywhere in the studio, because a page of
   * claims is the one place unearned superlatives collect.
   *
   * Bidi and Arabic are absent because they are not declarable: their condition is
   * has-Arabic-content, and they gate themselves on it (ADR 0191).
   */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'coverage',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
  ],
  methodTags: ['campaign', 'sales-page'],
}
