/**
 * First-party Format records (DATA, ADR 0002). Ported from the `tableread`
 * prototype's cluster. Three peers to start (ADR 0007 — every format is a
 * first-class starting point, none is THE source you must go through):
 * Video script, Short, Newsletter. N9 adds two more, both of them things a video
 * script is repurposed INTO rather than started as: Thread and Article (ADR 0038).
 * They are peers too — File ▸ New offers every Format, as it always has.
 *
 * `SectionSlot.labels` (ADR 0219) is the slot's own label in a delivery's language. A
 * section still carrying the seeded English label below is delivered under the form
 * declared here; a title the writer typed is never touched. Every form is transcribed
 * from `research/arabic-section-role-words.md` and `arabicSectionRoleWords.test.ts`
 * fails the build if one is not in that entry. Most slots declare NONE, which is the
 * honest answer rather than an omission: that pass found no attested Arabic for Cold
 * open, Point, Proof or an article's Dek, and only a mixed or composed one for Context,
 * Payoff beat, Sponsor read, P.S., Closing post and Closing ask — those ship under their
 * English label, and ADR 0219 §4 says what closing each would take.
 *
 * `labels` never seeds a document. A project in another language starts from that
 * language's own structure, `Format.structureIn` (ADR 0243 §2): its own parts and names,
 * each carrying the role its features read, never this list with its words swapped
 * (the owner's ruling, 2026-09-26). The Video script and the Short declare Arabic's, as
 * the owner chose it on 2026-09-26 from the Arabic script-structure pass
 * (`arabic-script-structure.md`, 2026-09-26); each is cited where it is declared. Every
 * other Format declares none yet and starts an Arabic document from the list below.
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
    { role: 'section', label: 'Section', labels: { ar: 'القسم' }, seed: false, hint: 'An ordinary part of the script.' },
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
    { role: 'cta', label: 'CTA', labels: { ar: 'دعوة لاتخاذ إجراء' }, max: 1 },
  ],
  /**
   * AN ARABIC VIDEO SCRIPT'S OWN PARTS (ADR 0243 §2): an opening, the episode's points,
   * and a close. The owner chose this structure on 2026-09-26 from the Arabic
   * script-structure pass (`arabic-script-structure.md`, 2026-09-26, §4 Structure 2 and
   * §7 Set B), the shape Arabic writers use when they explain or commission a script:
   * «المقدمة» … «الخاتمة» in the Da7ee7 team's own workshop (F1), channel owners' job posts
   * on Mostaql (F3, F6), a Saudi podcast producer's guide (F14), and more (F8, F17).
   *
   *  · «المقدمة» does the hook's job. In Arabic practice the hook is the opening's first
   *    line, not a part of its own («هوك قوي للبداية», F5; the opening carries «أكثر
   *    المواضيع إثارة وتشويق», F14), and the pin already reads the hook section's first line.
   *  · One middle part with the ordinary `section` role and no name: Arabic teams title a
   *    middle part by what it says (F9, F10), and the parts are «محاور الحلقة», the
   *    episode's points (F6, F14). Its heading starts empty, for the writer's title.
   *  · «الخاتمة» holds the one ask: the Arabic close carries it (F4, F15), with a summary
   *    (F14, F17) and what comes next (F4).
   *
   * `context` and `payoff` seed no part: no Arabic source names either as a part (§6).
   * Both stay in the Role choice, so a writer can mark a middle part as the payoff and the
   * promise pairs keep working.
   */
  structureIn: {
    ar: [
      { role: 'hook', title: 'المقدمة' },
      { role: 'section', title: '' },
      { role: 'cta', title: 'الخاتمة' },
    ],
  },
  /**
   * THE SHELF'S LANES — what the bottom dock shows that nothing else does (revised N5,
   * design audit §C, cited there as DA-C).
   *
   * Two lanes came off, both because they were a THIRD rendering of data that already
   * had two homes:
   *  · `sections` duplicated the Navigator tree (every section, in order) AND the Skim
   *    lens (title + opening line + count for every section), now the Outline (ADR 0250).
   *    Its card even derived the same opening line the Outline does.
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
  timelineLanes: ['threads', 'promises', 'motifs', 'held-beats', 'curves', 'takes', 'exposure'],
  previewLenses: ['preview.teleprompter', 'preview.outline'],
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
    'consistency',
    'quote',
    'source-need',
    'motif',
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
    { role: 'turn', label: 'Turn', labels: { ar: 'نقطة التحول' } },
    { role: 'cta', label: 'CTA', labels: { ar: 'دعوة لاتخاذ إجراء' }, max: 1 },
  ],
  /**
   * AN ARABIC SHORT'S OWN PARTS (ADR 0243 §2): «مقدمة · فكرة · ختام», one agency's three
   * parts for a Reel, «قسّم السكريبت إلى 3 أجزاء: مقدمة، فكرة، ختام» (Engaz Media, «كيفية
   * صناعة ريلز فيسبوك تجذب آلاف المشاهدات لنشاطك التجاري؟», 2025,
   * engazmedia.com/صناعة-ريلز-فيسبوك-تجذب-آلاف-المشاهدات, fetched 2026-09-26;
   * `arabic-script-structure.md` F12, §4 Structure 3, §7 Set S1). The owner chose it on
   * 2026-09-26.
   *
   * Each part takes the Short's role for the same job, in the same order: the opening
   * earns the scroll (`cold-open`, the slot a promoted Short's hook lands in), the idea is
   * the point the Short turns on (`turn`, the Short's one middle job), and the close holds
   * the one ask (`cta`).
   */
  structureIn: {
    ar: [
      { role: 'cold-open', title: 'مقدمة' },
      { role: 'turn', title: 'فكرة' },
      { role: 'cta', title: 'ختام' },
    ],
  },
  // Same de-duplication as the Video script above (DA-C): the tree and the Shorts lens
  // already carry `sections` and `reels`. A Short is one cut, so its whole shelf is the
  // two readings that have no other home.
  timelineLanes: ['promises', 'motifs', 'held-beats', 'takes'],
  previewLenses: ['preview.teleprompter', 'preview.outline'],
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
    'consistency',
    'quote',
    'source-need',
    'motif',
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
    { role: 'subject', label: 'Subject', labels: { ar: 'سطر الموضوع' }, max: 1, hint: 'A phone shows about 30–40 characters.' },
    { role: 'dek', label: 'Dek', max: 1, hint: 'The preheader. It sits beside the subject, not inside the body.' },
    { role: 'section', label: 'Section', labels: { ar: 'القسم' }, hint: 'Short paragraphs read better here than dense blocks.' },
    { role: 'ps', label: 'P.S.', max: 1 },
  ],
  // The same de-duplication as the two video Formats (DA-C): the tree and the Outline
  // already carry `sections`. `reels` goes too — a newsletter is not cut into Shorts,
  // so the lane was declaring a mark this Format's writer never makes. `takes` joins
  // for the same reason it joins the others: alternates had no document-wide view.
  timelineLanes: ['threads', 'promises', 'takes'],
  previewLenses: ['preview.paginated', 'preview.outline'],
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
    'consistency',
    'quote',
    'source-need',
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
    'X’s post limit is 280 characters on a standard account (checked 2026-08-28). X weighs some characters differently, so its own count may differ from this one.',
  posture: 'refuses',
  postureSource:
    'A post over the limit cannot be published; it is not trimmed (checked 2026-08-28).',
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
  previewLenses: ['preview.outline'],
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
    'consistency',
    'quote',
    'source-need',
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
    { role: 'headline', label: 'Headline', labels: { ar: 'عنوان المقال' }, max: 1, hint: 'What the piece is, in one line.' },
    {
      role: 'dek',
      label: 'Dek',
      max: 1,
      hint: 'The subhead under the headline. It expands on what the headline says.',
    },
    {
      role: 'section',
      label: 'Section',
      labels: { ar: 'القسم' },
      hint: 'One idea under its own heading. Current guidance runs 1,500–2,500 words in all.',
    },
    { role: 'cta', label: 'Closing ask', max: 1, hint: 'What the reader should do next.' },
  ],
  timelineLanes: ['threads', 'promises', 'takes'],
  previewLenses: ['preview.paginated', 'preview.outline'],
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
    'consistency',
    'quote',
    'source-need',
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
      labels: { ar: 'عرض البيع الفريد' },
      max: 1,
      hint: 'The one thing this campaign promises. Every asset is cut from it.',
    },
    {
      role: 'pillar',
      label: 'Pillar',
      labels: { ar: 'ركيزة' },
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
      labels: { ar: 'نبذة عن الشركة' },
      max: 1,
      seed: false,
      hint: 'The standing paragraph about the client. Written once here, not in every asset.',
    },
  ],
  timelineLanes: ['threads', 'promises', 'takes'],
  // The Pillar slot IS the thread lane's declaration, and the Proof slot is what a claim
  // rests on (ADR 0193). Naming them here is what lets an asset arrive already carrying
  // the pillar it was cut from, and what lets the job say which pillar no asset carries
  // and which proof nothing draws on. No other first-party Format declares either.
  laneRole: 'pillar',
  proofRole: 'proof',
  // A Message is born blank (ADR 0231), which is the Short's and the naming sheet's own
  // declaration for a reason of its own: the SECOND Message in a job is a whole
  // alternative written from the same brief, not a document cut from the first. The
  // trade's own practice is that a writer "never sends one" — at least two directions
  // from one strategy, each executed differently
  // (`research/copywriting-discovery-client-side-edges-and-unbuilt.md` F5) — so deriving
  // the second from the first would seed it with the words it exists to disagree with.
  // WHICH project types offer it is the second fact with its own home, the type's
  // `standaloneFormatIds` (ADR 0207), so this row cannot appear in a video's File menu.
  standaloneCreation: true,
  previewLenses: ['preview.outline'],
  // The deck the campaign hands over is a Word file in the trade
  // (`research/copywriting-deliverables-and-tools.md` §1), and a Message is part of it.
  // Plain text and Markdown arrive as universals (`exportMenuEntries`).
  shipPresets: ['export.docx', 'export.pdf'],
  /**
   * WHAT A MESSAGE IS CUT INTO — the same declaration seam the Video script uses
   * (ADR 0038), so `File ▸ Add document ▸ Add document from …` is exactly this list and
   * adding an asset kind is adding an id here.
   *
   * The first three are the written Formats the studio already ships. The three ad
   * Formats joined them once the condition this comment used to state was met: "an ad set
   * is only real once its slots carry the platform's published caps". They do — every
   * slot below carries a `LengthCap` with the destination's own sentence on it (ADR 0206,
   * on ADR 0208's counted slot). The LANDING PAGE closes the list part 1 names, and its
   * own held-back condition — "its search-result row and its fold drawn" — was re-decided
   * on evidence rather than met: there is nothing honest to draw, and the reasons are in
   * `LANDING_PAGE_FORMAT`'s own comment below and in ADR 0211. It sits after the ads
   * because that is the order the campaign's own page reads them in, an ad and the page it
   * sends people to (`reference/copywriting-studio/01-pains-and-answers.md` §1).
   *
   * The first three are the written Formats the studio already ships and has already
   * grounded. The WEB PAGE joins them (ADR 0210): the archive's Web Page Section-Stack,
   * whose sections are the stack's own five and whose canvas is the one every other
   * document is written on. It needs no seam that does not exist — a page's sections are
   * sections, and nobody publishes a cap on one — which is exactly what separates it from
   * the two assets still absent.
   *
   * THE LANDING PAGE AND THIS PAGE ARE SIBLINGS, not one stack with two profiles, and
   * ADR 0210 §4 records why the first draft of that ADR said otherwise: section roles live
   * in `structureTemplate`, which is per-Format, so two pages whose blocks are named
   * differently are two Formats by construction. This one writes a site's own pages —
   * hero, about, feature, pricing, FAQ. ADR 0211's writes one page for one offer —
   * headline, subhead, call to action, problem, proof, objections, closing call to action.
   */
  repurposeTargets: [
    'format.newsletter',
    'format.article',
    'format.thread',
    'format.google-search-ad',
    'format.microsoft-search-ad',
    'format.meta-ad',
    // C6's Format (ADR 0214). The fourth asset kind a Message is cut into, and the
    // first whose sections are single sentences rather than a piece of writing: the
    // campaign's positioning line, its captions and its bios.
    'format.lines',
    'format.landing-page',
    'format.web-page',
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
    'consistency',
    'quote',
    'source-need',
  ],
  methodTags: ['campaign', 'message'],
}

/* ---- the ad set: a campaign's assets, on the destination's own slots (ADR 0206) ----
 *
 * Three Formats, one for each destination the campaign's copy is written FOR. They are
 * assets of a Campaign in exactly the sense a Newsletter is: cut from the Message
 * (`MESSAGE_FORMAT.repurposeTargets` above), written on the same prose canvas as every
 * other document in the studio (ADR 0014), handed over in the same copy deck
 * (`deliverableSetIds`). Nothing here is a project type and nothing here is a form: an
 * ad's headline is a SECTION, so Findings, the craft instruments, Names and terms, the
 * copy checks and the Arabic checks all reach it without one of them being wired again.
 *
 * WHAT MAKES THEM REAL, and it is the one thing the Campaign shipped without (ADR 0158,
 * part 4 §4): every slot carries the destination's published cap as DATA — a `LengthCap`
 * with the sentence the destination itself publishes (ADR 0208's counted slot). That is
 * why they are three Formats and not one with a switch: 30 characters is Google's number
 * on Google's page and Microsoft's number on Microsoft's page, and a cap whose source
 * cannot be named is not a cap (`caps.ts`, rule 1). The Inspector's own `SectionCapRow`
 * prints the count and that sentence under it, and `lengthUnit: 'chars'` — reserved since
 * `LengthUnit` was written and never spent — is what the length ticker reads for a
 * document measured in characters.
 *
 * WHERE THE NUMBERS COME FROM, and they are not all known equally well.
 * `research/ad-copy-published-limits.md` (2026-09-05) is the verification pass and says
 * which is which: MICROSOFT's are quoted from Microsoft's own documentation source, read
 * first-hand, because Microsoft writes its docs as code in a public repository; GOOGLE's
 * were a transcription of a Help page until that page was read first-hand on 2026-09-12
 * and every number stood (`research/ad-card-anatomy.md`, ADR 0233); META's do not exist
 * to cite, so there are none. Each cap's own sentence carries its own standing, so a
 * writer reads it rather than trusting the studio's.
 *
 * WHAT IS DELIBERATELY NOT HERE. The final URL, the campaign and ad-group names, the
 * budget, the bid, the pin positions and the delivery states: none of them is writing,
 * and the studio's place is before the work is made. A path is here because a display
 * path is words a reader sees. Each Format declares the frame its reader meets it in
 * (`previewFrames.ts`, ADR 0233): the search result card or the feed card, drawn from
 * the first lines, with the destination's own choosing said in the frame's note. That
 * supersedes ADR 0206's refusal to preview an ad, on the owner's read of 2026-09-05
 * (ADR 0202 addendum): "cannot draw every combination" was read as "cannot draw one",
 * and a static frame that says who chooses is what the packaging preview has done for
 * YouTube since ADR 0024.
 */

/**
 * Google's responsive search ad, as its Help page states it — 3 to 15 headlines at 30
 * characters, 2 to 4 descriptions at 90, and two display paths at 15.
 *
 * THESE THREE WERE THE WEAKEST CITATION IN THE FILE UNTIL THE PAGE WAS READ. They shipped
 * on one transcription dated 2026-09-05 (`research/ad-variant-matrix-platforms.md`) that
 * no session here could re-open. "About responsive search ads" was read first-hand on
 * 2026-09-12 from the desktop app's Browser pane, and every number stood: 3 to 15
 * headlines at 30 characters, 2 to 4 descriptions at 90, two display paths at 15
 * (`research/ad-card-anatomy.md`). The three sentences below say that date now.
 *
 * Google's OWN published API definitions were reached and do not restate them: the
 * `ResponsiveSearchAdInfo` message in `google/ads/googleads/v22/common/ad_type_infos.proto`
 * carries no numeric limit, though the same file states one for other ad types — so the
 * absence is Google's editorial choice, not evidence against the numbers. What that proto
 * DOES state first-hand is the path rule, and it is the same one Microsoft publishes:
 * "This field can only be set when `path1` is also set."
 *
 * The counting caveat rides in the sentence rather than in a footnote, the same posture
 * X's per-post cap takes. The studio counts what a reader counts (grapheme clusters) and
 * says so, because an unlabelled proxy is the thing ADR 0004 forbids. No `posture` is
 * declared: whether Google refuses the text or accepts and shortens it is not stated
 * anywhere reached, and an unstated posture is not "refuses".
 */
const GOOGLE_HEADLINE_CAP: LengthCap = {
  max: 30,
  unit: 'chars',
  limitSource:
    'Google Ads Help: a responsive search ad takes 3 to 15 headlines, each up to 30 characters (“About responsive search ads”, read 2026-09-12). Counted here the way you read them; Google counts two per character for Korean, Japanese and Chinese, and says nothing about Arabic marks.',
}

const GOOGLE_DESCRIPTION_CAP: LengthCap = {
  max: 90,
  unit: 'chars',
  limitSource:
    'Google Ads Help: a responsive search ad takes 2 to 4 descriptions, each up to 90 characters (“About responsive search ads”, read 2026-09-12). Counted here the way you read them; Google counts two per character for Korean, Japanese and Chinese, and says nothing about Arabic marks.',
}

const GOOGLE_PATH_CAP: LengthCap = {
  max: 15,
  unit: 'chars',
  limitSource:
    'Google Ads Help: a responsive search ad has two display paths, each up to 15 characters (“About responsive search ads”, read 2026-09-12). Google’s own ad definitions add that the second path can only be set when the first one is. The path is not part of the address; it is the words shown after the domain.',
}

export const GOOGLE_SEARCH_AD_FORMAT: Format = {
  id: 'format.google-search-ad',
  family: 'advertising',
  label: 'Google search ad',
  // The unit the destination itself measures in. Reserved in `LengthUnit` since the type
  // was written and spent here for the first time: the ticker reads the document's own
  // character count rather than a clock, because a clock over an ad set means nothing.
  lengthUnit: 'chars',
  // No `tempoWpm` and no `tempoSource`: an ad is not read at a pace, the way a tagline is
  // not (the field's own note in `types.ts`). Omitting it is the honest declaration.
  editorSurface: 'prose',
  structureTemplate: [
    {
      role: 'headline',
      label: 'Headline',
      min: 3,
      max: 15,
      hint: 'One line. Google shows three of these at a time and chooses which.',
      cap: GOOGLE_HEADLINE_CAP,
    },
    {
      role: 'description',
      label: 'Description',
      min: 2,
      max: 4,
      hint: 'The sentence under the headlines. Google shows two of these at a time.',
      cap: GOOGLE_DESCRIPTION_CAP,
    },
    {
      role: 'display-path',
      label: 'Display path',
      max: 2,
      // Not seeded: an ad without a display path is a complete ad, and starting every one
      // with two empty paths would be the studio deciding something it has no business
      // deciding — the same reason the sponsor read is not seeded into a script.
      seed: false,
      hint: 'Words shown after your domain. The second only counts if the first is filled.',
      cap: GOOGLE_PATH_CAP,
    },
  ],
  // The Message's own three lanes, for the Message's own three reasons (ADR 0158): a
  // pillar declared in the Message is named on the ad that carries it; a promise made in
  // one document is paid off in another; and `takes` is where the lines this one was
  // chosen over stay — which for an ad set is the whole working method.
  timelineLanes: ['threads', 'promises', 'takes'],
  // The search result card (ADR 0233), the record `previewFrames.ts` holds under that id.
  previewLenses: ['preview.google-search-result', 'preview.outline'],
  shipPresets: ['export.docx', 'export.pdf'],
  deliverableSetIds: ['publish.campaign'],
  /**
   * THE AD SET'S CHECKS (ADR 0191, declared here by ADR 0206).
   *
   * The Message's own list, for the Message's own reason. Coverage calls a section a stub
   * when its body is under a quarter of the piece's average section length, and a search
   * ad is the shape that breaks hardest: a thirty-character headline standing beside a
   * ninety-character description is not a short section, it is the destination's own slot
   * at the destination's own size. Running Coverage here would report every headline in
   * the ad as too short, every time, on a document that is correct.
   *
   * Everything else runs, and two of them are the reason an ad wants checking at all.
   * `superlative` is a check against advertising claim rules — a Newsletter declares it
   * because a copy job hands it off, and an ad IS the copy job. `must-say` and
   * `must-not-say` read the campaign brief's mandatories, which for an ad are the lines
   * legal put there. The rest are the ordinary prose checks, and they read a thirty-
   * character line the same way they read a paragraph.
   */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
    'consistency',
    'quote',
    'source-need',
  ],
  // Nothing is cut FROM an ad set: it is the end of the line, so the derive menu is empty
  // and `sourceRoleLabel` is omitted with it (`deriveMenuSourceRole.test.ts`'s rule).
  repurposeTargets: [],
  methodTags: ['campaign', 'advertising'],
}

/**
 * Microsoft's responsive search ad. The same four numbers as Google's, from a different
 * company's page — which is exactly why they are declared twice rather than shared.
 *
 * These are the STRONGEST citation in the file, and the difference is worth stating.
 * Microsoft writes its documentation as code in the open, so the exact markdown source of
 * the page behind `learn.microsoft.com` is fetchable where the page itself is not:
 * `MicrosoftDocs/Advertising`, `advertising/bingads-13/campaign-management-service/
 * responsivesearchad.md`, read on 2026-09-05. Every number below is transcribed from a
 * quoted sentence in it (`research/ad-variant-matrix-platforms.md` §"Microsoft, verified
 * first-hand").
 *
 * Three of its rules reach a writer and are in the sentences: headlines are 3 to 15 and
 * descriptions 2 to 4; a newline is invalid in either; and for double-width characters —
 * which Microsoft defines as Korean, Japanese and Chinese characters AND emoji — the
 * final limits are 15 and 45 rather than 30 and 90. The rest are the machine's, not the
 * writer's, and are deliberately absent: the 1,000-character input allowance before
 * dynamic substitution, the 67-character domain-plus-paths total, the asset pin
 * positions, the ad-group type. No `posture` is declared here either. Microsoft states
 * what happens when DYNAMIC text substitution overruns ("the ad will fail to display or
 * default text will be used"); it does not state what happens to plainly-typed text over
 * the limit, and the two are not the same claim.
 */
const MICROSOFT_HEADLINE_CAP: LengthCap = {
  max: 30,
  unit: 'chars',
  limitSource:
    'Microsoft Advertising: “You must set between 3-15 headlines”, and “no more than 30 final characters are allowed”; the text “cannot contain the newline (\\n) character” (Microsoft’s own documentation source, read 2026-09-05). Counted here the way you read them. For Korean, Japanese and Chinese characters and for emoji, Microsoft allows 15 final characters instead of 30.',
}

const MICROSOFT_DESCRIPTION_CAP: LengthCap = {
  max: 90,
  unit: 'chars',
  limitSource:
    'Microsoft Advertising: “You must set between 2-4 descriptions”, and “no more than 90 final characters are allowed”; the text “cannot contain the newline (\\n) character” (Microsoft’s own documentation source, read 2026-09-05). Counted here the way you read them. For Korean, Japanese and Chinese characters and for emoji, Microsoft allows 45 final characters instead of 90.',
}

const MICROSOFT_PATH_CAP: LengthCap = {
  max: 15,
  unit: 'chars',
  limitSource:
    'Microsoft Advertising: “No more than 15 final (not dynamic text) characters can be input”; the path “cannot contain the forward slash (/) or newline (\\n) characters”, a space “will be replaced with an underscore (_) when the ad is shown”, and “You can only specify Path2 if Path1 is also set” (Microsoft’s own documentation source, read 2026-09-05). For double-width characters the allowance is 7, not 15.',
}

export const MICROSOFT_SEARCH_AD_FORMAT: Format = {
  id: 'format.microsoft-search-ad',
  family: 'advertising',
  label: 'Microsoft search ad',
  lengthUnit: 'chars',
  editorSurface: 'prose',
  structureTemplate: [
    {
      role: 'headline',
      label: 'Headline',
      min: 3,
      max: 15,
      hint: 'One line, and no two the same. Microsoft shows up to three at a time.',
      cap: MICROSOFT_HEADLINE_CAP,
    },
    {
      role: 'description',
      label: 'Description',
      min: 2,
      max: 4,
      hint: 'The sentence under the headlines. Microsoft shows up to two at a time.',
      cap: MICROSOFT_DESCRIPTION_CAP,
    },
    {
      role: 'display-path',
      label: 'Display path',
      max: 2,
      seed: false,
      hint: 'Words shown after your domain. Path 2 only shows if Path 1 is filled.',
      cap: MICROSOFT_PATH_CAP,
    },
  ],
  timelineLanes: ['threads', 'promises', 'takes'],
  // The same card with Microsoft's own rules on it (ADR 0233) — its own record, because
  // the underscore in a path is Microsoft's published rule and not Google's.
  previewLenses: ['preview.microsoft-search-result', 'preview.outline'],
  shipPresets: ['export.docx', 'export.pdf'],
  deliverableSetIds: ['publish.campaign'],
  repurposeTargets: [],
  /** The Google search ad's list, and for the same reasons (ADR 0191). */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
    'consistency',
    'quote',
    'source-need',
  ],
  methodTags: ['campaign', 'advertising'],
}

/**
 * Meta's ad copy — and the reason it carries NO cap at all.
 *
 * Two passes on 2026-09-05 failed to reach any first-party statement of a Meta text
 * limit: the Ads Guide redirected to a login wall, the marketing-API asset-feed reference
 * returned 429, and every `developers.facebook.com` fetch was refused. The figures in
 * circulation (125 / 40 / 30) trace only to secondary blogs that disagree with each other
 * and are placement-specific.
 *
 * What IS first-party and WAS read is Meta's own published Python Business SDK, generated
 * from the live Marketing API schema. `AdCreativeLinkData` names the four fields a writer
 * fills — `message` (the primary text), `name` (the headline), `description` and
 * `call_to_action` — and `AdAssetFeedSpec` names their plural forms, `bodies`, `titles`
 * and `descriptions`, which is Meta's own evidence that an ad carries SEVERAL of each. A
 * search of both files for a length or a count found nothing: no character constant, no
 * maximum array length.
 *
 * So the slots are the fields Meta's own schema names, not one of them declares a `cap`,
 * and not one declares a `max` either. Both absences are the same discipline: a number
 * we cannot cite is not a cap (`caps.ts`, rule 1), and "Meta publishes no limit" is
 * itself a claim this studio has not verified — the SDK's silence is consistent with it
 * and does not prove it. What the writer gets instead is the ordinary word count and a
 * sentence naming the one place the real limit is settled, which is Ads Manager. When a
 * first-party page becomes reachable the caps go in as data and nothing here changes.
 */
export const META_AD_FORMAT: Format = {
  id: 'format.meta-ad',
  family: 'advertising',
  label: 'Meta ad',
  // `chars`, like the two search formats above, and the absence of a CAP does not change
  // it: an ad is met at a length, not at a pace, whether or not the destination publishes
  // the number. Measured in words instead, the studio told a writer their Meta ad was a
  // "0 min" read, which is the figure ADR 0206 removed everywhere else. No `tempoWpm` and
  // no `tempoSource` for the same reason the two above omit them.
  lengthUnit: 'chars',
  editorSurface: 'prose',
  structureTemplate: [
    {
      role: 'primary-text',
      label: 'Primary text',
      hint: 'The paragraph above the image. Meta takes several and no published length was found; check yours in Ads Manager.',
    },
    {
      role: 'headline',
      label: 'Headline',
      hint: 'The bold line under the image. Meta takes several and no published length was found; check yours in Ads Manager.',
    },
    {
      role: 'description',
      label: 'Description',
      seed: false,
      hint: 'The quieter line beside the button. Not every placement shows it.',
    },
    {
      role: 'call-to-action',
      label: 'Call to action',
      seed: false,
      // The four named are transcribed from Meta's own SDK enum, not chosen here. Which
      // are actually available depends on the objective and the placement, which the SDK
      // does not publish — so the sentence sends the writer to the one place that knows.
      hint: 'The button’s words — for example Learn more, Shop now or Sign up. Which are available depends on the objective; check in Ads Manager.',
    },
  ],
  timelineLanes: ['threads', 'promises', 'takes'],
  // The feed card (ADR 0233) — a post at a phone's width, not a search result.
  previewLenses: ['preview.meta-feed', 'preview.outline'],
  shipPresets: ['export.docx', 'export.pdf'],
  deliverableSetIds: ['publish.campaign'],
  repurposeTargets: [],
  /**
   * The Google search ad's list, and for the same reasons (ADR 0191). Coverage is left out
   * here too, and on a Meta ad the reason is if anything plainer: its slots declare no
   * maximum at all, so a one-line headline sits beside a primary text that can run for
   * paragraphs, and the average those two produce describes neither.
   */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
    'consistency',
    'quote',
    'source-need',
  ],
  methodTags: ['campaign', 'advertising'],
}

/**
 * NAMING SHEET (roadmap M14, ADR 0207) — the campaign's names and taglines, one
 * candidate a line, and the studio's first Format whose length is a COUNT OF OPTIONS.
 *
 * THE PAIN IT ANSWERS. Naming is divergent then convergent: dozens of candidates
 * written down, narrowed to a shortlist of three to five, and cleared for trademark as a
 * separate LATER step (`reference/copywriting-studio/01-pains-and-answers.md` §14, whose
 * evidence is the archived naming pass at
 * `docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
 * §2A). A paragraph editor cannot hold forty options where the writer can see them all;
 * a naming tool that scores them decides for the writer. This Format is neither.
 *
 * THE SLOTS are the two deliverables that archived pass separates, and it separates them
 * because their measurements differ: a brand name is one word, sometimes coined; a
 * tagline is three to seven, and it is developed alongside the name rather than after it,
 * which is why one sheet holds both.
 *
 * THE NUMBERS IN THE HINTS ARE THE TRADE'S, not this studio's, exactly as the Thread's
 * 280 characters and 5–10 posts are. The shortlist of three to five finalists and the
 * trademark-after-narrowing sequence are the naming pass's own
 * (`research/naming-and-tagline-craft.md` §1). The two slogan word-counts are published
 * measurements from the Journal of Business Research, and the corpus entry records the
 * finding that sits under them: length pulls recall and liking in OPPOSITE directions,
 * so no single number is a target and none of these is a cap. They are hints on a slot.
 * The writer is never stopped and nothing here is scored (ADR 0004).
 *
 * THE LENGTH UNIT IS THE POINT, the same way it is the Thread's. `LengthUnit` has
 * reserved `'lines'` since the type was written and no Format has ever spent it. A
 * naming sheet has no clock — nobody performs a shortlist, so `tempoWpm` and
 * `tempoSource` are omitted, which is the case the `Format` type itself names ("omitted
 * where tempo is meaningless (a tagline)"). Its length is how many candidates are on the
 * table, and one section is one candidate.
 *
 * THE BOARD IS THE OUTLINE, not a new surface (ADR 0250; ADR 0207 chose the Skim lens,
 * which the Outline took in). It already sets every section in a row with its role label,
 * its opening line and an honest word count
 * (`apps/studio/src/pages/editor/OutlineView.tsx`), which over one-line sections IS the
 * side-by-side read of every candidate with its length beside it. Building a second
 * gallery would be a hand-rolled copy of a shipped pattern (ADR 0046), and taking the
 * candidates off the prose canvas would take the Findings, the craft instruments and the
 * Arabic checks with them — the mistake ADR 0201 backed out.
 *
 * WHAT IS DELIBERATELY NOT HERE: `repurposeTargets` is empty, and this Format is
 * `standaloneCreation` instead. A naming sheet is related to the Message by PRODUCTION,
 * not by derivation — the Short's own reason (ADR 0135) — and the placement rule in
 * `deriveDocumentFromSource` is the evidence: with no role id in common, every one of the
 * Message's sections would land in this Format's first repeatable slot, so a campaign's
 * Boilerplate paragraph would arrive as a name candidate. Nobody derives a brand name by
 * copying a paragraph. What the sheet takes from the Message it takes by being in the
 * same project: the proposition is pinned above the work by the promise strip, the
 * pillars are on the same `threads` lane, and the clearance notes are Materials.
 */
export const NAMING_FORMAT: Format = {
  id: 'format.naming',
  family: 'campaign',
  label: 'Naming sheet',
  lengthUnit: 'lines',
  // No `tempoWpm` and no `tempoSource`, and that is a decision rather than an omission:
  // the `Format` type's own words for this field are "omitted where tempo is meaningless
  // (a tagline)". This is the first Format to be the case it was written for.
  editorSurface: 'prose',
  structureTemplate: [
    {
      role: 'name',
      label: 'Name',
      hint: 'One candidate a line. A naming round narrows to three to five before any trademark search.',
    },
    {
      role: 'tagline',
      label: 'Tagline',
      hint: 'Three to seven words. Most-recalled slogans average 3.9 words, most-liked 4.9.',
    },
  ],
  // A sheet has no clock and nothing is cut from it, so the two lanes it keeps are the
  // Thread's two, for a campaign's reasons: `threads` because the campaign's pillars are
  // declared in the Message and named on the sections of every asset that carries them,
  // so a writer can read which candidates carry which pillar; `takes` because a candidate
  // is one line the writer chose over others, which is what the alternates are for.
  timelineLanes: ['threads', 'takes'],
  previewLenses: ['preview.outline'],
  // The deck the campaign hands over is a Word file in the trade
  // (`research/copywriting-deliverables-and-tools.md` §1), and the shortlist is part of
  // it — the same two presets the Message declares, for the same reason.
  shipPresets: ['export.docx', 'export.pdf'],
  // Nothing is cut from a naming sheet: the name goes on to be used everywhere, but it is
  // not a document another document is derived FROM. Empty here means the derive submenu
  // says so rather than opening onto nothing (this file's own header rule).
  repurposeTargets: [],
  // One job kind only, and that is the whole point of the field (ADR 0021): a naming
  // sheet belongs to a campaign's hand off and to no video's job, so it declares
  // `publish.campaign` and not `publish.long-video`.
  deliverableSetIds: ['publish.campaign'],
  // A naming sheet is born blank rather than derived — the Short's own declaration and
  // the Short's own reason, related by production rather than by derivation (ADR 0135).
  // WHICH project types offer it is a second fact with its own home: the type's
  // `standaloneFormatIds` (ADR 0207), so this row cannot leak into a video's File menu.
  standaloneCreation: true,
  // No `packagingProfileIds`, for the Newsletter's reason (ADR 0169): what a naming sheet
  // is packaged by is its own writing, and a campaign publishes to nowhere.
  /**
   * THE SHEET'S CHECKS (ADR 0191, and ADR 0207's addendum of 2026-09-05).
   *
   * The Message's list exactly, and for the Message's own stated reason: everything a
   * written Format runs, EXCEPT Coverage. Coverage calls a section a stub when its body
   * runs under a quarter of the piece's average section length, which is a comparison
   * between comparable stretches of prose. A naming sheet has none: every section here is
   * ONE LINE by construction, so the average it would be measured against is a line, and
   * the check would report either nothing or noise depending on which candidate happened
   * to be longest. The Message omits it because its slots are deliberately unequal; this
   * Format omits it because its slots are deliberately equal and tiny. Same check, same
   * reason it does not belong, opposite shape of writing.
   *
   * Everything else earns its place over one line of copy: filler and filter words, an
   * echo between two candidates, a weak opener, a figure to eyeball, a cliché, the
   * writer's own pulled constraints, the job's must-say and must-not-say terms, and the
   * superlative check (ADR 0191), which is the one a tagline most needs — "the best",
   * "the number one" is exactly what a line of naming copy reaches for and exactly what
   * an advertising standards body asks a writer to substantiate.
   */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
    'consistency',
    'quote',
    'source-need',
  ],
  methodTags: ['campaign', 'naming'],
}

/**
 * THE LINE SHEET (roadmap C6, ADR 0214) — where a campaign's load-bearing lines are
 * worked, and the first home the studio has ever given the organic social caption.
 *
 * WHAT A LOAD-BEARING LINE IS. The archived copywriting pass separates this deliverable
 * from every other for one stated reason: these are "load-bearing single lines reused
 * everywhere; needs variant + provenance, not long-form flow"
 * (`docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
 * §2A, the Line/Fragment Bench row). A positioning line, the words under a post and a
 * client's bio are each one sentence other assets quote, and each is rewritten at the
 * lengths the places it goes will take.
 *
 * THE CANONICAL LINE AND ITS LENGTHS ARE TAKES, not a mechanism of this Format's own.
 * §2A's reason for keeping this surface apart from the naming sheet is "a canonical +
 * length-variants link", and the studio has shipped that link since N5: a Take is an
 * alternate of one section with one active, and ADR 0194 gave a Take a name and a note,
 * so "40 characters, for the profile" and why it was chosen are written where the
 * alternate is. A second variants mechanism beside Takes is the invention ADR 0201
 * backed out, one field over.
 *
 * WHAT IT TAKES AND WHAT IT LEAVES. It holds the lines with no other home, and only
 * those. The tagline is the naming sheet's (ADR 0207); the email subject line is the
 * Newsletter's `subject` slot; the article headline is the Article's, and an ad's is the
 * ad Format's. The campaign's proposition and its boilerplate paragraph are the
 * Message's own slots (ADR 0158), and this sheet quotes them rather than restating them.
 * What was left over is the positioning line, the bio and the organic caption — and the
 * caption had no surface at all: `deliverable.teaser` requires `spoken-surface`
 * (`deliverableSpecs.ts`), so the one caption the studio knew how to write belongs to a
 * video's announcement and a campaign gets none of it.
 *
 * WHY IT IS CUT FROM THE MESSAGE rather than born blank, which is the opposite of the
 * naming sheet's answer one Format up. The placement rule decides it: a derived
 * document's sections land in the target slot sharing their role, and everything else in
 * the target's first repeatable slot (`deriveDocumentFromSource`). For the naming sheet
 * that rule was wrong, because a Boilerplate paragraph is not a name candidate. Here it
 * is exactly right: a Message's proposition, its pillars and its proof ARE the sentences
 * the campaign leans on, and they arrive as Lines with the birth record that says which
 * Message sentence each came from (ADR 0149 phases 1 and 2). That record is the
 * "provenance" half of §2A's sentence, already built.
 *
 * THE BOARD IS THE OUTLINE, for the naming sheet's reason (ADR 0207, ADR 0250): it sets
 * every section in a row with its role label, its opening line and a word count, which over
 * one-line sections is the side-by-side read of every candidate. A gallery of its own
 * would be a hand-rolled copy of a shipped pattern (ADR 0046) and would take the
 * Findings, the craft instruments and the Arabic checks off the writing with it.
 */
export const LINE_SHEET_FORMAT: Format = {
  id: 'format.lines',
  family: 'campaign',
  label: 'Line sheet',
  lengthUnit: 'lines',
  // No `tempoWpm` and no `tempoSource`, the naming sheet's case and the `Format` type's
  // own words for the field: "omitted where tempo is meaningless (a tagline)". A sheet
  // of single lines has no clock, and the readout for `lines` arrives with ADR 0207.
  editorSurface: 'prose',
  structureTemplate: [
    {
      // FIRST and repeatable, so this is where the derive lands: every sentence cut from
      // the Message arrives here, and the writer gives the ones that are captions,
      // positioning or bios their role from the Inspector.
      role: 'line',
      label: 'Line',
      hint: 'One sentence other assets reuse. Its shorter and longer versions are its takes.',
    },
    {
      role: 'caption',
      label: 'Caption',
      seed: false,
      hint: 'The words under an organic post.',
    },
    {
      role: 'positioning',
      label: 'Positioning',
      max: 1,
      seed: false,
      hint: 'The standing line that says who this is for and what it stands instead of.',
    },
    {
      role: 'bio',
      label: 'Bio',
      seed: false,
      hint: 'The standing few lines about a person, written once and cut to length.',
    },
  ],
  // The Thread's two lanes, for a campaign's reasons: `threads` because a campaign's
  // pillars are declared once in the Message and named on the sections that carry them,
  // so a writer can read which line carries which pillar; `takes` because a line's
  // lengths ARE its alternates, which is this Format's whole mechanism.
  timelineLanes: ['threads', 'takes'],
  previewLenses: ['preview.outline'],
  // The deck the campaign hands over is a Word file in the trade
  // (`research/copywriting-deliverables-and-tools.md` §1), and the lines are part of it —
  // the same two presets the Message and the naming sheet declare.
  shipPresets: ['export.docx', 'export.pdf'],
  // Nothing is cut FROM a line sheet. Its lines are quoted into other assets by the
  // writer, which is not a derivation, and an empty list makes the derive submenu say so
  // rather than open onto nothing (this file's own header rule).
  repurposeTargets: [],
  deliverableSetIds: ['publish.campaign'],
  // Deliberately no `standaloneCreation`: a line sheet with nothing above it is a page of
  // sentences about nothing. It is cut from the Message, which is the paragraph above.
  /**
   * THE MESSAGE'S LIST, AND FOR A SHARPER VERSION OF ITS REASON (ADR 0191, ADR 0214).
   *
   * Coverage is omitted. It calls a section a stub when its body is under a quarter of
   * the document's average section length, which needs sections that are comparable
   * stretches of prose; the Message drops it because a one-sentence Proposition stands
   * beside paragraph-length Pillars. A line sheet is that case taken to its end: every
   * section is ONE LINE by design, so a two-word caption sitting beside a bio would be
   * reported as too short for being exactly what it is. There is no length here for the
   * comparison to mean anything about.
   *
   * Superlative IS declared, for the Newsletter's reason and more directly than any
   * Format that has it: a caption and a positioning line are the shortest, most exposed
   * marketing claims a campaign makes, which is the condition the check is about.
   */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
    'consistency',
    'quote',
    'source-need',
  ],
  methodTags: ['campaign', 'line'],
}

/* ---- the landing page: the other half of a campaign's first two assets (ADR 0211) ----
 *
 * One Format, an asset of a Campaign in exactly the sense a Newsletter or a search ad is:
 * cut from the Message (`MESSAGE_FORMAT.repurposeTargets` above), written on the same
 * prose canvas as every other document (ADR 0014), handed over in the same copy deck.
 *
 * WHAT MADE IT WAIT, AND WHAT THE PASS FOUND. ADR 0158 held this Format back until "its
 * search-result row and its fold are drawn", the same shape of condition it set for the ad
 * set ("its card is drawn"). The ad set's condition was re-decided on evidence when that
 * unit was built (ADR 0206 §"What this does not do"), and this one is too, on evidence of
 * its own: `research/landing-page-copy-conventions.md` (2026-09-05) found that Google
 * states it may show a title it generated from the page rather than the one the writer
 * wrote, and that there is no fixed length for a snippet. A drawn search-result row would
 * therefore show a title the destination may replace and a snippet it may not use, cut at
 * a width nobody publishes — three invented facts in one frame, which is what the shipped
 * packaging preview's own second rule forbids ("nothing false is drawn",
 * `PackagingPreview.tsx`). The fold is the same answer from the other side: the corpus
 * already grounds it (`the-fold-and-scroll-cues.md`) and no source publishes a length a
 * hero must fit inside. What the trade DOES state about the fold is structural — which
 * parts belong above it — and that is a fact about ORDER, which is what the slots below
 * are. The two drawn frames belong to the WEB PAGE type, where the studio's own feature
 * map already puts them and names them as seams that type has to build
 * (`reference/copywriting-studio/02-feature-map.md` §4, the "Web page" row).
 *
 * WHY IT CARRIES NO CAP AT ALL, and this is the finding rather than a gap. An ad slot has
 * a published maximum because the destination owns the field. A landing page is a page the
 * writer controls end to end: no platform enforces a length on a headline, a subhead, body
 * copy or a button, and the pass found no first-party number for any of them. The two
 * fields a search engine does touch have no published length either — Google's own
 * position is that there is no fixed length for a snippet — so there is nothing to cite
 * and therefore nothing to cap (`caps.ts`, rule 1). This is the Meta ad's finding again in
 * a different shape, and the honest declaration is the same one: no cap, no invented
 * number, and the writer told where the real answer lives.
 *
 * WHY THE SLOTS ARE THESE. Every name below is the trade's own, transcribed from the pass
 * above rather than composed here (ADR 0046 addendum). The pass also found what the trade
 * does NOT agree on — how many of these blocks a page must have, and in what order beyond
 * "headline first" — so only the parts every source names as always present are seeded,
 * and the rest are declared roles a writer gives a section they add. Seeding a nine-part
 * skeleton the trade itself does not agree on would be the studio deciding something about
 * the writer's page that it has no business deciding, which is the same reason a search
 * ad's display path is not seeded and a script's sponsor read is not.
 */
export const LANDING_PAGE_FORMAT: Format = {
  id: 'format.landing-page',
  // The first member of the WEB PAGE family the feature map names (§4). A campaign's
  // landing page is one web page written for one campaign; the about, feature and pricing
  // pages of that same family are that type's own unit, not this one's.
  family: 'web',
  label: 'Landing page',
  // Read, not spoken and not counted at a destination — so the reading clock, which the
  // feature map lists among the web page's own instruments, is the honest unit. The ad
  // Formats are measured in characters because a destination counts characters; nothing
  // counts a landing page but a reader.
  lengthUnit: 'words',
  tempoWpm: 240,
  tempoSource: READING_PACE_SOURCE, // ADR 0042 §1 — the same citation the Article carries
  editorSurface: 'prose',
  structureTemplate: [
    // THE HERO, and it is the one arrangement every source in the pass agrees on: the
    // headline, the subhead and the one action, together, before a visitor scrolls.
    {
      role: 'headline',
      label: 'Headline',
      max: 1,
      hint: 'The line a visitor decides on. It carries the offer on its own.',
    },
    {
      role: 'subhead',
      label: 'Subhead',
      max: 1,
      hint: 'Under the headline: the claim made specific, or how it works.',
    },
    {
      role: 'cta',
      label: 'Call to action',
      max: 1,
      hint: 'The one action the page is for, where a visitor meets it without scrolling.',
    },
    {
      role: 'problem',
      label: 'Problem',
      max: 1,
      // Not seeded: sources name it as its own block and disagree about whether a given
      // page needs one — a short single-offer page often goes hero straight to proof.
      // The trade's full name for it pairs the problem with the promise; the second word
      // is not used here, because a promise in this studio is a setup and its payoff
      // (ADR 0133) and one word means one thing (ADR 0039).
      seed: false,
      hint: 'The visitor’s own problem, in their words, before the offer.',
    },
    // The body. It is the first slot with no maximum, so it is where the Message's own
    // sections land when a landing page is cut from one — which is right: a proposition
    // and its pillars are the material a page is written from.
    {
      role: 'section',
      label: 'Section',
      hint: 'One part of the page under its own heading. It reads better as what the reader gets than as a list of what the product has.',
    },
    {
      role: 'proof',
      label: 'Proof',
      // The SAME role and the same word the Message already uses for the same thing
      // (ADR 0158), which is why a Message's Proof sections land in this slot by role
      // when the page is cut from it rather than being poured into the body. The trade
      // calls it social proof; the studio already calls it Proof, and one word means one
      // thing (ADR 0039).
      hint: 'A testimonial, a number, a logo or a result a claim can rest on.',
    },
    {
      role: 'objection',
      label: 'Objections',
      seed: false,
      // Risk reversal — a guarantee, a refund, a free trial — is deliberately NOT its own
      // slot: the pass found the trade split on whether it is a section of its own or part
      // of this one, so it is named here rather than declared as a part nobody agrees on.
      hint: 'What makes a visitor hesitate — price, time, trust, risk, a comparison, the work of switching — answered before the last ask. Often written as questions and answers, and the place a guarantee goes.',
    },
    {
      role: 'closing-cta',
      label: 'Closing call to action',
      max: 1,
      seed: false,
      hint: 'The same action again at the end. It restates the offer rather than introducing a second one.',
    },
  ],
  // The Message's own three lanes, for the Message's own reasons (ADR 0158) — and one of
  // them answers this Format's named pain directly. "The ad says one thing, the landing
  // page opens on another" (`reference/copywriting-studio/01-pains-and-answers.md` §2) is
  // a promise made in one document and paid off in another, which is what the promises
  // lane already carries across a campaign's documents.
  timelineLanes: ['threads', 'promises', 'takes'],
  // The Outline and not `preview.paginated`: a landing page is one continuous page a visitor
  // scrolls, not a thing cut into pages, so the lens that reads it as its own sections is
  // the one that tells the truth about it.
  previewLenses: ['preview.outline'],
  shipPresets: ['export.docx', 'export.pdf'],
  deliverableSetIds: ['publish.campaign'],
  /**
   * THE PAGE'S CHECKS, AND THE ONE IT DOES NOT DECLARE (ADR 0191).
   *
   * The ad set's list exactly, arrived at by the same seam and for the same reason.
   * COVERAGE calls a section a stub when its body is under a quarter of the document's
   * average section length, which means something only where a document is made of
   * comparable stretches of prose. A landing page is deliberately not: its headline is a
   * line, its subhead is a line, its call to action is two to five words, and they stand
   * beside paragraph-length Sections and Proof. Coverage would report the page's
   * highest-leverage line as too short, every time, on a page that is correct — the same
   * failure the Message's own note describes for a one-sentence Proposition above
   * paragraph-length Pillars.
   *
   * Everything else runs. `superlative` is a check against advertising claim rules and a
   * landing page is where an ad's claim is repeated at length; `must-say` and
   * `must-not-say` read the campaign brief's mandatories, which on a page are the lines
   * legal put there. The rest are the ordinary prose checks, and a headline is prose.
   */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
    'consistency',
    'quote',
    'source-need',
  ],
  // Nothing is cut FROM a landing page, so the derive menu is empty and `sourceRoleLabel`
  // is omitted with it (`deriveMenuSourceRole.test.ts`'s rule).
  repurposeTargets: [],
  methodTags: ['campaign', 'web'],
}

/* ---- the web page: the campaign's section stack (ADR 0210) ---------------------------
 *
 * The archive's Web Page Section-Stack, which its research names as one of the eight
 * surface archetypes a copywriter's work actually needs:
 *
 *   "Vertical stack of typed section blocks (hero / about / feature / pricing / FAQ),
 *    each with headline+body+CTA slots; responsive preview … Web copy is *modular,
 *    scannable sections*, each with its own slots"
 *   — `docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
 *     §2A, line 81.
 *
 * The ORDER below is the one the same document's "new client from zero" journey gives at
 * line 141 — "Hero → About → Product/Feature → Pricing → FAQ" — and every role cites its
 * own line rather than being arranged to taste.
 *
 * WHY IT IS A FORMAT AND NOT A SURFACE. §2A calls the stack a distinct surface, and it is
 * — but the thing that makes it distinct is its SECTION TYPES, and this studio has
 * carried typed sections since ADR 0026: a Format's `structureTemplate` IS the schema
 * §2B calls pack-specific. So the whole archetype is one record here, written on the one
 * continuous canvas ADR 0014 makes law, which is what keeps Findings, the craft
 * instruments, Names and terms, the copy checks and the Arabic checks reaching it. The
 * alternative was tried and reverted six days ago: `editorSurface: 'grid'` took the ad
 * Formats off the canvas and took every instrument with them (ADR 0200, reverted by
 * ADR 0201).
 *
 * WHAT §2A:81's "headline+body+CTA slots" BECOMES, and this is the one place the flat
 * canvas does not carry the archive whole. A section here has a heading and a body: the
 * heading is the block's headline, and the line under it and the button's words are
 * written in the body, which is where the hints below put them. A sixth "Call to action"
 * ROLE was considered and refused — it would file the hero's button in a different block
 * from the hero, which is not what any of the sources describe. A sub-slot inside a
 * section is a real, separate mechanism the studio has never had, and it is named in
 * ADR 0210 §5 as the open item rather than improvised here.
 *
 * NO CAP ON ANY SLOT, and it is a finding rather than an omission (ADR 0208's rule 1: a
 * number whose source cannot be named is not a cap). Nobody publishes a maximum for a
 * hero headline or a pricing block. The two numbers that DO circulate for a web page —
 * about 60 characters of title tag and about 155 of meta description — belong to the
 * SEARCH RESULT ROW, not to the page's own writing, and they are pixel-width truncation
 * rather than a refused input. They land with the destination profile that draws that row
 * (`reference/copywriting-studio/02-feature-map.md` §4, the Web page row), not here.
 *
 * ALSO DELIBERATELY NOT HERE, each with the unit that owns it: the page's URL, its title
 * tag and its meta description, and the markup guidance and links list a deck carries per
 * page (`research/copywriting-deliverables-and-tools.md` §1) — the deck's own per-page
 * conventions, which belong to the profile and the designer/developer notes, not to a
 * section role. A heading LEVEL on a section is the feature map's own named new seam and
 * is not invented here either.
 */
export const WEB_PAGE_FORMAT: Format = {
  id: 'format.web-page',
  family: 'web',
  label: 'Web page',
  // Read, not spoken — so the Article's unit and the Article's citation, for the Article's
  // reason (ADR 0042 §1). The feature map's Web page row names reading time among the
  // instruments this type wants, and `tempoWpm` is what gives the Inspector one.
  lengthUnit: 'words',
  tempoWpm: 240,
  tempoSource: READING_PACE_SOURCE,
  editorSurface: 'prose',
  structureTemplate: [
    {
      // §2A:81 "hero"; §4:141 first in the stack; §1C:44 "Website hero | Headline +
      // subhead + CTA | Above-the-fold promise; scannable".
      role: 'hero',
      label: 'Hero',
      max: 1,
      hint: 'The promise above the fold: a headline, the line under it, and the button’s words.',
    },
    {
      // §2A:81 "about"; §4:141 second. §1C:45 groups about/feature/pricing as the
      // "modular, scannable, action-oriented sections" a stack is made of.
      role: 'about',
      label: 'About',
      max: 1,
      hint: 'What this is, and who it is for.',
    },
    {
      // §2A:81 "feature"; §4:141 names it "Product/Feature". Repeatable, because the
      // stack's whole shape is several of these — it is the only role the sources
      // describe in the plural.
      role: 'feature',
      label: 'Feature',
      hint: 'One capability and what it does for the reader. A page carries several.',
    },
    {
      // §2A:81 "pricing"; §4:141 fourth. `seed: false`, the sponsor-read rule (ADR 0026):
      // an About page has no pricing block, and starting every page with an empty one
      // would be the studio deciding something about the page it has no business deciding.
      role: 'pricing',
      label: 'Pricing',
      max: 1,
      seed: false,
      hint: 'What it costs, and what each tier includes.',
    },
    {
      // §2A:81 "FAQ"; §4:141 last. `seed: false` for the same reason as pricing.
      role: 'faq',
      label: 'FAQ',
      max: 1,
      seed: false,
      hint: 'The questions a reader would otherwise leave to ask.',
    },
  ],
  // The Message's own three lanes, for the Message's own three reasons (ADR 0158), and
  // this is the asset they were built for: a pillar declared in the Message is named on
  // the section of the page that carries it, a promise made in an ad is paid off on the
  // page it lands on, and `takes` holds the headlines this one was chosen over.
  timelineLanes: ['threads', 'promises', 'takes'],
  // The Outline is the heading outline the feature map's Web page row asks for, and it is the
  // closest thing the studio has to §2A:81's "responsive preview" — the page read as a
  // skimmer reads it. Paginated is the plain read. Neither draws a rendered page: a
  // static frame that showed a designed page would be a finished visual, which is not
  // what this studio shows (CLAUDE.md's visuals rule).
  previewLenses: ['preview.paginated', 'preview.outline'],
  // The deck a copywriter hands over is a Word file, converging across three practitioner
  // sources (`research/copywriting-deliverables-and-tools.md` §1); PDF is the approval
  // copy, and plain text is what a developer pastes from. Plain text and Markdown also
  // arrive as universals (`exportMenuEntries`).
  shipPresets: ['export.docx', 'export.pdf', 'export.plaintext'],
  // Nothing is cut FROM a web page: it is a destination, so the derive menu is empty and
  // `sourceRoleLabel` is omitted with it (`deriveMenuSourceRole.test.ts`'s rule).
  repurposeTargets: [],
  // One set, unlike the three written Formats above: a video job has no web page in it.
  deliverableSetIds: ['publish.campaign'],
  // No `packagingProfileIds`, for the Newsletter's and the Article's reason (ADR 0169):
  // a YouTube-shaped Packaging record beside a web page would be the wrong fact in a
  // second home (ADR 0013). The page's own packaging is the search result row and the
  // share card, and that is a destination profile nobody has built yet.
  /**
   * The Newsletter's list MINUS Coverage (ADR 0191), and the subtraction is the Message's
   * own reason applied to a page (`MESSAGE_FORMAT` above).
   *
   * Coverage calls a section a stub when its body is under a quarter of the document's
   * average section length, once three sections carry real bodies (`STUB_FRACTION`,
   * `COVERAGE_MIN_BODIES`, `checks.ts`). That comparison means something where a Format's
   * sections are comparable stretches of prose, which is why every video and every other
   * written Format declares it. A web page's are NOT comparable by design: the Hero is a
   * headline, the line under it and a button's words, while About, Feature and FAQ are
   * paragraphs. On the ordinary shape of a page — not an edge case — the hero is a small
   * fraction of the average, and Coverage would report the one block a visitor actually
   * reads as too short. `superlative` IS declared, with the Newsletter's reason: a
   * marketing page is copy that goes out under advertising claim rules.
   *
   * The empty-section half of Coverage would still be useful, and losing it is the honest
   * cost of Coverage being one check — the same cost ADR 0158's Message pays, and
   * splitting it is that unit's, not this one's.
   */
  checkIds: [
    'filler', 'echo', 'weak-opening', 'number', 'cliche', 'filter-word',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
    'consistency',
    'quote',
    'source-need',
  ],
  methodTags: ['campaign', 'web-page'],
}

/**
 * THE STRINGS SHEET (roadmap C4, ADR 0212) — the campaign's product copy, one string a
 * section, and the studio's first Format whose section TITLES are not headings.
 *
 * THE LABEL IS "Strings sheet" and it is a singular noun phrase on purpose: File ▸ Add
 * document builds its row as "Add a <label>" (`commands.ts`), which the plural this
 * Format first carried made ungrammatical — caught in the browser, not in a test. It
 * pairs with the naming sheet beside it, and "strings" is the one word the writer, the
 * developer and the file all use for the same thing.
 *
 * THE PAIN IT ANSWERS. A campaign that launches a product writes the product's own text
 * too — the button the reader presses, the label above the field, the sentence shown when
 * a list is empty, the message when something fails — and that text is handed to a
 * developer, not to a reader. The archived copywriting pass named the surface
 * ("Spreadsheet-like **key → string** table … export CSV/JSON",
 * `docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
 * §2A) and named why it must differ: microcopy is "closer to a localization file than a
 * document". The studio had the FILE from ADR 0195 and not the WRITING: a campaign could
 * hand over keyed strings derived from whatever prose it happened to hold, and had
 * nowhere to write forty product strings on purpose.
 *
 * WHAT MAKES IT KEYED, and it is one word of data. `keyedStrings: true` declares that a
 * section of this Format is a PAIR: the section title is the key somebody else looks the
 * string up by, the section body is the string. Nothing else in the studio changes shape
 * for it — the writing is sections of prose on the ADR 0014 canvas, so Findings, the
 * craft instruments, Names and terms, the copy checks and the Arabic checks all reach
 * every string without one of them being wired again, and the hand-off file is built from
 * the sections themselves rather than from a second grid holding a private copy.
 *
 * NO SECOND EXPORTER, and the word is what makes that possible. The copy deck already
 * hands a developer `copy-strings.csv` and `copy-strings.json` (ADR 0195), and it derives
 * a key for every document by slugifying the document title and the section title —
 * because ordinary prose has no key to read. A strings sheet does: the writer typed it.
 * So this Format changes what the ONE exporter reads, not how many exporters there are —
 * `cart.checkout` goes out verbatim rather than as `cart-and-upload.cart-checkout`, and
 * the column that carries a section's title for every other document carries this one's
 * slot label instead. A second serializer would have been a second answer to a question
 * ADR 0195 had already answered.
 *
 * THE GRID IS THE OUTLINE, the same answer the naming sheet gives (ADR 0207, ADR 0250).
 * It sets every section in a row with its role label, its title and its opening line
 * (`apps/studio/src/pages/editor/OutlineView.tsx`), which over one-line sections IS the
 * key → string table read down a page: kind, key, string. Building a spreadsheet surface
 * would hand-roll a shipped pattern (ADR 0046) and take the writing off the canvas — the
 * mistake ADR 0201 backed out.
 *
 * THE SLOTS ARE KINDS OF CONTROL, and that carving was chosen rather than assumed. A
 * 2026-09-05 pass read four published design systems and found four taxonomies that do
 * not match each other (`research/ui-text-kinds-and-published-guidance.md`). Shopify
 * Polaris divides its guidance by CONCERN — Fundamentals, Grammar and mechanics, Naming,
 * Error messages, Alternative text, Inclusive language — a shape for a rulebook, not a
 * label one string can wear: no string is "grammar and mechanics". The other three
 * divide by the control the text lives in: the GOV.UK Design System by component
 * (Error message, Hint, Label, Legend, Character count…), Mailchimp's content style guide
 * by control type (button, checkbox, menu, form field), and IBM Carbon by carving buttons
 * out into an action-label glossary of their own. A role is what the writer picks when
 * they add a line, so a role here is a control. Every label below is transcribed from one
 * of those sources and cited on its own slot; none is composed.
 *
 * THERE ARE NO CAPS, and that is a finding rather than an omission. `SectionSlot.cap`
 * (ADR 0208) states a destination's PUBLISHED maximum, and the same pass looked for one:
 * neither Polaris nor GOV.UK publishes a character or word limit for any kind of UI copy,
 * and both refuse to, explicitly. GOV.UK's own character-count component says "Always
 * test your service without a character count first" and, where a limit is warranted,
 * "Find out what this is by doing user research and data analysis"; Polaris declines a
 * number for truncation and for alt text and calls the decision contextual. The only
 * numbers either publishes are for real-world DATA FORMATS — an email address at 254
 * characters, a National Insurance number at 13 — which are not copy. A cap whose source
 * cannot be named is not a cap (`caps.ts`, rule 1), so this Format declares none, and the
 * per-key limit the archive imagined is a WRITER'S limit rather than a destination's —
 * a different field, not this one, and recorded as open in ADR 0212.
 *
 * WHAT IS DELIBERATELY NOT HERE. No state column (default/empty/error/loading): the
 * archive's own row lists it beside the kinds, and reading the real sources shows it IS
 * the kind — an empty state and an error message are two of the sections below, not two
 * values of a field on one section. No aria-label column: Polaris makes alternative text
 * a kind of writing in its own right, so it is a slot here, where the checks reach it,
 * rather than a second box beside another string. No short-variant column: keeping
 * alternate wordings is what Takes already are (ADR 0194), and a second mechanism for the
 * same thing is the duplication the pattern table exists to stop.
 */
export const MICROCOPY_FORMAT: Format = {
  id: 'format.microcopy',
  family: 'campaign',
  label: 'Strings sheet',
  // A sheet of strings has no clock, and its length is how many strings are on it — one
  // section is one string, the same reading the naming sheet gives `'lines'` (ADR 0207)
  // and the Thread gives `'posts'`. `tempoWpm`/`tempoSource` are omitted for the
  // `Format` type's own stated reason: tempo is meaningless here.
  lengthUnit: 'lines',
  editorSurface: 'prose',
  // The one word that makes this Format what it is. See the header.
  keyedStrings: true,
  structureTemplate: [
    {
      role: 'heading',
      label: 'Heading',
      hint: 'The heading is the key a developer looks this string up by. Write the string underneath it.',
    },
    {
      role: 'label',
      label: 'Label',
      hint: 'The words above or beside a field. GOV.UK gives a label its own component, separate from the hint under it.',
    },
    {
      role: 'button',
      label: 'Button',
      // The one kind all four sources agree is its own thing, and the one IBM Carbon
      // gives a whole glossary to — one approved meaning per verb, which is this
      // studio's own reserved-word rule (ADR 0039) arrived at independently.
      hint: 'What the button says. Mailchimp’s rule is a verb, in sentence case; Carbon keeps one meaning per verb.',
    },
    {
      role: 'hint',
      label: 'Hint',
      hint: 'The line under a field that says what to enter. GOV.UK calls it hint text and keeps it out of the label.',
    },
    {
      role: 'error',
      label: 'Error message',
      hint: 'Polaris writes an error in three parts: a heading that states the effect, a body that explains how to fix it, and an optional one-step action.',
    },
    {
      role: 'empty-state',
      label: 'Empty state',
      hint: 'What the screen says when there is nothing in it yet.',
    },
    {
      role: 'alt-text',
      label: 'Alternative text',
      hint: 'What an image says to somebody who cannot see it. Polaris treats it as its own kind of writing, not a field on the image.',
    },
  ],
  // The Thread's two lanes, for the campaign's reasons — `threads` because a campaign's
  // pillars are declared in the Message and named on the sections that carry them, and
  // `takes` because an alternate wording is what a Take already is (ADR 0194), which is
  // why the archive's "short-variant column" is not a column here.
  timelineLanes: ['threads', 'takes'],
  previewLenses: ['preview.outline'],
  shipPresets: ['export.docx', 'export.pdf'],
  // Nothing is cut FROM a strings sheet. Empty means the derive submenu says so rather
  // than opening onto nothing (this file's own header rule).
  repurposeTargets: [],
  deliverableSetIds: ['publish.campaign'],
  // Born blank, not derived, and for a sharper version of the naming sheet's reason
  // (ADR 0207, ADR 0135): a product's button labels are not cut from a marketing
  // message, and `deriveDocumentFromSource` would prove it — with no role id in common
  // every one of the Message's sections lands in the target's first repeatable slot
  // (`derivedDocument.ts`), so a campaign's proposition paragraph would arrive as a
  // button label. WHICH project types offer it is the type's own `standaloneFormatIds`
  // (ADR 0207), so this row cannot leak into a video's File menu.
  standaloneCreation: true,
  // No `packagingProfileIds`: what a strings sheet is packaged by is the product it is
  // written for, and a campaign publishes to nowhere (ADR 0169's reason).
  /**
   * WHICH CHECKS RUN OVER A SHEET OF STRINGS (ADR 0191, ADR 0212). Two are omitted, each
   * for a reason a published source gives.
   *
   * COVERAGE is out for the naming sheet's reason in the opposite shape. It calls a
   * section a stub when it runs under a quarter of the piece's average section length,
   * which needs comparable stretches of prose. Here the sections are deliberately
   * INCOMPARABLE by kind: a button is a verb, an error message is a sentence naming the
   * failure and the way out (GOV.UK's own error templates,
   * `research/ui-text-kinds-and-published-guidance.md` §2), so an average across them is
   * an average of a word and a paragraph, and every button on the sheet would read as a
   * stub.
   *
   * ECHO is out because repetition here is the STANDARD, not the defect. IBM Carbon
   * ships an action-label glossary of one entry per approved verb, each carrying the one
   * meaning that word may hold — Add, Apply, Cancel, Update — so the same verb on every
   * button that does the same thing is exactly what a product's strings are supposed to
   * do (same entry, §3b). A check that flagged the second "Cancel" would be arguing with
   * the published convention.
   *
   * The rest earn their place over one line of product copy: filler and filter words
   * (plain English is what every source in that entry asks for), a weak opener where a
   * button is supposed to start with its verb, a figure to eyeball, a cliché, the
   * writer's own pulled constraints, and the campaign brief's must-say and must-not-say
   * terms — a legal line lands in an error message as readily as in an advert. The
   * superlative check (ADR 0191) stays for the same reason it does on the naming sheet:
   * puffery in an empty state is puffery.
   */
  checkIds: [
    'filler', 'weak-opening', 'number', 'cliche', 'filter-word',
    'constraint',
    'must-say',
    'must-not-say',
    'superlative',
    'consistency',
    'quote',
    'source-need',
  ],
  methodTags: ['campaign', 'microcopy'],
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
 *   — `docs/studio/reference/copywriting-studio/research-2026-08-11-copywriting-deliverables.md`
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
   * (`research-2026-08-11-copywriting-deliverables.md` line 183).
   */
  timelineLanes: ['threads', 'promises', 'takes', 'stages'],
  // The Outline alone, the landing page's reason (ADR 0211): a sales page is one continuous page
  // a reader scrolls, not a thing cut into pages, so the lens that reads it as its own
  // blocks is the one that tells the truth about it. Neither lens draws a designed page.
  previewLenses: ['preview.outline'],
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
    'consistency',
    'quote',
    'source-need',
  ],
  methodTags: ['campaign', 'sales-page'],
}
