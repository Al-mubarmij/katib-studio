import type { HelpPage } from './helpPage'

/** The Notebook's page of Help (ADR 0262). */
export const NOTEBOOK_HELP: HelpPage = {
  id: 'notebook',
  title: 'The Notebook',
  summary: 'A page to write on with nothing chosen first.',
  section: 'Writing',
  keywords: ['note', 'notes', 'notebook', 'idea', 'draft', 'quick', 'tweet', 'new', 'search', 'find', 'old', 'loose', 'inbox', 'thread', 'post', 'X', 'Instagram', 'TikTok', 'Snapchat', 'turn into', 'copy', 'publish', 'published', 'move', 'old line', 'put here', 'random', 'merge', 'select', 'several', 'day', 'date', 'calendar', 'plan', 'schedule', 'points', 'talk', 'camera', 'teleprompter', 'film'],
  blocks: [
    {
      kind: 'para',
      text: 'The Notebook is first in the Library. Press it, then + for a new note, and write. A note is called by its first line.',
      phone: 'The Notebook is first in the Library. Tap + for a new note, and write. A note is called by its first line.',
    },
    {
      kind: 'facts',
      items: [
        { term: 'Saving', note: 'A note saves as you write it.' },
        { term: 'The list', note: 'Your notes stand by the day you last changed them, the newest first.' },
        { term: 'Search', note: 'The field over the list looks through every note you have written. An Arabic word is found with or without its marks, and however its alif or hamza is written.' },
        { term: 'Folders', note: 'New folder is in the menu over the list. A note you put in one leaves the list of days. Remove folder keeps its notes.' },
        { term: 'Two languages', note: 'Each line stands on the side its own words are read from.' },
        { term: 'Where you left it', note: 'The studio opens on the page you were writing.' },
      ],
    },
    {
      kind: 'para',
      text: 'Turn into, over the page at a desk and in More on a tablet or a phone, makes a note a post, a thread, a carousel or a film for the platform you pick. The words stay the same, and one Undo takes it back. Joke puts it in the Jokes of a Stand-up project.',
    },
    {
      kind: 'facts',
      items: [
        { term: 'A thread', note: 'Each paragraph is a post, with its length under it. Return starts the next post, Shift and Return a new line in the same one, and Join puts two together.' },
        { term: 'Also for', note: 'The same words for another platform, on a page of their own with the first one beside it.' },
        { term: 'Copy', note: 'It copies a thread one post at a time and goes on to the next.' },
        { term: 'Open in X', note: 'It opens X’s own box with the words in it. You post them there.' },
        { term: 'Mark as published', note: 'The page leaves your notes and is kept under Published.' },
        { term: 'Move to a project', note: 'The page goes into a project you have, or starts a new one.' },
      ],
    },
    {
      kind: 'facts',
      items: [
        { term: 'Search all your writing', note: 'In Edit at a desk and in More on a phone, on any page. It finds each line with your words, in every project and in what is published. Put here brings the line in under the one you are on. The page it came from stays as it is.' },
        { term: 'Open an old note', note: 'It opens one from another day, picked at random. It is in the menu over the list.' },
        { term: 'Select notes', note: 'In the same menu. Mark the notes, then read them in the teleprompter, merge them, move them or put them in the Trash together. At a desk you can hold Command, Ctrl or Shift and press them.' },
        { term: 'Merge', note: 'One new note, in the order you marked them. The ones it was made from go to the Trash, and Undo brings them back.' },
      ],
    },
    {
      kind: 'facts',
      items: [
        { term: 'Choose a day', note: 'In More on the page, and in the menu of its row. Take off this day is beside it.' },
        { term: 'Calendar', note: 'It is under the list once a note has a day, and goes with the last one. What you published stands on the day it went out, and No day holds the rest.' },
        { term: 'Another day', note: 'At a desk, drag a note to it. On a phone, hold the note and choose the day.' },
      ],
    },
    {
      kind: 'facts',
      items: [
        { term: 'Points', note: 'In View at a desk and in More on a phone. It shows a note one line at a time, large, with the next line under it. Tap, or press the space bar or an arrow, to go on.' },
        { term: 'Several in the teleprompter', note: 'Select the notes, then press Teleprompter. They run one after another in the order you marked them, each with its name before it.' },
      ],
    },
  ],
}
