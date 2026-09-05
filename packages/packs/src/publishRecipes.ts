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
 *    designer, developer (part 1 §12). Both artifacts those packs were waiting on now
 *    exist — the designer's per-asset notes (ADR 0195) and the developer's keyed strings
 *    (ADR 0212, the `strings` item below) — so the reason this line gave has run out and
 *    the presets are the next unit rather than a permanent absence. They are still not
 *    declared here, because which item belongs in which recipient's subset is a decision
 *    about the trade's own hand-off practice and has to be checked before it is written
 *    down, not derived from the fact that the files are now buildable.
 */
export const CAMPAIGN_PUBLISH_RECIPE: PublishRecipe = {
  id: 'publish.campaign',
  label: 'Copy deck',
  blurb: 'Every piece of copy for this campaign, ready to approve and to build from.',
  folders: [
    { name: '01-copy-deck', label: 'The copy deck' },
    { name: '02-working-notes', label: 'The writer’s own material' },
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
      id: 'strings',
      label: 'Strings',
      note: 'Every product string in this campaign with the key it is looked up by, as a spreadsheet and as JSON.',
      folder: '01-copy-deck',
      nature: 'out',
      // The developer's own file, and the second half of what this recipe's header has
      // said was missing since ADR 0158 — "two of those packs are made of artifacts that
      // do not exist yet (the notes, the keyed strings)". ADR 0195 built the notes; ADR
      // 0212 builds these. Per DOCUMENT, not per job: only a product-copy sheet has
      // strings, and both serializers are empty for every other Format, so the engine's
      // own empty-item rule (`publishItemHasContent`) is what keeps this row off a
      // Message's checklist. No new switch was added to the engine for it.
      //
      // Two files for one artifact, the same pairing every deliverable in the video
      // recipe already uses: the CSV is for the person who opens it in a spreadsheet,
      // the JSON for the person who reads it with a program.
      files: [
        { artifactId: 'publish.deliverables.strings-csv', filename: 'strings.csv' },
        { artifactId: 'publish.deliverables.strings-json', filename: 'strings.json' },
      ],
    },
    // ---- the writer's own material. Declared, named, and OFF. -----------------
    {
      id: 'brief',
      label: 'Brief',
      note: 'What the copy must do, the one idea, who it is for, what they should do, the tone of voice, and what must and must not be said. Yours. Send it only if you want the recipient reading the copy against it.',
      folder: '02-working-notes',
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
      folder: '02-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.research', filename: 'research.txt' }],
    },
    {
      id: 'comments',
      label: 'Comments',
      note: 'Your margin notes on the copy, open and resolved.',
      folder: '02-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.comments', filename: 'comments.csv' }],
    },
  ],
  // The same two the video states, for the same two reasons — a campaign's cuts and saved
  // versions are its own working history, and a copy of the project is what carries them.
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
