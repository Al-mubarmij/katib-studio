/**
 * THE CAMPAIGN'S TUTORIAL, AS PLAIN WORDS (ADR 0034 addenda 4 and 5, ADR 0259): what one real job holds, with
 * nothing in it that acts. The studio performs it at the birth of the project with its own acts, in the order
 * `docs/studio/reference/copywriting-studio/09-the-tutorial-campaign.md` lists them.
 *
 * WHERE A THING IS is said by its page and its part, and by the words it stands on, copied from there letter for
 * letter. A place that is not found is a mistake here, and `words.test.ts` says which.
 *
 * WHEN A THING IS is a number of days from the opening, which is a Sunday (`days.ts`). A day written inside the
 * words is a marker, filled at birth.
 */
import type { ConstraintValue, LexiconEntry } from '@katib/core'

export type Lang = 'ar' | 'en'

/** An hour of a day, as the days from the opening and `HH:MM` in Riyadh. */
export interface Moment {
  day: number
  hour?: string
}

export interface TutorialPart {
  id: string
  /** Absent for a part the Format gives no role: a reply, an email's opening. */
  role?: string
  title: string
  words: string
  /** The same part in English, on a page that holds both languages: the page's own translation. */
  english?: string
  /** What the words mean, for somebody who does not read them (`Section.meaning`). */
  meaning?: string
  /** The characters there is room for (`Section.room`). */
  room?: number
  /** The note that goes out with the part (`Section.handoffNote`). */
  note?: string
  /** The seconds of a shot. */
  seconds?: number
  /** The day a bio stands from (`Section.from`). */
  from?: number
}

export type PageState = 'draft' | 'revised' | 'final'

export interface TutorialPage {
  id: string
  format: string
  title: string
  /** The language the page is written in. `both` is a page that holds the two of them, one under the other. */
  language: Lang | 'both'
  /** A folder's id (`calendar.ts`), or null for a page that stands above them. */
  folder: string | null
  /** The same page in the other language, or the post that says it in the other, by its id. Said by one of the two. */
  pair?: string
  /** The parts of its pair that are the same ones, by the id they share, where their order does not say it. */
  same?: readonly string[]
  state?: PageState
  /** The stage of a post whose day has not come. One whose day has passed is Published. */
  stage?: 'draft' | 'review' | 'approved' | 'queued' | 'hold'
  /** The day it goes out, and with `out` it goes out on that day. A page with neither has no day. */
  day?: number
  hour?: string
  /** It is out once its day has passed (`Format.goesOut`, or the stage Published). */
  out?: true
  /** The idea it carries, by the id of the Message's pillar. */
  idea?: IdeaId
  makes?: string
  /** Who has it, on an email or a phone message. */
  goesTo?: string
  /** The address of an ad. */
  leadsTo?: string
  pinned?: true
  /** The page of the creator who publishes it. */
  creator?: string
  parts: readonly TutorialPart[]
}

export type IdeaId = 'a' | 'b' | 'c'

/** Some words of a page. */
export interface Place {
  page: string
  part: string
  words: string
}

export interface TutorialMaterial {
  id: string
  title: string
  kind: string
  sources: readonly string[]
  body: string
  /** Its rows are a sheet's, a tab between two cells. */
  sheet?: true
}

/** Words of a material that became words of a page. */
export interface TutorialLink {
  material: string
  passage: string
  to: Place
}

export interface TutorialWording {
  language: Lang
  words: string
  /** Since when it is said so. */
  since: Moment
}

export interface TutorialFact {
  id: string
  name: string
  /** Every way it was said, a language at a time, the last one is how it is said now. */
  wordings: readonly TutorialWording[]
  /** When only it is true, one line to a language. */
  condition?: string
  source: string
  state?: 'settled' | 'overruled'
  settledBy?: string
  on?: number
  why?: string
  proof?: { material: string; passage: string }
  /** The pages that say it in its own words, where it is found. */
  saidOn: readonly string[]
  /** Words that rest on it and say it another way: they are linked to it. */
  linked?: readonly Place[]
}

export interface TutorialReply {
  by?: string
  words: string
  at: Moment
}

export interface TutorialComment {
  id: string
  on: Place
  words: string
  /** When it was written. One of the writer's own says no name. */
  at: Moment
  by?: string
  /** A question: whom it is for, the day it is wanted by, and the pages that wait for it. */
  asks?: { of: string; by: number; holds: readonly string[] }
  replies?: readonly TutorialReply[]
  settled?: true
}

/** An answer to a page, or to parts of it. */
export interface TutorialAnswer {
  id: string
  page: string
  /** Absent for the page whole. */
  parts?: readonly string[]
  said: 'approved' | 'change'
  by: string
  at: Moment
  note?: string
  /** What the page said then, where it says something else now. */
  before?: readonly { part: string; words: string }[]
}

export interface TutorialUntil {
  on: Place
  /** The last moment they stand. */
  ends: Moment
  /** What stands there after it. */
  then: string
}

export interface TutorialTake {
  page: string
  part: string
  words: string
  name?: string
  note?: string
}

/** A part that was on a page and was taken off, kept in its Cuts. */
export interface TutorialCut {
  page: string
  /** The part it stood after. */
  after: string
  part: TutorialPart
  at: Moment
}

export interface TutorialRefusal {
  page: string
  at: Moment
  why: string
  words: readonly { part: string; words: string }[]
  over?: Moment
}

export interface TutorialFolder {
  id: string
  name: string
}

export interface TutorialTerms {
  names: readonly LexiconEntry[]
  rules: ConstraintValue
}

export const part = (id: string, role: string | undefined, title: string, words: string, more: Omit<TutorialPart, 'id' | 'role' | 'title' | 'words'> = {}): TutorialPart => ({ id, ...(role && { role }), title, words, ...more })
