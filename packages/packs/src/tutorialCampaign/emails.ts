/**
 * Five emails to the 2,300 people of the waiting list, in both languages, written as one conversation. The first
 * two are out whenever the project is made: the second told everybody 89 riyals, and stays as it went.
 */
import { part, type TutorialPage, type TutorialPart } from './shape'

const arabic = (subject: string, dek: string, opening: string, body: string, closing: string, ps?: string): TutorialPart[] => [
  part('subject', 'subject', 'سطر الموضوع', subject),
  part('dek', 'dek', 'نص المعاينة', dek),
  part('opening', undefined, 'الافتتاحية', opening),
  part('body', 'section', '', body),
  part('closing', undefined, 'الخاتمة', closing),
  ...(ps ? [part('ps', 'ps', 'الملاحظة الختامية', ps)] : []),
]
const english = (subject: string, dek: string, opening: string, body: string, closing: string, ps?: string): TutorialPart[] => [
  part('subject', 'subject', 'Subject', subject),
  part('dek', 'dek', 'Dek', dek),
  part('opening', undefined, 'Opening', opening),
  part('body', 'section', '', body),
  part('closing', undefined, 'Closing', closing),
  ...(ps ? [part('ps', 'ps', 'P.S.', ps)] : []),
]
const email = { format: 'format.newsletter', folder: 'emails', out: true, idea: 'a' } as const

export const EMAIL_PAGES: readonly TutorialPage[] = [
  {
    ...email,
    id: 'email-1-ar',
    title: 'البريد 1: لماذا نأتي',
    language: 'ar',
    pair: 'email-1-en',
    day: -14,
    hour: '10:00',
    state: 'final',
    parts: arabic(
      'تركت لنا بريدك ولم نكتب لك',
      'تأخّرنا عليك أشهرًا، وعندنا خبر.',
      `أهلًا {الاسم}،

سجّلت معنا قبل أشهر ولم يصلك منّا شيء. هذه علينا.`,
      `نحن روا. نحمّص القهوة في عمّان منذ أربع سنوات، ونفتح في الرياض يوم [[0 day ar]].

الرياض ما ينقصها قهوة، ونعرف ذلك، وفيها محامص نشتري منها نحن إذا زرناها. إنما نظرنا في المطابخ، فوجدنا مكائن ممتازة، وفيها قهوة لا يعرف أصحابها متى حُمّصت.

لهؤلاء جئنا.

وصلك منّا بريد اليوم، وبعده أربعة، ثم نسكت. بريد الخميس فيه كيف نعمل وكم السعر.`,
      `وإلى ذلك الحين، ردّ علينا بكلمة واحدة: ما مكينتك؟ الردّ يصلني أنا.

لينا
روا`,
    ),
  },
  {
    ...email,
    id: 'email-1-en',
    title: 'Email 1: why we are coming',
    language: 'en',
    day: -14,
    hour: '10:00',
    state: 'final',
    parts: english(
      'You signed up. We went quiet.',
      'Months ago, in fact. Here is the news.',
      `Hello {name},

You left us your email months ago and heard nothing. That’s on us.`,
      `We’re Rawa. We have been roasting coffee in Amman for four years, and on [[0 day en]] we open in Riyadh.

You could ask what a city with this many good roasters needs with one more. We asked too. Then we looked in people’s kitchens, and found serious machines being fed coffee that nobody could put a date on.

If that is your kitchen, it’s you we came for.

This is the first of five emails, and after the fifth we stop. Thursday’s has how it works and what it costs.`,
      `Until then, one word if you have a second: which machine do you own? Your answer comes to me.

Lina
Rawa`,
    ),
  },
  {
    ...email,
    id: 'email-2-ar',
    title: 'البريد 2: أسبوع القهوة والسعر',
    language: 'ar',
    pair: 'email-2-en',
    day: -10,
    hour: '10:00',
    state: 'final',
    parts: arabic(
      'أين قهوتك الآن؟ لم تُحمّص بعد',
      'ماذا يحدث لها من الثلاثاء إلى الأحد.',
      `أهلًا {الاسم}،

عندنا بن أخضر، وعندنا محمصة، وليس عندنا قهوة. نحمّصها بعد طلبك.`,
      `اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض. والأيام الأربعة بينهما ليست تأخيرًا من الطريق: القهوة الخارجة من المحمصة تحتاج أن ترتاح قبل أن تُشرب.

في الصندوق 500 غرام، تكفي نحو 30 كوبًا، حبًّا أو مطحونة لمكينتك. وعلى الكيس تاريخ تحميصه بخط اليد.

السعر 89 ريالًا في الشهر، شامل التوصيل والضريبة.`,
      `نفتح يوم [[0 day ar]]، الساعة 9 صباحًا. يصلك البريد قبل غيرك.

لينا
روا`,
    ),
  },
  {
    ...email,
    id: 'email-2-en',
    title: 'Email 2: how it works, and the price',
    language: 'en',
    day: -10,
    hour: '10:00',
    state: 'final',
    parts: english(
      'We have no coffee. That’s the idea.',
      'What happens between your order and Sunday.',
      `Hello {name},

If you walked into Rawa today you’d find sacks of green beans, a cold roaster and nothing to drink.`,
      `That changes when you order. Order before Tuesday noon and we roast it on Wednesday. It reaches you on Sunday, in Riyadh. The days in between do the coffee good: straight from the roaster it tastes of smoke.

A box is 500 g, about 30 cups, whole or ground for your machine. The roasting date is on the bag in somebody’s handwriting, so you can check up on us.

It costs 89 riyals a month, delivery and tax included.`,
      `We open on [[0 day en]] at 9 in the morning, and you’ll hear before anybody else.

Lina
Rawa`,
    ),
  },
  {
    ...email,
    id: 'email-3-ar',
    title: 'البريد 3: فتحنا',
    language: 'ar',
    pair: 'email-3-en',
    day: 0,
    hour: '09:00',
    state: 'revised',
    parts: arabic(
      'فتحنا، والمحمصة باردة',
      'أول تحميصة للرياض يوم الأربعاء.',
      `أهلًا {الاسم}،

فتحنا في الرياض اليوم، وما عندنا كيس قهوة واحد محمّص. ننتظر طلبك.`,
      `اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض.

صندوقك الأول اسمه «التحميصة الأولى»: كيسان من محصولين، واختر ما يعجبك.

وشيء عن السعر. كتبنا لك أنه 89، وبعدها ارتفعت علينا كلفة الشحن فصار 109 ريالات في الشهر، شامل التوصيل والضريبة. أما أنت فقد وعدناك: من كان في قائمة الانتظار فسعره 89 ريالًا حتى [[17 date ar]].`,
      `طلب الصندوق

لينا
روا`,
      'اقرأ التاريخ على الكيس قبل أن تفتحه. ستجده يوم الأربعاء.',
    ),
  },
  {
    ...email,
    id: 'email-3-en',
    title: 'Email 3: we are open',
    language: 'en',
    day: 0,
    hour: '09:00',
    state: 'revised',
    parts: english(
      'We’re open. The roaster is cold.',
      'Riyadh’s first roast is on Wednesday.',
      `Hello {name},

Rawa is open in Riyadh as of this morning, and there is not one roasted bag in the building.`,
      `Order before Tuesday noon and we roast it on Wednesday. It reaches you on Sunday, in Riyadh.

Your first box is The First Roast: two coffees, so you can find out which one is yours.

About the price. We told you 89. Since then shipping has cost us more, and a box is now 109 riyals a month, delivery and tax included. You were told first, so it doesn’t apply to you yet: the waiting list pays 89 riyals until [[17 date en]].`,
      `Order a box

Lina
Rawa`,
      'When the bag comes, read the date on it before you open it. It should say Wednesday.',
    ),
  },
  {
    ...email,
    id: 'email-4-ar',
    title: 'البريد 4: إلى الظهر',
    language: 'ar',
    pair: 'email-4-en',
    day: 2,
    hour: '08:00',
    goesTo: 'Only to those who have not ordered',
    state: 'revised',
    parts: arabic(
      'قهوتك تنتظر طلبك',
      'إلى الساعة 12 ظهر اليوم.',
      `أهلًا {الاسم}،

غدًا نحمّص للرياض أول مرة، والقائمة تُغلق اليوم الساعة 12 ظهرًا.`,
      `من يطلب قبلها تدخل قهوته تحميصة الغد، ومن يطلب بعدها تنتظر قهوته تحميصة الأسبوع القادم.

اطلب الآن، وافتح الخزانة صباح الاثنين، تجدها فيها.

سعر قائمة الانتظار ما زال لك: 89 ريالًا حتى [[17 date ar]].`,
      `طلب الصندوق

لينا
روا`,
    ),
  },
  {
    ...email,
    id: 'email-4-en',
    title: 'Email 4: until noon',
    language: 'en',
    day: 2,
    hour: '08:00',
    goesTo: 'Only to those who have not ordered',
    state: 'revised',
    parts: english(
      'Four hours, then we weigh the beans',
      'Orders for this week close at 12 noon.',
      `Hello {name},

At noon today the list closes and the green beans go on the scale. Tomorrow we roast, for Riyadh, for the first time.`,
      `Order this morning and yours is in it. Order this afternoon and it’s in next week’s.

Either way, some Monday soon you’ll open the cupboard and it will simply be there. We’d make it this one.

You still have the waiting list’s price, 89 riyals until [[17 date en]].`,
      `Order a box

Lina
Rawa`,
    ),
  },
  {
    ...email,
    id: 'email-5-ar',
    title: 'البريد 5: قبل أن تسأل',
    language: 'ar',
    pair: 'email-5-en',
    day: 7,
    hour: '10:00',
    goesTo: 'Only to those who have not ordered',
    state: 'draft',
    parts: arabic(
      'وإن لم تعجبني؟',
      'ثلاثة أسئلة، وهذا آخر بريد منّا.',
      `أهلًا {الاسم}،

لم تطلب بعد، ولك ذلك. هذه ثلاثة أسئلة يسألها الناس قبل أول صندوق، ثم نسكت كما وعدنا.`,
      `وإن لم تعجبني؟
اكتب لنا خلال 14 يومًا من وصول صندوقك الأول. نردّ لك المبلغ، والقهوة لك.

وإن أردت أن أوقفه؟
من صفحتك، بخطوة واحدة. لا يتصل بك أحد.

وإن كان عندي قهوة تكفيني؟
اشربها أولًا. القائمة تُغلق كل أسبوع قبل ظهر الثلاثاء، وتُفتح بعده. ولا تصير القهوة هنا قديمة وهي تنتظرك.

وسعر قائمة الانتظار لك: 89 ريالًا حتى [[17 date ar]].`,
      `طلب الصندوق

لينا
روا`,
    ),
  },
  {
    ...email,
    id: 'email-5-en',
    title: 'Email 5: before you ask',
    language: 'en',
    day: 7,
    hour: '10:00',
    goesTo: 'Only to those who have not ordered',
    state: 'draft',
    parts: english(
      'What if I don’t like it?',
      'Three questions, and then we stop writing.',
      `Hello {name},

You haven’t ordered, and that’s fine. Here is what people ask before a first box. This is the fifth email, so it’s also the last.`,
      `What if I don’t like it?
Write within 14 days of the box arriving. You get your money back and the coffee stays with you.

What if I want to stop?
You stop, on your own page, in one step.

What if I still have coffee at home?
Drink that first. We roast every week for whoever ordered before Tuesday noon, and nothing here gets old waiting for you.

One date to know: the waiting list pays 89 riyals until [[17 date en]].`,
      `Order a box

Lina
Rawa`,
    ),
  },
]
