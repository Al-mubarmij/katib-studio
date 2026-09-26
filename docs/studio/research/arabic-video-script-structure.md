# How Arabic video creators and their writers divide a script, and what they call each part

**Provenance:** Claude Opus 5.5 (`claude-opus-5-5`) · subagent · 2026-09-26

Repo not changed. This file only. Written as the pass goes.

## 0. Scope, and the owner's correction

The first brief asked for four source families: classical rhetoric (براعة الاستهلال، حسن
التخلص، حسن الختام), the khutba, Arabic journalism and broadcast writing, and Arabic
creators. Mid-pass, the owner ruled on the first three: "no not these you mentioned theyre
not applicable".

**Set aside by the owner, 2026-09-26:** classical rhetoric, the khutba, and journalism or
broadcast structures (التقرير التلفزيوني، الهرم المقلوب، المقدمة والمتن والخاتمة as taught
in media faculties). Nothing had been read or written for them when the ruling came. They
are not in this file.

The question now: how do Arabic video creators and the people who write for them, today,
think of and name the parts of a video script? Sources in scope: Arabic YouTube and podcast
creators and their writing teams (interviews, "how we write" videos, courses, workshops);
Arabic content agencies' script templates and briefs; job posts for Arabic scriptwriters
(كاتب محتوى / كاتب سكريبت); Arabic courses on writing for YouTube, TikTok and Reels.

## 1. What the corpus already holds (not repeated, only pointed at)

- `docs/studio/research/arabic-section-role-words.md` (2026-09-05): Hook is live as
  الخطاف and الهوك, interchangeably; CTA is دعوة لاتخاذ إجراء (HBR Arabic, TikTok Ads);
  Section is القسم; Context and Payoff beat have no settled word (السياق / المشكلة / الحل
  seen descriptively); Sponsor read has no segment noun; Cold open none; Turn is نقطة
  التحول from a drama textbook.
- The earlier pass in this scratchpad, `arabic-words-found.md` (2026-09-26): a third guide
  calls the context beat الإعداد وعرض القيمة; podcasts announce a sponsor with the sentence
  «هذه الحلقة برعاية …», not a noun; «كلمة من رعاتنا» was a search-summary fabrication.
- `packages/packs/src/deliverablesVocab.ts` ships جملة الجذب for a Short's hook-line column.
- `docs/studio/reference/podcast-grounding-work-2026-09-25.md` §X: Thmanyah's teams call
  show prep إعداد (the person مُعِدّ), an interview plan محاور, and a story podcast's core
  النص.

Both earlier passes asked "what is the Arabic for Hook, for Context …", one English word at
a time. That is the translation the owner rejected. This pass asks the other way round:
how do the Arabic sources themselves cut a video into parts, and what do they call them?

## 2. The studio's roles, and the job each does (what the features read)

Read from `packages/packs/src/formats.ts` (2026-09-26):

- **Video script** seeds `hook` (max 1; "Earn the next 30 seconds."), `context`, `payoff`,
  `cta` (max 1). Offers but does not seed `section` ("An ordinary part of the script.") and
  `sponsor` ("A paid read. Say it in the video itself, not only in the description.").
- **Short** seeds `cold-open` (max 1; "Earn the scroll in the first second."), `turn`,
  `cta` (max 1).

(The written formats, newsletter, thread, article, campaign, are not spoken pieces and are
out of this pass's scope.)

## 3. Findings, as they land

### F1. The Da7ee7 (الدحيح) writing team: المقدمة، الأجزاء، مراحل الحلقة، ختام الحلقة، and a sketch in the opening

The largest Arabic science-and-history YouTube show describes its script in plain Arabic
nouns, no English loanwords, in three press reports of its own workshops.

- The editor-in-chief's job, as the team described it at the Sharjah "1 Billion Followers
  Summit" workshop: arranging «الأجزاء», choosing «المقدمة» and «فكرة ختام الحلقة», and
  arranging «مراحل الحلقة», then adding the comedy. Quote: «ترتيب الأجزاء واختيار المقدمة
  وفكرة ختام الحلقة بجزء معين من المحتوى». Speakers: أحمد راغب، عبدالرحمن جاويش، أحمد
  جمال سعدالدين، سميرة حمزة. Source: 22ale3lami.net, «فريق عمل الدحيح يكشف كواليس إنتاج
  البرنامج لجمهور قمة المليار متابع», 2024-01-11, fetched 2026-09-26
  (https://22ale3lami.net/اقتصاد-وشركات/2024/01/11/فريق-عمل-الدحيح-يكشف-كواليس-إنتاج-الب/).
  The same article: the process starts from the question «ما الذي نريد أن نقوله؟», and
  «النص الجيد هو المهم، لأن المراحل التالية ستقوم بتحسينه».
- Read closely, the sentence says the ending is chosen as an *idea* tied to a *part of the
  content* («فكرة ختام الحلقة بجزء معين من المحتوى»): the close is picked from the material,
  not written as a separate ask.
- The opening carries a fixed comic element: «الفقرات التمثيلية "الإسكتش" التي يؤدي فيها
  أحمد الغندور مشهداً فكاهياً في مقدمة كل حلقة». Speakers: د. أحمد رجب (رئيس تحرير المحتوى),
  د. أحمد جمال سعد الدين (المحرر والمدقق العلمي). A named «كاتب خاص» (عبد الرحمن جاويش)
  writes the comedy. Source: sharjah24.ae/ar/Articles/2022/11/09/a23, 2022-11-10 (Sharjah
  International Book Fair workshop), fetched 2026-09-26. Note «الإسكتش» is itself a
  borrowed English word (sketch), used in quotation marks.
- The process stages the same press gives: «اختيار الفكرة، وكتابة مسودتها الأولى» then
  «عملية البحث الدقيقة في المصادر» (sharjah24, above); «مرحلة إعداد المحتوى النهائي»
  (albayan.ae/amp/uae/news/2024-01-11-1.4798597, 2024-01-11, fetched 2026-09-26).
- Team size and dictation: the script is written by 10 to 15 people and the host does not
  read it on camera, someone dictates it to him: «أنا مش بقرأ النص أنا حد بيمليني» (Egyptian
  colloquial). He calls it both «النص» and «الاسكربت» in the same interview. Source:
  e3lam.com/708581, 2026-01-13, fetched 2026-09-26.
- What the Da7ee7 sources do NOT give: any named hook, any promise-to-the-viewer part, any
  call-to-action part. Their parts are an opening (المقدمة), parts or stages in between
  (الأجزاء / مراحل الحلقة), and a close (ختام الحلقة).

### F2. Arabic how-to guides for YouTube scripts: three shapes, all plain Arabic nouns

Each guide fetched 2026-09-26. Quotes are the page's own Arabic.

**Shape A, problem and solution: المقدمة ← مناقشة المشكلة ← الحل.**
- Khamsat blog (the largest Arabic freelance marketplace's own blog), أمل أحمد, December
  2021, https://blog.khamsat.com/video-script-writing/. Headings include «اعتنِ بالمقدمة»:
  «المقدمة الجذابة تضمن لك بقاء المشاهد متقد الذهن طوال الفيديو»; then «مناقشة المشكلة»
  («اعرض المشكلة وناقشها من جميع الجوانب»); then «الحل» («حان الوقت لوضع الحل، ويجب أن
  يكون مختصرًا وواضحًا»). No closing part is named; no English loanword in the part names.
- Net3alem, محمد علي, 2023-05-29, https://net3alem.net/writing-youtube-video-script/:
  the same three, «المقدمة» («يجب الاعتناء بها وتقديمها بشكل شيق وجاذب للانتباه»),
  «مناقشة المشكلة», «عرض حل المشكلة». Page wording reached through a fetch summary; the
  part names are the page's.
- This is where the corpus's earlier "المشكلة / الحل" came from. It is one genre (a
  how-to or advice video), not every video.

**Shape B, four parts: الافتتاحية، التمهيد، الموضوع، الختام.**
- Wondershare Filmora's Arabic site, 2024-06-24,
  https://filmora.wondershare.ae/youtube/how-to-write-a-script-for-a-youtube-video.html:
  «قسّم النص إلى أربعة أجزاء: الافتتاحية ، التمهيد ، الموضوع ، والختام». Per the fetch:
  الافتتاحية asks a simple question; التمهيد tells viewers «بما يجب أن يتوقعوه من
  الفيديو»; الموضوع holds the main content; الختام gives social links and a teaser for the
  next video. Caution: a multinational vendor's Arabic site, very likely localised from
  English. The current English page (filmora.wondershare.com, same path, fetched
  2026-09-26) no longer carries the list, so the translation could not be proved or
  ruled out.
- What is useful here: Arabic separates the *opening* (الافتتاحية) from the *lead-in that
  tells the viewer what to expect* (التمهيد). That second part is the job the English
  "promise" or "context" does.

**Shape C, the school essay's three: المقدمة، الموضوع (الرئيسي)، الخاتمة, plus a CTA phrase.**
- Awamir Al-Shabakah IT (aait.sa, a Saudi agency), undated,
  https://aait.sa/كتابة-سكربت-فيديو-يوتيوب/: «فقم بالبدء بمقدمة الفيديو والموضوع الذي
  ستطرق إليه خلال الفيديو بالإضافة إلى خاتمته». The ask is its own item, named
  «عبارات التحفيز على اتخاذ إجراء معين», described as «بمثابة الكرة التي تمررها لجمهور»,
  with the example «اشترك في القناة الآن، أو اشترٍ المنتج». So the CTA is a kind of
  *sentence* (عبارات) placed in the script, not a named *part*.

### F3. Job posts on Mostaql (مستقل): what channel owners ask a script writer for, in their own words

Mostaql is the largest Arabic freelance marketplace; a project post is the client's own
text. Fetched 2026-09-26.

- **Egyptian-colloquial channel**, «كاتب مبدع لنصوص فيديوهات يوتيوب», posted about a year
  before 2026-09-26, https://mostaql.com/project/1022606: the client supplies sources and the
  order of information and asks for «كتابة افتتاحية جذابة» and «اضافة الانتقالات داخل كل
  جزء من اجزاء النص» and «الخاتمة». Four native words for the parts and their joins:
  **افتتاحية** (the opening), **أجزاء النص** (the script's parts), **الانتقالات** (the
  transitions), **الخاتمة** (the close). No English word.
- **True-crime and heist channel**, «كاتب سكريبتات لقناة يوتيوب – قصص جرائم وسرقات وشخصيات
  وأحداث مهمة», posted about 24 days before 2026-09-26, 25 to 30 minute episodes, about
  3,000 words, «Simple Syrian dialect» per the post, https://mostaql.com/project/1273872.
  The client's list: «كتابة Hook قوي جداً في بداية الحلقة يجذب المشاهد» (the English word
  in Latin letters); «المحافظة على التشويق طوال السكريبت وعدم كشف كل شيء من البداية»;
  «الانتقال بين الأحداث والفقرات بسلاسة»; «كتابة النص بطريقة مناسبة للإلقاء أمام الكاميرا».
  So here the opening is borrowed (Hook), while the middle is native: **الفقرات** (the
  segments), **الأحداث** (the events), **التشويق** held throughout (suspense), and **عدم
  كشف كل شيء من البداية** (the withholding that a payoff later releases).
- **Business-history documentary**, 8 minutes, https://mostaql.com/project/1277947, posted
  about 9 days before 2026-09-26: «كتابة قصة تاريخية مالية مشوقة بأسلوب الـ Storytelling».
  Asks for a story, borrows "Storytelling" and "Voice Over"; names no parts.
- **«غموض و حقائق» channel**, posted about four years before 2026-09-26,
  https://mostaql.com/project/560087, Gulf-leaning colloquial («محتاجين كاتب سكريبت بشكل
  يومي»): names the team, «كاتب سكريبت، آداء صوتي،و مختص SEO»; names no parts.

### F4. A Saudi agency's podcast-script guide names a sponsor part: «رسالة الراعي»

- aait.sa (أوامر الشبكة, Saudi), «كيفية كتابة سكريبت بودكاست| دليل كامل وأمثلة واقعية»,
  undated, https://aait.sa/كيفية-كتابة-سكريبت-بودكاست/, fetched 2026-09-26. Its parts, in
  order: «كتابة مقدمة البودكاست»; «كتابة سكريبت بودكاست للمحتوى الرئيسي»; **«كتابة رسالة
  الراعي»**; «الخاتمة». Quotes: the intro «تعتبر اللحظة التي تتيح لك أن تبدأ بترك انطباعك
  الأول»; the sponsor part «في هذا الجزء من البودكاست سيتعين عليك التعاون مع بعض الرعاة»,
  and the writer should keep «رسالة الراعي متوافقة مع المحتوى الذي تقدمه». The close holds
  the episode's main points and «الإشارة على ما سيأتي في الحلقات القادمة».
- The intro's first element is written «الخطاح (Hook)» as the fetch returned it, most likely
  the page's typo for الخطاف; the English word sits beside it in brackets. Transitions are
  «عبارات وصوتيات تعمل على تسهيل انتقال المضيف بين الأقسام».
- Caution: the same agency wrote the YouTube guide in F2; the four-part order (intro, main
  content, sponsor message, outro) matches English podcast-script guides closely, so this
  may be adapted from English. It is still the only Arabic source this pass found that
  gives the sponsor segment a name as a *part* rather than a sentence.

### F5. A UAE agency's YouTube guide: البداية (with a هوك)، المحتوى، النهاية, and calls to act placed through the video

- RaiseHub (رايزهب, UAE), «كتابة محتوى يوتيوب: أسرار النجاح التي يخفيها صناع المحتوى
  المحترفون», 2025-12-24, https://raisehub.ae/blog/كتابة-محتوى-يوتيوب/, fetched
  2026-09-26. The service line: a script «مع هوك قوي للبداية ومحتوى قيم ونهاية تحفز على
  التفاعل». So three parts, **البداية، المحتوى، النهاية**, and the hook
  (borrowed, in Arabic letters, «هوك») is a thing *inside* the beginning, not the name of the
  beginning.
- On the ask: «كتابة دعوة ذكية للتفاعل أو الاشتراك في القناة»; and «كتابة دعوات واضحة
  للإجراء في نقاط استراتيجية خلال الفيديو، ليس فقط في النهاية». The call is a *sentence
  that can recur*, not only a closing part. (The studio's CTA is one section, max 1.)
- A named mistake: «البدء بمقدمة ضعيف ومملة» (the page's grammar), so المقدمة is the
  everyday word for the start.

### F6. A client's brief for "an episode like الدحيح": محاور الحلقة، مشهد تمثيلي في البداية، مقدمة وخاتمة، and a starting question that branches

- Mostaql project «كتابة حلقة مشابه لحلقات برنامج الدحيح», posted about six years before
  2026-09-26 (so about 2020), https://mostaql.com/project/188407, fetched 2026-09-26. An
  agent writing for a channel, 11 minutes, about 1,800 words. The brief's own heading is
  **«محاور الحلقة»** (the episode's axes), and under it:
  - «تدعيم الموضوع بمشهد تمثيلي في البداية» (an acted scene at the start);
  - «ان تكون هناك مقدمة وخاتمة مشوقه»;
  - the method: «ان ننطلق من هذا السؤال الغريب الى تفرعات اخرى مثيرة للاعجاب»;
  - and again: «الاهم ان تبدأ من نقطه - كيف يحلم الاعمى - وتصل لنقاط اخرى».
- So the Da7ee7 shape as an outside client reads it: an **acted scene at the start**
  (مشهد تمثيلي), an **opening** (مقدمة) that poses a **strange question** (السؤال الغريب),
  **branches** out from it (تفرعات / نقاط أخرى), and a **close** (خاتمة). All plain Arabic.
- «محاور» is the same word Thmanyah's teams use for an interview plan (podcast grounding
  §X2). Here it means the list of what the episode must contain, not the parts in order.

### F7. Khamsat sellers name the whole thing, not its parts

- Khamsat's «كتابة سيناريو فيديو» category, https://khamsat.com/writing/video-script,
  fetched 2026-09-26: 19 service titles read. Sellers write «سيناريو» and «سكريبت»
  side by side («كتابة سيناريو (سكريبت) إعلاني»), «اسكريبت», «سكربت»; one sells Saudi
  dialect («بلهجة سعودية»). No title names a part (no هوك، مقدمة، خاتمة). Evidence only
  that the artifact's name is split by register, as the corpus already holds.

### F8. Two working creators: one borrows «الإنترو», one names no parts at all

- **Kafiil seller Anas Sheboo**, Egyptian colloquial, service «كتابة سكريبت حلقتين يوتيوب
  أيا يكن نوع المحتوى الخاص بك», undated, https://kafiil.com/service/156294, fetched
  2026-09-26: «المقدمة ( الإنترو ) + موضوع الحلقة + الخاتمة». The Arabic word first, the
  borrowed English word (Intro, in Arabic letters) as its gloss. Also «الريسيرش» for research.
- **هادي الأحمد** (a Syrian Arabic tech creator), «كيفية إنشاء سكريبت لفيديوهات اليوتيوب
  بالخطوات للمبتدئين», 2022-07-05, https://hadealahmad.com/answers/video-scripting/,
  fetched 2026-09-26. Five steps of *process* (نقاش فكرة السكريبت، اختيار الفكرة، المسودة
  الأولية، السكريبت – النص والإخراج، التسجيل والتحرير) and no named *part* of the video at
  all; direction notes go in comments, brackets or a list at the end; keeps B-roll in
  English. A negative result worth keeping: a practising creator can describe his whole
  method without dividing the video into named sections.

### F9. What a native production team actually names its parts: Thmanyah's «فنجان» chapter list

The strongest evidence of use, because it is what an Arabic production team typed, not
advice. The feed of «فنجان مع عبدالرحمن أبومالح» (Thmanyah, Riyadh, a long interview show
on YouTube and audio) was downloaded and every Podlove chapter title counted, 2026-09-26.
Feed: https://files.hosting.thmanyah.com/podcasts/89/1713955813943-768/rss-feed.rss (the
corpus's podcast grounding already reads its other fields).

- 2,506 chapter titles in 209 episodes that carry chapters (2019 to 2026).
- **The only role word that recurs is «البداية»** (the beginning): the first chapter of 63
  episodes, almost all 2024 to 2026 (2024: 35, 2025: 17, 2026: 7).
- **The only other recurring part is «ما بعد الحلقة: …»** (after the episode), 65 chapter
  titles begin with it (2023: 19, 2024: 29, 2025: 13, 2026: 4), at the end, a segment after the
  main talk, titled by its topic, for example «ما بعد الحلقة: علاقته بالشعر».
- **Every other chapter is titled by its content**, as a headline or a question: «كيف
  اندثرت اللغة العربية من إيران؟», «ثورة العباسيين على الدولة الأموية». No chapter is
  named by its job: 0 for مقدمة/المقدمة, 0 for الخاتمة/الختام/النهاية, 0 for any sponsor
  word (الراعي، برعاية، إعلان as a segment).
- **The sponsor is carried in the notes as a sentence**, not as a chapter: «هذه الحلقة برعاية
  كاريدج، أحد أهم التطبيقات الإحترافية …», 8 times. This matches the earlier pass's podcast
  finding («هذه الحلقة برعاية …»).
- What this says about structure: a real Arabic team names the **start** by its position
  (البداية), names an **extra after the main piece** by its position (ما بعد الحلقة), and
  names everything between by **what it says**. The job-names English practice gives the
  middle (Context, Payoff beat) do not appear.

### F10. The same count across all 28 Thmanyah shows: «البداية» 690 times, «المقدمة» 4, and named recurring «فقرة»

To test whether F9 is one host's habit: the 28 feeds Apple's search lists under Thmanyah
(iTunes Search API, term «ثمانية», country sa, 2026-09-26) were downloaded and every
chapter title read. 13,736 chapter titles. Shows without chapters (the scripted narrative
series احتيال، أشياء غيرتنا، الصفحة الأخيرة، آدم، امشِ مع، رابط تشعبي، أصوات، الشركة)
contribute nothing, so this is evidence about conversation and panel shows, not about
fully scripted documentary.

- **«البداية» is a chapter's whole title 690 times, 686 of them the first chapter**, across 15 shows (سقراط 65،
  مرتدة 163، الفجر 90، جادي 71، سوالف بزنس 56، وش كنّا نقول؟ 45، درجة أولى 39، أرباح 32،
  ذا قال 22، النشرة السينمائية 18، الكاجولز 14 …). **«المقدمة» 4 times and «مقدمة» 2.**
  The team's word for the opening part is the beginning (البداية), by position, not the
  introduction (المقدمة).
- **How long «البداية» runs:** measured from its start to the next chapter's start in 594
  episodes: median 107 seconds; 10th percentile 50 seconds; 90th percentile 235 seconds.
  So «البداية» covers the first one to four minutes, the stretch before the first topic.
- **«ما بعد الحلقة»** begins 74 chapter titles across the feeds (65 of them in فنجان, a few
  in مربّع). A part after the main episode, titled by its topic.
- **Recurring named segments are «فقرة …»**: «فقرة خدمة العملاء» (5, in وش كنّا نقول؟),
  «فقرة المعاون: …», «فقرة خروج مغلوب: …», «فقرة «شارك تنك»», «فقرة الأخبار», «فقرة على
  السبورة لتحليل المباراة». A فقرة here is a named, repeatable segment of a show, the way
  English says "segment".
- **The close, when named, is by what closes it**: the poetry show «ذا قال» ends «قصائد
  الختام», «الختام بقصيدتين», «قصيدة ختامية: …». One «النهاية» (وش كنّا نقول؟). No show uses
  «الخاتمة» as a chapter.
- **No chapter anywhere is a sponsor segment.** Across 13,736 titles, every «إعلان» hit is
  topic content («تسعير إعلانات المشاهير», «إعلان مجلس السلام في غزة»); none is the read.
- The same count for the other candidate part words (a title equal to the word, or
  starting with it): «التمهيد» 0, «الافتتاحية» 0, «الذروة» 0, «هوك»/«الهوك» 0, «الخطاف» 0,
  «دعوة» 0, «الخلاصة» 0, «الخاتمة» 0. «السياق» appears twice, both as topic content
  («السياق التاريخي لمؤسسة الري»). «الختام» 3, all in the closing sense, one of them
  «الختام بسؤال "من أفضل لاعب في الدوري؟"» (a close that ends on a question).

### F11. Scripted Arabic YouTube channels: no chapters to read, and the sponsor and the ask as fixed sentences

The 15 most recent videos of each of seven channels were read from YouTube (channel RSS,
then each watch page's description), 2026-09-26: الدحيح (UCqW7G8SmyeEeQYzLOk5tdSg),
المخبر الاقتصادي (UC4kRorAXuIkyIX6vwXKaLWg), أخضر (UCtUor2SqesPS3b_SMFtLT_w), Ahmed Abou
Zeid (UCTmL9LNwynm1MuQBQNOTbDw), الحكواتي الرقمي (UC-GdaXIiV4FGkQEBrxcsp3A), ميدان التاريخ
(UCQ5Me26xLgI7l42ebJii7kQ), صندوق المعرفة (UCHYed9YoCB4NtPcT8er8b0w), plus إذاعة ثمانية
(UCwjLh640nGXSGa9iHRS31ag). (AJ+ عربي was fetched and set aside: journalism, per the ruling.)

- **Chapters: almost none.** The scripted channels (الدحيح، المخبر الاقتصادي، أخضر، أحمد أبو
  زيد، الحكواتي الرقمي، ميدان التاريخ) carry **0** chapter lists in 90 recent videos. So
  YouTube chapters give no evidence of how scripted Arabic channels name their parts.
  صندوق المعرفة has one list (a quiz video): «المقدمة», three levels, «سؤال الجمهور»,
  «النتائج والخاتمة». إذاعة ثمانية has one, opening «البداية» (as in F10).
- **The sponsor, as a fixed sentence** in the description:
  - أخضر, «البوصلة مع عبدالله العلاوي», videos VM0GZ8j2rA4 (2026-09-22), VhVX0UY1zag
    (2026-09-15), NxctAQGCnRI (2026-09-08): «هذه الحلقة من برنامج البوصلة مع عبدالله العلاوي
    تأتيكم برعاية منصة تمكين».
  - المخبر الاقتصادي, eight videos 2026-07 to 2026-09 (e.g. oJgLysEt_vY, 2026-09-17): a
    contact line «للرعاية ودعم القناة», so the channel's own word for a sponsorship deal
    is **الرعاية**.
  - With F9's Thmanyah «هذه الحلقة برعاية كاريدج» and the earlier pass's five podcasts, the
    sponsor is named by the sentence **«… برعاية …»**, and the arrangement by **الرعاية**.
    No channel names the spoken segment as a part.
- **The ask, as a fixed sentence**, and it is a reminder, not a command. Examples:
  ميدان التاريخ «لا تنسوا الإعجاب بالفيديو والاشتراك في قناة ميدان التاريخ» (4 videos);
  صندوق المعرفة «لا تنسَ الإعجاب بالفيديو 👍، الاشتراك في القناة 🔔، وترك تعليقك» and
  «وفعل جرس التنبيهات»; أخضر «للاشتراك فى القناة والمزيد من الفيديوهات اضغط هنا». The
  recurring opener is **«لا تنسَ / لا تنسوا …»** (don't forget). These are description
  lines, not script text; they show the formula, not where it sits in the spoken piece.

### F12. Short-form (Reels, TikTok): the borrowed «الهوك» leads, and one agency's three parts are «مقدمة، فكرة، ختام»

- Engaz Media (وكالة إنجاز ميديا, Egypt), «كيفية صناعة ريلز فيسبوك تجذب آلاف المشاهدات
  لنشاطك التجاري؟», 2025, https://engazmedia.com/صناعة-ريلز-فيسبوك-تجذب-آلاف-المشاهدات,
  fetched 2026-09-26: **«قسّم السكريبت إلى 3 أجزاء: مقدمة، فكرة، ختام»**. The middle part
  is **الفكرة** (the idea), not "content" or "body". Around it the page also lists الهوك
  (Hook), «ابدأ بسؤال مثير أو استفزازي»; النص الأساسي; الخاتمة القوية; and CTA in Latin
  with the gloss «دعوة واضحة مثل جرب الآن، اشترك، أو تواصل معنا» (per the fetch).
- nazsurchi.com, «أسرار الـ Hook في الريلز …», 2026 (month in the address: 05), no author,
  https://www.nazsurchi.com/2026/05/hook-2026.html, fetched 2026-09-26: «وهو ما يعرف بالـ
  Hook (خطاف الانتباه)», so a native gloss exists, **خطاف الانتباه** (the attention hook),
  next to the borrowed word; and a step «الوفاء بالوعد بسرعة (Deliver the Promise)», where
  the Arabic is a translation of the English in brackets. Colloquial mixed with MSA
  («إياك تماطل!», «مباشرة ورا الهوك ابدي كول»); the variety could not be fixed with
  confidence (Gulf or Iraqi forms).
- The corpus already holds «أسرار الـ Hook» and «الهوك أو الخطاف» from the same kind of page
  (`arabic-video-production-naming-conventions.md`). This pass adds: in short-form guides
  the borrowed word dominates, and the native glosses beside it are خطاف الانتباه and, from
  the studio's own shipped Short column, جملة الجذب.
- A plot twist at a Short's end is written with the English «Plot Twist» or the borrowed
  «تويست» in the search-result snippets seen (no page opened), so not relied on.
- Several guides in this search space (arwriter.ai, arwriterai.com) are AI-writing-tool
  blogs that give timed templates («Hook (0–2 ثانية)»، «الخاتمة + CTA»). They were not used
  as evidence of practice; one arwriter.ai page returned HTTP 410.

### F13. «برومو» and «تشويقة»: the teaser is a separate asset, not the script's first part

- Arabic podcasts and shows publish «برومو الحلقة» (the episode's promo) as its own clip:
  e.g. «برومو الموسم الأول» (بودكاست مواسم, Spotify), «برومو الحلقة الأولى بودكاست
  #أحياء_وأمواتا» (YouTube iYVZqVN3cwQ), a playlist «تشويقات بودكاست جديد». Seen as search
  results, 2026-09-26, pages not opened. «برومو» is borrowed; **«تشويقة / تشويقات»** is the
  native plural for teasers. Neither was found naming the opening part *inside* a script.

### F14. A Saudi podcast-production company: المقدمة، الموضوع (محاور الحلقة in order)، الخاتمة

- Mohtwize (محتوايز, Saudi podcast production and advertising), «كتابة نص البودكاست»,
  2020-08-30, https://www.mohtwize.com/en/blogs/crafting-a-captivating-podcast-script-,
  fetched 2026-09-26. Three parts:
  - **المقدمة**: «يحتوي الجزء الأول على أكثر المواضيع إثارة وتشويق» (the opening carries the
    most exciting material: the hook's job, done by the opening, without a separate name);
  - **الموضوع**: «يتم مناقشة محاور الحلقة بالتسلسل المناسب لإيصال الرسالة والفكرة»;
  - **الخاتمة**: «يذكر فيها المقدّم موجزًا عمّا تحدّث عنه خلال الحلقة».
- This is the third independent source to use **محاور الحلقة** for the planned points of
  an episode (Thmanyah's interview plan in the podcast grounding §X2; the Da7ee7-style
  Mostaql brief F6). The document calls itself «نص» (not سكريبت).
- Podeo's Arabic help article «كتابة سيناريو البودكاست»
  (support.podeo.co/hc/ar-ae/articles/4545782606609) returned HTTP 404; its blog page on
  «عناصر البودكاست الناجح» also 404. Not read.

### F15. Podeo (an Arab podcast platform) names the sponsor part «الرسائل الإعلانية للراعي»

- Podeo, «كتابة سيناريو البودكاست... خطوات بسيطة لنص جذاب وعفوي!», author «Malak»,
  2022-08-08, https://legacy.podeo.co/ar/خطوات-بسيطة-لكتابة-سيناريو-البودكاست/, fetched
  2026-09-26. Parts, in order, with the English kept beside the Arabic:
  1. «مقدمة البودكاست Introduction (بما في ذلك الموسيقى)»: «تتمتّع المقدمة الجيدة بـ3 صفات
     أساسية، فيجب أن تكون قصيرة»;
  2. «مقدمة الضيف»;
  3. **«الرسائل الإعلانية للراعي»**: «لا بدّ من أن يتضمن سيناريو البودكاست العام نصاً
     معيّناً تتحدثون فيه» (about the sponsor);
  4. «خاتمة البودكاست Conclusion والدعوة إلى "العمل" Call to Action»: «تحثّ المستمعين على
     العمل».
- With F4 (aait.sa, «رسالة الراعي»), this is the second Arab source to name the sponsor
  segment as a part, both in the form **رسالة / رسائل الراعي** (the sponsor's message).
  Both keep the English beside the Arabic, a sign they follow English guides. The
  call-to-action appears as «الدعوة إلى "العمل"» with quotation marks, a calque.
- A Scribd upload «معايير كتابة نصوص حلقات البودكاست» (document 682938154) could not be read
  (only the page frame came back); its author organisation is unknown.

### F16. For a Short's first second: «اللقطة الافتتاحية» (the opening shot), in Egyptian colloquial

- نظرة للتقنية (nazrtk.com), «5 حيل سحرية تخلي فيديوهاتك على تيك توك تدخل الترند في يوم
  واحد», Dr. Mohamed Gamal, 2025-10-29,
  https://www.nazrtk.com/2025/10/5-tiktok-tricks-to-go-viral.html, fetched 2026-09-26:
  «اللقطة الافتتاحية هي اللي بتحكم على الفيديو بالنجاح أو الفشل»; «معاك 3 ثواني بس عشان
  تقنعه يكمل الفيديو بتاعك»; it can be «لقطة مفاجئة، سؤال محير، حركة كوميدية، أو حتى جزء من
  أجمل لقطة». The last is the cold-open technique (open on a piece of the best moment),
  described, and the part is named **اللقطة الافتتاحية**. One source; Egyptian colloquial.

### F17. Courses: the lessons are numbered, not named by part; one guide adds «أجزاء مترابطة» with المقدمة and الخاتمة

- منصة معارف, «دورة كتابة الاسكريبت والسيناريو», instructor Ossama («El kholasa with
  Ossama», «ألف باء السيناريو»), https://www.m3aarf.com/certificate/15792/, fetched
  2026-09-26: eight lessons, titled by number («الجزء الأول»، «الجزء الثاني» …), Egyptian
  colloquial («الخلاصة أزاي أكتب سيناريو»). No lesson names a part of a video.
- بوكشوكو, «صناعة المحتوى على YouTube | دليل شامل للمبتدئين», محمود الجبلي, 2026-02-15,
  https://bookchoco.com/course/snaaa-almhto-aal-youtube-dlyl-shaml-llmbtdyyn, fetched
  2026-09-26: one episode; no parts named on the page.
- EduMeFree blog, «طريقة كتابة السكريبت لكتّاب المحتوى: دليل تعليمي مبسط», Malak Ahmed,
  2026-02-18, https://blog.edumefree.com/188283/how-to-write-a-script/, fetched 2026-09-26:
  «يجب تقسيم السكريبت إلى أجزاء مترابطة تشمل مقدمة جذابة»; «المقدمة هي مفتاح جذب انتباه
  المستمع»; «يجب أن تنتقل الأفكار بسلاسة من نقطة إلى أخرى»; «الخاتمة الجيدة تعيد تأكيد
  الفكرة الأساسية». المقدمة and الخاتمة again; the close restates the main idea.
- Not found: an Arabic course syllabus (Almentor, Edraak, Nas Academy, Arab Creators Union,
  Kun Academy) whose lesson titles name the parts of a video script. Kun Academy's podcast
  course page listed no syllabus; Nas Academy's Arabic pages were not reachable by search.

---

## 4. The structures the sources give

Six shapes. Each row is a part in order, its Arabic name as the source writes it, what the
part does in the source's words, and where it comes from (F numbers above).

**Structure 1. By position: what a production team types into its chapter list.**

| Part | Name | What it does | Sources |
|---|---|---|---|
| 1 | **البداية** | the first one to four minutes, before the first topic (median 107 s) | F9, F10 (690 chapters, 15 Thmanyah shows); F5 «هوك قوي للبداية» |
| 2…n | titled by content; a recurring one is **فقرة …** | each part named by what it says, as a headline or question | F9, F10 |
| last | **الختام** / **النهاية** (rare as a chapter) | the close, named by what closes it («قصائد الختام», «الختام بسؤال») | F10; F5 «نهاية تحفز على التفاعل» |
| after | **ما بعد الحلقة: …** | a segment after the main episode | F9, F10 (74 chapters) |

**Structure 2. Opening, subject, close: the how-to guides, job posts and the Da7ee7 team.**

| Part | Name | What it does | Sources |
|---|---|---|---|
| 1 | **المقدمة** (also **افتتاحية**) | «المقدمة هي مفتاح جذب انتباه المستمع»; carries «أكثر المواضيع إثارة وتشويق» | F1 (Da7ee7 «اختيار المقدمة»), F3 («افتتاحية جذابة»), F6, F8, F14, F17, F2-C |
| 2 | **الموضوع** / **موضوع الحلقة**, or **الأجزاء** / **أجزاء النص** / **محاور الحلقة** | «يتم مناقشة محاور الحلقة بالتسلسل المناسب» | F1 («ترتيب الأجزاء»), F3, F8, F14, F2-C |
| joins | **الانتقالات** | «اضافة الانتقالات داخل كل جزء من اجزاء النص» | F3, F4, F17 |
| 3 | **الخاتمة** / **ختام الحلقة** | a summary; «الخاتمة الجيدة تعيد تأكيد الفكرة الأساسية»; for Da7ee7 «فكرة ختام الحلقة بجزء معين من المحتوى» | F1, F3, F6, F8, F14, F17 |

**Structure 3. Opening, idea, close: one agency, for Reels.**

| Part | Name | Source |
|---|---|---|
| 1 | **مقدمة** | F12, Engaz Media: «قسّم السكريبت إلى 3 أجزاء: مقدمة، فكرة، ختام» |
| 2 | **فكرة** | same |
| 3 | **ختام** | same |

**Structure 4. Four parts with a lead-in: one vendor's Arabic site, very likely localised.**

| Part | Name | What it does | Source |
|---|---|---|---|
| 1 | **الافتتاحية** | asks a simple question | F2-B, Filmora Arabic |
| 2 | **التمهيد** | tells viewers «بما يجب أن يتوقعوه من الفيديو» | same |
| 3 | **الموضوع** | the main content | same |
| 4 | **الختام** | social links and a teaser for the next video | same |

**Structure 5. Problem and solution: for an advice or how-to video.**

| Part | Name | What it does | Source |
|---|---|---|---|
| 1 | **المقدمة** | «المقدمة الجذابة تضمن لك بقاء المشاهد متقد الذهن طوال الفيديو» | F2-A, Khamsat blog; Net3alem |
| 2 | **مناقشة المشكلة** | «اعرض المشكلة وناقشها من جميع الجوانب» | same |
| 3 | **الحل** | «حان الوقت لوضع الحل، ويجب أن يكون مختصرًا وواضحًا» | same |

**Structure 6. Podcast guides with a sponsor part: two Arab sources that follow English guides.**

| Part | Name | Sources |
|---|---|---|
| 1 | **مقدمة البودكاست** (first element «الخطاف (Hook)») | F4 aait.sa; F15 Podeo |
| 1b | **مقدمة الضيف** (interviews) | F15 Podeo; F4 («تقديم الضيف») |
| 2 | **المحتوى الرئيسي** | F4 |
| 3 | **رسالة الراعي** / **الرسائل الإعلانية للراعي** | F4, F15 |
| 4 | **الخاتمة** (with «الدعوة إلى "العمل"», the main points, what comes next) | F4, F15 |

**The Da7ee7 shape, as its team and a client describe it** (a variant of Structure 2):
an acted comic scene in the opening («الإسكتش» / «مشهد تمثيلي في البداية»), an opening
(المقدمة) that starts from «السؤال الغريب», the parts or stages (الأجزاء / مراحل الحلقة /
«تفرعات»), and a close chosen from the material (ختام الحلقة). Sources F1, F6.

**Two registers of practice, side by side.** Where an Arabic team *labels its own
episodes* (Thmanyah's chapters), the start is **البداية** and the middle has no role names.
Where Arabic writers *explain or commission* a script (guides, job posts, the Da7ee7
workshop), the parts are **المقدمة ... الموضوع ... الخاتمة**. No source gives a verdict
between them.

## 5. Where the sources simply borrow the English word

| Borrowed | How it appears | Sources | Native word beside it |
|---|---|---|---|
| Hook | Latin «Hook» (Mostaql F3; Engaz F12; nazsurchi F12); «هوك» / «الهوك» (RaiseHub F5, Engaz); «الخطاح (Hook)» (aait F4) | F3, F4, F5, F12 | الخطاف (corpus), **خطاف الانتباه** (F12), جملة الجذب (studio), **اللقطة الافتتاحية** for a Short (F16) |
| CTA / Call to Action | Latin «CTA» (Engaz F12); «Call to Action» beside «الدعوة إلى "العمل"» (Podeo F15) | F12, F15 | دعوة لاتخاذ إجراء (corpus); **عبارات التحفيز على اتخاذ إجراء** (aait F2-C); «دعوات واضحة للإجراء» (RaiseHub F5); the creators' formula **«لا تنسَ / لا تنسوا الاشتراك»** (F11) |
| Intro | «المقدمة ( الإنترو )» (Kafiil F8); «Introduction» beside مقدمة البودكاست (Podeo F15) | F8, F15 | المقدمة |
| Outro / Conclusion | «Conclusion» beside خاتمة البودكاست (Podeo F15) | F15 | الخاتمة، الختام |
| Script | سكريبت، اسكربت، سكربت، الاسكربت everywhere; النص by the Da7ee7 host, Mohtwize, Thmanyah | F1, F3, F7, F14 | النص، السيناريو (corpus) |
| Sketch | «الإسكتش» in quotation marks (Da7ee7 team) | F1 | مشهد تمثيلي (F6), مشهد فكاهي (F1) |
| Promo | «برومو الحلقة» as its own clip | F13 | تشويقة / تشويقات |
| Storytelling, Voice Over, Stock Footage, Research | Latin inside Arabic (Mostaql F3); «الريسيرش» (Kafiil F8) | F3, F8 | — |
| Plot twist | «Plot Twist» / «تويست», in search snippets only | F12 | نقطة التحول (drama textbook, corpus) |

The part names that are *not* borrowed: البداية، المقدمة، الافتتاحية، التمهيد، الموضوع،
الأجزاء، محاور الحلقة، فقرة، الانتقالات، الخاتمة، الختام، النهاية، ما بعد الحلقة، رسالة
الراعي. The borrowing is concentrated on three jobs: the hook, the call to action, and
the word for the script itself.

## 6. Each studio role, and the Arabic part that does its job

What the features read (from the code, 2026-09-26): the project bar pins the **first line
of the section whose role is `hook`** (`packages/core/src/packaging.ts` `videoPromise`,
falling back to the first section); a promoted Short opens with the **first slot of the
Short's Format** (`cold-open`) holding the hook text (`packages/core/src/shortDocument.ts`);
Packaging lists **`sponsor`** sections for the disclosure; `cta` is capped at one; a
delivery swaps a seeded label for `labels.ar` (`packages/core/src/publishChrome.ts`
`deliverySectionTitle`). `context` and `payoff` are labels and hints only; no feature
reads them.

| Studio role (format) | Its job | Arabic part that does it | Where Arabic divides it differently |
|---|---|---|---|
| `hook` (video) | the first line, pinned; «Earn the next 30 seconds» | **the opening part: البداية / المقدمة / الافتتاحية** | In Arabic practice the hook is *inside* the opening, not a part: «هوك قوي للبداية» (F5), «الخطاف (Hook)» as the first element of المقدمة (F4), the opening holds «أكثر المواضيع إثارة وتشويق» (F14). The studio's pin already reads the first line, which is how these sources describe the hook: the opening's first sentence or question. So `hook` sits on the opening part and nothing breaks. |
| `context` (video) | set up what the viewer needs | **no separate part in most sources**; one names it **التمهيد** (F2-B, localised); the problem genre names it **مناقشة المشكلة** (F2-A) | Usually folded into المقدمة («ذكر تفاصيل الحلقة», F4) or the first part of الموضوع. |
| `payoff` (video) | deliver what the hook promised | **not found as a named part** | Arabic states it as a rule, not a part: «عدم كشف كل شيء من البداية» (F3); «الوفاء بالوعد» appears only as a gloss of "Deliver the Promise" (F12). The problem genre names it **الحل** (F2-A). The Da7ee7 team picks the close from the content (F1), so the payoff tends to land in the last part or in the close. |
| `section` (video, not seeded) | an ordinary part | **فقرة** (F3, F10), **جزء / الأجزاء** (F1, F3), **محور / محاور الحلقة** (F6, F14; also the podcast grounding), and the studio's shipped **القسم** | Arabic teams title middle parts by their content (F9, F10), not by a generic word. |
| `sponsor` (video, not seeded) | the paid read, said in the video | **رسالة الراعي** / **الرسائل الإعلانية للراعي** as a part (F4, F15, both following English guides); everywhere else a sentence, **«هذه الحلقة برعاية …»** / «تأتيكم برعاية …», and the deal is **الرعاية** (F9, F11) | No Arabic team's chapter list names a sponsor segment (F10, 0 of 13,736). |
| `cta` (video and Short) | the one closing ask | **inside the close: الخاتمة / الختام** (F2-B, F2-C, F4, F15); the spoken formula **«لا تنسَ / لا تنسوا الاشتراك …»** (F11) | The Arabic close carries more than the ask: a summary (F14, F17), what comes next (F4, F2-B), and the ask. One agency puts calls through the video, «ليس فقط في النهاية» (F5). |
| `cold-open` (Short) | «Earn the scroll in the first second» | **اللقطة الافتتاحية** (F16, one source, Egyptian); the short-form guides' borrowed **الهوك**, glossed **خطاف الانتباه** (F12) | The Arabic word names the thing (the opening shot), not the technique ("cold"). |
| `turn` (Short) | the change of direction | **نقطة التحول** (drama textbook, already shipped, corpus) | Not found in Arabic short-form creator usage; only «Plot Twist» / «تويست» in snippets (F12). |

**Arabic parts with no studio role:**

- **ما بعد الحلقة**, an after-episode segment (F9, F10).
- **مقدمة الضيف**, the guest's introduction, for an interview (F4, F15).
- **الانتقالات**, transitions named as a writing duty between parts (F3, F4, F17). A join,
  not a section.
- **الإسكتش / مشهد تمثيلي في البداية**, an acted scene that opens a long video (F1, F6).
  The studio's Video script has no cold-open role; only the Short does.
- **فقرة …** as a named recurring segment of a show (F10): a series-level idea the studio
  does not have.
- A close that **summarises** and **points to the next episode** (F4, F2-B, F14, F17).

**English parts the Arabic sources lack:** a named payoff part (outside the problem genre),
a separate context part (outside one localised source), a native name for the cold-open
technique, and a native short-form "turn".

## 7. What an Arabic video script's seeded sections would be

The Video script seeds four roles: `hook`, `context`, `payoff`, `cta`. Each set below is
one Arabic structure, named together, each part backed by usage. The owner chooses; no
verdict is given here.

| Studio role | Set A, by position (Thmanyah practice) | Set B, opening, subject, close (guides, job posts, Da7ee7) | Set C, four parts with a lead-in (Filmora Arabic) | Set D, problem and solution (advice videos) |
|---|---|---|---|---|
| `hook` | **البداية** (F9, F10, F5) | **المقدمة** (F1, F6, F8, F14, F17) | **الافتتاحية** (F2-B; F3 «افتتاحية») | **المقدمة** (F2-A) |
| `context` | no name: a part titled by its content, or **فقرة** (F10, F3) | **الموضوع** or **محاور الحلقة** (F8, F14, F6) | **التمهيد** (F2-B) | **مناقشة المشكلة** (F2-A) |
| `payoff` | no name: a part titled by its content, or **فقرة** | **الموضوع** has one middle; a second middle part would be a **جزء** / **فقرة** (F1, F3) | **الموضوع** (F2-B) | **الحل** (F2-A) |
| `cta` | **الختام** (F10, F12, F1 «ختام الحلقة») or **النهاية** (F5, F10) | **الخاتمة** (F1, F3, F6, F8, F14, F15, F17) | **الختام** (F2-B) | not named by these sources; the close elsewhere is **الخاتمة** |

What each set costs, in plain terms:

- **Set A** matches what a working Arabic team types, but gives the two middle roles no
  name; the writer titles them by content, as Thmanyah does.
- **Set B** has the most sources and is plain MSA, but Arabic practice here has *one*
  middle part where the studio seeds *two*; the second needs a generic word (جزء or فقرة).
- **Set C** is the only set that names the context job (التمهيد), but it rests on one
  vendor page that is very likely localised from English.
- **Set D** is the only set that names the payoff (الحل), but it fits one genre; seeded for
  every video it would call a history story's climax "the solution".

**Roles not seeded:**

- `section`: **القسم** is already shipped (corpus). Usage offers **فقرة** (F3, F10),
  **جزء** (F1, F3) or **محور** (F6, F14). Set side by side for the owner.
- `sponsor`: **رسالة الراعي** (F4) or **الرسائل الإعلانية للراعي** (F15) as the part's name;
  or name the part by the arrangement, **الرعاية** (F11, the channel's own contact line),
  which is attested as a word but not as a part label. The spoken sentence «هذه الحلقة
  برعاية …» is the native form of the read itself.

**The Short** (seeds `cold-open`, `turn`, `cta`), two sets:

| Studio role | Set S1, one agency's Reels structure | Set S2, per-part words from different sources |
|---|---|---|
| `cold-open` | **مقدمة** (F12, Engaz) | **اللقطة الافتتاحية** (F16) |
| `turn` | **فكرة** (F12, Engaz) | **نقطة التحول** (corpus, shipped) |
| `cta` | **ختام** (F12, Engaz) | **الختام** (F10, F2-B) |

S1 reads as one structure from one source; S2 is closer to each part's job but is
assembled from three sources.

**A consistency note on what already ships.** The studio's current Arabic labels are
«دعوة لاتخاذ إجراء» for `cta`, «نقطة التحول» for `turn`, «القسم» for `section`, and
«جملة الجذب» for a Short's hook column (`packages/packs/src/formats.ts`,
`deliverablesVocab.ts`). Every set above names the close as a *part* (الخاتمة / الختام /
النهاية), not as an *ask*. Whichever set the owner picks, the shipped `cta` label and the
Short's hook-column label would read as a different system from it, and would need the
same decision. `arabicSectionRoleWords.test.ts` also requires every shipped Arabic form
to appear in `research/arabic-section-role-words.md`, so a chosen set lands through that
entry.

## 8. Registers

- **MSA** is the register of every part name found: البداية، المقدمة، الافتتاحية، التمهيد،
  الموضوع، الأجزاء، محاور الحلقة، فقرة، الانتقالات، الخاتمة، الختام، النهاية، ما بعد
  الحلقة، رسالة الراعي. Thmanyah's chapter lists (Saudi) are MSA.
- **Colloquial appears in the talk around the parts, not in their names:**
  - Egyptian: the Da7ee7 host («أنا مش بقرأ النص أنا حد بيمليني», F1); the Kafiil seller
    («هكتبلك حلقتين …», F8); nazrtk («اللقطة الافتتاحية هي اللي بتحكم …», F16); the Ossama
    course («الخلاصة أزاي أكتب سيناريو», F17); المخبر الاقتصادي's descriptions («أنت
    وشطارتك بقى», F11). Mostaql F3's first client asks for scripts «باللغة العامية المصرية».
  - Syrian: Mostaql F3's true-crime channel wants scripts in simple Syrian dialect; the post
    itself is MSA with a Latin "Hook".
  - Gulf: Mostaql F3 «محتاجين كاتب سكريبت بشكل يومي … راح نستمر معاه»; Thmanyah show titles
    («وش كنّا نقول؟»).
  - Unclear variety: nazsurchi («مباشرة ورا الهوك ابدي كول», F12).
- The borrowed words (هوك، إنترو، سكريبت، CTA) cross every variety; no variety was found
  with its own word for a part.

## 9. Not found, and what argues against a neat mapping

**Not found, with what was searched:**

- A named payoff part, outside the problem genre: searched «الذروة»، «لحظة الكشف»، «سؤال
  الحلقة»، «الوفاء بالوعد» with YouTube, podcast and script terms; Thmanyah's 13,736
  chapters (0 for الذروة as a part).
- A context part outside Filmora's التمهيد: searched «التمهيد»، «خلفية القصة»، «السياق»
  with script terms; Thmanyah's chapters (السياق only as topic content).
- A native name for the cold-open technique: only descriptions (مشهد تمثيلي في البداية،
  الإسكتش، اللقطة الافتتاحية) of what it is.
- A native short-form "turn": searched «تويست»، «المفاجأة»، «Plot Twist» with Reels terms;
  snippets only.
- A named chapter on any scripted Arabic YouTube channel: 0 in 90 recent videos (F11).
- An Arab team's actual script template or brief form (Thmanyah, Da7ee7, Sowt, Kerning
  Cultures): none public. Thmanyah's job board lists only technology roles on 2026-09-26;
  its 2020 posts (youdo.blog) name roles, not parts.
- An Arabic course syllabus naming the parts (F17).
- Unreachable: Podeo help article (404) and blog page (404); ar.quora.com (403);
  allmedia.ae (no DNS); arwriter.ai (410); a Scribd standards document (frame only); the
  YouTube Community video page (no description came back).

**What argues against a neat one-to-one mapping:**

1. Arabic sources name **three** parts where the Video script seeds **four**; the middle is
   one part (الموضوع) or several parts titled by content.
2. The hook is a sentence **inside** the opening, not a part of its own, except where the
   English word is borrowed.
3. The Arabic close holds a **summary, a pointer to the next episode and the ask**; the
   studio's CTA holds the ask only. One source spreads the ask through the video (F5).
4. The sponsor is a **sentence** in native use; the two sources that name it as a part
   follow English guides.
5. Where an Arabic team names its own parts, it names them by **position** (البداية، ما
   بعد الحلقة) or by **content**, never by job.
6. The start is **البداية** in a team's own chapter lists and **المقدمة** in guides and job
   posts. Both are live; they are two registers of practice, not one right answer.

## 10. Method, and how far to trust each kind of source

- Web search (WebSearch) for leads; each page cited was opened (WebFetch) unless marked
  "search result only". WebFetch passes a page through a summarising model; every Arabic
  quote above was requested verbatim, and where only an English summary came back, that is
  said. Quotes are under 15 words.
- Data read directly, not through a summary: Thmanyah's 28 podcast RSS feeds (Apple's
  iTunes Search API for the list; curl for the feeds) and 121 YouTube watch pages (channel
  RSS, then the page's `shortDescription`). Counts were made with Python on the saved
  files in this scratchpad (`feeds/`, `yt/`, `fnjan.rss`).
- Weight, highest first: what a team typed for its own episodes (Thmanyah chapters, channel
  descriptions); what a team said about its own process (the Da7ee7 workshops); what a
  client asked for (Mostaql posts); what a seller offered (Kafiil, Khamsat); agency and
  platform guides; guides that show signs of English origin (Filmora, aait's podcast page,
  Podeo); AI-tool blogs (not used as evidence).
- Set aside by the owner mid-pass and not read: classical rhetoric, the khutba, journalism
  and broadcast structures. AJ+ عربي's feed was fetched before that was clear and not used.

_Main session, 2026-09-26: filed from the pass's working file. The feeds and YouTube pages it read (28 Thmanyah RSS feeds, two channels' pages) stay out of the repository; each figure above names its feed. The owner chose the long video's «المقدمة · [the episode's points] · الخاتمة» and the Short's «مقدمة · فكرة · ختام» from §7 (ADR 0243 point 2)._
