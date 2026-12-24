/**
 * First-party PUBLISH RECIPES (DATA, ADR 0002; contract in ADR 0027).
 *
 * A recipe is the answer to one question: **when this writer hands the project to
 * somebody else, what is in the folder, what is it called, and what stays behind?**
 * It is data because that answer is a fact about a KIND of production, not about the
 * studio — a podcast's folder is not a video's folder, and neither should need a code
 * change to exist.
 *
 * Two words carry the whole design, and they are the ones the ledger uses:
 *
 *   **out**       this is the work. It goes in the folder unless the writer says no.
 *   **internal**  this is the writer's own working material. It stays behind unless
 *                 the writer says yes.
 *
 * Nothing here decides that on the spot: every item declares its nature, and the
 * Publish view shows it as a plain checkbox the writer can move either way before the
 * file is written. What the data guarantees is the DEFAULT — the state you get by
 * pressing Publish without reading anything, which is the state that actually ships.
 *
 * The folder names are numbered on purpose. A numbered prefix is what post-production
 * folder templates and research-data packages both use to make a folder read in the
 * order the work happens rather than in alphabetical order, and `00-START-HERE.html`
 * is the entry file that sorts above all of them.
 *
 * The `artifactId`s below name serializers in `@katib/core`'s publish registry. An id
 * with no serializer behind it is REFUSED by the packet engine (ADR 0021's
 * `registry.unknown-artifact-reference`), not quietly skipped — so this file cannot
 * promise a file that nobody writes.
 *
 * The SHAPES (`PublishRecipe` and friends) live in core, exactly as `Format` does:
 * core owns the type, a pack owns the data.
 *
 * A `PublishFile` may also declare a `subfolder` (ADR 0086) — one level inside its own
 * item's folder, e.g. `shot-list` inside `03-deliverables`. This is what a different
 * project type's own recipe would set differently, or leave unset: it is DATA per
 * recipe (ADR 0002), never a folder name `publish.ts` hardcodes.
 *
 * A `PublishFile` may also declare its own `note` (ADR 0099) — what beside its name on
 * the index page describes THIS file, not the item it belongs to. Most items hold one
 * file, so the item's own `note` already says what it is; six of the items below hold
 * several, and without a per-file note every one of those files repeats the same
 * group sentence on the index page ("Title options, thumbnail words, the description,
 * the chapters, the tags and the pinned comment" beside `tags.txt` says nothing about
 * tags). RO-Crate and BagIt both describe a package at the FILE level for exactly this
 * reason (`research/archival-package-manifests-and-multilingual-html.md`).
 */

import {
  type PublishItem,
  type PublishRecipe,
} from '@katib/core'

/**
 * The long-video recipe: the script, the packaging, and what the edit needs.
 *
 * The four out-folders are the ledger's own hierarchy (§1.7). The internal group is
 * the writer's working material — present, named, and OFF.
 */
export const LONG_VIDEO_PUBLISH_RECIPE: PublishRecipe = {
  id: 'publish.long-video',
  label: 'YouTube video handoff',
  // One sentence, on purpose (owner order, 2026-08-31; ADR 0027 addendum): the old
  // second sentence told the reader of 00-START-HERE.html to open 00-START-HERE.html
  // and then described the listing sitting right under it — the page talking about
  // itself. The filename already does that work.
  blurb: 'Everything needed to record, edit and publish this video.',
  // Plain folder labels (owner's second read, 2026-08-31; ADR 0027 addendum round
  // two): the old 01 label was a parallelism ("to read, and to read from"), the old 02
  // label a flourish ("the words the video is met by") — "packaging" is the studio's
  // own word (ADR 0039) — and 04 carried a spliced-on explainer.
  folders: [
    { name: '01-script', label: 'The script' },
    { name: '02-packaging', label: 'The packaging' },
    { name: '03-deliverables', label: 'What the edit needs' },
    { name: '04-working-notes', label: 'The writer’s own material' },
  ],
  items: [
    {
      id: 'script',
      label: 'Script',
      note: 'The script, as teleprompter text and as a document.',
      folder: '01-script',
      nature: 'out',
      // Per-file notes (owner's second read, ADR 0027 addendum round two): without
      // them the index page repeated the item's whole sentence beside both files, so
      // neither file was described. Same one-line shape the shot-list files use.
      files: [
        {
          artifactId: 'publish.script.teleprompter',
          filename: 'teleprompter.txt',
          note: 'The script as teleprompter text.',
        },
        // Renamed from `master.md` (ADR 0086) — "master" is a real word inside
        // post-production, but a translator or a sponsor has no reason to know it; the
        // file is, plainly, the script as a document to read.
        {
          artifactId: 'publish.script.master',
          filename: 'script.md',
          note: 'The script as a document.',
        },
      ],
    },
    {
      id: 'script-sources',
      label: 'Script with its sources',
      note: 'The same script with its sources credited underneath: what each one is and where it came from. Your notes on those sources are not in it. The sources are attributions; nothing has been checked.',
      folder: '01-script',
      nature: 'out',
      files: [{ artifactId: 'publish.script.sources', filename: 'script-with-sources.md' }],
    },
    // What each line rests on (ADR 0257 VD-15): only for a script with a link or a mark in it.
    {
      id: 'sources-table',
      label: 'Sources table',
      note: 'Each line linked to a source, with its sources and their kinds, then the lines that need one.',
      folder: '01-script',
      nature: 'out',
      files: [
        { artifactId: 'publish.script.sources-table-csv', filename: 'sources-table.csv', note: 'The sources table as a spreadsheet.' },
        { artifactId: 'publish.script.sources-table-html', filename: 'sources-table.html', note: 'The same table as a page.' },
      ],
    },
    {
      id: 'packaging',
      label: 'Packaging text',
      note: 'Title options, thumbnail words, the description, the chapters, the tags and the pinned comment.',
      folder: '02-packaging',
      nature: 'out',
      files: [
        {
          artifactId: 'publish.packaging.titles',
          filename: 'title-options.txt',
          note: "Options for the video's title.",
        },
        {
          artifactId: 'publish.packaging.thumbnail-text',
          filename: 'thumbnail-text.txt',
          note: 'Words to put on the thumbnail.',
        },
        {
          artifactId: 'publish.packaging.description',
          filename: 'description.txt',
          note: "The video's description.",
        },
        {
          artifactId: 'publish.packaging.chapters',
          filename: 'chapters.txt',
          note: 'Chapter timestamps and titles, ready to paste into the description.',
        },
        {
          artifactId: 'publish.packaging.tags',
          filename: 'tags.txt',
          note: 'Search tags for the video.',
        },
        {
          artifactId: 'publish.packaging.pinned-comment',
          filename: 'pinned-comment.txt',
          note: 'The comment to pin under the video.',
        },
      ],
    },
    {
      // ADR 0144 addendum (§A19, register row 58, 2026-08-28): the owner ruled the
      // teaser joins the packet. It sits in `02-packaging`, not `03-deliverables` — an
      // announcement post is the creator's own marketing artifact, closer to the
      // packaging item beside it than to a shot list an editor acts on (§A19's own
      // reasoning: "Packaging IS in the packet, so the argument cuts both ways").
      id: 'teaser',
      label: 'Teaser post',
      note: 'The picture description and the caption for the post that announces this episode before it airs.',
      folder: '02-packaging',
      nature: 'out',
      files: [{ artifactId: 'publish.deliverables.teaser', filename: 'teaser-post.txt' }],
    },
    {
      id: 'editor-handoff',
      label: 'Hand to my editor',
      note: 'One page holding the script and everything derived from it, section by section.',
      folder: '03-deliverables',
      nature: 'out',
      files: [{ artifactId: 'publish.deliverables.handoff', filename: 'editor-handoff.html' }],
    },
    {
      id: 'shot-list',
      label: 'Shot list',
      // "per marked passage", not the stale "per section": rows are writer-marked
      // passages since the ADR 0025 addendum (B11, ADR 0105) — this note now says what
      // the shot-list page's own note already says.
      note: 'One row per marked passage of the script: what is on screen, what kind of footage it is, and where it comes from.',
      folder: '03-deliverables',
      nature: 'out',
      // Own subfolder (ADR 0086): `03-deliverables/` held 12 files of 6 kinds in one
      // flat bucket, and its name distinguished none of them.
      files: [
        {
          artifactId: 'publish.deliverables.shot-list-csv',
          filename: 'shot-list.csv',
          subfolder: 'shot-list',
          note: 'The shot list as a spreadsheet.',
        },
        {
          artifactId: 'publish.deliverables.shot-list-html',
          filename: 'shot-list.html',
          subfolder: 'shot-list',
          note: 'The same shot list as a page anybody can double-click.',
        },
      ],
    },
    {
      id: 'on-screen-text',
      label: 'On-screen text',
      note: 'The exact words that go on screen, and the script line each sits under.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        {
          artifactId: 'publish.deliverables.on-screen-text-csv',
          filename: 'on-screen-text.csv',
          subfolder: 'on-screen-text',
          note: 'The on-screen text as a spreadsheet.',
        },
        {
          artifactId: 'publish.deliverables.on-screen-text-html',
          filename: 'on-screen-text.html',
          subfolder: 'on-screen-text',
          note: 'The same on-screen text as a page anybody can double-click.',
        },
      ],
    },
    {
      id: 'quote-cards',
      label: 'Quote cards',
      note: 'The quoted words, who said them, and where the script says they came from.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        {
          artifactId: 'publish.deliverables.quote-cards-txt',
          filename: 'quote-cards.txt',
          subfolder: 'quote-cards',
          note: 'The quote cards as plain text, one block each.',
        },
        {
          artifactId: 'publish.deliverables.quote-cards-html',
          filename: 'quote-cards.html',
          subfolder: 'quote-cards',
          note: 'The same quote cards as a page anybody can double-click.',
        },
      ],
    },
    {
      id: 'captions',
      label: 'Captions (untimed draft)',
      note: 'The caption text with no timecodes, because there is no recorded audio to time it against.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        {
          artifactId: 'publish.deliverables.captions',
          filename: 'captions-untimed.txt',
          subfolder: 'captions',
        },
      ],
    },
    {
      id: 'dubbing-script',
      label: 'Dubbing script',
      note: 'Who says what in each language.',
      folder: '03-deliverables',
      nature: 'out',
      // One DAPT file for each language joins this one when the folder is made
      // (`publishItemsForArchive`; ADR 0257 VD-14).
      files: [
        {
          artifactId: 'publish.deliverables.dubbing-script',
          filename: 'dubbing-script.csv',
          subfolder: 'dubbing-script',
        },
      ],
    },
    {
      id: 'pronunciation',
      label: 'Pronunciation',
      note: 'How the writer wants each name said.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        {
          artifactId: 'publish.deliverables.pronunciation-csv',
          filename: 'pronunciation.csv',
          subfolder: 'pronunciation',
          note: 'The pronunciation guide as a spreadsheet.',
        },
        {
          artifactId: 'publish.deliverables.pronunciation-html',
          filename: 'pronunciation.html',
          subfolder: 'pronunciation',
          note: 'The same pronunciation guide as a page anybody can double-click.',
        },
      ],
    },
    {
      id: 'shorts',
      label: 'Shorts to cut',
      note: 'The sections marked to become a short, with the title, hook, cover line and caption written for each, and how long each is estimated to run.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        {
          artifactId: 'publish.deliverables.shorts-csv',
          filename: 'shorts.csv',
          subfolder: 'shorts',
          note: 'The shorts list as a spreadsheet.',
        },
        {
          artifactId: 'publish.deliverables.shorts-html',
          filename: 'shorts.html',
          subfolder: 'shorts',
          note: 'The same shorts list as a page anybody can double-click.',
        },
      ],
    },
    // ---- the writer's own material. Declared, named, and OFF. -----------------
    {
      id: 'brief',
      label: 'Brief',
      note: 'The one idea, who it is for, what they should do, and the angle. Yours. Send it only if you want the recipient reading the script against it.',
      folder: '04-working-notes',
      nature: 'internal',
      // The JOB's, not the document's (ADR 0037 §1): one idea for the video and for
      // everything cut from it. Handing off two documents therefore writes ONE
      // `brief.txt` at the root, not one identical copy in each document's folder.
      scope: 'job',
      files: [{ artifactId: 'publish.internal.brief', filename: 'brief.txt' }],
    },
    {
      id: 'prep-sheet',
      label: 'Prep sheet',
      note: 'The brief, your materials with the passages you marked, the names and the keywords, on one page.',
      folder: '04-working-notes',
      nature: 'internal',
      // The project's, as the brief is: made from every document it has.
      scope: 'job',
      files: [{ artifactId: 'publish.internal.prep-sheet', filename: 'prep-sheet.html' }],
    },
    {
      id: 'wording-rules',
      label: 'Wording rules',
      note: 'Your rules for words, and why.',
      folder: '04-working-notes',
      nature: 'internal',
      scope: 'job',
      files: [{ artifactId: 'publish.internal.wording-rules', filename: 'wording-rules.txt' }],
    },
    {
      id: 'research',
      label: 'Research',
      note: 'Your sources and the working notes you kept about them.',
      folder: '04-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.research', filename: 'research.txt' }],
    },
    {
      id: 'comments',
      label: 'Comments',
      note: 'Your margin notes on the script, open and resolved.',
      folder: '04-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.comments', filename: 'comments.csv' }],
    },
    // The as-recorded and translated TRANSCRIPT items that used to sit in a
    // `05-transcripts/` folder are CUT (de-personalization #6): what was actually said is
    // a post-production record, out of place in a pre-production hand off. Per-language
    // caption files in the packet are a named, deferred packet-revision pass (ADR 0008).
  ],
  neverIncluded: [
    {
      label: 'Cuts',
      reason:
        'Removed sections and takes are the document’s working history. They are kept so you can bring them back.',
    },
    {
      label: 'Versions',
      reason:
        'Saved versions are the document’s own history. A copy of the whole project (File > Download a copy) is what carries them.',
    },
  ],
  // PER-RECIPIENT PACKAGES (P8 item 4, FILM-009, ADR 0103) — each preset is a NAMED
  // SUBSET of the `items` above, never a new item or file type, transcribing film/TV
  // post-production TURNOVER practice (`research/film-post-production-turnover-packages.md`,
  // checked 2026-08-23). This is the grounding's own recommended DEFAULT split — a
  // different set of names, or a different item mix, is a data change here, not a
  // rebuild; ADR 0103 flags it open to the owner's override.
  turnoverPresets: [
    {
      id: 'editor',
      label: 'Editor pack',
      // What an editor cutting the video needs: the script to read from, the one-page
      // handoff derived from it, the shot list, the on-screen text, the quote cards,
      // the pronunciation guide, and the packaging item — the only place the chapter
      // timestamps live.
      itemIds: [
        'script',
        'editor-handoff',
        'shot-list',
        'on-screen-text',
        'quote-cards',
        'pronunciation',
        'packaging',
      ],
    },
    {
      id: 'translator',
      label: 'Translator pack',
      // Everything that has to become another language: the script (the narration),
      // the on-screen text (graphics and overlays), and the caption draft — not the
      // shot list or packaging, which are the editor's own planning tools rather than
      // words a viewer reads or hears.
      itemIds: ['script', 'on-screen-text', 'captions'],
    },
    {
      id: 'captioner',
      label: 'Captioner pack',
      // What a captioner needs to time and word the captions: the caption draft
      // itself, and the script it is built from, for the exact wording.
      itemIds: ['captions', 'script'],
    },
  ],
  // The page this recipe can send as a link is named in `pagesToSend.ts` (ADR 0235 L-2).
}

/**
 * The campaign recipe — THE COPY DECK (roadmap row 0, ADR 0158). The first hand off in
 * this file that is not a video's, and the proof that the folder is really data.
 *
 * A copywriter hands over ONE document, and the whole engagement is that document: a copy
 * deck, holding every piece of copy for one client project, laid out so the client can
 * approve it and the designer can build from it
 * (`research/copywriting-deliverables-and-tools.md` §1, three practitioner sources
 * agreeing; the chapter is `reference/copywriting-studio/03-copy-deck-and-hand-off.md`).
 *
 * THE DECK IS NOT A NEW SERIALIZER. A campaign is a JOB of several documents — the
 * Message and every asset cut from it — and the packet engine already gives a job's hand
 * off one folder per document (ADR 0037 §3). So the deck IS that folder: the Message
 * first, then each asset, each as its own document to read. What still has to be built
 * for the deck to be the trade's deck is named and not pretended at: the title page with
 * its version panel, the front matter from the brief, and the per-asset notes column for
 * the designer. Each is its own unit.
 *
 * TWO FOLDERS, numbered on the same convention the video's four use: the work, then the
 * writer's own material, present and named and OFF.
 *
 * WHAT IS NOT IN THE FOLDER, and why each is a decision:
 *  · The `.docx`. The trade's deck IS a Word file, and File ▸ Export ▸ Microsoft Word
 *    produces one — but the packet engine writes TEXT and Word is bytes built in the app
 *    behind a lazy import (ADR 0143), so putting it inside the folder is a change to the
 *    engine, not a line here.
 *  · The designer's per-asset notes column — the deck's most load-bearing convention, and
 *    a unit of its own. It goes OUT with the deck, which is why it is a deliverable in the
 *    seam ADR 0025 built rather than a comment (comments are the writer's own and stay).
 *  · The one-page hand off (`publish.deliverables.handoff`), which ADR 0081 called
 *    format-neutral and building this disproved for a non-spoken document. That page
 *    titles itself "editor handoff", says "The script and everything derived from it", and
 *    appends a Captions block built from the copy — a video artifact derived from a
 *    document nobody will ever say out loud. The leak is not this recipe's to fix and is
 *    not ignored: it reaches every Newsletter, Thread and Article handed off from a video
 *    job today, so it is recorded in ADR 0158 with the seam it belongs at.
 *  · Turnover presets. The video's three exist because three different people receive
 *    different subsets of one cut. A campaign really does have three recipients — client,
 *    designer, developer (part 1 §12) — but two of those packs are made of artifacts that
 *    do not exist yet (the notes, the keyed strings), so a preset row now would offer a
 *    choice that is not one. It lands with them.
 */
export const CAMPAIGN_PUBLISH_RECIPE: PublishRecipe = {
  id: 'publish.campaign',
  label: 'Copy deck',
  blurb: 'Every piece of copy for this campaign, ready to approve and to build from.',
  folders: [
    { name: '01-copy-deck', label: 'The copy deck' },
    { name: '02-for-the-developer', label: 'The copy as keyed strings' },
    { name: '03-working-notes', label: 'The writer’s own material' },
  ],
  items: [
    {
      id: 'copy',
      label: 'The copy',
      note: 'The message and every asset cut from it, each as a document to read.',
      folder: '01-copy-deck',
      nature: 'out',
      // ONE file per document, and the engine gives each document its own folder inside
      // `01-copy-deck` when a job hands off several (ADR 0037 §3) — which is what makes
      // this one line a deck rather than a single file. `publish.script.master` is
      // `toMarkdown`: format-neutral, already shipped, and not a video artifact, which is
      // why a campaign reuses it unchanged. Nothing spoken is named here at all.
      files: [{ artifactId: 'publish.script.master', filename: 'copy.md' }],
    },
    {
      id: 'options',
      label: 'Options considered',
      note: 'For every slot where you wrote more than one line and said why: the line in the deck, and the ones you set aside with your reason for each. Only the versions you named or gave a reason to.',
      folder: '01-copy-deck',
      nature: 'out',
      // In the deck rather than in the working notes, and on by default, because a copy
      // deck presenting more than one option states each one WITH its rationale, in the
      // delivered document — named trade practice, not a preference
      // (research/copywriting-studio-features.md, addendum §3). It writes nothing at all
      // until a version carries a name or a reason (ADR 0194), so a campaign whose
      // writer never said why hands off exactly the bytes it always did.
      files: [{ artifactId: 'publish.campaign.options', filename: 'options-considered.txt' }],
    },
    {
      id: 'strings',
      label: 'The copy as keyed strings',
      // The second sentence changed with ADR 0212: a strings sheet's writer types the key
      // themselves, so "the keys come from the document and section titles" was true of
      // every document until one of them keyed its own.
      note: 'The same copy with a key beside each piece, for whoever puts it into the page. On a strings sheet the keys are the ones you typed; everywhere else they come from the document and section titles.',
      folder: '02-for-the-developer',
      nature: 'out',
      // A DIFFERENT FORM of the same words, not a second version of them (ADR 0195). It
      // is what a developer's turnover package holds that a designer's does not, and it
      // is transcribed from Ditto's shipped Dev IDs — a stable key per string, exported
      // for engineering (`research/copywriting-deliverables-and-tools.md` §2.3). CSV for
      // the person reading it and JSON for the file they paste into; one row builder, so
      // the two can never disagree.
      files: [
        { artifactId: 'publish.copy.strings-csv', filename: 'copy-strings.csv' },
        { artifactId: 'publish.copy.strings-json', filename: 'copy-strings.json' },
      ],
    },
    // ---- the writer's own material. Declared, named, and OFF. -----------------
    {
      id: 'brief',
      label: 'Brief',
      note: 'What the copy must do, the one idea, who it is for, what they should do, the tone of voice, and what must and must not be said. Yours. Send it only if you want the recipient reading the copy against it.',
      folder: '03-working-notes',
      nature: 'internal',
      // The JOB'S brief, exactly as the video's is (ADR 0037 §1): one brief for the
      // campaign, not one per asset — which is the whole point of a campaign.
      scope: 'job',
      files: [{ artifactId: 'publish.internal.brief', filename: 'brief.txt' }],
    },
    {
      id: 'research',
      label: 'Research',
      note: 'Your sources and the working notes you kept about them.',
      folder: '03-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.research', filename: 'research.txt' }],
    },
    {
      id: 'comments',
      label: 'Comments',
      note: 'Your margin notes on the copy, open and resolved.',
      folder: '03-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.comments', filename: 'comments.csv' }],
    },
  ],
  /**
   * THE NOTE THAT GOES OUT WITH EACH SECTION (ADR 0195) — the copy deck's own notes
   * column, which all three practitioner sources call the deck's most load-bearing
   * convention and none of them puts in a document of its own: the SAME deck serves the
   * client approving the words and the person building from them
   * (`research/copywriting-deliverables-and-tools.md` §1). So it travels inside
   * `copy.md`, under the section it belongs to, and never as a file beside it.
   */
  sectionNote: {
    label: 'Notes',
    blurb: 'What the next person needs to build this. It goes out with the deck.',
    hint: 'Where this sits, what the link points at, what the picture shows',
  },
  /**
   * WHAT A DECK ASKS TO BE LOOKED AT BEFORE IT GOES (ADR 0195, roadmap M12, pain 12).
   * Four plain facts, each read off something the writer already made. None of them
   * blocks anything, and a missing NOTE is deliberately not among them: the note is
   * optional by design, and a line for every section without one would bury the four
   * that mean something.
   */
  handoffChecks: [
    { id: 'empty-section' },
    // "Which claims lack proof", said the only way the studio honestly can: the Message
    // declares a Proof part, and this deck has no section for it. Nothing here reads a
    // sentence and decides it is a claim.
    { id: 'missing-part', roleIds: ['proof'] },
    // The three lines the deck's front matter recaps (research §1). The other three
    // brief lines are the writer's own working ground and are not named here.
    { id: 'empty-brief-field', fieldIds: ['objective', 'tone-of-voice', 'mandatories'] },
    { id: 'open-promise' },
  ],
  /**
   * PER-RECIPIENT PACKAGES (ADR 0103, FILM-009) — the same deck, three named subsets.
   * A copy deck goes to a client to approve, to a designer to lay out and to a developer
   * to implement (research §1), and each preset is what that person needs and nothing
   * else. They differ in FILES, never in words: the notes are inside the deck for all
   * three, because that is where the trade keeps them.
   */
  turnoverPresets: [
    // The words, and the brief they were written against, which is what an approval is
    // measured by. The item's own note already says that is the reason to send it.
    { id: 'client', label: 'For the client', itemIds: ['copy', 'brief'] },
    // The words with their notes. Nothing of the writer's own.
    { id: 'designer', label: 'For the designer', itemIds: ['copy'] },
    { id: 'developer', label: 'For the developer', itemIds: ['copy', 'strings'] },
  ],
  // The same two the video states, for the same two reasons — a campaign's cuts and saved
  // versions are its own working history, and a copy of the project is what carries them.
  neverIncluded: [
    {
      label: 'Cuts',
      reason:
        'Removed sections and takes are the document’s working history. They are kept so you can bring them back. The one exception is a version you named or gave a reason to: that is an option rather than history, and it goes out under Options considered.',
    },
    {
      label: 'Versions',
      reason:
        'Saved versions are the document’s own history. A copy of the whole project (File > Download a copy) is what carries them. The start-here page names the one version this folder was handed off at, and what you wrote about it.',
    },
  ],
  // THE VERSION PANEL (ADR 0198). Declared here and nowhere else: a client reads a copy
  // deck as one of several rounds and asks which round this is; a video packet goes to a
  // crew who shoot what is in front of them, so it declares none and its start-here page
  // is byte-identical to every one it has ever produced.
  versionPanel: true,
}

const RECIPES: Record<string, PublishRecipe> = {
  [LONG_VIDEO_PUBLISH_RECIPE.id]: LONG_VIDEO_PUBLISH_RECIPE,
  [CAMPAIGN_PUBLISH_RECIPE.id]: CAMPAIGN_PUBLISH_RECIPE,
}

/** Strict lookup. An unknown or absent id means this project has nothing to publish. */
export function findPublishRecipe(id: string | null | undefined): PublishRecipe | undefined {
  if (!id) return undefined
  return RECIPES[id]
}

/** The items in one folder, in declared order — how the index page groups them. */
export function publishItemsInFolder(
  recipe: PublishRecipe,
  folder: string,
): readonly PublishItem[] {
  return recipe.items.filter((item) => item.folder === folder)
}

/** The ids that are in the archive when nobody has touched a checkbox. */
export function defaultPublishSelection(recipe: PublishRecipe): Set<string> {
  return new Set(recipe.items.filter((item) => item.nature === 'out').map((item) => item.id))
}
