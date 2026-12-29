# The parts of a campaign's documents in Arabic, and the order they are written in

**Provenance:** Claude Opus 5.6 (`claude-opus-5-6`) · subagent · 2026-12-28

Grounds C9-13 (ADR 0243 §2, ADR 0219). The question for each document: what does an Arabic
copywriter call its parts, and in which order do they write them? It is not what the English
part is called in Arabic. Where Arabic practice has no part for a job, the studio declares
none; where it has two, two.

Every page below was read whole on 2026-12-28, unless its line says "search summary only".
Quotes are the page's own words.

## 1. The ad products' own Arabic interfaces

- **Google Ads, Arabic help** (support.google.com/google-ads/answer/7684791?hl=ar): «أدخِل عناوينك» with the field «العنوان 1»; «أدخِل أوصافك» with «الوصف 1» and «الوصف 2»; «نص مسار العرض» and «حقول المسار».
- **Meta's ads guide in Arabic** (facebook.com/business/ads-guide, `locale=ar_AR`, the Marketplace and Feed image pages): «النص الأساسي», «العنوان», «الوصف», «الدعوة لاتخاذ إجراء». Noticed there: Meta recommends lengths (125, 40 and 30 characters on Marketplace; 50 to 150 and 27 on Feed), while the studio's hints say none was found.
- **Microsoft Advertising** has no Arabic interface that could be found. Its Arabic help address answers with an empty "no results" page, and its help on languages lists none (search summary only). It takes ads in Arabic. Its fields are the same three as Google's, so they go by Google's names.

## 2. The message a campaign is written from

- إنجاز الشهب, a Saudi agency (tasweeqraqmi-sa.com, 2026-09-01): «الرسالة الرئيسية», then «الركائز» («وثلاث ركائز كحد عملي»), then «أدلة».
- Up House's Arabic brief (upthouse.com/ar, 2026-10-18): «الرسالة الرئيسية: جملة واحدة», then «الأسباب التي تجعلنا نصدّق الرسالة».
- GNL, an Emirati agency (gnl.agency/ar): «الرسالة الأساسية», «الرسائل الداعمة», «دليل».
- Plankit (plankit.net, 2026-11-18): «سبب التصديق (Reason to Believe)»; «بيان تموضع العلامة التجارية».
- The studio's own campaign brief already asks for «الرسالة الرئيسية» (`packages/packs/src/briefWords.ts`).

«عرض البيع الفريد», the word ADR 0219 took for Proposition, is the glossary's word for a
unique selling proposition: what makes a product differ. None of the four calls a campaign's
message that. The files change with the page.

## 3. The landing page

| Source | Its parts, in its order |
|---|---|
| رضا الهاشم, leads.sa, 2024-03-10 | الجزء الرئيسي (العنوان الرئيسي، العنوان الفرعي، صورة) · الشركاء · المميزات · الفوائد · توصيات العملاء · الدعوة لاتخاذ إجراء · الأسئلة الشائعة |
| barmg.com, 2026-06-20 | العنوان · الفائدة في الجملة الأولى · صورة · الفوائد لا المزايا · الدليل الاجتماعي · النداء للفعل · أسئلة شائعة · عناصر الثقة |
| creative.com.eg | عنوان، سطر قيمة، زر الإجراء · الفوائد · الإثبات الاجتماعي · كيف تعمل الخدمة · الأسئلة الشائعة · تكرار الدعوة |
| wordian.co | العنوان · المشكلة · العرض · الدليل الاجتماعي · معالجة الاعتراضات · زر الفعل («العنوان الفرعي يُكمل العنوان الرئيسي») |
| montuai.com/ar | قسم رئيسي جاذب · شرح المشكلة · ما يشمله العرض · الرد على الاعتراضات · موضع الإثبات · دعوة ختامية لاتخاذ الإجراء |

Also أمل الخطيب, blog.mostaql.com/landing-page, 2025-08-28: «القسم الرئيسي الـ Hero», «قسم
تقييمات العملاء»; شيماء عبد الحميد, blog.khamsat.com, 2025-07-21: «قسم شهادات العملاء», «زر
الدعوة إلى الإجراء». An ad's own anatomy in a textbook (هندسة الإعلان الفعال, p. 237, on
almerja.net): العنوان الرئيسي، العنوان الفرعي، جسم الإعلان، خاتمة الإعلان.

What converges: the first screen of three; الفوائد; what customers said; الأسئلة الشائعة (four
of the first five hold the doubts there or beside it); the call again at the end. The problem
is a part in two of five, so it is offered and not started with. What customers said has five
names here. «آراء العملاء» is the one a page itself carries (Salla's help, §5); «الدليل
الاجتماعي» is the trade's name for the idea.

**The words a page has outside itself** (claude-opus-5-6, 2026-12-30, each page read that day). Zid's
help, intercom.help/zid/ar, 7903017: «عنوان الصفحة» (Page title) and «وصف الصفحة» (Page Description),
under «تحسين الظهور في محركات البحث»; Salla's, help.salla.sa, the same «عنوان الصفحة». Google Search
Central in Arabic, docs/appearance/snippet: «الوصف التعريفي» for the meta description, which the studio
prints, since «وصف الصفحة» can be taken for the page's own subhead. For a shared link, the fields of
fotopdf.com/p/open-graph-preview.html: «عنوان المشاركة» (og:title) and «وصف المشاركة». One small site for
the last two, so a native copywriter reads them first. «النص البديل» is in `arabic-section-role-words.md`.

## 4. The sales page

| Source | Its parts, in its order |
|---|---|
| fsaleh.com, 2026-09-27 | العنوان · المشكلة · الحل · ما بداخله · دليل · السعر · الأسئلة الشائعة · زر الشراء, three times or more |
| lymonah.com, 2026-08-06 | العنوان الرئيسي · الجملة التوضيحية تحت العنوان · المشكلة قبل الحل · لمن هذه الدورة · ماذا ستقدر عليه · محتوى الدورة · من أنت ولماذا تُصدَّق (قصة قصيرة) · آراء المتدربين · السعر وما يشمله · الأسئلة الشائعة («مكان معالجة الاعتراضات») · الضمان وزر الشراء |
| saqqr.com, 2026-10-13 (elements, in no fixed order) | العناوين الرئيسية · الخطاف التمهيدي · السرد القصصي · العرض · المكافآت · الشهادات · الضمانات · الندرة/الاستعجال · الأسئلة الشائعة · الدعوات لاتخاذ الإجراء · «الملاحظة الختامية P.S.» |

blog.mostaql.com/marketing-content-writing gives each section «عنوان رئيسي وعنوان فرعي
وافتتاحية ونص عادي ودعوة إلى اتخاذ إجراء».

What converges: it opens on المشكلة, answers with الحل and what is inside, comes to السعر only
after the proof, answers doubts in الأسئلة الشائعة, and ends on زر الشراء. The word for the
opening's job, whatever it opens on, is «الافتتاحية»; for the price's, «العرض»; for the
story's, «القصة», the plain word in lymonah's and saqqr's.

## 5. The web page

- bakry.tech, 2026-05-18, a home page: Hero · مشكلة العميل · الخدمات الأساسية · طريقة العمل · أمثلة أعمال · باقات · أسئلة شائعة · نموذج تواصل.
- egensolve.com (search summary only): الرئيسية · من نحن · الخدمات · آراء العملاء · الأسئلة الشائعة.
- Salla's help on a store's page (help.salla.sa/article/1255017559): «مميزات المتجر», «شبكة المميزات», «آراء العملاء».
- The first section is «القسم الرئيسي» (mostaql and montuai, §3).

Names, in the menus' order: «القسم الرئيسي», «من نحن», «المميزات», «الباقات», «الأسئلة
الشائعة». «الخدمات» is the word for a business that sells services.

## 6. Names and lines

- سامي الخولاني, emarketinghub.pro, 2025-03-01: «الشعار اللفظي (Tagline)», «العبارة الترويجية (Slogan)».
- الرباب محمد, blog.khamsat.com/unique-branding-name-guide, 2021-09-04: «اسم تجاري مميز». On a sheet of candidates the plain word is «الاسم».
- Positioning: «تموضع العلامة التجارية» (Plankit, §2). A profile's about line: «النبذة التعريفية» (معاذ يوسف, blog.mostaql.com, 2024-12-01). A caption: «الكابشن» (`arabic-section-role-words.md`).
- One line of a line sheet: «العبارة», from «العبارة الترويجية» above and «عبارة تسويقية» (qoyod, salla; search summary only). The least sure word here.

## 7. An interface's strings

- The Arabic content style guide for interface writers (csg.uxwritingar.com) has chapters «العناوين الرئيسية والفرعية», «الأزرار», «رسائل الخطأ», «الحالات الفارغة», «رسائل المساعدة (Helper messages)», and «تسمية الحقل».
- فاطمة فارس, blog.mostaql.com/ux-writing-guide, 2021-02-10: «تسميات الحقول», «تسميات الأزرار», «رسائل الخطأ», «عناوين الصفحات».
- uxwritingar.com/resources/12770: «رسائل الخطأ», «التلميحات», «نص بديل (Alt text)».

One string is one of its kind, so the sheet holds each chapter's word in the singular:
«العنوان», «تسمية الحقل», «الزر», «رسالة المساعدة», «رسالة الخطأ», «الحالة الفارغة», «النص البديل».

## 8. The newsletter and the article

- فريق موجز, mujaz.io/ar, 2026-09-18, a blank newsletter: سطر الموضوع · الافتتاحية · القسم الرئيسي · القسم الثاني · عنصر ثابت · الخاتمة · التذييل.
- Nashra's Arabic help (help.nashra.ai/ar): «موضوع الرسالة» and, beside it, «نص المعاينة». This settles the preheader that `arabic-section-role-words.md` left between two forms.
- No Arabic newsletter template has a P.S. They end on الخاتمة. A file that carries one takes «الملاحظة الختامية» (saqqr, §4).
- blog.khamsat.com, «أهم عناصر المقال», 2019-07-04: العنوان · المقدمة · الأفكار الفرعية · الخاتمة.
- فاطمة فارس, blog.mostaql.com/professional-article-writing, 2022-11-23: a short مقدمة, sections each under its own عنوان فرعي, and «خاتمة المقال هي فرصتك لإضافة دعوة إلى اتخاذ إجراء».
- «المقدمة» opens the article itself. It is not the line between a headline and the text (the dek), for which no Arabic name was found here either.

## 9. The thread

«الخطاف», then a post for each point, then «الخاتمة»: the parts a Campaign's X thread already
had (ADR 0258), now a video's thread too. The first word is in `arabic-section-role-words.md`.
One post is «منشور», the word the posting sheet already prints for it
(`packages/packs/src/postingSheet.ts`). No page was read for it: X's Arabic help on threads
refused the fetch (403) and no Arabic page of it is in the search results.

## 10. For a native copywriter to read

Surest first: Google's and Meta's fields; the message; the newsletter; the article; the web
page. To be read before a client sees them: «العبارة»; «الاستعجال» (one source);
«تموضع العلامة التجارية»; «آراء العملاء» against «الدليل الاجتماعي»; «رسالة المساعدة» against
«التلميح»; «دليل» in the singular; «الشعار اللفظي»; and whether a sales page for a service
would say «ما بداخله».

Not read, because the site refused: khamsat.com's service pages and academy.hsoub.com (403),
nsweq.com (a certificate error), web.dev's Arabic page (it answered in English).
