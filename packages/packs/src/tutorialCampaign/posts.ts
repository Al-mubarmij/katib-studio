/**
 * The month of social media: 17 pieces of Rawa's own, two weeks before the opening and nine days after it, and the
 * two that Dana, a creator in Riyadh, publishes in her own voice. One account speaks both languages: Arabic first,
 * and beneath it a short English of its own.
 */
import { part, type TutorialPage, type TutorialPart } from './shape'

const post = { language: 'both', out: true, idea: 'a', makes: 'Reem' } as const

/** One shot of a film: what is seen, what is written over it and what is said. */
const shot = (at: number, seconds: number, seen: string, screen: string, said: string): TutorialPart[] => [
  part(`s${at}-seen`, 'seen', 'Seen', seen, { seconds }),
  part(`s${at}-screen`, 'on-screen', 'On screen', screen),
  part(`s${at}-said`, 'said', 'Said', said),
]
const story = (at: number, seen: string, screen: string, said: string, tap: string): TutorialPart[] => [
  part(`s${at}-seen`, 'seen', 'Seen', seen),
  part(`s${at}-screen`, 'on-screen', 'On screen', screen),
  part(`s${at}-said`, 'said', 'Said', said),
  part(`s${at}-tap`, 'to-tap', 'To tap', tap),
]
const slide = (at: number, words: string, english: string): TutorialPart => part(`s${at}`, 'slide', 'Slide', words, { english })

export const POST_PAGES: readonly TutorialPage[] = [
  {
    ...post,
    id: 'ig-empty',
    format: 'format.instagram-post',
    title: 'الكيس الفاضي',
    folder: 'instagram',
    day: -14,
    hour: '20:00',
    pinned: true,
    makes: 'Omar',
    parts: [
      part('caption', 'caption', 'Caption', `هذا الكيس فاضي لأنك ما طلبت بعد.

اسمنا روا. نحمّص قهوة البيت في عمّان من أربع سنين، ونفتح في الرياض يوم [[0 day ar]].

والكيس يبقى فاضي إلى أن يصير له صاحب.

This bag is empty on purpose. Rawa opens in Riyadh on [[0 day en]].

#قهوة_البيت #الرياض #روا`),
      part('picture', 'picture', 'Picture', 'One empty Rawa bag, standing, on a wooden table. Kitchen light from the left. The space for the date is blank and you can see that it is. No cup, no beans, no hands.'),
      part('alt', 'alt-text', 'Alt text', 'كيس قهوة فارغ على طاولة خشب، ومكان التاريخ عليه أبيض.'),
    ],
  },
  {
    ...post,
    id: 'x-cold',
    format: 'format.x-post',
    title: 'ما عندنا قهوة',
    folder: 'x',
    day: -13,
    hour: '13:00',
    parts: [
      part('words', 'words', 'Words', `عندنا محمصة، وعندنا بن، وما عندنا قهوة جاهزة.

ننتظر طلبك. نفتح في الرياض [[0 date ar]].`),
    ],
  },
  {
    ...post,
    id: 'tiktok-cold',
    format: 'format.tiktok-video',
    title: 'أربع ثوانٍ من السكوت',
    folder: 'tiktok',
    day: -12,
    hour: '19:00',
    parts: [
      ...shot(1, 4, 'Hala, arms folded, beside the cold roaster. Looks at it, then at us. No music. Leave the hum of the room.', '', ''),
      ...shot(2, 6, 'Closer. Hala puts a hand flat on the drum, the way you check a forehead.', 'المحمصة باردة.', 'المحمصة وهي باردة أكتر إشي بحبه.'),
      ...shot(3, 5, 'The green beans in the sack.', 'الرياض، [[0 date ar]]', 'بعرف إنه لسا ما في ولا حبة محمّصة لحدا ما طلبها.'),
      part('caption', 'caption', 'Caption', `ننتظر الرياض.

We’re waiting for Riyadh.

#قهوة #محمصة #الرياض`),
    ],
  },
  {
    ...post,
    id: 'ig-shelf',
    format: 'format.instagram-carousel',
    title: 'ليش قهوتك طعمها قديم؟',
    folder: 'instagram',
    day: -10,
    hour: '20:00',
    makes: 'Omar',
    parts: [
      slide(1, 'ليش قهوتك طعمها قديم؟', 'Why does your coffee taste old?'),
      slide(2, 'لأنها حُمّصت قبل ما تعرف إنك بتشتريها.', 'It was roasted before you knew you wanted it.'),
      slide(3, 'وجلست في مستودع، ثم في شاحنة، ثم على رفّ.', 'Then a warehouse, then a truck, then a shelf.'),
      slide(4, 'أول شي يروح الريحة. وبعدها الطعم.', 'The smell goes first. Then the taste.'),
      slide(5, 'روا تحمّصها بعد طلبك.\n89 ريالًا في الشهر، شامل التوصيل والضريبة.', 'Roasted after you order.\n89 riyals a month, delivery and tax included.'),
      slide(6, '«ما عدت أشتري القهوة من السوبرماركت.»\nرنا، عمّان', '“I stopped buying coffee at the supermarket.”\nRana, Amman'),
      slide(7, 'نفتح في الرياض [[0 date ar]].\nسجّل من الرابط في البايو.', 'Riyadh, [[0 date en]].\nThe list is in our bio.'),
      part('caption', 'caption', 'Caption', `القهوة ما تخرب على الرفّ. تسكت.

خذ أي كيس من مطبخك. عليه تاريخ انتهاء، أكيد. دوّر على تاريخ التحميص، وقل لنا إذا لقيته.

Every bag has a date it ends. Look for the date it was roasted, and tell us if you find one.

#قهوة_البيت #الرياض #روا`),
      part('alt', 'alt-text', 'Alt text', 'سبع شرائح بخط كبير على لون البن الأخضر. الأولى تسأل: ليش قهوتك طعمها قديم؟'),
      part('first', 'first-comment', 'First comment', 'السعر على الشريحة الخامسة كان يوم نشرناها. صار 109 ريالات في الشهر، شامل التوصيل والضريبة. ومن سجّل في قائمة الانتظار فسعره 89 ريالًا حتى [[17 date ar]].'),
    ],
  },
  {
    ...post,
    id: 'x-dallah',
    format: 'format.x-post',
    title: 'لا، ما تصلح للدلّة',
    folder: 'x',
    day: -6,
    hour: '21:00',
    stage: 'queued',
    parts: [
      part('words', 'words', 'Words', `قبل ما يسأل أحد: لا، ما تصلح للقهوة السعودية.

تحميصنا غامق على الدلّة، واللي يجرّبه راح يزعل منا ومعه حق. هذي قهوة مكينة.`),
    ],
  },
  {
    ...post,
    id: 'dana-bag',
    format: 'format.instagram-reel',
    title: 'دانة: صوت الكيس',
    folder: 'dana',
    day: -5,
    hour: '20:00',
    stage: 'approved',
    makes: 'Dana',
    creator: 'dana',
    idea: 'b',
    goesTo: 'rawa.example/dana',
    parts: [
      ...shot(1, 4, 'Dana’s own kitchen, morning. Opens the cupboard, shakes a bag by her ear.', 'إعلان مع روا', 'هذا صوت كيسي آخر كل شهر.'),
      ...shot(2, 7, 'The empty Rawa bag next to the machine.', 'ما حُمّصت بعد', 'روا ما يحمّصون قهوتك إلا بعد ما تطلبها. يعني قهوتي الجاية للحين خضراء.'),
      ...shot(3, 6, 'Dana writes TUESDAY on the fridge with a finger.', 'قبل ظهر الثلاثاء', 'تطلب قبل ظهر الثلاثاء، يحمّصونها الأربعاء، وتوصلك الأحد.'),
      ...shot(4, 4, 'Back to the bag. Shakes it again. Nothing.', 'DANA10', 'والكود تحت، لأول صندوق.'),
      part('caption', 'caption', 'Caption', `إعلان | أول مرة أنبسط إن شي ما وصلني بعد.

روا يفتحون في الرياض [[0 date ar]]. كود DANA10 يخصم 10 ريالات من أول صندوق.`),
    ],
  },
  {
    ...post,
    id: 'ig-box',
    format: 'format.instagram-post',
    title: 'التحميصة الأولى',
    folder: 'instagram',
    day: -4,
    hour: '20:00',
    stage: 'queued',
    makes: 'Omar',
    parts: [
      part('caption', 'caption', 'Caption', `صندوقك الأول فيه كيسان، لأننا ما نعرف ذوقك بعد.

واحد من إثيوبيا: خفيف، وفيه شي من الليمون.
وواحد من كولومبيا: أقرب للشوكولاتة، ويحب الحليب.

اختر اللي يعجبك، وهو اللي يوصلك الشهر الجاي. واللي ما يعجبك، أكيد فيه أحد في البيت يبيه.

We don’t know you yet, so your first box has two coffees in it. Keep the one you like.

#التحميصة_الأولى #قهوة_البيت #روا`),
      part('on-picture', 'on-picture', 'On the picture', 'محصولان، واختر ما يعجبك.', { meaning: 'Two coffees. Keep the one you like.' }),
      part('picture', 'picture', 'Picture', 'The box, open, from above. Two bags lying side by side, not touching, one lighter than the other.'),
      part('alt', 'alt-text', 'Alt text', 'صندوق مفتوح من فوق وفيه كيسا قهوة، واحد فاتح والثاني غامق.'),
    ],
  },
  {
    ...post,
    id: 'tiktok-shelf',
    format: 'format.tiktok-video',
    title: 'كلمة ما نقولها',
    folder: 'tiktok',
    day: -2,
    hour: '19:00',
    stage: 'approved',
    parts: [
      ...shot(1, 4, 'Hala opens a sack of green beans and holds a handful up to the camera.', 'عمره شهور', 'البن اللي عندي عمره شهور.'),
      ...shot(2, 6, 'Lets the beans run back through the fingers.', 'وهذا عادي', 'والأخضر ما بيخرب. اللي بيخرب المحمّص.'),
      ...shot(3, 6, 'The roaster, off. The order list on the wall, with room on it.', 'ما نحمّص إلا اللي انطلب', 'عشان هيك ما بحمّص إلا اللي انطلب.'),
      ...shot(4, 5, 'Hala to camera, one eyebrow.', '109 ريالات في الشهر\nشامل التوصيل والضريبة', 'وإذا حدا قلّك طازة، اسأله: متى تحمّصت؟'),
      part('caption', 'caption', 'Caption', `كلمة ما راح تسمعها منا: طازة.

The green beans are months old, and that’s fine. Ask when they were roasted.

#قهوة #بن #محمصة`),
    ],
  },
  {
    ...post,
    id: 'ig-open',
    format: 'format.instagram-post',
    title: 'فتحنا',
    folder: 'instagram',
    day: 0,
    hour: '09:00',
    stage: 'approved',
    makes: 'Omar',
    pinned: true,
    goesTo: 'rawa.example/ar',
    parts: [
      part('caption', 'caption', 'Caption', `فتحنا في الرياض، وما عندنا ولا كيس جاهز.

اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض.

109 ريالات في الشهر، شامل التوصيل والضريبة. 500 غرام، حبًّا أو مطحونة لمكينتك.

القائمة في الرابط اللي في البايو.

We’re open, and there isn’t a roasted bag in the place. Order before Tuesday noon and we roast it on Wednesday.

#قهوة_البيت #الرياض #روا`),
      part('picture', 'picture', 'Picture', 'The same table, the same light, the same bag as the first picture. Now there is a pen beside it.'),
      part('alt', 'alt-text', 'Alt text', 'الكيس الفارغ نفسه على طاولة الخشب، وبجانبه قلم.'),
    ],
  },
  {
    ...post,
    id: 'x-thread-ar',
    format: 'format.x-thread',
    title: 'سلسلة الافتتاح',
    language: 'ar',
    folder: 'x',
    day: 0,
    hour: '09:30',
    stage: 'review',
    pinned: true,
    goesTo: 'rawa.example/x',
    parts: [
      part('p1', 'hook', 'الخطاف', 'الرياض ما ينقصها قهوة. ليش جينا إذن؟'),
      part('p2', 'point', '', 'فيها محامص ممتازة، واللي عنده وقت يمرّ على واحدة كل أسبوع ما يحتاجنا.\n\nجينا للي اشترى مكينة محترمة، وحطّها في المطبخ، ويشتري لها قهوة من السوبرماركت.'),
      part('p3', 'point', '', 'خذ أي كيس قهوة من مطبخك. عليه متى تنتهي، وما عليه متى حُمّصت.\n\nالتاريخ الثاني هو اللي تشربه.'),
      part('p4', 'point', '', 'في روا ما نحمّص قهوتك إلا إذا طلبتها.\n\nاطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض. والتاريخ على الكيس بخط اليد.'),
      part('p5', 'point', '', 'صندوق روا 109 ريالات في الشهر، شامل التوصيل والضريبة.\n\nفيه 500 غرام، حبًّا أو مطحونة، على حسب مكينتك.'),
      part('p6', 'point', '', 'نعرف وش صار لك مع آخر اشتراك حاولت توقفه.\n\nاشتراك روا توقفه من صفحتك بخطوة واحدة. ما فيه مكالمة، وما فيه أحد يسألك ليش.'),
      part('p7', 'cta', 'الخاتمة', 'محمصة روا باردة اليوم، والقائمة فاضية. وأحد لازم يكون أول اسم فيها:\n\nrawa.example/x'),
    ],
  },
  {
    ...post,
    id: 'x-thread-en',
    format: 'format.x-thread',
    title: 'Opening thread',
    language: 'en',
    folder: 'x',
    day: 0,
    hour: '17:00',
    stage: 'review',
    goesTo: 'rawa.example/x',
    parts: [
      part('p1', 'hook', 'Hook', 'We opened a coffee company in Riyadh today and we have no coffee.'),
      part('p2', 'point', '', 'Rawa has green beans, a cold roaster and a list.\n\nOrder before Tuesday noon and we roast it on Wednesday. It reaches you on Sunday, in Riyadh, with the roasting date on the bag in ink.'),
      part('p3', 'point', '', 'It’s for the person with a very good machine and a very ordinary bag of coffee next to it.\n\n109 riyals a month, delivery and tax included. Stop in one step, no phone call.'),
      part('p4', 'cta', 'Closing post', 'The list at Rawa is empty this evening. Somebody gets to be first:\n\nrawa.example/x'),
    ],
  },
  {
    ...post,
    id: 'ig-reel',
    format: 'format.instagram-reel',
    title: 'ضايل دقيقتين',
    folder: 'instagram',
    day: 1,
    hour: '20:00',
    stage: 'approved',
    leadsTo: 'The three stories of the next morning',
    parts: [
      ...shot(1, 5, 'The clock on the roastery wall. Hala under it with the order list, not looking at us.', 'الثلاثاء، 11:58', ''),
      ...shot(2, 7, 'Hala looks up.', '', 'ضايل دقيقتين. اللي بيطلب هلأ بنحمّصله بكرا.'),
      ...shot(3, 6, 'A phone lights up on the bench. One order. Hala adds a line to the list by hand.', '11:59', 'هاي لحقت.'),
      ...shot(4, 4, 'The scale. Green beans pour onto it. Cut on the sound.', '12:00', 'خلص. بنوزن.'),
      part('caption', 'caption', 'Caption', `كل ثلاثاء، الساعة 12 ظهرًا، تُغلق القائمة ويبدأ الميزان.

لحّق على تحميصة الأربعاء من الرابط اللي في البايو.

Every Tuesday at noon the list closes and the scale comes out.

#قهوة_البيت #الرياض #روا`),
    ],
  },
  {
    ...post,
    id: 'ig-stories',
    format: 'format.instagram-stories',
    title: 'ثلاث قصص قبل الظهر',
    folder: 'instagram',
    day: 2,
    hour: '08:30',
    stage: 'approved',
    goesTo: 'rawa.example/ar',
    parts: [
      ...story(1, 'The order list on the wall, half full.', 'بكرة نحمّص للرياض أول مرة.', '', 'استطلاع: كيف تشربها؟ مع حليب / بدون'),
      ...story(2, 'The clock and the scale in one frame.', 'القائمة تُغلق 12 ظهرًا.', 'لسا في وقت.', 'العد التنازلي: 12:00'),
      ...story(3, 'The empty bag and the pen.', 'هذا كيسك إذا طلبت الحين.', '', 'رابط: طلب الصندوق'),
    ],
  },
  {
    ...post,
    id: 'x-noon',
    format: 'format.x-post',
    title: 'الميزان ما ينتظر',
    folder: 'x',
    day: 2,
    hour: '10:00',
    stage: 'approved',
    goesTo: 'rawa.example/x',
    parts: [
      part('words', 'words', 'Words', `باقي ساعتان وتُغلق القائمة.

اللي يطلب 11:59 نحمّص له بكرة، واللي يطلب 12:01 ينتظر أسبوع. الميزان ما يجامل أحد.

rawa.example/x`),
    ],
  },
  {
    ...post,
    id: 'tiktok-hand',
    format: 'format.tiktok-video',
    title: 'خط اليد',
    folder: 'tiktok',
    day: 4,
    hour: '19:00',
    stage: 'draft',
    parts: [
      ...shot(1, 5, 'Close on a pen. «الأربعاء» on a bag, then on the next, then on the next.', '', ''),
      ...shot(2, 6, 'Wider: a long table of bags. Hala writing.', 'كل كيس. بخط اليد.', 'صارت إيدي تكتبها لحالها.'),
      ...shot(3, 5, 'Hala holds one up, and there is a mistake on it. Puts it aside.', 'هذا لنا', 'هاد بنشربه إحنا.'),
      part('caption', 'caption', 'Caption', `فيه آلة تطبع التاريخ. هالة ما تبيها.

There is a machine that prints the date. Hala won’t have it.

#قهوة #الرياض #روا`),
    ],
  },
  {
    ...post,
    id: 'ig-dates',
    format: 'format.instagram-carousel',
    title: 'من الأربعاء إلى الأحد',
    folder: 'instagram',
    day: 5,
    hour: '20:00',
    stage: 'review',
    makes: 'Omar',
    parts: [
      slide(1, 'متى حُمّصت قهوتك؟', 'When was your coffee roasted?'),
      slide(2, 'الثلاثاء، 12 ظهرًا\nتُغلق القائمة.', 'Tuesday, noon\nThe list closes.'),
      slide(3, 'الأربعاء\nنحمّص ما في القائمة، ولا حبة زيادة.', 'Wednesday\nWe roast the list, and not a bean more.'),
      slide(4, 'الخميس\nتخرج من عمّان.', 'Thursday\nIt leaves Amman.'),
      slide(5, 'الجمعة والسبت\nترتاح في الطريق.', 'Friday and Saturday\nIt rests on the road.'),
      slide(6, 'الأحد\nعلى بابك. اقرأ التاريخ.', 'Sunday\nAt your door. Read the date.'),
      part('caption', 'caption', 'Caption', `قهوة روا لها تاريخ ميلاد، ومكتوب على الكيس.

تبي تلحق الأربعاء الجاي؟ اطلب قبل ظهر الثلاثاء. الرابط في البايو.

Our coffee has a birthday, and it’s written on the bag.

#قهوة_البيت #الرياض #روا`),
      part('alt', 'alt-text', 'Alt text', 'ست شرائح، لكل يوم شريحة، من الثلاثاء إلى الأحد.'),
    ],
  },
  {
    ...post,
    id: 'dana-morning',
    format: 'format.tiktok-video',
    title: 'دانة: أول صباح',
    folder: 'dana',
    day: 6,
    hour: '20:00',
    stage: 'review',
    makes: 'Dana',
    creator: 'dana',
    goesTo: 'rawa.example/dana',
    parts: [
      ...shot(1, 4, 'The bag on the counter. Dana reads the date out loud.', 'إعلان مع روا', 'الأربعاء. مكتوبة بخط اليد، شوفوا.'),
      ...shot(2, 8, 'Grinds, pulls a shot, says nothing until the first sip.', '', 'لحظة.'),
      ...shot(3, 7, 'To camera, cup in hand.', 'DANA10', 'تجنن. وتجيك طازة كل يوم، ما تحتاج تطلع من البيت.'),
      part('caption', 'caption', 'Caption', `إعلان | قهوة عليها تاريخ تحميصها، وبخط اليد بعد.

كود DANA10 يخصم 10 ريالات من أول صندوق من روا.`),
    ],
  },
  {
    ...post,
    id: 'x-stop',
    format: 'format.x-post',
    title: 'الخروج أسهل',
    folder: 'x',
    day: 8,
    hour: '13:00',
    stage: 'draft',
    parts: [
      part('words', 'words', 'Words', `الدخول عندنا أطول من الخروج.

تشترك بثلاث خطوات، وتطلع بخطوة وحدة.`),
    ],
  },
  {
    ...post,
    id: 'ig-cupboard',
    format: 'format.instagram-post',
    title: 'الخزانة',
    folder: 'instagram',
    day: 9,
    hour: '20:00',
    stage: 'draft',
    makes: 'Omar',
    idea: 'b',
    parts: [
      part('caption', 'caption', 'Caption', `سألنا مها، من عمّان، وش أهم شي في القهوة. ما قالت الطعم.

قالت: «أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها».

We asked Maha in Amman what matters most in a coffee. Taste was not the answer.

#قهوة_البيت #روا`),
      part('on-picture', 'on-picture', 'On the picture', '«بدي أفتح الخزانة وألاقيها.»', { meaning: '“I want to open the cupboard and find it there.” It is Maha’s sentence, in Maha’s dialect. Keep the quotation marks.' }),
      part('picture', 'picture', 'Picture', 'A kitchen cupboard, open, seen from inside, from behind the coffee.'),
      part('alt', 'alt-text', 'Alt text', 'خزانة مطبخ مفتوحة، ومنظر المطبخ من داخلها من خلف كيس قهوة.'),
    ],
  },
]
