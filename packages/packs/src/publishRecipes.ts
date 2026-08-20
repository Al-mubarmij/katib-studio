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
 */

import {
  type PublishItem,
  type PublishRecipe,
} from '@katib/core'

/**
 * The long-video recipe: a script, the words it is met by, and what the edit needs.
 *
 * The four out-folders are the ledger's own hierarchy (§1.7). The internal group is
 * the writer's working material — present, named, and OFF.
 */
export const LONG_VIDEO_PUBLISH_RECIPE: PublishRecipe = {
  id: 'publish.long-video',
  label: 'YouTube video handoff',
  blurb:
    'Everything needed to record, edit and publish this video. Open 00-START-HERE.html first — it lists every file in here and what it is for.',
  folders: [
    { name: '01-script', label: 'The script — to read, and to read from' },
    { name: '02-packaging', label: 'The words the video is met by' },
    { name: '03-deliverables', label: 'What the edit needs' },
    { name: '04-working-notes', label: 'The writer’s own material — only here if they chose to send it' },
    { name: '05-transcripts', label: 'What was actually said, and it in another language — only here if they chose to send it' },
  ],
  items: [
    {
      id: 'script',
      label: 'Script',
      note: 'The script to read from on the day, and the same script as a document to read on a page.',
      folder: '01-script',
      nature: 'out',
      files: [
        { artifactId: 'publish.script.teleprompter', filename: 'teleprompter.txt' },
        { artifactId: 'publish.script.master', filename: 'master.md' },
      ],
    },
    {
      id: 'script-sources',
      label: 'Script with its sources',
      note: 'The same script with its sources credited underneath — what each one is and where it came from. Your notes ON those sources are not in it. Attribution, never a claim that anything was checked.',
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
        { artifactId: 'publish.packaging.titles', filename: 'title-options.txt' },
        { artifactId: 'publish.packaging.thumbnail-text', filename: 'thumbnail-text.txt' },
        { artifactId: 'publish.packaging.description', filename: 'description.txt' },
        { artifactId: 'publish.packaging.chapters', filename: 'chapters.txt' },
        { artifactId: 'publish.packaging.tags', filename: 'tags.txt' },
        { artifactId: 'publish.packaging.pinned-comment', filename: 'pinned-comment.txt' },
      ],
    },
    {
      id: 'editor-handoff',
      label: 'Hand to my editor',
      note: 'One page holding the script and everything derived from it, section by section. The page to send if you send only one.',
      folder: '03-deliverables',
      nature: 'out',
      files: [{ artifactId: 'publish.deliverables.handoff', filename: 'editor-handoff.html' }],
    },
    {
      id: 'shot-list',
      label: 'Shot list',
      note: 'One row per section: what is on screen, what kind of footage it is, and where it comes from.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        { artifactId: 'publish.deliverables.shot-list-csv', filename: 'shot-list.csv' },
        { artifactId: 'publish.deliverables.shot-list-html', filename: 'shot-list.html' },
      ],
    },
    {
      id: 'on-screen-text',
      label: 'On-screen text',
      note: 'The exact words that go on screen, and the script line each sits under.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        { artifactId: 'publish.deliverables.on-screen-text-csv', filename: 'on-screen-text.csv' },
        { artifactId: 'publish.deliverables.on-screen-text-html', filename: 'on-screen-text.html' },
      ],
    },
    {
      id: 'quote-cards',
      label: 'Quote cards',
      note: 'The quoted words, who said them, and where the script says they came from.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        { artifactId: 'publish.deliverables.quote-cards-txt', filename: 'quote-cards.txt' },
        { artifactId: 'publish.deliverables.quote-cards-html', filename: 'quote-cards.html' },
      ],
    },
    {
      id: 'captions',
      label: 'Captions (untimed draft)',
      note: 'The caption text with no timecodes, because there is no recorded audio to time it against. The file says so in its own first lines.',
      folder: '03-deliverables',
      nature: 'out',
      files: [{ artifactId: 'publish.deliverables.captions', filename: 'captions-untimed.txt' }],
    },
    {
      id: 'pronunciation',
      label: 'Pronunciation',
      note: 'How the writer wants each name said.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        { artifactId: 'publish.deliverables.pronunciation-csv', filename: 'pronunciation.csv' },
        { artifactId: 'publish.deliverables.pronunciation-html', filename: 'pronunciation.html' },
      ],
    },
    {
      id: 'shorts',
      label: 'Shorts to cut',
      note: 'The sections marked to become a short, with the title, hook, cover line and caption written for each, and how long each is estimated to run.',
      folder: '03-deliverables',
      nature: 'out',
      files: [
        { artifactId: 'publish.deliverables.shorts-csv', filename: 'shorts.csv' },
        { artifactId: 'publish.deliverables.shorts-html', filename: 'shorts.html' },
      ],
    },
    // ---- the writer's own material. Declared, named, and OFF. -----------------
    {
      id: 'brief',
      label: 'Brief',
      note: 'The one idea, who it is for, what they should do, and the angle. Yours — send it only if you want the recipient reading the script against it.',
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
      note: 'Your sources, their retained quotations and any rights note you kept. Rights notes are your own words and permit nothing on their own.',
      folder: '04-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.research', filename: 'research.txt' }],
    },
    {
      id: 'comments',
      label: 'Comments',
      note: 'Your margin notes on the script, open and resolved. Written to yourself, not to a reader.',
      folder: '04-working-notes',
      nature: 'internal',
      files: [{ artifactId: 'publish.internal.comments', filename: 'comments.csv' }],
    },
    // ---- the two transcripts (`FR-U267`, ADR 0036 §3) --------------------------
    //
    // OFF by default and in their own folder, for two separate reasons. They are the
    // writer's own record rather than the work being handed over, so ADR 0027's promise
    // puts them with the internal group; and they must never be mistaken for the script,
    // which a file sitting in `01-script/` beside `master.md` certainly would be.
    {
      id: 'transcript-recorded',
      label: 'As-recorded transcript',
      note: 'What was actually said, as you pasted it. Not the script, and never merged into it — nothing here reconciles the two for you.',
      folder: '05-transcripts',
      nature: 'internal',
      files: [{ artifactId: 'publish.transcript.recorded', filename: 'as-recorded.txt' }],
    },
    {
      id: 'transcript-translated',
      label: 'Translated transcript',
      note: 'The same piece in another language, as you pasted it. The studio translated nothing and checked nothing.',
      folder: '05-transcripts',
      nature: 'internal',
      files: [{ artifactId: 'publish.transcript.translated', filename: 'translated.txt' }],
    },
  ],
  neverIncluded: [
    {
      label: 'Cuts',
      reason:
        'Removed sections and takes are the document’s working history. They are kept so you can bring them back, not so they can be handed on.',
    },
    {
      label: 'Versions',
      reason:
        'Saved versions are the document’s own history. A copy of the whole project (File ▸ Copy this project to a file) is what carries them.',
    },
  ],
}

const RECIPES: Record<string, PublishRecipe> = {
  [LONG_VIDEO_PUBLISH_RECIPE.id]: LONG_VIDEO_PUBLISH_RECIPE,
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
