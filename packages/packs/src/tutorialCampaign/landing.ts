/** The page the whole campaign leads to. Two pages with one message: neither is a translation, their parts stand
 *  in another order, and each answers what its own readers ask. */
import { part, type TutorialPage } from './shape'

export const LANDING_PAGES: readonly TutorialPage[] = [
  {
    id: 'landing-ar',
    format: 'format.landing-page',
    title: 'صفحة الافتتاح',
    language: 'ar',
    folder: 'page',
    pair: 'landing-en',
    same: ['how', 'box', 'price'],
    state: 'final',
    idea: 'a',
    parts: [
      part('headline', 'headline', 'العنوان الرئيسي', 'ما نحمّصها إلا إذا طلبتها'),
      part('subhead', 'subhead', 'العنوان الفرعي', 'اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض.'),
      part('cta', 'cta', 'الدعوة لاتخاذ إجراء', 'طلب الصندوق'),
      part('how', 'section', 'يوم التحميص', `بعد ظهر الثلاثاء نعدّ الطلبات ونزن البن على عددها. المحمصة تبقى باردة إلى ذلك الوقت، فلا قهوة على رفّ ولا قهوة في مستودع.

قهوتك محمّصة هذا الأسبوع دائمًا، وعلى الكيس تاريخ تحميصه بخط اليد.`),
      part('rest', 'section', 'ولماذا الأحد؟', 'القهوة الخارجة من المحمصة طعمها دخان. تحتاج نحو أربعة أيام لتهدأ، وهي الأيام التي تقضيها في الطريق إليك.'),
      part('box', 'section', 'في الصندوق', `500 غرام، تكفي نحو 30 كوبًا، حبًّا أو مطحونة لمكينتك.

وصندوقك الأول اسمه «التحميصة الأولى»، وفيه كيسان: واحد من إثيوبيا، خفيف وفيه شيء من الليمون، وواحد من كولومبيا، أقرب إلى الشوكولاتة ويحب الحليب. محصولان، واختر ما يعجبك.`),
      part('price', 'section', 'السعر', `109 ريالات في الشهر، شامل التوصيل والضريبة. توقفه أو تؤجّله من صفحتك بخطوة واحدة.

سجّلت في قائمة الانتظار؟ سعرك 89 ريالًا حتى [[17 date ar]].

وإن لم يعجبك صندوقك الأول، فاكتب لنا خلال 14 يومًا من وصوله: نردّ لك المبلغ، والقهوة لك.`),
      part('guests', 'section', 'وللضيوف؟', 'قهوتنا غامقة ولا تصلح للدلّة، فاترك قهوة المجلس على حالها. أما الضيف الذي يسأل بعد العشاء عن قهوة سوداء، فطلبه عندك.'),
      part('proof', 'proof', 'آراء العملاء', `«ما عدت أشتري القهوة من السوبرماركت.»
رنا، عمّان

«أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها.»
مها، عمّان

4.1 من 5، من 214 عميلًا في الأردن.`),
      part('questions', 'objection', 'الأسئلة الشائعة', `طلبت بعد ظهر الثلاثاء. ماذا يحدث؟
يدخل طلبك في تحميصة الأسبوع التالي. ويظهر لك يوم وصولها قبل أن تدفع.

هل توصلون إلى حيّي؟
داخل الرياض، إلا أحياء قليلة لم نصل إليها بعد. اكتب اسم حيّك في صفحة الطلب ويأتيك الجواب قبل الدفع.

أسافر شهرًا. ماذا أفعل؟
تخطَّ الشهر من صفحتك، ولا تدفع عنه شيئًا.`),
      part('closing', 'closing-cta', 'دعوة ختامية لاتخاذ الإجراء', `المحمصة باردة الآن.
طلب الصندوق`),
      part('seo-title', 'seo-title', 'عنوان الصفحة', 'روا | قهوة نحمّصها بعد طلبك، في الرياض'),
      part('meta-description', 'meta-description', 'الوصف التعريفي', 'اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد. 109 ريالات في الشهر، شامل التوصيل والضريبة.', { note: 'The shared link shows the same two, with the picture of the empty bag.' }),
      part('alt', 'alt-text', 'النص البديل', 'كيس قهوة فارغ على طاولة خشب، وخانة التاريخ عليه بيضاء.'),
    ],
  },
  {
    id: 'landing-en',
    format: 'format.landing-page',
    title: 'Opening page',
    language: 'en',
    folder: 'page',
    state: 'final',
    idea: 'a',
    parts: [
      part('headline', 'headline', 'Headline', 'Your coffee hasn’t been roasted yet.'),
      part('subhead', 'subhead', 'Subhead', 'Order before Tuesday noon and we roast it on Wednesday. It reaches you on Sunday, anywhere we deliver in Riyadh.'),
      part('cta', 'cta', 'Call to action', 'Order a box'),
      part('price', 'section', 'What it costs', `109 riyals a month, delivery and tax included. That is 500 g, about 30 cups, whole or ground for your machine.

On the waiting list? You pay 89 riyals until [[17 date en]].`),
      part('how', 'section', 'Nothing here is waiting for you', `We have green beans, a cold roaster and a list of orders. On Tuesday at noon the list closes. On Wednesday we roast what is on it and nothing else.

Then it rests. Coffee straight from the roaster tastes of smoke, and four days later it doesn’t. Those are the four days it spends on the road to you.`),
      part('box', 'section', 'The First Roast', `Your first box is two bags, not one. The first is from Ethiopia, light, with a little lemon in it. The second is from Colombia, closer to chocolate, and it likes milk.

Two coffees. Keep the one you like, and that is what comes next month.`),
      part('proof', 'proof', 'Proof', `“I stopped buying coffee at the supermarket.”
Rana, Amman

“I don’t want to think about it. I want to open the cupboard and find it there.”
Maha, Amman

4.1 out of 5, from 214 customers in Jordan.`),
      part('questions', 'objection', 'Objections', `What if I don’t like it?
Write to us within 14 days of your first box arriving. You get your money back and keep the coffee.

How do I stop?
From your own page, in one step. Nobody calls you.

I’m away next month.
Skip the month. You don’t pay for it.

Do you deliver to my district?
To most of the city. Type your district at checkout and it tells you before you pay.

I ordered on a Tuesday afternoon.
Then it goes into next week’s roast. The day it arrives is on the screen before you pay.`),
      part('closing', 'closing-cta', 'Closing call to action', `The roaster is cold. Whenever you’re ready.
Order a box`),
      part('seo-title', 'seo-title', 'SEO title', 'Rawa | Coffee we roast after you order it, in Riyadh'),
      part('meta-description', 'meta-description', 'Meta description', 'Order before Tuesday noon, we roast it on Wednesday, and it reaches you on Sunday. 109 riyals a month, delivery and tax included.', { note: 'Same two for the shared link, with the picture of the empty bag.' }),
      part('alt', 'alt-text', 'Alt text', 'An empty coffee bag on a wooden table. The space for the date on it is blank.'),
    ],
  },
]
