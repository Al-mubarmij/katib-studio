/** Help for Stand-up (ADR 0262), fetched with its records. */
import type { HelpPage } from './helpPage'

export const STAND_UP_HELP: HelpPage = {
  id: 'stand-up',
  title: 'Stand-up',
  summary: 'Jokes, and every way a line has been told.',
  section: 'The pipeline',
  keywords: ['stand-up', 'comedy', 'comic', 'joke', 'jokes', 'tag', 'punchline', 'ending', 'take', 'take 2'],
  blocks: [
    { kind: 'para', text: 'Choose Stand-up in New project. Jokes is one page with a section for each joke, written the way you say it. A tag is the next line.' },
    {
      kind: 'facts',
      items: [
        { term: 'New joke', note: 'File › New joke starts one after the last.', phone: { note: 'New joke, on the + button, starts one after the last.' } },
        { term: 'Another ending', note: 'Select the words and choose Insert › Add take of the selection, or Add take in the Inspector. The new take is on the page with its words selected, so type over them. The one before is kept.', phone: { note: 'Select the words, then Insert, then Add take of the selection. The new take is on the page with its words selected, so type over them. The one before is kept.' } },
        { term: 'Which one you tell', note: 'The one on the page. The arrows under the line go to the others.' },
        { term: 'A line you cut', note: 'If its words are cut from the page, its takes stay with the joke, in the Inspector, with Put back.', phone: { note: 'If its words are cut from the page, its takes stay with the joke, in Properties, with Put back.' } },
        { term: 'A joke you wrote as a note', note: 'In the Notebook, Turn into › Joke puts it into the Jokes of a Stand-up project.' },
        { term: 'How long it takes', note: 'Say it in the Teleprompter with Rehearse timings on, and keep your read. Until then the length is worked out from the words.' },
      ],
    },
  ],
}
