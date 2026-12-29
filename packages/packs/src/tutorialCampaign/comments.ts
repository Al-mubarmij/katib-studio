/**
 * What Noura wrote beside the lines, for whoever reads after her: why this one, where it came from, who refused
 * the other, and what breaks if it is changed. And the questions that still wait for somebody.
 */
import type { Moment, Place, TutorialComment } from './shape'

let last = 0
const at = (page: string, part: string, words: string): Place => ({ page, part, words })
const say = (on: Place, words: string, when: Moment, more: Omit<Partial<TutorialComment>, 'id' | 'on' | 'words' | 'at'> = {}): TutorialComment => ({ id: `c${++last}`, on, words, at: when, ...more })
const d = (day: number, hour = '11:00'): Moment => ({ day, hour })

export const COMMENTS: readonly TutorialComment[] = [
  // The message
  say(at('message-en', 'prop', 'We roast your coffee after you order it.'), 'Start here. Eleven things are true of Rawa and this is the one we say. It is Tareq’s sentence from the voice note, and the only one of the eleven that also explains why the coffee takes until Sunday.', d(-27)),
  say(at('message-en', 'idea-b', 'It runs out on a working morning.'), 'B had the cheapest subscribers in Jordan. Lina still chose A, because B is true of any coffee that comes by post and A is true only of this one. All three run as ads, so by the results we will know more than we did when we chose.', d(-26)),
  say(at('message-ar', 'proof-reviews', '4.1 من 5، من 214 عميلًا في الأردن.'), 'The two halves stay together. The lawyer passed the number only with where it comes from beside it, and «عملاؤنا» alone would let people think they are in Riyadh.', d(-11)),
  say(at('message-ar', 'prop', 'ما نحمّص قهوتك إلا إذا طلبتها.'), 'Not «نحمّص قهوتك بعد أن تطلبها»: that is a description. «ما… إلا» is a refusal, and a refusal is what makes people ask why.', d(-27)),

  // Ideas and names
  say(at('first-lines', 'l5', 'آخر مرة تسأل: متى حمّصوها؟'), 'Nobody has ever asked. The question is ours, not theirs, so it cannot be the first line. It works later, once they know there is something to ask: slide 1 of «من الأربعاء إلى الأحد».', d(-25)),
  say(at('first-lines', 'l2', 'قهوتك لسّا خضراء'), 'Lovely if you know what green beans are. Huda read it aloud and thought the coffee was unripe.', d(-24)),
  say(at('naming', 'n1', 'التحميصة الأولى'), 'From 26 names, four went to Lina and this one stayed. It says the message again in two words, and it is honest about being the first of several. Omar has it on the box: 400 are printed, so this one cannot be changed any more.', d(-15)),
  say(at('naming', 't1', 'محصولان، واختر ما يعجبك.'), 'Not «نوعان»: Hala says a type is what you do to a coffee and a crop is where it is from.', d(-19)),
  say(at('idea-c', 'ad-ar', 'المكينة ممتازة. والقهوة؟'), 'Last year’s line in Jordan was «المكنة منيحة. القهوة لأ.» It was the third cheapest of the 26. In Riyadh every word of it needs changing except the thought.', d(-23)),

  // The page
  say(at('landing-ar', 'headline', 'ما نحمّصها إلا إذا طلبتها'), 'Four people read this and four wanted something. Lina: is it too spoken for a first line? Tareq: where is «فاخرة»? Omar: three words. Hala: say roasted, not fresh. Only Hala’s was about whether it is true, and it already was. It stays, and nobody lost anything but «فاخرة».', d(-14)),
  say(at('landing-ar', 'headline', 'إذا طلبتها'), 'Omar: keep these two words on one line. On a phone it broke after «إلا» and the page said that we do not roast.', d(-20)),
  say(at('landing-ar', 'subhead', 'اطلب قبل ظهر الثلاثاء، نحمّصها الأربعاء، وتصلك الأحد في الرياض.'), 'The three days go together wherever one of them is said. Hala’s Tuesday is what makes the Wednesday true, and the lawyer asked for the word Riyadh.', d(-11)),
  say(at('landing-ar', 'how', 'محمّصة هذا الأسبوع دائمًا'), 'Lina wrote this after the page was approved, hers and the lawyer’s. It was «نحمّصها الأربعاء». As it stands it is false every week from Tuesday noon, and «دائمًا» is the one word the lawyer took out. It has to go back before Sara builds the page.', d(-8, '09:40')),
  say(at('landing-ar', 'guests', 'فاترك قهوة المجلس على حالها'), 'Lina’s office wanted coffee for the majlis. Hala says ours is too dark for a dallah. So we say it before a guest does. The English page has no such line, on purpose.', d(-18)),
  say(at('landing-ar', 'proof', 'أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها.'), 'In Maha’s dialect, untouched. Put it into our Arabic and it becomes something we made up. The lawyer has heard the recording where Maha says yes.', d(-13)),
  say(at('landing-ar', 'price', 'نردّ لك المبلغ، والقهوة لك'), 'The English page answers this under the questions, because there it is the first one asked. In Arabic people ask about the price first, so it stands under the price.', d(-18)),
  say(at('landing-ar', 'box', 'أقرب إلى الشوكولاتة ويحب الحليب'), 'Hala, is this how you would say it to somebody who does not taste coffee for a living?', d(-13, '10:15'), {
    asks: { of: 'Hala', by: -11, holds: ['landing-ar', 'landing-en'] },
    replies: [{ by: 'Hala', words: 'Yes. And it is from Colombia. Did I say Yemen?', at: d(-12, '09:10') }, { words: 'You did not. I wrote it down wrong. It stood in seven places and they are all mended.', at: d(-12, '10:40') }],
    settled: true,
  }),
  say(at('landing-en', 'headline', 'Your coffee hasn’t been roasted yet.'), 'Not a translation of the Arabic. In English “we don’t roast it unless you order it” sounds like a terms page. This one sounds like bad news for a second, and then it isn’t.', d(-20)),
  say(at('landing-en', 'proof', 'I stopped buying coffee at the supermarket.'), 'Half a sentence. The other half says the delivery was two days late. The lawyer allows it because what is left out does not turn it around, and Rana said yes in writing. If Rana asks for it back, it is also on slide 6 of the first carousel and in the Arabic.', d(-11)),
  say(at('landing-en', 'subhead', 'anywhere we deliver in Riyadh'), 'Never “all of Riyadh”. Some districts are not covered yet and the checkout is where they find out which.', d(-20)),

  // Emails
  say(at('email-1-ar', 'subject', 'تركت لنا بريدك ولم نكتب لك'), 'The first email of a company that has been silent for months cannot open with good news. No price in it and no claim: it went before the lawyer had read anything.', d(-16)),
  say(at('email-1-en', 'closing', 'which machine do you own?'), 'One question and not a survey. The answers go to Lina, and they are the best list of machines Hala will ever have.', d(-16)),
  say(at('email-2-ar', 'body', '89 ريالًا'), 'This one is out and it says 89 to 2,300 people. Two days later the price was 109. We do not touch an email that was sent: it is the proof of what they were promised. What we changed is what they pay.', d(-8, '21:20')),
  say(at('email-2-en', 'subject', 'We have no coffee. That’s the idea.'), 'Huda’s first reaction was that something had gone wrong at Rawa. That is why it gets opened. The first line has to calm them down quickly, and it does.', d(-13)),
  say(at('email-3-ar', 'body', 'فسعره 89 ريالًا حتى [[17 date ar]]'), 'Tareq, if somebody on the list orders now, what does the second box cost: 89, or 109? The sentence is true either way, which is why it can stand, and it hides the thing they will ask first. If it is 109, we add «وبعده 109».', d(-8, '21:40'), {
    asks: { of: 'Tareq', by: -1, holds: ['email-3-ar', 'email-3-en', 'landing-ar', 'landing-en', 'replies'] },
  }),
  say(at('email-3-ar', 'body', 'كتبنا لك أنه 89، وبعدها ارتفعت علينا كلفة الشحن فصار 109 ريالات'), 'They have email 2 in the same inbox, so they will see both numbers. Better that we say it than that they find it.', d(-8, '21:45')),
  say(at('email-4-ar', 'subject', 'قهوتك تنتظر طلبك'), 'Tareq: «وين راحت "قهوتك تنتظر طلبك"؟ هاي كانت حلوة». I had cut it from the page, where the headline said the same. Here it is the first morning on which it is exactly true.', d(-13)),
  say(at('email-4-ar', 'body', 'وافتح الخزانة صباح الاثنين، تجدها فيها'), 'Maha’s cupboard. Boxes come on Sunday, so Monday is the first morning.', d(-13)),
  say(at('email-5-en', 'opening', 'This is the fifth email, so it’s also the last.'), 'Email 1 promised five. If a sixth is ever wanted, this line and that one have to change first, and one of them is already sent.', d(-12)),
  say(at('email-5-ar', 'body', 'ولا تصير القهوة هنا قديمة وهي تنتظرك'), 'Read against somebody who never buys. The usual last email says hurry. This one says take your time, and nobody else who sells coffee can say that.', d(-12)),

  // Phone, ads
  say(at('phone-ar', 'text', 'روا: اطلب قبل 12 ظهرًا'), '70 of 70, with the line to stop. One more letter and 1,480 messages are charged as 2,960. My first draft had Sunday in it, and Riyadh, and cost double.', d(-17)),
  say(at('phone-en', 'text', 'Rawa: order by 12 noon'), 'English has room for 160, and I still did not use it. It is half past nine and they are at work.', d(-17)),
  say(at('search-ar', 'h7', 'قهوة محمّصة لك بـ89 ريالًا فقط'), 'Still 89. Yusuf’s sheet counts the shadda and the tanween as letters, so this was exactly 30, and with 109 it is 31. It cannot simply be changed. It needs another line before the ads start, and «فقط» was never true of a price anyway.', d(-8, '20:50')),
  say(at('search-ar', 'h5', 'نحمّصها الأربعاء'), 'Google shows any three, in any order. Each has to stand beside any other, so none of them begins with «و» and none needs the one before it.', d(-18)),
  say(at('search-en', 'h7', '109 Riyals, Delivery Included'), '“109 Riyals, Delivery and Tax” fits as well, and reads as if both came on top. The tax is said in the second description, which does not always show, so Yusuf keeps that one fixed in its place.', d(-8, '20:55')),
  say(at('ad-b1-ar', 'above', 'تفتح الخزانة الصبح، تهزّ الكيس، وما فيه إلا حبتين.'), 'The first one was «صداع الصباح؟ قهوتك عند الباب.» The platform read a promise about health, and it was right to. The English never had the headache in it, so only the Arabic was refused. This says the same morning without the head.', d(-8, '15:30')),
  say(at('ad-b2-ar', 'picture', 'قهوتك خلصت.'), 'B-1 asks and B-2 says. Nothing else is different, not a letter, or Yusuf would not know what won.', d(-17)),
  say(at('ad-c1-ar', 'headline', '109 ريالات في الشهر'), 'The price per cup cannot be here: the lawyer wants the number in a headline to be the one that is paid. It is in the text above, and it changed too. 109 over 30 is 3.63, so «أقل من 3» had become false without a single 89 in it.', d(-8, '20:10')),

  // Inside the site
  say(at('strings-signup', 'phone_short', 'رقم الجوال ناقص. يبدأ بـ05 وطوله 10 أرقام.'), 'It was «خطأ في الإدخال». An error says what is missing and what a right one looks like, and it never says «خطأ».', d(-17)),
  say(at('strings-checkout', 'roast_after_noon', 'نحمّصها الأربعاء {date}'), 'Two wordings, because one of them is false for two days in every week. This one has the date in it: on a Tuesday afternoon «الأربعاء القادم» sounds like tomorrow.', d(-12)),
  say(at('strings-checkout', 'card_refused', 'لم يقبل البنك البطاقة، ولم يُخصم منها شيء.'), 'Nobody ordered this text. Sara found it by paying with a card that was refused: the site said “Error 402”. The first thing to say is that nothing was taken, and it is not the customer’s fault.', d(-10, '23:20')),
  say(at('strings-after', 'skip_week', 'تخطَّ هذا الأسبوع'), 'Buttons are a noun everywhere else, «طلب الصندوق», «إيقاف الاشتراك». This one is a verb, because «تخطّي هذا الأسبوع» reads as an instruction to a woman.', d(-16)),
  say(at('strings-after', 'skip_week', 'هذا الأسبوع'), 'Sara, how many letters fit on this button on a small phone?', d(-17, '15:00'), {
    asks: { of: 'Sara', by: -15, holds: ['strings-after'] },
    replies: [{ by: 'Sara', words: '18, and then it breaks into two lines.', at: d(-17, '16:20') }],
    settled: true,
  }),
  say(at('strings-after', 'paid_title', 'طلبك في القائمة'), 'The site said «تم بنجاح». What succeeded? They have just paid for coffee that does not exist yet. Say where they stand.', d(-10, '23:35')),

  // Social
  say(at('ig-empty', 'caption', 'هذا الكيس فاضي لأنك ما طلبت بعد.'), 'The first line is all that shows before “more”, about 125 characters. This is 32. No greeting, no «يسعدنا». The account is new and nobody owes us a second line.', d(-17)),
  say(at('ig-empty', 'caption', 'This bag is empty on purpose.'), 'One account, two languages, and Lina’s rule is Arabic first with a short English of its own. The Arabic blames you for the empty bag. In English that was rude.', d(-17)),
  say(at('tiktok-cold', 's1-seen', 'No music.'), 'Four seconds in which nothing happens. Reem did not believe in it and filmed it anyway. On TikTok silence is the odd one out, and odd is what stops a thumb.', d(-15)),
  say(at('ig-shelf', 's5', '89 ريالًا في الشهر'), 'This is out and says 89. A slide cannot be changed once it is published, and to take the post down would lose what people wrote under it. So the new price is in the first comment, pinned.', d(-8, '20:35')),
  say(at('ig-shelf', 'caption', 'القهوة ما تخرب على الرفّ. تسكت.'), 'The slides ask the question and the caption does not answer it again. It gives them something to do in their own kitchen.', d(-13)),
  say(at('ig-shelf', 's2', 'لأنها حُمّصت قبل ما تعرف إنك بتشتريها.'), 'Twelve words is the most for one slide, and this has seven. Read them as a thumb does: does 2 make you want 3?', d(-13)),
  say(at('x-dallah', 'words', 'لا، ما تصلح للقهوة السعودية'), 'Nobody has asked yet. They will, in the first hour, so we ask it ourselves and answer no. A company that says no once is believed the next time it says yes.', d(-12)),
  say(at('tiktok-shelf', 'caption', 'كلمة ما راح تسمعها منا: طازة.'), 'The only place in the campaign where the word may stand. It is on the Must not say list and will be found by it, and that is right.', d(-13)),
  say(at('x-thread-ar', 'p1', 'الرياض ما ينقصها قهوة. ليش جينا إذن؟'), 'They think it before we have said a word. So we say it for them.', d(-11)),
  say(at('x-thread-ar', 'p5', '109 ريالات في الشهر، شامل التوصيل والضريبة'), 'Lina, you approved the thread when this was 89. The other six posts are as they were. This one needs your yes again.', d(-8, '20:30'), {
    asks: { of: 'Lina', by: -1, holds: ['x-thread-ar', 'x-thread-en'] },
  }),
  say(at('x-thread-ar', 'p4', 'في روا ما نحمّص قهوتك'), 'Any post of a thread can be shared without the others, so each one names Rawa or needs no name. None of them says «مثل ما قلنا فوق».', d(-11)),
  say(at('ig-reel', 's2-said', 'ضايل دقيقتين. اللي بيطلب هلأ بنحمّصله بكرا.'), 'Hala is from Amman and sounds like it. I wrote «باقي دقيقتين» first and Hala said it like somebody reading. On the screen we write in ours, and what Hala says stays Hala’s.', d(-16)),
  say(at('ig-reel', 's1-screen', 'الثلاثاء، 11:58'), 'No «اليوم» anywhere in it. It is true every Tuesday, so Reem can post it again.', d(-16)),
  say(at('ig-cupboard', 'on-picture', 'بدي أفتح الخزانة وألاقيها.'), 'Omar, can this be done? A cupboard seen from the inside. I do not know if a camera fits behind the bags.', d(-9), {
    asks: { of: 'Omar', by: 5, holds: ['ig-cupboard'] },
  }),

  // Accounts, answers, Dana
  say(at('profile', 'ig-after', 'ما نحمّصها إلا إذا طلبتها'), 'Two wordings for each account: one until the opening, one from that morning. Change all three or none, or one account says we are open and another says we are not.', d(-17)),
  say(at('replies', 'r-dear', 'وإذا ما يفرق معك، فما نستاهل الزيادة.'), 'Do not argue with somebody who thinks it is dear. Agree with the part that is true and leave them the choice.', d(-13)),
  say(at('replies', 'r-was-89', 'كانت، وارتفعت علينا كلفة الشحن.'), 'New since the price changed. Two ways to say each answer, so that ten people under one post are not told the same sentence ten times.', d(-8, '21:50')),
  say(at('replies', 'r-sick', 'سلامتك. أرسل لنا رقمك في الخاص، نتصل بك الحين.'), 'The three at the bottom are not for being clever. Who calls, and by when, is written under each.', d(-13)),
  say(at('dana', 'message', 'قوليها بكلامك، مو بكلامنا.'), 'A page and not a script. Dana once sent a script back with corrections in red.', d(-13)),
  say(at('dana-bag', 's1-said', 'هذا صوت كيسي آخر كل شهر.'), 'Dana’s own idea, and it is B, which we did not choose. It is better in her kitchen than it was on our page.', d(-9)),
  say(at('dana-morning', 's3-said', 'تجيك طازة كل يوم'), 'Two facts to mend and one word to leave. «نحمّصها كل أربعاء» is true; «تجنن» is hers and stays. She has to agree to the new line before she films.', d(-8, '14:00')),
]
