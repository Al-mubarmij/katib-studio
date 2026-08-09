#!/usr/bin/env node
/**
 * WP11 — the last two Library collections: snapshots (spec 07 §4) and the
 * cross-video comment projection (07 §6, 10 §3).
 *
 * Same shape as `add-wp10-strings.mjs`: one paired tree projected into `ar.json`
 * and `en.json`, additions only, Arabic authored rather than translated.
 *
 * Two rules shape most of the copy here, and both come from what these two
 * collections *are*:
 *
 *   - **A snapshot is a receipt, so its failures are defects, not statuses.**
 *     The repair-queue copy names the consequence (a claim now rests on nothing)
 *     before it names the state. 07 §4 calls the failed view a queue; a queue
 *     that reads like a status filter has lost the point.
 *   - **An unquotable comment says *why* it cannot be quoted** (07 §6 spells the
 *     sentence out: "deleted upstream — not quotable"). Four different reasons
 *     reach that state and they are not interchangeable: deleted at the source,
 *     held for review, marked spam, or hidden by one of us. The last one is a
 *     human decision and names itself as one.
 *
 * English chrome uses curly apostrophes throughout (13 §2).
 *
 *   node tools/add-wp11-strings.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LOCALES = join(ROOT, 'app/src/locales')

const S = (ar, en) => ({ ar, en })

const WP11 = {
  library: {
    // ── Snapshots, the collection (07 §4) ───────────────────────────────────
    snapshotsSubtitle: S(
      'كل صفحة حُفظت نسخة منها لتكون إيصالًا لادّعاء أو حدث. الإيصال هو ما يجعل الادّعاء قابلًا للمراجعة بعد سنة.',
      'Every page we saved a copy of, so a claim or an event has a receipt. The receipt is what makes the claim checkable a year later.',
    ),
    filterCaptureState: S('حالة الالتقاط', 'Capture state'),
    repairQueue: S('طابور إصلاح الإيصالات', 'Receipt-repair queue'),
    repairQueueBody: S(
      'هذه الصفحات لم تُحفظ نسخة منها بعد كل المحاولات، وكل واحدة منها يستند إليها ادّعاء أو حدث. افتح أي صف لترى ما الذي سيفقد إيصاله.',
      'No copy of these pages was saved after every attempt, and a claim or an event rests on each one. Open a row to see what loses its receipt.',
    ),
    retryAll: S('إعادة محاولة الالتقاط', 'Re-capture'),

    // ── Comments, the projection (07 §6, 10 §3) ─────────────────────────────
    comments: S('التعليقات', 'Comments'),
    commentsSubtitle: S(
      'تعليقات الجمهور عبر كل الفيديوهات، معروضة هنا للبحث والاقتباس. العدّ يشمل كل تعليق؛ الاقتباس لا.',
      'Audience comments across every video, here to be searched and quoted from. The counts include every comment; quoting does not.',
    ),
    filterCommentStatus: S('الحالة', 'Status'),
    filterCommentTheme: S('الموضوع', 'Theme'),
    filterCommentFlag: S('النوع', 'Type'),
    filterHasQuestion: S('يحتوي سؤالًا', 'Contains a question'),
    quote: S('انسخ كاقتباس', 'Copy as quote'),
    quoteCopied: S('نُسخ الاقتباس', 'Quote copied'),
    // The four reasons a body cannot be quoted. Not interchangeable: three are
    // facts about the source, one is a decision one of us made.
    notQuotable: S('غير قابل للاقتباس', 'Not quotable'),
    notQuotableDeleted: S(
      'حُذف من يوتيوب — محفوظ للعدّ فقط، ولا يُقتبس.',
      'Deleted on YouTube — kept for the counts, never quoted.',
    ),
    notQuotableHeld: S(
      'موقوف للمراجعة — لم يُبتّ فيه بعد، فلا يُقتبس.',
      'Held for review — undecided, so not quotable yet.',
    ),
    notQuotableSpam: S('مُعلَّم كمزعج، فلا يُقتبس.', 'Marked as spam, so not quotable.'),
    notQuotableHidden: S(
      'أخفاه أحدنا من أسطح الاقتباس. النص محفوظ في المخزن ولم يُحذف.',
      'One of us hid it from quotable surfaces. The text is still in the store; nothing was deleted.',
    ),
    // The body is genuinely absent from the payload, not merely undisplayed —
    // the API never sent it. Saying "hidden" would be a lie about where it is.
    bodyWithheld: S('النص غير مُرسَل', 'Body not sent'),
    commentThreadReply: S('ردّ داخل نقاش', 'Reply in a thread'),
    // The visible half of the quotability rule. `hidden` is a decision one of us
    // made, so it is marked in the row rather than folded into the status chip —
    // the status still says `live`, because on YouTube it is.
    hiddenMarker: S('أخفاه أحدنا', 'Hidden by us'),
    filterPhrase: S('عبارة بالنص', 'Exact phrase'),
    phrasePlaceholder: S('عبارة كما وردت…', 'A phrase, as written…'),
    searchAction: S('ابحث', 'Search'),
    commentLikes: S('إعجابات', 'Likes'),
    commentNotFound: S('لا تعليق بهذا المعرّف', 'No comment with that ID'),
    commentActions: S('أفعال التعليق: تمييز وشطب وترشيح وإخفاء', 'Comment actions: star, strike, nominate, hide'),

    columns: {
      // Snapshots
      snapshotTitle: S('الصفحة المحفوظة', 'Captured page'),
      snapshotTitle_def: S(
        'عنوان الصفحة وقت التقاطها. افتحه لترى النسخة وسلسلة المحاولات ومن استشهد بها.',
        'The page’s title when it was captured. Opens the copy, the attempt chain, and who cited it.',
      ),
      captureState: S('حالة الالتقاط', 'Capture'),
      captureState_def: S(
        'هل نجح حفظ نسخة من الصفحة. «إعادة محاولة» ما زالت تعمل، أما «فشل» فتعني لا نسخة عندنا.',
        'Whether a copy of the page was saved. “Retrying” is still working; “failed” means we hold no copy.',
      ),
      capturedAt: S('تاريخ الالتقاط', 'Captured'),
      capturedAt_def: S(
        'متى أُخذت النسخة — وليس متى نُشرت الصفحة.',
        'When the copy was taken — not when the page was published.',
      ),
      domain: S('النطاق', 'Domain'),
      domain_def: S(
        'الموقع الذي جاءت منه الصفحة، مستخرَجًا من الرابط.',
        'The site the page came from, read off the URL.',
      ),
      citedByCount: S('استُشهد بها', 'Cited by'),
      citedByCount_def: S(
        'كم ادّعاءً أو حدثًا يستند إلى هذه النسخة. الرقم هو حجم ما يسقط لو ضاع الإيصال.',
        'How many claims or events rest on this capture. The number is how much falls over if the receipt is lost.',
      ),
      mirrorState: S('نسخة المرآة', 'Mirror'),
      mirrorState_def: S(
        'هل تحتفظ أرشيفات مستقلة (Wayback أو archive.today) بالرابط نفسه. إيصال ثانٍ، لا بديل عن إيصالنا.',
        'Whether an independent archive (Wayback, archive.today) also holds the URL. A second receipt, not a substitute for ours.',
      ),

      // Comments
      comment: S('التعليق', 'Comment'),
      comment_def: S(
        'نصّ التعليق كما نشره صاحبه. التعليقات غير القابلة للاقتباس لا يُرسَل نصّها أصلًا.',
        'The comment as its author posted it. For comments that cannot be quoted, the text is never sent.',
      ),
      commentStatus: S('الحالة', 'Status'),
      commentStatus_def: S(
        'حالة التعليق على يوتيوب. حالة واحدة فقط تسمح بالاقتباس.',
        'The comment’s state on YouTube. Exactly one state allows quoting.',
      ),
      likes: S('إعجابات', 'Likes'),
      likes_def: S(
        'عدد الإعجابات وقت آخر جمع للبيانات، لا الآن.',
        'The like count as of the last harvest, not as of now.',
      ),
      publishedAt: S('تاريخ النشر', 'Posted'),
      publishedAt_def: S('متى نشر صاحبه التعليق.', 'When its author posted it.'),
      theme: S('الموضوع', 'Theme'),
      theme_def: S(
        'العنقود الموضوعي الذي وقع فيه التعليق حسب قراءة النموذج، لا تصنيفًا بشريًا.',
        'The theme cluster the comment landed in per the model’s reading, not a human classification.',
      ),
      video: S('الفيديو', 'Video'),
      video_def: S('الفيديو الذي نُشر التعليق تحته.', 'The video the comment was posted under.'),
      quote: S('اقتباس', 'Quote'),
      quote_def: S(
        'نسخ نصّ التعليق للاستشهاد به. معطّل حين لا يجوز الاقتباس، والسبب مكتوب في عمود الحالة.',
        'Copies the comment’s text to cite it. Disabled when quoting isn’t allowed, and the reason is written in the status column.',
      ),
    },
  },

  empty: {
    comments: S(
      'لا تعليقات مطابقة. التعليقات تُجمَع من يوتيوب دوريًا، ولا تُكتب هنا.',
      'No comments match. Comments are harvested from YouTube on a schedule; none are written here.',
    ),
  },
}

/* ------------------------------------------------------------------ */

function project(tree, lang) {
  if (tree && typeof tree === 'object' && 'ar' in tree && 'en' in tree) return tree[lang]
  const out = {}
  for (const [k, v] of Object.entries(tree)) out[k] = project(v, lang)
  return out
}

/** Additions only: an existing key keeps its authored value. */
function mergeAdditive(target, additions, path = []) {
  let added = 0
  for (const [k, v] of Object.entries(additions)) {
    if (v && typeof v === 'object') {
      target[k] ??= {}
      added += mergeAdditive(target[k], v, [...path, k])
    } else if (!(k in target)) {
      target[k] = v
      added += 1
    }
  }
  return added
}

for (const lang of ['ar', 'en']) {
  const file = join(LOCALES, `${lang}.json`)
  const bundle = JSON.parse(readFileSync(file, 'utf8'))
  const added = mergeAdditive(bundle, project(WP11, lang))
  writeFileSync(file, `${JSON.stringify(bundle, null, 2)}\n`, 'utf8')
  console.log(`${lang}.json: +${added} keys`)
}
