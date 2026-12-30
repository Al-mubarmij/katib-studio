/**
 * What pages said before, who said yes to them then, what was taken off them, what stands on them until a day, and
 * what the ad platform refused. A yes covers the words it was given for (`answers.ts` in core), so a page changed
 * since says so by itself.
 */
import { FIRST_COMMENT } from './posts'
import { part, type Moment, type TutorialAnswer, type TutorialCut, type TutorialRefusal, type TutorialTake, type TutorialUntil } from './shape'

/** The moments the campaign turned on. */
export const YEMEN: Moment = { day: -12, hour: '09:20' }
export const LINA_IMPROVES: Moment = { day: -9, hour: '10:20' }
export const PRICE_NIGHT: Moment = { day: -8, hour: '20:00' }
/** The same evening, once it was settled what the waiting list pays. */
export const LIST_KEEPS: Moment = { day: -8, hour: '21:10' }

export interface Earlier {
  page: string
  part: string
  /** What it says now, and what stood there before: nothing, for words that were written then. */
  now: string
  was: string
  /** They are the part's English (`TutorialPart.english`). */
  english?: true
  /** When it was changed, and by whom where it was not Noura. */
  until: Moment
  by?: string
}
const before = (until: Moment, page: string, on: string, now: string, was: string, by?: string): Earlier => ({ page, part: on, now, was, until, ...(by && { by }) })

export const EARLIER: readonly Earlier[] = [
  before(YEMEN, 'landing-ar', 'box', 'من كولومبيا', 'من اليمن'),
  before(YEMEN, 'landing-en', 'box', 'from Colombia', 'from Yemen'),
  before(YEMEN, 'naming', 'side', 'من كولومبيا', 'من اليمن'),
  before(YEMEN, 'naming', 'side', 'from Colombia', 'from Yemen'),
  before(YEMEN, 'ig-box', 'caption', 'من كولومبيا', 'من اليمن'),
  before(LINA_IMPROVES, 'landing-ar', 'how', 'قهوتك محمّصة هذا الأسبوع دائمًا، وعلى الكيس', 'نحمّصها الأربعاء، وعلى الكيس', 'Lina'),
  before(PRICE_NIGHT, 'landing-ar', 'price', '109 ريالات', '89 ريالًا'),
  before(LIST_KEEPS, 'landing-ar', 'price', '\n\nسجّلت في قائمة الانتظار؟ سعرك 89 ريالًا حتى [[17 date ar]].', ''),
  before(PRICE_NIGHT, 'landing-ar', 'meta-description', '109 ريالات', '89 ريالًا'),
  before(PRICE_NIGHT, 'landing-en', 'price', '109 riyals', '89 riyals'),
  before(LIST_KEEPS, 'landing-en', 'price', '\n\nOn the waiting list? You pay 89 riyals until [[17 date en]].', ''),
  before(PRICE_NIGHT, 'landing-en', 'meta-description', '109 riyals', '89 riyals'),
  before(PRICE_NIGHT, 'search-ar', 'd2', '109 ريالات', '89 ريالًا'),
  before(PRICE_NIGHT, 'search-en', 'h7', '109 Riyals', '89 Riyals'),
  before(PRICE_NIGHT, 'search-en', 'd2', '109 riyals', '89 riyals'),
  before(PRICE_NIGHT, 'ad-c1-ar', 'headline', '109 ريالات', '89 ريالًا'),
  before(PRICE_NIGHT, 'ad-c1-ar', 'above', 'أقل من 4 ريالات', 'أقل من 3 ريالات'),
  before(PRICE_NIGHT, 'ad-c1-en', 'headline', '109 riyals', '89 riyals'),
  before(PRICE_NIGHT, 'ad-c1-en', 'above', 'under 4 riyals', 'under 3 riyals'),
  before(PRICE_NIGHT, 'idea-c', 'sum-ar', 'أقل من 4 ريالات', 'أقل من 3 ريالات'),
  before(PRICE_NIGHT, 'idea-c', 'sum-en', 'under 4 riyals', 'under 3 riyals'),
  before(PRICE_NIGHT, 'strings-checkout', 'price_line', '109 ريالات', '89 ريالًا'),
  { ...before(PRICE_NIGHT, 'strings-checkout', 'price_line', '109 riyals', '89 riyals'), english: true },
  before(LIST_KEEPS, 'strings-checkout', 'price_list', 'سعر قائمة الانتظار: 89 ريالًا حتى [[17 date ar]]', ''),
  { ...before(LIST_KEEPS, 'strings-checkout', 'price_list', 'Your waiting list price: 89 riyals until [[17 date en]]', ''), english: true },
  before(PRICE_NIGHT, 'x-thread-ar', 'p5', '109 ريالات', '89 ريالًا'),
  before(PRICE_NIGHT, 'x-thread-en', 'p3', '109 riyals', '89 riyals'),
  before(PRICE_NIGHT, 'ig-open', 'caption', '109 ريالات', '89 ريالًا'),
  before(PRICE_NIGHT, 'tiktok-shelf', 's4-screen', '109 ريالات', '89 ريالًا'),
  before(PRICE_NIGHT, 'dana', 'facts', '109 ريالات', '89 ريالًا'),
  before(PRICE_NIGHT, 'profile', 'ig-after', '109 ريالات', '89 ريالًا'),
  // Beneath a post that was out already, with the old price on its fifth slide.
  before({ day: -8, hour: '21:30' }, 'ig-shelf', 'first', FIRST_COMMENT, ''),
]

/** The places that say the old price and are right: what was said to the waiting list, and why it is another now. */
export const SAYS_IT_ON_PURPOSE: readonly { page: string; part: string; fact: string }[] = [
  { page: 'email-3-ar', part: 'body', fact: 'price' },
  { page: 'email-3-en', part: 'body', fact: 'price' },
  { page: 'replies', part: 'r-was-89', fact: 'price' },
]

/** Nobody has an account in a project of one's own, so each of these is an answer to a page that was sent. */
export const ANSWERS: readonly TutorialAnswer[] = [
  { id: 'yes-message-ar', page: 'message-ar', said: 'approved', by: 'Lina', at: { day: -26, hour: '17:15' } },
  { id: 'yes-message-en', page: 'message-en', said: 'approved', by: 'Lina', at: { day: -26, hour: '17:15' }, note: 'This is the sentence. I can say it to somebody at work.' },
  { id: 'yes-naming', page: 'naming', said: 'approved', by: 'Lina', at: { day: -19, hour: '11:40' }, note: 'The First Roast. It goes to the printer.' },
  { id: 'yes-email-1-ar', page: 'email-1-ar', said: 'approved', by: 'Lina', at: { day: -15, hour: '12:05' } },
  { id: 'yes-email-1-en', page: 'email-1-en', said: 'approved', by: 'Lina', at: { day: -15, hour: '12:05' } },
  { id: 'hala-box-ar', page: 'landing-ar', parts: ['how', 'rest', 'box'], said: 'approved', by: 'Hala', at: { day: -12, hour: '16:30' }, note: 'Now it is right. You wrote roasted everywhere. Thank you.' },
  { id: 'yes-landing-ar', page: 'landing-ar', said: 'approved', by: 'Lina', at: { day: -10, hour: '18:20' } },
  { id: 'yes-landing-en', page: 'landing-en', said: 'approved', by: 'Lina', at: { day: -10, hour: '18:25' }, note: 'I would not have dared the headline. Keep it.' },
  { id: 'yes-email-2-ar', page: 'email-2-ar', said: 'approved', by: 'Lina', at: { day: -11, hour: '15:00' } },
  { id: 'yes-email-2-en', page: 'email-2-en', said: 'approved', by: 'Lina', at: { day: -11, hour: '15:00' } },
  { id: 'yes-thread-ar', page: 'x-thread-ar', said: 'approved', by: 'Lina', at: { day: -9, hour: '09:10' } },
  { id: 'tareq-price-ar', page: 'landing-ar', parts: ['price'], said: 'approved', by: 'Tareq', at: { day: -8, hour: '21:15' } },
  { id: 'tareq-price-en', page: 'landing-en', parts: ['price'], said: 'approved', by: 'Tareq', at: { day: -8, hour: '21:15' } },
  { id: 'hala-dana', page: 'dana-morning', parts: ['s3-said'], said: 'change', by: 'Hala', at: { day: -8, hour: '13:30' }, note: '«طازة كل يوم» is wrong twice. We never say طازة, and we roast once a week. «تجنن» I like.' },
]

/** The folder that went to Sara before the price changed: what is in it now is not what Sara has. */
export const HANDED_OVER = {
  for: 'Sara',
  at: { day: -9, hour: '18:00' } satisfies Moment,
  items: ['pages', 'strings'],
  pages: ['landing-ar', 'landing-en', 'strings-signup', 'strings-checkout', 'strings-after'],
} as const

export const UNTILS: readonly TutorialUntil[] = [
  { on: { page: 'landing-ar', part: 'price', words: 'سجّلت في قائمة الانتظار؟ سعرك 89 ريالًا حتى [[17 date ar]].' }, ends: { day: 17 }, then: 'السعر واحد للجميع، من قائمة الانتظار ومن خارجها.' },
  { on: { page: 'landing-en', part: 'price', words: 'On the waiting list? You pay 89 riyals until [[17 date en]].' }, ends: { day: 17 }, then: 'The price is the same for everybody, waiting list or not.' },
]

/** Other ways a line was written, kept behind it. */
export const TAKES: readonly TutorialTake[] = [
  { page: 'landing-ar', part: 'headline', words: 'المحمصة باردة. تنتظرك.', name: 'Hala’s', note: 'Hala’s favourite. It says nothing about ordering, so it became the last line of the page.' },
  { page: 'landing-ar', part: 'headline', words: 'قهوة محمّصة لك أنت', name: 'Three words, for Omar', note: 'Short, and any roaster could say it.' },
  { page: 'landing-en', part: 'headline', words: 'We don’t roast it unless you order it.', name: 'From the Arabic', note: 'What the Arabic says, word for word. In English it sounds like a policy.' },
  { page: 'landing-en', part: 'headline', words: 'Somebody in Amman is about to roast your coffee.', name: 'With a person in it', note: 'I miss this one. It is false until you order.' },
  { page: 'email-4-ar', part: 'subject', words: 'أربع ساعات، ثم نزن البن', name: 'As the English has it' },
  { page: 'x-noon', part: 'words', words: `نغلق الساعة 12. مو 12 وخمس.

rawa.example/x`, name: 'Shorter' },
]

export const CUTS: readonly TutorialCut[] = [
  { page: 'landing-ar', after: 'subhead', at: { day: -20, hour: '16:10' }, part: part('cut-waiting', 'section', 'سطر سقط', 'قهوتك تنتظر طلبك', { note: 'Cut from the top of the page: the headline says it already. Tareq asked where it went, and he was right to. It is the subject of email 4.' }) },
  { page: 'landing-ar', after: 'price', at: { day: -14, hour: '10:40' }, part: part('cut-cafe', 'section', 'أرخص من الكافيه', 'اشترِ بثمن خمسة أكواب من الكافيه قهوةَ شهر كامل في بيتك.', { note: 'Cut when Lina chose A. If C wins in the ads, this is where the second round starts.' }) },
  { page: 'landing-en', after: 'box', at: { day: -19, hour: '15:00' }, part: part('cut-guests', 'section', 'For guests', 'Keep a bag for guests. Not for the dallah: for whoever asks for a black coffee after dinner.', { note: 'The Arabic page has it and this one doesn’t. To an English reader in Riyadh it explains Saudi hospitality back to people who live in it.' }) },
]

export const REFUSALS: readonly TutorialRefusal[] = [
  {
    page: 'ad-b1-ar',
    at: { day: -9, hour: '11:00' },
    why: 'Health claim: the text implies that the product treats a headache.',
    words: [
      { part: 'above', words: 'صداع الصباح؟ قهوتك عند الباب.' },
      { part: 'picture', words: 'خلصت قهوتك؟' },
    ],
    over: { day: -8, hour: '15:20' },
  },
]
