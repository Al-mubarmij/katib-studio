/**
 * The startup path, guarded (ADR 0188).
 *
 * A surface leaves the startup chunk by being imported with `import()` instead of
 * `import`. Nothing stops the next person from adding one plain static import back —
 * a helper pulled from `Shelf.tsx`, a type imported without the `type` keyword — and
 * when that happens the bundler quietly folds the whole surface back into the entry.
 * Nothing else in the gate would notice: the surface's own budget row would then be
 * measuring a chunk that no longer exists, and the entry would grow by exactly the
 * amount this unit removed.
 *
 * So the rule is checked rather than remembered. This test walks the STATIC import
 * graph from the app's real entry (`main.tsx`), following what a bundler follows and
 * stopping where it stops — at every `import()` — and then asserts, for each surface in
 * the table:
 *
 *  1. it is NOT reachable from the entry by static imports (it is not in the entry), and
 *  2. it IS reached by an `import()` from somewhere in the startup graph or from another
 *     on-demand module (its chunk is still really built and its budget row still measures
 *     something), and
 *  3. its budget row exists in `.size-limit.json`.
 *
 * The third check also pins the other direction: `all JS a writer loads` may name only
 * the chunks a writer really loads before doing anything — the entry, the editor and the
 * service-worker helper — so an on-demand chunk cannot be quietly written into that row
 * instead of earning one of its own (the practice ADR 0143 set for the Word encoder).
 *
 * It reads the SOURCE, not the build: vitest runs with no `dist/` (ADR 0129), and the
 * source is where the mistake would be made anyway.
 */
import { readFileSync, existsSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const STUDIO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const REPO_ROOT = resolve(STUDIO_ROOT, '../..')
const ENTRY = join(STUDIO_ROOT, 'src/main.tsx')
/**
 * The two chunks a writer loads before choosing anything: the entry, and the editor —
 * which is lazy, but which every writer opens, so a surface statically imported FROM the
 * editor is downloaded by everyone just the same. Both are roots, or a surface could
 * leave the entry only to be pinned inside the editor's chunk and nothing would say so.
 */
const ALWAYS_LOADED_ROOTS = [ENTRY, join(STUDIO_ROOT, 'src/pages/editor/EditorPage.tsx')]

/** Each surface a writer OPENS, the module that is its chunk, and the row that measures it. */
const ON_DEMAND: readonly { surface: string; module: string; row: string | null }[] = [
  // A project type whose records come with its project (`packs/src/lateTypes.ts`, ADR 0238), and
  // what a type puts into the editor's openings (`pages/editor/typeParts.ts`).
  { surface: 'the Campaign’s records', module: 'packages/packs/src/campaign.ts', row: "The Campaign's records chunk (gzip, on demand)" },
  { surface: 'the Campaign’s Calendar', module: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', row: "The Campaign's Calendar chunk (gzip, on demand)" },
  { surface: 'the Notebook’s records', module: 'packages/packs/src/notebook.ts', row: "The Notebook's records and its Help chunk (gzip, on demand)" },
  { surface: 'the Notebook’s parts', module: 'apps/studio/src/pages/editor/notes/notebookParts.tsx', row: "The Notebook's parts chunk (gzip, on demand)" },
  { surface: 'the “@” and “/” menus', module: 'apps/studio/src/pages/editor/canvas/AtMenu.tsx', row: 'The “@” and “/” menus chunk (gzip, on demand)' },
  { surface: 'a note’s page', module: 'apps/studio/src/pages/editor/notes/noteParts.ts', row: "A note's page, and what its lists share chunks (gzip, on demand)" },
  { surface: 'a post written in the Notebook', module: 'apps/studio/src/pages/editor/notes/postParts.tsx', row: 'A post written in the Notebook chunk (gzip, on demand)' },
  { surface: 'moving a note to a project', module: 'apps/studio/src/pages/editor/notes/MoveWindow.tsx', row: 'Moving a note to a project chunks (gzip, on demand)' },
  // All the writing beside a page, for every type (ADR 0262 point 6), and several notes at once.
  { surface: 'all the writing beside a page', module: 'apps/studio/src/pages/editor/oldLines/lineParts.tsx', row: 'All the writing beside a page chunks (gzip, on demand)' },
  // The month two types share, and the day a note stands on (ADR 0262 point 7).
  { surface: 'the Notebook’s Calendar', module: 'apps/studio/src/pages/editor/notes/NoteCalendar.tsx', row: "A note's day, and the Notebook's Calendar chunks (gzip, on demand)" },
  { surface: 'the days on a phone', module: 'apps/studio/src/pages/library/PhoneNoteDays.tsx', row: 'The days on a phone chunk (gzip, on demand)' },
  // A page's lines one at a time, and several notes read one after another (ADR 0262 point 8).
  { surface: 'points, one at a time', module: 'apps/studio/src/pages/editor/notes/Points.tsx', row: 'Points, one line at a time chunk (gzip, on demand)' },
  { surface: 'several notes in the teleprompter', module: 'apps/studio/src/pages/editor/notes/ReadSeveral.tsx', row: 'Several notes in the Teleprompter chunks (gzip, on demand)' },
  { surface: 'several notes in the teleprompter on a phone', module: 'apps/studio/src/pages/library/PhoneReadSeveral.tsx', row: 'Several notes in the Teleprompter chunks (gzip, on demand)' },
  { surface: 'the same project opened twice', module: 'apps/studio/src/features/session/sameProjectTwice.tsx', row: 'The same project, opened twice chunk (gzip, on demand)' },
  { surface: 'several notes merged', module: 'apps/studio/src/pages/editor/notes/several.ts', row: 'Several notes merged chunk (gzip, on demand)' },
  { surface: 'another platform’s version beside a post', module: 'apps/studio/src/pages/editor/notes/OtherPane.tsx', row: "Another platform's version beside a post chunk (gzip, on demand)" },
  { surface: 'the podcast’s records', module: 'packages/packs/src/podcast.ts', row: "The podcast's records chunk (gzip, on demand)" },
  { surface: 'a count’s records', module: 'packages/packs/src/count.ts', row: "A count's records and its Help chunk (gzip, on demand)" },
  { surface: 'a count’s page', module: 'apps/studio/src/pages/editor/count/countParts.ts', row: "A count's page chunk (gzip, on demand)" },
  { surface: 'Stand-up’s records', module: 'packages/packs/src/standUp.ts', row: "Stand-up's records and its Help chunk (gzip, on demand)" },
  { surface: 'the parts of a page of jokes', module: 'apps/studio/src/pages/editor/jokes/jokesParts.ts', row: 'The parts of a page of jokes chunk (gzip, on demand)' },
  { surface: 'the parts of a gig', module: 'apps/studio/src/pages/editor/gigs/gigParts.ts', row: 'The parts of a gig chunk (gzip, on demand)' },
  { surface: 'the parts of a set', module: 'apps/studio/src/pages/editor/sets/setParts.tsx', row: 'The parts of a set chunk (gzip, on demand)' },
  { surface: 'a note put into a project as a part of a page', module: 'apps/studio/src/pages/editor/notes/noteToPart.ts', row: 'A note put into a project as a part of a page chunk (gzip, on demand)' },
  { surface: 'the podcast’s parts', module: 'apps/studio/src/pages/editor/podcast/podcastParts.ts', row: "The podcast's parts chunk (gzip, on demand)" },
  // Answers to a page, for every type (ADR 0259 point 3), and joining two sections.
  { surface: 'answers to a page', module: 'apps/studio/src/pages/editor/answers/answerParts.ts', row: 'Answers to a page chunk (gzip, on demand)' },
  // Catch up's list, for every type (ADR 0259 point 7).
  { surface: 'Catch up’s list', module: 'apps/studio/src/pages/editor/catchUp/catchUpList.ts', row: "Catch up's list chunk (gzip, on demand)" },
  { surface: 'the window a page is sent from', module: 'apps/studio/src/pages/editor/publish/SendPageWindow.tsx', row: 'Send a page chunk (gzip, on demand)' },
  { surface: 'the pages chosen for one link', module: 'apps/studio/src/pages/editor/answers/SendPages.tsx', row: 'Pages chosen for one link chunk (gzip, on demand)' },
  { surface: 'answers coming home from a link', module: 'apps/studio/src/pages/editor/answers/bringHome.ts', row: 'Answers coming home from a link chunk (gzip, on demand)' },
  { surface: 'joining two sections', module: 'apps/studio/src/features/session/joinSections.ts', row: 'Joining two sections chunk (gzip, on demand)' },
  // Find in project, for every type (ADR 0258 point 13), its phone screen, and the act it ends in.
  { surface: 'Find in project', module: 'apps/studio/src/pages/editor/find/findParts.ts', row: 'Find in project chunk (gzip, on demand)' },
  { surface: 'Find in project on a phone', module: 'apps/studio/src/pages/editor/find/PhoneFind.tsx', row: 'Find in project on a phone chunk (gzip, on demand)' },
  { surface: 'one act on several pages', module: 'apps/studio/src/features/session/pagesAct.ts', row: 'One act on several pages chunk (gzip, on demand)' },
  {
    surface: 'the editor',
    module: 'apps/studio/src/pages/editor/EditorPage.tsx',
    // No row of its own: every writer who opens a document loads it, so it is counted
    // inside `all JS a writer loads` (ADR 0130).
    row: null,
  },
  {
    surface: 'the hand-off surfaces (Packaging, Deliverables, Hand off)',
    module: 'apps/studio/src/pages/editor/handoffSurfaces.ts',
    row: 'Hand-off surfaces chunk (gzip, on demand)',
  },
  {
    surface: 'the read lenses',
    module: 'apps/studio/src/pages/editor/readLenses.ts',
    row: 'Read lenses chunk (gzip, on demand)',
  },
  {
    surface: 'the Shelf',
    module: 'apps/studio/src/pages/editor/Shelf.tsx',
    row: 'Shelf chunk (gzip, on demand)',
  },
  {
    surface: 'the Craft tab',
    module: 'apps/studio/src/pages/editor/CraftTab.tsx',
    row: 'Craft tab chunk (gzip, on demand)',
  },
  {
    // Version history (S-7, S-14): the list in the dock's place, and the page as it was with
    // `prosemirror-changeset` inside it, each fetched when it is first shown.
    surface: 'the Version history panel (S-7, ADR 0236)',
    module: 'apps/studio/src/pages/editor/VersionHistoryPanel.tsx',
    row: 'Version history panel chunk (gzip, on demand)',
  },
  {
    surface: "Version history's page as it was (S-7, ADR 0236)",
    module: 'apps/studio/src/pages/editor/VersionLens.tsx',
    row: 'Version history page chunk (gzip, on demand)',
  },
  {
    // S-14: File ▸ Version history ▸ Name current version's window, fetched when it opens.
    surface: 'the Name current version window (S-14, ADR 0236)',
    module: 'apps/studio/src/pages/editor/NameCurrentVersionWindow.tsx',
    row: 'Name current version window chunk (gzip, on demand)',
  },
  {
    // S-14: Last edit's clock in the editor's corner, fetched with the editor.
    surface: 'the Last edit button (S-14, ADR 0236)',
    module: 'apps/studio/src/pages/editor/LastEditButton.tsx',
    row: 'Last edit button chunk (gzip, on demand)',
  },
  {
    // C-4 (ADR 0237): a comment's card and the box for a new one, fetched the first time the
    // margin has one to show; the card's own code is a chunk the Comments tab shares.
    surface: "a comment's card and the box for a new one (C-4, ADR 0237)",
    module: 'apps/studio/src/pages/editor/comments/commentParts.ts',
    row: 'Comment card and box chunks (gzip, on demand)',
  },
  {
    surface: 'the Comments tab (C-4, ADR 0237)',
    module: 'apps/studio/src/pages/editor/comments/CommentsTab.tsx',
    row: 'Comments tab chunk (gzip, on demand)',
  },
  {
    // VD-9 (ADR 0257) took it from the start, for room there: the panel is a writer's choice.
    surface: 'the Cuts panel (ADR 0129, 2026-12-23)',
    module: 'apps/studio/src/pages/editor/CutsTab.tsx',
    row: 'Cuts tab chunk (gzip, on demand)',
  },
  {
    // The recordings of a read, fetched when there is one to keep, play or take away.
    surface: "the recordings' store (VD-9, ADR 0257)",
    module: 'apps/studio/src/shared/persistence/recordingsStore.ts',
    row: 'Recordings store chunk (gzip, on demand)',
  },
  {
    // S-17: a shared project's mode button and its review box, in the corner, fetched in a
    // shared project only.
    surface: 'the mode button and the review box (S-17, ADR 0236)',
    module: 'apps/studio/src/app/suggesting.tsx',
    row: 'Mode button and review box chunk (gzip, on demand)',
  },
  {
    // S-17: the suggestions' work on the page, fetched once someone in the project suggests.
    surface: 'suggestions on the page (S-17, ADR 0236)',
    module: 'apps/studio/src/features/sharing/suggestedEdits.ts',
    row: 'Suggestions on the page chunk (gzip, on demand)',
  },
  {
    surface: 'Find and replace',
    module: 'apps/studio/src/pages/editor/FindReplaceBar.tsx',
    row: 'Find and replace chunk (gzip, on demand)',
  },
  {
    // MB-1 (ADR 0244): a material's page and the pane beside the writing, fetched the
    // first time a material is opened.
    surface: "a material's page and the pane beside the writing (MB-1, ADR 0244)",
    module: 'apps/studio/src/pages/editor/materials/MaterialReader.tsx',
    row: 'Material reader chunk (gzip, on demand)',
  },
  {
    // ADR 0244 §3, the owner's ruling of 2026-09-26: the pane beside the writing, its
    // list of every material and its empty state, fetched the first time the pane shows;
    // it brings the reader, whose chunk was full.
    surface: 'the pane beside the writing, its list and its empty state (ADR 0244)',
    module: 'apps/studio/src/pages/editor/materials/ReadBesidePane.tsx',
    row: 'Pane beside the writing chunk (gzip, on demand)',
  },
  {
    // MB-1 (ADR 0244): the acts on a material's kept file (add, replace, open, download),
    // fetched the first time one runs; the provider they would sit in is the entry chunk.
    surface: "the acts on a material's kept file (MB-1, ADR 0244)",
    module: 'apps/studio/src/features/session/materialFileActs.ts',
    row: 'Material file acts chunk (gzip, on demand)',
  },
  {
    // MB-1 (ADR 0244): the acts at words selected in a source and the band a waiting link
    // takes them in, fetched the first time either shows; the reader keeps only the page.
    surface: 'the acts on words selected in a source (MB-1, ADR 0244)',
    module: 'apps/studio/src/pages/editor/materials/actsOnWords.tsx',
    row: 'Acts on words in a source chunk (gzip, on demand)',
  },
  {
    // C9-2 (ADR 0259 point 4): the project's materials, and every act on one, a removal with them.
    // Fetched as a project opens; the provider it would sit in is the entry chunk.
    surface: 'the materials of the project that is open (C9-2, ADR 0259)',
    module: 'apps/studio/src/features/session/materialsHere.ts',
    row: "The project's materials chunk (gzip, on demand)",
  },
  {
    // MB-1 (ADR 0244 §1): the store of the files materials keep, fetched the first time a
    // file is kept or read; the storage module it would sit in is the entry chunk.
    surface: 'the store of the files materials keep (MB-1, ADR 0244)',
    module: 'apps/studio/src/shared/persistence/materialFilesStore.ts',
    row: 'Material files store chunk (gzip, on demand)',
  },
  {
    // SX-1 (ADR 0242) took the start past its budget. These project rows replace the
    // page while they show, and none is shown when a document opens (ADR 0129's method).
    surface: 'the project views (Keywords, the Brief, the Sequence)',
    module: 'apps/studio/src/pages/editor/projectViews.ts',
    row: 'Project views chunk (gzip, on demand)',
  },
  {
    surface: "the Library's work area for importing older writing (SX-1, ADR 0242)",
    module: 'apps/studio/src/pages/library/BackCatalogueImport.tsx',
    row: 'Import older writing chunk (gzip, on demand)',
  },
  {
    // What setting a project's language does to the open document: loaded the first time
    // a writer sets one, so the start carries only the choice, not the reshape.
    surface: "setting a project's language (AR-1, ADR 0243)",
    module: 'apps/studio/src/features/session/projectLanguageAct.ts',
    row: 'Project language act chunk (gzip, on demand)',
  },
  {
    // What a rename does to every document of the job, and the reading of every keyword in it:
    // loaded the first time a writer renames or opens Keywords (VD-2, ADR 0257), so the start
    // carries only the acts' own doors.
    surface: 'the acts on every document of the job (ADR 0225, ADR 0229)',
    module: 'apps/studio/src/features/session/jobWideActs.ts',
    row: 'Job-wide acts chunk (gzip, on demand)',
  },
  {
    // Spending an invitation's Open: loaded by the account client's first session read, and
    // only when the address the tab opened on carries `token=` (PH-0, ADR 0247), so the start
    // carries nothing of it.
    surface: "spending an invitation's Open (PH-0, ADR 0247)",
    module: 'apps/studio/src/features/account/invitationOpen.ts',
    row: "Invitation's Open chunk (gzip, on demand)",
  },
  {
    // The New project window (ADR 0243; the owner's ruling of 2026-09-26): the kinds and the
    // Language, fetched the first time New project is pressed, so the start carries none of it.
    surface: 'the New project window (ADR 0243)',
    module: 'apps/studio/src/pages/library/NewProjectWindow.tsx',
    row: 'New project window chunk (gzip, on demand)',
  },
  {
    // Send a page (ADR 0235 L-2): the window, fetched the first time "Send a page…" is
    // pressed on Hand off, and its calls to the server, fetched by the window itself.
    surface: 'the Send a page window (ADR 0235 L-2)',
    module: 'apps/studio/src/pages/editor/publish/SendPageWindow.tsx',
    row: 'Send a page window chunk (gzip, on demand)',
  },
  {
    surface: "Send a page's calls to the server (ADR 0235 L-2)",
    module: 'apps/studio/src/pages/editor/publish/pagesClient.ts',
    row: "Send a page's server calls chunk (gzip, on demand)",
  },
  {
    // The comments readers left, brought onto the document (ADR 0235 L-3): fetched by the
    // window only when a row has comments that have not come back yet.
    surface: "Send a page's comments coming back (ADR 0235 L-3)",
    module: 'apps/studio/src/pages/editor/publish/bringComments.ts',
    row: "Send a page's comments coming back chunk (gzip, on demand)",
  },
  {
    surface: 'the Help window',
    module: 'apps/studio/src/pages/help/HelpWindow.tsx',
    row: 'Help window chunk (gzip, on demand)',
  },
  {
    surface: 'the Preferences window (ADR 0197)',
    module: 'apps/studio/src/pages/preferences/PreferencesWindow.tsx',
    row: 'Preferences window chunk (gzip, on demand)',
  },
  {
    surface: 'the Word encoder',
    module: 'apps/studio/src/shared/exportDocx.ts',
    row: 'Word export chunk (gzip, on demand)',
  },
  {
    surface: 'the Arabic stem list',
    module: 'apps/studio/src/shared/arabicStems.data.ts',
    row: 'Arabic stem list chunk (gzip, on demand)',
  },
  {
    surface: "the tutorial's script (ADR 0196)",
    module: 'packages/packs/src/tutorialContent.ts',
    row: 'Tutorial script chunk (gzip, on demand)',
  },
  {
    surface: "the tutorial's worked example (ADR 0196)",
    module: 'apps/studio/src/features/session/tutorialSeed.ts',
    row: 'Tutorial worked-example chunk (gzip, on demand)',
  },
  {
    surface: "the Campaign's tutorial, its words and what performs them (ADR 0034)",
    module: 'apps/studio/src/features/session/campaignTutorial.ts',
    row: "The Campaign's tutorial chunk (gzip, on demand)",
  },
  {
    surface: 'the .ktb project file (ADR 0190)',
    module: 'apps/studio/src/shared/persistence/ktbArchive.ts',
    row: 'Project file (.ktb) chunk (gzip, on demand)',
  },
  {
    // The shared projects' door (S-6a): loaded the first time a shared project is opened,
    // so nothing of it reaches a writer who never opens one.
    surface: "a shared project's door (S-6a, ADR 0236)",
    module: 'apps/studio/src/pages/share/sharedManuscript.ts',
    row: 'Shared project chunk (gzip, on demand)',
  },
]

/**
 * The chunks the phone and the tablet made (PH-1, ADR 0247), each on a row of its own by
 * ADR 0129's ten-per-cent method and left out of the `every JS chunk` total, with the phone's
 * summed on one family row, as `sharedProjectsBudget.test.ts` holds the shared projects'.
 * Vite names a chunk after the module an `import()` reaches, or, for a chunk several on-demand
 * modules share, after its first module; `reach` is how `importer` reaches it, so a rename
 * fails here instead of leaving a row that measures nothing. `phone` marks the family's: the
 * parts drawn under 840, with the window pages Preferences and Help take their shell from.
 */
const PH1_CHUNKS: readonly { row: string; glob: string; module: string; importer: string; reach: string; phone: boolean }[] = [
  // A pen's reach on the page (ADR 0252, PEN-1): fetched where a pen exists, on a tablet's desk
  // layout as on its narrow ones, so it is not the phone family's.
  { row: "A pen's reach on the page chunk (gzip, on demand)", glob: 'dist/assets/penReach-*.js', module: 'apps/studio/src/pages/editor/canvas/penReach.ts', importer: 'apps/studio/src/pages/editor/canvas/ProseCanvas.tsx', reach: "import('./penReach')", phone: false },
  { row: 'Library search results chunk (gzip, on demand)', glob: 'dist/assets/SearchResults-*.js', module: 'apps/studio/src/pages/library/SearchResults.tsx', importer: 'apps/studio/src/pages/library/LibraryPage.tsx', reach: "import('./SearchResults')", phone: false },
  { row: 'Trash page chunk (gzip, on demand)', glob: 'dist/assets/TrashPage-*.js', module: 'apps/studio/src/pages/library/TrashPage.tsx', importer: 'apps/studio/src/pages/library/LibraryPage.tsx', reach: "import('./TrashPage')", phone: false },
  { row: 'Trash card chunk (gzip, on demand)', glob: 'dist/assets/TrashCard-*.js', module: 'apps/studio/src/pages/library/TrashCard.tsx', importer: 'apps/studio/src/pages/library/TrashPage.tsx', reach: "from './TrashCard'", phone: false },
  // Delete for good (C9-4, ADR 0259): the window, what takes a deleted material out of this
  // device's stores and out of the open pages. Core's one rule is among `CORE_CHUNKS`.
  { row: 'Delete for good window chunk (gzip, on demand)', glob: 'dist/assets/ForGoodWindow-*.js', module: 'apps/studio/src/pages/editor/materials/ForGoodWindow.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./materials/ForGoodWindow')", phone: false },
  { row: 'What was deleted for good leaves this device chunk (gzip, on demand)', glob: 'dist/assets/deletedMaterials-*.js', module: 'apps/studio/src/features/session/deletedMaterials.ts', importer: 'apps/studio/src/features/session/StudioProvider.tsx', reach: "import('./deletedMaterials')", phone: false },
  { row: 'What was deleted for good leaves the open pages chunk (gzip, on demand)', glob: 'dist/assets/cleanPages-*.js', module: 'apps/studio/src/features/session/cleanPages.tsx', importer: 'apps/studio/src/features/session/StudioProvider.tsx', reach: "import('./cleanPages')", phone: false },
  // Every route of File > Export (ADR 0143), fetched with the first export; it made room for C9-4.
  { row: 'The script as a file chunk (gzip, on demand)', glob: 'dist/assets/exportScript-*.js', module: 'apps/studio/src/features/session/exportScript.ts', importer: 'apps/studio/src/features/session/StudioProvider.tsx', reach: "import('./exportScript')", phone: false },
  // The second round, and what went live (ADR 0259 points 3 and 13): what is asked, the way back to the first one,
  // and the live words on a source's page. A run of the checks and a copy to keep made their room at the start.
  { row: 'What comes along into a copy, asked chunk (gzip, on demand)', glob: 'dist/assets/DuplicateWindow-*.js', module: 'apps/studio/src/pages/library/DuplicateWindow.tsx', importer: 'apps/studio/src/pages/library/askWhatComes.tsx', reach: "import('./DuplicateWindow')", phone: false },
  { row: 'Copied from, on its row chunk (gzip, on demand)', glob: 'dist/assets/FirstRow-*.js', module: 'apps/studio/src/pages/editor/cameFrom/FirstRow.tsx', importer: 'apps/studio/src/pages/editor/cameFrom/fromParts.tsx', reach: "import('./FirstRow')", phone: false },
  { row: 'Copied from, among the facts of a page chunk (gzip, on demand)', glob: 'dist/assets/fromParts-*.js', module: 'apps/studio/src/pages/editor/cameFrom/fromParts.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./cameFrom/fromParts')", phone: false },
  { row: 'What is live, set against what was approved chunk (gzip, on demand)', glob: 'dist/assets/LiveWords-*.js', module: 'apps/studio/src/pages/editor/compare/LiveWords.tsx', importer: 'apps/studio/src/pages/editor/materials/MaterialReader.tsx', reach: "import('../compare/LiveWords')", phone: false },
  { row: 'A run of the checks chunk (gzip, on demand)', glob: 'dist/assets/checkRun-*.js', module: 'apps/studio/src/pages/editor/checkRun.ts', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./checkRun')", phone: false },
  { row: 'A copy of a project to keep chunk (gzip, on demand)', glob: 'dist/assets/downloadProject-*.js', module: 'apps/studio/src/features/session/downloadProject.ts', importer: 'apps/studio/src/features/session/StudioProvider.tsx', reach: "import('./downloadProject')", phone: false },
  { row: 'The stems of Arabic words, fetched chunk (gzip, on demand)', glob: 'dist/assets/arabicStems-*.js', module: 'apps/studio/src/shared/arabicStems.ts', importer: 'apps/studio/src/pages/editor/checkRun.ts', reach: "from '@/shared/arabicStems'", phone: false },
  { row: 'Duplicate chunk (gzip, on demand)', glob: 'dist/assets/duplicateProject-*.js', module: 'apps/studio/src/features/session/duplicateProject.ts', importer: 'apps/studio/src/features/session/StudioProvider.tsx', reach: "import('./duplicateProject')", phone: false },
  { row: 'A document made from another chunk (gzip, on demand)', glob: 'dist/assets/madeFromDocument-*.js', module: 'apps/studio/src/features/session/madeFromDocument.ts', importer: 'apps/studio/src/features/session/StudioProvider.tsx', reach: "import('./madeFromDocument')", phone: false },
  { row: 'Phone saving chunk (gzip, on demand)', glob: 'dist/assets/phoneSaving-*.js', module: 'apps/studio/src/features/session/phoneSaving.tsx', importer: 'apps/studio/src/features/session/StudioProvider.tsx', reach: "import('./phoneSaving')", phone: true },
  { row: 'Phone library chunk (gzip, on demand)', glob: 'dist/assets/PhoneLibrary-*.js', module: 'apps/studio/src/pages/library/PhoneLibrary.tsx', importer: 'apps/studio/src/pages/library/LibraryPage.tsx', reach: "import('./PhoneLibrary')", phone: true },
  { row: 'Phone menus chunk (gzip, on demand)', glob: 'dist/assets/phoneMenus-*.js', module: 'apps/studio/src/app/phoneMenus.ts', importer: 'apps/studio/src/app/AppShell.tsx', reach: "import('./phoneMenus')", phone: true },
  { row: "Editor's phone screens chunk (gzip, on demand)", glob: 'dist/assets/editorScreens-*.js', module: 'apps/studio/src/pages/phone/editorScreens.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('@/pages/phone/editorScreens')", phone: true },
  // The document's screen on a phone (P1C): its bar, and the headings' small line the canvas
  // takes from it.
  { row: "Document's phone screen chunk (gzip, on demand)", glob: 'dist/assets/documentScreen-*.js', module: 'apps/studio/src/pages/phone/documentScreen.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('@/pages/phone/documentScreen')", phone: true },
  { row: 'More chunk (gzip, on demand)', glob: 'dist/assets/MoreButton-*.js', module: 'apps/studio/src/pages/phone/MoreButton.tsx', importer: 'apps/studio/src/pages/phone/editorScreens.tsx', reach: "from './MoreButton'", phone: true },
  // The stack's top bar, with the create button the same screens take, and the docked
  // toolbar, each its own chunk since the Comments sheet (P2B) takes More and the toolbar
  // without the top bar.
  { row: 'Top bar and create button chunk (gzip, on demand)', glob: 'dist/assets/CreateButton-*.js', module: 'apps/studio/src/pages/phone/CreateButton.tsx', importer: 'apps/studio/src/pages/phone/editorScreens.tsx', reach: "from './CreateButton'", phone: true },
  { row: 'Docked toolbar chunk (gzip, on demand)', glob: 'dist/assets/DockedToolbar-*.js', module: 'apps/studio/src/shared/phone/DockedToolbar.tsx', importer: 'apps/studio/src/pages/phone/commentsSheet.tsx', reach: "from '@/shared/phone/DockedToolbar'", phone: true },
  // The sheet itself, which the windows (P1E) now reach as the screens already did.
  { row: 'Sheet chunk (gzip, on demand)', glob: 'dist/assets/Sheet-*.js', module: 'apps/studio/src/shared/phone/Sheet.tsx', importer: 'apps/studio/src/pages/phone/menuOnAPhone.tsx', reach: "from '@/shared/phone/Sheet'", phone: true },
  { row: 'History stack chunk (gzip, on demand)', glob: 'dist/assets/historyStack-*.js', module: 'apps/studio/src/shared/phone/historyStack.ts', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('@/shared/phone/historyStack')", phone: true },
  // A menu drawn for a finger (P0): `ContextMenu` fetches it the first time a phone opens one.
  { row: 'Menu on a phone chunk (gzip, on demand)', glob: 'dist/assets/menuOnAPhone-*.js', module: 'apps/studio/src/pages/phone/menuOnAPhone.tsx', importer: 'apps/studio/src/pages/editor/ContextMenu.tsx', reach: "import('@/pages/phone/menuOnAPhone')", phone: true },
  // The room above the keyboard, shared by the sheet, the create button and the docked toolbar,
  // and the sheet's grabber (`sheetDrag.tsx`), which the same screens reach; P1D's own new
  // `keyboardSheets` chunk shifted the bundler's sharing count for this module enough that it
  // now names the chunk after itself rather than after `phone.css`, which used to be its first
  // module (verified against the real build, not carried over from the WIP guess).
  { row: "Phone parts' viewport chunk (gzip, on demand)", glob: 'dist/assets/visualViewportFrame-*.js', module: 'apps/studio/src/shared/phone/visualViewportFrame.ts', importer: 'apps/studio/src/shared/phone/Sheet.tsx', reach: "from './visualViewportFrame'", phone: true },
  // The bar above the keyboard and its Format and Insert sheets (P1D, ADR 0247 §6.4 and §6.6):
  // fetched only when `FormattingToolbar`'s `keyboard` prop is set, which is never on a desk.
  // The bar joined this chunk 2026-09-28, moved out of `FormattingToolbar.tsx` itself so the
  // desk's own chunk stops carrying it (ADR 0129, ADR 0247 point 8); the row was "Format and
  // Insert sheets chunk" until then.
  { row: 'The bar on the keyboard, and its sheets, chunk (gzip, on demand)', glob: 'dist/assets/keyboardSheets-*.js', module: 'apps/studio/src/pages/phone/keyboardSheets.tsx', importer: 'apps/studio/src/pages/editor/canvas/FormattingToolbar.tsx', reach: "import('@/pages/phone/keyboardSheets')", phone: true },
  // The rows and the controls (P0), which the Library and its windows share (P1A).
  { row: 'Phone controls chunk (gzip, on demand)', glob: 'dist/assets/controls-*.js', module: 'apps/studio/src/shared/phone/controls.tsx', importer: 'apps/studio/src/pages/library/PhoneNewProjectWindow.tsx', reach: "from '@/shared/phone/controls'", phone: true },
  // The rows (P0), which the Library, its windows and the project's screen share (P1B).
  { row: 'Phone rows chunk (gzip, on demand)', glob: 'dist/assets/rows-*.js', module: 'apps/studio/src/shared/phone/rows.tsx', importer: 'apps/studio/src/pages/phone/editorScreens.tsx', reach: "from '@/shared/phone/rows'", phone: true },
  // The icons only a phone draws (P1B), with a phone screen's own acts by id (P1A): the phone's
  // menus, the Library and the project's screen share both, so the bundler makes them one
  // chunk and names it after the icons.
  { row: "Phone icons and screens' own acts chunk (gzip, on demand)", glob: 'dist/assets/icons-*.js', module: 'apps/studio/src/shared/phone/icons.tsx', importer: 'apps/studio/src/app/phoneMenus.ts', reach: "from '@/shared/phone/icons'", phone: true },
  // The New project window's phone form (P1A), fetched only when a phone opens the window.
  { row: 'New project window on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneNewProjectWindow-*.js', module: 'apps/studio/src/pages/library/PhoneNewProjectWindow.tsx', importer: 'apps/studio/src/pages/library/NewProjectWindow.tsx', reach: "import('./PhoneNewProjectWindow')", phone: true },
  { row: 'Window pages chunk (gzip, on demand)', glob: 'dist/assets/windowPages-*.js', module: 'apps/studio/src/shared/windowPages.tsx', importer: 'apps/studio/src/shared/StudioWindow.tsx', reach: "import('./windowPages')", phone: true },
  // The alert and the search band (P0), each its own chunk once more than one phone window
  // reaches it (P1E).
  { row: 'Phone alert chunk (gzip, on demand)', glob: 'dist/assets/Alert-*.js', module: 'apps/studio/src/shared/phone/Alert.tsx', importer: 'apps/studio/src/pages/preferences/PhonePreferencesWindow.tsx', reach: "from '@/shared/phone/Alert'", phone: true },
  { row: 'Phone search band chunk (gzip, on demand)', glob: 'dist/assets/SearchBand-*.js', module: 'apps/studio/src/shared/phone/SearchBand.tsx', importer: 'apps/studio/src/pages/help/PhoneHelpWindow.tsx', reach: "from '@/shared/phone/SearchBand'", phone: true },
  // The studio's windows on a phone (P1E), each fetched only when a phone opens it.
  { row: 'Preferences on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhonePreferencesWindow-*.js', module: 'apps/studio/src/pages/preferences/PhonePreferencesWindow.tsx', importer: 'apps/studio/src/pages/preferences/PreferencesWindow.tsx', reach: "import('./PhonePreferencesWindow')", phone: true },
  { row: 'Studio help on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneHelpWindow-*.js', module: 'apps/studio/src/pages/help/PhoneHelpWindow.tsx', importer: 'apps/studio/src/pages/help/HelpWindow.tsx', reach: "import('./PhoneHelpWindow')", phone: true },
  { row: 'Account on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneAccountWindow-*.js', module: 'apps/studio/src/pages/account/PhoneAccountWindow.tsx', importer: 'apps/studio/src/pages/account/AccountWindow.tsx', reach: "import('./PhoneAccountWindow')", phone: true },
  { row: 'Command palette chunk (gzip, on demand)', glob: 'dist/assets/CommandPalette-*.js', module: 'apps/studio/src/app/CommandPalette.tsx', importer: 'apps/studio/src/app/AppShell.tsx', reach: "import('./CommandPalette')", phone: false },
  { row: 'Command palette on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneCommandPalette-*.js', module: 'apps/studio/src/app/PhoneCommandPalette.tsx', importer: 'apps/studio/src/app/CommandPalette.tsx', reach: "import('./PhoneCommandPalette')", phone: true },
  { row: 'Long press chunk (gzip, on demand)', glob: 'dist/assets/useLongPress-*.js', module: 'apps/studio/src/shared/phone/useLongPress.ts', importer: 'apps/studio/src/pages/library/ProjectRow.tsx', reach: "import('@/shared/phone/useLongPress')", phone: true },
  // The deliverables on a phone (P3A): the desk's view fetches its phone screens the first
  // time a phone opens Deliverables.
  { row: 'Deliverables on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneDeliverables-*.js', module: 'apps/studio/src/pages/editor/deliverables/PhoneDeliverables.tsx', importer: 'apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx', reach: "import('./PhoneDeliverables')", phone: true },
  // Comments on a phone (P2B): the list, a thread and the box for a new comment, fetched the
  // first time a phone opens its comments.
  { row: 'Comments on a phone chunk (gzip, on demand)', glob: 'dist/assets/commentsSheet-*.js', module: 'apps/studio/src/pages/phone/commentsSheet.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('@/pages/phone/commentsSheet')", phone: true },
  // The Outline on a phone (P2A): its sheet, fetched the first time a phone opens it, reaches the
  // canvas with a heading's small line.
  { row: 'Outline sheet chunk (gzip, on demand)', glob: 'dist/assets/OutlineSheet-*.js', module: 'apps/studio/src/pages/editor/OutlineSheet.tsx', importer: 'apps/studio/src/pages/phone/sectionLine.ts', reach: "import('@/pages/editor/OutlineSheet')", phone: true },
  // Word count's counter, shown or not and where (P2A): the document's More and the counter share it.
  { row: "Word counter's choice chunk (gzip, on demand)", glob: 'dist/assets/wordCounterChoice-*.js', module: 'apps/studio/src/shared/phone/wordCounterChoice.ts', importer: 'apps/studio/src/pages/phone/documentScreen.tsx', reach: "from '@/shared/phone/wordCounterChoice'", phone: true },
  // Packaging on a phone (P3C): the desk's view fetches its phone screen the first time a
  // phone opens Packaging.
  { row: 'Packaging on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhonePackaging-*.js', module: 'apps/studio/src/pages/editor/packaging/PhonePackaging.tsx', importer: 'apps/studio/src/pages/editor/packaging/PackagingView.tsx', reach: "import('./PhonePackaging')", phone: true },
  // Hand off on a phone (P3D): the desk's view fetches its phone screen the first time a
  // phone opens Hand off, the same seam Packaging's own phone screen uses.
  { row: 'Hand off on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhonePublish-*.js', module: 'apps/studio/src/pages/editor/publish/PhonePublish.tsx', importer: 'apps/studio/src/pages/editor/publish/PublishView.tsx', reach: "import('./PhonePublish')", phone: true },
  // Properties on a phone (P2C): the Inspector's sheet, fetched the first time a phone opens it,
  // and Craft's pages, fetched the first time it opens one.
  { row: 'Properties on a phone chunk (gzip, on demand)', glob: 'dist/assets/propertiesSheet-*.js', module: 'apps/studio/src/pages/phone/propertiesSheet.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('@/pages/phone/propertiesSheet')", phone: true },
  { row: 'Craft on a phone chunk (gzip, on demand)', glob: 'dist/assets/propertiesCraft-*.js', module: 'apps/studio/src/pages/phone/propertiesCraft.tsx', importer: 'apps/studio/src/pages/phone/propertiesSheet.tsx', reach: "import('./propertiesCraft')", phone: true },
  // The parts more than one of them share, each its own chunk once Properties reaches it too
  // (P2C): the drag that reorders a list (the Outline's and a section's Held Beats), a row's
  // swipe (the Library's rows and Properties'), and the segmented control (Comments' and
  // Properties' bars).
  { row: 'Reordering a list by touch chunk (gzip, on demand)', glob: 'dist/assets/rowReorder-*.js', module: 'apps/studio/src/shared/phone/rowReorder.ts', importer: 'apps/studio/src/pages/editor/OutlineSheet.tsx', reach: "from '@/shared/phone/rowReorder'", phone: true },
  { row: 'Swipe actions on a row chunk (gzip, on demand)', glob: 'dist/assets/SwipeRow-*.js', module: 'apps/studio/src/shared/phone/SwipeRow.tsx', importer: 'apps/studio/src/pages/phone/propertiesSheet.tsx', reach: "from '@/shared/phone/SwipeRow'", phone: true },
  { row: 'Segmented control chunk (gzip, on demand)', glob: 'dist/assets/SegmentedControl-*.js', module: 'apps/studio/src/pages/phone/SegmentedControl.tsx', importer: 'apps/studio/src/pages/phone/commentsSheet.tsx', reach: "from './SegmentedControl'", phone: true },
  // Five small phone-only parts, each shared by more chunks than the one that first drew it,
  // so the bundler splits it into a chunk of its own rather than duplicating it in each
  // (found with no size row of their own, ADR 0129 addendum): the top bar every phone screen
  // and window draws; the instrument screen P3A onward builds its own from; the small words a
  // phone menu shares (Cancel, Back to…); the Library's phone-only local acts (Sign in…,
  // Rename…, Move to trash); and the keyboard-bar's own read of whether the page has focus.
  { row: 'Phone top bar chunk (gzip, on demand)', glob: 'dist/assets/TopBar-*.js', module: 'apps/studio/src/shared/phone/TopBar.tsx', importer: 'apps/studio/src/pages/phone/documentScreen.tsx', reach: "from '@/shared/phone/TopBar'", phone: true },
  { row: 'Phone instrument screen chunk (gzip, on demand)', glob: 'dist/assets/phoneInstrument-*.js', module: 'apps/studio/src/pages/editor/deliverables/phoneInstrument.tsx', importer: 'apps/studio/src/pages/editor/deliverables/PhoneShotList.tsx', reach: "from './phoneInstrument'", phone: true },
  { row: 'Phone words chunk (gzip, on demand)', glob: 'dist/assets/phoneWords-*.js', module: 'apps/studio/src/shared/phone/phoneWords.ts', importer: 'apps/studio/src/pages/phone/menuOnAPhone.tsx', reach: "from '@/shared/phone/phoneWords'", phone: true },
  { row: 'Phone local acts chunk (gzip, on demand)', glob: 'dist/assets/localActs-*.js', module: 'apps/studio/src/pages/phone/localActs.ts', importer: 'apps/studio/src/app/phoneMenus.ts', reach: "from '@/pages/phone/localActs'", phone: true },
  { row: 'Page-has-focus chunk (gzip, on demand)', glob: 'dist/assets/pageHasFocus-*.js', module: 'apps/studio/src/shared/phone/pageHasFocus.ts', importer: 'apps/studio/src/pages/phone/documentScreen.tsx', reach: "from '@/shared/phone/pageHasFocus'", phone: true },
  // The Brief on a phone (P3E): the desk's view fetches its phone screen the first time a
  // phone opens the Brief, the same seam Packaging's and Hand off's own phone screens use.
  { row: 'The Brief on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneBrief-*.js', module: 'apps/studio/src/pages/editor/brief/PhoneBrief.tsx', importer: 'apps/studio/src/pages/editor/brief/BriefView.tsx', reach: "import('./PhoneBrief')", phone: true },
  // Review writing on a phone (P2D): the sheet and the finding's bar; a row's swipe and its ⋯,
  // shared with Properties; and what Findings and the lanes hold, shared with the desk's Shelf
  // (so a desk chunk, not the phone family's).
  { row: 'Review writing on a phone chunk (gzip, on demand)', glob: 'dist/assets/reviewSheet-*.js', module: 'apps/studio/src/pages/phone/reviewSheet.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('@/pages/phone/reviewSheet')", phone: true },
  { row: "A row's acts chunk (gzip, on demand)", glob: 'dist/assets/ActsRow-*.js', module: 'apps/studio/src/pages/phone/ActsRow.tsx', importer: 'apps/studio/src/pages/phone/propertiesSheet.tsx', reach: "from './ActsRow'", phone: true },
  { row: 'Findings and timeline lists chunk (gzip, on demand)', glob: 'dist/assets/timelineCards-*.js', module: 'apps/studio/src/pages/editor/timelineCards.ts', importer: 'apps/studio/src/pages/editor/TimelineLanes.tsx', reach: "from './timelineCards'", phone: false },
  // Materials on a phone (P2G): the list, a material's page and the sheet beside the writing,
  // behind one door the editor page draws them through, in the desk page's and pane's places.
  { row: 'Materials on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneMaterials-*.js', module: 'apps/studio/src/pages/editor/materials/PhoneMaterials.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./materials/PhoneMaterials')", phone: true },
  // A document's full screens on a phone (P2E), fetched the first time More opens one, with
  // the read lenses chunk they draw over (so they import none of its modules, and no chunk of
  // them forms beside it). And the dot between a line's facts (P2G), out of the entry: the
  // phone's rows and bars and the desk's reader draw it, so a chunk of its own, the desk's.
  { row: 'Full screens on a phone chunk (gzip, on demand)', glob: 'dist/assets/fullScreens-*.js', module: 'apps/studio/src/pages/phone/fullScreens.tsx', importer: 'apps/studio/src/pages/phone/documentScreen.tsx', reach: "import('./fullScreens')", phone: true },
  // P2F: Version history and Cuts, fetched by the document's bar and by the project's screen
  // the first time either opens; and the frame a screen over the page stands in, which the
  // full screens and Version history share.
  { row: 'Version history and Cuts on a phone chunk (gzip, on demand)', glob: 'dist/assets/historyAndCuts-*.js', module: 'apps/studio/src/pages/phone/historyAndCuts.tsx', importer: 'apps/studio/src/pages/phone/documentScreen.tsx', reach: "import('./historyAndCuts')", phone: true },
  { row: 'A screen over the page on a phone chunk (gzip, on demand)', glob: 'dist/assets/FullScreen-*.js', module: 'apps/studio/src/pages/phone/FullScreen.tsx', importer: 'apps/studio/src/pages/phone/fullScreens.tsx', reach: "from './FullScreen'", phone: true },
  { row: 'The dot between facts chunk (gzip, on demand)', glob: 'dist/assets/FactsDot-*.js', module: 'apps/studio/src/shared/FactsDot.tsx', importer: 'apps/studio/src/shared/phone/rows.tsx', reach: "from '@/shared/FactsDot'", phone: false },
  // Names and terms, Keywords and the Sequence on a phone (P3F): each desk view fetches its
  // phone screen the first time a phone opens it, the seam the Brief's own screen uses.
  { row: 'Names and terms on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneTerms-*.js', module: 'apps/studio/src/pages/editor/terms/PhoneTerms.tsx', importer: 'apps/studio/src/pages/editor/terms/TermsView.tsx', reach: "import('./PhoneTerms')", phone: true },
  // Names and terms with a name's own page (VD-2, ADR 0257): the desk's list and page, fetched
  // the first time the row is opened with the reading of the places both use, and the page's
  // parts for a phone's record of a name.
  { row: 'Names and terms chunk (gzip, on demand)', glob: 'dist/assets/TermsView-*.js', module: 'apps/studio/src/pages/editor/terms/TermsView.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./terms/TermsView')", phone: false },
  // One name in two forms (VD-4, ADR 0257): the check, the pass over every word and the change,
  // fetched when the checks run over a project with names, or with the desk's Findings, a phone's
  // or a name's page, which share it.
  { row: 'One name in two forms chunk (gzip, on demand)', glob: 'dist/assets/spellingForms-*.js', module: 'apps/studio/src/pages/editor/spellingForms.tsx', importer: 'apps/studio/src/pages/editor/checkRun.ts', reach: "import('./spellingForms')", phone: false },
  // The printed script (ADR 0143), fetched at the press; it made room at the start for VD-18.
  { row: 'Printing the script chunk (gzip, on demand)', glob: 'dist/assets/printScript-*.js', module: 'apps/studio/src/shared/printScript.ts', importer: 'apps/studio/src/features/session/exportScript.ts', reach: "import('@/shared/printScript')", phone: false },
  // What each line rests on (VD-15, ADR 0257): the Inspector's Sources card, fetched with a section's
  // first link or mark, and the exact quotes' door it shares with a phone; the mark, its act and the
  // line that says what the words rest on; and a phone's rows and page.
  { row: 'Sources in the Inspector chunk (gzip, on demand)', glob: 'dist/assets/sourcesGroup-*.js', module: 'apps/studio/src/pages/editor/sourcesGroup.tsx', importer: 'apps/studio/src/pages/editor/InspectorTab.tsx', reach: "import('./sourcesGroup')", phone: false },
  { row: 'Exact quotes, fetched for a link, chunk (gzip, on demand)', glob: 'dist/assets/useExactQuotes-*.js', module: 'apps/studio/src/pages/editor/useExactQuotes.ts', importer: 'apps/studio/src/pages/editor/sourcesGroup.tsx', reach: "from './useExactQuotes'", phone: false },
  { row: 'Words that need a source chunk (gzip, on demand)', glob: 'dist/assets/sourceNeeds-*.js', module: 'apps/studio/src/pages/editor/sourceNeeds.tsx', importer: 'apps/studio/src/pages/editor/useSourceNeeds.ts', reach: "import('./sourceNeeds')", phone: false },
  { row: 'Words that need a source on a phone chunk (gzip, on demand)', glob: 'dist/assets/phoneSourceNeeds-*.js', module: 'apps/studio/src/pages/phone/phoneSourceNeeds.tsx', importer: 'apps/studio/src/pages/phone/propertiesSheet.tsx', reach: "import('./phoneSourceNeeds')", phone: true },
  // A phrase planted on purpose (VD-16, ADR 0257): the reading, the act and the rules' fields, which
  // both screens and the checks share, fetched with a document's first motif or the act; the desk's
  // group and the Timeline's lane; and a phone's rows and page.
  { row: "A motif's uses chunk (gzip, on demand)", glob: 'dist/assets/motifUses-*.js', module: 'apps/studio/src/pages/editor/motifUses.ts', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./motifUses')", phone: false },
  { row: 'Motifs on the desk chunk (gzip, on demand)', glob: 'dist/assets/motifsGroup-*.js', module: 'apps/studio/src/pages/editor/motifsGroup.tsx', importer: 'apps/studio/src/pages/editor/InspectorTab.tsx', reach: "import('./motifsGroup')", phone: false },
  { row: 'Motifs on a phone chunk (gzip, on demand)', glob: 'dist/assets/phoneMotifs-*.js', module: 'apps/studio/src/pages/phone/phoneMotifs.tsx', importer: 'apps/studio/src/pages/phone/propertiesSheet.tsx', reach: "import('./phoneMotifs')", phone: true },
  // A source dragged onto the page (VD-21, ADR 0257): fetched with the reader, and by the page as the
  // first of a material's rows is lifted.
  { row: 'A source dragged onto the page chunk (gzip, on demand)', glob: 'dist/assets/sourceDrag-*.js', module: 'apps/studio/src/pages/editor/sourceDrag.ts', importer: 'apps/studio/src/pages/editor/materials/MaterialReader.tsx', reach: "import('../sourceDrag')", phone: false },
  // Copying rules from another project (VD-17, ADR 0257): fetched with the constraints rack, which has
  // its button, and a phone's sheet for it when it is pressed there.
  { row: 'Copy rules chunk (gzip, on demand)', glob: 'dist/assets/CopyRules-*.js', module: 'apps/studio/src/pages/editor/CopyRules.tsx', importer: 'apps/studio/src/pages/editor/CraftTab.tsx', reach: "import('./CopyRules')", phone: false },
  { row: 'Copy rules on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneCopyRules-*.js', module: 'apps/studio/src/pages/phone/PhoneCopyRules.tsx', importer: 'apps/studio/src/pages/editor/CopyRules.tsx', reach: "import('@/pages/phone/PhoneCopyRules')", phone: true },
  // The prep sheet (VD-20, ADR 0257): the desk's page and the phone's screen, each fetched when it is
  // opened from the Brief; what both read and search; and what it gathers, with the words of its
  // files, which Hand off fetches too.
  { row: 'Prep sheet chunk (gzip, on demand)', glob: 'dist/assets/PrepSheetView-*.js', module: 'apps/studio/src/pages/editor/brief/PrepSheetView.tsx', importer: 'apps/studio/src/pages/editor/brief/BriefView.tsx', reach: "import('./PrepSheetView')", phone: false },
  { row: 'Prep sheet on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhonePrepSheet-*.js', module: 'apps/studio/src/pages/editor/brief/PhonePrepSheet.tsx', importer: 'apps/studio/src/pages/editor/brief/BriefView.tsx', reach: "import('./PhonePrepSheet')", phone: true },
  { row: 'What a prep sheet reads chunk (gzip, on demand)', glob: 'dist/assets/usePrepSheet-*.js', module: 'apps/studio/src/pages/editor/brief/usePrepSheet.ts', importer: 'apps/studio/src/pages/editor/brief/PrepSheetView.tsx', reach: "from './usePrepSheet'", phone: false },
  { row: 'What a prep sheet gathers chunk (gzip, on demand)', glob: 'dist/assets/prepFile-*.js', module: 'apps/studio/src/pages/editor/brief/prepFile.ts', importer: 'apps/studio/src/pages/editor/publish/outgoing.tsx', reach: "import('../brief/prepFile')", phone: false },
  // The reason beside every control a role keeps the reader from (ADR 0236 §1.8), fetched only where
  // the project has a limit; what a control wears for it, `shared/projectLimit.ts`, every writer loads.
  { row: 'What a role may not do, said, chunk (gzip, on demand)', glob: 'dist/assets/limitReasons-*.js', module: 'apps/studio/src/shared/limitReasons.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('@/shared/limitReasons')", phone: false },
  // The line over a derived document, which most documents never show; it made its room at the start.
  { row: "A derived document's line chunk (gzip, on demand)", glob: 'dist/assets/LineageLine-*.js', module: 'apps/studio/src/pages/editor/LineageLine.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./LineageLine')", phone: false },
  // Exact quotes (VD-5, ADR 0257): what a quote changed by and its two acts, fetched when words go
  // in from a material, when the checks run over a document that has a quote, or with the source
  // links.
  { row: 'Exact quotes chunk (gzip, on demand)', glob: 'dist/assets/exactQuotes-*.js', module: 'apps/studio/src/pages/editor/exactQuotes.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./exactQuotes')", phone: false },
  // A quote's translations (VD-6, ADR 0257): the form both screens share and the lines a card and the
  // hand-off have, fetched with the first exact quote on screen; a phone's own form; and the list of
  // languages, which a phone's Translations opens too.
  { row: "A quote's translations form chunk (gzip, on demand)", glob: 'dist/assets/quoteTranslationForm-*.js', module: 'apps/studio/src/pages/editor/quoteTranslationForm.tsx', importer: 'apps/studio/src/pages/editor/exactQuotes.tsx', reach: "import('./quoteTranslationForm')", phone: false },
  { row: "A quote's translations on a phone chunk (gzip, on demand)", glob: 'dist/assets/phoneQuoteTranslations-*.js', module: 'apps/studio/src/pages/editor/deliverables/phoneQuoteTranslations.tsx', importer: 'apps/studio/src/pages/phone/propertiesSheet.tsx', reach: "import('@/pages/editor/deliverables/phoneQuoteTranslations')", phone: true },
  { row: 'Languages to choose from on a phone chunk (gzip, on demand)', glob: 'dist/assets/LanguageRows-*.js', module: 'apps/studio/src/shared/phone/LanguageRows.tsx', importer: 'apps/studio/src/pages/editor/deliverables/phoneQuoteTranslations.tsx', reach: "from '@/shared/phone/LanguageRows'", phone: true },
  // Who speaks a shot row (VD-13, ADR 0257): the desk's field, fetched with the first shot list that
  // has a row, and the screens a phone's Speaker row opens, fetched with a shot.
  { row: "A shot row's speaker chunk (gzip, on demand)", glob: 'dist/assets/SpeakerField-*.js', module: 'apps/studio/src/pages/editor/deliverables/SpeakerField.tsx', importer: 'apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx', reach: "import('./SpeakerField')", phone: false },
  { row: "A shot's speaker on a phone chunk (gzip, on demand)", glob: 'dist/assets/phoneSpeaker-*.js', module: 'apps/studio/src/pages/editor/deliverables/phoneSpeaker.tsx', importer: 'apps/studio/src/pages/editor/deliverables/PhoneShotList.tsx', reach: "import('./phoneSpeaker')", phone: true },
  // The dubbing script (VD-14, ADR 0257): the desk's table and a phone's list and event, each fetched
  // when it is opened, and the reading and the files both share. What the deliverables' screens share,
  // the words of a production and the screen notes, comes with the first of them.
  { row: 'Dubbing script chunk (gzip, on demand)', glob: 'dist/assets/DubbingScriptView-*.js', module: 'apps/studio/src/pages/editor/deliverables/DubbingScriptView.tsx', importer: 'apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx', reach: "import('./DubbingScriptView')", phone: false },
  { row: 'Dubbing script on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneDubbingScript-*.js', module: 'apps/studio/src/pages/editor/deliverables/PhoneDubbingScript.tsx', importer: 'apps/studio/src/pages/editor/deliverables/PhoneDeliverables.tsx', reach: "import('./PhoneDubbingScript')", phone: true },
  { row: "Dubbing script's files chunk (gzip, on demand)", glob: 'dist/assets/dubbingFiles-*.js', module: 'apps/studio/src/pages/editor/deliverables/dubbingFiles.ts', importer: 'apps/studio/src/pages/editor/deliverables/DubbingScriptView.tsx', reach: "from './dubbingFiles'", phone: false },
  { row: 'What the deliverables share chunk (gzip, on demand)', glob: 'dist/assets/ScreenNotesView-*.js', module: 'apps/studio/src/pages/editor/deliverables/ScreenNotesView.tsx', importer: 'apps/studio/src/pages/editor/deliverables/DeliverablesView.tsx', reach: "from './ScreenNotesView'", phone: false },
  // The bar at a phone screen's foot, measured for the notice over it (ADR 0247 §3.11).
  { row: 'Where a notice stands on a phone chunk (gzip, on demand)', glob: 'dist/assets/toastFoot-*.js', module: 'apps/studio/src/shared/phone/toastFoot.ts', importer: 'apps/studio/src/pages/phone/reviewSheet.tsx', reach: "from '@/shared/phone/toastFoot'", phone: true },
  // A podcast's own on a phone (P-1c, ADR 0238): the season and an episode's facts, fetched by the
  // type's parts, so they are the type's rows and not the phone family's.
  { row: "The podcast's episodes on a phone chunk (gzip, on demand)", glob: 'dist/assets/PhoneEpisodes-*.js', module: 'apps/studio/src/pages/editor/podcast/PhoneEpisodes.tsx', importer: 'apps/studio/src/pages/editor/podcast/EpisodesView.tsx', reach: "import('./PhoneEpisodes')", phone: false },
  { row: "An episode's facts on a phone chunk (gzip, on demand)", glob: 'dist/assets/PhoneEpisodeFacts-*.js', module: 'apps/studio/src/pages/editor/podcast/PhoneEpisodeFacts.tsx', importer: 'apps/studio/src/pages/editor/podcast/EpisodeFacts.tsx', reach: "import('./PhoneEpisodeFacts')", phone: false },
  { row: "A template's rows on a phone chunk (gzip, on demand)", glob: 'dist/assets/PhoneTemplateRows-*.js', module: 'apps/studio/src/pages/editor/podcast/PhoneTemplateRows.tsx', importer: 'apps/studio/src/pages/editor/podcast/TemplateRows.tsx', reach: "import('./PhoneTemplateRows')", phone: false },
  // The show's questions beside an episode (P-2a), fetched when the pane shows them, and what the
  // pane's title lists, which they share with the materials.
  { row: "The show's questions beside an episode chunk (gzip, on demand)", glob: 'dist/assets/QuestionsBeside-*.js', module: 'apps/studio/src/pages/editor/podcast/QuestionsBeside.tsx', importer: 'apps/studio/src/pages/editor/podcast/pane.tsx', reach: "import('./QuestionsBeside')", phone: false },
  // A guest beside the episode, in its rows and on the sheet they are sent (P-2b), and the pane that
  // the questions and a guest's page share.
  { row: "A guest's page beside an episode chunk (gzip, on demand)", glob: 'dist/assets/GuestBeside-*.js', module: 'apps/studio/src/pages/editor/podcast/GuestBeside.tsx', importer: 'apps/studio/src/pages/editor/podcast/pane.tsx', reach: "import('./GuestBeside')", phone: false },
  { row: "A guest in an episode's rows chunk (gzip, on demand)", glob: 'dist/assets/GuestRow-*.js', module: 'apps/studio/src/pages/editor/podcast/GuestRow.tsx', importer: 'apps/studio/src/pages/editor/podcast/EpisodeFacts.tsx', reach: "import('./GuestRow')", phone: false },
  { row: "The guest's sheet chunk (gzip, on demand)", glob: 'dist/assets/GuestSheet-*.js', module: 'apps/studio/src/pages/editor/podcast/GuestSheet.tsx', importer: 'apps/studio/src/pages/editor/podcast/podcastParts.ts', reach: "import('./GuestSheet')", phone: false },
  // The guest's sheet as files, and the show's pages in the folder (P-3c), made when Hand off is open.
  { row: 'The files a podcast makes for the folder chunk (gzip, on demand)', glob: 'dist/assets/files-*.js', module: 'apps/studio/src/pages/editor/podcast/files.ts', importer: 'apps/studio/src/pages/editor/podcast/podcastParts.ts', reach: "import('./files')", phone: false },
  { row: "The pane a type shows its own things in chunk (gzip, on demand)", glob: 'dist/assets/BesidePane-*.js', module: 'apps/studio/src/pages/editor/typeViews/BesidePane.tsx', importer: 'apps/studio/src/pages/editor/podcast/GuestBeside.tsx', reach: "from '../typeViews/BesidePane'", phone: false },
  { row: 'Words with their marks, read chunk (gzip, on demand)', glob: 'dist/assets/MarkedText-*.js', module: 'apps/studio/src/shared/MarkedText.tsx', importer: 'apps/studio/src/pages/editor/podcast/GuestSheet.tsx', reach: "from '@/shared/MarkedText'", phone: false },
  { row: 'What the pane beside the writing can show chunk (gzip, on demand)', glob: 'dist/assets/PaneSwitch-*.js', module: 'apps/studio/src/pages/editor/materials/PaneSwitch.tsx', importer: 'apps/studio/src/pages/editor/materials/ReadBesidePane.tsx', reach: "from './PaneSwitch'", phone: false },
  // The run of show (P-3b), fetched when it is opened, and its phone's sheet.
  { row: 'The run of show chunk (gzip, on demand)', glob: 'dist/assets/RunOfShow-*.js', module: 'apps/studio/src/pages/editor/podcast/RunOfShow.tsx', importer: 'apps/studio/src/pages/editor/podcast/podcastParts.ts', reach: "import('./RunOfShow')", phone: false },
  { row: 'The run of show on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneRunOfShow-*.js', module: 'apps/studio/src/pages/editor/podcast/PhoneRunOfShow.tsx', importer: 'apps/studio/src/pages/editor/podcast/RunOfShow.tsx', reach: "import('./PhoneRunOfShow')", phone: false },
  // An episode's chapters (P-4a, ADR 0238): the table and its facts by the type's parts, the windows and the
  // phone's list by the table, and what is done to them and their files by both.
  { row: "An episode's chapters chunk (gzip, on demand)", glob: 'dist/assets/ChaptersView-*.js', module: 'apps/studio/src/pages/editor/podcast/ChaptersView.tsx', importer: 'apps/studio/src/pages/editor/podcast/podcastParts.ts', reach: "import('./ChaptersView')", phone: false },
  { row: "A chapter's facts chunk (gzip, on demand)", glob: 'dist/assets/ChapterFacts-*.js', module: 'apps/studio/src/pages/editor/podcast/ChapterFacts.tsx', importer: 'apps/studio/src/pages/editor/podcast/podcastParts.ts', reach: "import('./ChapterFacts')", phone: false },
  { row: "The windows of an episode's chapters chunk (gzip, on demand)", glob: 'dist/assets/ChapterWindows-*.js', module: 'apps/studio/src/pages/editor/podcast/ChapterWindows.tsx', importer: 'apps/studio/src/pages/editor/podcast/ChaptersView.tsx', reach: "import('./ChapterWindows')", phone: false },
  { row: "An episode's chapters on a phone chunk (gzip, on demand)", glob: 'dist/assets/PhoneChapters-*.js', module: 'apps/studio/src/pages/editor/podcast/PhoneChapters.tsx', importer: 'apps/studio/src/pages/editor/podcast/ChaptersView.tsx', reach: "import('./PhoneChapters')", phone: false },
  { row: "What is done to an episode's chapters chunk (gzip, on demand)", glob: 'dist/assets/useChapters-*.js', module: 'apps/studio/src/pages/editor/podcast/useChapters.ts', importer: 'apps/studio/src/pages/editor/podcast/ChaptersView.tsx', reach: "from './useChapters'", phone: false },
  { row: "An episode's chapters, their times and their files chunk (gzip, on demand)", glob: 'dist/assets/chapterFiles-*.js', module: 'packages/core/src/chapterFiles.ts', importer: 'apps/studio/src/pages/editor/podcast/useChapters.ts', reach: "from '@katib/core/chapterFiles'", phone: false },
  // What Stand-up's jokes and sets take from each other and from others (ADR 0262).
  // The small forms (ADR 0259 point 11).
  { row: 'What a page that is sent adds chunk (gzip, on demand)', glob: 'dist/assets/sentParts-*.js', module: 'apps/studio/src/pages/editor/sent/sentParts.tsx', importer: 'apps/studio/src/pages/editor/partsOfTypes.ts', reach: "import('./sent/sentParts')", phone: false },
  { row: "A sent page's day, hour and names chunk (gzip, on demand)", glob: 'dist/assets/SentFacts-*.js', module: 'apps/studio/src/pages/editor/sent/SentFacts.tsx', importer: 'apps/studio/src/pages/editor/sent/sentParts.tsx', reach: "import('./SentFacts')", phone: false },
  { row: 'The pane of a page that is sent chunk (gzip, on demand)', glob: 'dist/assets/SentPane-*.js', module: 'apps/studio/src/pages/editor/sent/SentPane.tsx', importer: 'apps/studio/src/pages/editor/sent/sentParts.tsx', reach: "import('./SentPane')", phone: false },
  { row: 'An inbox, and a message on its phone chunk (gzip, on demand)', glob: 'dist/assets/SentPreview-*.js', module: 'apps/studio/src/pages/editor/sent/SentPreview.tsx', importer: 'apps/studio/src/pages/editor/sent/SentPane.tsx', reach: "from './SentPreview'", phone: false },
  // A page in a search and as a link, and a place that says the old words on purpose (C9-14).
  { row: 'Where a line is cut, for what is sent and what is found chunk (gzip, on demand)', glob: 'dist/assets/sent-*.js', module: 'apps/studio/src/pages/editor/sent/fitted.ts', importer: 'apps/studio/src/pages/editor/sent/LinkPreview.tsx', reach: "from './fitted'", phone: false },
  { row: 'The pane of a page in a search chunk (gzip, on demand)', glob: 'dist/assets/LinkPane-*.js', module: 'apps/studio/src/pages/editor/sent/LinkPane.tsx', importer: 'apps/studio/src/pages/editor/calendar/feed.tsx', reach: "import('../sent/LinkPane')", phone: false },
  { row: 'A page in a search and as a link chunk (gzip, on demand)', glob: 'dist/assets/LinkPreview-*.js', module: 'apps/studio/src/pages/editor/sent/LinkPreview.tsx', importer: 'apps/studio/src/pages/editor/sent/LinkPane.tsx', reach: "from './LinkPreview'", phone: false },
  { row: 'What a message is charged as chunk (gzip, on demand)', glob: 'dist/assets/message-*.js', module: 'apps/studio/src/pages/editor/sent/message.ts', importer: 'apps/studio/src/pages/editor/sent/page.ts', reach: "from './message'", phone: false },
  { row: 'The room a string has chunk (gzip, on demand)', glob: 'dist/assets/RoomRows-*.js', module: 'apps/studio/src/pages/editor/rooms/RoomRows.tsx', importer: 'apps/studio/src/pages/editor/calendar/feed.tsx', reach: "import('../rooms/RoomRows')", phone: false },
  { row: 'Another page of the kind beside the open one chunk (gzip, on demand)', glob: 'dist/assets/ComparePane-*.js', module: 'apps/studio/src/pages/editor/compare/ComparePane.tsx', importer: 'apps/studio/src/pages/editor/compare/compareParts.tsx', reach: "import('./ComparePane')", phone: false },
  { row: 'A line under a part of the page chunk (gzip, on demand)', glob: 'dist/assets/underPart-*.js', module: 'apps/studio/src/pages/editor/typeViews/underPart.ts', importer: 'apps/studio/src/pages/editor/sent/page.ts', reach: "from '../typeViews/underPart'", phone: false },
  // Folders of pages, and a page in the other language (C9-9, ADR 0259 point 12).
  { row: "Folders in the menus and a row's press chunk (gzip, on demand)", glob: 'dist/assets/folderParts-*.js', module: 'apps/studio/src/pages/editor/folders/folderParts.ts', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./folders/folderParts')", phone: false },
  { row: "A row's menu in the tree chunk (gzip, on demand)", glob: 'dist/assets/FolderWindows-*.js', module: 'apps/studio/src/pages/editor/folders/FolderWindows.tsx', importer: 'apps/studio/src/pages/editor/folders/FolderOver.tsx', reach: "import('./FolderWindows')", phone: false },
  { row: "A folder asked for chunk (gzip, on demand)", glob: 'dist/assets/AskFolder-*.js', module: 'apps/studio/src/pages/editor/folders/AskFolder.tsx', importer: 'apps/studio/src/pages/editor/folders/FolderWindows.tsx', reach: "from './AskFolder'", phone: false },
  { row: "One of a list, or a new one, to choose chunk (gzip, on demand)", glob: 'dist/assets/ChooseWindow-*.js', module: 'apps/studio/src/pages/editor/folders/ChooseWindow.tsx', importer: 'apps/studio/src/pages/editor/folders/AskFolder.tsx', reach: "from './ChooseWindow'", phone: false },
  { row: "Moving a page or a folder chunk (gzip, on demand)", glob: 'dist/assets/arrange-*.js', module: 'apps/studio/src/pages/editor/folders/arrange.ts', importer: 'apps/studio/src/pages/editor/folders/folderParts.ts', reach: "import('./arrange')", phone: false },
  { row: "The filter over a long tree chunk (gzip, on demand)", glob: 'dist/assets/findPage-*.js', module: 'apps/studio/src/pages/editor/folders/findPage.tsx', importer: 'apps/studio/src/pages/editor/folders/folderParts.ts', reach: "import('./findPage')", phone: false },
  { row: "A page's other language chunk (gzip, on demand)", glob: 'dist/assets/languageParts-*.js', module: 'apps/studio/src/pages/editor/otherLanguage/languageParts.tsx', importer: 'apps/studio/src/pages/editor/folders/folderParts.ts', reach: "import('../otherLanguage/languageParts')", phone: false },
  { row: "The other language in Properties chunk (gzip, on demand)", glob: 'dist/assets/PairRows-*.js', module: 'apps/studio/src/pages/editor/otherLanguage/PairRows.tsx', importer: 'apps/studio/src/pages/editor/otherLanguage/languageParts.tsx', reach: "import('./PairRows')", phone: false },
  { row: "Two pages side by side chunk (gzip, on demand)", glob: 'dist/assets/TwoPages-*.js', module: 'apps/studio/src/pages/editor/otherLanguage/TwoPages.tsx', importer: 'apps/studio/src/pages/editor/otherLanguage/languageParts.tsx', reach: "import('./TwoPages')", phone: false },
  // One folder, what changed since, and the ad sheet out and back (C9-11, ADR 0259 point 9).
  { row: "Ads chunk (gzip, on demand)", glob: 'dist/assets/AdsView-*.js', module: 'apps/studio/src/pages/editor/ads/AdsView.tsx', importer: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', reach: "import('../ads/AdsView')", phone: false },
  { row: "What is known of an ad chunk (gzip, on demand)", glob: 'dist/assets/AdFacts-*.js', module: 'apps/studio/src/pages/editor/ads/AdFacts.tsx', importer: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', reach: "import('../ads/AdFacts')", phone: false },
  { row: "Ads on a phone chunk (gzip, on demand)", glob: 'dist/assets/PhoneAds-*.js', module: 'apps/studio/src/pages/editor/ads/PhoneAds.tsx', importer: 'apps/studio/src/pages/editor/ads/AdsView.tsx', reach: "import('./PhoneAds')", phone: false },
  { row: "A sheet that came back chunk (gzip, on demand)", glob: 'dist/assets/SheetBack-*.js', module: 'apps/studio/src/pages/editor/ads/SheetBack.tsx', importer: 'apps/studio/src/pages/editor/ads/AdsView.tsx', reach: "import('./SheetBack')", phone: false },
  { row: "The ads and what came back of them chunk (gzip, on demand)", glob: 'dist/assets/useAds-*.js', module: 'apps/studio/src/pages/editor/ads/useAds.ts', importer: 'apps/studio/src/pages/editor/ads/AdsView.tsx', reach: "from './useAds'", phone: false },
  { row: "What one folder is made from chunk (gzip, on demand)", glob: 'dist/assets/jobFiles-*.js', module: 'apps/studio/src/pages/editor/publish/jobFiles.ts', importer: 'apps/studio/src/pages/editor/publish/useFolder.ts', reach: "import('./jobFiles')", phone: false },
  // One folder, what changed since, and the ad sheet out and back (C9-11, ADR 0259 point 9).
  { row: "Who is in the project, for a name chunk (gzip, on demand)", glob: 'dist/assets/useMembers-*.js', module: 'apps/studio/src/pages/editor/catchUp/useMembers.ts', importer: 'apps/studio/src/pages/editor/publish/Handing.tsx', reach: "from '../catchUp/useMembers'", phone: false },
  { row: "A page somebody else is writing in chunk (gzip, on demand)", glob: 'dist/assets/written-*.js', module: 'apps/studio/src/pages/editor/typeViews/written.ts', importer: 'apps/studio/src/pages/editor/otherLanguage/other.ts', reach: "from '../typeViews/written'", phone: false },
  { row: "Pages into folders and pairs chunk (gzip, on demand)", glob: 'dist/assets/pageFolders-*.js', module: 'packages/core/src/pageFolders.ts', importer: 'apps/studio/src/pages/editor/folders/arrange.ts', reach: "from '@katib/core/pageFolders'", phone: false },
  { row: 'Compare, in the menus chunk (gzip, on demand)', glob: 'dist/assets/compareParts-*.js', module: 'apps/studio/src/pages/editor/compare/compareParts.tsx', importer: 'apps/studio/src/pages/editor/otherLanguage/PairRows.tsx', reach: "from '../compare/compareParts'", phone: false },
  { row: 'What a page of jokes and a set both do chunk (gzip, on demand)', glob: 'dist/assets/jokeActs-*.js', module: 'apps/studio/src/pages/editor/jokes/jokeActs.ts', importer: 'apps/studio/src/pages/editor/jokes/jokesParts.ts', reach: "from './jokeActs'", phone: false },
  { row: 'What a gig and a set both draw chunk (gzip, on demand)', glob: 'dist/assets/PhoneGig-*.js', module: 'apps/studio/src/pages/editor/gigs/PhoneGig.tsx', importer: 'apps/studio/src/pages/editor/gigs/GigView.tsx', reach: "from './PhoneGig'", phone: false },
  { row: 'Where a joke has been chunk (gzip, on demand)', glob: 'dist/assets/NightsCard-*.js', module: 'apps/studio/src/pages/editor/gigs/NightsCard.tsx', importer: 'apps/studio/src/pages/editor/gigs/GigFacts.tsx', reach: "from './NightsCard'", phone: false },
  { row: 'A joke beside the page chunk (gzip, on demand)', glob: 'dist/assets/JokeBeside-*.js', module: 'apps/studio/src/pages/editor/jokes/JokeBeside.tsx', importer: 'apps/studio/src/pages/editor/jokes/jokesParts.ts', reach: "import('./JokeBeside')", phone: false },
  { row: 'One part in two languages chunk (gzip, on demand)', glob: 'dist/assets/inTwoLanguages-*.js', module: 'packages/core/src/inTwoLanguages.ts', importer: 'apps/studio/src/pages/editor/jokes/other.ts', reach: "from '@katib/core/inTwoLanguages'", phone: false },
  { row: 'The record of a night chunk (gzip, on demand)', glob: 'dist/assets/nights-*.js', module: 'packages/core/src/nights.ts', importer: 'apps/studio/src/pages/editor/gigs/useGig.ts', reach: "from '@katib/core/nights'", phone: false },
  { row: 'Other takes of a line chunk (gzip, on demand)', glob: 'dist/assets/lineTakes-*.js', module: 'packages/core/src/lineTakes.ts', importer: 'apps/studio/src/pages/editor/jokes/lines.ts', reach: "from '@katib/core/lineTakes'", phone: false },
  { row: 'An order of parts and its times chunk (gzip, on demand)', glob: 'dist/assets/lineUp-*.js', module: 'packages/core/src/lineUp.ts', importer: 'apps/studio/src/pages/editor/sets/useSet.ts', reach: "from '@katib/core/lineUp'", phone: false },
  { row: 'One line or one name at a time chunk (gzip, on demand)', glob: 'dist/assets/LineByLine-*.js', module: 'apps/studio/src/pages/editor/typeViews/LineByLine.tsx', importer: 'apps/studio/src/pages/editor/sets/OnStage.tsx', reach: "from '../typeViews/LineByLine'", phone: false },
  { row: 'Rows moved by their handle chunk (gzip, on demand)', glob: 'dist/assets/rowGrid-*.js', module: 'apps/studio/src/pages/editor/typeViews/rowGrid.ts', importer: 'apps/studio/src/pages/editor/sets/SetView.tsx', reach: "from '../typeViews/rowGrid'", phone: false },
  { row: 'The materials that go with notes chunk (gzip, on demand)', glob: 'dist/assets/broughtMaterials-*.js', module: 'apps/studio/src/pages/editor/notes/broughtMaterials.ts', importer: 'apps/studio/src/pages/editor/notes/moveNote.ts', reach: "from './broughtMaterials'", phone: false },
  { row: "A podcast's rows put in order on a phone chunk (gzip, on demand)", glob: 'dist/assets/OrderRow-*.js', module: 'apps/studio/src/pages/editor/typeViews/OrderRow.tsx', importer: 'apps/studio/src/pages/editor/podcast/PhoneEpisodes.tsx', reach: "from '../typeViews/OrderRow'", phone: false },
  // A Campaign's posts, the words beside its records (named in `vite.config.ts`), and its Calendar
  // (C10-2, ADR 0258): its phone's month and facts, and its file; then what its
  // views and the podcast's share, and the list of which type has which parts.
  { row: "The Campaign's posts, Help and Arabic chunk (gzip, on demand)", glob: 'dist/assets/posts-*.js', module: 'packages/packs/src/posts.ts', importer: 'packages/packs/src/campaign.ts', reach: "from './posts'", phone: false },
  { row: "A Campaign's documents in Arabic chunk (gzip, on demand)", glob: 'dist/assets/campaignInArabic-*.js', module: 'packages/packs/src/campaignInArabic.ts', importer: 'packages/packs/src/campaignFormats.ts', reach: "from './campaignInArabic'", phone: false },
  { row: "The Calendar on a phone chunk (gzip, on demand)", glob: 'dist/assets/PhoneCalendar-*.js', module: 'apps/studio/src/pages/editor/calendar/PhoneCalendar.tsx', importer: 'apps/studio/src/pages/editor/calendar/CalendarView.tsx', reach: "import('./PhoneCalendar')", phone: false },
  { row: "A post's facts on a phone chunk (gzip, on demand)", glob: 'dist/assets/PhonePostFacts-*.js', module: 'apps/studio/src/pages/editor/calendar/PhonePostFacts.tsx', importer: 'apps/studio/src/pages/editor/calendar/PostFacts.tsx', reach: "import('./PhonePostFacts')", phone: false },
  // What an open post has beside it (C10-3): its feed, its counts and Copy, and the words of both.
  { row: "A post's words as they are pasted, and X's count chunk (gzip, on demand)", glob: 'dist/assets/asPasted-*.js', module: 'apps/studio/src/pages/editor/calendar/asPasted.ts', importer: 'apps/studio/src/pages/editor/capSentence.ts', reach: "import('./calendar/asPasted')", phone: false },
  { row: 'A post as its feed draws it chunk (gzip, on demand)', glob: 'dist/assets/PostFeed-*.js', module: 'apps/studio/src/pages/editor/calendar/PostFeed.tsx', importer: 'apps/studio/src/pages/editor/AdCardLens.tsx', reach: "import('./calendar/PostFeed')", phone: false },
  { row: 'The month, for a Campaign and the Notebook chunk (gzip, on demand)', glob: 'dist/assets/DeskCalendar-*.js', module: 'apps/studio/src/pages/editor/calendar/DeskCalendar.tsx', importer: 'apps/studio/src/pages/editor/notes/NoteCalendar.tsx', reach: "from '../calendar/DeskCalendar'", phone: false },
  { row: 'What a page is moved with in the month chunk (gzip, on demand)', glob: 'dist/assets/monthActs-*.js', module: 'apps/studio/src/pages/editor/calendar/monthActs.ts', importer: 'apps/studio/src/pages/editor/notes/useNoteMonth.ts', reach: "from '../calendar/monthActs'", phone: false },
  { row: 'What a page is started with on a day chunk (gzip, on demand)', glob: 'dist/assets/startPost-*.js', module: 'apps/studio/src/pages/editor/calendar/startPost.ts', importer: 'apps/studio/src/pages/editor/notes/useNoteMonth.ts', reach: "from '../calendar/startPost'", phone: false },
  { row: 'The month as its feed chunk (gzip, on demand)', glob: 'dist/assets/MonthFeed-*.js', module: 'apps/studio/src/pages/editor/calendar/MonthFeed.tsx', importer: 'apps/studio/src/pages/editor/calendar/DeskCalendar.tsx', reach: "import('./MonthFeed')", phone: false },
  { row: "The bios of a Campaign's accounts chunk (gzip, on demand)", glob: 'dist/assets/BioFacts-*.js', module: 'apps/studio/src/pages/editor/calendar/BioFacts.tsx', importer: 'apps/studio/src/pages/editor/calendar/feed.tsx', reach: "import('./BioFacts')", phone: false },
  { row: 'An account as it looks chunk (gzip, on demand)', glob: 'dist/assets/ProfilePane-*.js', module: 'apps/studio/src/pages/editor/calendar/ProfilePane.tsx', importer: 'apps/studio/src/pages/editor/calendar/feed.tsx', reach: "import('./ProfilePane')", phone: false },
  { row: "A creator's page chosen for one link chunk (gzip, on demand)", glob: 'dist/assets/CreatorChoices-*.js', module: 'apps/studio/src/pages/editor/calendar/CreatorChoices.tsx', importer: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', reach: "import('./CreatorChoices')", phone: false },
  { row: "A creator's page for the folder chunk (gzip, on demand)", glob: 'dist/assets/creatorFile-*.js', module: 'apps/studio/src/pages/editor/calendar/creatorFile.ts', importer: 'apps/studio/src/pages/editor/calendar/monthFile.ts', reach: "import('./creatorFile')", phone: false },
  { row: 'Replies chosen for one link chunk (gzip, on demand)', glob: 'dist/assets/RepliesChoices-*.js', module: 'apps/studio/src/pages/editor/calendar/RepliesChoices.tsx', importer: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', reach: "import('./RepliesChoices')", phone: false },
  { row: 'The replies of a project chunk (gzip, on demand)', glob: 'dist/assets/repliesFile-*.js', module: 'apps/studio/src/pages/editor/calendar/repliesFile.ts', importer: 'apps/studio/src/pages/editor/calendar/monthFile.ts', reach: "import('./repliesFile')", phone: false },
  { row: 'Replies as a page chunk (gzip, on demand)', glob: 'dist/assets/replies-*.js', module: 'packages/core/src/replies.ts', importer: 'apps/studio/src/pages/editor/calendar/monthFile.ts', reach: "import('@katib/core/replies')", phone: false },
  { row: 'What every sheet on a link is laid with chunk (gzip, on demand)', glob: 'dist/assets/sheetOnALink-*.js', module: 'packages/core/src/sheetOnALink.ts', importer: 'packages/core/src/replies.ts', reach: "from './sheetOnALink'", phone: false },
  { row: 'What a page of replies does chunk (gzip, on demand)', glob: 'dist/assets/repliesPage-*.js', module: 'packages/core/src/repliesPage.ts', importer: 'apps/studio/src/pages/editor/calendar/monthFile.ts', reach: "import('@katib/core/repliesPage')", phone: false },
  { row: 'Same idea chunk (gzip, on demand)', glob: 'dist/assets/SameIdea-*.js', module: 'apps/studio/src/pages/editor/calendar/SameIdea.tsx', importer: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', reach: "import('./SameIdea')", phone: false },
  { row: 'A post among others, whole chunk (gzip, on demand)', glob: 'dist/assets/WholePost-*.js', module: 'apps/studio/src/pages/editor/calendar/WholePost.tsx', importer: 'apps/studio/src/pages/editor/calendar/MonthFeed.tsx', reach: "from './WholePost'", phone: false },
  { row: 'The feed beside a post chunk (gzip, on demand)', glob: 'dist/assets/FeedPane-*.js', module: 'apps/studio/src/pages/editor/calendar/FeedPane.tsx', importer: 'apps/studio/src/pages/editor/calendar/feed.tsx', reach: "import('./FeedPane')", phone: false },
  { row: "A post's counts and Copy chunk (gzip, on demand)", glob: 'dist/assets/PostCounts-*.js', module: 'apps/studio/src/pages/editor/calendar/PostCounts.tsx', importer: 'apps/studio/src/pages/editor/calendar/feed.tsx', reach: "import('./PostCounts')", phone: false },
  // Which example of a count, or which other place on a page a Format draws, Find in project opened
  // (CY-2, ADR 0261); and the form a held beat is written in, opened by a press.
  { row: 'A place found on a page of its own chunk (gzip, on demand)', glob: 'dist/assets/placeFound-*.js', module: 'apps/studio/src/pages/editor/find/placeFound.ts', importer: 'apps/studio/src/pages/editor/find/goToPlace.ts', reach: "from './placeFound'", phone: false },
  { row: "The Inspector's boxes for a number chunk (gzip, on demand)", glob: 'dist/assets/inspectorNumbers-*.js', module: 'apps/studio/src/pages/editor/inspectorNumbers.tsx', importer: 'apps/studio/src/pages/editor/InspectorTab.tsx', reach: "import('./inspectorNumbers')", phone: false },
  // CY-3 (ADR 0261): what a press on Create makes; the window that starts a piece from a count; the
  // count written out, drawn beside the writing and put in the piece's folder.
  { row: 'What a new project starts with chunk (gzip, on demand)', glob: 'dist/assets/startProject-*.js', module: 'apps/studio/src/features/session/startProject.ts', importer: 'apps/studio/src/features/session/StudioProvider.tsx', reach: "import('./startProject')", phone: false },
  { row: 'Write from it chunk (gzip, on demand)', glob: 'dist/assets/WriteFromIt-*.js', module: 'apps/studio/src/pages/editor/writeFromIt/WriteFromIt.tsx', importer: 'apps/studio/src/pages/editor/count/SentenceFoot.tsx', reach: "import('../writeFromIt/WriteFromIt')", phone: false },
  { row: 'A count written out chunk (gzip, on demand)', glob: 'dist/assets/countProof-*.js', module: 'packages/core/src/countProof.ts', importer: 'apps/studio/src/pages/editor/count/SentenceFoot.tsx', reach: "import('@katib/core/countProof')", phone: false },
  { row: "A count in a piece's folder chunk (gzip, on demand)", glob: 'dist/assets/countFile-*.js', module: 'apps/studio/src/pages/editor/publish/countFile.ts', importer: 'apps/studio/src/pages/editor/publish/outgoing.tsx', reach: "import('./countFile')", phone: false },
  { row: 'A count beside the writing chunk (gzip, on demand)', glob: 'dist/assets/ProofText-*.js', module: 'apps/studio/src/pages/editor/materials/ProofText.tsx', importer: 'apps/studio/src/pages/editor/materials/wordsPart.ts', reach: "import('./ProofText')", phone: false },
  // A carousel's slides (C10-4) and a film's shots and stories (C10-5): the lines of the page they are,
  // a shot's rows in the Inspector with the field a podcast's lengths are typed in too, and the sheets
  // the designer and the person who films get.
  { row: "A post's slides, shots and stories on the page chunk (gzip, on demand)", glob: 'dist/assets/filmRows-*.js', module: 'apps/studio/src/pages/editor/calendar/filmRows.ts', importer: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', reach: "from './filmRows'", phone: false },
  { row: "A shot's rows in the Inspector chunk (gzip, on demand)", glob: 'dist/assets/ShotRows-*.js', module: 'apps/studio/src/pages/editor/calendar/ShotRows.tsx', importer: 'apps/studio/src/pages/editor/calendar/feed.tsx', reach: "import('./ShotRows')", phone: false },
  { row: 'A length, typed chunk (gzip, on demand)', glob: 'dist/assets/LengthField-*.js', module: 'apps/studio/src/pages/editor/typeViews/LengthField.tsx', importer: 'apps/studio/src/pages/editor/podcast/PartCard.tsx', reach: "from '../typeViews/LengthField'", phone: false },
  { row: 'The films to shoot for the folder chunk (gzip, on demand)', glob: 'dist/assets/filmsFile-*.js', module: 'apps/studio/src/pages/editor/calendar/filmsFile.ts', importer: 'apps/studio/src/pages/editor/calendar/monthFile.ts', reach: "import('./filmsFile')", phone: false },
  { row: 'The slide sheet for the folder chunk (gzip, on demand)', glob: 'dist/assets/slidesFile-*.js', module: 'apps/studio/src/pages/editor/calendar/slidesFile.ts', importer: 'apps/studio/src/pages/editor/calendar/monthFile.ts', reach: "import('./slidesFile')", phone: false },
  { row: "The Calendar's file for the folder chunk (gzip, on demand)", glob: 'dist/assets/monthFile-*.js', module: 'apps/studio/src/pages/editor/calendar/monthFile.ts', importer: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', reach: "import('./monthFile')", phone: false },
  // The real picture (C10-10): drawn in its frame, among a post's facts, chosen, put in and sent.
  { row: "Choosing a post's picture chunk (gzip, on demand)", glob: 'dist/assets/PictureChoices-*.js', module: 'apps/studio/src/pages/editor/pictures/PictureChoices.tsx', importer: 'apps/studio/src/pages/editor/pictures/PictureRow.tsx', reach: "import('./PictureChoices')", phone: false },
  { row: "A post's picture drawn in its frame chunk (gzip, on demand)", glob: 'dist/assets/PictureOn-*.js', module: 'apps/studio/src/pages/editor/pictures/PictureOn.tsx', importer: 'apps/studio/src/pages/editor/calendar/PostFeed.tsx', reach: "import('../pictures/PictureOn')", phone: false },
  { row: "A post's picture among its facts chunk (gzip, on demand)", glob: 'dist/assets/PostPictureRow-*.js', module: 'apps/studio/src/pages/editor/calendar/PostPictureRow.tsx', importer: 'apps/studio/src/pages/editor/calendar/PostFacts.tsx', reach: "import('./PostPictureRow')", phone: false },
  { row: "A picture put in its place chunk (gzip, on demand)", glob: 'dist/assets/putPicture-*.js', module: 'apps/studio/src/pages/editor/pictures/putPicture.ts', importer: 'apps/studio/src/pages/editor/pictures/drop.ts', reach: "import('./putPicture')", phone: false },
  { row: "The small copies of pictures chunk (gzip, on demand)", glob: 'dist/assets/small-*.js', module: 'apps/studio/src/pages/editor/pictures/small.ts', importer: 'apps/studio/src/pages/editor/pictures/PictureOn.tsx', reach: "from './small'", phone: false },
  { row: "The pictures of what is sent chunk (gzip, on demand)", glob: 'dist/assets/toSend-*.js', module: 'apps/studio/src/pages/editor/pictures/toSend.ts', importer: 'apps/studio/src/pages/editor/calendar/monthFile.ts', reach: "import('../pictures/toSend')", phone: false },
  { row: "A copy of a picture, made here chunk (gzip, on demand)", glob: 'dist/assets/pictureCopy-*.js', module: 'apps/studio/src/shared/pictureCopy.ts', importer: 'apps/studio/src/pages/editor/pictures/small.ts', reach: "from '@/shared/pictureCopy'", phone: false },
  { row: "Rows in the Inspector that types share chunk (gzip, on demand)", glob: 'dist/assets/facts-*.js', module: 'apps/studio/src/pages/editor/typeViews/facts.tsx', importer: 'apps/studio/src/pages/editor/calendar/PostFacts.tsx', reach: "from '../typeViews/facts'", phone: false },
  // What a Campaign and a post written in the Notebook both take (ADR 0262).
  { row: 'The rows of a long list, some at a time chunk (gzip, on demand)', glob: 'dist/assets/useDrawn-*.js', module: 'apps/studio/src/pages/editor/typeViews/useDrawn.ts', importer: 'apps/studio/src/pages/editor/oldLines/Lines.tsx', reach: "from '../typeViews/useDrawn'", phone: false },
  { row: 'The pages of a project held together chunk (gzip, on demand)', glob: 'dist/assets/heldPages-*.js', module: 'apps/studio/src/pages/editor/typeViews/heldPages.ts', importer: 'apps/studio/src/pages/editor/calendar/month.ts', reach: "from '../typeViews/heldPages'", phone: false },
  { row: "What reads a Campaign's posts chunk (gzip, on demand)", glob: 'dist/assets/month-*.js', module: 'apps/studio/src/pages/editor/calendar/month.ts', importer: 'apps/studio/src/pages/editor/calendar/CalendarView.tsx', reach: "from './month'", phone: false },
  { row: "The pane and the Inspector's rows of a post chunk (gzip, on demand)", glob: 'dist/assets/feed-*.js', module: 'apps/studio/src/pages/editor/calendar/feed.tsx', importer: 'apps/studio/src/pages/editor/notes/postParts.tsx', reach: "from '../calendar/feed'", phone: false },
  { row: "What a table's rows are written with chunk (gzip, on demand)", glob: 'dist/assets/rowActs-*.js', module: 'apps/studio/src/pages/editor/calendar/rowActs.ts', importer: 'apps/studio/src/pages/editor/calendar/partRows.ts', reach: "from './rowActs'", phone: false },
  { row: "A filter on a phone that types share chunk (gzip, on demand)", glob: 'dist/assets/Picker-*.js', module: 'apps/studio/src/pages/editor/typeViews/Picker.tsx', importer: 'apps/studio/src/pages/editor/calendar/PhoneCalendar.tsx', reach: "from '../typeViews/Picker'", phone: false },
  { row: "Where each type's parts are chunk (gzip, on demand)", glob: 'dist/assets/partsOfTypes-*.js', module: 'apps/studio/src/pages/editor/partsOfTypes.ts', importer: 'apps/studio/src/pages/editor/typeParts.ts', reach: "import('./partsOfTypes')", phone: false },
  { row: "A name's places on a phone chunk (gzip, on demand)", glob: 'dist/assets/PhoneTermPlaces-*.js', module: 'apps/studio/src/pages/editor/terms/PhoneTermPlaces.tsx', importer: 'apps/studio/src/pages/editor/terms/TermsView.tsx', reach: "import('./PhoneTermPlaces')", phone: true },
  { row: 'Keywords on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneKeywords-*.js', module: 'apps/studio/src/pages/editor/keywords/PhoneKeywords.tsx', importer: 'apps/studio/src/pages/editor/keywords/KeywordBoardView.tsx', reach: "import('./PhoneKeywords')", phone: true },
  { row: 'The Sequence on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneSequence-*.js', module: 'apps/studio/src/pages/editor/sequence/PhoneSequence.tsx', importer: 'apps/studio/src/pages/editor/sequence/SequenceView.tsx', reach: "import('./PhoneSequence')", phone: true },
  // Read Aloud (VD-7, ADR 0257): the desk's controls with the reader both screens share, and the
  // phone's own controls and settings, fetched by them on a phone.
  { row: 'Read Aloud chunk (gzip, on demand)', glob: 'dist/assets/ReadAloudBar-*.js', module: 'apps/studio/src/pages/editor/readAloud/ReadAloudBar.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./readAloud/ReadAloudBar')", phone: false },
  { row: 'Read Aloud on a phone chunk (gzip, on demand)', glob: 'dist/assets/phoneReadAloud-*.js', module: 'apps/studio/src/pages/phone/phoneReadAloud.tsx', importer: 'apps/studio/src/pages/editor/readAloud/ReadAloudBar.tsx', reach: "import('@/pages/phone/phoneReadAloud')", phone: true },
  // Rehearse timings (VD-8, ADR 0257): the desk's controls with the rehearsal both screens share,
  // fetched by the Teleprompter; the phone's own, fetched by them on a phone; the hold on the
  // screen, which a phone's prompter has too; and the kept read, in
  // the Inspector and in a phone's Properties, fetched where a document has one, with the clock's
  // arithmetic, which the Outline and the rehearsal use too.
  // What the prompter and Read Aloud share: the pronunciation guide's words (VD-11) with core's
  // `readingAids.ts`, and the settings card, which the bundler puts in one chunk.
  { row: 'Settings card and pronunciation guide chunk (gzip, on demand)', glob: 'dist/assets/spokenGuide-*.js', module: 'apps/studio/src/pages/editor/spokenGuide.ts', importer: 'apps/studio/src/pages/editor/readAloud/useReadAloud.ts', reach: "from '../spokenGuide'", phone: false },
  { row: 'Rehearse timings chunk (gzip, on demand)', glob: 'dist/assets/RehearsalBar-*.js', module: 'apps/studio/src/pages/editor/rehearsal/RehearsalBar.tsx', importer: 'apps/studio/src/pages/editor/TeleprompterLens.tsx', reach: "import('./rehearsal/RehearsalBar')", phone: false },
  { row: 'Rehearse timings on a phone chunk (gzip, on demand)', glob: 'dist/assets/phoneRehearsal-*.js', module: 'apps/studio/src/pages/phone/phoneRehearsal.tsx', importer: 'apps/studio/src/pages/editor/rehearsal/RehearsalBar.tsx', reach: "import('@/pages/phone/phoneRehearsal')", phone: true },
  { row: 'Screen stays awake chunk (gzip, on demand)', glob: 'dist/assets/useWakeLock-*.js', module: 'apps/studio/src/shared/useWakeLock.ts', importer: 'apps/studio/src/pages/editor/rehearsal/RehearsalBar.tsx', reach: "from '@/shared/useWakeLock'", phone: false },
  { row: 'Your read chunk (gzip, on demand)', glob: 'dist/assets/YourRead-*.js', module: 'apps/studio/src/pages/editor/rehearsal/YourRead.tsx', importer: 'apps/studio/src/pages/editor/InspectorTab.tsx', reach: "import('./rehearsal/YourRead')", phone: false },
  { row: 'Your read on a phone chunk (gzip, on demand)', glob: 'dist/assets/phoneYourRead-*.js', module: 'apps/studio/src/pages/phone/phoneYourRead.tsx', importer: 'apps/studio/src/pages/phone/propertiesSheet.tsx', reach: "import('./phoneYourRead')", phone: true },
  // Record the read (VD-9, ADR 0257): the recorder, fetched by the rehearsal it is on; and the
  // recording under a kept read, on each screen, fetched by it.
  { row: 'Record the read chunk (gzip, on demand)', glob: 'dist/assets/Recording-*.js', module: 'apps/studio/src/pages/editor/rehearsal/Recording.tsx', importer: 'apps/studio/src/pages/editor/rehearsal/RehearsalBar.tsx', reach: "import('./Recording')", phone: false },
  { row: 'Hearing the read back chunk (gzip, on demand)', glob: 'dist/assets/KeptRecording-*.js', module: 'apps/studio/src/pages/editor/rehearsal/KeptRecording.tsx', importer: 'apps/studio/src/pages/editor/rehearsal/YourRead.tsx', reach: "import('./KeptRecording')", phone: false },
  { row: 'Hearing the read back on a phone chunk (gzip, on demand)', glob: 'dist/assets/phoneKeptRecording-*.js', module: 'apps/studio/src/pages/phone/phoneKeptRecording.tsx', importer: 'apps/studio/src/pages/phone/phoneYourRead.tsx', reach: "import('./phoneKeptRecording')", phone: true },
  // An answer that moves a stage (ADR 0258 point 15): by link, by an editor, and by a commenter, whose
  // is moved by an editor's studio.
  { row: 'The stage an answer moves chunk (gzip, on demand)', glob: 'dist/assets/stageOfAnswer-*.js', module: 'apps/studio/src/pages/editor/answers/stageOfAnswer.ts', importer: 'apps/studio/src/pages/editor/answers/bringHome.ts', reach: "from './stageOfAnswer'", phone: false },
  { row: 'Answers given in the project chunk (gzip, on demand)', glob: 'dist/assets/givenHere-*.js', module: 'apps/studio/src/pages/editor/answers/givenHere.ts', importer: 'apps/studio/src/pages/editor/answers/AnswersOver.tsx', reach: "import('./givenHere')", phone: false },
  { row: 'When a page was answered chunk (gzip, on demand)', glob: 'dist/assets/answeredAt-*.js', module: 'apps/studio/src/pages/editor/answers/answeredAt.ts', importer: 'apps/studio/src/pages/editor/answers/stageOfAnswer.ts', reach: "from './answeredAt'", phone: false },
  // The sheet somebody posts from (C10-7, ADR 0258 point 14): what goes on it, chosen in Send a page…,
  // Published coming home from it, and how it writes its numbers, as the films' and the slides' sheets do.
  { row: 'What goes on a sheet to post from chunk (gzip, on demand)', glob: 'dist/assets/SheetChoices-*.js', module: 'apps/studio/src/pages/editor/calendar/SheetChoices.tsx', importer: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', reach: "import('./SheetChoices')", phone: false },
  { row: 'Published coming home chunk (gzip, on demand)', glob: 'dist/assets/sheetHome-*.js', module: 'apps/studio/src/pages/editor/calendar/sheetHome.ts', importer: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', reach: "import('./sheetHome')", phone: false },
  // The posts a client approves (C10-8), what a post is called and says, which its sheet has too, and who
  // answered, in the Answers card and for the post pressed in the Calendar.
  { row: 'The posts somebody approves chunk (gzip, on demand)', glob: 'dist/assets/postsToApprove-*.js', module: 'apps/studio/src/pages/editor/calendar/postsToApprove.ts', importer: 'apps/studio/src/pages/editor/calendar/campaignParts.ts', reach: "import('./postsToApprove')", phone: false },
  { row: 'What a post is called and says chunk (gzip, on demand)', glob: 'dist/assets/postSaid-*.js', module: 'apps/studio/src/pages/editor/calendar/postSaid.ts', importer: 'apps/studio/src/pages/editor/calendar/postsToApprove.ts', reach: "from './postSaid'", phone: false },
  { row: 'Who answered a page chunk (gzip, on demand)', glob: 'dist/assets/AnsweredBy-*.js', module: 'apps/studio/src/pages/editor/answers/AnsweredBy.tsx', importer: 'apps/studio/src/pages/editor/calendar/PostFacts.tsx', reach: "import('../answers/AnsweredBy')", phone: false },
  { row: "A sheet's numbers chunk (gzip, on demand)", glob: 'dist/assets/sheetWords-*.js', module: 'apps/studio/src/pages/editor/calendar/sheetWords.ts', importer: 'apps/studio/src/pages/editor/calendar/slidesFile.ts', reach: "from './sheetWords'", phone: false },
  // What Catch up and the parts there before it take from each other (C9-7, ADR 0259 point 7): a page's
  // suggestions, open or not, a day in a project's words, and a button that opens a menu.
  { row: 'Suggestions read from a page chunk (gzip, on demand)', glob: 'dist/assets/suggestions-*.js', module: 'packages/core/src/sharedProject/suggestions.ts', importer: 'apps/studio/src/pages/editor/catchUp/caught.ts', reach: "from '@katib/core/sharedProject/suggestions'", phone: false },
  { row: 'A day, in the words of a project chunk (gzip, on demand)', glob: 'dist/assets/DayField-*.js', module: 'apps/studio/src/pages/editor/calendar/DayField.tsx', importer: 'apps/studio/src/pages/editor/catchUp/AskFields.tsx', reach: "from '../calendar/DayField'", phone: false },
  { row: 'A button that opens a menu chunk (gzip, on demand)', glob: 'dist/assets/MenuButton-*.js', module: 'apps/studio/src/pages/editor/typeViews/MenuButton.tsx', importer: 'apps/studio/src/pages/editor/catchUp/AskFields.tsx', reach: "from '../typeViews/MenuButton'", phone: false },
  // The links this device sent, held by the window that sends one and by the answers coming home (C9-5).
  { row: 'The links this device sent chunk (gzip, on demand)', glob: 'dist/assets/sentPages-*.js', module: 'apps/studio/src/pages/editor/publish/sentPages.ts', importer: 'apps/studio/src/pages/editor/answers/bringHome.ts', reach: "from '../publish/sentPages'", phone: false },
  // A spreadsheet and a recording a client sent (C9-3, ADR 0259), each with the first that is opened.
  { row: 'A spreadsheet or its reason chunk (gzip, on demand)', glob: 'dist/assets/MaterialTable-*.js', module: 'apps/studio/src/pages/editor/materials/MaterialTable.tsx', importer: 'apps/studio/src/pages/editor/materials/MaterialReader.tsx', reach: "import('./MaterialTable')", phone: false },
  { row: 'A table on its page chunk (gzip, on demand)', glob: 'dist/assets/TablePage-*.js', module: 'apps/studio/src/pages/editor/materials/TablePage.tsx', importer: 'apps/studio/src/pages/editor/materials/MaterialTable.tsx', reach: "import('./TablePage')", phone: false },
  { row: 'A table on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneTable-*.js', module: 'apps/studio/src/pages/editor/materials/PhoneTable.tsx', importer: 'apps/studio/src/pages/editor/materials/MaterialTable.tsx', reach: "import('./PhoneTable')", phone: true },
  { row: "The words of a table's cells chunk (gzip, on demand)", glob: 'dist/assets/cellWords-*.js', module: 'apps/studio/src/pages/editor/materials/cellWords.ts', importer: 'apps/studio/src/pages/editor/materials/TablePage.tsx', reach: "from './cellWords'", phone: false },
  { row: "A kept file's rows chunk (gzip, on demand)", glob: 'dist/assets/heldTable-*.js', module: 'apps/studio/src/pages/editor/materials/heldTable.ts', importer: 'apps/studio/src/pages/editor/find/useFind.ts', reach: "import('../materials/heldTable')", phone: false },
  { row: 'Reading a spreadsheet chunk (gzip, on demand)', glob: 'dist/assets/tableFile-*.js', module: 'apps/studio/src/shared/tableFile.ts', importer: 'apps/studio/src/features/session/materialFileActs.ts', reach: "import('@/shared/tableFile')", phone: false },
  { row: "What a client's file is chunk (gzip, on demand)", glob: 'dist/assets/clientFile-*.js', module: 'apps/studio/src/shared/clientFile.ts', importer: 'apps/studio/src/features/session/materialFileActs.ts', reach: "from '@/shared/clientFile'", phone: false },
  { row: 'What is in a zip chunk (gzip, on demand)', glob: 'dist/assets/unzip-*.js', module: 'apps/studio/src/shared/unzip.ts', importer: 'apps/studio/src/shared/tableFile.ts', reach: "from './unzip'", phone: false },
  { row: "A text file's letters chunk (gzip, on demand)", glob: 'dist/assets/bytesAsWords-*.js', module: 'apps/studio/src/shared/bytesAsWords.ts', importer: 'apps/studio/src/shared/tableFile.ts', reach: "from './bytesAsWords'", phone: false },
  { row: "A client's recording, controls chunk (gzip, on demand)", glob: 'dist/assets/RecordingPlayer-*.js', module: 'apps/studio/src/pages/editor/materials/RecordingPlayer.tsx', importer: 'apps/studio/src/pages/editor/materials/MaterialReader.tsx', reach: "import('./RecordingPlayer')", phone: false },
  { row: "A client's recording, played chunk (gzip, on demand)", glob: 'dist/assets/clientSound-*.js', module: 'apps/studio/src/pages/editor/materials/clientSound.ts', importer: 'apps/studio/src/pages/editor/materials/RecordingPlayer.tsx', reach: "from './clientSound'", phone: false },
  { row: 'A transcript with its recording chunk (gzip, on demand)', glob: 'dist/assets/SpokenWords-*.js', module: 'apps/studio/src/pages/editor/materials/SpokenWords.tsx', importer: 'apps/studio/src/pages/editor/materials/wordsPart.ts', reach: "import('./SpokenWords')", phone: false },
  { row: 'A linked passage heard chunk (gzip, on demand)', glob: 'dist/assets/PlaySource-*.js', module: 'apps/studio/src/pages/editor/materials/PlaySource.tsx', importer: 'apps/studio/src/pages/editor/sourcesGroup.tsx', reach: "import('./materials/PlaySource')", phone: false },
  { row: "A recording's length chunk (gzip, on demand)", glob: 'dist/assets/recordingLength-*.js', module: 'apps/studio/src/shared/recordingLength.ts', importer: 'apps/studio/src/features/session/materialFileActs.ts', reach: "import('@/shared/recordingLength')", phone: false },
  { row: "A voice note's length and index chunk (gzip, on demand)", glob: 'dist/assets/oggOpus-*.js', module: 'packages/core/src/oggOpus.ts', importer: 'apps/studio/src/shared/recordingLength.ts', reach: "import('@katib/core/oggOpus')", phone: false },
  // Facts, and what each piece owes (C9-6, ADR 0259 points 5 and 6): the view, a fact's cards and its phone
  // screens, the facts sent on a link, and the Brief's Must say; and what Find and Catch up now share with them.
  { row: 'Facts chunk (gzip, on demand)', glob: 'dist/assets/FactsView-*.js', module: 'apps/studio/src/pages/editor/facts/FactsView.tsx', importer: 'apps/studio/src/pages/editor/facts/factParts.ts', reach: "import('./FactsView')", phone: false },
  { row: 'Facts on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneFacts-*.js', module: 'apps/studio/src/pages/editor/facts/PhoneFacts.tsx', importer: 'apps/studio/src/pages/editor/facts/FactsView.tsx', reach: "import('./PhoneFacts')", phone: false },
  { row: 'What is known of a fact chunk (gzip, on demand)', glob: 'dist/assets/FactFacts-*.js', module: 'apps/studio/src/pages/editor/facts/FactFacts.tsx', importer: 'apps/studio/src/pages/editor/facts/factParts.ts', reach: "import('./FactFacts')", phone: false },
  { row: 'Facts chosen for one link chunk (gzip, on demand)', glob: 'dist/assets/FactsChoices-*.js', module: 'apps/studio/src/pages/editor/facts/FactsChoices.tsx', importer: 'apps/studio/src/pages/editor/facts/factParts.ts', reach: "import('./FactsChoices')", phone: false },
  { row: 'The facts said in a section chunk (gzip, on demand)', glob: 'dist/assets/SaidHereCard-*.js', module: 'apps/studio/src/pages/editor/facts/SaidHereCard.tsx', importer: 'apps/studio/src/pages/editor/facts/SaidHere.tsx', reach: "import('./SaidHereCard')", phone: false },
  { row: 'A fact from the words of a source chunk (gzip, on demand)', glob: 'dist/assets/OnSourceWords-*.js', module: 'apps/studio/src/pages/editor/facts/OnSourceWords.tsx', importer: 'apps/studio/src/pages/editor/facts/factParts.ts', reach: "import('./OnSourceWords')", phone: false },
  { row: 'Where the parts of facts are chunk (gzip, on demand)', glob: 'dist/assets/factParts-*.js', module: 'apps/studio/src/pages/editor/facts/factParts.ts', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./facts/factParts')", phone: false },
  { row: 'What is done to a fact chunk (gzip, on demand)', glob: 'dist/assets/factActs-*.js', module: 'apps/studio/src/pages/editor/facts/factActs.ts', importer: 'apps/studio/src/pages/editor/facts/commands.ts', reach: "import('./factActs')", phone: false },
  { row: 'Facts with their places on the screen chunk (gzip, on demand)', glob: 'dist/assets/useFacts-*.js', module: 'apps/studio/src/pages/editor/facts/useFacts.ts', importer: 'apps/studio/src/pages/editor/facts/FactsView.tsx', reach: "from './useFacts'", phone: false },
  { row: 'Words kept when they are finished chunk (gzip, on demand)', glob: 'dist/assets/heldText-*.js', module: 'apps/studio/src/pages/editor/facts/heldText.ts', importer: 'apps/studio/src/pages/editor/facts/FactsView.tsx', reach: "from './heldText'", phone: false },
  { row: 'Must say, a line to a row chunk (gzip, on demand)', glob: 'dist/assets/MustSayLines-*.js', module: 'apps/studio/src/pages/editor/brief/MustSayLines.tsx', importer: 'apps/studio/src/pages/editor/brief/BriefView.tsx', reach: "import('./MustSayLines')", phone: false },
  { row: 'Must say on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhoneMustSay-*.js', module: 'apps/studio/src/pages/editor/brief/PhoneMustSay.tsx', importer: 'apps/studio/src/pages/editor/brief/PhoneBrief.tsx', reach: "import('./PhoneMustSay')", phone: false },
  { row: 'The pages that owe a line chunk (gzip, on demand)', glob: 'dist/assets/OwedBy-*.js', module: 'apps/studio/src/pages/editor/brief/OwedBy.tsx', importer: 'apps/studio/src/pages/editor/InspectorTab.tsx', reach: "import('./brief/OwedBy')", phone: false },
  { row: 'Must say, read and written chunk (gzip, on demand)', glob: 'dist/assets/mustSay-*.js', module: 'apps/studio/src/pages/editor/brief/mustSay.ts', importer: 'apps/studio/src/pages/editor/brief/OwedBy.tsx', reach: "from './mustSay'", phone: false },
  { row: 'What the checks ask of a page here chunk (gzip, on demand)', glob: 'dist/assets/owing-*.js', module: 'apps/studio/src/pages/editor/brief/owing.ts', importer: 'apps/studio/src/pages/editor/checkRun.ts', reach: "import('./brief/owing')", phone: false },
  { row: 'Whom a question is for, and by when chunk (gzip, on demand)', glob: 'dist/assets/AskFields-*.js', module: 'apps/studio/src/pages/editor/catchUp/AskFields.tsx', importer: 'apps/studio/src/pages/editor/facts/FactFacts.tsx', reach: "from '../catchUp/AskFields'", phone: false },
  { row: 'What a place is called chunk (gzip, on demand)', glob: 'dist/assets/placeRows-*.js', module: 'apps/studio/src/pages/editor/find/placeRows.ts', importer: 'apps/studio/src/pages/editor/find/useKnown.ts', reach: "from './placeRows'", phone: false },
  { row: 'What the lists of places share chunk (gzip, on demand)', glob: 'dist/assets/useKnown-*.js', module: 'apps/studio/src/pages/editor/find/useKnown.ts', importer: 'apps/studio/src/pages/editor/find/useFind.ts', reach: "from './useKnown'", phone: false },
  // A page that went out, words with a last day, and what a change passed over (C9-8, ADR 0259 point 8). The way to
  // the words of a place is in the row of one.
  { row: 'A page that went out, on its page chunk (gzip, on demand)', glob: 'dist/assets/wentParts-*.js', module: 'apps/studio/src/pages/editor/went/wentParts.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./went/wentParts')", phone: false },
  { row: 'A page that went out, in Properties chunk (gzip, on demand)', glob: 'dist/assets/WentFacts-*.js', module: 'apps/studio/src/pages/editor/went/WentFacts.tsx', importer: 'apps/studio/src/pages/editor/went/wentParts.tsx', reach: "import('./WentFacts')", phone: false },
  { row: 'A page marked as gone out chunk (gzip, on demand)', glob: 'dist/assets/goneOutAct-*.js', module: 'apps/studio/src/features/session/goneOutAct.ts', importer: 'apps/studio/src/features/session/StudioProvider.tsx', reach: "import('./goneOutAct')", phone: false },
  { row: 'The stage and the day, in words chunk (gzip, on demand)', glob: 'dist/assets/outWords-*.js', module: 'apps/studio/src/shared/outWords.ts', importer: 'apps/studio/src/features/session/goneOutAct.ts', reach: "from '@/shared/outWords'", phone: false },
  { row: 'Words with a last day, on their page chunk (gzip, on demand)', glob: 'dist/assets/untilParts-*.js', module: 'apps/studio/src/pages/editor/until/untilParts.tsx', importer: 'apps/studio/src/pages/editor/EditorPage.tsx', reach: "import('./until/untilParts')", phone: false },
  { row: 'Words with a last day, in Properties chunk (gzip, on demand)', glob: 'dist/assets/UntilCard-*.js', module: 'apps/studio/src/pages/editor/until/UntilCard.tsx', importer: 'apps/studio/src/pages/editor/until/untilParts.tsx', reach: "import('./UntilCard')", phone: false },
  { row: 'Change until chunk (gzip, on demand)', glob: 'dist/assets/UntilWindow-*.js', module: 'apps/studio/src/pages/editor/until/UntilWindow.tsx', importer: 'apps/studio/src/pages/editor/until/untilParts.tsx', reach: "import('./UntilWindow')", phone: false },
  { row: 'A last day and its hour chunk (gzip, on demand)', glob: 'dist/assets/UntilControl-*.js', module: 'apps/studio/src/pages/editor/until/UntilControl.tsx', importer: 'apps/studio/src/pages/editor/find/FindView.tsx', reach: "from '../until/UntilControl'", phone: false },
  { row: 'Words put back chunk (gzip, on demand)', glob: 'dist/assets/untilActs-*.js', module: 'apps/studio/src/pages/editor/until/untilActs.ts', importer: 'apps/studio/src/pages/editor/until/UntilCard.tsx', reach: "from './untilActs'", phone: false },
  { row: 'Words with a last day, in the hand-off chunk (gzip, on demand)', glob: 'dist/assets/untilNotes-*.js', module: 'apps/studio/src/shared/untilNotes.ts', importer: 'apps/studio/src/features/session/exportScript.ts', reach: "import('@/shared/untilNotes')", phone: false },
  { row: 'Two parts of a type on one page chunk (gzip, on demand)', glob: 'dist/assets/bothOnPage-*.js', module: 'apps/studio/src/pages/editor/typeViews/bothOnPage.ts', importer: 'apps/studio/src/pages/editor/went/wentParts.tsx', reach: "from '../typeViews/bothOnPage'", phone: false },
  { row: 'What a change passed over chunk (gzip, on demand)', glob: 'dist/assets/NotChanged-*.js', module: 'apps/studio/src/pages/editor/find/NotChanged.tsx', importer: 'apps/studio/src/pages/editor/facts/FactsView.tsx', reach: "from '../find/NotChanged'", phone: false },
  { row: 'What a rename passed over chunk (gzip, on demand)', glob: 'dist/assets/passedByRename-*.js', module: 'apps/studio/src/pages/editor/terms/passedByRename.ts', importer: 'apps/studio/src/pages/editor/terms/termActs.tsx', reach: "import('./passedByRename')", phone: false },
  { row: 'What a rename passed over, in Names and terms chunk (gzip, on demand)', glob: 'dist/assets/NotRenamed-*.js', module: 'apps/studio/src/pages/editor/terms/NotRenamed.tsx', importer: 'apps/studio/src/pages/editor/terms/TermPage.tsx', reach: "import('./NotRenamed')", phone: false },
  { row: 'The row of a place, and the way to its words chunk (gzip, on demand)', glob: 'dist/assets/PlaceRowView-*.js', module: 'apps/studio/src/pages/editor/find/PlaceRowView.tsx', importer: 'apps/studio/src/pages/editor/find/FindView.tsx', reach: "from './PlaceRowView'", phone: false },
  { row: 'The row of a place on a phone chunk (gzip, on demand)', glob: 'dist/assets/PhonePlace-*.js', module: 'apps/studio/src/pages/editor/find/PhonePlace.tsx', importer: 'apps/studio/src/pages/editor/find/PhoneFind.tsx', reach: "from './PhonePlace'", phone: false },
  { row: 'What waits, in words chunk (gzip, on demand)', glob: 'dist/assets/catchUpWords-*.js', module: 'apps/studio/src/pages/editor/catchUp/catchUpWords.ts', importer: 'apps/studio/src/pages/editor/catchUp/StillOpen.tsx', reach: "from './catchUpWords'", phone: false },
  { row: 'Remind and Compare chunk (gzip, on demand)', glob: 'dist/assets/catchUpActs-*.js', module: 'apps/studio/src/pages/editor/catchUp/catchUpActs.ts', importer: 'apps/studio/src/pages/editor/catchUp/catchUpLines.ts', reach: "import('./catchUpActs')", phone: false },
  { row: 'What is still open, in the hand-off chunk (gzip, on demand)', glob: 'dist/assets/StillOpen-*.js', module: 'apps/studio/src/pages/editor/catchUp/StillOpen.tsx', importer: 'apps/studio/src/pages/editor/publish/PublishView.tsx', reach: "import('../catchUp/StillOpen')", phone: false },
  { row: 'The way to the words of a place chunk (gzip, on demand)', glob: 'dist/assets/goToPlace-*.js', module: 'apps/studio/src/pages/editor/find/goToPlace.ts', importer: 'apps/studio/src/pages/editor/catchUp/StillOpen.tsx', reach: "from '../find/goToPlace'", phone: false },
  { row: 'Words in square brackets, on a page that is sent chunk (gzip, on demand)', glob: 'dist/assets/inBrackets-*.js', module: 'apps/studio/src/pages/editor/answers/inBrackets.ts', importer: 'apps/studio/src/pages/editor/answers/SendPages.tsx', reach: "from './inBrackets'", phone: false },
  { row: 'The days of a project in words chunk (gzip, on demand)', glob: 'dist/assets/useDays-*.js', module: 'apps/studio/src/pages/editor/catchUp/useDays.ts', importer: 'apps/studio/src/pages/editor/until/UntilCard.tsx', reach: "from '../catchUp/useDays'", phone: false },
]

/** Chunks named after a module of core's: the acts that rewrite words in place (VD-5), and a quote's
 *  translations with the captions and the lines handed off that read them, and where a quote stands (VD-6), and what lines rest on (VD-15)
 *  with the packs' kinds of source and the rehearsal's day. `takes` is one function of each. */
const CORE_CHUNKS: readonly { row: string; module: string; takes: string; home?: 'packs' }[] = [
  // The project this one was copied from, and the months' names a fact's last day is read by (ADR 0259 point 13).
  { row: 'The project a project was copied from chunk (gzip, on demand)', module: 'cameFrom', takes: 'cameFromOf' },
  { row: 'The names of the months chunk (gzip, on demand)', module: 'monthNames', takes: 'MONTH' },
  // Words with a last day, and whether a page went out (C9-8), shared by their page, Catch up, the lists of
  // places and the hand-off; and the words of a rename, which its window and its list both read.
  { row: 'What words with a last day keep chunk (gzip, on demand)', module: 'lastDay', takes: 'untilsOf' },
  { row: 'Whether a page went out chunk (gzip, on demand)', module: 'goneOut', takes: 'goneOut' },
  { row: 'The words of a rename chunk (gzip, on demand)', module: 'renameTerm', takes: 'isRenamed' },
  // A project without what was deleted for good (C9-4), shared by the window, this device's stores,
  // the open pages and a project read from a file.
  { row: 'Without the deleted materials chunk (gzip, on demand)', module: 'deleteForGood', takes: 'withoutMaterials' },
  // The one list of a project's materials and what goes home where (C9-2), shared by the studio's own,
  // the files, the pages sent and what is deleted for good; the acts on a material; and parts put into
  // another page with what is about them, shared by a cut that is found and a page that is duplicated.
  { row: 'One list of materials for the project chunk (gzip, on demand)', module: 'projectMaterials', takes: 'projectMaterials' },
  { row: 'What is done to a material chunk (gzip, on demand)', module: 'materialActs', takes: 'addMaterial' },
  { row: 'Parts put into another page chunk (gzip, on demand)', module: 'copyParts', takes: 'withParts' },
  // One folder and the ad sheet (C9-11, ADR 0259 point 9), shared by Hand off, Ads, a fact and the Trash.
  { row: "An ad sheet, written and read chunk (gzip, on demand)", module: 'adSheet', takes: 'withNews' },
  { row: "What went out, to whom and when chunk (gzip, on demand)", module: 'handOver', takes: 'withHandOver' },
  { row: "The pages as they go out chunk (gzip, on demand)", module: 'outPages', takes: 'outGroups' },
  { row: "The words of what goes out chunk (gzip, on demand)", module: 'folderWords', takes: 'momentIn' },
  { row: "The files of one folder chunk (gzip, on demand)", module: 'outFiles', takes: 'pagesHtml' },
  { row: "A file of rows, read chunk (gzip, on demand)", module: 'csvRead', takes: 'csvRows' },
  { row: "The items of one folder chunk (gzip, on demand)", module: 'folderItems', takes: 'withPages', home: 'packs' },
  { row: "Which part is which in two languages chunk (gzip, on demand)", module: 'levelRows', takes: 'levelRows' },
  // What an answer covers and whose stand (C9-5), shared by the page's parts, the pages sent and
  // what comes home from them; and the deliverables' words in each language, which a page sent has too.
  // Every place a word stands in a project (C10-6), read by its view and by the act that writes there.
  { row: 'Every place a word stands, and a number with its noun chunk (gzip, on demand)', module: 'projectPlaces', takes: 'finderFor' },
  { row: 'What an answer covers chunk (gzip, on demand)', module: 'answers', takes: 'answersBySection' },
  // What waits, for whom, and what moved (C9-7), worked out for every surface that shows it.
  { row: 'What waits, and for whom chunk (gzip, on demand)', module: 'catchUp', takes: 'changedSince' },
  // The sheet somebody posts from (C10-7): core's page and what its script does, and the parts every
  // sheet has; the packs' and the studio's own files of the name are chunks on the first row too.
  { row: 'The sheet somebody posts from chunk (gzip, on demand)', module: 'postingSheet', takes: 'postingSheetHtml' },
  { row: 'What the sheet to post from does chunk (gzip, on demand)', module: 'postingSheetPage', takes: 'runPostingSheet' },
  // What an open page on a link does to stay the writer's own (C10-8), for the sheet and the posts to
  // approve; and what a stage is, which an answer moves.
  { row: 'What an open page on a link does chunk (gzip, on demand)', module: 'sheetFollow', takes: 'followSheet' },
  { row: 'What a stage is, and what rests on a yes chunk (gzip, on demand)', module: 'episodes', takes: 'chosenStage' },
  // Which of a document's materials is its picture, and how a page that is sent has one (C10-10).
  { row: "Whose picture stands where chunk (gzip, on demand)", module: 'pictures', takes: 'setPicture' },
  { row: "The pictures on a page that is sent chunk (gzip, on demand)", module: 'sheetPictures', takes: 'pictureHtml' },
  { row: "A sheet's page chunk (gzip, on demand)", module: 'sheetPage', takes: 'sheetPage' },
  { row: 'What a sent page may hold chunk (gzip, on demand)', module: 'handoffPage', takes: 'parseCreatePageResponse' },
  { row: "The deliverables' words chunk (gzip, on demand)", module: 'publishChrome', takes: 'publishChromeFor', home: 'packs' },
  // The script as text, fetched with the first export (ADR 0143).
  { row: 'Text exports chunk (gzip, on demand)', module: 'textExports', takes: 'exportDocument' },
  { row: 'Words changed in place chunk (gzip, on demand)', module: 'editsInPlace', takes: 'replaceAll' },
  { row: "A quote's translations chunk (gzip, on demand)", module: 'quoteTranslations', takes: 'attestedWords' },
  { row: 'Where a quote stands chunk (gzip, on demand)', module: 'quotePlace', takes: 'quotePlace' },
  { row: 'What lines rest on chunk (gzip, on demand)', module: 'sourcesOfLines', takes: 'restsOn' },
  // Every place a name is written (VD-2), fetched with the name's page.
  { row: "A name's places chunk (gzip, on demand)", module: 'termPlaces', takes: 'termPlaces' },
  // The archive and its first page, fetched when “Make the folder” is pressed (ADR 0027).
  { row: 'The folder a hand-off writes chunk (gzip, on demand)', module: 'publishArchive', takes: 'publishArchive' },
  { row: 'Kinds of source chunk (gzip, on demand)', module: 'materialKinds', takes: 'MATERIAL_KINDS', home: 'packs' },
  { row: "The rehearsal's clock chunk (gzip, on demand)", module: 'rehearsal', takes: 'dayOf' },
  // Which Arabic a passage is in (VD-18): what the checks ask of each passage, fetched when they run
  // over a script that says so of one; and what a file says of it, fetched with the files.
  { row: 'What the checks ask of each passage chunk (gzip, on demand)', module: 'passageChecks', takes: 'asEachPassageAsks' },
  { row: 'Which Arabic a passage is in chunk (gzip, on demand)', module: 'passageVariety', takes: 'inItsVariety' },
  // A film's table and its rows (C10-5), which the prompter reads for the words to say.
  { row: 'A table on the page, its rows chunk (gzip, on demand)', module: 'tableRows', takes: 'tableRows' },
  // Who says a shot's words, on a row of either shot list (VD-13, C10-5).
  { row: 'Who speaks a line chunk (gzip, on demand)', module: 'speakers', takes: 'speakerName' },
  // How a word is looked for in the stem list, fetched with it.
  { row: 'Arabic words against the stem list chunk (gzip, on demand)', module: 'arabicSpelling', takes: 'stemLexicon' },
  // Where a phrase is said (VD-16), which a motif's uses and a prep sheet's search share (VD-20).
  { row: 'Where a phrase is said chunk (gzip, on demand)', module: 'motifs', takes: 'phraseFinder' },
  // How numbers go out (VD-19), fetched with the prompter, Preview and the files.
  { row: 'How numbers go out chunk (gzip, on demand)', module: 'shownNumerals', takes: 'inShownNumerals' },
  // The checks themselves, fetched when they run (Review writing, and Packaging's own rows): what a
  // finding's place and its fix need stays at the start (`findingPlace.ts`).
  { row: 'The checks chunk (gzip, on demand)', module: 'checks', takes: 'runChecks' },
  // The job's own findings (ADR 0193), fetched when the checks run and when a lane section is
  // selected; it made room at the start for VD-18.
  { row: "The job's own findings chunk (gzip, on demand)", module: 'jobFindings', takes: 'findJobObservations' },
  // A brief's field names and set answers in the writing's language (ADR 0243 §2), which the
  // hand-off and the prep sheet share.
  // A table as a file, which the Calendar's and the hand-off's share (C10-2, ADR 0258).
  { row: 'A table as a file chunk (gzip, on demand)', module: 'csv', takes: 'toCsv' },
  // What is said in the language a file or an email is read in (ADR 0243 §6): a name cut to go anywhere, a
  // count and a language's name, and a writer's words inside a sentence of ours.
  { row: 'Names of files chunk (gzip, on demand)', module: 'fileNames', takes: 'fileNamed' },
  { row: "Counts and languages' names chunk (gzip, on demand)", module: 'listWords', takes: 'counted' },
  { row: "The writer's words in a sentence chunk (gzip, on demand)", module: 'deliveredWords', takes: 'beside' },
  { row: "A brief's words in the writing's language chunk (gzip, on demand)", module: 'briefWords', takes: 'briefFieldsIn', home: 'packs' },
  // Facts, their places and who owes a line (C9-6); several pages, and things to approve, on one link.
  { row: 'Facts, as a project keeps them chunk (gzip, on demand)', module: 'projectFacts', takes: 'sayFact' },
  { row: 'Every place a fact stands chunk (gzip, on demand)', module: 'factPlaces', takes: 'factsOnPage' },
  { row: 'Which pieces owe a line chunk (gzip, on demand)', module: 'owes', takes: 'piecesOwing' },
  // Apart from those, which read the checks: the Campaign's tutorial ticks a line and opens no page.
  { row: 'Which kinds of piece owe a line, as they were ticked chunk (gzip, on demand)', module: 'owed', takes: 'setOwing' },
  { row: 'Several pages on one link chunk (gzip, on demand)', module: 'pagesTogether', takes: 'pagesTogetherHtml' },
  { row: 'The page of things to approve chunk (gzip, on demand)', module: 'approvalSheet', takes: 'approvalSheetHtml' },
]

/** The phone studio's styles, each the stylesheet of one of its chunks, on the family's row. */
const PHONE_CSS: readonly { glob: string; source: string }[] = [
  { glob: 'dist/assets/phone-*.css', source: 'apps/studio/src/shared/phone/phone.css' },
  { glob: 'dist/assets/PhoneLibrary-*.css', source: 'apps/studio/src/pages/library/phoneLibrary.css' },
  { glob: 'dist/assets/phoneMenu-*.css', source: 'apps/studio/src/pages/phone/phoneMenu.css' },
  { glob: 'dist/assets/editorScreens-*.css', source: 'apps/studio/src/pages/phone/editorScreens.css' },
  { glob: 'dist/assets/PhoneDeliverables-*.css', source: 'apps/studio/src/pages/editor/deliverables/phoneDeliverables.css' },
  { glob: 'dist/assets/documentScreen-*.css', source: 'apps/studio/src/pages/phone/documentScreen.css' },
  { glob: 'dist/assets/commentsSheet-*.css', source: 'apps/studio/src/pages/phone/commentsSheet.css' },
  { glob: 'dist/assets/keyboardSheets-*.css', source: 'apps/studio/src/pages/phone/keyboardSheets.css' },
  { glob: 'dist/assets/OutlineSheet-*.css', source: 'apps/studio/src/pages/editor/outlineSheet.css' },
  { glob: 'dist/assets/PhonePackaging-*.css', source: 'apps/studio/src/pages/editor/packaging/phonePackaging.css' },
  { glob: 'dist/assets/PhonePublish-*.css', source: 'apps/studio/src/pages/editor/publish/phonePublish.css' },
  // Shared by every phone view built on `InstrumentScreen` (P3A, P3B, P3C, P3D): merged into
  // the Deliverables chunk while that was the only caller, split into its own chunk once a
  // SECOND lazy view (PhonePackaging) reached it from a different async boundary.
  { glob: 'dist/assets/phoneInstrument-*.css', source: 'apps/studio/src/pages/editor/deliverables/phoneDeliverables.css' },
  { glob: 'dist/assets/propertiesSheet-*.css', source: 'apps/studio/src/pages/phone/propertiesSheet.css' },
  { glob: 'dist/assets/reviewSheet-*.css', source: 'apps/studio/src/pages/phone/reviewSheet.css' },
  { glob: 'dist/assets/PhoneMaterials-*.css', source: 'apps/studio/src/pages/editor/materials/phoneMaterials.css' },
  { glob: 'dist/assets/PhoneTable-*.css', source: 'apps/studio/src/pages/editor/materials/phoneTable.css' },
  { glob: 'dist/assets/fullScreens-*.css', source: 'apps/studio/src/pages/phone/fullScreens.css' },
  { glob: 'dist/assets/FullScreen-*.css', source: 'apps/studio/src/pages/phone/fullScreen.css' },
  { glob: 'dist/assets/phoneReadAloud-*.css', source: 'apps/studio/src/pages/phone/phoneReadAloud.css' },
  { glob: 'dist/assets/historyAndCuts-*.css', source: 'apps/studio/src/pages/phone/historyAndCuts.css' },
]

const PHONE_FAMILY_ROW = 'Phone studio, all on-demand chunks (gzip)'

/** What `all JS a writer loads` is allowed to name — the chunks loaded before any choice. */
const ALWAYS_LOADED_GLOBS = [
  'dist/assets/index-*.js',
  'dist/assets/EditorPage-*.js',
  'dist/assets/workbox-window*.js',
  // `keymap-*.js` stood here from T1-3b (ADR 0235) to S-10: `@/shared/canvas/keymap.ts` was
  // imported by EditorPage's chunk and by the co-writing guest's, so the bundler gave it a
  // chunk of its own. S-10 removed the guest, and it folds back into EditorPage's chunk.
  // Every ProseMirror package, in one chunk of its own name (S-6a, `vite.config.ts`): the
  // editor loads it, so every writer who opens a document downloads it. Before S-6a it was
  // folded inside `keymap-*.js`; the shared projects' door uses it too, and it now arrives
  // as its own file rather than as a chunk the entry row's `index-*` glob would count.
  'dist/assets/prosemirror-*.js',
  // What a role keeps a person from (ADR 0236 §1.8): the editor's controls and the phone's shared
  // ones both take it, so the bundler gives it a file of its own.
  'dist/assets/projectLimit-*.js',
]

/** Comments can hold example imports; the bundler does not read them and neither do we. */
function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"`])\/\/.*$/gm, '$1')
}

function resolveSpecifier(specifier: string, fromFile: string): string | null {
  if (specifier.endsWith('.css')) return null
  let base: string
  if (specifier.startsWith('@katib/')) {
    // `@katib/packs/campaign` is a module of the package, and `@katib/packs` its index.
    const [name, module = 'index'] = specifier.slice('@katib/'.length).split('/')
    base = join(REPO_ROOT, 'packages', name!, 'src', module)
  } else if (specifier.startsWith('@/')) {
    base = join(STUDIO_ROOT, 'src', specifier.slice(2))
  } else if (specifier.startsWith('.')) {
    base = resolve(dirname(fromFile), specifier)
  } else {
    return null // a package from node_modules — never one of our surfaces
  }
  for (const candidate of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx')]) {
    if (existsSync(candidate) && !candidate.endsWith('/')) {
      try {
        if (readFileSync(candidate).length >= 0 && /\.(ts|tsx)$/.test(candidate)) return candidate
      } catch {
        // a directory, not a file — keep looking
      }
    }
  }
  return null
}

const STATIC_FROM = /(?:^|[\s;}])(?:import|export)\s+([\s\S]*?)\s*from\s*['"]([^'"]+)['"]/g

/**
 * Does this import clause bind anything that survives to runtime?
 *
 * `import { type EditorCommandBridge } from '@/pages/editor/EditorPage'` binds a type and
 * nothing else, so TypeScript erases the whole statement and the bundler never sees it —
 * counting it as a static edge would report the editor as living in the startup chunk when
 * it does not. A default or namespace binding, or one plain named specifier, is real.
 */
function clauseHasValueBinding(clause: string): boolean {
  const trimmed = clause.trim()
  if (trimmed.startsWith('type ') || trimmed === 'type') return false
  const braced = trimmed.match(/^\{([\s\S]*)\}$/)
  if (!braced) return true
  return braced[1]!
    .split(',')
    .map((specifier) => specifier.trim())
    .filter((specifier) => specifier.length > 0)
    .some((specifier) => !specifier.startsWith('type '))
}
const SIDE_EFFECT = /(?:^|[\s;}])import\s*['"]([^'"]+)['"]/g
const DYNAMIC = /import\(\s*['"]([^'"]+)['"]\s*\)/g

interface Walk {
  staticFiles: Set<string>
  dynamicTargets: Set<string>
}

/** Follow static imports from these roots, stopping at every `import()`, as a bundler does. */
function walkStaticGraph(roots: readonly string[]): Walk {
  const staticFiles = new Set<string>()
  const dynamicTargets = new Set<string>()
  const queue = [...roots]
  while (queue.length > 0) {
    const file = queue.pop()
    if (!file || staticFiles.has(file)) continue
    staticFiles.add(file)
    const source = stripComments(readFileSync(file, 'utf8'))
    for (const match of source.matchAll(DYNAMIC)) {
      const target = resolveSpecifier(match[1]!, file)
      if (target) dynamicTargets.add(target)
    }
    for (const match of source.matchAll(STATIC_FROM)) {
      if (!clauseHasValueBinding(match[1]!)) continue
      const target = resolveSpecifier(match[2]!, file)
      if (target) queue.push(target)
    }
    for (const match of source.matchAll(SIDE_EFFECT)) {
      const target = resolveSpecifier(match[1]!, file)
      if (target) queue.push(target)
    }
  }
  return { staticFiles, dynamicTargets }
}

/**
 * Every `import()` target a writer can reach: those the startup graph names, and those each of
 * them names in turn, since an on-demand module may load another (PH-0's `invitationOpen.ts`,
 * loaded by the on-demand account client).
 */
function onDemandTargets(walk: Walk): Set<string> {
  const found = new Set(walk.dynamicTargets)
  const queue = [...walk.dynamicTargets]
  while (queue.length > 0) {
    for (const target of walkStaticGraph([queue.pop()!]).dynamicTargets) {
      if (found.has(target)) continue
      found.add(target)
      queue.push(target)
    }
  }
  return found
}

describe('the startup path holds only what a writer needs before choosing anything', () => {
  const entryWalk = walkStaticGraph([ENTRY])
  const loadedWalk = walkStaticGraph(ALWAYS_LOADED_ROOTS)
  const reachable = onDemandTargets(loadedWalk)
  const budget = JSON.parse(readFileSync(join(STUDIO_ROOT, '.size-limit.json'), 'utf8')) as {
    name: string
    path: string | string[]
    limit: string
  }[]

  it('the walk finds the app it is meant to be walking', () => {
    // A resolver that silently resolved nothing would pass every other check here.
    expect(entryWalk.staticFiles.has(join(STUDIO_ROOT, 'src/app/AppShell.tsx'))).toBe(true)
    expect(entryWalk.staticFiles.has(join(REPO_ROOT, 'packages/core/src/index.ts'))).toBe(true)
    expect(entryWalk.staticFiles.size).toBeGreaterThan(50)
    // And the editor really is a root of its own, reaching what only it reaches.
    expect(loadedWalk.staticFiles.has(join(STUDIO_ROOT, 'src/pages/editor/InspectorTab.tsx'))).toBe(true)
    expect(entryWalk.staticFiles.has(join(STUDIO_ROOT, 'src/pages/editor/InspectorTab.tsx'))).toBe(false)
  })

  for (const { surface, module } of ON_DEMAND) {
    it(`${surface} is fetched when a writer opens it, not before`, () => {
      const file = join(REPO_ROOT, module)
      expect(existsSync(file), `${module} is in the on-demand table but not on disk`).toBe(true)
      // The editor is itself one of the always-loaded roots, so it answers to the entry.
      const walk = file === ALWAYS_LOADED_ROOTS[1] ? entryWalk : loadedWalk
      expect(
        walk.staticFiles.has(file),
        `${module} is reachable by plain static imports from the startup path, so the bundler folds ${surface} back into a chunk every writer downloads and its budget row measures nothing. Import it with import() — or, if it truly belongs at startup now, remove its row from this table and from .size-limit.json and say why in an ADR.`,
      ).toBe(false)
      expect(
        reachable.has(file),
        `${module} is in the on-demand table but no import() names it, so no chunk is built for it`,
      ).toBe(true)
    })
  }

  it('every on-demand surface has a budget row of its own', () => {
    for (const { surface, row } of ON_DEMAND) {
      if (!row) continue
      expect(
        budget.some((entry) => entry.name === row),
        `${surface} has no row named “${row}” in .size-limit.json — an excluded chunk is still a watched chunk (ADR 0143)`,
      ).toBe(true)
    }
  })

  it('“all JS a writer loads” names only the chunks loaded before any choice', () => {
    const row = budget.find((entry) => entry.name === 'all JS a writer loads (gzip)')
    expect(row, 'the always-loaded row is gone from .size-limit.json').toBeDefined()
    expect(
      [...(Array.isArray(row?.path) ? row.path : [row?.path])].sort(),
      'a chunk was added to the always-loaded row — a surface a writer opens belongs in a row of its own, and one that really does load at startup belongs in this list AND in this test',
    ).toEqual([...ALWAYS_LOADED_GLOBS].sort())
  })

  it('nothing escapes measurement: one row sums every chunk', () => {
    const total = budget.find((entry) => entry.name === 'every JS chunk (gzip)')
    const paths = Array.isArray(total?.path) ? total.path : [total?.path]
    expect(paths[0], 'the total row must sum every built chunk').toBe('dist/assets/*.js')
    // What it leaves out is measured elsewhere, glob for glob, so nothing it excludes goes
    // unmeasured: the shared projects' on-demand chunks, summed on the family's row (S-6a,
    // ADR 0129's 2026-09-05 addendum; `sharedProjectsBudget.test.ts` pins each glob to its
    // module), and a surface of this table on its own row (the comment card and box, the
    // Comments tab and Find and replace, C-4; the project views and the import area, SX-1;
    // ADR 0129), which the checks above pin.
    const family = budget.find((entry) => entry.name === 'Shared projects, all on-demand chunks (gzip)')
    const ownRows = [...ON_DEMAND, ...PH1_CHUNKS, ...CORE_CHUNKS].map(({ row }) => budget.find((entry) => entry.name === row))
    const phone = budget.find((entry) => entry.name === PHONE_FAMILY_ROW)
    const measured = [family, phone, ...ownRows].flatMap((entry) => (Array.isArray(entry?.path) ? entry.path : [entry?.path]))
    for (const excluded of paths.slice(1)) {
      expect(String(excluded).startsWith('!'), `${String(excluded)} is not an exclusion`).toBe(true)
      expect(measured, `${String(excluded)} is left out of the total and measured nowhere`).toContain(String(excluded).slice(1))
    }
    // And the styles: `every CSS file` leaves out only the phone studio's, which its family's
    // row sums (PH-1), and a late type's, which have a row of their own (P-1c, ADR 0238).
    const css = budget.find((entry) => entry.name === 'every CSS file (gzip)')
    const cssPaths = Array.isArray(css?.path) ? css.path : [css?.path]
    expect(cssPaths[0], 'the CSS total must sum every built stylesheet').toBe('dist/assets/*.css')
    const lateStyles = ['What comes along into a copy, asked, styles (gzip, on demand)', "An episode's chapters, styles (gzip, on demand)", 'An inbox, and a message on its phone, styles (gzip, on demand)', 'Another page of the kind beside the open one, styles (gzip, on demand)', 'A line under a part of the page, styles (gzip, on demand)', 'What a page that is sent adds, styles (gzip, on demand)', "A sent page's day, hour and names, styles (gzip, on demand)", 'A spreadsheet in Materials, styles (gzip, on demand)', "A client's recording, styles (gzip, on demand)", 'A transcript with its recording, styles (gzip, on demand)', 'What a page of jokes and a set both do, styles (gzip, on demand)', 'What a gig and a set both draw, styles (gzip, on demand)', 'The parts of a set, styles (gzip, on demand)', 'Rows moved by their handle, styles (gzip, on demand)', 'One line or one name at a time, styles (gzip, on demand)', 'The month, styles (gzip, on demand)', 'The days on a phone, styles (gzip, on demand)', 'All the writing beside a page, styles (gzip, on demand)', 'The field that searches it, styles (gzip, on demand)', 'Several notes chosen, styles (gzip, on demand)', "Catch up's list, styles (gzip, on demand)", "Whom a comment asks, and the answers' notes, styles (gzip, on demand)", 'A day, in the words of a project, styles (gzip, on demand)', 'Send a page, styles (gzip, on demand)', "Answers' styles (gzip, on demand)", "What types' views share, styles (gzip, on demand)", "The podcast's styles (gzip, on demand)", 'The pane a type shows its own things in, styles (gzip, on demand)', 'A post as its feed draws it, styles (gzip, on demand)', "A post's slides, shots and stories on the page, styles (gzip, on demand)", "A guest in an episode's rows, styles (gzip, on demand)", "The guest's sheet, styles (gzip, on demand)", "The run of show's styles (gzip, on demand)", "A count's styles (gzip, on demand)", 'A count beside the writing, styles (gzip, on demand)', 'A post among others, styles (gzip, on demand)', "The bios of a Campaign's accounts, styles (gzip, on demand)", 'What a post and an account are drawn with, styles (gzip, on demand)', "A post's picture, styles (gzip, on demand)", "The Notebook's styles (gzip, on demand)", "The Notebook's bar, styles (gzip, on demand)", 'A post written in the Notebook, styles (gzip, on demand)', 'Facts, styles (gzip, on demand)', 'Must say, styles (gzip, on demand)', 'Two pages side by side, styles (gzip, on demand)', 'The filter over a long tree, styles (gzip, on demand)', 'A page that went out, styles (gzip, on demand)', 'Words with a last day, styles (gzip, on demand)', 'Places in a list, styles (gzip, on demand)']
    const styles = budget.filter(({ name }) => lateStyles.includes(name))
    expect(styles.map(({ limit }) => Boolean(limit))).toEqual(lateStyles.map(() => true))
    const phonePaths = [...(Array.isArray(phone?.path) ? phone.path : [phone?.path]), ...styles.map(({ path }) => path)]
    for (const excluded of cssPaths.slice(1)) {
      expect(String(excluded).startsWith('!'), `${String(excluded)} is not an exclusion`).toBe(true)
      expect(phonePaths, `${String(excluded)} is left out of the CSS total and measured nowhere`).toContain(String(excluded).slice(1))
    }
  })

  it('each chunk the phone and the tablet made has a row of its own, measuring a chunk named after a real module, fetched only when used (PH-1)', () => {
    const every = budget.find((entry) => entry.name === 'every JS chunk (gzip)')?.path ?? []
    const writerLoads = budget.find((entry) => entry.name === 'all JS a writer loads (gzip)')?.path ?? []
    for (const chunk of PH1_CHUNKS) {
      const entry = budget.find((row) => row.name === chunk.row)
      expect(entry, `${chunk.row} is a row`).toBeDefined()
      expect(entry!.path).toBe(chunk.glob)
      expect(entry!.limit, `${chunk.row} has a limit — excluded is not unwatched`).toBeDefined()
      const file = join(REPO_ROOT, chunk.module)
      expect(existsSync(file), `${chunk.module} is the module ${chunk.glob} is named after`).toBe(true)
      expect(readFileSync(join(REPO_ROOT, chunk.importer), 'utf8'), `${chunk.importer} reaches ${chunk.module}`).toContain(chunk.reach)
      expect(loadedWalk.staticFiles.has(file), `${chunk.module} is reachable by plain static imports from the startup path`).toBe(false)
      expect(every, `${chunk.glob} is left out of the total`).toContain(`!${chunk.glob}`)
      expect(writerLoads, `${chunk.glob} is on demand`).not.toContain(chunk.glob)
    }
  })

  it.each(CORE_CHUNKS)('$row is a module of core’s, loaded with the first who takes from it (VD-5, VD-6, ADR 0257)', ({ row: name, module, takes, home = 'core' }) => {
    // A chunk of core's own, shared by several on-demand parts. The walk above follows core's index
    // whole, so what is pinned is that no file of the studio's on the startup path takes one of its
    // functions.
    const glob = `dist/assets/${module}-*.js`
    const row = budget.find((entry) => entry.name === name)
    expect(row?.path).toBe(glob)
    expect(row?.limit).toBeDefined()
    expect(budget.find((entry) => entry.name === 'every JS chunk (gzip)')?.path).toContain(`!${glob}`)
    const acts = [...readFileSync(join(REPO_ROOT, `packages/${home}/src/${module}.ts`), 'utf8').matchAll(/^export (?:const|(?:async )?function) (\w+)/gm)].map((match) => match[1]!)
    expect(acts).toContain(takes)
    const taken = new RegExp(`^import \\{[^}]*\\b(?:${acts.join('|')})\\b[^}]*\\} from '@katib/${home}'`, 'm')
    const atStart = [...loadedWalk.staticFiles].filter((file) => file.includes('/apps/studio/src/') && taken.test(readFileSync(file, 'utf8')))
    expect(atStart).toEqual([])
  })

  it("the phone studio's chunks and their styles are summed on one row, and none is loaded at the start (PH-1)", () => {
    const phone = budget.find((entry) => entry.name === PHONE_FAMILY_ROW)
    expect(phone?.limit).toBeDefined()
    const globs = [...PH1_CHUNKS.filter((chunk) => chunk.phone).map((chunk) => chunk.glob), ...PHONE_CSS.map((sheet) => sheet.glob)]
    // A sum, so its order does not matter.
    expect([...(Array.isArray(phone?.path) ? phone.path : [phone?.path])].sort()).toEqual([...globs].sort())
    const cssAtStart = budget.find((entry) => entry.name === 'CSS a writer loads (gzip)')?.path ?? []
    for (const sheet of PHONE_CSS) {
      expect(existsSync(join(REPO_ROOT, sheet.source)), `${sheet.source} is the stylesheet ${sheet.glob} carries`).toBe(true)
      expect(cssAtStart, `${sheet.glob} is on demand`).not.toContain(sheet.glob)
    }
  })

  it('the on-demand table and the app agree on where the studio root is', () => {
    expect(relative(REPO_ROOT, ENTRY)).toBe('apps/studio/src/main.tsx')
  })
})
