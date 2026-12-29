/**
 * The words inside the site, about forty of them. A part's title is the name Sara's code calls it by, its words are
 * the Arabic, and its English stands beside it as the page's translation, so one sheet has a row for each.
 */
import { part, type TutorialPage } from './shape'

const text = (key: string, role: string, words: string, english: string, room?: number, note?: string) => part(key, role, key, words, { english, ...(room && { room }), ...(note && { note }) })
const sheet = { format: 'format.microcopy', language: 'ar', folder: 'strings' } as const

export const STRING_PAGES: readonly TutorialPage[] = [
  {
    ...sheet,
    id: 'strings-signup',
    title: 'نصوص التسجيل',
    state: 'final',
    parts: [
      text('signup_title', 'heading', 'أين نوصل قهوتك؟', 'Where do we bring your coffee?', 40),
      text('name_label', 'label', 'الاسم', 'Name', 20),
      text('phone_label', 'label', 'رقم الجوال', 'Mobile number', 20),
      text('phone_hint', 'hint', 'يتصل به المندوب يوم التوصيل، ولا أحد غيره.', 'The driver calls it on delivery day. Nobody else does.', 60),
      text('phone_short', 'error', 'رقم الجوال ناقص. يبدأ بـ05 وطوله 10 أرقام.', 'That number is too short. It starts with 05 and has 10 digits.', 70),
      text('district_label', 'label', 'الحي', 'District', 20),
      text('district_not_served', 'error', 'لا نصل إلى {district} بعد. اترك بريدك، ونكتب لك يوم نصل.', 'We don’t reach {district} yet. Leave your email and we’ll write the day we do.', 90),
      text('building_missing', 'error', 'ينقص العنوان رقم المبنى. تجده على اللوحة عند المدخل.', 'The building number is missing. It’s on the plate by the entrance.', 80),
      text('code_title', 'heading', 'اكتب الرمز', 'Enter the code', 24),
      text('code_hint', 'hint', 'أرسلنا أربعة أرقام إلى {phone}.', 'We sent four digits to {phone}.', 50),
      text('code_not_come', 'hint', 'لم يصل؟ يتأخر أحيانًا دقيقة. وإن طال، نرسل غيره.', 'Nothing yet? It can take a minute. After that we’ll send another.', 80),
      text('code_again', 'button', 'إرسال رمز جديد', 'Send a new code', 20),
      text('signup_button', 'button', 'متابعة', 'Continue', 16),
      text('alt_empty_bag', 'alt-text', 'كيس قهوة فارغ على طاولة خشب، وخانة التاريخ عليه بيضاء.', 'An empty coffee bag on a wooden table. The space for the date on it is blank.'),
    ],
  },
  {
    ...sheet,
    id: 'strings-checkout',
    title: 'نصوص الدفع',
    state: 'revised',
    parts: [
      text('grind_label', 'label', 'كيف تريدها؟', 'How do you want it?', 24),
      text('grind_whole', 'button', 'حبًّا', 'Whole beans', 14),
      text('grind_ground', 'button', 'مطحونة', 'Ground', 14),
      text('machine_hint', 'hint', 'أي مكينة عندك؟ درجة الطحن تختلف من واحدة إلى أخرى.', 'Which machine do you have? Each one wants a different grind.', 70),
      text('order_by', 'hint', 'اطلب قبل ظهر الثلاثاء لتدخل قهوتك تحميصة هذا الأسبوع.', 'Order before Tuesday noon to be in this week’s roast.', 70),
      text('roast_before_noon', 'hint', 'نحمّصها هذا الأربعاء', 'We roast it this Wednesday', 28, 'Sara: this one is false from Tuesday 12:00 to the end of Wednesday. Show roast_after_noon in those hours, and this one again from Thursday. Every week.'),
      text('roast_after_noon', 'hint', 'نحمّصها الأربعاء {date}', 'We roast it on Wednesday {date}', 34),
      text('price_line', 'hint', '109 ريالات في الشهر، شامل التوصيل والضريبة', '109 riyals a month, delivery and tax included', 60),
      text('price_list', 'hint', 'سعر قائمة الانتظار: 89 ريالًا حتى [[17 date ar]]', 'Your waiting list price: 89 riyals until [[17 date en]]', 60),
      text('box_one', 'hint', 'صندوق واحد', '1 box', 14),
      text('box_two', 'hint', 'صندوقان', '2 boxes', 14),
      text('box_few', 'hint', '{n} صناديق', '{n} boxes', 14, 'Arabic: 3 to 10.'),
      text('box_many', 'hint', '{n} صندوقًا', '{n} boxes', 14, 'Arabic: 11 to 99.'),
      text('item_gone', 'error', 'نفد هذا المحصول قبل أن تُكمل طلبك. لم نسحب منك شيئًا، واختر غيره.', 'That coffee ran out while you were ordering. You haven’t been charged. Pick another one.', 90),
      text('pay_button', 'button', 'دفع {amount}', 'Pay {amount}', 18),
      text('card_refused', 'error', 'لم يقبل البنك البطاقة، ولم يُخصم منها شيء. جرّب بطاقة أخرى، أو اتصل بالبنك.', 'The bank didn’t accept the card, and nothing was taken from it. Try another card or call the bank.', 110),
    ],
  },
  {
    ...sheet,
    id: 'strings-after',
    title: 'نصوص ما بعد الطلب',
    state: 'final',
    parts: [
      text('paid_title', 'heading', 'طلبك في القائمة', 'You’re on the list', 24),
      text('paid_body', 'hint', 'نحمّصها الأربعاء {roast}، وتصلك الأحد {arrival} في الرياض. رقم طلبك {order}.', 'We roast it on Wednesday {roast} and it reaches you on Sunday {arrival}. Your order is {order}.', 110),
      text('skip_week', 'button', 'تخطَّ هذا الأسبوع', 'Skip this week', 18),
      text('skip_done', 'hint', 'صندوقك القادم يصلك الأحد {date}.', 'Your next box comes on Sunday {date}.', 50),
      text('skip_month', 'button', 'تخطَّ هذا الشهر', 'Skip this month', 18),
      text('stop_button', 'button', 'إيقاف الاشتراك', 'Stop the subscription', 22),
      text('stop_warning', 'hint', 'إن كنا حمّصنا قهوتك، فستصلك الأحد {date}، ولا شيء بعدها.', 'If your coffee is already roasted, it still comes on Sunday {date}. Nothing comes after it.', 100),
      text('stopped', 'heading', 'توقّف الاشتراك بخطوة واحدة، كما وعدناك', 'Stopped, in one step, as we said', 44),
      text('link_old', 'error', 'انتهت مدة هذا الرابط. اكتب بريدك، ونرسل رابطًا جديدًا.', 'This link is too old. Type your email and we’ll send a new one.', 80),
      text('orders_empty', 'empty-state', 'لا طلبات بعد. والمحمصة باردة.', 'No orders yet. The roaster is cold.', 40),
      text('alt_dated_bag', 'alt-text', 'كيس قهوة عليه بخط اليد: الأربعاء. وخلفه محمصة مفتوحة.', 'A coffee bag with “Wednesday” written on it by hand. Behind it, an open roaster.'),
    ],
  },
]
