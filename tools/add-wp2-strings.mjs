#!/usr/bin/env node
/**
 * Merge the WP2 (Intake & Pairing) copy into the file-13 tables.
 *
 * Same shape as `add-wp1-strings.mjs`: one source where every key carries its
 * Arabic and its English together, so a missing translation is impossible to
 * introduce. Arabic is authored, not translated — several of these read
 * differently in each language because that is what each language wants.
 *
 *   node tools/add-wp2-strings.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const LOCALES = join(ROOT, 'app/src/locales')

const S = (ar, en) => ({ ar, en })

const WP2 = {
  intake: {
    subtitle: S(
      'الملفات تصل، وDeewan يقرأها ويخمّن ما هي وإلى أي حلقة تنتمي، ثم يعرض عليك التخمينات بأدلّتها.',
      'Files arrive, Deewan reads them and guesses what each one is and which episode it belongs to, then shows you the guesses with their evidence.',
    ),
    overview: {
      title: S('الاستلام', 'Intake'),
      recentBatches: S('الدفعات الأخيرة', 'Recent batches'),
      lastIntake: S('آخر استلام: {when}', 'Last intake: {when}'),
      neverIntaken: S('لم يصل شيء بعد', 'Nothing has arrived yet'),
      waitingOnYou: S('بانتظار قرارك', 'Waiting on you'),
      openBench: S('فتح منضدة الاقتران', 'Open the Pairing Bench'),
      howMatchingWorks: S('كيف تتم المطابقة', 'How matching works'),
    },
    pipelineDef: {
      received: S('عدد الملفات التي وصلت في كل الدفعات.', 'How many files have arrived, across every batch.'),
      reading: S('الدفعات التي ما زال Deewan يقرأ ملفاتها الآن.', 'Batches whose files Deewan is still reading.'),
      needsYou: S('مستندات لم يستطع Deewan وضعها بثقة كافية، وتنتظر قرارك على المنضدة.', 'Documents Deewan could not place with enough confidence; they are waiting for you on the Bench.'),
      filed: S('مستندات أُرشفت تلقائيًا لأن ثقة المطابقة بلغت الحد.', 'Documents filed automatically because the match cleared the confidence bar.'),
    },

    // ── Drop zone & upload (05 §2) ─────────────────────────────────────────
    dropzone: {
      title: S('أسقط ملفات هنا', 'Drop files here'),
      body: S(
        'أسقط أرشيف البرنامج هنا — ملفات المصادر والنصوص، بأي اسم وأي ترتيب. سيتولى Deewan المطابقة.',
        "Drop the show's archive here — source packets and scripts, any filenames, any order. Deewan will match them.",
      ),
      hint: S('DOCX أساسًا؛ ويُقبل PDF وTXT وMD. المجلدات مقبولة أيضًا.', 'DOCX primarily; PDF, TXT and MD are accepted. Folders work too.'),
      mobileHint: S('أو أرسلها عبر تيليجرام بدل الرفع من الهاتف.', 'Or send them through Telegram instead of uploading from your phone.'),
      dragging: S('أفلت الملفات للبدء', 'Release to add these files'),
      dropAnywhere: S('أفلت في أي مكان لإضافة الملفات', 'Drop anywhere to add files'),
    },
    upload: {
      title: S('رفع ملفات', 'Upload files'),
      subtitle: S(
        'راجع القائمة قبل البدء — يمكنك إزالة أي صف. لا يُستلم شيء حتى تضغط «بدء الاستلام».',
        'Check the list before starting — you can remove any row. Nothing is ingested until you press Start ingest.',
      ),
      preflight: S('قبل البدء', 'Before you start'),
      staging: S('يُرفع…', 'Uploading…'),
      staged: S('جاهز', 'Ready'),
      resumed: S('استُؤنف من حيث توقّف', 'Resumed where it stopped'),
      failed: S('تعذّر الرفع', 'Upload failed'),
      progress: S('{done} من {total}', '{done} of {total}'),
      remove: S('إزالة من القائمة', 'Remove from the list'),
      chooseFiles: S('اختيار ملفات', 'Choose files'),
      chooseFolder: S('اختيار مجلد', 'Choose a folder'),
      startIngest: S('بدء الاستلام', 'Start ingest'),
      startIngestCount: S('بدء استلام {count} ملف', 'Start ingest — {count} files'),
      batchLabel: S('اسم الدفعة', 'Batch name'),
      batchLabelHint: S('اسم يسهل تذكّره. يمكن تغييره لاحقًا.', 'A name you will recognise later. You can change it afterwards.'),
      forecast: S(
        'من هذه الملفات، ≈{count} ستحتاج تأكيدك على المنضدة.',
        'Of these files, ≈{count} will need your confirmation on the Bench.',
      ),
      bigBatch: S(
        'دفعة كبيرة: ستُؤجَّل كل التأكيدات إلى جلسة واحدة على المنضدة بدل مقاطعتك ملفًا ملفًا.',
        'Big batch: every confirmation is deferred to one Bench session rather than interrupting you file by file.',
      ),
      nothingChosen: S('لم تُختر ملفات بعد.', 'No files chosen yet.'),
    },
    verdict: {
      new: S('جديد', 'New'),
      duplicate: S('موجود في الأرشيف — سيُربط، لا يُعاد استلامه', 'Already in the corpus — will link, not re-ingest'),
      duplicateInBatch: S('مكرّر داخل هذه الدفعة', 'Duplicated inside this batch'),
      unsupported: S('صيغة غير مدعومة — ستذهب إلى الحجر', 'Unsupported format — will go to Quarantine'),
      openExisting: S('فتح المستند الموجود', 'Open the existing document'),
    },

    // ── Classification block (05 §3) ───────────────────────────────────────
    classification: {
      roleGuess: S('ما هو هذا الملف', 'What this file is'),
      episodeGuess: S('إلى أي حلقة ينتمي', 'Which episode it belongs to'),
      evidence: S('الأدلّة', 'Evidence'),
      showEvidence: S('عرض الأدلّة', 'Show evidence'),
      hideEvidence: S('إخفاء الأدلّة', 'Hide evidence'),
      autoFiled: S('أُرشف تلقائيًا — التراجع متاح', 'Filed automatically — undo available'),
      needsYou: S('ينتظر تأكيدك', 'Waiting for your confirmation'),
      noEpisode: S('لم تتحدّد حلقة', 'No episode identified'),
      confirm: S('تأكيد', 'Confirm'),
      change: S('تغيير…', 'Change…'),
      decidedBy: S('قرّرت المطابقة بناءً على: {method}', 'The match was decided by: {method}'),
      threshold: S(
        'يُؤرشف تلقائيًا عند ثقة {threshold} فأعلى؛ ودونها ينتظر قرارك.',
        'At {threshold} confidence and above a file files itself; below that it waits for you.',
      ),
      firstLine: S('أول سطر', 'First line'),
      words: S('{count} كلمة', '{count} words'),
    },
    method: {
      filename: S('اسم الملف', 'the filename'),
      folder: S('المجلد', 'the folder'),
      date: S('التاريخ', 'the date'),
      content: S('تطابق المحتوى', 'content overlap'),
      structure: S('بنية المستند', "the document's structure"),
      language: S('لغة النص', 'the language'),
      'human-drag': S('سحب يدوي', 'a manual drag'),
      'human-assign': S('إسناد يدوي', 'a manual assignment'),
      'human-confirm': S('تأكيد بشري', 'a human confirmation'),
      'human-undo': S('تراجع', 'an undo'),
      'new-episode': S('حلقة جديدة', 'a new episode'),
      unknown: S('إشارة غير مسمّاة', 'an unnamed signal'),
    },
    // Each evidence line is composed here, from the structured signal the
    // classifier emitted — never from prose the API shipped (13 §1, 16 §4.5).
    evidence: {
      'episode-id-in-filename': S(
        'اسم الملف يحمل معرّف الحلقة نفسه: «{fragment}».',
        'The filename carries the episode ID itself: “{fragment}”.',
      ),
      'episode-number-in-filename': S(
        'اسم الملف يذكر الحلقة {number} صراحة: «{fragment}».',
        'The filename names episode {number} explicitly: “{fragment}”.',
      ),
      'padded-number-in-filename': S(
        'اسم الملف يبدأ برقم مُصفّر ({number}) — وهو عُرف الأرشيف في التسمية.',
        "The filename starts with a zero-padded {number} — the archive's own naming convention.",
      ),
      'partial-filename-match': S(
        'تشابه جزئي بين اسم الملف ورقم الحلقة: «{fragment}».',
        'The filename partly resembles the episode number: “{fragment}”.',
      ),
      'episode-number-in-folder': S(
        'المجلد «{folder}» يشير إلى الحلقة {number}.',
        'The folder “{folder}” points at episode {number}.',
      ),
      'date-proximity': S(
        'تاريخ الوصول يبعد {days} يومًا عن فترة تحضير هذه الحلقة.',
        "The arrival date is {days} days from this episode's preparation window.",
      ),
      'shared-terms': S(
        'يشترك مع عنوان الحلقة في {count} من الألفاظ المميّزة: {terms}.',
        "Shares {count} distinctive terms with the episode's title: {terms}.",
      ),
      'language-mix': S(
        'الكتابة {arabic}٪ عربية و{latin}٪ لاتينية.',
        'The writing is {arabic}% Arabic, {latin}% Latin.',
      ),
      'register-mix': S(
        'السجل {colloquial}٪ عامية سودانية و{formal}٪ فصحى.',
        'The register is {colloquial}% Sudanese colloquial, {formal}% standard Arabic.',
      ),
      'word-count': S('طول النص {words} كلمة.', 'The text runs to {words} words.'),
      'tables-present': S('يحتوي {count} جدولًا.', 'It contains {count} tables.'),
      'citation-markers': S('يحمل {count} إشارة استشهاد أو رابطًا.', 'It carries {count} citation markers or links.'),
      'performance-headings': S('يحمل {count} عنوانًا من عناوين الأداء (مشهد، فاصل، صوت).', 'It carries {count} performance headings (scene, break, voice).'),
      timecodes: S('يحمل {count} طابعًا زمنيًا.', 'It carries {count} timecodes.'),
      'speaker-labels': S('يحمل {count} إشارة متحدّث.', 'It carries {count} speaker labels.'),
      'role-filename-hint': S('اسم الملف يحوي «{fragment}».', 'The filename contains “{fragment}”.'),
      unknown: S('إشارة لا يعرفها هذا الإصدار.', 'A signal this build does not recognise.'),
    },
    steps: {
      received: S('استُلم', 'Received'),
      parsed: S('قُرئ', 'Parsed'),
      canonicalized: S('وُحِّد', 'Canonicalized'),
      segmented: S('قُطِّع', 'Segmented'),
      registered: S('سُجِّل', 'Registered'),
      placed: S('وُضِع', 'Placed'),
      stoppedAt: S('توقّف عند: {step}', 'Stopped at: {step}'),
    },
    disposition: {
      'auto-filed': S('أُرشف تلقائيًا', 'Filed automatically'),
      unresolved: S('ينتظر قرارك', 'Waiting on you'),
      quarantined: S('محجوز', 'Held'),
      duplicate: S('مكرّر — رُبط بالموجود', 'Duplicate — linked to the existing one'),
    },
    source: {
      web: S('الويب', 'Web'),
      telegram: S('تيليجرام', 'Telegram'),
      folder: S('مجلد مراقَب', 'Watched folder'),
      unknown: S('باب غير مسمّى', 'An unnamed door'),
    },

    // ── Batch manifest (05 §7) ─────────────────────────────────────────────
    batch: {
      title: S('الدفعة', 'Batch'),
      subtitle: S('إيصال دائم لما فعله هذا الرفع.', 'The permanent receipt of what this upload did.'),
      by: S('رفعها {actor}', 'Uploaded by {actor}'),
      via: S('عبر {source}', 'via {source}'),
      manifest: S('البيان', 'Manifest'),
      history: S('السجل', 'History'),
      derivedWork: S('العمل المُشتق', 'Derived work'),
      derivedWorkBody: S(
        'التشغيلات التي أطلقتها هذه الدفعة.',
        'The runs this batch triggered.',
      ),
      counts: S('{received} استُلم · {filed} أُرشف · {unresolved} ينتظرك · {quarantined} محجوز', '{received} received · {filed} filed · {unresolved} waiting on you · {quarantined} held'),
      duplicatesLinked: S('{count} رُبط كمكرّر', '{count} linked as duplicates'),
      export: S('تصدير البيان', 'Export the manifest'),
      exportCsv: S('CSV', 'CSV'),
      exportMd: S('Markdown', 'Markdown'),
      inventory: {
        title: S('مطابقة الجرد', 'Inventory check'),
        body: S(
          'مقارنة ما كان متوقعًا بما وصل فعلًا.',
          'What was expected against what actually landed.',
        ),
        expected: S('متوقّع', 'Expected'),
        landed: S('وصل', 'Landed'),
        reconciled: S('مطابق — وصل كل ما كان متوقعًا.', 'Reconciled — everything expected arrived.'),
        short: S('ناقص {count} عن المتوقّع.', '{count} fewer than expected.'),
        over: S('زائد {count} عن المتوقّع.', '{count} more than expected.'),
        none: S(
          'لم تُرفق قائمة جرد لهذه الدفعة، فلا شيء تُقارن به.',
          'No inventory list was attached to this batch, so there is nothing to reconcile against.',
        ),
      },
      queued: S(
        'في الانتظار — عامل الأرشيف متوقّف؛ سيستأنف الاستلام تلقائيًا.',
        'Queued — the archive worker is offline; ingest resumes automatically.',
      ),
    },

    // ── Pairing Bench (05 §4, §5) ──────────────────────────────────────────
    bench: {
      title: S('منضدة الاقتران', 'Pairing Bench'),
      subtitle: S(
        'اسحب مستندًا إلى خانته، أو اختر مرشّحًا واقرأ أدلّته قبل التأكيد.',
        'Drag a document onto its slot, or pick a candidate and read its evidence before confirming.',
      ),
      queue: S('قائمة الانتظار', 'The queue'),
      unmatched: S('مستندات بلا اقتران', 'Unmatched documents'),
      rail: S('الحلقات', 'Episodes'),
      progress: S('{matched} من {total} اقترنت · {autoFiled} أُرشفت تلقائيًا · {needYou} تنتظرك', '{matched} of {total} matched · {autoFiled} auto-filed · {needYou} need you'),
      candidates: S('أقرب الحلقات', 'Closest episodes'),
      noCandidates: S(
        'لا مرشّح لهذا المستند — لا اسمه ولا محتواه يشير إلى حلقة.',
        'No candidate for this document — neither its name nor its content points at an episode.',
      ),
      evidencePanel: S('الأدلّة', 'Evidence'),
      documentSide: S('من المستند', 'From the document'),
      episodeSide: S('من الحلقة', 'From the episode'),
      pairHere: S('اقتران هنا', 'Pair here'),
      notThisOne: S('ليست هذه', 'Not this one'),
      newEpisode: S('حلقة جديدة', 'New episode'),
      newEpisodeTitle: S('عنوان الحلقة الجديدة', 'Title for the new episode'),
      newEpisodeHint: S(
        'مبدئي — يمكن تغييره لاحقًا. الرقم يُشتق تلقائيًا.',
        'Provisional — you can change it later. The number is derived automatically.',
      ),
      notAnEpisodeFile: S('ليس ملف حلقة', 'Not an episode file'),
      chooseHoldReason: S('لماذا يُحجز؟', 'Why hold it?'),
      undo: S('تراجع', 'Undo'),
      undoLast: S('تراجع عن آخر إجراء', 'Undo the last act'),
      undone: S('تراجعت عن الاقتران.', 'The pairing was undone.'),
      nothingToUndo: S('لا شيء للتراجع عنه.', 'Nothing to undo.'),
      paired: S('اقترن بـ{episode}.', 'Paired to {episode}.'),
      keyboardHint: S(
        '↑↓ للتنقّل · ١/٢/٣ لاختيار مرشّح · Enter للتأكيد · U للتراجع',
        '↑↓ to move · 1/2/3 to pick a candidate · Enter to confirm · U to undo',
      ),
      keyboardSheet: S('اختصارات المنضدة', 'Bench shortcuts'),
      slotEmpty: S('{role} — خانة فارغة', '{role} — empty slot'),
      slotFilled: S('{role} — ممتلئة', '{role} — filled'),
      dropOnSlot: S('أفلت هنا لاقتران {role} بالحلقة {number}', 'Drop here to pair {role} with episode {number}'),
      selectDocument: S('اختيار هذا المستند', 'Select this document'),
      selected: S('مُختار', 'Selected'),
      sourceLost: S('المصدر مفقود', 'Source lost'),
      markSourceLost: S('تعليم المصدر مفقودًا', 'Mark the source lost'),
      sourceLostBody: S(
        'حلقة بلا ملف مصادر — مسموح به، وتُستثنى من إحصاءات الاستفادة.',
        'An episode with no source packet — legal, and excluded from utilisation statistics.',
      ),
      sourceLostReason: S('لماذا لا يوجد ملف مصادر؟', 'Why is there no source packet?'),
      alarm: S('تنبيه اقتران', 'Pairing alarm'),
      alarmBody: S(
        'هذان المستند والحلقة بالكاد يشتركان في شيء. راجِع المطابقة قبل قبولها.',
        'This document and this episode barely share anything. Re-check the match before accepting it.',
      ),
      acceptAnyway: S('قبول رغم ذلك', 'Accept anyway'),
      acceptAnywayReason: S('لماذا تقبلها رغم التنبيه؟', 'Why accept it despite the alarm?'),
      rePair: S('إعادة الاقتران', 'Re-pair'),
      done: S('لا شيء ينتظرك على المنضدة.', 'Nothing is waiting for you on the Bench.'),
    },

    // ── Quarantine (05 §6) ─────────────────────────────────────────────────
    quarantineView: {
      title: S('الحجر', 'Quarantine'),
      subtitle: S(
        'الملفات التي يعجز Deewan عن قراءتها أو وضعها بأمان تنتظر هنا بدل أن تُخمَّن خطأ.',
        "Files Deewan can't read or place safely wait here instead of being guessed wrong.",
      ),
      held: S('محجوز', 'Held'),
      resolved: S('محسوم', 'Resolved'),
      detail: S('التفصيل', 'Detail'),
      preview: S('معاينة النص', 'Text preview'),
      noPreview: S(
        'لا معاينة — لم يُستخرج نص من هذا الملف.',
        'No preview — no text could be extracted from this file.',
      ),
      retry: S('إعادة المحاولة', 'Retry'),
      retryHint: S('بعد إصلاح الملف في مصدره.', 'After fixing the file at its source.'),
      assign: S('إسناد يدوي', 'Assign manually'),
      assignBody: S(
        'اختر الدور والحلقة؛ يعود الملف إلى المسار بإسناد بشري.',
        'Choose the role and the episode; the file re-enters the pipeline with a human assignment.',
      ),
      chooseRole: S('الدور', 'Role'),
      chooseEpisode: S('الحلقة', 'Episode'),
      reject: S('رفض', 'Reject'),
      rejectReason: S('لماذا يُرفض هذا الملف؟', 'Why reject this file?'),
      bulkRetry: S('إعادة محاولة الكل', 'Retry all'),
      slaBanner: S(
        '{count} عنصرًا محجوزًا منذ أكثر من {days} يومًا. الأقدم ينتظر منذ {oldest}.',
        '{count} items have been held for more than {days} days. The oldest has waited since {oldest}.',
      ),
      openOldest: S('فتح الأقدم', 'Open the oldest'),
    },
    holdReason: {
      unreadable: S('تعذّرت القراءة', 'Unreadable'),
      'ambiguous-role': S('الدور غير واضح', 'Role unclear'),
      'ambiguous-episode': S('الحلقة غير واضحة', 'Episode unclear'),
      'corrupt-tracked-changes': S('تتبّع تغييرات تالف', 'Corrupt tracked changes'),
      encrypted: S('محميّ بكلمة مرور', 'Password-protected'),
      'duplicate-hash': S('بصمة مكرّرة', 'Duplicate fingerprint'),
      unsupported: S('صيغة غير مدعومة', 'Unsupported format'),
      'exotic-layout': S('تخطيط غير معتاد', 'Exotic layout'),
      'reference-material': S('مادة مرجعية', 'Reference material'),
      duplicate: S('نسخة مكرّرة', 'Duplicate'),
      unclassifiable: S('غير قابل للتصنيف', 'Unclassifiable'),
      'poison-job': S('مهمة متعثّرة', 'Poison job'),
      unknown: S('سبب غير مسمّى', 'An unnamed reason'),
    },

    columns: {
      file: S('الملف', 'File'),
      file_def: S('اسم الملف كما وصل، محفوظ للمرجعية فقط.', 'The filename as it arrived, kept for reference only.'),
      disposition: S('ما حدث له', 'What happened to it'),
      disposition_def: S('أين انتهى هذا الملف: أُرشف، أو ينتظرك، أو حُجز، أو رُبط كمكرّر.', 'Where this file ended up: filed, waiting on you, held, or linked as a duplicate.'),
      guess: S('التخمين', 'The guess'),
      guess_def: S('ما خمّنه Deewan لهذا الملف، ودرجة ثقته فيه.', 'What Deewan guessed for this file, and how confident it is.'),
      episode: S('الحلقة', 'Episode'),
      episode_def: S('الحلقة التي وُضع فيها هذا الملف أو رُشّح لها.', 'The episode this file was placed in, or nominated for.'),
      role: S('الدور', 'Role'),
      role_def: S('نوع المستند: ملف مصادر، نص، تفريغ…', 'The kind of document: source packet, script, transcript…'),
      method: S('الطريقة', 'Method'),
      method_def: S('أي إشارة قرّرت المطابقة — اسم الملف، المجلد، التاريخ، أو المحتوى.', 'Which signal decided the match — the filename, the folder, the date, or the content.'),
      confirmedBy: S('أكّدها', 'Confirmed by'),
      confirmedBy_def: S('من أكّد هذه المطابقة. فارغ يعني أن تخمين Deewan ما زال قائمًا.', "Who confirmed this match. Empty means Deewan's guess still stands."),
      hash: S('البصمة', 'Fingerprint'),
      hash_def: S('بصمة SHA-256 للبايتات — بها يُكتشف التكرار.', 'The SHA-256 fingerprint of the bytes — how duplicates are detected.'),
      size: S('الحجم', 'Size'),
      size_def: S('حجم الملف كما وصل.', 'The file size as it arrived.'),
      batchLabel: S('الدفعة', 'Batch'),
      batchLabel_def: S('اسم جلسة الرفع.', 'The name of the upload session.'),
      files: S('الملفات', 'Files'),
      files_def: S('عدد الملفات في هذه الدفعة.', 'How many files are in this batch.'),
      outcome: S('الحصيلة', 'Outcome'),
      outcome_def: S('توزيع ملفات الدفعة: ما أُرشف، وما ينتظرك، وما حُجز.', "How the batch's files landed: filed, waiting on you, held."),
      when: S('متى', 'When'),
      when_def: S('وقت وصول الدفعة.', 'When the batch arrived.'),
      who: S('من', 'Who'),
      who_def: S('من رفع هذه الدفعة.', 'Who uploaded this batch.'),
      source: S('الباب', 'Door'),
      source_def: S('من أي باب وصلت الملفات: الويب، تيليجرام، أو مجلد مراقَب.', 'Which door the files came through: web, Telegram, or a watched folder.'),
    },
  },

  today: {
    packet: {
      title: S('حزمة الأسبوع', "This week's packet"),
      received: S('وصلت حزمة الحلقة {number} — تُقرأ الآن…', 'Packet received for episode {number} — reading…'),
      ready: S('جاهزة للأرشيف — استغرقت {duration}', 'Corpus-ready — took {duration}'),
      needsYou: S('حزمة الحلقة {number} تحتاج قرارك', "Episode {number}'s packet needs you"),
      quiet: S('لا حزمة جديدة هذا الأسبوع.', 'No new packet this week.'),
      lastIntake: S('آخر استلام: {when}', 'Last intake: {when}'),
      openBatch: S('فتح الدفعة', 'Open the batch'),
      updatedPacket: S(
        'حزمة محدَّثة (نسخة {version}) — سيُعاد التحليل.',
        'Updated packet (v{version}) — analysis will refresh.',
      ),
    },
  },

  empty: {
    pairing: S(
      'لا شيء ينتظر اقترانًا. المستندات التي يعجز Deewan عن وضعها بثقة تظهر هنا لتقرّرها بنفسك.',
      "Nothing is waiting to be paired. Documents Deewan can't place confidently appear here for you to decide.",
    ),
    uploads: S(
      'لم تُختر ملفات بعد. أسقطها هنا أو اخترها من جهازك.',
      'No files chosen yet. Drop them here, or pick them from your device.',
    ),
    batchHistory: S(
      'يمتلئ السجل تلقائيًا بكل ما يحدث لهذه الدفعة.',
      'This history fills automatically with everything that happens to this batch.',
    ),
    benchRail: S(
      'لا حلقات بعد. أنشئ حلقة من مستند غير مقترن، أو ارفع الأرشيف أولًا.',
      'No episodes yet. Create one from an unpaired document, or upload the archive first.',
    ),
  },

  counts: {
    andMore: S(
      '{count, plural, zero{لا مزيد} one{وواحد آخر} two{واثنان آخران} few{و# أخرى} many{و# أخرى} other{و# أخرى}}',
      '{count, plural, one{and one more} other{and # more}}',
    ),
  },

  a11y: {
    dropzone: S('منطقة إسقاط الملفات', 'File drop zone'),
    pipelineStrip: S('مراحل الاستلام', 'The intake pipeline'),
    candidateLine: S('مرشّح رقم {rank}: الحلقة {number}، ثقة {band}', 'Candidate {rank}: episode {number}, {band} confidence'),
    documentCard: S('مستند {name}، {role}', 'Document {name}, {role}'),
    episodeSlot: S('الحلقة {number}، خانة {role}، {state}', 'Episode {number}, {role} slot, {state}'),
    uploadProgress: S('تقدّم رفع {name}', 'Upload progress for {name}'),
    benchInstructions: S(
      'اختر مستندًا من القائمة، ثم اختر حلقة من الأرقام ١ إلى ٣، ثم اضغط Enter للتأكيد. اضغط U للتراجع.',
      'Pick a document from the list, choose an episode with 1 to 3, then press Enter to confirm. Press U to undo.',
    ),
  },
}

/* ------------------------------------------------------------------ *
 * Merge (identical to add-wp1-strings.mjs)
 * ------------------------------------------------------------------ */

function project(node, lang) {
  if (node && typeof node === 'object' && 'ar' in node && 'en' in node) return node[lang]
  const out = {}
  for (const [k, v] of Object.entries(node)) out[k] = project(v, lang)
  return out
}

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
  const kept = mergeInto(table, project(WP2, lang))
  writeFileSync(file, `${JSON.stringify(table, null, 2)}\n`, 'utf8')
  console.log(`✓ ${lang}.json updated${kept.length ? ` (kept ${kept.length} existing: ${kept.slice(0, 5).join(', ')}…)` : ''}`)
}
