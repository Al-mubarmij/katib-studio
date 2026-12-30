/**
 * THE HELP PAGES — what the studio knows about itself, in plain words (N6, ADR 0034;
 * Feature Register `FR-U229`).
 *
 * WHY THIS FILE EXISTS AT ALL. Until now the studio taught itself entirely through
 * sentences printed permanently beside the thing they describe: the interaction pass
 * counted **60+ distinct hardcoded instructional sentences**, ~18 of them in Packaging
 * alone, and found the fault precisely — each one is well written and sourced, but a
 * returning writer re-reads paragraphs of citation-backed footnotes every time they
 * open the view, and not one of them is collapsible, dismissible or seen-it-hide-it-able
 * (`reference/interaction-qa-2026-08-17.md` finding 5). A footnote is not wrong; being
 * the ENTIRE teaching system, with nothing behind it, is.
 *
 * WHAT IS TAKEN FROM WHERE, AND WHAT IS REFUSED (Task 5's four cited examples):
 *  · **VS Code's reopenable reference page** — a real page, reachable any time from
 *    Help, not a popup that fires once and is gone. That is this file.
 *  · **Scrivener's interactive tutorial project** — a real project that teaches by
 *    being used. That is `packages/packs/src/tutorialProject.ts`, and it is the other
 *    half of this phase.
 *  · **NN/g's empty-state rule** — a blank container must say what will appear there
 *    and offer the one action that fills it, and then get out of the way once real
 *    content exists. That is what the views kept, inside their own `length === 0`
 *    branches, when their explanatory paragraphs moved here.
 *  · **A guided modal tour is REFUSED.** ADR 0003 argues against exactly that ceremony,
 *    and Task 5 says the same in its own words: for a local-first, non-modal studio the
 *    combination that fits is the sample project plus the reopenable page, not a tour
 *    widget with a Next button.
 *
 * THE RULE THIS FILE FOLLOWS. **Where the subject is pack DATA, the page reads the
 * pack.** The caption norms, the destination's limits, the deliverable nodes and the
 * screen-note conventions are all declared in `@katib/packs` and are already what the
 * views render — so Help renders the same fields rather than a second copy of the same
 * sentences. A prose copy would drift the first time a pack changed, and drift is the
 * exact failure N3 had to write a compiler-backed test to stop.
 */
import { findSearchSpans, plansLengths, repurposeTargetsFor, sourceRoleLabelFor, statesAPace } from '@katib/core'
import { LIMITS_ON_USE } from '@katib/core/sharedProject/limits'
import {
  LONG_VIDEO_DELIVERABLES_PROFILE,
  YOUTUBE_PACKAGING_PROFILE,
  arrivedTypes,
  listOfferedFormats,
  type HelpBlock,
  type HelpPage,
} from '@katib/packs'

/* ---- what a page says; its shape is `@katib/packs`' (`helpPage.ts`) ------------ */

export type { HelpBlock, HelpPage } from '@katib/packs'

/** Every word on a page, for searching. */
export function pageText(page: HelpPage): string {
  const parts: string[] = [page.title, page.summary, ...(page.keywords ?? [])]
  for (const block of page.blocks) {
    if (block.kind === 'para') parts.push(block.text, block.phone ?? '')
    else if (block.kind === 'source') parts.push(block.text)
    else if (block.kind === 'list') parts.push(...block.items)
    else for (const item of block.items) parts.push(item.term, item.note, item.phone?.term ?? '', item.phone?.note ?? '')
  }
  return parts.join('\n')
}

/**
 * Search the pages. It uses the studio's OWN matcher (`findSearchSpans`), which folds
 * Alef variants, Arabic diacritics, Arabic/Persian/Western digits and bidi controls —
 * so a writer who types Arabic into this box gets the same Arabic-correct matching
 * that Find/Replace and the concordance give them, rather than a naive `includes`.
 */
export function searchHelpPages(pages: readonly HelpPage[], query: string): HelpPage[] {
  const trimmed = query.trim()
  if (!trimmed) return [...pages]
  return pages.filter((page) => findSearchSpans(pageText(page), trimmed, { limit: 1 }).length > 0)
}

/* ---- the pages ------------------------------------------------------------- */

const GETTING_STARTED: HelpPage = {
  id: 'getting-started',
  title: 'Getting started',
  summary: 'What this studio is, and the shortest way to your first minute of writing.',
  section: 'Start here',
  keywords: ['new', 'first', 'begin', 'tutorial', 'learn'],
  blocks: [
    {
      kind: 'para',
      text: 'Katib Studio is a writing studio for English and Arabic. Signed in, your projects are kept on your account and open wherever you sign in; without an account they stay in this browser, on this computer. You write one continuous page, and the studio derives what the rest of the job needs from that page rather than asking you to type it again somewhere else.',
      phone:
        'Katib Studio is a writing studio for English and Arabic. Signed in, your projects are kept on your account and open wherever you sign in; without an account they stay in this browser, on this phone. You write one continuous page, and the studio derives what the rest of the job needs from that page rather than asking you to type it again somewhere else.',
    },
    {
      kind: 'para',
      text: 'You start a project of a project type: a YouTube video, a Campaign or a Podcast. The shortest way in: New project > YouTube video > Create. The project opens with a Script already in it and the caret already in the first line, so you can start writing before you learn anything at all. Everything else in this Help is here for when you reach for it, and where a page speaks of a script, a video or a shoot, it is describing the YouTube video. A podcast has two pages of its own here.',
      phone:
        'You start a project of a project type: a YouTube video, a Campaign or a Podcast. The shortest way in: the + button in the Library, then New project…, then Create. The project opens with a Script already in it; tap the Script and you can start writing before you learn anything at all. Everything else in this Help is here for when you reach for it, and where a page speaks of a script, a video or a shoot, it is describing the YouTube video. A podcast has two pages of its own here.',
    },
    {
      kind: 'para',
      text: 'To learn from one that is finished, use Help > Open the YouTube video tutorial project, or Open the Campaign tutorial project. The first is one script with every mark on it. The second is a coffee company in the week before it opens in Riyadh, in Arabic and English, with a few things left for you to mend. Each makes an ordinary project, yours to change or delete.',
      phone:
        'To learn from one that is finished, use More in the Library, then Open the YouTube video tutorial project, or Open the Campaign tutorial project. The first is one script with every mark on it. The second is a coffee company in the week before it opens in Riyadh, in Arabic and English, with a few things left for you to mend. Each makes an ordinary project, yours to change or delete.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Saving',
          note: 'Signed in, a project saves each change as you make it, and Save stays greyed. Without an account you save: ⌘S, or File > Save, for every document with changes. While you have unsaved work a crash backup is kept in the background, and reopening offers it back — see “Saving, history and backups”.',
          phone: {
            term: 'A phone saves as it changes',
            note: 'It saves two seconds after you stop typing, and at once when you lock the phone or switch to another app.',
          },
        },
        {
          term: 'Signing in',
          note: 'An account keeps your projects and lets you share them. Without one the studio works the same, in this browser alone.',
        },
        {
          term: 'Nothing is a form',
          note: 'No field anywhere is required, nothing is scored, and nothing refuses a keystroke. Where the studio shows a number it says what counted it.',
        },
        {
          term: 'Everything is one keystroke away',
          note: '⌘K opens the command palette, which lists everything the studio can do and runs it.',
          phone: {
            term: 'The command palette',
            note: 'More > Command palette, in the Library or on a document, lists everything the studio can do and runs it.',
          },
        },
        {
          term: 'Ink, by default',
          note: 'The studio opens in Ink, its dark palette. Switch to Paper, the light one, or System, which follows this computer, in Preferences (⌘,) under Appearance.',
          phone: {
            note: 'The studio opens in Ink, its dark palette. Switch to Paper, the light one, or System, which follows this phone, in Preferences under Appearance.',
          },
        },
        {
          term: 'Computer, tablet and phone',
          note: 'Katib Studio works on a computer, a tablet and a phone. On a phone it shows one screen at a time, with Back to return, and its panels open from the bottom of the screen.',
        },
      ],
    },
  ],
}

const PROJECT_TREE: HelpPage = {
  id: 'project-tree',
  title: 'The project tree',
  summary: 'The list down the left is how you move around a project.',
  section: 'Start here',
  keywords: ['navigator', 'sidebar', 'binder', 'dock', 'panel', 'left', 'folder', 'filter', 'Arabic', 'English', 'other language'],
  blocks: [
    {
      kind: 'para',
      text: 'A project is somewhere you open and work inside, not a folder you pick a file out of. The tree down the left is how you move around inside it, and the middle of the screen shows whatever you clicked.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Brief',
          note: 'The few lines the project is decided by. Optional, and never read back to judge the writing.',
        },
        {
          term: 'Documents',
          note: 'Your script, and anything cut from it. Each document opens out into its Sections, Shorts to cut, Cuts and Versions.',
        },
        // ADR 0259 point 12.
        {
          term: 'Folders',
          note: 'File > New folder makes one. Drag a document onto its row, or right-click the document and choose Move to a folder. Remove folder, in the folder’s own menu, keeps the documents.',
          phone: { note: 'Hold a document and choose Move to a folder. Remove folder, in the folder’s own menu, keeps the documents.' },
        },
        {
          term: 'One page in two languages',
          note: 'Other language, in Properties, ties a page or a post to another of its kind or makes a new one. The two are one row in the tree, and AR and EN at its end open each.',
        },
        {
          term: 'Filter',
          note: 'A project with 20 documents or more has a field over the tree. Type part of a name to see only the rows that have it.',
        },
        {
          term: 'Materials',
          note: 'The project’s research, one row per source whichever document it came in from, each marked Used or Unused. Click one to read it at full size, or right-click it to read it beside the script.',
        },
        { term: 'Packaging', note: 'The words around the video: title, description, tags, chapters.' },
        { term: 'Deliverables', note: 'What the edit needs, derived from the script you already wrote.' },
      ],
    },
    {
      kind: 'para',
      text: 'Rows behave in one of two ways, and it is worth knowing which. A row that names a place — a document, Packaging, a deliverable — takes you there. A row that points AT something in the writing — a section, a marked short — jumps to it and pulses it, leaving you where you are. Nothing is ever hidden by going somewhere: the writing stays loaded, so your caret, your find bar and your undo history are exactly where you left them.',
    },
    {
      kind: 'para',
      text: 'Under the tree, Cuts opens as its own section of the dock. It has a chevron that folds it to its header and an × that takes it out; the tree itself has a chevron and no ×, because navigation is not something to lose from inside the dock. Clicking its tree row when it is closed or folded brings it back.',
    },
    {
      kind: 'para',
      text: 'Drag a Section row to reorder the script, or move it with the keyboard from the row itself. Reordering the tree reorders the writing — they are the same thing seen twice, never two lists to keep in step.',
    },
    {
      kind: 'para',
      text: 'Along the bottom of the window, Brief, Packaging and Deliverables are also buttons: press one from wherever you are to go straight there, and press it again to come back to the script. The reading lenses — the Outline, the teleprompter, the preview and the rest — sit beside them the same way, reachable from any view. Materials, Shelf and Properties are separate toggles beside those buttons, one toggle per panel; Findings is not a button of its own, it is a tab inside the Shelf.',
    },
  ],
}

const PIPELINE: HelpPage = {
  id: 'pipeline',
  title: 'From an idea to a hand off',
  summary: 'The five stages a YouTube video project goes through here, and what each one is for.',
  section: 'Start here',
  keywords: ['workflow', 'stages', 'process', 'brief', 'packaging', 'deliverables', 'handoff'],
  blocks: [
    {
      kind: 'para',
      text: 'These five are the YouTube video project type’s stages; another project type has its own. One video project is one video’s job. It holds exactly one Script, plus everything cut from it — shorts, a newsletter version, drafts. A follow-up video is a new project.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: '1 · Brief',
          note: 'Four optional lines: the one idea, who it is for, what they should do, and the angle. An empty brief is a good brief. The one idea pins to the strip along the top so it is in front of you while you write.',
        },
        {
          term: '2 · Script',
          note: 'One continuous page of sections. This is the only thing you actually write; everything after it is derived from it.',
        },
        {
          term: '3 · Packaging',
          note: 'The words a viewer meets before they watch: title candidates, thumbnail text, the description with its chapters, tags. Counted against the destination’s real published limits.',
        },
        {
          term: '4 · Deliverables',
          note: 'What the edit needs — shot list, on-screen text, quote cards, captions, pronunciation, shorts, and a read-only page for your editor. Derived from the script, so they never go stale.',
        },
        {
          term: '5 · Hand off',
          note: 'File > Hand off writes one .zip holding all of the above in a readable folder, for somebody who does not have this studio. Your brief, your research and your comments are held back unless you tick them.',
        },
      ],
    },
    {
      kind: 'para',
      text: 'You are never made to go through them in order, and nothing is gated on anything else. The order is what the job usually does, not what the studio requires.',
    },
  ],
}

const WRITING: HelpPage = {
  id: 'writing',
  title: 'Writing the script',
  summary: 'One continuous page, sections, roles, and a runtime target that never blocks you.',
  section: 'Writing',
  keywords: ['sections', 'canvas', 'editor', 'outline', 'role', 'target', 'words', 'length'],
  blocks: [
    {
      kind: 'para',
      text: 'The script is one page you scroll and type into, broken into sections. There is no second plan to keep in step: the Sections rows in the tree are the script’s own order, so adding a beat is adding a section and moving a row moves the script.',
    },
    {
      kind: 'para',
      text: 'Click anywhere — the gap between two sections, the margin, the empty page under the last paragraph — and the caret lands in the nearest body text. Opening a document puts it at the first character of the first section, so you can start typing without aiming.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'A section’s role',
          note: 'Say what a beat IS — hook, context, payoff, sponsor read — from the format’s own list. Set it in Properties > Inspector; the marker beside the heading is a button back to it.',
        },
        {
          term: 'A runtime target',
          // Where it lives, said here too (F6, C-051): a writer hunting for how long the
          // video should be checked the Brief, then Packaging, then gave up. Both pages
          // now point at this home, and so does the entry above it, which had said where
          // a role lives since N6 while this one did not.
          note: 'Say how many minutes you are aiming at and the studio says how many words that is: minutes × your speaking pace × 0.85. The 15% is a labelled allowance for pauses and breaths. Going over is a sentence, never a block. Set it in Properties > Inspector, under Document — it belongs to the script, not to the brief.',
        },
        {
          term: 'Two clocks',
          note: 'The status bar shows reading time and speaking time side by side, which is what catches a script that reads short and plays long. Both are proxies over your words, counted at a stated pace — set your own in Preferences > General.',
        },
        {
          term: 'How wide the page runs',
          note: 'View > Editor width, or Preferences > Editor: Standard, Wide or Full.',
        },
      ],
    },
    {
      // "A small bar appears over them" named the floating selection bar ADR 0055
      // removed; corrected to the standing routes rather than left stale.
      kind: 'para',
      text: 'Select any words to attach something to them. Add comment, Add on-screen text and Add quote card are on the toolbar and in the Insert menu; Link source passage is on the toolbar and in the Edit menu. Right-click the words for Add comment and Link source passage too. None of them can span two sections, so on a selection that crosses a section break the toolbar and the menus grey them, with one line saying why. Typing @ or / reaches many of the same actions from the keyboard, without leaving the line — see “The ‘@’ and ‘/’ menus”.',
    },
    {
      kind: 'para',
      text: 'Undo is one route for everything: ⌘Z undoes your typing, and it also undoes a packaging edit, a marked short or a removed section — whichever you did last.',
    },
  ],
}

/**
 * THE "@" AND "/" MENUS (ADR 0145 + its addenda). Both triggers read the same one
 * command registry every menu, the toolbar and ⌘K already read — this page
 * documents no new capability, only a fourth and fifth route to ones that already
 * had a menu-bar home.
 */
const INLINE_MENUS: HelpPage = {
  id: 'inline-menus',
  title: 'The "@" and "/" menus',
  summary: 'Type @ or / at the start of a word to reach a source or an action without leaving the keyboard.',
  section: 'Writing',
  keywords: ['at menu', 'slash menu', 'inline command', 'trigger', 'annotate', 'tab', 'notion'],
  blocks: [
    {
      kind: 'para',
      text: 'Type @ at the start of a word in the script and a menu opens right there. It lists your sources — the same list as Edit > Link to source — plus a set of actions: Add comment, Add on-screen text, Add quote card, Add to shot list, Keep as-is (do not translate), Add pronunciation guide, and Add breath mark. Type to filter the list, then press Enter or click a row to run it.',
    },
    {
      kind: 'para',
      text: 'Type / instead and you get a smaller menu: only what you can do right where the caret is — the marks (bold, italic and the rest), the same actions @ offers, Add breath mark and Add Held Beat, and the acts that name the section you are in (add or remove a section, add a take, mark it as a Short, mark a promise). Settings, export and navigation are not here — they stay in their own menus and in the command palette (⌘K).',
    },
    {
      kind: 'para',
      text: 'Select some words first and then type @ or /, and the menu holds your selection instead of replacing it, so the action you pick runs on the words you selected. At a plain caret, Escape leaves the @ or / exactly as typed, as ordinary text — typing the same character again with nothing else typed does the same, so an email address or a fraction like 1/2 still types normally.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'A row that does not apply',
          note: 'stays in the list, greyed, with the reason — “Select the passage in the script this shot covers first.”, for example — the same rule every menu in this studio follows.',
        },
        {
          term: 'Typing the annotation in place',
          note: 'Pick the act first, then write its text. On a comment, on-screen text, a pronunciation guide or a held beat, press Tab instead of Enter: a dim slot opens in the line, you type the annotation’s own text, and Enter adds it. Escape abandons it, and nothing is recorded. On any other row, Tab accepts it, the same as Enter.',
        },
      ],
    },
  ],
}

const RESEARCH: HelpPage = {
  id: 'research',
  title: 'Research and sources',
  summary: 'Keeping sources, reading them beside the script, and saying which lines rest on which.',
  section: 'Writing',
  keywords: [
    'materials', 'sources', 'notes', 'link', 'outline', 'quote', 'used', 'unused',
    'spreadsheet', 'table', 'csv', 'excel', 'filter', 'sort', 'recording', 'voice note', 'transcript', 'play',
  ],
  blocks: [
    {
      kind: 'para',
      text: 'A source lives under Materials: a title, its text and, below it, every place it came from. Every document of the project has all of them. Add one with the + on the Materials row, from a file, from a web address or by pasting its text, or drop files on that row or on the pane. A file is kept as it is, and opens or downloads from the ⋮ beside its title. A web address is kept as a link, and opens in a new tab from the same ⋮. A browser page cannot read another site’s text, so the text is pasted if it is wanted. A source you add opens in the pane beside the manuscript; click its row in the tree to read it at full size.',
    },
    {
      kind: 'para',
      text: 'View > Read beside, or Materials in the status bar, opens one source in a pane beside the manuscript. To change its text, choose Edit from the ⋮ beside its title, and Done when you have finished. When the window is too narrow for the source and the writing side by side, the Navigator steps aside, then Properties; each comes back when there is room again, or from its own button.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'A spreadsheet',
          note: 'A .csv or .xlsx opens as a table. Each column’s name above the table opens its values: tick some to see only their rows, and Clear brings the rest back. Press a heading to sort by it, again to turn the order round, and again for the file’s own. What you see is yours alone, and the file is not changed. Words selected in a cell are linked, marked and inserted like any source’s.',
          phone: { note: 'A .csv or .xlsx opens as a list of its rows. Tap one to read it whole. Filter and sort puts the rows in order, and shows only the ones with the values you tick. What you see is yours alone, and the file is not changed.' },
        },
        {
          term: 'What went live',
          note: 'Copy the words of the live page and add them as a source. With your page open, choose Compare with the page from the ⋮ beside the source’s title. The words that differ are marked, with the approved ones under them. Put in the page takes the live words as your own change.',
        },
        {
          term: 'A recording',
          note: 'A call or a voice note plays on its own page and beside the script: Space or K plays and pauses, and J and L go ten seconds back and forward. Type what was said under Transcript. A time you write in it, such as 14:20, plays from there when you press it, and the line being said is marked. When a line of the script is linked to those words, Properties plays them from the same time.',
          phone: { note: 'A call or a voice note plays from the foot of its page. Tap Transcript to type what was said. A time you write in it, such as 14:20, plays from there when you tap it, and the line being said is marked. When a line of the script is linked to those words, Properties plays them from the same time.' },
        },
      ],
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Linking a section to a source',
          note: 'Edit > Link to source, or the source’s row dragged onto the section, says “this part of the script rests on that source”.',
        },
        {
          term: 'Linking exact words',
          note: 'Select words in the script, start Link source passage, then select the matching words in the source. Both ends survive editing on their own, and Review writing says when one no longer matches. With those words selected, Properties says what they rest on: an interview, a report, or whichever Kind you chose below the source’s text.',
        },
        {
          term: 'Marking what still needs a source',
          note: 'Select the words and choose Markers > Needs a source. The mark stays after them, with its date and a reason if you add one, until you link a source there or remove it. Review writing lists the marks, and Hand off has a table of every linked line and every mark.',
        },
        {
          term: 'Deleting a source for good',
          note: 'Delete for good, in the ⋮ beside its title, takes a source, its file and its links out of every earlier version too, and cannot be undone. Its words on your pages are listed, and stay until you take them out; the earlier versions of those pages keep them. In a shared project only the owner has it.',
        },
        {
          term: 'Putting a source’s words in',
          note: 'Select words in a source and press Insert into the writing, or use a marked passage’s own row. They land at the cursor, or drag them to their place with a mouse. They are an exact quote: Review writing says when they no longer match, and Replace all and the Arabic tools leave them alone. One undo takes back the words and the link.',
        },
        {
          term: 'Used and unused',
          note: 'A source is Used once a section of the writing, or exact words in one, is linked to it, and Unused until then. Its row in the tree says which.',
        },
        {
          term: 'Which sections rest on a source',
          note: 'View > Outline has a Source column: the sources behind each section, or “No source linked”. Its filter shows only the sections linked to a source, or only those with none.',
        },
        {
          term: 'Where a source came from',
          note: 'Under the text is a list of the places the source came from — as many as it rests on. Add another with the button, move one up or down, or take it off. A quote card credits the first of them, and the whole list goes into the exported sources block.',
        },
      ],
    },
  ],
}

const CRAFT: HelpPage = {
  id: 'craft',
  title: 'The craft instruments',
  summary: 'The optional tools you reach for between passes — every one of them pull-only.',
  section: 'Writing',
  keywords: [
    'outline','columns','rhythm','tension','promise','motif','takes','cuts','held beats','silence','keywords','findings','review','comments','saved lines','lens','cue','spark','worry','constraints','obvious',
  ],
  blocks: [
    {
      kind: 'para',
      text: 'None of these runs on its own, judges your writing, or gives it a score. You ask; it answers with a plainly labelled fact, and you decide what that is worth.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Focus (View > Focus lens)',
          note: 'Dims everything except the paragraph your caret is in, and the light moves with you as you type — the same idea as a typewriter or focus-writing mode.',
        },
        {
          term: 'Outline (View > Outline)',
          note: 'Every section as a row of a table: its title, its opening line, its words and the sources behind it. Choose the columns from View > Outline columns, or right-click a column’s name. Drag a name to move its column, or its edge to make the column wider or narrower. Click a name to sort by it; the page keeps its own order. Click a row to go to that section.',
        },
        {
          term: 'Shorts (View > Shorts)',
          note: 'Read only the sections you marked to become a short, in order, each with its own estimated length.',
        },
        {
          // ADR 0233. The lens facts list had no Preview row at all, which is how the
          // video frame stayed the only frame anyone knew about. One row, both frames.
          term: 'Preview (View > Preview)',
          note: 'The piece drawn in the frame its destination gives it. A video script plays through as a mock video with your captions and cards; an ad is drawn as the search result or the feed card it will be, from your first lines, with a line under it saying who chooses what shows.',
        },
        {
          // ADR 0232. One sentence, on the page that already lists the other lenses: what
          // it shows and what you do in it. Which kinds of project offer it is the greyed
          // row's own sentence, not a second line here.
          term: 'Side by side (View > Side by side)',
          note: 'A page and the same page in its other language, section by section. Press in either to write there, and press + where one has no such section to add it. In a campaign it also shows the alternatives you wrote from one brief: pick the one that goes in the hand-off, and write one line about why.',
        },
        {
          term: 'Review writing (View > Review writing)',
          note: 'Checks filler, echoes, clichés, filter words, a weak opening, numbers and names in two spellings, and lists what it found in Findings. A loose link shows there too; a comment whose words were deleted stays in Comments.',
        },
        {
          term: 'Which Arabic (Edit > Arabic)',
          note: 'Says which Arabic a paragraph is in; File > Language says it of the script. A dialect is not checked against standard spelling, and its files name it. Do not check, in Edit, stops every check on a paragraph.',
        },
        {
          term: 'Rhythm (Shelf > Rhythm)',
          note: 'The sentence-length strip, and the format’s own timeline of sections, keywords, promises, motifs, held beats and shorts.',
        },
        {
          term: 'Takes',
          note: 'File a take on a section to keep the current words and rewrite over them. Every take is kept; putting one back is one ⌘Z.',
        },
        {
          term: 'Cuts',
          note: 'A removed section is never destroyed — it goes to the Cuts tray, searchable, and comes back in place.',
        },
        {
          term: 'Held beats',
          note: 'Measured silence you write in deliberately, in seconds, associated with a section. It never claims an inline position, and it is counted into the speaking clock and the chapter times.',
        },
        {
          term: 'Promise',
          note: 'Mark a section as setting something up, and later mark the one that pays it off. The section’s heading then says “Setup”, “Payoff” or both, and clicking it opens Promises in Properties, with the open ones.',
        },
        {
          term: 'Motif',
          note: 'Select a phrase you repeat on purpose and choose Markers > Mark as motif. Properties lists each use, its time and how long after the last. Set how far apart or how many at most, and Review writing lists what breaks it. Echo leaves motifs alone.',
        },
        {
          term: 'Tension / Spine drift',
          note: 'A labelled method drawn as a curve, not a rating. It shows how the shape moves; it does not say whether the shape is good.',
        },
        {
          term: 'Keywords',
          note: 'Tag sections with a keyword — a motif, a point of view, a running argument — then pick it from the Keywords menu to dim everything else and read just that one. While it is picked, the strip at the top states how many sections it reaches — “N of M sections” — beside the menu. The Keywords page in the project tree gathers every keyword in this job with every place that carries it.',
        },
        {
          term: 'Comments',
          note: 'Select words and press Add comment: the card stands beside them in the margin and sticks to them as you edit. Reply under a comment to answer it; Resolve closes the thread and takes the card off the page. The Comments tab of the Properties dock lists every comment, and keeps one whose words were deleted with the words it was left on.',
        },
        {
          term: 'Cue (a directorial note)',
          note: 'A cue — "cue graphic", "cue B-roll" — is not its own mark. Write it as a comment: select the words it belongs to and add a note starting "Cue:" (for example, "Cue: graphic of the timeline"). It reads, resolves and comes loose exactly like any other comment.',
        },
        {
          term: 'Saved lines',
          note: 'Keep a line you like in the craft drawer’s memory; it resurfaces gently later.',
        },
        {
          term: 'Why you started (Craft > Memory)',
          note: 'The note you write at the beginning and read when the draft has wandered. It keeps the date it was first written, and says so if you rewrite it later.',
        },
        {
          term: 'Parked worries (Craft > Memory, Edit > Park a worry)',
          note: 'Put a worry down in one line and keep writing — the shortcut opens the field and takes you straight to it. Tick one when you have dealt with it, or let it go. Nothing is burned and nothing is read back to you.',
        },
        {
          term: 'The obvious takes (Craft > Ideate)',
          note: 'Five slots for the obvious versions of your subject, written by you, before the piece. Naming them is what stops you reaching for them.',
        },
        {
          term: 'Constraints (Craft > Method)',
          note: 'Rules you set yourself. The first three are this piece’s: a cap on the sentence, words you are avoiding, every sentence a question. The words you say instead and the words to check hold across the project, and can be copied from another project. Nothing is blocked as you type: Findings shows each place, with your own reason, and you decide.',
        },
      ],
    },
    {
      kind: 'para',
      text: 'View > Marks controls what the page DRAWS over your words — source-link underlines, screen-note anchors — and View > Comments does the same for comments: every card beside its words, each an icon, or none. Hiding a mark never touches the record under it: a hidden comment is still open, still counted, still in the Comments tab.',
    },
    /**
     * THE MARKS LEGEND (ADR 0079, MAP-008) — a published colour key beside the toggle
     * list above, Grammarly's and Google Docs' own convention: a swatch, the kind's
     * name, and the honest reason a colour was picked (ADR 0054's own reasoning,
     * previously ONLY written in ADR prose — never shown to a writer). Additive to
     * `View ▸ Marks`, not a replacement: that menu still says which kinds are
     * showing; this says what each one looks like and why.
     */
    {
      kind: 'para',
      text: 'Here is what each one looks like, and why it was drawn that way:',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Comments',
          swatch: '--w-chart-4',
          note: 'A quiet fill behind the words, with a solid bar along the bottom of the fill. The kinds below are lines with no fill, so the two cannot be confused. The picked comment’s fill is stronger; a resolved comment loses its fill and its bar and keeps its place in the Comments tab. Hiding comments never deletes one.',
        },
        {
          term: 'Source links',
          swatch: '--w-chart-2',
          note: 'A solid underline — an exact link to a source passage in a Material.',
        },
        {
          term: 'Screen-note anchors',
          swatch: '--w-chart-6',
          note: 'A dotted underline — these words also appear on screen, as a quote card or on-screen text.',
        },
        {
          term: 'Shot list',
          swatch: '--w-chart-3',
          note: 'A thin dashed underline — this passage is also a row in the shot list.',
        },
        {
          term: 'Kept as-is',
          swatch: '--w-chart-4',
          note: 'A thick dashed underline in Comments’ colour, with no fill. The shot list’s dashed line is thinner. Kept exactly as written in every translation.',
        },
      ],
    },
    {
      kind: 'para',
      text: 'No colour here is a verdict: amber does not mean "warning" and none of them is chosen from the studio’s pass/warn/block palette. Each one names a KIND, the way Premiere Pro’s marker colours and Word’s per-reviewer colours do — never a rank.',
    },
    /**
     * The breath mark (ADR 0091, piece 2) is furniture beside the writing, like the
     * pronunciation guide — not a toggle-governed underline, so it carries no
     * `--w-chart-*` swatch and sits in its OWN block rather than joining the five-row
     * legend above (which `helpContent.test.ts` holds to that exact closed set).
     */
    {
      kind: 'para',
      text: 'A Video script or a Short also carries the breath mark — furniture, not a toggle:',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Breath mark',
          note: 'A small "/" after the word where a reader should breathe — the trade\'s own plain stroke for a pause. Not part of View > Marks: it stands beside the writing like the pronunciation guide, and clicking it removes it. Shows on the page and in the teleprompter, the two surfaces you actually read from — a reading cue only, it never changes the runtime clock or the words.',
        },
      ],
    },
  ],
}

const BRIEF: HelpPage = {
  id: 'brief',
  title: 'The Brief',
  summary: 'The few optional lines a project is decided by, and what each kind of project asks.',
  section: 'The pipeline',
  keywords: ['idea', 'audience', 'angle', 'proposition', 'call to action', 'objective', 'tone of voice', 'must say'],
  blocks: [
    {
      kind: 'para',
      text: 'The Brief holds the few plain lines a project is decided by. Every field is optional, an empty brief is a good brief, and nothing anywhere reads the brief back to judge whether the writing keeps it. It is a note to yourself, not a form.',
    },
    {
      // Moved from the Brief view's own header (BriefView.tsx; ADR 0037 §1 re-homed the
      // record to the PROJECT) — re-grounded 2026-08-21,
      // research/view-headers-and-standing-explainers.md: a standing paragraph under a
      // title has no precedent in any tool checked, so the fact that made the Brief's
      // scope worth stating moved here instead of printing every time the header opens.
      kind: 'para',
      text: 'It belongs to the whole job. Every document in the project shares it.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'The one idea',
          note: 'Advertising’s single-minded proposition: the one thing, in one sentence. It pins to the strip along the top of the studio so it stays in front of you.',
        },
        { term: 'Who it is for', note: 'The target audience, in your own words.' },
        { term: 'What they should do', note: 'The call to action.' },
        {
          term: 'The angle, in a YouTube video',
          note: 'What makes this telling of it yours. A YouTube video’s brief leaves out objective, tone of voice, and mandatories: the one idea and the angle already ask the first two.',
        },
        {
          term: 'In a Campaign',
          note: 'What this copy must do, which is its one objective, the tone of voice, and what it must and must not say. Review writing looks for what it must not say in every document, and for what it must say where it is asked.',
        },
        {
          term: 'Must say, in a Campaign',
          note: 'One line to a row. At its end are the kinds of page that have to say it: Pages at first, and Emails, Ads, Posts and Phone messages when you tick them. Properties lists those pages, and whether each says the line. A line is asked only of pages in its language.',
          phone: { note: 'Tap a line to change it, and to turn on the kinds of page that have to say it: Pages at first, and Emails, Ads, Posts and Phone messages when you want them. Under them are those pages, and whether each says the line. A line is asked only of pages in its language.' },
        },
        {
          term: 'In a Podcast',
          note: 'What the show is, what a listener leaves with, what it never does, who is on it, and how often and how long.',
        },
      ],
    },
    {
      kind: 'para',
      text: 'Prep sheet lays out what the project already holds, to read or print before you write: this brief, your materials with the words you marked, the names and terms, and the keywords. Tick a name or a keyword to see where your other projects say it.',
    },
  ],
}

const NAMES_AND_TERMS: HelpPage = {
  id: 'names-and-terms',
  title: 'Names and terms',
  summary: 'The words this project spells its own way — what they silence, and what they do not.',
  section: 'The pipeline',
  keywords: ['names', 'terms', 'dictionary', 'glossary', 'spelling', 'style sheet'],
  blocks: [
    {
      kind: 'para',
      text: 'Your own work carries words no dictionary knows: the people in it, the places, a term you coined, a product, the spelling this piece has settled on for a foreign name. Names and terms is where you tell the studio they are yours.',
    },
    {
      kind: 'para',
      text: 'It belongs to the whole job. Every document in this project shares it — the script, and anything cut from it. There is no list across projects, on purpose: one job’s names are not another’s.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Three ways to add a word',
          note: 'From the Names and terms page in the tree; from Edit ▸ Add to Names and terms with the word selected in the writing; or from a spelling finding, where the row that flagged the word offers to keep it instead.',
        },
        {
          term: 'A name’s own page',
          note: 'Its other spellings, and every place this job writes it. Give two names one word to merge them, notes and spellings kept. Press a spelling to split it out.',
        },
        {
          term: 'One name in two spellings',
          note: 'Review writing lists it. Choose the spelling to keep, then Change one place or Change all; the name’s own page does it in every document. Spelling variations reads every other word.',
        },
        {
          term: 'What it silences',
          note: 'The Arabic spelling check. A word on this list is a word it knows, so it stops speaking about it.',
        },
        {
          term: 'What it does not silence',
          note: 'Everything else the checks say. A name that repeats close together is still an echo.',
        },
        {
          term: 'Where it goes',
          note: 'Into the hand-off, at the top of the page, so whoever reads the script next spells the work’s names the way the work does.',
        },
      ],
    },
    {
      kind: 'para',
      text: 'An Arabic word is matched as you wrote it, with the marks and the tatweel taken off and nothing else changed. Adding a word spelled with one hamza seat does not quiet a different seat: which seat is right is a question the spelling check already refuses to answer, and a list cannot answer it either.',
    },
  ],
}

const FACTS: HelpPage = {
  id: 'facts',
  title: 'Facts',
  summary: 'What a campaign claims, kept once: its words in Arabic and English, when it is true, who said so, and every place it stands.',
  section: 'The pipeline',
  keywords: ['claim', 'price', 'offer', 'condition', 'proof', 'lawyer', 'legal', 'settled', 'overruled', 'source', 'must say', 'approve'],
  blocks: [
    {
      kind: 'para',
      text: 'Select the words on a page or in a source and choose Edit ▸ Keep as a fact. Facts is in the project tree. Click one to open it; Add a fact starts one with no words yet, such as a price nobody has decided.',
      phone: 'Select the words on a page, tap Insert and choose Keep as a fact. Facts is on the project’s screen. Tap one to open it; Add a fact starts one with no words yet, such as a price nobody has decided.',
    },
    {
      kind: 'facts',
      items: [
        { term: 'Where it stands', note: 'Every place on every page that says it, in either language. An amount is found however it is written: 89 ريالًا, ٨٩ and SAR 89 are one price. 1890 and 89 reviews are not.' },
        { term: 'When it changes', note: 'Type the new words. The places that still say the old ones are listed first, each with Replace, and Replace all does them together. A page marked Final is replaced one place at a time. A page that was sent or published is left as it is, under Not changed. One Undo takes it back.' },
        { term: 'Ignore', note: 'For a place that says the old words on purpose, such as an email that explains the change. Replace all leaves it as it is and lists it under Not changed, where Restore takes that back. If you write the sentence again, it is asked again.' },
        { term: 'Another number', note: 'Once an amount is a fact, Review writing lists any other amount of its kind that no fact says: 119 riyals on a page, where the price is 109. Accept puts the fact’s words there. Ignore keeps it in that place, and Ignore all keeps it on every page, as for a mug with its own price.' },
        { term: 'Handed over as it was', note: 'Who was given a folder with the old words, and when.' },
        { term: 'Said in other words', note: 'Select them and choose Edit ▸ Link to a fact. The place is listed with the others and is never rewritten for you. Still right says you have read it since the fact changed. Where two facts have one number, linking says which one the words are.', phone: { note: 'Select them, tap Insert and choose Link to a fact. The place is listed with the others and is never rewritten for you. Still right says you have read it since the fact changed. Where two facts have one number, linking says which one the words are.' } },
        { term: 'Settled and overruled', note: 'State, with who decided, on which day and why. An overruled fact stays in the list, crossed out, and the places that say it are under Still said. While a fact is not decided, For and By put it in Catch up.' },
        { term: 'Only if', note: 'The condition it is true under. It is in Properties wherever the words are, and Review writing lists a page that says the fact and not its condition, in the language it says it in. Ignore there is for good.' },
        { term: 'Proof', note: 'The words of a source that show it. Choose… opens Materials: select the words there, and the button over them keeps them.' },
        { term: 'Approve', note: 'Send a page… sends the facts you choose, with every sentence they stand in, to somebody with no account. They approve each one or ask for a change, and the answer stands on the fact. A yes is for the words as they were then.' },
      ],
    },
  ],
}

const FIND_IN_PROJECT: HelpPage = {
  id: 'find-in-project',
  title: 'Find in project',
  summary: 'Every place a word or a number stands, which of them can still change, and what goes there.',
  section: 'The pipeline',
  keywords: ['replace', 'price', 'number', 'published', 'hold', 'on hold', 'change everywhere'],
  blocks: [
    {
      kind: 'para',
      text: 'Edit ▸ Find in project lists the places in every page, its title, its sections’ titles and its notes, in the Brief, in comments, in Materials and in Cuts. Arabic is found by its letters, as Find does. A number is found in any digits, and in words.',
      phone: 'Find in project is in the project’s menu and in a page’s. It lists the places in every page, its title, its sections’ titles and its notes, in the Brief, in comments, in Materials and in Cuts. Arabic is found by its letters, as Find does. A number is found in any digits, and in words.',
    },
    {
      kind: 'facts',
      items: [
        { term: 'What can still change', note: 'A page that is out stands under Published or Sent and has no box. Every other place has one, ticked. A number inside a longer one, 89 in 1890, starts without a tick.' },
        { term: 'Not changed', note: 'Type the new words and the places they leave alone are listed last, each with the reason. One in other capitals has a box: tick it and it changes with the rest, in its own capitals. So has one on a page marked Final. Rename in Names and terms, and a fact, list them too.' },
        { term: 'Until', note: 'Words for a few days, such as Thursday for one week in place of Wednesday. Press Until… beside the new words and choose their last day, and an hour if it matters. The usual words are kept. The day is over at midnight in the project’s time zone.', phone: { note: 'Words for a few days, such as Thursday for one week in place of Wednesday. Choose Until under the new words, and an hour if it matters. The usual words are kept. The day is over at midnight in the project’s time zone.' } },
        { term: 'Put on hold', note: 'Every page with a ticked place moves to On hold at once, before you have the new words. It is there for pages that have that stage.' },
        { term: 'A number and its noun', note: 'Type the new number and the noun after it follows: 89 ريالًا becomes 109 ريالات. Each way the number is written has its own line under Replace with, and you can type over it.' },
        { term: 'To make again', note: 'After Replace, the words that stand in a picture or a film are listed with who makes it. Copy takes the list as text.' },
        { term: 'What was cut', note: 'Press a cut to read it whole. Insert into the writing puts it in the document that is open, and its own document keeps it under Cuts. A cut of the open document goes back where it was, with Restore.' },
        { term: 'What is never replaced', note: 'A comment, which is what somebody said, a material, which is what a source says, and what was cut. The words an answer was given for are not searched.' },
        { term: 'Taking it back', note: 'One Undo takes back every change, on every page, and each page keeps a version from before. A place somebody changed since the list was made is left as it is, and the studio tells you its page.' },
      ],
    },
  ],
}

const SENT_AND_UNTIL: HelpPage = {
  id: 'sent-and-until',
  title: 'Sent, and words until a day',
  summary: 'An email kept as it went out, and other words for a few days with the usual ones kept under them.',
  section: 'The pipeline',
  keywords: ['sent', 'email', 'published', 'status', 'until', 'expire', 'temporary', 'last day', 'deadline', 'put back', 'usual words'],
  blocks: [
    {
      kind: 'para',
      text: 'When an email or a phone message has gone out, choose Sent under Status in Properties. For an ad it is Published. The studio sends nothing itself.',
    },
    {
      kind: 'facts',
      items: [
        { term: 'What it keeps', note: 'A version of the page as it went. The page says the day it was sent, and As it was sent in Properties has the words people received.' },
        { term: 'Changes across the project', note: 'Find in project, Rename and a fact leave a page that was sent as it is, and list it under Not changed.' },
        { term: 'Typing in it afterwards', note: 'The page says Changed since it was sent, and Compare shows what differs. What was kept stays as it went.' },
        { term: 'Taking it off', note: 'Choose another status, or Undo. The version stays in Version history.' },
      ],
    },
    {
      kind: 'para',
      text: 'For words that are true for a few days, select them and choose Edit ▸ Change until…. Type the words for now, or the words for afterwards, and choose the last day. Find in project does the same in many places at once.',
      phone: 'For words that are true for a few days, select them, tap Insert and choose Change until…. Type the words for now, or the words for afterwards, and choose the last day. Find in project does the same in many places at once.',
    },
    {
      kind: 'facts',
      items: [
        { term: 'Put back', note: 'When the day is over, Catch up says how many places there are. Put back returns the usual words in all of them, and one Undo takes that back. Nothing changes until you press it.' },
        { term: 'A place written again', note: 'It is a line of its own, with the words that are there now and the usual ones. Put back or Keep.' },
        { term: 'In the hand-off', note: 'Both wordings, with the day and the hour, stand in the note of their part in the copy deck, and beside each string in the CSV.' },
      ],
    },
  ],
}

const ASK_AND_CATCH_UP: HelpPage = {
  id: 'ask-and-catch-up',
  title: 'Ask somebody, and Catch up',
  summary: 'A question for one person, by a day, and one list of what waits, for whom, and what others changed.',
  section: 'The pipeline',
  keywords: ['question', 'waiting', 'due', 'late', 'deadline', 'remind', 'changed', 'new since', 'mention', 'assign'],
  blocks: [
    {
      kind: 'para',
      text: 'Write a comment on the words and click Ask somebody under it. For is a person in the project, or the name of anybody else; By is the day you need the answer. A comment you have already left has Ask somebody in its More menu.',
      phone: 'Write a comment on the words and tap Ask somebody under it. For is a person in the project, or the name of anybody else; By is the day you need the answer. A comment you have already left has Ask somebody in its More menu.',
    },
    {
      kind: 'para',
      text: 'Catch up is the first row of the project tree. Click a line to go to its words. In a project of your own it is there while a question of yours is open, or some words are over.',
      phone: 'Catch up is at the top of the project’s screen, and Show all opens the whole list. Tap a line to go to its words. In a project of your own it is there while a question of yours is open, or some words are over.',
    },
    {
      kind: 'facts',
      items: [
        { term: 'For you', note: 'Questions for you, answers to yours, comments that mention you, changes asked for, suggestions on pages you can edit, and a post of yours that moved, the earliest day first.' },
        { term: 'From others', note: 'Questions you asked that nobody has answered. Remind sends the person one email, once a day at most, and Remind of all sends one about all they owe. Nobody outside the project gets one.' },
        { term: 'Changed since', note: 'The pages others changed or moved since you last opened them, with who and when. Compare shows the page as you had it beside what stands now. Only you see when you opened a page.' },
        { term: 'Holds up', note: 'The pages that cannot be finished without the answer. Set it on the question’s card, or in Properties with the line selected.', phone: { note: 'The pages that cannot be finished without the answer. Set it on the question.' } },
        { term: 'When it is over', note: 'A reply passes the question back to whoever asked. Resolve takes it off the list. If nobody answers, write what was decided, and resolve it.' },
        { term: 'Before you hand off', note: 'Hand off names what is open on the pages you chose: questions, suggestions, a sentence that still says a fact as it was, and the parts of two languages that were matched by their order. Press one of the last two to go to its words. None of them stops the folder.' },
      ],
    },
  ],
}

const KEYWORDS: HelpPage = {
  id: 'keywords',
  title: 'Keywords',
  summary: 'Every keyword in this job, everywhere it is carried, and how two of them become one.',
  section: 'The pipeline',
  keywords: ['keyword', 'merge', 'themes', 'passages', 'interviews', 'board'],
  blocks: [
    {
      kind: 'para',
      text: 'A keyword is a word you put on something to say what it is about. A section carries one from the Inspector’s Keywords card; a passage of a source carries one from “+ keyword”, which appears beside the words when you select them. They are the same word: mark a paragraph of the script “price” and a line of an interview “price”, and that is one keyword in this job.',
    },
    {
      kind: 'para',
      text: 'The Keywords page in the project tree is where you read the whole set. One group per keyword, and under it every place that carries it, in every document of the job. Press a place to go to it: the section in its document, or the source’s own page with the marked words on it.',
    },
    {
      kind: 'para',
      text: 'Two keywords that mean one thing are made one here. Change a keyword’s name to a name the board already has, and the page says so before you press: the places that carried either end up carrying one. Nothing groups keywords for you and nothing ranks them; you group, the studio counts.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Where a keyword is put',
          note: 'On a section, from the Keywords card in the Inspector. On a passage of a source, from “+ keyword”, which appears beside the words when you select them. Not on this page; this page reads what you marked.',
        },
        {
          term: 'What the board shows',
          note: 'Every keyword in the job in alphabetical order, how many places carry it and across how many documents, and a row per place: which document, and the section or the quoted words.',
        },
        {
          term: 'What merging does',
          note: 'It renames a keyword to one the board already has, in every document at once, matching the spelling exactly. A section or a passage that carried both ends up carrying it once. Nothing you wrote changes: a keyword is not a word in the prose.',
        },
        {
          term: 'What Undo reaches',
          note: 'The document you have open, and any other with words you have not saved: it changes like any other edit and waits for Save. The rest of the job is saved as the change is made, and File ▸ Version history is the way back to those.',
        },
        {
          term: 'Taking a keyword off',
          note: 'One place at a time, where it was put: the × on the chip in the Inspector, or “Remove keyword” under the source’s passage. There is no remove-everywhere here, so nothing disappears from a document you are not looking at.',
        },
      ],
    },
  ],
}

/* ---- packaging: the prose that used to sit permanently in the view ---------- */

function packagingPage(): HelpPage {
  const profile = YOUTUBE_PACKAGING_PROFILE
  return {
    id: 'packaging',
    title: 'Packaging',
    summary: `The words a viewer meets before they watch, counted against ${profile.label}’s own published limits.`,
    section: 'The pipeline',
    keywords: ['title', 'description', 'tags', 'chapters', 'thumbnail', 'hook', 'a/b test', 'youtube', 'pinned comment', 'fold', 'sponsor', 'ftc'],
    blocks: [
      {
        kind: 'para',
        text: `Packaging holds the title, the thumbnail text, the hook, the description, the chapters, the tags and the pinned comment for one document. Each number it counts against is either a limit ${profile.label} publishes or an estimate, and it says which.`,
      },
      {
        kind: 'facts',
        items: [
          {
            term: `Title — ${profile.title.max} characters`,
            note: profile.title.limitSource,
          },
          {
            term: `About ${profile.title.visibleEstimate ?? 60} characters usually show`,
            note: profile.title.estimateSource ?? '',
          },
          {
            term: `Description — ${profile.description.max} characters`,
            note: profile.description.limitSource,
          },
          {
            term: `The “Show more” fold — about ${profile.description.foldEstimate} characters`,
            note: profile.description.estimateSource ?? '',
          },
          { term: `Tags — ${profile.tags.max} characters`, note: profile.tags.limitSource },
          {
            term: `Thumbnail text — ${profile.thumbnailTextWords.low}–${profile.thumbnailTextWords.high} words`,
            note: profile.thumbnailTextWords.source,
          },
          {
            term: `Chapters — first at ${profile.chapters.firstStamp}, at least ${profile.chapters.minCount}, each at least ${profile.chapters.minSeconds} seconds`,
            note: profile.chapters.limitSource,
          },
          { term: `Hook — the first ${profile.opening?.seconds} seconds`, note: profile.opening?.limitSource ?? '' },
          { term: `A/B test — ${profile.test?.max} of each`, note: profile.test?.limitSource ?? '' },
        ],
      },
      { kind: 'source', text: profile.tagsNote },
      {
        kind: 'para',
        text: 'Counts are in characters as a person sees them: an emoji, or an Arabic letter with its marks, is one. The counter says nothing until you are close, and when you go over, its sentence says by how much.',
      },
      {
        kind: 'para',
        text: 'Title and thumbnail text are lists of candidates rather than single fields. Nothing in them is ever deleted; add as many as you like, and the one marked “Chosen” is what the strip along the top and the preview show. The hook’s takes are listed with how long each runs, and choosing one puts it in the script. Tick A/B test on the ones you will test: the hand-off lists them, the chosen one first.',
      },
      {
        kind: 'para',
        text: 'Chapters and the sources block are DERIVED from the script and offered as buttons that append them to your description. Chapters are your own sections timed at the speaking clock plus any silence you wrote in, so they are what the destination would compute from the timestamps themselves. Pressing the button twice does not write it twice, and nothing is ever appended behind your back.',
      },
      { kind: 'source', text: profile.paidPromotionNote },
      { kind: 'source', text: profile.disclosureNote },
      { kind: 'source', text: profile.pinnedCommentNote },
      {
        kind: 'para',
        text: 'The preview is a drawing, not the real thing: real surfaces change with the screen, the account and whatever is being tested that week. It draws no image, and grey bars stand where a channel name and a view count would be, because the studio does not have those. It never becomes a file — the studio holds the words that go on a thumbnail, and somebody else makes the thumbnail.',
      },
    ],
  }
}

/* ---- deliverables: one page for the set, one per output -------------------- */

function deliverablesOverviewPage(): HelpPage {
  const profile = LONG_VIDEO_DELIVERABLES_PROFILE
  return {
    id: 'deliverables',
    title: 'Deliverables',
    summary: 'What the edit needs, derived from the script you already wrote.',
    section: 'The pipeline',
    keywords: ['edit', 'editor', 'csv', 'export', 'production'],
    blocks: [
      {
        kind: 'para',
        text: 'One rule shapes every one of these: the studio makes WORDS, DATA and SPECS — never a visual design. A lower third is two lines of text. A quote card is a quote, a speaker and a source. There is no image, font, colour, size or safe-area geometry anywhere in the feature, and every preview frame says in words that it is a drawing.',
      },
      {
        kind: 'para',
        text: 'They are derived from the script rather than typed again, so they cannot go stale the way a document you exported into another app does.',
      },
      {
        kind: 'facts',
        items: profile.nodes.map((node) => ({ term: node.label, note: node.blurb })),
      },
      {
        kind: 'para',
        text: 'Every CSV the studio writes is quoted to the RFC-4180 rule, guarded against the formula-injection trick a spreadsheet plays on a cell starting with =, +, - or @, and led by a byte-order mark — which is what makes an Arabic shot list open as Arabic rather than as symbols.',
      },
    ],
  }
}

function shotListPage(): HelpPage {
  const profile = LONG_VIDEO_DELIVERABLES_PROFILE
  return {
    id: 'deliverable.shot-list',
    title: 'Shot list',
    summary: 'One row per marked passage: who says it and how, what to show, and where it comes from.',
    section: 'Deliverables',
    keywords: ['b-roll', 'footage', 'av script', 'paper edit', 'camera', 'speaker'],
    blocks: [
      { kind: 'para', text: profile.shotListNote },
      {
        // Moved from the Shot list view's own how-to note (DeliverablesView.tsx), which
        // duplicated the shot-list blurb's own second sentence and named "the selection
        // bar" — a route ADR 0055 removed. Corrected here rather than left stale.
        kind: 'para',
        text: 'Select the words in the script a shot goes over, then add it — from the Insert menu or the toolbar. Mark as many passages as the piece needs, or none.',
      },
      {
        kind: 'para',
        text: `“${profile.shotColumns.footageType}” is where the picture comes from. In a shot list “shot type” already means the camera angle, and “shot size” the framing.`,
      },
      {
        kind: 'list',
        items: profile.footageTypes.map((option) => option.label),
      },
      {
        // Stale since the ADR 0025 addendum moved rows onto marked passages; corrected
        // with ADR 0058, which also moved Delivery onto the row (the AV-script grain —
        // every documented form carries the performance mode per row, never per scene).
        kind: 'para',
        text: 'The rows are grouped by section. Each has its own Speaker and Delivery: who says the passage, and how. Speaker offers the names on the rows and the quote cards, then Names and terms. Where a row’s speaker has other rows, a new name typed over it can be either of two things: New speaker changes this row, and Rename changes every row and quote card with the old name.',
      },
    ],
  }
}

function screenNotePages(): HelpPage[] {
  const profile = LONG_VIDEO_DELIVERABLES_PROFILE
  return profile.screenNotes.map((spec) => {
    const blocks: HelpBlock[] = [
      { kind: 'para', text: spec.blurb },
      {
        kind: 'facts',
        items: [
          { term: spec.primaryLabel, note: 'The first line.' },
          { term: spec.secondaryLabel, note: 'The second line.' },
          { term: 'How it reads in the script', note: spec.scriptCue },
        ],
      },
      { kind: 'para', text: spec.note },
    ]
    if (spec.lineCharacters) {
      blocks.push({
        kind: 'source',
        text: `About ${spec.lineCharacters.low}–${spec.lineCharacters.high} characters fit on a line. ${spec.lineCharacters.source}`,
      })
    }
    if (spec.screenSeconds) {
      blocks.push({
        kind: 'source',
        text: `Typically on screen ${spec.screenSeconds.low}–${spec.screenSeconds.high} seconds. ${spec.screenSeconds.source}`,
      })
    }
    blocks.push({
      kind: 'para',
      text: 'These attach to a range of your words, so they move with the writing and say so plainly if they come loose. A quote card’s quote is the script’s own words, never a field you retype — which is what stops a card drifting away from the script. It may instead show the linked source’s exact words, or your own; the card and every export say which of the three it is showing.',
    })
    return {
      id: `deliverable.${spec.kind}`,
      title: spec.label,
      summary: spec.blurb,
      section: 'Deliverables',
      keywords: ['on-screen text', 'lower third', 'quote card', 'caption card', 'anchor'],
      blocks,
    }
  })
}

function captionsPage(): HelpPage {
  const norms = LONG_VIDEO_DELIVERABLES_PROFILE.captions
  return {
    id: 'deliverable.captions',
    title: 'Captions',
    summary: 'An untimed draft — real text, no timecodes, and an honest reason why not.',
    section: 'Deliverables',
    keywords: ['subtitles', 'srt', 'webvtt', 'timecode', 'transcript', 'netflix', 'bbc'],
    blocks: [
      { kind: 'para', text: norms.untimedNote },
      { kind: 'para', text: norms.handoffNote },
      {
        kind: 'facts',
        items: [
          {
            term: `${norms.charactersPerLine.value} characters a line`,
            note: norms.charactersPerLine.source,
          },
          {
            term: `${norms.linesPerCaption.value} lines a caption`,
            note: norms.linesPerCaption.source,
          },
          {
            term: `${norms.charactersPerSecond.value} characters a second`,
            note: norms.charactersPerSecond.source,
          },
          {
            term: `${norms.wordsPerMinute.low}–${norms.wordsPerMinute.high} words a minute`,
            note: norms.wordsPerMinute.source,
          },
        ],
      },
      { kind: 'source', text: norms.automationCaution },
      {
        kind: 'para',
        text: 'The chunker applies only the rules that hold whatever the language is: one sentence to a caption, never a break inside a word, one line unless it is over the limit, break at punctuation where punctuation is in range, and never a single word alone on the second line. It deliberately does NOT apply the part-of-speech rules the broadcasters also publish — those need a closed list of function words that no source publishes for Arabic, and half the writing here is Arabic.',
      },
    ],
  }
}

function dubbingScriptPage(): HelpPage {
  return {
    id: 'deliverable.dubbing-script',
    title: 'Dubbing script',
    summary: 'Who says what in each language.',
    section: 'Deliverables',
    blocks: [
      { kind: 'para', text: 'A row is a paragraph, or a section where a translation’s do not line up. A quote has its attested translation.' },
      { kind: 'para', text: 'Every time is an estimate, from your speaking pace or a kept read. DAPT cannot mark an estimate, so that file has no timecodes.' },
    ],
  }
}

function pronunciationPage(): HelpPage {
  return {
    id: 'deliverable.pronunciation',
    title: 'Pronunciation',
    summary: 'How you want each name said, written by you.',
    section: 'Deliverables',
    keywords: ['names', 'ipa', 'respelling', 'say', 'transliteration', 'romanization', 'stress', 'variant', 'dialect', 'first mention'],
    blocks: [
      {
        kind: 'para',
        text: 'A list of terms, each with a respelling for whoever reads the script aloud and, if you want it, the exact IPA.',
      },
      {
        kind: 'para',
        text: 'Write the respelling the way broadcasters do: split the word into syllables with hyphens, and put the stressed syllable in capitals, as in chur-NOH-bil. For an Arabic word, write the same word with its diacritics: الخُرْطُوم for الخرطوم. Nothing is guessed from spelling.',
      },
      {
        kind: 'para',
        text: 'Variant is an optional field for the reading’s variety: “British”, “US”, “Indian”, or how one person says their own name.',
      },
      {
        kind: 'para',
        text: 'Transliteration is a third, optional field, and it is a different thing from the other two: it is the written Latin-letter form of the name (or vice-versa) — how it is spelled in another script — not a guide to how it sounds.',
      },
      {
        kind: 'para',
        text: 'To place a guide where it is read, select the word at its first mention in the script and add a pronunciation from the Insert menu or the toolbar. The respelling then stands in small print right after the word, and shows in the teleprompter too — the broadcaster’s own habit of putting the pronouncer in parentheses at first mention. Rewrite that word and the inline guide lets go, but the term stays in this list.',
      },
      {
        kind: 'para',
        text: 'Reading aids, under the teleprompter’s gear, shows an Arabic word with those diacritics everywhere it appears. Read Aloud says a word the way it is written here, in the language of its line. The script and every export keep the word as you wrote it.',
      },
    ],
  }
}

function shortsPage(): HelpPage {
  return {
    id: 'shorts',
    title: 'Shorts',
    summary: 'Marking a moment to cut, and the words that go with it.',
    section: 'Deliverables',
    keywords: ['reel', 'clip', 'vertical', '9:16', 'hook', 'caption', 'cover', 'opening line', 'description'],
    blocks: [
      {
        kind: 'para',
        text: 'Mark a section as a Short and it joins the list of moments to cut. Nothing picks a moment for you and nothing suggests one — you mark it in the manuscript, and it appears everywhere a short is listed.',
      },
      {
        kind: 'para',
        text: 'Each short asks for four things, and they are two different kinds. The opening line is a line of the short’s own script — its opening seconds — so it sits with the short’s words. The other three are the words you post the short with: its title, its cover line and its description. They are a smaller version of Packaging, for one clip instead of the whole video, which is why they are grouped together and drawn in the frame beside them.',
      },
      {
        kind: 'facts',
        items: [
          { term: 'Opening line', note: 'The first line, the one that has to earn the next three seconds. It is script, not a posting word — it becomes the opening beat if you make the short its own document.' },
          { term: 'Title', note: 'What this short is called where it is published — separate from the video’s own title.' },
          { term: 'Cover line', note: 'The words that go on the cover frame. The studio holds the decision, never the picture.' },
          { term: 'Description', note: 'The text under it. Hashtags go in here — every platform folds them into the description, so there is no separate field for them.' },
        ],
      },
      {
        kind: 'para',
        text: 'Each short states its own estimated length as minutes and seconds. It is not a new number: it is the same speaking clock the whole script is measured with, scoped to that one section, plus any silence you wrote into it — so the parts add up to the whole by construction.',
      },
      {
        kind: 'para',
        text: 'The 9:16 frame beside a short is a drawing. It has no image, grey bars stand where the channel and the counts would be, and it never becomes a file.',
      },
    ],
  }
}

function teaserPage(): HelpPage {
  return {
    id: 'deliverable.teaser',
    title: 'Teaser post',
    summary: 'The photo and caption that announce the episode before it airs.',
    section: 'Deliverables',
    keywords: ['community post', 'announcement', 'coming soon', 'premiere', 'caption', 'photo'],
    blocks: [
      {
        kind: 'para',
        text: 'Creators announce an episode ahead of time with a post on their channel: a picture and some words. YouTube gives that post no structure at all — there is no title field, no tag field and no time field, only an image and a caption box — so this page asks for the two things that are really written, and asks for nothing else.',
      },
      {
        kind: 'facts',
        items: [
          { term: 'Picture', note: 'Which still or thumbnail goes in the slot, in your own words. The studio holds the decision, never the picture — the frame beside it is a square (1:1) drawing, the same shape YouTube’s own community posts use, with your words in it, and it never becomes a file.' },
          { term: 'Caption', note: 'The words you post it with. Hashtags go in here, and so does the premiere time: a community post has no field for a time, so creators simply write it into the caption.' },
        ],
      },
      {
        kind: 'para',
        text: 'Nothing here is written for you. A teaser announces the whole episode rather than one passage, so there is no line of the script that is its natural source — unlike a short, whose opening line comes from the section you marked.',
      },
      {
        kind: 'para',
        text: 'The premiere time itself is set on the Packaging page, beside the title and the description, because it is a fact about the video rather than about the post. This page reads it back so you have it in front of you while you write.',
      },
      {
        kind: 'para',
        text: 'Hand off includes the teaser automatically, alongside Packaging, as a plain text file — it is not held back the way your brief, research and comments are.',
      },
    ],
  }
}

/**
 * EDITOR HANDOFF (the Deliverables node, `HandoffView.tsx`) — the one deliverable page
 * with no Help twin before this pass: it draws its own header rather than using the
 * shared `Head`, so the 2026-08-21 header sweep never reached it
 * (research/view-headers-and-standing-explainers.md, census verdict item 5). Both
 * sentences that used to print permanently on that page move here, verbatim.
 */
function editorHandoffPage(): HelpPage {
  return {
    id: 'deliverable.handoff',
    title: 'Editor handoff',
    summary: 'The script and everything above, on one read-only page to hand over.',
    section: 'Deliverables',
    keywords: ['read-only', 'assemble', 'review', 'give to my editor'],
    blocks: [
      {
        kind: 'para',
        text: 'Nothing here can be edited. It shows the script and what has been written beside it; change any of it in its own view or in the manuscript.',
      },
    ],
  }
}

function handoffPage(): HelpPage {
  return {
    id: 'handoff',
    title: 'Hand off',
    summary: 'One .zip for somebody who does not have this studio — and what is held back.',
    section: 'The pipeline',
    keywords: ['publish', 'export', 'zip', 'editor', 'package', 'compile', 'archive'],
    blocks: [
      {
        kind: 'para',
        text: 'File > Hand off writes one .zip holding the project’s finished material. start.html opens it: it says what each file is. pages.html has every page, two languages beside each other. A campaign’s folder also has a sheet for its strings, its emails and its ads, and its pictures; a video’s has the script, the packaging text and what the edit needs. A podcast’s is of the episode that is open: its script, its run of show, its guest’s sheet and its chapters. It opens with a double click and needs nothing installed.',
      },
      {
        // ADR 0259 point 9 (C9-11): what changed since.
        kind: 'para',
        text: 'Write in For who the folder is for. The next time you make one for the same person, What changed lists what is different from the last one they were given, with the old words over the new, and start.html says the same. Since chooses an earlier one. Pages you did not change are listed by name. If you never sent the folder, press Undo beside Kept as given to….',
      },
      {
        kind: 'para',
        text: 'A string’s name and an ad’s name stay as they were the first time they went out, even when you rename or move the page.',
      },
      {
        kind: 'para',
        text: 'Your own working material is held back by default. The brief, the research and the comments are listed by name with a tick box beside each, unticked — tick one and it goes in. Cuts and versions are never included.',
      },
      {
        kind: 'para',
        text: 'start.html also names what was held back, and at its foot has each file’s SHA-256, the same digest `shasum -a 256` returns.',
      },
      {
        // Moved from the Hand off view's own header (PublishView.tsx; N6 had put it
        // there as a paragraph beside the button) — re-grounded 2026-08-21,
        // research/view-headers-and-standing-explainers.md: no surveyed tool prints a
        // standing explanation permanently under a title.
        kind: 'para',
        text: 'In a video’s or a podcast’s folder each file starts with the first words of the project’s name, so it still says where it came from once somebody forwards it on its own. The names keep your title as you wrote it, Arabic included; a long one is cut between two words, so that Windows can open the folder. The zip marks them as UTF-8, so an unzipping tool shows them as written.',
      },
      {
        kind: 'facts',
        items: [
          { term: 'Project copy (.ktb)', note: 'File > Download a copy (.ktb). Everything, re-importable into this studio with File > Add a Project Copy. For you.' },
          { term: 'Export', note: 'File > Export. One document as one file — which shapes are on offer depends on the document’s own format: a Script or a Short also offers PDF and Microsoft Word, beside plain text, Markdown and the rest.' },
          { term: 'Hand off', note: 'The folder for somebody else. This page.' },
          { term: 'Numerals and Dates', note: 'The digits your script’s numbers have in the prompter, Preview and every file, and the calendar of the studio’s own dates. The script keeps what you typed.' },
          { term: 'Send a page', note: 'Hand off > Send a page…. The editor’s page alone, or a podcast’s guest’s sheet, as a link that expires, for somebody to read and comment on. File > Send a page… sends any pages and pictures you tick, for somebody to approve.' },
        ],
      },
      {
        // ADR 0235 L-2: the second way out of Hand off.
        kind: 'para',
        text: 'Send a page… sends the editor’s page alone as a link, and in a podcast the guest’s sheet. Write who it is for, choose when it expires and press Create link; Copy link puts it on the clipboard. Whoever opens the link reads the page and can comment on any words in it, with no account. Sent lists the links made from this document on this device, with their views and comments, and Delete stops a link working. Each time Send a page opens, new comments come onto your page with the name each reader typed, in the margin and in the Comments tab; a comment whose words are no longer on your page is in the Comments tab only.',
      },
      {
        // ADR 0259 point 3 (C9-5): pages sent to be approved.
        kind: 'para',
        text: 'File > Send a page… puts several pages in one link. Tick the pages and the pictures; nothing else of the project goes with them, not the Brief, the comments, the notes or anybody’s name but yours. The reader has Approve and Request a change under each one, with no account, and types their name once. Their answers come onto each page when you open the project. “Sharing a project” says how an approval stands.',
      },
      {
        kind: 'para',
        text: 'PDF opens your browser’s own print dialogue — choose “Save as PDF” there, the same as printing any page. Word (.docx) opens in Microsoft Word or a compatible app, already carrying your bold, italic, highlights and right-to-left Arabic.',
      },
      {
        kind: 'para',
        text: 'It is called Hand off and not Publish because nothing here is made public.',
      },
    ],
  }
}

const SAVING: HelpPage = {
  id: 'saving',
  title: 'Saving, history and backups',
  summary: 'Signed in, the studio saves as you write. Without an account, you save.',
  section: 'Keeping your work',
  keywords: [
    'autosave',
    'crash',
    'version',
    'restore',
    'trash',
    'delete',
    'ktb',
    'backup',
    'persist',
    'persistent',
    'storage',
    'quota',
    'safari',
    'home screen',
  ],
  blocks: [
    {
      kind: 'para',
      text: 'Signed in, a project is kept on your account and saves each change as you make it: there is no Save to press, and File > Save stays greyed. Without an account, you save. A document with changes reads Unsaved in the project tree and stays as you left it while you work in others. ⌘S (or File > Save) saves every one of them and records a version of each, so every save is a point you can go back to. While you have unsaved work the studio writes a crash backup about half a second after you stop typing; if it closes unexpectedly, reopening the document offers that copy back and names when it was taken. Nothing is restored silently.',
      phone:
        'A phone saves as it changes: two seconds after you stop typing, and at once when you lock the phone or switch to another app. Signed in, each change is kept on your account as you make it.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Version history',
          note: 'File > Version history > See version history lists every saved version, newest first, a name above its time. Pick one to see its page as it was, with what changed since the version before; its More names it or restores it. File > Version history > Name current version names the draft as it is now.',
        },
        {
          term: 'The recovery banner',
          note: 'Without an account, if the studio reopens with a crash backup waiting, a bar reads “Unsaved changes from a previous session were found”, with the time it was backed up and two buttons, Restore and Dismiss. It shows wherever you are — the script, the Brief, Packaging or Deliverables — and it sits in its own row, so the toolbar and the rest of the chrome around it stay exactly where they are.',
        },
        {
          term: 'Nothing is destroyed by removing it',
          note: 'A removed section goes to the Cuts tray. A deleted document goes to the Trash (in a project on your account, it stays with the project: see Sharing a project), and so does a deleted project — with the work inside it — reached from the Trash card on your projects screen. Either can be restored from there; permanent erase is a separate, explicit act inside Trash, and erasing a project erases the documents that went there with it. A project on your account stays in Trash for 30 days, then it is deleted forever. Anything else stays in Trash until you erase it.',
        },
        {
          term: 'A copy of the whole project',
          note: 'File > Download a copy writes one .ktb file holding one project and everything belonging to it, including work you have not saved yet. It does not save your document — the file holds your unsaved work, and the document stays exactly as unsaved as it was. File > Add a Project Copy reads it back, validating the whole thing before it writes anything.',
        },
        {
          term: 'Duplicate',
          note: 'In a project’s menu, in the Library. Name the copy and tick what comes along: pages, facts, open questions, comments, days. A fact whose last day has passed starts without a tick. Copied from, in Properties on each page, opens the same page in the first project.',
        },
        {
          term: 'An automatic backup folder',
          note: 'Without an account, Preferences > Backups can remember a folder on this computer (Chrome and Edge only — Safari and Firefox cannot offer one). Once chosen, the same .ktb copy is written there again after every save you make, keeping the most recent 5. It is a safety copy, never a replacement for Save: the document’s own saved state is exactly the same either way. File > Back up now runs it on demand. Signed in, there is no backup folder: your account keeps the work.',
        },
      ],
    },
    {
      kind: 'para',
      text: `When you sign in, your projects are kept on your account and open on every computer and phone where you sign in, and the projects already in this browser move there too. The projects you own can hold ${LIMITS_ON_USE.storageGigabytes} GB together, counting their versions, their files and the ones in Trash; Account shows how much is used. Without an account, they live in this browser’s storage on this computer, and a .ktb copy is how they move to another machine.`,
    },
    {
      kind: 'para',
      text: 'Each time it opens, the studio asks this browser to keep its storage for good, where the browser decides that without asking you. Firefox asks you instead, once, after your first save. Without an account, Preferences > Backups shows the answer.',
    },
    {
      kind: 'para',
      text: 'Safari keeps a website’s storage while you keep visiting it; after seven days without a visit it can remove it. Added to the Home Screen (Share > Add to Home Screen on iPhone and iPad, or your browser’s Install option on a Mac), Katib Studio counts those days from each time you open it.',
    },
    {
      kind: 'para',
      text: 'File > Download a copy (.ktb) saves a copy outside the browser whenever you choose. Without an account, an automatic backup folder, where this browser offers one, does the same after each save.',
    },
  ],
}

const MENUS_AND_KEYS: HelpPage = {
  id: 'menus',
  title: 'Menus, keys and right-click',
  summary: 'Six menus, one palette, and one list behind all of them.',
  section: 'Keeping your work',
  keywords: ['shortcut', 'keyboard', 'command palette', 'context menu', 'preferences'],
  blocks: [
    {
      kind: 'para',
      text: 'There are six menus: File, Edit, Insert, Markers, View and Help. Every row in every one of them, every keyboard shortcut, every right-click item and every entry in the command palette comes from one list — so a menu row and its key can never say different things.',
    },
    {
      kind: 'facts',
      items: [
        { term: '⌘K', note: 'The command palette: everything the studio can do, one search box away, from anywhere.' },
        { term: '⌘,', note: 'Preferences — your pace, the writing width, right-click, the theme, your keys, and what protects your work.' },
        { term: 'An action that does not apply', note: 'is greyed, never hidden. If you cannot see it, it is not there; if it is grey, it will come back.' },
        { term: 'F8', note: 'Moves to the button on the notice at the bottom of the window, such as Undo. Esc closes the notice.' },
      ],
    },
    {
      kind: 'para',
      text: 'Right-click over selected words in the manuscript opens the studio’s own menu: Bold, Italic and Underline, Cut, Copy and Paste, Undo and Select all, then Add comment and Link source passage. The studio’s other acts on chosen words are in the Edit, Insert and Markers menus, and many are on the toolbar too. Right-click a plain caret and the browser’s menu appears instead, so spelling suggestions and “Add to dictionary” still work — a page cannot recreate those. Preferences > Editor can turn the studio’s menu off in the writing altogether if you would rather always have the browser’s.',
    },
    {
      kind: 'para',
      text: 'Preferences > Shortcuts lists every key the studio claims. It shows them; it does not rebind them.',
    },
  ],
}

function formatsPage(): HelpPage {
  return {
    id: 'formats',
    title: 'Formats and project types',
    summary: 'What a project starts with, and what a document is written in.',
    section: 'Keeping your work',
    keywords: ['youtube video', 'long video', 'short', 'newsletter', 'campaign', 'podcast', 'message', 'copy deck', 'template', 'new project'],
    blocks: [
      {
        kind: 'para',
        text: 'A PROJECT TYPE is the kind of writing job you are starting, such as “YouTube video”. A FORMAT is what one document inside it is written in — “Video script”. A YouTube video project contains a Script document in the Video script format.',
      },
      {
        kind: 'para',
        text: 'New project offers a YouTube video, a Campaign and a Podcast. A YouTube video is a script, its packaging, and what the edit needs. A Campaign is one message and every asset cut from it. It starts with a Message document, where you write the one thing the campaign promises and the few ideas it carries. From there you write the assets: an email, a thread, an article, each started from the Message. Hand off gives you the copy deck — every piece of copy in one folder, ready to approve and to build from. A Campaign has no Packaging, because copy is not published to a platform. A Podcast is one show. Its episodes, its ideas, its guests, its questions and what every episode has are pages of the project, and Hand off makes the folder of the episode that is open.',
      },
      {
        kind: 'facts',
        // Read from the pack rather than listed here, so adding a format adds a row and
        // this page cannot fall behind what the studio actually ships. A format has no
        // blurb of its own to borrow, so the sentence states the two things it really
        // declares: what its length is measured in, and the pace it is counted at — plus
        // (ADR 0042 §1) where that pace comes from, the same citation `tempoSource`
        // carries everywhere else, so this page cannot print a bare number the rest of
        // the studio always labels.
        items: listOfferedFormats().map((format) => ({
          term: format.label,
          note:
            !statesAPace(format)
              ? `Its structure starts from ${format.structureTemplate.length} section${format.structureTemplate.length === 1 ? '' : 's'}.`
              : `Counted at ${format.tempoWpm} words a minute, and measured in ${format.lengthUnit === 'run-min' ? 'running minutes' : format.lengthUnit === 'sec' ? 'seconds' : format.lengthUnit}.${format.tempoSource ? ` ${format.tempoSource}` : ''}`,
        })),
      },
      {
        kind: 'facts',
        // ONE row, on the page that already explains the Campaign and its copy deck
        // (ADR 0231). It names the three File-menu rows because that is the only route
        // to the act, and stops there: the words on the tree rows say the rest on sight.
        items: [
          {
            term: 'More than one Message',
            note: 'A campaign can hold several Messages — whole alternatives written from the same brief. One of them goes in the hand-off, and File > Use this one in the hand-off says which. File > Set aside keeps one in the project and out of the folder; File > Bring back returns it.',
          },
        ],
      },
      {
        kind: 'para',
        text: 'A YouTube video project holds exactly one Script and the documents that belong to the same video’s job — the job is one video. A Short can be added two ways, because both are part of the job: mark a passage in the script and promote it, or start an original one with File > Add document > Add a Short, planned alongside the episode and shot with it. The newsletter, thread and article versions come from File > Add document > Add document from Script, so they always start from your own words. A follow-up video is a new project.',
      },
      {
        kind: 'para',
        text: 'Formats are data, not code. Which nodes a project’s tree shows, which limits Packaging counts against, which outputs Deliverables offers and what a handoff folder holds are all declared by the type, which is why a project with nothing behind a node simply does not show that node.',
      },
    ],
  }
}

/**
 * ONE DOCUMENT, MANY OUTPUTS (N9, ADR 0038). Built from the packs, so the list of what a
 * document turns into is the same list the File menu offers and cannot fall behind it.
 *
 * It carries the two sentences a writer would otherwise have to discover: the copy is
 * theirs the moment it exists, and the line at the top of it is about SAVES, not about
 * whether the words differ.
 *
 * **Every source Format, not the Script alone (ADR 0167).** The page used to read one id
 * out of the registry by hand — `format.long-video` — so it described the video's row and
 * only the video's targets, which is the same defect the menu label carried one level up.
 * A Format that declares `repurposeTargets` is a document others are cut from, whatever
 * project type it belongs to, so the page is now the list of those Formats and names each
 * one's menu row in that Format's own source role.
 */
function repurposingPage(): HelpPage {
  const formats = listOfferedFormats()
  const sources = formats.filter((format) => repurposeTargetsFor(format, formats).length > 0)
  // Every Format any source turns into, deduped, in the order the sources declare them.
  const targets = sources.flatMap((format) => repurposeTargetsFor(format, formats))
    .filter((target, i, all) => all.findIndex((other) => other.id === target.id) === i)
  // "Add document from Script", "Add document from Message" — the same rows the File menu
  // draws, named by the same pack field (`sourceRoleLabel`).
  const rows = sources
    .map((format) => `Add document from ${sourceRoleLabelFor(format) ?? format.label}`)
    .join(', ')
  return {
    id: 'new-from-script',
    title: 'One document, many outputs',
    summary: 'Start another document from the one your project is written from.',
    section: 'Keeping your work',
    keywords: ['repurpose', 'newsletter', 'thread', 'article', 'derive', 'stale', 'reuse'],
    blocks: [
      {
        kind: 'para',
        text: `File > Add document > ${rows} — or right-click the open document in the project tree — makes a new document in the same project. The row names the document you are writing from, so it says Script in a video project and Message in a campaign. From a script the new document holds the script’s own sections, copied exactly as you wrote them, formatting and all. From a Message it starts empty, with its own parts; started from a pillar, each part has the pillar’s name as a keyword. Either way the writing is yours to do.`,
      },
      {
        kind: 'facts',
        // Read from each source Format's own `repurposeTargets`, so this page and the menu
        // are the same list. A pack that declares another target adds a row to both.
        items: targets.map((target) => ({
          term: target.label,
          note: `Its own structure${
            target.lengthUnit === 'posts'
              ? ', measured in posts — one section is one post.'
              : target.lengthUnit === 'words'
                ? ', measured in words.'
                : ', measured in reading minutes.'
          }`,
        })),
      },
      {
        kind: 'para',
        text: 'A script’s sections land by ROLE where the two formats agree — a script’s hook becomes a thread’s hook, its CTA becomes the closing post — and everything else lands in the format’s own body slot, in the order you wrote it. Empty slots the first document had nothing for stay empty, exactly as a blank document of that format would.',
      },
      {
        kind: 'para',
        text: 'A derived document says at the top where it came from, and whether that document has been saved since. It says SAVED, not "out of date", because saves are what the studio actually knows — it has not compared a word of the two, and it never will: you have been rewriting this one on purpose. Nothing is ever updated for you. “See what changed there” opens that document’s Version history on its newer save, with what changed since the save this one came from, so you can decide what, if anything, to carry over by hand.',
      },
      {
        kind: 'para',
        text: 'A Short is not on this list, and that is deliberate: a Short is cut from one marked section, so it has its own better route — mark the section, then “Make this a Short document”, which carries the mark, the opening line, the title, the cover line and the description with it.',
      },
    ],
  }
}

/**
 * Every page, in the order the list shows them. Built rather than declared, because
 * seven of them read the packs — so a pack change moves the Help page with it.
 */
/**
 * FORMATTING (ADR 0035). Documents only what shipped, and says out loud the two things a
 * writer would otherwise discover the hard way: which outputs drop it, and what italic
 * does to Arabic.
 */
const FORMATTING: HelpPage = {
  id: 'formatting',
  title: 'Bold, italic and the rest',
  summary: 'Seven marks over your words — six everywhere, one for a spoken script.',
  section: 'Writing',
  keywords: ['bold', 'italic', 'underline', 'strikethrough', 'strike', 'highlight', 'colour', 'color', 'format', 'emphasis', 'stress', 'delivery'],
  blocks: [
    {
      // "A small bar appears over them" named the floating selection bar ADR 0055
      // removed; corrected to the standing toolbar rather than left stale.
      kind: 'para',
      text: 'Select some words, then reach for the toolbar above the page: bold, italic, underline, strikethrough, highlight and text colour. ⌘B, ⌘I and ⌘U cover the first three and ⌘⇧X strikes through; highlight and text colour are on the toolbar and in the Edit menu — the toolbar is the quick way, never the only way. A strikethrough draws a line through the words but changes nothing else: they are still counted, still on both clocks and still read out, because it is a mark over your text, not a way to cut it (for that, delete the words or use Cuts).',
    },
    {
      kind: 'para',
      text: 'Highlight and text colour open a short list of NAMED colours — Green, Blue, Teal, Purple for a highlight. The name is what is stored, not the colour itself, which is why the same highlight looks right in both themes. There is no yellow, because the studio has one palette and no yellow is in it: a swatch called Yellow that painted something else would be worse than not offering it.',
    },
    {
      // Emphasis (ADR 0091) is its own paragraph rather than folded into the six above,
      // because it genuinely differs from them on the one thing that matters here: which
      // Formats offer it at all.
      kind: 'para',
      text: 'A seventh, Emphasis mark, sits right after Strikethrough on the toolbar: a thin line above a word or phrase, marking it for the reader to stress aloud when the script is delivered — the broadcast script convention some call "woodshedding". It is offered only on a Video script or a Short, the two Formats with a spoken read; a Newsletter, Thread or Article greys the row and says why, the same as every other control this studio disables rather than hides.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Where it shows up',
          note: 'In the writing, in the teleprompter, on the handoff page, and in the Email HTML export.',
        },
        {
          term: 'Where it is dropped',
          note: 'Plain text, Markdown, Script + sources, the teleprompter .txt, the captions and every CSV. A prompter file is defined by being unadorned and a caption is plain text by design — so the formatting is left out rather than turned into ** and == characters your text never had.',
        },
        {
          term: 'What it does NOT change',
          note: 'Your words. Formatting is kept beside the text, not inside it, so Find, Replace, the word count and both clocks read exactly what they read before.',
        },
        {
          term: 'Italic and Arabic',
          note: 'Arabic script has no italic form. Every application, this one included, slants the upright letters instead. The button still works; it is worth knowing that what you get is a slant rather than a different typeface.',
        },
      ],
    },
    {
      kind: 'para',
      text: 'A line break inside a paragraph is ⇧⏎ — the line below sits tight against the one above, with no paragraph gap. Plain ⏎ still starts a new paragraph, and it never starts a new section: sections are a decision, made with the + beside one or from Insert > Section.',
    },
  ],
}

/**
 * THE TELEPROMPTER LENS (ADR 0036 §1; view options ADR 0083). Every figure here is
 * measured or labelled (R10). The view options — speed, cue line, mirror and
 * readability — sit behind a settings gear; Mirror is a paint-only flip the owner decided
 * IN on 2026-08-23, reversing the earlier "no mirror mode" (ADR 0083).
 */
const TELEPROMPTER: HelpPage = {
  id: 'teleprompter',
  title: 'The teleprompter',
  summary: 'The script as the presenter will read it — at prompter size, playing at the speaking clock.',
  section: 'Writing',
  keywords: ['prompter', 'autocue', 'read', 'aloud', 'voice', 'camera', 'scroll', 'speed', 'wpm'],
  blocks: [
    {
      kind: 'para',
      text: 'View > Teleprompter, or the chip at the top of the page, shows the script at prompter size: one complete sentence to a line, a narrow column, and each section under its own bracketed cue. It cannot be edited here.',
    },
    {
      kind: 'para',
      text: 'It shows the text the Teleprompter script (.txt) export writes, without your research, comments, delivery marks and translations.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Play',
          note: 'Scrolls the whole script in the time the speaking clock says it takes. Change your pace in Preferences and this changes with it.',
        },
        {
          term: 'Rehearse timings',
          note: 'Read the script aloud and press Next, or the right arrow, as you finish each section. At the end, keep the timings or not. Kept ones show as Your read in the Outline and the Inspector, where you can also use them as your speaking pace or clear them.',
        },
        {
          term: 'Record the read',
          note: 'The same, with your microphone on. Play each section back from the Inspector. The last recording is kept, in this browser only.',
        },
        {
          term: 'Font and size',
          note: 'Under the gear, one of each for Arabic and for English, from 24pt to 120pt. The right size depends on how far you are from the screen.',
        },
        {
          term: '“About N words a screen”',
          note: 'An estimate from the type size, the column width and how much of the view you can see.',
        },
        {
          term: 'Mirror',
          note: 'Under the gear. Flips the script left to right, for reading through a beam-splitter glass.',
        },
        {
          term: 'View options (the gear)',
          note: 'A scroll speed over your pace, with the words a minute it comes to, a cue line, focus on the current line, a countdown before the scroll, line spacing, column width, a dark or light reading theme and text alignment. Space plays or pauses; Home or Escape goes back to the top; the arrows change speed and the brackets jump section.',
        },
      ],
    },
    {
      kind: 'para',
      text: 'To hear the writing instead, use View > Read Aloud. A voice reads from the caret and each word is marked on the page; change the sentence it is saying and it waits for you to press Play. The gear holds the speed and a voice for each language. It uses only the voices on your device, and more can be added in the device’s own settings.',
    },
  ],
}

/**
 * THE PREVIEW LENS (ADR 0074). It plays the script through as a video mockup on the
 * studio's own estimated clock — the same clock the chapters and the status bar read.
 * Everything on the stage is a drawing or a labelled frame; there is no footage and no
 * audio, because the studio ends before the shoot.
 */
const PREVIEW: HelpPage = {
  id: 'preview',
  title: 'The preview',
  summary: 'The script played through as a video mockup — captions, on-screen text, quote cards and camera angles at the moment each is anchored to.',
  section: 'Writing',
  keywords: ['preview', 'play', 'scrub', 'seek', 'timeline', 'captions', 'lower third', 'quote card', 'camera', 'angle', 'overlay'],
  blocks: [
    {
      kind: 'para',
      text: 'View > Preview, or the chip at the top of the page, plays the script through as a mock video frame: the words read past on the speaking clock, and your captions, on-screen text, quote cards and camera-angle calls appear over them at the moment each one is anchored to. It cannot be edited here.',
    },
    {
      kind: 'para',
      text: 'Press Play to watch it read through, or drag the seek bar to jump to any moment and see what is on screen then. Both run on the studio’s own estimated clock — your words at your pace, plus any held silence, so every time has a ~ in front of it.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'The seek bar and the time',
          note: 'Drag the playhead and the frame, the captions and the camera angle all follow. The ~ time is the estimate at that position.',
        },
        {
          term: 'Captions · On-screen text · Quote cards · Camera angle',
          note: 'Each is drawn from what you already wrote — the caption draft, your lower thirds and quote cards, and each shot row’s delivery (main / cam 1 / cam 2). A layer only offers a toggle when your document actually carries it.',
        },
        {
          term: 'It is a drawing, never footage',
          note: 'A camera angle is a labelled frame, not a feed; an on-screen graphic is a drawing of where the words sit, never a file. The studio shows how it will look — it does not shoot it.',
        },
        {
          term: 'Show and hide a layer',
          note: 'Captions has its own button; the Layers control holds the rest. Turning a layer off only changes what the preview shows — it never touches the caption, the note or the shot row itself.',
        },
      ],
    },
  ],
}

/** TRANSLATIONS of the script, aligned by section (de-personalization #6). */
const TRANSLATIONS: HelpPage = {
  id: 'deliverable.translations',
  title: 'Translations',
  summary: 'The script in other languages, paragraph by paragraph — written by you, never machine-translated.',
  section: 'The pipeline',
  keywords: ['translation', 'translated', 'language', 'captions', 'subtitles', 'dubbing', 'multilingual', 'keep as-is', 'do not translate', 'verbatim', 'attested', 'quote'],
  blocks: [
    {
      kind: 'para',
      text: 'A translation is the script’s own words in another language. Add as many languages as you need, and write each one beside the script’s own paragraphs. The studio never translates for you; you type or paste each language yourself.',
    },
    {
      kind: 'para',
      text: 'To keep a phrase as-is — a brand, a legal name, a quotation — select it in the script and choose “Keep as-is (do not translate)” from Insert or the toolbar. It gets a dashed underline in the script, and the phrase is listed beside its paragraph here as “keep verbatim”, for a translator. In the hand-off page it is marked “[kept as-is]”.',
    },
    {
      kind: 'para',
      text: 'Captions fall out of each language: open Captions and pick one for its caption draft, split by the same rules as the original. A language you have not written anything in yet has no captions.',
    },
    {
      kind: 'para',
      text: 'An exact quote can have a translation of its own: Add a translation is on its source link in the Inspector and on its quote card. It is a draft until you tick Attested, which puts your name and the day on it. Change a word and it is a draft again. Captions in that language use the attested words for the quote, and the hand-off has both.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Not counted, not timed',
          note: 'A translation is not in the word count, the reading or speaking clock, the autocue or the teleprompter.',
        },
        {
          term: 'Aligned to the script',
          note: 'Each language’s text is kept per section and edited paragraph by paragraph, beside the script’s own words.',
        },
        {
          term: 'No transcript here',
          note: 'What was said on the day is a post-production record. The studio ends at Hand off, before the shoot.',
        },
      ],
    },
  ],
}

const SHARING: HelpPage = {
  id: 'sharing',
  title: 'Sharing a project',
  summary: 'Share a project, and work in it with other people at the same time.',
  section: 'Working with others',
  keywords: ['share', 'invite', 'editor', 'commenter', 'viewer', 'owner', 'suggest', 'suggestion', 'approve', 'approval', 'together', 'people', 'offline', 'leave', 'transfer', 'account'],
  blocks: [
    {
      kind: 'para',
      text: 'A shared project opens in the same studio for everyone in it, with every document, the brief, the materials, comments and versions. You need an account to share one or to open one shared with you.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Share',
          note: 'Share at the top right of the editor, or File > Share…. Add people by email and give each a role, or let anyone who has the link open it, signed in or not.',
        },
        {
          term: 'Owner',
          note: 'The person who made the project, or whoever accepted ownership since. Only the owner can transfer ownership or delete the project.',
        },
        {
          term: 'Editor',
          note: 'Changes anything in the project, adds people, changes their roles and removes them, except the owner.',
        },
        {
          term: 'Commenter',
          note: 'Reads, comments, replies, suggests edits and approves. On a phone the page says “Commenting” at the top.',
        },
        {
          term: 'Viewer',
          note: 'Reads only. The page says “View only” at the top.',
        },
        {
          term: 'Some pages',
          note: 'Under the role, Some pages lists the project’s folders and pages, with Facts, Names and terms and Materials above them. The person gets what you tick, and a page put in a ticked folder later. They can change only those pages, and cannot share or hand off. In the menu on their row, Some pages… changes the choice.',
        },
        {
          term: 'Until…',
          note: 'A person’s last day, on some pages or all of them. When that day ends, in the project’s time zone, the project closes for them. What they wrote stays, with their name. Their row in Share shows the day, and Until… there changes it.',
        },
        {
          term: 'Request edit access',
          note: 'Beside the mode button or “View only”, and in More on a phone. Add a note if you want, then Send request: the owner and the editors are asked to make you an editor.',
        },
        {
          term: 'Suggesting',
          note: 'The mode button at the top right, or View > Mode, switches between Editing, Suggesting and Viewing. In Suggesting, what you type and delete becomes a suggestion in your colour, with a card in the margin; a commenter cannot switch to Editing. An editor accepts or rejects each one from its card, or all at once from Edit > Review suggested edits. A commenter can reject their own.',
        },
        {
          term: 'Approve',
          note: 'File > Approvals approves the page or the section you are in, a film’s shot whole, and so does Approve under Answers in Properties. On a phone a commenter has Approve at the foot of the page. A picture has its own, on its page in Materials. Answers lists who approved and when. Nobody can approve in somebody else’s name.',
          phone: { note: 'A commenter has Approve and Request a change at the foot of the page. Properties > Answers lists who approved and when, and the ⋯ at a section’s heading has Approve section. A picture has its own, on its page in Materials.' },
        },
        {
          term: 'Changed since approved',
          note: 'An approval covers the words it was given for. When a section’s words change, that section says so and the page’s row counts what is still approved, as in “6 of 7”. Compare shows the approved words under the section, and Put back returns them. Undo brings the approval back, and moving a section does not affect it.',
        },
        {
          term: 'Request a change',
          note: 'File > Approvals > Request a change…. What you write is a comment on the words you selected, or on the page.',
        },
        {
          term: 'Who is here',
          note: 'The faces left of Share are the other people here now, faded while their studio is out of sight. Click one to follow that person: their document opens and the page keeps their caret in view, until you click Stop following or move on yourself. Their carets carry their names.',
        },
        {
          term: 'Requests',
          note: 'While someone asks for access, Share has a dot. In the Share window, Review shows each request with its note: pick a role, then Approve or Deny. Untick Notify to approve without an email.',
        },
        {
          term: 'Saving as it changes',
          note: 'In a project on your account, shared or not, every change is saved as you make it, so Save stays greyed, and the footer says Saved. When changes are slow to reach the server, it says Syncing, with how many are waiting.',
        },
        {
          term: 'Offline',
          note: 'Every project on your account is kept on this computer, so it opens and edits here without a connection. The footer says Offline, then Saved to this device, and your changes are sent when you are back; a notice says so once they are. If others changed the project meanwhile, it says there may be conflicts, and Review opens Version history on the page as you had it, kept there under your name with the time. If those changes took out words somebody else wrote while you were offline, the page before them is kept too, that person is also told, and Review shows the two pages. A tab with changes not yet sent asks before it closes.',
        },
        {
          term: 'Version history',
          note: 'File > Version history > See version history lists the project’s versions, newest first, with a dot for each person who changed something, in the colour of their cursor. Versions are kept for 30 days. Name a version to keep it. Restoring a version adds a new one and deletes nothing.',
        },
        {
          term: 'Leave',
          note: 'Anyone but the owner can leave, from the Share window or from the project’s menu in your projects. You lose access.',
        },
        {
          term: 'Deleted documents',
          note: 'A document deleted in a project on your account leaves it for everyone in it and is kept with the project, not in your own Trash. File > Show deleted documents lists them, and anyone who can edit can restore one.',
        },
        {
          term: 'Deleting your account',
          note: 'Deleting your account deletes every project you own, for everyone in it. The confirmation names the ones other people are in before you delete.',
        },
        {
          term: 'Transfer ownership',
          note: 'The owner picks it from a person’s role in the Share window. That person gets an email and has to accept; the old owner becomes an editor. One transfer waits at a time.',
        },
        {
          term: 'Stop sharing',
          note: 'Remove each person from People with access, then set General access to Restricted.',
        },
      ],
    },
  ],
}

/** Listed while a podcast is in the studio (`lateTypes.ts`). */
const PODCAST: HelpPage = {
  id: 'podcast',
  title: 'A podcast’s episodes',
  summary: 'An episode from the first idea to the recording, its questions and its guest, and the season in one table.',
  section: 'The pipeline',
  keywords: ['podcast', 'episode', 'season', 'trailer', 'bonus', 'stage', 'number', 'show', 'template', 'idea', 'intro', 'outro', 'question', 'interview', 'guest', 'sheet'],
  blocks: [
    {
      kind: 'list',
      steps: true,
      items: [
        'Write what every episode has in Episode template.',
        'Keep an idea in Ideas, with what you know about it.',
        'Start the episode from the idea, or with New episode.',
        'Choose its guest, and write what you know about them on their page.',
        'Write its topics and its questions.',
        'Give each part its length. Add the breaks and the sponsor reads.',
        'Open the run of show, and cut the episode to its target.',
        'Send the guest their sheet.',
        'Hand it off.',
        'Change its stage as it is recorded, edited and published.',
      ],
    },
    {
      kind: 'para',
      text: 'A podcast opens on Episodes. Click a title to open the episode, or anywhere else on its row to see its facts in the Inspector. A column’s heading sorts by it; the third click gives the season’s order back.',
      phone: 'A podcast’s screen lists the next three episodes, then All episodes. Tap one to open it. Its facts are in Properties.',
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Order',
          note: 'Drag a row to its place. With the keyboard, the arrow keys go from row to row, Alt and an arrow moves the episode, and Return opens it.',
          phone: { note: 'Tap Edit, then drag a row by its handle. Hold a row for Move up and Move down.' },
        },
        {
          term: 'Number',
          note: 'Counted from the season’s order, from 1. Type a number and it stays, and the ones after it count on from there. A published episode keeps its number wherever it is moved.',
        },
        {
          term: 'Season',
          note: 'Type a new number in an episode’s Season to start one.',
        },
        {
          term: 'Stage',
          note: 'Draft, Ready to record, Recorded, Edited or Published. Choose it in the row, in any order.',
          phone: { note: 'Draft, Ready to record, Recorded, Edited or Published. Choose it in Properties, or hold the row.' },
        },
        {
          term: 'Type',
          note: 'Full, Trailer or Bonus. A trailer and a bonus have no number.',
        },
        {
          term: 'Length',
          note: 'How long the episode runs at its pace, and by how much it is over its runtime target.',
        },
      ],
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Episode template',
          note: 'Write the intro, the outro and any part the show has every time in Episode template. The episode’s own parts go where “The episode” stands. Drag the others before or after it, and set the runtime target every episode starts with. For the guest is not in the episode: it goes on every guest’s sheet.',
        },
        {
          term: 'New episode',
          note: 'Press New episode, or choose it in the File menu, and pick Interview, Conversation or Solo. It opens with the template’s parts, in the latest season, with the next number.',
          phone: { note: 'Tap + on the podcast’s screen, then New episode, and pick Interview, Conversation or Solo. It opens with the template’s parts, in the latest season, with the next number.' },
        },
        {
          term: 'Start episode',
          note: 'To start one from an idea, right-click it in the project tree, or put the cursor in it and press Start episode in the Inspector. The episode takes the idea’s title, and its notes are the first part. The idea stays in Ideas, with the episode’s number beside it in the project tree.',
          phone: { note: 'To start one from an idea, tap the idea and choose Start episode in its menu or in Properties. The episode takes the idea’s title, and its notes are the first part. The idea stays in Ideas, and its Episode row opens the episode.' },
        },
        {
          term: 'Changed in the template',
          note: 'Episodes already started keep their words. In a part whose words changed in the template, the Inspector shows them as they were and as they are now. Use the template’s current text puts the new words in, while the part has not been rewritten. Mark as caught up keeps the part as it is.',
          phone: { note: 'Episodes already started keep their words. In a part whose words changed in the template, Properties has Changed in the template, with the words as they were and as they are now. Use the template’s current text puts the new words in, while the part has not been rewritten. Mark as caught up keeps the part as it is.' },
        },
      ],
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Questions in an episode',
          note: 'In a topic of an interview or a conversation, each paragraph is a question with its number beside it. Return starts the next question. Shift and Return starts a line under it, for what to ask next. The number is not in the text: it is not copied, exported or counted.',
        },
        {
          term: 'Questions beside the episode',
          note: 'Choose it in the View menu to read the show’s questions next to the page. Insert puts one after the question the cursor is in, or drag it to its place. Each says which episodes have it; press an episode’s number to go there.',
          phone: { term: 'Questions', note: 'Choose it in the page’s More menu to read the show’s questions over the page. Insert puts one after the question the cursor is in. Each says which episodes have it; tap an episode’s number to go there.' },
        },
        {
          term: 'Add to Questions',
          note: 'To keep a question for other episodes, put the cursor in it, or select several, then choose a theme in Add to Questions in the Edit menu. They are kept in the show’s Questions, where a theme is a section.',
          phone: { note: 'To keep a question for other episodes, tap it, then tap Insert, Add to Questions and a theme. They are kept in the show’s Questions, where a theme is a section.' },
        },
      ],
    },
    {
      kind: 'facts',
      items: [
        {
          term: 'Guest',
          note: 'Choose who is on the episode in the Inspector, one guest or several, or press New guest and type the name. A guest’s page lists the episodes they are in.',
          phone: { note: 'Choose who is on the episode in Properties, one guest or several, or tap New guest and type the name. A guest’s page lists the episodes they are in.' },
        },
        {
          term: 'Guest beside the episode',
          note: 'Choose it in the View menu to read the guest’s page next to the episode. Insert makes a line of To talk about a topic of the episode, or drag it to its place.',
          phone: { term: 'Guest beside the episode', note: 'Choose Guest in the page’s More menu to read the guest’s page over the episode. Insert makes a line of To talk about a topic of the episode.' },
        },
        {
          term: 'Guest’s sheet',
          note: 'What the guest is sent before the recording, under Deliverables: the titles of the topics, and For the guest from the template. The questions and everything else stay with you. Untick a topic to leave it off. Print it, download it as Word, or send it as a page.',
          phone: { note: 'What the guest is sent before the recording, under Deliverables: the titles of the topics, and For the guest from the template. The questions and everything else stay with you. Untick a topic to leave it off. Print, Download Word and Send a page… are in More.' },
        },
      ],
    },
  ],
}

/** Listed while a project whose parts say how they are said is in the studio (`lateTypes.ts`). */
const PODCAST_PARTS: HelpPage = {
  id: 'podcast-parts',
  title: 'The parts of an episode',
  summary: 'How each part is said and how long it is, the breaks, what a sponsor asked for, the run of show, the chapters, and the folder.',
  section: 'The pipeline',
  keywords: ['podcast', 'said', 'notes', 'unscripted', 'length', 'break', 'ads', 'sponsor', 'must say', 'sound cue', 'music', 'tease', 'run of show', 'rundown', 'over', 'target', 'cut', 'chapters', 'timestamps', 'youtube', 'apple podcasts', 'spotify'],
  blocks: [
    {
      kind: 'facts',
      items: [
        {
          term: 'Said',
          note: 'Word for word, From notes or Unscripted. Choose it in the Inspector.',
          phone: { note: 'Word for word, From notes or Unscripted. Choose it in Properties.' },
        },
        {
          term: 'Length',
          note: 'Type 8 for eight minutes, or 8:30. A part read word for word takes its words’ time until you type one. The status bar adds them up.',
          phone: { note: 'Type 8 for eight minutes, or 8:30. A part read word for word takes its words’ time until you type one. The Outline adds them up.' },
        },
        {
          term: 'Break',
          note: 'Insert > Add break. Its length is called Ads. Words you write in it are said going in, and add their own time.',
          phone: { note: 'Insert, then Add break. Its length is called Ads. Words you write in it are said going in, and add their own time.' },
        },
        {
          term: 'Sponsor read',
          note: 'Insert > Add sponsor read. Type what the sponsor asked for under Must say, one to a line. A line is ticked while its words are in the read, and Review writing lists the ones that are missing. Capitals and Arabic diacritics make no difference.',
          phone: { note: 'Insert, then Add sponsor read. Type what the sponsor asked for under Must say in Properties, one to a line. A line is ticked while its words are in the read, and Review writing lists the ones that are missing. Capitals and Arabic diacritics make no difference.' },
        },
        {
          term: 'Tease',
          note: 'Mark the words going into the break as a setup, and the part that answers them as the payoff, from the Markers menu. The payoff can be in a later episode.',
          phone: { note: 'Mark the break as a setup and the part that answers it as the payoff, from each one’s More. The payoff can be in a later episode.' },
        },
        {
          term: 'Sound cue',
          note: 'What is heard as the part starts. Type it in the Inspector, and it stands over the part’s words.',
          phone: { note: 'What is heard as the part starts. Type it in Properties, and it stands over the part’s words.' },
        },
        {
          term: 'Run of show',
          note: 'View > Run of show. Every part with when it starts, and the end of the show against its target. Press a length to change it. Drag a row to move the part, or press Alt and an arrow key.',
          phone: { note: 'More, then Run of show. Every part with when it starts, and the end of the show against its target. Tap a part to change it, or Edit to move one.' },
        },
        {
          term: 'If it runs long',
          note: 'Choose which parts go first in the Inspector. The run of show lists them under Cut first, each with when the show would end. A part you cut goes to Cuts. A break and a sponsor read stay.',
          phone: { note: 'Choose which parts go first in Properties. The run of show lists them under Cut first, each with when the show would end. A part you cut goes to Cuts. A break and a sponsor read stay.' },
        },
        {
          term: 'Chapters',
          note: 'Under the episode’s Deliverables. Every part with a title is one, with ≈ and the time its length gives until you know the real one. After the edit, press Times from the cut… and paste the editor’s list or choose its file, or press a time and type it; the down arrow goes to the next. Untick a part to leave it out. New chapter… adds one that starts inside a part. Copy gives the lines for YouTube, Apple Podcasts and Spotify. Ads your host puts in later move the times.',
          phone: { note: 'In the episode’s Deliverables. Every part with a title is one, with ≈ and the time its length gives until you know the real one. After the edit, tap Times from the cut… and paste the editor’s list or choose its file, or tap a part and type its time. Turn Chapter off to leave a part out. New chapter… adds one that starts inside a part. Copy, in More, gives the lines for YouTube, Apple Podcasts and Spotify. Ads your host puts in later move the times.' },
        },
        {
          term: 'Hand off',
          note: 'Open the episode and press Hand off. Its folder has the script, for the prompter and as a document, the run of show, to print and as a spreadsheet, the guest’s sheet once the episode has a guest, and the chapters once their times are the finished file’s. The brief, the episode template, the guest’s page, the research and the comments go in if you tick them.',
          phone: { note: 'Open the episode, go back to the podcast and tap Hand off. Its folder has the script, for the prompter and as a document, the run of show, to print and as a spreadsheet, the guest’s sheet once the episode has a guest, and the chapters once their times are the finished file’s. The brief, the episode template, the guest’s page, the research and the comments go in if you tick them.' },
        },
      ],
    },
  ],
}

export function buildHelpPages(): HelpPage[] {
  return [
    GETTING_STARTED,
    PROJECT_TREE,
    PIPELINE,
    WRITING,
    INLINE_MENUS,
    FORMATTING,
    TELEPROMPTER,
    PREVIEW,
    RESEARCH,
    CRAFT,
    BRIEF,
    NAMES_AND_TERMS,
    FACTS,
    FIND_IN_PROJECT,
    SENT_AND_UNTIL,
    ASK_AND_CATCH_UP,
    KEYWORDS,
    packagingPage(),
    deliverablesOverviewPage(),
    handoffPage(),
    TRANSLATIONS,
    shotListPage(),
    ...screenNotePages(),
    captionsPage(),
    dubbingScriptPage(),
    pronunciationPage(),
    shortsPage(),
    teaserPage(),
    editorHandoffPage(),
    SAVING,
    MENUS_AND_KEYS,
    formatsPage(),
    repurposingPage(),
    ...(arrivedTypes().some(({ formats }) => formats.some((format) => format.stages && format.family === 'podcast')) ? [PODCAST] : []),
    ...(arrivedTypes().some(({ formats }) => formats.some(plansLengths)) ? [PODCAST_PARTS] : []),
    ...arrivedTypes().flatMap(({ help }) => help ?? []),
    SHARING,
  ]
}

/** The groups, in display order — derived, so a new page cannot land in a group nobody shows. */
export function helpSections(pages: readonly HelpPage[]): string[] {
  const seen: string[] = []
  for (const page of pages) if (!seen.includes(page.section)) seen.push(page.section)
  return seen
}
