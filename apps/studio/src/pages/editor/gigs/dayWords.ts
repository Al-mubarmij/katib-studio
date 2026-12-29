/** The studio's own words for a day of hers, "Thu 31 Dec": where and when is the studio's to say, in English. */
import { dayWordsIn, type DayWords } from '@katib/core/posts'

const words = dayWordsIn(null, null)
export const DAY_WORDS: DayWords = { ...words, day: (day) => `${words.weekday(day)} ${words.short(day)}` }
