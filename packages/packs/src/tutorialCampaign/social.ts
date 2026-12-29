/** What stands around the posts: the words on the three accounts, the answers Reem has ready, and Dana's page. */
import { part, type TutorialPage, type TutorialPart } from './shape'

/** What somebody writes, and two ways to answer it in Arabic and one in English. */
const reply = (id: string, asked: string, first: string, second: string, english: string, note?: string): TutorialPart => part(id, undefined, asked, `${first}\n\n${second}\n\n${english}`, note ? { note } : {})

export const SOCIAL_PAGES: readonly TutorialPage[] = [
  {
    id: 'profile',
    format: 'format.profile',
    title: 'The three accounts',
    language: 'both',
    folder: 'accounts',
    state: 'final',
    parts: [
      part('ig-before', 'bio-instagram', 'Instagram', 'قهوة للبيت، ما نحمّصها إلا إذا طلبتها.\nنفتح في الرياض [[0 date ar]].\nCoffee for home. Riyadh, [[0 date en]].', { from: -14 }),
      part('ig-after', 'bio-instagram', 'Instagram', 'قهوة للبيت، ما نحمّصها إلا إذا طلبتها.\n109 ريالات في الشهر، شامل التوصيل والضريبة.\nCoffee we roast after you order it. Riyadh.', { from: 0 }),
      part('x-before', 'bio-x', 'X', 'عندنا محمصة، وعندنا بن، وما عندنا قهوة جاهزة. نفتح في الرياض [[0 date ar]]. Coffee for home, roasted after you order it.', { from: -14 }),
      part('x-after', 'bio-x', 'X', 'قهوة للبيت، نحمّصها بعد طلبك. القائمة تُغلق كل ثلاثاء 12 ظهرًا. Coffee we roast after you order it. The list closes on Tuesdays at noon.', { from: 0 }),
      part('tt-before', 'bio-tiktok', 'TikTok', 'المحمصة باردة. نفتح في الرياض [[0 date ar]].', { from: -14 }),
      part('tt-after', 'bio-tiktok', 'TikTok', 'اطلب أولًا، نحمّص ثانيًا. كل أربعاء.', { from: 0 }),
    ],
  },
  {
    id: 'replies',
    format: 'format.replies',
    title: 'Ready answers',
    language: 'both',
    folder: 'accounts',
    state: 'revised',
    parts: [
      reply('r-price', 'كم السعر؟', '109 ريالات في الشهر، شامل التوصيل والضريبة. ما فيه شي ينضاف عند الدفع.', 'الصندوق بـ109 ريالات في الشهر، شامل التوصيل والضريبة، وفيه 500 غرام.', '109 riyals a month, delivery and tax included. Nothing gets added at checkout.'),
      reply('r-was-89', 'مو كانت 89؟', 'كانت، وارتفعت علينا كلفة الشحن. واللي سجّل في قائمة الانتظار سعره 89 ريالًا حتى [[17 date ar]].', 'صحيح، كتبنا 89 قبل ما يرتفع الشحن. مسجّل في قائمة الانتظار؟ يبقى لك 89 ريالًا حتى [[17 date ar]].', 'It was, and then shipping went up. If you were on the waiting list you pay 89 riyals until [[17 date en]].'),
      reply('r-dear', 'غالي على قهوة بيت', 'احسبها بالكوب: الصندوق يكفي نحو 30 كوبًا، يعني أقل من 4 ريالات للكوب.', 'أغلى من كيس السوبرماركت، صح. الفرق متى حُمّصت. وإذا ما يفرق معك، فما نستاهل الزيادة.', 'More than a supermarket bag, yes. It makes about 30 cups, so under 4 riyals each. What you pay for is when it was roasted.'),
      reply('r-when', 'متى توصل؟', 'اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض.', 'كل أحد. اللي ينطلب قبل ظهر الثلاثاء يوصل الأحد اللي بعده، واللي بعد الظهر يستنى أسبوع.', 'Order before Tuesday noon, we roast it on Wednesday, and it reaches you on Sunday, in Riyadh.'),
      reply('r-cancel', 'كيف ألغي؟', 'من صفحتك، خطوة وحدة. ولو كنا حمّصنا قهوتك، توصلك وما يجي بعدها شي.', 'تدخل صفحتك وتضغط «إيقاف الاشتراك». ما فيه مكالمة ولا أسئلة.', 'On your own page, in one step. If this week’s coffee is already roasted it still comes, and nothing after it.'),
      reply('r-ground', 'حب ولا مطحون؟', 'اللي تبي. وإذا مطحونة، قل لنا وش مكينتك عشان نضبط الطحنة عليها.', 'الاثنين. تختار وقت الطلب، وتكتب اسم مكينتك.', 'Either. If ground, tell us which machine you have.'),
      reply('r-shop', 'وين محلكم؟', 'ما عندنا محل. المحمصة في عمّان، والتوصيل لباب بيتك في الرياض.', 'ما عندنا. لو فتحنا محل كان لازم نجهّز له قهوة، وحنا ما نجهّز قهوة.', 'There isn’t one. We roast in Amman and bring it to your door in Riyadh.'),
      reply('r-saudi', 'أنتم سعوديين؟', 'لا، من عمّان. نحمّص هناك، واللي يوصّلها لك شركة من هنا.', 'أردنيين. بدينا في عمّان قبل أربع سنين، والرياض أول مدينة بعدها.', 'We’re from Amman. The roasting happens there, and a Saudi courier brings it to you.'),
      reply('r-district', 'توصلون لحيّنا؟', 'اكتب حيّك هنا ونقول لك. نغطي أغلب الرياض، وباقي أحياء ما وصلناها.', 'في صفحة الطلب تكتب اسم الحي ويطلع لك الجواب قبل ما تدفع.', 'We cover most of the city. Type your district at checkout and it tells you before you pay.'),
      reply('r-dallah', 'تنفع للقهوة السعودية؟', 'لا، تحميصنا غامق على الدلّة. هذي قهوة مكينة.', 'ما ننصحك، راح تطلع مُرّة عليك. خلّ الدلّة على اللي متعوّد عليه.', 'No. It’s too dark for a dallah. This is coffee for a machine.'),
      reply('r-dislike', 'وصلتني وما عجبتني', 'حقك علينا. اكتب لنا في الخاص خلال 14 يومًا من وصول أول صندوق، نردّ لك المبلغ، والقهوة لك.', 'جرّبت الكيس الثاني؟ اللي من كولومبيا أهدأ مع الحليب. وإذا ما ناسبك ولا واحد، نردّ لك المبلغ خلال 14 يومًا من وصول الصندوق.', 'Sorry about that. Message us within 14 days of your first box and you get your money back.', 'Lina, the same day, for the money. If the bag came open or late, Hala wants a photo of the date.'),
      reply('r-sick', 'تعبت بعد ما شربتها', 'سلامتك. أرسل لنا رقمك في الخاص، نتصل بك الحين.', 'ما تشوف شر. نبي نكلّمك: رقمك في الخاص، والاتصال علينا.', 'We’re sorry you’re unwell. Send us your number privately and we’ll call you now.', 'Lina, by phone, within the hour, and Hala with the date on the bag. Nothing about coffee or health is answered in public, and nothing is deleted.'),
      reply('r-lawyer', 'بيني وبينكم المحامي', 'وصلنا كلامك. أرسل لنا اسمك ورقم طلبك في الخاص، وتتواصل معك الإدارة اليوم.', 'نبي نحلّها. اكتب لنا رقم الطلب في الخاص، ويوصلك ردّ مكتوب اليوم.', 'We’ve seen this. Send us your name and order number privately and you’ll have an answer in writing today.', 'Lina, before the end of the day. Lina calls the lawyer. Reem writes nothing after the first answer.'),
      reply('r-press', 'أنا صحفي، من أكلّم؟', 'أهلًا بك. أرسل لنا بريدك في الخاص، وتكتب لك لينا اليوم.', 'حيّاك. بريدك في الخاص، وتوصلك رسالة من لينا قبل آخر اليوم.', 'Send us your email privately. Lina will write to you today.', 'Lina, the same day. No figures from Reem, and nothing about the price.'),
    ],
  },
  {
    id: 'dana',
    format: 'format.creator',
    title: 'صفحة دانة',
    language: 'ar',
    folder: 'dana',
    state: 'final',
    goesTo: 'rawa.example/dana',
    parts: [
      part('message', 'message', 'الرسالة', 'ما نحمّص قهوتك إلا إذا طلبتها. قوليها بكلامك، مو بكلامنا.'),
      part('facts', 'facts', 'الحقائق', `اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء.
تصلك الأحد في الرياض، إلا أحياء قليلة ما وصلناها.
109 ريالات في الشهر، شامل التوصيل والضريبة.
500 غرام، تكفي نحو 30 كوبًا. وأول صندوق كيسان.
يوقفها المشترك من صفحته بخطوة واحدة.`),
      part('not', 'not-to-say', 'ما لا يُقال', `طازة، أو طازجة. البن الأخضر عمره شهور، وهذا عادي. نقول: حُمّصت الأربعاء.
كل يوم. نحمّص مرة في الأسبوع.
أفضل، أو أحسن، أو أي كلمة تقارننا بمحمصة ثانية في الرياض.`),
      part('ad', 'disclosure', 'التنويه', 'كلمة «إعلان» في أول الكابشن، وعلى الشاشة من أول ثانية.'),
      part('code', 'code', 'الكود', 'DANA10\nيخصم 10 ريالات من أول صندوق.'),
    ],
  },
]
