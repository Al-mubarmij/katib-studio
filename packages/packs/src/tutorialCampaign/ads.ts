/** The search ad in each language, and the picture ads: three ideas, with a second version of the one that is being
 *  tried two ways. */
import { part, type IdeaId, type TutorialPage, type TutorialPart } from './shape'

const several = (id: string, role: string, title: string, lines: readonly string[]): TutorialPart[] => lines.map((words, at) => part(`${id}${at + 1}`, role, title, words))

const search = { format: 'format.google-search-ad', folder: 'ads', out: true, idea: 'a', state: 'revised' } as const

interface Picture {
  id: string
  title: string
  idea: IdeaId
  pair?: string
  above: string
  onPicture: string
  meaning?: string
  headline: string
  description: string
  button: string
}
const picture = (language: 'ar' | 'en', { id, title, idea, pair, above, onPicture, meaning, headline, description, button }: Picture): TutorialPage => ({
  id,
  format: 'format.meta-ad',
  title,
  language,
  folder: 'ads',
  ...(pair && { pair }),
  idea,
  state: 'final',
  day: 0,
  hour: '09:00',
  out: true,
  leadsTo: `rawa.example/${language}`,
  parts: [
    part('above', 'primary-text', language === 'ar' ? 'النص الأساسي' : 'Primary text', above),
    part('picture', 'on-picture', language === 'ar' ? 'النص على الصورة' : 'On the picture', onPicture, meaning ? { meaning } : {}),
    part('headline', 'headline', language === 'ar' ? 'العنوان' : 'Headline', headline),
    part('description', 'description', language === 'ar' ? 'الوصف' : 'Description', description),
    part('button', 'call-to-action', language === 'ar' ? 'الدعوة لاتخاذ إجراء' : 'Call to action', button),
  ],
})

export const AD_PAGES: readonly TutorialPage[] = [
  {
    ...search,
    id: 'search-ar',
    title: 'إعلان البحث',
    language: 'ar',
    pair: 'search-en',
    day: 0,
    hour: '09:00',
    leadsTo: 'rawa.example/ar',
    parts: [
      ...several('h', 'headline', 'العنوان', [
        'قهوة نحمّصها بعد طلبك',
        'ما نحمّصها إلا إذا طلبتها',
        'اشتراك قهوة في الرياض',
        'اطلبها قبل ظهر الثلاثاء',
        'نحمّصها الأربعاء',
        'تصلك الأحد في الرياض',
        'قهوة محمّصة لك بـ89 ريالًا فقط',
        'قهوة لمكينة البيت',
        'تاريخ التحميص على كل كيس',
        '500 غرام، نحو 30 كوبًا',
        'أوقف اشتراكك بخطوة واحدة',
        'صندوقك الأول من محصولين',
      ]),
      ...several('d', 'description', 'الوصف', [
        'اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض.',
        '109 ريالات في الشهر، شامل التوصيل والضريبة. حبًّا أو مطحونة لمكينتك.',
        'لا قهوة على رفّ ولا في مستودع. وعلى كل كيس تاريخ تحميصه بخط اليد.',
        'تؤجّله أو توقفه من صفحتك بخطوة واحدة، ولا يتصل بك أحد.',
      ]),
      ...several('p', 'display-path', 'مسار العرض', ['قهوة', 'الرياض']),
    ],
  },
  {
    ...search,
    id: 'search-en',
    title: 'Search ad',
    language: 'en',
    day: 0,
    hour: '09:00',
    state: 'final',
    leadsTo: 'rawa.example/en',
    parts: [
      ...several('h', 'headline', 'Headline', [
        'Coffee Roasted After You Order',
        'Your Coffee Isn’t Roasted Yet',
        'Coffee Subscription in Riyadh',
        'Order Before Tuesday Noon',
        'We Roast It on Wednesday',
        'At Your Door in Riyadh, Sunday',
        '109 Riyals, Delivery Included',
        'Coffee for the Machine at Home',
        'The Roast Date Is on the Bag',
        '500 g, About 30 Cups',
        'Stop Anytime, in One Step',
        'Two Coffees in Your First Box',
      ]),
      ...several('d', 'description', 'Description', [
        'Order before Tuesday noon, we roast it on Wednesday. It reaches you on Sunday, in Riyadh.',
        '109 riyals a month, delivery and tax included. Whole beans, or ground for your machine.',
        'No shelf and no warehouse. We roast what was ordered and write the date on the bag.',
        'Skip a month or stop in one step, from your own page. Nobody calls you.',
      ]),
      ...several('p', 'display-path', 'Display path', ['coffee', 'riyadh']),
    ],
  },
  picture('ar', {
    id: 'ad-a1-ar',
    title: 'A-1',
    idea: 'a',
    pair: 'ad-a1-en',
    above: 'هذا كيسك. فاضي إلى الآن، لأننا ما نحمّص القهوة إلا إذا طلبتها.\n\nاطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض.',
    onPicture: 'كيسك فاضي. ما طلبت بعد.',
    meaning: 'Your bag is empty. You haven’t ordered yet.',
    headline: 'نحمّصها بعد طلبك',
    description: 'والتاريخ على الكيس بخط اليد',
    button: 'اطلب الآن',
  }),
  picture('en', {
    id: 'ad-a1-en',
    title: 'A-1',
    idea: 'a',
    above: 'This one is yours. It’s empty because you haven’t ordered it.\n\nOrder before Tuesday noon and we roast it on Wednesday. It reaches you on Sunday, in Riyadh.',
    onPicture: 'Yours. Not roasted yet.',
    headline: 'Roasted after you order',
    description: 'The date is on the bag, by hand',
    button: 'Order now',
  }),
  picture('ar', {
    id: 'ad-b1-ar',
    title: 'B-1',
    idea: 'b',
    pair: 'ad-b1-en',
    above: 'تفتح الخزانة الصبح، تهزّ الكيس، وما فيه إلا حبتين.\n\nصندوق كل شهر، نحمّصه بعد طلبك ويوصل لباب بيتك.',
    onPicture: 'خلصت قهوتك؟',
    meaning: 'Out of coffee?',
    headline: 'قهوة كل شهر إلى بابك',
    description: 'تؤجّله أو توقفه من صفحتك',
    button: 'اطلب الآن',
  }),
  picture('en', {
    id: 'ad-b1-en',
    title: 'B-1',
    idea: 'b',
    above: 'It never runs out on a Friday afternoon. It runs out at ten to seven, on a working day.\n\nA box a month, roasted after you order it.',
    onPicture: 'Out of coffee again?',
    headline: 'A box a month, to your door',
    description: 'Skip or stop it yourself',
    button: 'Order now',
  }),
  picture('ar', {
    id: 'ad-b2-ar',
    title: 'B-2',
    idea: 'b',
    pair: 'ad-b2-en',
    above: 'تفتح الخزانة الصبح، تهزّ الكيس، وما فيه إلا حبتين.\n\nصندوق كل شهر، نحمّصه بعد طلبك ويوصل لباب بيتك.',
    onPicture: 'قهوتك خلصت.',
    meaning: 'You’re out of coffee.',
    headline: 'قهوة كل شهر إلى بابك',
    description: 'تؤجّله أو توقفه من صفحتك',
    button: 'اطلب الآن',
  }),
  picture('en', {
    id: 'ad-b2-en',
    title: 'B-2',
    idea: 'b',
    above: 'It never runs out on a Friday afternoon. It runs out at ten to seven, on a working day.\n\nA box a month, roasted after you order it.',
    onPicture: 'You’re out of coffee.',
    headline: 'A box a month, to your door',
    description: 'Skip or stop it yourself',
    button: 'Order now',
  }),
  picture('ar', {
    id: 'ad-c1-ar',
    title: 'C-1',
    idea: 'c',
    pair: 'ad-c1-en',
    above: 'اشتريت المكينة عشان تشرب قهوتك في البيت، ولسّا توقف عند الكافيه كل صباح.\n\nكوبك في البيت أقل من 4 ريالات، والصندوق يكفي نحو 30 كوبًا.',
    onPicture: 'المكينة ممتازة. والقهوة؟',
    meaning: 'The machine is excellent. And the coffee?',
    headline: '109 ريالات في الشهر',
    description: 'شامل التوصيل والضريبة',
    button: 'اطلب الآن',
  }),
  picture('en', {
    id: 'ad-c1-en',
    title: 'C-1',
    idea: 'c',
    above: 'You bought the machine so you could stop paying the café. How is that going?\n\nA cup at home is under 4 riyals, and a box makes about 30 cups.',
    onPicture: 'Nice machine. And the coffee?',
    headline: '109 riyals a month',
    description: 'Delivery and tax included',
    button: 'Order now',
  }),
]
