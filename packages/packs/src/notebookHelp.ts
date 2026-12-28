import type { HelpPage } from './helpPage'

/** The Notebook's page of Help (ADR 0262). */
export const NOTEBOOK_HELP: HelpPage = {
  id: 'notebook',
  title: 'The Notebook',
  summary: 'A page to write on with nothing chosen first.',
  section: 'Writing',
  keywords: ['note', 'notes', 'notebook', 'idea', 'draft', 'quick', 'tweet', 'new', 'search', 'find', 'old', 'loose', 'inbox'],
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
        { term: 'Two languages', note: 'Each line stands on the side its own words are read from.' },
        { term: 'Where you left it', note: 'The studio opens on the page you were writing.' },
      ],
    },
  ],
}
