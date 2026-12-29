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
 * declared here; a title the writer typed is never touched. Every form is transcribed from
 * `research/arabic-section-role-words.md` or `arabic-campaign-document-parts.md`, and
 * `arabicSectionRoleWords.test.ts` fails the build if one is in neither. A slot that declares none has no
 * attested Arabic (Cold open, Context, Payoff beat, Sponsor read, an article's Dek) and
 * ships under its English label, which ADR 0219 §4 lists.
 *
 * `labels` never seeds a document. A project in another language starts from that
 * language's own structure, `Format.structureIn` (ADR 0243 §2): its own parts and names,
 * each carrying the role its features read, never this list with its words swapped
 * (the owner's ruling, 2026-09-26). Every Format here declares Arabic's. The Video
 * script's and the Short's are the owner's choice of 2026-09-26, from the Arabic
 * script-structure pass (`arabic-script-structure.md`); the written ones' are from
 * `research/arabic-campaign-document-parts.md`.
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
import { ENGLISH_SPEAKING_SOURCE, READING_PACE_SOURCE, type CheckId, type Format, type LengthCap } from '@katib/core'
import { SENT } from './goesOut'

/** What the project itself asks of every piece written in it: its names in one form, its exact quotes,
 *  the lines the writer marked as needing a source, and the words they asked to be shown (ADR 0257). */
export const ON_EVERY_FORMAT: readonly CheckId[] = ['consistency', 'quote', 'source-need', 'review-list']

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
    ...ON_EVERY_FORMAT,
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
    ...ON_EVERY_FORMAT,
    'motif',
  ],
  methodTags: ['short-video'],
}

export const NEWSLETTER_FORMAT: Format = {
  id: 'format.newsletter',
  piece: 'emails',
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
    { role: 'dek', label: 'Dek', labels: { ar: 'نص المعاينة' }, max: 1, hint: 'The preheader. It sits beside the subject, not inside the body.' },
    { role: 'section', label: 'Section', labels: { ar: 'القسم' }, hint: 'Short paragraphs read better here than dense blocks.' },
    { role: 'ps', label: 'P.S.', labels: { ar: 'الملاحظة الختامية' }, max: 1 },
  ],
  /** An Arabic newsletter's own parts: the two lines the inbox shows, an opening, sections
   *  titled by what they say, and a close. The opening and the close do no job of the
   *  Format's, so they carry no role. No Arabic template has a P.S., so none starts with one. */
  structureIn: {
    ar: [
      { role: 'subject', title: 'سطر الموضوع' },
      { role: 'dek', title: 'نص المعاينة' },
      { title: 'الافتتاحية' },
      { role: 'section', title: '', word: 'القسم' },
      { title: 'الخاتمة' },
      { role: 'ps', title: 'الملاحظة الختامية', seed: false },
    ],
  },
  partsInLanguage: true,
  // The same de-duplication as the two video Formats (DA-C): the tree and the Outline
  // already carry `sections`. `reels` goes too — a newsletter is not cut into Shorts,
  // so the lane was declaring a mark this Format's writer never makes. `takes` joins
  // for the same reason it joins the others: alternates had no document-wide view.
  timelineLanes: ['threads', 'promises', 'takes'],
  // Seen in an inbox before it is opened (ADR 0259 point 11).
  sentAs: 'email',
  goesOut: SENT,
  previewLenses: ['preview.inbox', 'preview.paginated', 'preview.outline'],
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
    ...ON_EVERY_FORMAT,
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
 * The POSTURE is declared, and it is the one destination posture this studio has a
 * checked source for: `research/newsletter-and-thread-tools.md` (2026-08-28) found
 * that for X, Threads, Bluesky and Mastodon alike "every POST is a hard,
 * platform-enforced, PER-UNIT limit", validated before publishing. YouTube's is not
 * declared, because no such statement was reachable for it.
 *
 * The COUNTING is X's own (ADR 0258): an emoji is two and a web address 23, by the library X
 * publishes for it (`@katib/core/xCount`). Bluesky and Threads count grapheme clusters instead.
 */
export const X_POST_CAP: LengthCap = {
  max: 280,
  unit: 'chars',
  countedIn: 'x',
  limitSource:
    'X’s post limit is 280 characters on a standard account. X counts an emoji as two and a link as 23 (checked 2026-12-26).',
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
      labels: { ar: 'الخطاف' },
      max: 1,
      hint: 'The first post. It is the whole thread’s advert.',
      cap: X_POST_CAP,
    },
    {
      role: 'point',
      label: 'Point',
      labels: { ar: 'منشور' },
      hint: 'One clear point per post. Threads read best at 5–10 posts.',
      cap: X_POST_CAP,
    },
    {
      role: 'cta',
      label: 'Closing post',
      labels: { ar: 'الخاتمة' },
      max: 1,
      hint: 'What you want read, watched or subscribed to next.',
      cap: X_POST_CAP,
    },
  ],
  /** An Arabic thread's own parts, a Campaign's as well as a video's (ADR 0258). A post in the
   *  middle is the writer's to name, and is a «منشور» once they have. */
  structureIn: {
    ar: [
      { role: 'hook', title: 'الخطاف' },
      { role: 'point', title: '', word: 'منشور' },
      { role: 'cta', title: 'الخاتمة' },
    ],
  },
  partsInLanguage: true,
  // A thread has no spoken clock and no shorts cut from it, so the two lanes it keeps are
  // the ones with no other home: named lanes across the posts, and the alternates.
  timelineLanes: ['threads', 'takes'],
  // Drawn as X shows it where the Campaign's frames are, which come with a Campaign (`posts.ts`).
  previewLenses: ['preview.x-thread', 'preview.outline'],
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
    ...ON_EVERY_FORMAT,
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
  piece: 'pages',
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
    { role: 'cta', label: 'Closing ask', labels: { ar: 'الخاتمة' }, max: 1, hint: 'What the reader should do next.' },
  ],
  /** An Arabic article's own parts: its title, an introduction in the piece itself, sections
   *  under their own headings, and a close, which is where the ask goes. The introduction is
   *  not the line under a headline that the dek is, so it carries no role. */
  structureIn: {
    ar: [
      { role: 'headline', title: 'عنوان المقال' },
      { title: 'المقدمة' },
      { role: 'section', title: '', word: 'القسم' },
      { role: 'cta', title: 'الخاتمة' },
    ],
  },
  partsInLanguage: true,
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
    ...ON_EVERY_FORMAT,
  ],
  methodTags: ['article'],
}
