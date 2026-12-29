/** Which words came from where: a passage of a material, and the line it became. */
import type { Place, TutorialLink } from './shape'

const from = (material: string, passage: string, page: string, part: string, words: string): TutorialLink => ({ material, passage, to: { page, part, words } satisfies Place })

export const LINKS: readonly TutorialLink[] = [
  from('lina-email', 'People order during the week, we close the orders, Hala roasts what was ordered and it goes out.', 'message-en', 'prop', 'We roast your coffee after you order it.'),
  from('tareq-voice', 'ما بنحمّص إلا اللي انطلب', 'message-ar', 'prop', 'ما نحمّص قهوتك إلا إذا طلبتها'),
  from('tareq-voice', 'ما بنحمّص إلا اللي انطلب', 'landing-ar', 'headline', 'ما نحمّصها إلا إذا طلبتها'),
  from('tareq-voice', 'زبوننا اللي عنده مكنة بالبيت وزهق من قهوة السوبرماركت', 'x-thread-ar', 'p2', 'جينا للي اشترى مكينة محترمة، وحطّها في المطبخ، ويشتري لها قهوة من السوبرماركت'),
  from('tareq-voice', 'الرياض مش ناقصها قهوة، بعرف. فيها محامص أحسن من عمّان بصراحة.', 'x-thread-ar', 'p1', 'الرياض ما ينقصها قهوة'),
  from('tareq-voice', 'الرياض مش ناقصها قهوة، بعرف. فيها محامص أحسن من عمّان بصراحة.', 'email-1-ar', 'body', 'الرياض ما ينقصها قهوة، ونعرف ذلك'),
  from('hala-call', 'If you drink it on the day it is roasted it tastes of smoke and air.', 'landing-ar', 'rest', 'القهوة الخارجة من المحمصة طعمها دخان'),
  from('hala-call', 'If you drink it on the day it is roasted it tastes of smoke and air.', 'landing-en', 'how', 'Coffee straight from the roaster tastes of smoke'),
  from('hala-call', 'The second coffee is from Colombia, closer to chocolate, the one for milk.', 'landing-en', 'box', 'The second is from Colombia, closer to chocolate, and it likes milk.'),
  from('hala-call', 'It is too dark for it. Whoever tries it will be angry with me and they will be right.', 'x-dallah', 'words', 'واللي يجرّبه راح يزعل منا ومعه حق'),
  from('hala-call', 'المحمصة وهي باردة أكتر إشي بحبه', 'tiktok-cold', 's2-said', 'المحمصة وهي باردة أكتر إشي بحبه'),
  from('hala-call', 'The green beans are months old when I get them, and that is normal', 'tiktok-shelf', 's1-said', 'البن اللي عندي عمره شهور'),
  from('maha-call', 'أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها', 'landing-ar', 'proof', 'أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها'),
  from('maha-call', 'أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها', 'landing-en', 'proof', 'I don’t want to think about it. I want to open the cupboard and find it there.'),
  from('maha-call', 'أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها', 'email-4-ar', 'body', 'وافتح الخزانة صباح الاثنين، تجدها فيها'),
  from('maha-call', 'أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها', 'ig-cupboard', 'on-picture', 'بدي أفتح الخزانة وألاقيها'),
  from('reviews', 'I stopped buying coffee at the supermarket', 'landing-en', 'proof', 'I stopped buying coffee at the supermarket'),
  from('rana-yes', 'ما عدت أشتري القهوة من السوبرماركت', 'landing-ar', 'proof', 'ما عدت أشتري القهوة من السوبرماركت'),
  from('rana-yes', 'ما عدت أشتري القهوة من السوبرماركت', 'ig-shelf', 's6', 'ما عدت أشتري القهوة من السوبرماركت'),
  from('reviews', 'ما حدا اتصل يسألني ليش', 'x-thread-ar', 'p6', 'وما فيه أحد يسألك ليش'),
  from('reviews', 'لازم تسألوا لأي مكنة', 'strings-checkout', 'machine_hint', 'أي مكينة عندك؟'),
  from('last-ads', 'خلصت قهوتك؟', 'ad-b1-ar', 'picture', 'خلصت قهوتك؟'),
  from('last-ads', 'المكنة منيحة. القهوة لأ.', 'ad-c1-ar', 'picture', 'المكينة ممتازة. والقهوة؟'),
  from('lina-email', 'Somebody in the office said to write something for guests, coffee for guests, because Saudi.', 'landing-ar', 'guests', 'أما الضيف الذي يسأل بعد العشاء عن قهوة سوداء، فطلبه عندك'),
  from('lawyer', 'The creator’s posts have to say that they are an advertisement, where the reader sees it before the fold', 'dana', 'ad', 'كلمة «إعلان» في أول الكابشن'),
]
