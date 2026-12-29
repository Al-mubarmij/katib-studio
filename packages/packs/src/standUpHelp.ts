/** Help for Stand-up (ADR 0262), fetched with its records. */
import type { HelpPage } from './helpPage'

export const STAND_UP_HELP: HelpPage = {
  id: 'stand-up',
  title: 'Stand-up',
  summary: 'Jokes, every way a line has been told, your sets, and what happened at each gig.',
  section: 'The pipeline',
  keywords: ['stand-up', 'comedy', 'comic', 'joke', 'jokes', 'tag', 'punchline', 'ending', 'take', 'take 2', 'set', 'set list', 'running order', 'callback', 'on stage', 'print', 'gig', 'show', 'venue', 'club', 'laugh', 'told here', 'published', 'clip', 'arabic', 'english', 'translate', 'two languages'],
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
        { term: 'How long it takes', note: 'Say it in the Teleprompter with Rehearse timings on, and keep your read. Until then the length is worked out from the words, with ≈ before it.' },
        { term: 'A set', note: 'File › New set. Drag jokes into it from the list beside it, or press +. The joke in a set is the joke itself, so a word changed in one place is changed everywhere.', phone: { note: 'New set, on the + button. Add jokes has all of them to tick, and a row moves by its handle. The joke in a set is the joke itself, so a word changed in one place is changed everywhere.' } },
        { term: 'Time on stage', note: 'Type the minutes in the Inspector. The set says when it ends, and what is left or over.', phone: { note: 'Type the minutes under the jokes. The set says when it ends, and what is left or over.' } },
        { term: 'A callback', note: 'Under Calls back to, in the Inspector, choose the joke it calls. In a set, a callback told before that joke says so.', phone: { note: 'Under Calls back to, in Properties, choose the joke it calls. In a set, a callback told before that joke says so.' } },
        { term: 'A joke in two languages', note: 'Under Other language, in the Inspector, press New joke and write it with the first beside you, or choose one you have. Each keeps its own takes and callbacks. The name by the title opens the other.', phone: { note: 'Under Other language, in Properties, press New joke, or choose one you have. Each keeps its own takes and callbacks. The name under the title opens the other.' } },
        { term: 'On stage', note: 'The names of the set, with the next one largest. Tap as you begin each joke. Closed, it opens at the same joke for three hours. After the last one, Done opens the gig.' },
        { term: 'Print list', note: 'File › Print list puts the names on one sheet, as large as they fit.', phone: { note: 'In More. It puts the names on one sheet, as large as they fit.' } },
        { term: 'A gig', note: 'The place, the day and the jokes you told. Done on stage makes one, and so does File › New gig. Press Laugh, No laugh or Not told; press it again to take it back.', phone: { note: 'The place, the day and the jokes you told. Done on stage makes one, and so does New gig, on the + button. Press Laugh, No laugh or Not told; press it again to take it back.' } },
        { term: 'A line you found on stage', note: 'Press the pencil beside the joke and write it. Later, press the line: Add to the joke, File as a take, or New joke.' },
        { term: 'What a room has heard', note: 'Type the place under Next gig, in the Inspector of a set. A joke told there says so on its row, with the day. If a club was written two ways, use Same place as… in the Inspector of the gig.', phone: { note: 'Type the place under Next gig, below the jokes of a set. A joke told there says so on its row, with the day. If a club was written two ways, use Same place as… in Properties of the gig.' } },
        { term: 'A clip that is out', note: 'Give the joke its Published day in the Inspector. Every set it is in says so.', phone: { note: 'Give the joke its Published day in Properties. Every set it is in says so.' } },
      ],
    },
  ],
}
