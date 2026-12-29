/** Where the pages stand, what is written on the days around them, and why the emails are as far apart as they are. */
import type { TutorialFolder } from './shape'

/** As Noura would have them: what everybody reads first, then a folder for each thing that is handed to somebody. */
export const FOLDERS: readonly TutorialFolder[] = [
  { id: 'page', name: 'Landing page' },
  { id: 'emails', name: 'Emails' },
  { id: 'phone', name: 'Phone message' },
  { id: 'ads', name: 'Ads' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'x', name: 'X' },
  { id: 'accounts', name: 'Accounts and answers' },
  { id: 'dana', name: 'Dana' },
  { id: 'strings', name: 'Inside the site' },
  { id: 'box', name: 'The first box' },
  { id: 'ideas', name: 'Ideas not chosen' },
]

/** What a day holds that is not a post, by the days from the opening. */
export const DAY_NOTES: Readonly<Record<string, string>> = {
  '-1': 'Dana’s own stories. Nobody writes them for her. Last hour for a change on the page.',
  '0': 'Opening, 9:00. Reem publishes on three accounts and answers from Ready answers.',
  '2': 'Orders close at 12:00.',
  '3': 'The first roast for Riyadh.',
  '7': 'The first boxes arrive.',
  '10': 'Left open: what the first customers write.',
  '12': 'Left open.',
  '14': 'Results, with Yusuf.',
  '17': 'Last day of the waiting list’s price.',
}

/** Why each email stands where it does after the one before it, in days (`SequenceStep`). */
export const EMAIL_GAPS: Readonly<Record<string, { days: number; why: string }>> = {
  'email-2-ar': { days: 4, why: 'The first says that the price is in the next one. Four days is as long as anybody waits for a price.' },
  'email-2-en': { days: 4, why: 'The first says that the price is in the next one. Four days is as long as anybody waits for a price.' },
  'email-3-ar': { days: 10, why: 'Nothing between: they know how it works, and there is nothing to buy yet.' },
  'email-3-en': { days: 10, why: 'Nothing between: they know how it works, and there is nothing to buy yet.' },
  'email-4-ar': { days: 2, why: 'The morning the list closes, and only to those who have not ordered.' },
  'email-4-en': { days: 2, why: 'The morning the list closes, and only to those who have not ordered.' },
  'email-5-ar': { days: 5, why: 'The first boxes are at their doors that day. Only to those who have not ordered, and then nothing more.' },
  'email-5-en': { days: 5, why: 'The first boxes are at their doors that day. Only to those who have not ordered, and then nothing more.' },
}

/** The two ideas that were not chosen, set aside with the reason that goes with them. */
export const SET_ASIDE: Readonly<Record<string, string>> = {
  'idea-b': 'Lina chose A. 48 of the 214 reviews are about how fresh the coffee is and 9 about running out. It had the cheapest subscribers in Jordan, so it is being tried in the ads.',
  'idea-c': 'Lina chose A. 3 of the 214 reviews speak of cafés, and the page would be about somebody else’s coffee. It is being tried in the ads.',
}
