/** The sheet everybody works from, in both languages; the names of the first box; the lines tried for the top of
 *  the page; and the two ideas that were not chosen. */
import { part, type TutorialPage } from './shape'

export const MESSAGE_PAGES: readonly TutorialPage[] = [
  {
    id: 'message-ar',
    format: 'format.message',
    title: 'الرسالة',
    language: 'ar',
    folder: null,
    pair: 'message-en',
    state: 'final',
    parts: [
      part('prop', 'proposition', 'الرسالة الرئيسية', 'ما نحمّص قهوتك إلا إذا طلبتها.'),
      part('idea-a', 'pillar', 'أ. نحمّصها بعد طلبك', `عند غيرنا القهوة جاهزة وتنتظر من يشتريها. عندنا المحمصة هي اللي تنتظر.

اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض. والأيام الأربعة بين المحمصة وبابك راحة تحتاجها القهوة قبل أن تُشرب.`),
      part('idea-b', 'pillar', 'ب. خلصت قهوتك؟', 'ما يخلص الكيس إلا في أسوأ وقت: صباح يوم عمل. صندوق كل شهر، فلا يخلص.'),
      part('idea-c', 'pillar', 'ج. كم يكلّفك الكافيه؟', 'من عنده مكينة في البيت ويشتري قهوته من برّا، يدفع ثمن القهوة مرتين.'),
      part('proof-hala', 'proof', 'هالة، يوم التحميص', 'هالة تزن البن الأخضر بعد ظهر الثلاثاء، على عدد الطلبات، وتحمّصه الأربعاء. المحمصة تبقى باردة حتى يأتي الطلب.'),
      part('proof-reviews', 'proof', 'من كلام العملاء', `4.1 من 5، من 214 عميلًا في الأردن.

رنا، من عمّان: «ما عدت أشتري القهوة من السوبرماركت».
مها، من عمّان: «أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها».`),
      part('proof-date', 'proof', 'التاريخ على الكيس', 'على كل كيس تاريخ تحميصه بخط اليد. يقرؤه العميل قبل أن يفتحه.'),
      part('about', 'boilerplate', 'نبذة عن الشركة', 'روا اشتراك قهوة للبيت، بدأ في عمّان قبل أربع سنوات ويفتح في الرياض. في الصندوق 500 غرام، تكفي نحو 30 كوبًا، ويصل كل شهر إلى باب البيت.'),
    ],
  },
  {
    id: 'message-en',
    format: 'format.message',
    title: 'The message',
    language: 'en',
    folder: null,
    state: 'final',
    parts: [
      part('prop', 'proposition', 'Proposition', 'We roast your coffee after you order it.'),
      part('idea-a', 'pillar', 'A. Roasted after you order', `Other coffee is ready and waiting for a buyer. Here it is the roaster that waits.

Order before Tuesday noon and we roast it on Wednesday. It reaches you on Sunday, in Riyadh. The four days in between are the rest that coffee needs before anybody drinks it.`),
      part('idea-b', 'pillar', 'B. Out of coffee again?', 'It runs out on a working morning. It has never once run out on a Friday afternoon. A box a month, and it stops running out.'),
      part('idea-c', 'pillar', 'C. What the café costs you', 'You paid for the machine. You are still paying the café.'),
      part('proof-hala', 'proof', 'Hala, on roasting day', 'Hala weighs the green beans after Tuesday noon, to the number of orders, and roasts them on Wednesday. Until then the roaster is cold.'),
      part('proof-reviews', 'proof', 'What customers said', `4.1 out of 5, from 214 customers in Jordan.

Rana, Amman: “I stopped buying coffee at the supermarket.”
Maha, Amman: “I don’t want to think about it. I want to open the cupboard and find it there.”`),
      part('proof-date', 'proof', 'The date on the bag', 'Every bag has its roasting date on it, written by hand. You read it before you open the bag.'),
      part('about', 'boilerplate', 'Boilerplate', 'Rawa is a coffee subscription for people who make it at home. It began in Amman four years ago and now opens in Riyadh. A box is 500 g, about 30 cups, and comes to the door once a month.'),
    ],
  },
  {
    id: 'idea-b',
    format: 'format.lines',
    title: 'Idea B: Out of coffee again?',
    language: 'both',
    folder: 'ideas',
    state: 'revised',
    idea: 'b',
    parts: [
      part('pos', 'positioning', 'Positioning', 'For the person who finds the bag empty at ten to seven. The rival is the walk to the shop, not another roaster.'),
      part('page-ar', 'line', 'Page headline, Arabic', 'خلصت قهوتك؟ ما راح تخلص مرة ثانية.'),
      part('page-en', 'line', 'Page headline, English', 'The last time you run out of coffee.'),
      part('mail-ar', 'line', 'Email subject, Arabic', 'هزّ الكيس'),
      part('mail-en', 'line', 'Email subject, English', 'Shake the bag'),
      part('post-ar', 'line', 'First line of a post', 'فيه صوت يعرفه كل من عنده مكينة: صوت آخر حبتين في الكيس.'),
      part('ad-ar', 'line', 'On a picture', 'خلصت قهوتك؟'),
    ],
  },
  {
    id: 'idea-c',
    format: 'format.lines',
    title: 'Idea C: What the café costs you',
    language: 'both',
    folder: 'ideas',
    state: 'revised',
    idea: 'c',
    parts: [
      part('pos', 'positioning', 'Positioning', 'For the person with a machine at home who still stops at a café on the way. The rival is a habit, and people are fond of their habits.'),
      part('page-ar', 'line', 'Page headline, Arabic', 'اشتريت المكينة. كمّل المشوار.'),
      part('page-en', 'line', 'Page headline, English', 'You bought the machine. Use it.'),
      part('sum-ar', 'line', 'The sum, Arabic', 'كوبك في البيت أقل من 4 ريالات. والصندوق يكفي نحو 30 كوبًا.'),
      part('sum-en', 'line', 'The sum, English', 'A cup at home is under 4 riyals, and a box makes about 30 cups.'),
      part('mail-ar', 'line', 'Email subject, Arabic', 'مكينتك تسلّم عليك'),
      part('mail-en', 'line', 'Email subject, English', 'Your machine says hello'),
      part('ad-ar', 'line', 'On a picture', 'المكينة ممتازة. والقهوة؟'),
    ],
  },
  {
    id: 'first-lines',
    format: 'format.lines',
    title: 'أول الصفحة: ما جُرّب',
    language: 'ar',
    folder: 'ideas',
    parts: [
      part('l1', 'line', 'المختار', 'ما نحمّصها إلا إذا طلبتها'),
      part('l2', 'line', 'العبارة', 'قهوتك لسّا خضراء'),
      part('l3', 'line', 'العبارة', 'المحمصة باردة. تنتظرك.'),
      part('l4', 'line', 'العبارة', 'اطلبها أولًا، نحمّصها ثانيًا'),
      part('l5', 'line', 'العبارة', 'آخر مرة تسأل: متى حمّصوها؟'),
      part('l6', 'line', 'العبارة', 'لا رفّ، ولا مستودع، ولا قهوة قديمة'),
    ],
  },
  {
    id: 'naming',
    format: 'format.naming',
    title: 'The first box: names',
    language: 'both',
    folder: 'box',
    state: 'final',
    parts: [
      part('n1', 'name', 'Chosen', 'التحميصة الأولى\nThe First Roast'),
      part('t1', 'tagline', 'Its line', 'محصولان، واختر ما يعجبك.\nTwo coffees. Keep the one you like.'),
      part('n2', 'name', 'Not chosen: takes guests to dinner', 'صندوق التعارف\nThe Introduction'),
      part('n3', 'name', 'Not chosen: belongs to every café with a menu', 'أول رشفة\nFirst Sip'),
      part('n4', 'name', 'Not chosen: the beginning of what?', 'البداية\nThe Beginning'),
      part('side', 'tagline', 'On the card inside', `حُمّصت لك، بعد أن طلبتها.
الكيس الأول من إثيوبيا: خفيف، وفيه شيء من الليمون. الكيس الثاني من كولومبيا: أقرب إلى الشوكولاتة، ويحب الحليب.

Roasted for you, after you ordered it.
The first is from Ethiopia: light, with a little lemon in it. The second is from Colombia: closer to chocolate, and good with milk.`),
    ],
  },
]
