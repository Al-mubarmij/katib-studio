/**
 * A COUNT'S RECORDS (ADR 0261): a question, a pile of examples, and one answer to each. The Format is a
 * document like any other and is offered in every kind of project; the type is the project the Library
 * makes for one, so somebody can count before they know what they are writing.
 *
 * WHAT IT DOES NOT DECLARE, each for a reason: no brief, since the question is the brief; no
 * deliverables and no hand-off of its own, since a count is not a piece; no lens but the outline, since
 * its page is its own.
 *
 * Fetched with a count and never at the start (`lateTypes.ts`).
 */
import type { Format, PublishItem } from '@katib/core'
import { ON_EVERY_FORMAT } from './formats'
import type { HelpPage } from './helpPage'
import type { TypeData } from './lateTypes'
import type { ProjectType } from './projectTypes'

/** The title is the question, and the one part is the writer's sentence about the answer. */
export const COUNT_FORMAT: Format = {
  id: 'format.count',
  label: 'Count',
  word: 'count',
  family: 'count',
  ownPage: 'count',
  lengthUnit: 'words',
  editorSurface: 'prose',
  structureTemplate: [],
  starts: [{ title: '' }],
  timelineLanes: [],
  previewLenses: [],
  shipPresets: ['export.docx', 'export.pdf', 'export.plaintext'],
  repurposeTargets: [],
  standaloneCreation: true,
  checkIds: ON_EVERY_FORMAT,
  methodTags: [],
}

export const COUNT_PROJECT_TYPE: ProjectType = {
  id: 'project.count',
  label: 'Count it yourself',
  blurb: 'One question, asked of every example in a list.',
  fromMaterial: true,
  documents: [{ title: '', formatId: COUNT_FORMAT.id, landing: true }],
  standaloneFormatIds: [COUNT_FORMAT.id],
  rootNodes: ['documents', 'materials'],
  deliverableSetIds: [],
}

/** The count a piece rests on, in that piece's folder. Its place there is `publish/countFile.ts`'s. */
export const COUNT_ITEM: Omit<PublishItem, 'folder'> = {
  id: 'count',
  label: 'Count',
  note: 'What was counted and when, with every example and its answer.',
  nature: 'out',
  scope: 'job',
  files: [{ artifactId: 'publish.count', filename: 'count.html', arabicName: 'العدّ' }],
}
export const COUNT_ITEM_ARABIC: Pick<PublishItem, 'label' | 'note'> = {
  label: 'العدّ',
  note: 'ما الذي عُدّ ومتى، وكل مثال وجوابه.',
}

export const COUNT_HELP: HelpPage = {
  id: 'count',
  title: 'Count it yourself',
  summary: 'One question, asked of every example in a list.',
  section: 'The pipeline',
  keywords: ['count', 'pile', 'list', 'example', 'question', 'yes', 'no', 'paste', 'csv', 'spreadsheet', 'survey', 'number', 'search results', 'count again', 'month', 'reviews', 'comments'],
  blocks: [
    { kind: 'para', text: 'Choose Count it yourself in New project, or Add a Count in File › Add document. Write a question with a yes or a no for its answer, then paste the list to ask it of.', phone: 'Choose Count it yourself in New project, or Add a Count when you add a document. Write a question with a yes or a no for its answer, then paste the list to ask it of.' },
    {
      kind: 'facts',
      items: [
        { term: 'What to paste', note: 'A list with one on each line, a page you copied, part of a spreadsheet, or the results of a search. A text or CSV file can be chosen or dropped on the page. A pile holds up to 300.', phone: { note: 'A list with one on each line, a page you copied, part of a spreadsheet, or the results of a search. A text or CSV file can be chosen. A pile holds up to 300.' } },
        { term: 'Left out', note: 'Lines that belong to the page you copied, such as its menu, are left out. Press left out to see them, and Put back on any that belong.', phone: { note: 'Lines that belong to the page you copied, such as its menu, are left out. Tap left out to see them, and Put back on any that belong.' } },
        { term: 'Take out…', note: 'Finds every line with a word in it and leaves them all out.' },
        { term: 'No, Yes and Out', note: 'Out is for an example that should not be counted. The left and right arrows answer No and Yes, and so do N and Y. The down arrow is Out, and the up arrow goes back.', phone: { note: 'Out is for an example that should not be counted. Pushing the example to the side of a button answers with it.' } },
        { term: 'The pile', note: 'One mark for each example, and the ones answered Yes stand out. Press a mark to go back to its example and answer again.', phone: { note: 'One mark for each example, and the ones answered Yes stand out. Tap a mark to go back to its example and answer again.' } },
        { term: 'Two that look alike', note: 'At the end, two examples answered Yes that may be the same thing stand together. Same one makes them one line. The number stays, and how many it is without the repeats is under it. Press ×2 to see them together again.', phone: { note: 'At the end, two examples answered Yes that may be the same thing stand together. Same one makes them one line. The number stays, and how many it is without the repeats is under it. Tap ×2 to see them together again.' } },
        { term: 'Your sentence', note: 'What the count says, in your words. Copy takes it with a line under it that says what was counted, what it came to and when.' },
        { term: 'A second pile', note: 'The + at the end takes another list and asks it the same question. The piles stand side by side, and a count holds up to three different lists.', phone: { note: 'The + at the end takes another list and asks it the same question. The piles stand one under the other, and a count holds up to three different lists.' } },
        { term: 'Count again', note: 'File › Count again asks the same question of a new list, a month later for example. The new number stands beside the old one, with the month over each. When the new count starts, the old one can be read and no longer changed. A count holds up to 12 piles.', phone: { note: 'Count again, in the menu at the top, asks the same question of a new list, a month later for example. The new number stands beside the old one, and a tap on a number shows its pile. When the new count starts, the old one can be read and no longer changed. A count holds up to 12 piles.' } },
        { term: 'Write from it', note: 'Starts a video, a podcast or a campaign from the count. The project becomes one of that kind, with your sentence in its first part. The count as it stood that day is in Materials, and ⌘-click on the sentence opens it. If you wrote no sentence, the line that Copy adds is there. In a project that has writing already, the sentence goes into the document you choose. Add to a project… puts a copy of the count in another project.', phone: { note: 'Starts a video, a podcast or a campaign from the count. The project becomes one of that kind, with your sentence in its first part. The count as it stood that day is in Materials. To open it from the sentence, tap the sentence, then Insert. If you wrote no sentence, the line that Copy adds is there. In a project that has writing already, the sentence goes into the document you choose. Add to a project… puts a copy of the count in another project.' } },
        { term: 'Hand off', note: 'The folder has a page with the count in it, every example and its answer.' },
        { term: 'Leaving in the middle', note: 'The count opens at the first example with no answer.' },
        { term: 'With other people', note: 'In a shared project two people can count one pile at once. If both answer the same example, the later answer is kept. If each brings a list at the same moment, the count has both. If one counts a list again while the other is offline, the answers the other gave the old count are kept.' },
      ],
    },
  ],
}

export const TYPE_DATA: TypeData = {
  type: COUNT_PROJECT_TYPE,
  formats: [COUNT_FORMAT],
  help: [COUNT_HELP],
}
