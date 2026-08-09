#!/usr/bin/env node
/**
 * WP7 — the Settings config surfaces (spec 03 §9, 04 §9).
 *
 * Same shape as `add-wp10-strings.mjs`: one paired tree projected into
 * `ar.json` and `en.json`, additions only, Arabic authored rather than
 * translated. A key already present keeps its authored value — several
 * (`settings.changedFromDefault`, `settings.advanced`, `settings.viewHistory`)
 * were written in an earlier phase against `Form.tsx`'s config slot and are
 * deliberately reused rather than shadowed.
 *
 * Three rules shape most of this copy:
 *
 *   - **Read-only is stated once, in full, and never softened.** Spec 04 §9
 *     makes saving a config field a confirm-class decision, so the write is
 *     `POST /api/decisions` and does not exist yet. The banner names the gap
 *     and where the write will live; it does not say "coming soon", which is a
 *     promise the copy cannot keep.
 *   - **An absence says which absence it is.** "No audit report is recorded
 *     against this change" and "this change needed no audit report" are
 *     different sentences, and the product may not render the second when it
 *     means the first. Likewise a connection with no key versus a connection
 *     whose key is hidden.
 *   - **A consequence rides with every state** (13 §1.2). A lane that is
 *     degraded, a grant that is expiring, a field that is red-line — each says
 *     what that means for the person reading, not only what it is called.
 *
 * The red-line notice itself is NOT authored here: it already exists as
 * `decisions.types.residency-change.auditReportNotice`, generated from
 * `contracts/decision-types.json`. Re-authoring it would let the warning shown
 * before a change and the warning shown beside its history drift apart.
 *
 * English chrome uses curly apostrophes throughout (13 §2).
 *
 *   node tools/add-wp7-settings-strings.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LOCALES = join(ROOT, 'app/src/locales')

const S = (ar, en) => ({ ar, en })

const WP7 = {
  settings: {
    // ── The index (03 §9 calls this route "index" and nothing more) ─────────
    indexSubtitle: S(
      'ما يمكن ضبطه في هذا النظام، وأين يُضبط. كل سطح هنا للقراءة الآن — التغيير قرار يُوقَّع، لا حقل يُحرَّر.',
      'What can be tuned in this system, and where. Every surface here is read-only for now — a change is a signed decision, not an edited field.',
    ),
    surfaces: S('أسطح الإعدادات', 'Settings surfaces'),
    fieldCount: S(
      '{count, plural, zero{لا حقول} one{حقل واحد} two{حقلان} few{# حقول} many{# حقلًا} other{# حقل}}',
      '{count, plural, =0 {No fields} one {# field} other {# fields}}',
    ),
    changeCount: S(
      '{count, plural, zero{لا تغييرات} one{تغيير واحد} two{تغييران} few{# تغييرات} many{# تغييرًا} other{# تغيير}}',
      '{count, plural, =0 {Never changed} one {# change} other {# changes}}',
    ),
    redLineSurface: S('يحمل إعدادًا في الخط الأحمر', 'Carries a red-line setting'),

    // ── The generic config form (04 §9) ─────────────────────────────────────
    readOnlyTitle: S('هذه الصفحة للقراءة فقط', 'This page is read-only'),
    readOnlyBody: S(
      'القيم معروضة كما هي مخزّنة. تغيير أيّ حقل قرار من فئة التأكيد (04 §9) يمرّ من باب الكتابة الوحيد — POST /api/decisions — وهذا الباب لم يُفتح للإعدادات بعد. لا يوجد هنا زر يحفظ شيئًا.',
      'Values are shown exactly as stored. Changing any field is a confirm-class decision (04 §9) that goes through the single write door — POST /api/decisions — and that door is not open for settings yet. There is no button here that saves anything.',
    ),
    tabsLabel: S('عرض ملف الإعدادات', 'Config file view'),
    tabFields: S('الحقول', 'Fields'),
    tabHistory: S('سجل التغييرات', 'Change history'),
    defaultIs: S('المبدئي {value}', 'Default {value}'),
    atDefault: S('عند المبدئي', 'At default'),
    // A `boolean` config field stores the literal `true`/`false` the file
    // carries. There is no `boolean` vocabulary family — these are two words,
    // not an enum anything else renders — so they live here.
    booleanTrue: S('مسموح', 'Allowed'),
    booleanFalse: S('ممنوع', 'Not allowed'),
    range: S('بين {min} و{max}', 'Between {min} and {max}'),
    cascadeIfChanged: S('لو تغيّر:', 'If changed:'),
    redLineField: S('خط أحمر', 'Red line'),
    redLineFieldHelp: S(
      'تغيير هذا الحقل يُنشئ تقرير تدقيق يُحفظ.',
      'Changing this field generates a retained audit report.',
    ),
    humanOnly: S('بيد المالك وحده', 'Owner only'),
    humanOnlyHelp: S(
      'لا يكفي امتلاك سلطة الضبط — هذا الحقل يستوجب المالك.',
      'Holding config authority is not enough — this field requires the Owner.',
    ),
    lastChangedBy: S('آخر تغيير {when} على يد {who}', 'Last changed {when} by {who}'),
    neverChanged: S('لم يتغيّر منذ إنشائه.', 'Unchanged since it was created.'),
    changedTimes: S(
      '{count, plural, zero{لم يتغيّر} one{تغيّر مرة} two{تغيّر مرتين} few{تغيّر # مرات} many{تغيّر # مرة} other{تغيّر # مرة}}',
      '{count, plural, =0 {Never changed} one {Changed once} other {Changed # times}}',
    ),

    // ── The advanced disclosure (04 §9: "transparency without hand-editing") ─
    rawFileNote: S(
      'الملف كما هو مخزّن. معروض للشفافية لا للتحرير — التحرير اليدوي يتجاوز سجل التغييرات.',
      'The file exactly as stored. Shown for transparency, not for editing — hand-editing bypasses the change history.',
    ),
    noRawFile: S(
      'لا نسخة خام محفوظة لهذا السطح. الحقول أعلاه هي كل ما يعرفه المتجر عنه.',
      'No raw file is stored for this surface. The fields above are everything the store knows about it.',
    ),

    // ── Red line & the audit report (03 §9, 15 WP7 acceptance 3) ────────────
    auditNoticeTitle: S('تغيير في الخط الأحمر', 'Red-line change'),
    auditReportRef: S('تقرير التدقيق {ref}', 'Audit report {ref}'),
    auditReportMissing: S(
      'لا مرجع تقرير تدقيق مسجَّل مع هذا التغيير. التغيير محفوظ، والتقرير ليس — هذا نقص في الأثر، لا غياب لتقرير غير مطلوب.',
      'No audit-report reference is recorded against this change. The change is stored; the report is not — that is a gap in the trail, not a report that was never required.',
    ),

    // ── The change-history tab ──────────────────────────────────────────────
    removedField: S('حقل لم يعد في الملف', 'Field no longer in the file'),
    fromTo: S('{from} ← {to}', '{from} → {to}'),
    viaDecision: S('عبر قرار', 'Via decision'),
    noDecisionRecorded: S('بلا قرار مسجَّل', 'No decision recorded'),

    // ── Routing & residency (03 §9) ─────────────────────────────────────────
    lanes: S('مسارات العمل', 'Worker lanes'),
    lanesSubtitle: S(
      'أين يجوز إرسال المادة، ومن يشغّلها. التصريح هو أعلى درجة إقامة يحملها المسار — لا ما يحمله عادةً.',
      'Where material may be dispatched, and what runs it. Clearance is the highest residency a lane may carry — not what it usually carries.',
    ),
    laneRedLine: S(
      'تغيير تصريح هذا المسار يحرّك حدود الإقامة.',
      'Changing this lane’s clearance moves where content may go.',
    ),

    // ── The show manifest (03 §9, 02 §8) ────────────────────────────────────
    showProfile: S('بيان البرنامج', 'Show manifest'),
    showProfileSubtitle: S(
      'الحقائق التي لا يجوز لأي عنصر واجهة أن يثبّتها في شفرته (02 §8). تُقرأ من هنا، دائمًا.',
      'The facts no UI element may hardcode (02 §8). They are read from here, always.',
    ),
    manifestFixed: S('ثابت', 'Fixed'),
    manifestEditable: S('قابل للضبط', 'Configurable'),

    // ── Connections (03 §9, 14 §115) ────────────────────────────────────────
    connectionsSubtitle: S(
      'حالة الوصلات الخارجية وصحّتها. لا يعرض هذا النظام مفتاحًا كاملًا ولا يُرجعه من الخادم — الأربعة الأخيرة فقط، وهي مخزّنة مقنّعة أصلًا.',
      'The state and health of external connections. This system never shows a full key and never returns one from the server — only the last four characters, stored already masked.',
    ),
    connectionScope: S('ما يسمح به', 'What this permits'),
    connectionConsequence: S('ما يتوقف حين تسقط', 'What stops while it is down'),
    connectionKey: S('المفتاح', 'Key'),
    connectionNoKey: S(
      'لا مفتاح — هذا التفويض لا يحمل واحدًا',
      'No key — this grant carries none',
    ),
    granted: S('مُنح', 'Granted'),
    expires: S('ينتهي', 'Expires'),
    lastProbe: S('آخر فحص', 'Last checked'),
    lastOk: S('آخر مرة عملت', 'Last healthy'),
    neverProbed: S('لم تُفحص بعد', 'Never checked'),
    neverOk: S('لم تعمل قط', 'Never healthy'),
    reconnectTitle: S('إعادة الوصل تحدث خارج هذه الصفحة', 'Reconnecting happens outside this page'),
    reconnectBody: S(
      'تفويض جديد أو مفتاح جديد يُضبط على الخادم، لا من المتصفح — الأسرار تبقى في مخزن أسرار الخادم (14 §115). هذه الصفحة تقول الحالة، ولا تغيّرها.',
      'A new grant or a new key is set on the server, not from the browser — secrets stay in the VPS secret store (14 §115). This page reports state; it does not change it.',
    ),

    // ── Table columns: one sentence each, mandatory (13 §4) ─────────────────
    columns: {
      when: S('متى', 'When'),
      when_def: S('لحظة تطبيق التغيير كما سجّلها المتجر.', 'When the change was applied, as the store recorded it.'),
      setting: S('الإعداد', 'Setting'),
      setting_def: S('أي حقل تحرّك — بمساره داخل الملف.', 'Which field moved, by its path inside the file.'),
      change: S('من ← إلى', 'From → to'),
      change_def: S('القيمة قبل التغيير والقيمة بعده، كما خُزّنتا.', 'The value before and the value after, as both were stored.'),
      who: S('مَن', 'Who'),
      who_def: S('الشخص الذي طبّق التغيير، والقرار الذي استند إليه إن وُجد.', 'The person who applied the change, and the decision behind it if there was one.'),
      cascade: S('الأثر', 'Downstream'),
      cascade_def: S('ما فعله هذا التغيير بما بُني قبله — نفس أصناف نطاق الأثر الأربعة (04 §6).', 'What this change did to what already existed — the same four blast-radius classes (04 §6).'),
      note: S('الملاحظة', 'Note'),
      note_def: S('سبب التغيير بكلمات مَن أجراه، إن كتب واحدًا.', 'Why it changed, in the words of whoever made it — when they wrote one.'),
      lane: S('المسار', 'Lane'),
      lane_def: S('اسم المسار والعامل الذي يشغّله.', 'The lane’s name and the worker that runs it.'),
      clearance: S('التصريح', 'Clearance'),
      clearance_def: S('أعلى درجة إقامة يجوز لهذا المسار أن يحملها.', 'The highest residency tier this lane is permitted to carry.'),
      defaultTier: S('الدرجة المبدئية', 'Default tier'),
      defaultTier_def: S('الدرجة التي يوسم بها العمل هنا ما لم يُقل غير ذلك.', 'The tier work is labelled with here unless something says otherwise.'),
      laneState: S('الحالة', 'State'),
      laneState_def: S('هل المسار يعمل الآن، أم يعمل بنقص، أم متوقف.', 'Whether the lane is running now, running degraded, or down.'),
      laneNote: S('ما هو', 'What it is'),
      laneNote_def: S('وصف المسار بكلمات مَن أعدّه.', 'What the lane is for, in the words of whoever configured it.'),
      manifestKey: S('الحقيقة', 'Fact'),
      manifestKey_def: S('اسم الحقيقة كما يقرأها النظام من البيان.', 'The name the system reads this fact by, from the manifest.'),
      manifestValue: S('القيمة', 'Value'),
      manifestValue_def: S('القيمة المخزّنة، معروضة كما هي.', 'The stored value, rendered as stored.'),
      manifestFixedCol: S('قابل للضبط؟', 'Configurable?'),
      manifestFixedCol_def: S('هل يقبل هذا الحقل الضبط أصلًا، أم هو ثابت بحكم التصميم.', 'Whether this fact can be configured at all, or is fixed by design.'),
    },
  },

  empty: {
    settingsIndex: S(
      'تظهر أسطح الإعدادات حين يقرأ النظام ملفات الضبط من المتجر. لم يُقرأ أي ملف بعد.',
      'Settings surfaces appear once the system reads its config files from the store. None have been read yet.',
    ),
    configFields: S(
      'يمتلئ هذا السطح حين تُسجَّل حقوله في المتجر. الملف معروف، وحقوله ليست — افتح النسخة الخام أدناه لترى ما هو مخزّن فعلًا.',
      'This surface fills once its fields are registered in the store. The file is known; its fields are not — open the raw view below to see what is actually stored.',
    ),
    configHistory: S(
      'يظهر هنا كل تغيير طُبّق على هذا الملف، أحدثه أولًا. لم يتغيّر شيء بعد — وهذه إجابة، لا فراغ.',
      'Every change applied to this file appears here, newest first. Nothing has changed yet — which is an answer, not a blank.',
    ),
    routingLanes: S(
      'تظهر المسارات حين يُعرَّف عامل ويُمنح تصريح إقامة. لا مسار معرَّف بعد.',
      'Lanes appear once a worker is defined and given a residency clearance. None are defined yet.',
    ),
    showProfile: S(
      'يمتلئ بيان البرنامج من ملف البيان. لم يُقرأ بعد — وحتى يُقرأ، لا شيء في الواجهة يفترض اسمًا أو لغةً أو سلطة.',
      'The show manifest fills from the manifest file. It has not been read yet — and until it is, nothing in the UI assumes a name, a language, or an authority.',
    ),
    connections: S(
      'تظهر الوصلات حين يُربط تفويض أو مفتاح على الخادم. لا وصلة مسجّلة بعد.',
      'Connections appear once a grant or a key is attached on the server. None are registered yet.',
    ),
  },
}

/** Project the paired tree down to one language. */
function project(tree, lang) {
  const out = {}
  for (const [k, v] of Object.entries(tree)) {
    if (v && typeof v === 'object' && !('ar' in v && 'en' in v)) out[k] = project(v, lang)
    else out[k] = v[lang]
  }
  return out
}

/** Additions only: an existing key keeps its authored value. */
function mergeAdditive(target, additions) {
  let added = 0
  for (const [k, v] of Object.entries(additions)) {
    if (v && typeof v === 'object') {
      target[k] ??= {}
      added += mergeAdditive(target[k], v)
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
  const added = mergeAdditive(bundle, project(WP7, lang))
  writeFileSync(file, `${JSON.stringify(bundle, null, 2)}\n`, 'utf8')
  console.log(`${lang}.json: +${added} keys`)
}
