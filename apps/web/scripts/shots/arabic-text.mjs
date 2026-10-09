/**
 * The Arabic project's writing, for the Arabic pictures (ADR 0151, row web-4).
 *
 * Not authored here. These are the tutorial script's own Arabic translation of its opening and
 * of its "where the word starts" section: the same words `apps/studio/e2e/phoneDocument.ts`
 * (`ARABIC`) writes into an Arabic project for the phone's own checks, which took them from the
 * tutorial. The first paragraph keeps the tutorial's Latin words (Kaffee, Café, Kawa) inside the
 * Arabic line: the mixed-direction state the pictures exist to show.
 */
export const ARABIC = {
  first:
    'كل صباح، يقول معظم سكان الأرض كلمة استعاروها من غيرهم. قهوة. Kaffee. Café. Kawa. الكلمة نفسها، بلهجات مختلفة، قطعت آلاف الكيلومترات قبل أن تصل إلى فمك.',
  second:
    'سأريك من أين بدأت هذه الكلمة، وكيف تغيّرت في طريقها إلى هنا، ولماذا القهوة التي طلبتها هذا الصباح أقدم من اللغة التي طلبتها بها.',
  heading: 'هو ورث اسمًا كان لغيره',
  third:
    'تبدأ الكلمة في اللغة العربية، بصيغة قهوة. استخدمها الكتّاب العرب قديمًا اسمًا للخمر. وفي وقتٍ ما من القرن الخامس عشر، في مقاهي اليمن، بدأ الناس يطلقون الاسم نفسه على شراب داكن جديد يُحضّر من حبوب محمّصة.',
}

/** A writer's pace between steps: a key sent at machine speed acts at a stale caret
 *  (the studio's own note, `phoneDocument.ts`). */
export const PACE = 120
