/**
 * First-party Format records (DATA, ADR 0002). Ported from the `tableread`
 * prototype's cluster. Three peers to start (ADR 0007 — every format is a
 * first-class starting point, none is THE source you must go through):
 * Video script, Short, Newsletter. N9 adds two more, both of them things a video
 * script is repurposed INTO rather than started as: Thread and Article (ADR 0038).
 * They are peers too — File ▸ New offers every Format, as it always has.
 *
 * Roadmap row 0 adds the sixth, and the first that belongs to no video's job at all:
 * the Copy deck, the writing surface of the Copy deck project type (ADR 0155). It is
 * where this file's video assumption first shows itself — every Format above it points
 * `deliverableSetIds` at `publish.long-video`, and the Copy deck points at its own.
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
import { ENGLISH_SPEAKING_SOURCE, READING_PACE_SOURCE, type Format } from '@katib/core'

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
  // The FIRST real deliverable set (ADR 0021 shipped the engine with none). It names
  // the long-video publish recipe, which is what File ▸ Publish assembles — the
  // engine refuses to assemble a set the Format has not declared, so this line is
  // what makes the recipe legitimate rather than merely present (ADR 0027).
  deliverableSetIds: ['publish.long-video'],
  // Only a long-form video has moments to cut into vertical Shorts (ADR 0149 phase 2b):
  // "Mark as a Short" and Promote-to-Short belong here and nowhere else. Every other
  // Format omits it — a Short is already a short, text formats have none — so the act
  // greys there rather than acting on a format it does not belong to.
  reelCapable: true,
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
  hardCap: { unit: 'sec', value: 45 },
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
  // A Short is the ONE Format a writer can add from scratch (ADR 0135): an original
  // Short planned alongside the episode and shot with the video is part of the same
  // job — related by production, not derivation — so the pack declares the capability
  // here as DATA (ADR 0002). Every other Format omits the flag and is derive-only:
  // the generic blank "Add document ▸ <any format>" list was cut with the owner's
  // 2026-08-27 ruling that a project holds the script and its RELATED documents only.
  standaloneCreation: true,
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
  deliverableSetIds: ['publish.long-video'],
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
      hint: 'The first post. It is the whole thread’s advert. About 280 characters.',
    },
    {
      role: 'point',
      label: 'Point',
      hint: 'One clear point per post. Threads read best at 5–10 posts.',
    },
    {
      role: 'cta',
      label: 'Closing post',
      max: 1,
      hint: 'What you want read, watched or subscribed to next.',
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
  deliverableSetIds: ['publish.long-video'],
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
  deliverableSetIds: ['publish.long-video'],
  methodTags: ['article'],
}

/**
 * COPY DECK (roadmap row 0, ADR 0155) — the writing surface of the first non-video
 * project type, and the studio's first Format that is not part of a video's job.
 *
 * WHAT A COPY DECK IS. A copywriter is engaged per project — a website, a campaign, a
 * single asset — and hands over ONE document: a copy deck, a single file holding every
 * piece of copy for that project, laid out so the client can approve it and the designer
 * can build from it without asking what goes where. Three independent practitioner
 * sources agree on that and on the deck's own parts
 * (`research/copywriting-deliverables-and-tools.md` §1, checked 2026-09-03); the slots
 * below are those parts and nothing else.
 *
 * THE SLOTS, each transcribed rather than composed:
 *  · STYLE NOTES — the sources' "copy format / style guidelines": brand terminology,
 *    capitalisation style, punctuation rules for headlines. A lightweight, project-scoped
 *    style guide travels INSIDE the deck rather than as a separate document.
 *  · COMMON ELEMENTS — headers, navigation labels and footers written ONCE, in their own
 *    section, rather than repeated on every page they appear on. The sources state this
 *    as an explicit de-duplication convention.
 *  · STRAPLINES — the sources' "SEO keywords and straplines" section: the search phrases
 *    a page targets, and, for a new brand, candidate tagline options. `seed: false`, the
 *    same posture the Video script's `sponsor` slot takes: it is a real part of the genre
 *    that most projects do not have, so the writer gives a section that role rather than
 *    starting every deck with an empty one. Not called "Keywords": that word is already
 *    the Inspector's per-section lane (ADR 0039).
 *  · PAGE — the deck's core, most load-bearing convention: one entry per page or asset of
 *    the project. A new deck starts with exactly one, so the deck is never a blank canvas.
 *
 * WHAT IS DELIBERATELY NOT A SLOT. The title page's own version panel and the front
 * matter's brief recap are not sections a writer types twice: the version and its date
 * are read from the document's own saved versions (unit 3) and the brief's objectives and
 * tone are the Brief node's fields (`brief.copy-deck`). A variant gallery is not here
 * either — none of the sources shows one inside a deck, and Takes already keep the options
 * a writer weighed.
 *
 * THE CLOCK is the reading pace, cited like every other (ADR 0042 §1): a deck is read,
 * never spoken. `lengthUnit: 'words'` is what the trade quotes copy in.
 *
 * WHY IT DECLARES WORD AND PDF while the three text Formats do not (ADR 0143,
 * `scriptExportRoutes.test.ts`): the copy deck IS a Word file in the trade — that is the
 * single most-confirmed finding in the research — so a deck that cannot leave as `.docx`
 * has not been handed over. Plain text and Markdown arrive as universals
 * (`exportMenuEntries`), so listing them here would be a no-op.
 */
export const COPY_DECK_FORMAT: Format = {
  id: 'format.copy-deck',
  family: 'copy',
  label: 'Copy deck',
  lengthUnit: 'words',
  tempoWpm: 240, // read, not spoken — the same reading pace the Newsletter uses
  tempoSource: READING_PACE_SOURCE, // ADR 0042 §1 — same citation as the Newsletter
  editorSurface: 'prose',
  structureTemplate: [
    {
      role: 'style',
      label: 'Style notes',
      max: 1,
      hint: 'Terms, capitalisation and punctuation for this project.',
    },
    {
      role: 'common',
      label: 'Common elements',
      max: 1,
      hint: 'Headers, navigation and footers, written once.',
    },
    {
      role: 'straplines',
      label: 'Straplines',
      max: 1,
      seed: false,
      hint: 'Tagline options, and the search phrases each page targets.',
    },
    {
      role: 'page',
      label: 'Page',
      hint: 'One page or asset of the project, and its copy.',
    },
  ],
  // A deck has no story threads, no promises and no held beats — those are a script's
  // instruments. What it does have is options weighed per slot, which is Takes, and Takes
  // is the one reading with no other document-wide home (DA-C, the same reasoning the
  // other four Formats' lanes carry).
  timelineLanes: ['takes'],
  previewLenses: ['preview.skim'],
  shipPresets: ['export.docx', 'export.pdf'],
  repurposeTargets: [],
  // The first `deliverableSetIds` in this file that is NOT `publish.long-video` — which
  // is the point of building a non-video type at all (roadmap row 0). The engine refuses
  // to assemble a set the Format has not declared (ADR 0021), so this line is what makes
  // the copy-deck recipe legitimate rather than merely present.
  deliverableSetIds: ['publish.copy-deck'],
  // No `reelCapable`: a deck is text, so "Mark as a Short" greys here (ADR 0149 phase 2b).
  // No `standaloneCreation`: a deck is what its own project type seeds, never a document
  // added into somebody else's job (ADR 0135).
  methodTags: ['copy-deck'],
}
