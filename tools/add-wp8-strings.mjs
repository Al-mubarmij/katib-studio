#!/usr/bin/env node
/**
 * WP8 — Hardening & handover: the chrome strings (spec 15 WP8, 13 §§5–7).
 *
 * Same shape as `add-wp1-strings.mjs`: one paired tree, projected into `ar.json`
 * and `en.json`, additions only. Arabic is authored here, not translated from the
 * English — a table where the Arabic is a rendering of an English original reads
 * like a rendering of an English original (12 §8.6).
 *
 * Two copy patterns govern almost everything below, and they are NOT the same one:
 *
 *   - **Errors** are a triplet (13 §7): ما حدث → أثره → الخطوة التالية. The arrow
 *     is literal. Where there is no next step the user can take, the slot carries
 *     what the *system* will do instead — never an invented action.
 *   - **Degraded banners** are five slots (06 §10): what · since when · consequence ·
 *     what the system is doing · what you can do. Longer than an error, on purpose:
 *     a persistent state has to survive being read once and lived with for an hour.
 *
 * The offline copy is where the two meet, and it is the one place in this table
 * that states a product law rather than a status: a decision is never queued and
 * replayed when the connection returns. Authority requires liveness (14 §9), so
 * the refusal has to be legible as a rule, not as a glitch.
 *
 *   node tools/add-wp8-strings.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LOCALES = join(ROOT, 'app/src/locales')

const S = (ar, en) => ({ ar, en })

const WP8 = {
  // ── Connectivity: the stale-snapshot banner (14 §9, 06 §10) ───────────────
  offline: {
    // Five slots. `at` arrives pre-formatted by the caller (13 §4: relative under
    // seven days, absolute after) so no ICU date skeleton is needed here.
    staleTitle: S('أنت تقرأ لقطة محفوظة، لا بيانات حيّة.', 'You are reading a saved snapshot, not live data.'),
    staleBody: S(
      'آخر قراءة وصلت إلى الخادم كانت {at}. الأرقام المعروضة مجمّدة عند تلك اللحظة، والقرارات معطّلة لأن السلطة تتطلّب اتصالًا حيًّا. Deewan يعيد المحاولة مع كل قراءة. → تحقّق من الاتصال ثم أعد التحميل.',
      'The last read that reached the server was {at}. The numbers on screen are frozen at that moment, and decisions are disabled because authority requires a live connection. Deewan retries on every read. → Check your connection, then reload.',
    ),
    unreachableTitle: S('تعذّر الوصول إلى الخادم.', "Couldn't reach the server."),
    unreachableBody: S(
      'لا لقطة محفوظة لهذه الشاشة، فلا شيء معروض الآن — هذا نقص ظاهر لا عطل صامت. Deewan يعيد المحاولة مع كل قراءة. → تحقّق من الاتصال ثم أعد التحميل.',
      'There is no saved snapshot for this screen, so nothing is shown right now — a visible gap, not a silent failure. Deewan retries on every read. → Check your connection, then reload.',
    ),
    reload: S('أعد التحميل', 'Reload'),
    // The install affordance (14 §9). Shown only where the browser offers it.
    installTitle: S('ثبّت Deewan على الجهاز', 'Install Deewan on this device'),
    installBody: S(
      'يفتح من الشاشة الرئيسية في نافذته الخاصة، ويحتفظ بآخر لقطة من «اليوم» لتقرأها حين تنقطع الشبكة.',
      'Opens from the home screen in its own window, and keeps the last Today snapshot readable when the network drops.',
    ),
  },

  errors: {
    // The refusal the spec asks the *button* to explain (14 §9). It names the rule,
    // not the outage: someone who reads this twice should learn why Deewan works
    // this way, not just that it is broken right now.
    offlineWrite: S(
      'لا اتصال بالخادم، ولم يُرسَل هذا الإجراء. القرارات لا تُحفَظ في طابور ولا تُعاد لاحقًا — السلطة تتطلّب اتصالًا حيًّا لحظة وقوع الفعل، لأن الخادم يفحص المصفوفة ومهلة التروّي ونطاق الأثر في تلك اللحظة نفسها. → أعد المحاولة حين يعود الاتصال.',
      'There is no connection to the server, and this action was not sent. Decisions are never queued or replayed later — authority requires a live connection at the moment the act lands, because the server checks the signing matrix, the cool-down and the blast radius at exactly that moment. → Try again when the connection returns.',
    ),
    offlineWriteShort: S('يتطلّب اتصالًا حيًّا', 'Needs a live connection'),
  },

  // ── The keyboard-shortcuts sheet (03 §10, 12 §7) ──────────────────────────
  // Every binding listed here is one that exists in the code. A sheet that
  // documents an aspiration is worse than no sheet: it teaches a key that does
  // nothing, and the person blames themselves.
  keys: {
    title: S('اختصارات لوحة المفاتيح', 'Keyboard shortcuts'),
    subtitle: S(
      'ما هو مُنفَّذ اليوم. الاختصارات التي تصفها المواصفة ولم تُبنَ بعد مذكورة في آخر القائمة بصراحة.',
      'What is wired today. Shortcuts the spec describes but which are not built yet are named honestly at the end.',
    ),
    open: S('افتح قائمة الاختصارات', 'Open keyboard shortcuts'),
    close: S('أغلق', 'Close'),
    globalGroup: S('في كل مكان', 'Everywhere'),
    benchGroup: S('طاولة الاقتران', 'The pairing bench'),
    pendingGroup: S('لم تُبنَ بعد', 'Not built yet'),
    escape: S('أغلق أي لوحة أو قائمة مفتوحة', 'Close any open panel or sheet'),
    tab: S('تنقّل بين العناصر القابلة للتركيز', 'Move between focusable elements'),
    shortcutsSheet: S('افتح هذه القائمة', 'Open this sheet'),
    benchMove: S('تنقّل بين المستندات', 'Move between documents'),
    benchPick: S('اختر المرشّح الأول أو الثاني أو الثالث', 'Pick the first, second or third candidate'),
    benchConfirm: S('أكّد الاقتران المفتوح', 'Confirm the open pairing'),
    benchUndo: S('تراجع عن آخر اقتران', 'Undo the last pairing'),
    pendingSearch: S('البحث الشامل — يصل مع WP5', 'Omnisearch — lands with WP5'),
    pendingDiff: S('التنقّل بين الفروق والنسخ — يصل مع Reader', 'Diff and version navigation — lands with the Reader'),
  },

  // ── Settings → Notifications: quiet hours (03 §9, 06 §11) ─────────────────
  // Read-only in WP8. The rules are real rows in the store; what does not exist
  // is any endpoint that writes them, and the page says so rather than rendering
  // a control that would silently do nothing.
  notifications: {
    title: S('التنبيهات', 'Notifications'),
    subtitle: S(
      'أي قناة تصلك، وعند أي درجة، ومتى تصمت. خدمة واحدة تملك الميزانية وساعات الهدوء عبر القنوات الثلاث — لا تقرّر كل قناة على حدة.',
      'Which channel reaches you, at what severity, and when it stays quiet. One service owns the budget and the quiet hours across all three channels — they do not each decide alone.',
    ),
    channel: S('القناة', 'Channel'),
    // Channel names are chrome, not a vocabulary family — there is no `channel`
    // family in contracts/vocabulary.json, and minting one to hold three labels
    // would put a product word in the generated bundle where a contract change
    // is the only way to edit it. Kebab keys match the stored column values.
    channels: {
      'web-push': S('دفع الويب', 'Web push'),
      telegram: S('تلغرام', 'Telegram'),
      email: S('البريد', 'Email'),
    },
    severity: S('الدرجة الدنيا', 'Minimum severity'),
    state: S('الحالة', 'State'),
    quietHours: S('ساعات الهدوء', 'Quiet hours'),
    lastDelivered: S('آخر تسليم', 'Last delivered'),
    enabled: S('مُفعَّلة', 'On'),
    disabled: S('موقوفة', 'Off'),
    quietRange: S('من {start} إلى {end}', '{start} to {end}'),
    quietNone: S('بلا ساعات هدوء', 'No quiet hours'),
    overrideOn: S('يتجاوز ساعات الهدوء', 'Overrides quiet hours'),
    overrideNote: S(
      'التنبيهات المانعة تتجاوز الصمت عمدًا: العطل الذي يوقف العمل لا ينتظر الصباح.',
      'Blocking alerts break the silence on purpose: a failure that stops the work does not wait for morning.',
    ),
    budgetTitle: S('ميزانية المقاطعات', 'Interrupt budget'),
    budgetBody: S(
      'خمس مقاطعات في اليوم افتراضًا، محسوبة مرة واحدة عبر القنوات الثلاث. دفعة واحدة ثم صمت — لا تكرار للشيء نفسه على ثلاث قنوات.',
      'Five interrupts a day by default, counted once across all three channels. One push then silence — never the same thing three times over.',
    ),
    readOnlyTitle: S('هذه الصفحة للقراءة فقط الآن', 'This page is read-only for now'),
    readOnlyBody: S(
      'القواعد معروضة كما هي مخزَّنة، ولا يوجد بعد مسار يكتبها من الويب. تعديلها اليوم يمرّ بالتشغيل. → راجع دليل المشغّل.',
      'The rules are shown exactly as stored, and there is no write path from the web yet. Changing one today goes through Operations. → See the operator runbook.',
    ),
    pushEnrolTitle: S('تسجيل الدفع على هذا المتصفّح لم يُبنَ بعد', 'Push enrolment in this browser is not built yet'),
    pushEnrolBody: S(
      'يستقبل عامل الخدمة الدفعات ويفتح الشاشة الصحيحة عند النقر، لكن لا يوجد مفتاح VAPID على الخادم ولا نقطة تسجيل تحفظ الاشتراك — فلا شيء يُرسِل إليه. القواعد أدناه تصف ما ستفعله الخدمة حين تُبنى. → التفاصيل في دليل المشغّل.',
      'The service worker receives pushes and opens the right screen when one is tapped, but there is no VAPID key on the server and no endpoint that stores a subscription — so nothing can send to it. The rules below describe what the service will do once it is built. → Details in the operator runbook.',
    ),
  },

  // ── The operator runbook page (15 WP8, 16 §10) ────────────────────────────
  // Written for someone who cannot spell SSH (01 T2). Every procedure is one a
  // person can carry out from this screen or from a phone, and every claim about
  // what Deewan does is one this build actually does.
  // `ops.runbook` is the nav label; `runbook.*` below is the page's own copy.
  // Split because the label appears in the Operations index beside `ops.journal`
  // and `ops.health`, and those are all one namespace.
  ops: {
    runbook: S('دليل المشغّل', 'Operator runbook'),
  },

  runbook: {
    title: S('دليل المشغّل', 'Operator runbook'),
    subtitle: S(
      'ما تفعله حين يتعطّل شيء، ومن يقرّر، وما الذي يستطيع Deewan تدبّره وحده. لا يفترض هذا الدليل أي معرفة تقنية.',
      'What to do when something breaks, who decides, and what Deewan handles on its own. It assumes no technical knowledge.',
    ),
    beforeProductionTitle: S('قبل أي نشر خارج شبكتك', 'Before any deployment leaves your own network'),
    beforeProductionBody: S(
      'تسجيل الدخول في هذا البناء يقبل اسم مستخدم موجودًا ونشطًا دون التحقّق من مفتاح مرور. هذا أضعف مما تصفه المواصفة، وهو مقصود ومُسجَّل (D-004 و D-009) للبناء على الشبكة المحلية وحدها. لا تنشر هذا البناء على عنوان عام قبل تفعيل مفاتيح المرور.',
      'Sign-in in this build accepts a username that exists and is active, without checking a passkey. That is weaker than the spec describes, and it is deliberate and recorded (D-004, D-009) for local-network builds only. Do not deploy this build to a public address before passkeys are switched on.',
    ),
    beforeProductionSeverity: S('يوقف النشر', 'Blocks deployment'),
    drillsTitle: S('تمارين التعطيل', 'Degraded-mode drills'),
    drillsBody: S(
      'أوقِف كل خدمة عمدًا وتأكّد أن الشاشة تقولها. الاختبار ينجح حين يظهر النقص، ويفشل حين تبدو الشاشة سليمة رغم توقّف الخدمة.',
      'Stop each service on purpose and confirm the screen says so. The drill passes when the gap is visible, and fails when the screen looks healthy while the service is down.',
    ),
    drillStore: S('أوقِف متجر البيانات', 'Stop the read-model store'),
    drillStoreExpect: S(
      'كل قائمة ترجع فارغة مع سبب مكتوب، ولا تظهر أي صفحة رقمًا مخترَعًا ولا شاشة خطأ عامة.',
      'Every list comes back empty with a written reason; no page shows an invented number and none falls to a generic error screen.',
    ),
    drillNetwork: S('اقطع الشبكة عن المتصفّح', 'Cut the browser off the network'),
    drillNetworkExpect: S(
      'شريط «لقطة محفوظة» يظهر بوقت آخر قراءة، وأزرار القرارات ترفض وتشرح السبب بدل أن تحفظ في طابور.',
      'The saved-snapshot banner appears with the time of the last read, and decision buttons refuse and explain why instead of queueing.',
    ),
    drillProvider: S('أوقِف مزوّد النموذج', 'Stop the model provider'),
    drillProviderExpect: S(
      'صفّ «انتباه» في «اليوم» يذكر التوقّف وأثره: أعمال الكتابة تنتظر، والبوابات لا تُفتح بدون فحوصها.',
      'The Attention row on Today names the outage and its effect: writing work waits, and gates do not open without their checks.',
    ),
    whoDecidesTitle: S('من يقرّر', 'Who decides'),
    whoDecidesBody: S(
      'الأدوار مفروضة على الخادم لا في الواجهة. إن رفض إجراء، فالرفض حقيقي — لا يفتحه إعادة تحميل الصفحة ولا متصفّح آخر.',
      'Roles are enforced on the server, not in the interface. If an action is refused, the refusal is real — reloading the page or using another browser will not open it.',
    ),
    escalateTitle: S('حين لا يكفي هذا الدليل', 'When this runbook is not enough'),
    escalateBody: S(
      'سجّل ما رأيته على الشاشة حرفيًا، والوقت، وما كنت تحاول فعله. سجلّ الأحداث في «التشغيل» يحتفظ بالباقي — وهو سجل بالإضافة فقط، فلا شيء يُمحى.',
      'Write down exactly what the screen said, the time, and what you were trying to do. The journal under Operations keeps the rest — it is append-only, so nothing is erased.',
    ),
    notBuiltTitle: S('ما لم يُبنَ بعد من هذا الدليل', 'What this runbook does not cover yet'),
    notBuiltBody: S(
      'أدلّة الأعطال لكل مزوّد على حدة، وأزمنة المراحل المتوقّعة، وتمرين استعادة النسخ الاحتياطية — كلها تحتاج أسطحًا لم تُبنَ. → لا تعتمد على هذه الصفحة فيها.',
      'Per-provider outage playbooks, expected stage wall-clocks, and the backup restore drill all need surfaces that are not built. → Do not rely on this page for them.',
    ),
  },

  // ── In-app help stubs (15 WP8) ────────────────────────────────────────────
  help: {
    title: S('المساعدة', 'Help'),
    subtitle: S('ماذا تعني هذه الشاشة، ومن أين تأتي أرقامها.', 'What this screen means, and where its numbers come from.'),
    whyEverything: S(
      'أي رقم على أي شاشة يفتح لوحة «لماذا؟» تعرض مصدره وطريقة حسابه. إن لم يفتح، فذلك خلل — أبلغ عنه.',
      'Any number on any screen opens a Why panel showing its source and how it was computed. If one does not, that is a defect — report it.',
    ),
    keyboardLink: S('اختصارات لوحة المفاتيح', 'Keyboard shortcuts'),
    runbookLink: S('دليل المشغّل', 'Operator runbook'),
  },
}

/* ------------------------------------------------------------------ *
 * Merge (identical to add-wp1-strings.mjs)
 * ------------------------------------------------------------------ */

/** Split the paired tree into one tree per language. */
function project(node, lang) {
  if (node && typeof node === 'object' && 'ar' in node && 'en' in node) return node[lang]
  const out = {}
  for (const [k, v] of Object.entries(node)) out[k] = project(v, lang)
  return out
}

/** Deep merge, additions only — an existing authored value is never overwritten. */
function mergeInto(base, add, path = [], kept = []) {
  for (const [k, v] of Object.entries(add)) {
    const here = [...path, k]
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      base[k] = base[k] && typeof base[k] === 'object' ? base[k] : {}
      mergeInto(base[k], v, here, kept)
    } else if (k in base) {
      kept.push(here.join('.'))
    } else {
      base[k] = v
    }
  }
  return kept
}

for (const lang of ['ar', 'en']) {
  const file = join(LOCALES, `${lang}.json`)
  const table = JSON.parse(readFileSync(file, 'utf8'))
  const kept = mergeInto(table, project(WP8, lang))
  writeFileSync(file, `${JSON.stringify(table, null, 2)}\n`, 'utf8')
  console.log(`✓ ${lang}.json updated${kept.length ? ` (kept ${kept.length} existing: ${kept.slice(0, 5).join(', ')}…)` : ''}`)
}
