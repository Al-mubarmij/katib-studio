/** What Noura was sent, and what Noura went and read, before a line was written. The mess in them is the job's. */
import type { TutorialMaterial } from './shape'

const row = (...cells: readonly string[]): string => cells.join('\t')

export const MATERIALS: readonly TutorialMaterial[] = [
  {
    id: 'lina-email',
    title: 'Lina, the first email',
    kind: 'letter',
    sources: ['Lina, marketing at Rawa, by email, the night before the first call'],
    body: `Subject: Riyadh!! (and a few other things)

Hi Noura,

Sorry this is long, I am writing it between two meetings and then on the way to the airport, so take what you need and ask me the rest tomorrow on the call.

So, Riyadh is happening. We open on [[0 date en]], it is a Sunday, Tareq picked it and it is not moving. You know us from the Jordan site I think, home coffee by subscription, we have been doing it in Amman for four years. The short version is that nothing sits. People order during the week, we close the orders, Hala roasts what was ordered and it goes out. That is the whole business and honestly I do not think we have ever said it properly, the Jordan site says “premium specialty coffee experience” and I hate it, and also the photos are from the old packaging, which reminds me that Omar has the new bags and they are beautiful, there is a space on the front where the roasting date is written by hand. By hand! Hala insists.

The site. Sara is building a new one for Saudi and needs the words two weeks before. Sara says a week. It is two weeks. Arabic and English. Please do not translate one into the other, we did that last time and the Arabic read like the manual of a washing machine. And there are “some strings”, which are the buttons and the errors and so on, I do not know how many, Sara will tell you, maybe twenty?

The buyer is women 25 to 40, new to good coffee, who want something nice at home. That is from the agency we had last year. Tareq will tell you something else.

Emails: we have a waiting list, 2,300 people have left their email since the autumn and we have written to them exactly never. I am a little ashamed of that. I think four or five emails, you tell me. 1,480 of them left a phone number too and there is a tool that sends messages, it costs us per message, so short please.

Ads. Yusuf buys them and is very good and very direct. Last year in Jordan our best ad was «اشترك الآن ووفّر», everybody remembers it, it got the most clicks we ever had, so maybe something like it. Yusuf wants several ideas to test and not one, and will explain. Also wants the names of the files to make sense this time.

Social media, there is nothing in Saudi yet, no accounts, Reem will open them. Reem films, and can make a kettle look sad. Instagram and TikTok and X. X matters more in Riyadh than in Amman, everybody tells me. We need the first month and answers for what people will write, because last year in Amman somebody asked if the coffee was halal and we answered after nine days. Also there is a coffee creator in Riyadh, Dana, who said yes to four posts. She writes in her own voice and she is right to, so please do not send her a script, she sent one back once to a chocolate brand with corrections in red.

The box. The first box people get is two smaller bags and not one, so that they find out what they like. It needs a name, everybody here calls it “the starter box” / «صندوق البداية» and Omar says he will not print that. Not urgent. Actually it is urgent, the printer needs it seventeen days before we open.

Reviews: I am attaching all 214 from Jordan. Please read them and do not only read the nice ones. We had a bad summer with a courier who left bags in the sun, we changed couriers in September. Average is 4.1 which I am proud of, considering.

Price: Tareq is still deciding. I will have it for you on Thursday week, I promise. It will include delivery and the tax, I fought for that.

What I would like, if I may say what I would like, is for somebody in Riyadh to read one sentence and tell it to somebody else at work. That is all. I do not need them to know that we are passionate.

Things we cannot say: our lawyer reads everything once, in the second week before we open, for one hour, so please collect the claims in one place. The answer to “the best” will be no. The answer to “the best” is always no.

What else. Tareq will want the word «فاخرة» somewhere. I will deal with Tareq.

Oh and in Amman people say «زاكية» about coffee and I am told nobody says that in Riyadh, so please be careful, half of our reviews are «زاكية كتير».

Two rounds of changes, is that right? You write that the second round is included. And if we ask for more strings than twenty? Tell me now and not at the end.

Talk tomorrow, 11:00 your time, 11:00 my time, finally the same hour.

Lina

PS I nearly forgot, the majlis. Somebody in the office said to write something for guests, coffee for guests, because Saudi. I do not know. You know.

PPS Tareq just called to say he is sending you a voice note. I apologise in advance.`,
  },
  {
    id: 'lina-answers',
    title: 'Lina, answers to nine questions',
    kind: 'letter',
    sources: ['Lina, by email, two days after the first call'],
    body: `Your questions, in your order:

1. Who has the last word, you or Tareq?
Me on words. Tareq on the price. Hala on anything about coffee, and nobody argues with Hala.

2. The buyer. You say women 25 to 40, Tareq says the one with a machine at home.
I listened to his voice note again. He is right and the agency was guessing. Write for the buyer with a machine at home who is tired of supermarket coffee. Men and women, I do not care which.

3. How many cups in a box?
Ask Hala.

4. Which day do you roast, and how long until it is at a door in Riyadh?
Ask Hala. The courier is a new one and Saudi, we have a contract.

5. What happens if somebody does not like it?
Money back on the first box if they write to us within 14 days of getting it. They keep the coffee. We do it in Jordan and eleven people asked for it in four years.

6. How does somebody cancel?
From their own page, in one step. No call, no “are you sure you want to leave us”. I made Sara promise.

7. Can I use the names of people who wrote reviews?
Not unless they say yes. Tell me which ones and I will ask them.

8. Do you reach all of Riyadh?
Almost. Some districts are not covered in the first months. The checkout knows which ones, so please let it say so and do not write “all of Riyadh” anywhere.

9. Two rounds and forty strings, or two rounds and twenty?
Twenty. I will regret this.`,
  },
  {
    id: 'tareq-voice',
    title: 'Tareq, the voice note (4:12)',
    kind: 'audio',
    sources: ['Tareq, founder of Rawa, a voice note, typed out by Noura'],
    body: `0:00 مرحبا نورا، كيفك. أنا بالسيارة فسامحيني عالصوت. لينا قالتلي بعتتلك إيميل، وأنا بعرف إيميلات لينا، فقلت أحكيلك إياها أنا.
0:21 شوفي، إحنا بلشنا من مطبخ بيت أهلي. مش عم بحكيها عشان القصة، عم بحكيها لأنه وقتها كنت أحمّص عالطلب لأنه ما معي أشتري كمية. يعني الفكرة إجت من الفلس، مش من الفلسفة.
0:48 وبعدين كبرنا، وصار الكل يقلي حمّص كمية وخزّن، أرخص إلك. وهي أرخص. بس القهوة بتبطل هي.
1:15 فلليوم، ما بنحمّص إلا اللي انطلب. هاي هي. إذا بدك تكتبي جملة وحدة اكتبي هاي.
1:40 الرياض مش ناقصها قهوة، بعرف. فيها محامص أحسن من عمّان بصراحة. بس اللي بيشتري من المحمصة بيروح عليها، وإحنا بنروح عليه.
2:12 لينا رح تقلك بنات صغار وأول مرة بيجربوا القهوة. لا. هاي الدراسة عملها واحد ما بيشرب قهوة.
2:50 زبوننا اللي عنده مكنة بالبيت وزهق من قهوة السوبرماركت. دافع ألفين تلاتة بالمكنة، وبيحط فيها قهوة إلها ست شهور عالرف. هاد هو. بتلاقيه بكل عيلة.
3:20 وبدي كلمة فاخرة. مش ضروري كتير، بس بدي أشوفها.
3:41 السعر لسا بفكر فيه. بدي ياه يغطي الشحن وما يخوّف حدا. تسعين، أقل شوي، بنشوف.
4:02 يلا، سلميلي عالرياض. إذا في إشي احكيني، بس أنا بنسى، فاحكي لينا.`,
  },
  {
    id: 'hala-call',
    title: 'Hala, notes from a 25-minute call',
    kind: 'interview',
    sources: ['Hala, head roaster at Rawa, on the phone. Noura’s notes, read back to Hala at the end', 'Hala again, twelve days before the opening: one line corrected'],
    body: `How a week goes, in Hala’s words:
Orders close on Tuesday at 12 noon, Riyadh time. Not one minute after, because at one the green beans are weighed.
We roast on Wednesday. All of it, everything that was ordered since the last Tuesday, and nothing else.
Thursday it is packed and leaves Amman. It reaches Riyadh on Sunday.
An order that comes after Tuesday noon waits for the next Wednesday.

Why Sunday is not late:
Coffee needs about four days to rest after the roaster. If you drink it on the day it is roasted it tastes of smoke and air. So do not write “drink it the same day”. The road from Amman is not a problem we hide. It is the rest it needs anyway.

What is in a box:
500 g. Hala counts 16 to 17 g for a cup, so about 30 cups.
The first box is two coffees, 250 g each. One is from Ethiopia, light on the tongue, a little like tea with lemon. The second coffee is from Colombia, closer to chocolate, the one for milk. (I first wrote Yemen here. Hala, reading the page: “It is from Colombia. Did I say Yemen?” No.)
Whole or ground. If ground, Hala needs to know for which machine.

What never to write:
“Don’t say fresh from the farm. The green beans are months old when I get them, and that is normal, green beans keep. What does not keep is roasted coffee. Say roasted. Never say fresh.”

Saudi coffee:
“No. It is too dark for it. Whoever tries it will be angry with me and they will be right.” A light roast for dallah comes later, no date.

A thing she said at the end, about nothing:
«المحمصة وهي باردة أكتر إشي بحبه. بعرف إنه لسا ما في ولا حبة محمّصة لحدا ما طلبها».`,
  },
  {
    id: 'reviews',
    title: 'Reviews from Jordan, 18 of the 214',
    kind: 'dataset',
    sources: ['Rawa’s Jordan site, exported by Lina. Noura read all 214 and sorted them by what the person talks about, not by stars', '126 with five stars, 41 with four, 16 with three, 12 with two, 19 with one: 4.1 on average'],
    sheet: true,
    body: [
      row('No.', 'Stars', 'Month', 'Talks about', 'What they wrote'),
      row('7', '5', 'October', 'Freshness', 'فتحت الكيس والبيت كله صار ريحته قهوة. أول مرة أقرأ تاريخ التحميص على كيس وأصدقه.'),
      row('12', '4', 'August', 'Late', 'القهوة بتجنن بس وصلت بعد 9 أيام والكيس مفتوح، شو الفايدة؟'),
      row('19', '5', 'November', 'Freshness', 'زاكية كتير، وبتعرف من الريحة إنها مش من السوبرماركت.'),
      row('23', '1', 'July', 'Late', 'أسبوعين وما وصل إشي. وبالآخر وصل مشمّس. رجعولي مصاري بس الصبح راح.'),
      row('31', '5', 'December', 'Not running out', 'صرلي سنة ما خلصت القهوة عندي ولا مرة، ونسيت شو يعني أنزل أشتري قهوة.'),
      row('44', '4', 'September', 'Supermarket', 'I stopped buying coffee at the supermarket, and the only thing I would fix is the delivery, which was two days late.'),
      row('52', '2', 'August', 'Late', 'Good coffee, terrible summer. The bag was hot when I opened the door.'),
      row('58', '5', 'January', 'Freshness', 'The date on the bag was last Wednesday. I have never seen last Wednesday on a bag of coffee.'),
      row('66', '3', 'October', 'Taste', 'حامضة عليّ شوي. اللي للحليب أحسن.'),
      row('79', '5', 'February', 'The machine', 'دفعت دم قلبي بالمكنة وطلعت المشكلة بالقهوة.'),
      row('88', '1', 'July', 'Late', 'ما بهمني قديش زاكية إذا بتوصل بعد أسبوع. ألغيت.'),
      row('97', '5', 'March', 'Cancelling', 'وقفت الاشتراك شهرين لما سافرت ورجعته بكبسة. ما حدا اتصل يسألني ليش.'),
      row('110', '4', 'May', 'Not running out', 'It turns up the day before I need it. I do not know how they know. They do not, I just order once a month.'),
      row('126', '2', 'June', 'Ground', 'طلبتها مطحونة للموكا وإجت ناعمة كتير. لازم تسألوا لأي مكنة.'),
      row('143', '5', 'November', 'Freshness', 'بطلت أحط سكر. لحالي هيك.'),
      row('158', '3', 'April', 'Price', 'منيحة، بس في محمصة تحت بيتي بنفس السعر.'),
      row('171', '5', 'October', 'Two coffees', 'حبيت إنهم بعتوا نوعين أول مرة. اللي ما حبيته أنا أخذته أختي.'),
      row('203', '1', 'August', 'Late', 'رابع مرة بحكي معكم وما حدا رد. القهوة ما إلها ذنب بس أنا خلص.'),
    ].join('\n'),
  },
  {
    id: 'maha-call',
    title: 'Maha, a customer, part of the call',
    kind: 'interview',
    sources: ['Maha, in Amman, buys every month since the second year. A call of 31 minutes; Maha said yes to the use of these words and of the first name'],
    body: `11:05 — كيف بلشتي معهم؟
11:09 مها: جوزي جاب مكنة. كبيرة، بتاخد نص المطبخ. وأول شهر كنا نشتري قهوة من أي مكان، وكانت تطلع... ماي. ماي بنية.
11:31 — وبعدين؟
11:34 مها: أختي قالتلي. ما في قصة.
13:52 — طيب شو أكتر إشي بيهمك بالقهوة؟ الطعم، السعر؟
14:02 مها: لأ. اسمعي، أنا عندي تلات ولاد ودوام. القهوة مش هواية.
14:20 مها: أنا ما بدي أفكر فيها. بدي أفتح الخزانة وألاقيها.
14:31 — وبتلاقيها؟
14:33 مها: بلاقيها.
16:10 — بتعرفي إنهم ما بيحمّصوها إلا بعد ما تطلبي؟
16:15 مها: لأ والله؟ يعني اللي عندي محمّصة عشاني؟ (بتضحك) طب ليش ما حكوا هيك من الأول.`,
  },
  {
    id: 'last-ads',
    title: 'Last year’s ads in Jordan, 9 of the 26',
    kind: 'dataset',
    sources: ['Rawa’s ad account, last year, Jordan. Exported by Yusuf'],
    sheet: true,
    body: [
      row('Ad', 'Words on it', 'Clicks in 100', 'New subscribers', 'Dinars for each'),
      row('J-01', 'اشترك الآن ووفّر', '3.1', '58', '6.40'),
      row('J-04', 'خلصت قهوتك؟', '1.9', '97', '3.80'),
      row('J-05', 'قهوة مختصة إلى باب بيتك', '1.2', '31', '7.10'),
      row('J-09', 'تجربة قهوة فاخرة', '0.8', '9', '14.50'),
      row('J-11', 'Coffee, on time', '1.4', '26', '6.90'),
      row('J-14', 'أول شهر علينا', '2.8', '64', '9.20'),
      row('J-17', 'المكنة منيحة. القهوة لأ.', '1.7', '41', '4.60'),
      row('J-20', 'Premium beans, premium mornings', '0.6', '4', '21.00'),
      row('J-23', 'محمّصة يوم الأربعاء', '1.5', '52', '4.10'),
    ].join('\n'),
  },
  {
    id: 'lawyer',
    title: 'The lawyer, eleven claims',
    kind: 'letter',
    sources: ['Rawa’s lawyer, one hour, eleven days before the opening'],
    body: `Read once, as agreed. Your numbers.

1. “We roast it on Wednesday” / «نحمّصها الأربعاء». Yes, where the page also says that the order must come before Tuesday noon. Without “always”, without «دائمًا». One week you will roast on a Thursday.
2. “Roasted this week” / «محمّصة هذا الأسبوع». Only with the same condition beside it, and true on the day it is read. After Tuesday noon it is false until the next Tuesday. I would not print it.
3. “It reaches you on Sunday” / «تصلك الأحد». Yes, in Riyadh. Say Riyadh.
4. The price. Say that the tax is in it, on the same screen as the number and not in a footnote. Say what the delivery costs, or that it is included.
5. “Cancel in one step” / «بخطوة واحدة». Yes, if it takes one step. I tried it on Sara’s page. It takes one step.
6. “The best coffee in Riyadh”, «أفضل قهوة في الرياض», and “the freshest”, «أطزج قهوة في الرياض». No. You would have to prove it against every roaster in the city.
7. “4.1 out of 5” / «4.1 من 5». Yes, with where it comes from beside it: 214 customers in Jordan. Not “our customers”. You have none in Saudi Arabia yet.
8. The words of Rana from Amman, “I stopped buying coffee at the supermarket”. The review goes on after that: the same sentence says the delivery was late. A half is allowed if what is left out does not turn it around, and it does not. I need Rana’s yes in writing, for the name, the words and the Arabic of them.
9. Maha’s words and first name. I have the recording of the yes. Yes.
10. The money back. Say how many days and from when. Fourteen, from the day the first box arrives.
11. “Under 4 riyals a cup”. Show me the sum. A price in the headline of an ad has to be the price somebody pays.

And one you did not ask about. The creator’s posts have to say that they are an advertisement, where the reader sees it before the fold, in the language of the post: «إعلان».`,
  },
  {
    id: 'rana-yes',
    title: 'Rana’s yes, in writing',
    kind: 'letter',
    sources: ['Rana, in Amman, by email to Lina, seventeen days before the opening'],
    body: `Hi Lina,

Yes, you can use my review in Saudi Arabia, with my first name and “Amman”. The sentence about the supermarket is fine on its own, I meant it, and the delivery has been on time since. The Arabic you sent is fine too: «ما عدت أشتري القهوة من السوبرماركت».

If I change my mind I will tell you.

Rana`,
  },
]
