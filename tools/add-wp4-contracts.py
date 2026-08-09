#!/usr/bin/env python3
"""One-shot contract extension for WP4 — the Episode Workspace (spec 08, 15 §WP4).

Run once; idempotent (re-running is a no-op). Adds:
  * contracts/vocabulary.json    — the enum families the writing room needs
  * contracts/read-models.json   — the tables the workspace reads
  * contracts/decision-types.json— the decisions the workspace writes
  * contracts/event-map.json     — the events that invalidate its query keys

Kept as a script rather than a hand-edit so the additions are reviewable as a
diff of intent, and so the ordering inside each file stays deterministic.
"""
from __future__ import annotations

import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load(name: str) -> dict:
    return json.loads((ROOT / "contracts" / name).read_text(encoding="utf-8"))


def save(name: str, doc: dict) -> None:
    (ROOT / "contracts" / name).write_text(
        json.dumps(doc, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


# --------------------------------------------------------------------------- #
# 1. vocabulary.json — new families
# --------------------------------------------------------------------------- #

VOCAB_FAMILIES = {
    "beatKind": {
        "description": "Beat types on the draft's beat map (STY-02).",
        "specRef": "08 §5",
        "values": [
            {"id": "hook", "ar": "الخطّاف", "en": "Hook"},
            {"id": "setup", "ar": "التمهيد", "en": "Setup"},
            {"id": "evidence", "ar": "الشاهد", "en": "Evidence"},
            {"id": "turn", "ar": "المنعطف", "en": "Turn"},
            {"id": "joke", "ar": "النكتة", "en": "Joke"},
            {"id": "escalation", "ar": "التصعيد", "en": "Escalation"},
            {"id": "aside", "ar": "استطراد", "en": "Aside"},
            {"id": "transition", "ar": "الانتقال", "en": "Transition"},
            {"id": "landing", "ar": "الهبوط", "en": "Landing"},
            {"id": "close", "ar": "الخاتمة", "en": "Close"},
        ],
    },
    "orderKind": {
        "description": "Work-order groups the order composer assembles (08 §5, §6.4).",
        "specRef": "08 §5",
        "values": [
            {"id": "fix-advise", "ar": "إصلاح ملاحظات الإرشاد", "en": "Fix advise-class"},
            {"id": "pick-warns", "ar": "اختيار من التنبيهات", "en": "Pick from warns"},
            {"id": "jokes-for-beat", "ar": "نكات لمقطع", "en": "Jokes for a beat"},
            {"id": "compress", "ar": "ضغط مقطع", "en": "Compress a beat"},
            {"id": "sceneability", "ar": "أفكار إخراجية", "en": "Sceneability ideas"},
            {"id": "variants", "ar": "صياغات بديلة", "en": "Variants"},
            {"id": "custom", "ar": "أمر مكتوب", "en": "Written order"},
        ],
    },
    "jokeMechanism": {
        "description": "Comedy mechanism typology from LNG-07.",
        "specRef": "08 §8",
        "values": [
            {"id": "incongruity", "ar": "المفارقة", "en": "Incongruity"},
            {"id": "understatement", "ar": "التهوين", "en": "Understatement"},
            {"id": "exaggeration", "ar": "المبالغة", "en": "Exaggeration"},
            {"id": "callback", "ar": "الاستدعاء", "en": "Callback"},
            {"id": "reversal", "ar": "الانقلاب", "en": "Reversal"},
            {"id": "literalism", "ar": "الحرفية", "en": "Literalism"},
            {"id": "juxtaposition", "ar": "المجاورة", "en": "Juxtaposition"},
            {"id": "wordplay", "ar": "التورية", "en": "Wordplay"},
        ],
    },
    "annotationKind": {
        "description": "Where a margin annotation on a document came from.",
        "specRef": "08 §2, 15 WP4.5",
        "values": [
            {"id": "docx-comment", "ar": "تعليق من الملف الأصلي", "en": "Comment from the original file"},
            {"id": "docx-revision", "ar": "تعديل متعقَّب من الملف الأصلي", "en": "Tracked change from the original file"},
            {"id": "web-note", "ar": "ملاحظة من الويب", "en": "Note added on the web"},
        ],
    },
    "treatmentState": {
        "description": "Where a treatment stands in the tournament (Park 2).",
        "specRef": "08 §4",
        "values": [
            {"id": "candidate", "ar": "مرشّح", "en": "Candidate"},
            {"id": "chosen", "ar": "مُختار", "en": "Chosen"},
            {"id": "banked", "ar": "مُودَع في الأرضية", "en": "Banked to the Floor"},
            {"id": "rejected", "ar": "مرفوض", "en": "Rejected"},
        ],
    },
    "briefSection": {
        "description": "The blocks a brief reader renders (Park 1).",
        "specRef": "08 §3",
        "values": [
            {"id": "thesis", "ar": "الأطروحة", "en": "Thesis"},
            {"id": "claim", "ar": "دعوى رئيسية", "en": "Key claim"},
            {"id": "contested", "ar": "أرض متنازعة", "en": "Contested ground"},
            {"id": "gap", "ar": "ثغرة", "en": "Gap"},
            {"id": "audience", "ar": "الجمهور", "en": "Audience"},
            {"id": "risk", "ar": "قراءة المخاطر", "en": "Risk pre-read"},
        ],
    },
    "researchKind": {
        "description": "Sections of the episode's research room.",
        "specRef": "08 §7",
        "values": [
            {"id": "source", "ar": "مصدر", "en": "Source"},
            {"id": "contradiction", "ar": "تعارض", "en": "Contradiction"},
            {"id": "gap", "ar": "ثغرة وجلب", "en": "Gap & fetch"},
            {"id": "recency", "ar": "مستجدّ", "en": "Development"},
            {"id": "parallel", "ar": "مناظرة", "en": "Parallel"},
            {"id": "expert", "ar": "خبير", "en": "Expert"},
            {"id": "timeline", "ar": "محطة زمنية", "en": "Timeline entry"},
            {"id": "glossary", "ar": "مصطلح", "en": "Glossary term"},
            {"id": "asymmetry", "ar": "لا تناظر لغوي", "en": "Language asymmetry"},
        ],
    },
    "packComponent": {
        "description": "Components of the publication pack manifest (lock stage).",
        "specRef": "08 §9",
        "values": [
            {"id": "performance-script", "ar": "نص الأداء", "en": "Performance script"},
            {"id": "reel-candidates", "ar": "مقاطع مرشّحة", "en": "Reel candidates"},
            {"id": "on-screen-text", "ar": "نصوص الشاشة", "en": "On-screen text"},
            {"id": "visual-plan", "ar": "الخطة البصرية", "en": "Visual plan"},
            {"id": "titles", "ar": "العناوين", "en": "Titles"},
            {"id": "thumbnails", "ar": "الصور المصغّرة", "en": "Thumbnails"},
            {"id": "description", "ar": "الوصف", "en": "Description"},
            {"id": "chapters", "ar": "الفصول", "en": "Chapters"},
            {"id": "subtitles", "ar": "مسارات الترجمة", "en": "Subtitle tracks"},
            {"id": "sources", "ar": "المصادر المنشورة", "en": "Published sources"},
        ],
    },
    "packState": {
        "description": "State of one pack component in the manifest checklist.",
        "specRef": "08 §9",
        "values": [
            {"id": "ready", "ar": "جاهز", "en": "Ready"},
            {"id": "pending", "ar": "قيد الإنجاز", "en": "In progress"},
            {"id": "blocked", "ar": "متوقّف", "en": "Blocked"},
            {"id": "not-started", "ar": "لم يبدأ", "en": "Not started"},
        ],
    },
    "honestyVerdict": {
        "description": "Honesty check on a title or thumbnail concept.",
        "specRef": "08 §9",
        "values": [
            {"id": "clean", "ar": "أمين", "en": "Honest"},
            {"id": "stretch", "ar": "فيه شدّ", "en": "Stretches it"},
            {"id": "misleading", "ar": "مُضلِّل", "en": "Misleading"},
        ],
    },
    "fetchState": {
        "description": "State of a planned fetch answering a research gap.",
        "specRef": "08 §7",
        "values": [
            {"id": "planned", "ar": "مقترح", "en": "Planned"},
            {"id": "approved", "ar": "مُعتمد", "en": "Approved"},
            {"id": "fetching", "ar": "قيد الجلب", "en": "Fetching"},
            {"id": "fetched", "ar": "تم الجلب", "en": "Fetched"},
            {"id": "failed", "ar": "تعذّر الجلب", "en": "Fetch failed"},
            {"id": "declined", "ar": "مرفوض", "en": "Declined"},
        ],
    },
    "retroState": {
        "description": "State of an episode's retrospective.",
        "specRef": "08 §11",
        "values": [
            {"id": "due", "ar": "مستحقّة", "en": "Due"},
            {"id": "acknowledged", "ar": "مُقرَّة", "en": "Acknowledged"},
            {"id": "archived", "ar": "مؤرشفة", "en": "Archived"},
        ],
    },
    "shapeFamily": {
        "description": "Structural shape a treatment proposes for the episode.",
        "specRef": "08 §4",
        "values": [
            {"id": "chronicle", "ar": "سرد زمني", "en": "Chronicle"},
            {"id": "thesis-antithesis", "ar": "أطروحة ونقيضها", "en": "Thesis–antithesis"},
            {"id": "case-study", "ar": "دراسة حالة", "en": "Case study"},
            {"id": "portrait", "ar": "بورتريه", "en": "Portrait"},
            {"id": "investigation", "ar": "تحقيق", "en": "Investigation"},
            {"id": "braided", "ar": "خيوط متضافرة", "en": "Braided threads"},
        ],
    },
}


def extend_vocabulary() -> int:
    doc = load("vocabulary.json")
    added = 0
    for fid, family in VOCAB_FAMILIES.items():
        if fid in doc["families"]:
            continue
        doc["families"][fid] = family
        added += 1
    if added:
        save("vocabulary.json", doc)
    return added


# --------------------------------------------------------------------------- #
# 2. read-models.json — the workspace's tables
# --------------------------------------------------------------------------- #

TABLES = {
    "beats": {
        "columns": {
            "beat_id": "TEXT PRIMARY KEY — bet-<ep>-v<N>-<idx>",
            "doc_id": "TEXT NOT NULL",
            "version": "INTEGER NOT NULL",
            "ep": "TEXT NOT NULL",
            "idx": "INTEGER NOT NULL",
            "kind": "TEXT NOT NULL — vocabulary.beatKind",
            "title_ar": "TEXT NOT NULL",
            "load": "REAL — information load 0..1 as STY-02 measured it; never recomputed client-side",
            "energy": "REAL — pacing-curve energy 0..1 at this beat",
            "flat_stretch": "INTEGER NOT NULL DEFAULT 0 — 1 when STY-02 marked this beat part of a flat stretch",
            "seg_ref_start": "TEXT",
            "seg_ref_end": "TEXT",
            "produced_by_run": "TEXT",
        },
        "indexes": ["doc_id, version, idx", "ep"],
    },
    "annotations": {
        "columns": {
            "annotation_id": "TEXT PRIMARY KEY — ann-<hash8>",
            "doc_id": "TEXT NOT NULL",
            "version": "INTEGER NOT NULL",
            "seg_ref": "TEXT — the segment the annotation anchors to; NULL when it anchored to text no longer present",
            "kind": "TEXT NOT NULL — vocabulary.annotationKind",
            "author": "TEXT NOT NULL — the author name carried verbatim out of the original file",
            "authored_at": "TEXT",
            "body_ar": "TEXT NOT NULL",
            "quoted_ar": "TEXT — the span the comment was attached to in the original",
            "source_filename": "TEXT — which original document the annotation was extracted from",
            "resolved": "INTEGER NOT NULL DEFAULT 0",
        },
        "indexes": ["doc_id, version", "seg_ref"],
    },
    "treatments": {
        "columns": {
            "treatment_id": "TEXT PRIMARY KEY — trt-<ep>-<idx>",
            "ep": "TEXT NOT NULL",
            "idx": "INTEGER NOT NULL",
            "shape_family": "TEXT NOT NULL — vocabulary.shapeFamily",
            "title_ar": "TEXT NOT NULL",
            "hook_ar": "TEXT NOT NULL",
            "beat_plan_json": "TEXT NOT NULL — ordered [{kind, title_ar}] the treatment proposes",
            "comedy_strategy_ar": "TEXT NOT NULL",
            "judge_score": "REAL — GEN judge score as stored; renders only beside its scorecard",
            "voice_score": "REAL — B10 voice score as stored",
            "recommended": "INTEGER NOT NULL DEFAULT 0",
            "state": "TEXT NOT NULL — vocabulary.treatmentState",
            "why_cut": "TEXT — set when banked to the Floor (fit|weaker-hook|out-of-voice)",
            "synthesis_ar": "TEXT — the synthesis suggestion naming this treatment, when there is one",
            "produced_by_run": "TEXT",
        },
        "indexes": ["ep"],
    },
    "treatment_scores": {
        "columns": {
            "treatment_id": "TEXT NOT NULL",
            "idx": "INTEGER NOT NULL",
            "rubric_id": "TEXT NOT NULL — the rubric line this score cites",
            "dimension_ar": "TEXT NOT NULL",
            "score": "REAL NOT NULL",
            "max_score": "REAL NOT NULL",
            "evidence_ar": "TEXT NOT NULL — why the judge scored it there; a score never renders without this",
            "calibration_flag": "TEXT — vocabulary.calibrationFlag",
        },
        "indexes": [],
    },
    "brief_items": {
        "columns": {
            "item_id": "TEXT PRIMARY KEY",
            "ep": "TEXT NOT NULL",
            "version": "INTEGER NOT NULL",
            "section": "TEXT NOT NULL — vocabulary.briefSection",
            "idx": "INTEGER NOT NULL",
            "title_ar": "TEXT NOT NULL",
            "body_ar": "TEXT",
            "claim_id": "TEXT — set for section=claim",
            "evidence_state": "TEXT — vocabulary.evidenceState",
            "handling": "TEXT — vocabulary.contestedHandling, for section=contested",
            "fetch_state": "TEXT — vocabulary.fetchState, for section=gap",
            "cost_class": "TEXT — c0|c1|c2|c3, for section=gap",
            "selected": "INTEGER NOT NULL DEFAULT 0 — the thesis candidate currently chosen",
            "flag": "TEXT — health flag in force on this block, e.g. b7-thin",
        },
        "indexes": ["ep, version", "section"],
    },
    "cover_sheets": {
        "columns": {
            "ep": "TEXT NOT NULL",
            "n": "INTEGER NOT NULL — review round this sheet covers",
            "version": "INTEGER NOT NULL — the draft version reviewed",
            "verdict_ar": "TEXT NOT NULL — the prose verdict, ≤60 words (08 §6)",
            "verdict_word_count": "INTEGER NOT NULL",
            "created_at": "TEXT NOT NULL",
            "produced_by_run": "TEXT",
            "flags_json": "TEXT — calibration/degraded flags in force on this sheet",
        },
        "indexes": ["ep"],
    },
    "cover_deltas": {
        "columns": {
            "ep": "TEXT NOT NULL",
            "n": "INTEGER NOT NULL",
            "idx": "INTEGER NOT NULL",
            "dimension": "TEXT NOT NULL",
            "dimension_ar": "TEXT NOT NULL",
            "value": "REAL NOT NULL",
            "previous": "REAL — NULL on the first sheet: there is no previous, and the chip says so",
            "good_direction": "TEXT NOT NULL — up|down|neutral",
            "calibration_flag": "TEXT — vocabulary.calibrationFlag",
        },
        "indexes": [],
    },
    "research_items": {
        "columns": {
            "item_id": "TEXT PRIMARY KEY",
            "ep": "TEXT NOT NULL",
            "kind": "TEXT NOT NULL — vocabulary.researchKind",
            "idx": "INTEGER NOT NULL",
            "title_ar": "TEXT NOT NULL",
            "body_ar": "TEXT",
            "grade": "TEXT — vocabulary.sourceGrade, for kind=source",
            "state": "TEXT — handling / fetch / approval state, per kind",
            "class": "TEXT — contradiction class, or material|structural for kind=recency",
            "ref": "TEXT — claim/source/snapshot ref this item is about",
            "lang": "TEXT — BCP-47 language of the original, for kind=asymmetry",
            "original_text": "TEXT — the original-language quote, for kind=asymmetry",
            "payload_json": "TEXT — kind-specific fields (breaking_point, position, cost_class…)",
        },
        "indexes": ["ep, kind"],
    },
    "joke_droughts": {
        "columns": {
            "drought_id": "TEXT PRIMARY KEY",
            "ep": "TEXT NOT NULL",
            "version": "INTEGER NOT NULL",
            "beat_id": "TEXT",
            "idx": "INTEGER NOT NULL",
            "seg_ref": "TEXT",
            "gap_lines": "INTEGER NOT NULL — how many lines run without a laugh",
            "severity": "TEXT NOT NULL — vocabulary.severity",
            "detected_by_run": "TEXT",
        },
        "indexes": ["ep, version"],
    },
    "joke_pitches": {
        "columns": {
            "pitch_id": "TEXT PRIMARY KEY",
            "drought_id": "TEXT NOT NULL",
            "ep": "TEXT NOT NULL",
            "idx": "INTEGER NOT NULL",
            "line_ar": "TEXT NOT NULL",
            "mechanism": "TEXT NOT NULL — vocabulary.jokeMechanism",
            "callback_entry_id": "TEXT — registry_entries.entry_id when the pitch reuses a callback",
            "placement_ar": "TEXT",
            "state": "TEXT NOT NULL — offered|picked|rejected|starred",
        },
        "indexes": ["drought_id"],
    },
    "pack_items": {
        "columns": {
            "ep": "TEXT NOT NULL",
            "component": "TEXT NOT NULL — vocabulary.packComponent",
            "state": "TEXT NOT NULL — vocabulary.packState",
            "blocker_ar": "TEXT — required when state=blocked: a red row always names its blocker",
            "detail_ar": "TEXT",
            "doc_id": "TEXT — the artifact this component resolves to, when there is one",
            "verified_at": "TEXT — when the deterministic check last confirmed it",
        },
        "indexes": ["ep"],
    },
    "pack_options": {
        "columns": {
            "option_id": "TEXT PRIMARY KEY",
            "ep": "TEXT NOT NULL",
            "kind": "TEXT NOT NULL — title|thumbnail",
            "idx": "INTEGER NOT NULL",
            "text_ar": "TEXT NOT NULL",
            "pre_score": "REAL — as stored by the packaging pass; always renders with its calibration flag",
            "calibration_flag": "TEXT — vocabulary.calibrationFlag",
            "honesty_verdict": "TEXT NOT NULL — vocabulary.honestyVerdict",
            "risk_note_ar": "TEXT",
            "state": "TEXT NOT NULL — offered|picked|tweaked",
        },
        "indexes": ["ep, kind"],
    },
    "retro": {
        "columns": {
            "ep": "TEXT PRIMARY KEY",
            "state": "TEXT NOT NULL — vocabulary.retroState",
            "survival_pct": "REAL — share of the draft that survived to the performance script",
            "survival_band": "TEXT — the band this episode's survival falls in, as measured",
            "dna_json": "TEXT NOT NULL — the DNA record, rendered as a readable card (never raw YAML)",
            "actuals_json": "TEXT NOT NULL — actuals-vs-predicted for timing and packaging",
            "created_at": "TEXT NOT NULL",
            "acknowledged_at": "TEXT",
            "acknowledged_by": "TEXT",
        },
        "indexes": [],
    },
    "retro_increments": {
        "columns": {
            "increment_id": "TEXT PRIMARY KEY",
            "ep": "TEXT NOT NULL",
            "kind": "TEXT NOT NULL — registry|lexicon|motif",
            "idx": "INTEGER NOT NULL",
            "text_ar": "TEXT NOT NULL",
            "rationale_ar": "TEXT",
            "state": "TEXT NOT NULL — proposed|accepted|declined",
        },
        "indexes": ["ep"],
    },
    "orders": {
        "columns": {
            "order_id": "TEXT PRIMARY KEY — ord-<ulid>",
            "ep": "TEXT NOT NULL",
            "version": "INTEGER NOT NULL — the draft version the order was issued against",
            "kind": "TEXT NOT NULL — vocabulary.orderKind",
            "created_at": "TEXT NOT NULL",
            "actor": "TEXT NOT NULL",
            "decision_id": "TEXT — the orders-issued decision that authorised it",
            "state": "TEXT NOT NULL — issued|running|done|failed",
            "finding_refs_json": "TEXT",
            "seg_refs_json": "TEXT",
            "note": "TEXT",
            "passes_json": "TEXT — the pass ids the order resolves to (GEN-04/05/06/08)",
            "cost_class": "TEXT — c0|c1|c2|c3",
        },
        "indexes": ["ep, version"],
    },
}


def extend_read_models() -> int:
    doc = load("read-models.json")
    added = 0
    for tid, table in TABLES.items():
        if tid in doc["tables"]:
            continue
        doc["tables"][tid] = table
        added += 1
    if "14 §11" in doc["specRefs"] and "08" not in " ".join(doc["specRefs"]):
        doc["specRefs"].append("08 §2–§11")
    if added:
        save("read-models.json", doc)
    return added


# --------------------------------------------------------------------------- #
# 3. decision-types.json — what the workspace writes
# --------------------------------------------------------------------------- #

DECISION_TYPES = [
    {
        "id": "orders-issued",
        "en": "Issue work orders",
        "ar": "إصدار أوامر عمل",
        "family": "production",
        "subjectKind": "finding-set",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "issue", "en": "Issue orders", "ar": "إصدار الأوامر", "intent": "primary"},
            {"id": "cancel", "en": "Cancel", "ar": "إلغاء", "intent": "secondary"},
        ],
    },
    {
        "id": "finding-picks",
        "en": "Rule on findings",
        "ar": "البتّ في الملاحظات",
        "family": "production",
        "subjectKind": "finding-set",
        "authority": "curate",
        "ceremony": "none",
        "reversible": True,
        "blastRadius": False,
        "bulkable": True,
        "options": [
            {"id": "accept", "en": "Accept", "ar": "قبول", "intent": "primary"},
            {"id": "order-fix", "en": "Order fix", "ar": "طلب إصلاح", "intent": "secondary"},
            {"id": "reject", "en": "Reject", "ar": "رفض", "intent": "secondary", "requiresNote": True},
        ],
    },
    {
        "id": "joke-pick",
        "en": "Choose a joke",
        "ar": "اختيار نكتة",
        "family": "production",
        "subjectKind": "document",
        "authority": "curate",
        "ceremony": "none",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "pick", "en": "Insert", "ar": "إدراج", "intent": "primary"},
            {"id": "star", "en": "Bank it", "ar": "إيداع", "intent": "secondary"},
            {"id": "reject", "en": "Reject", "ar": "رفض", "intent": "secondary"},
        ],
    },
    {
        "id": "packaging-pick",
        "en": "Choose title & thumbnail",
        "ar": "اختيار العنوان والصورة",
        "family": "production",
        "subjectKind": "document",
        "authority": "curate",
        "ceremony": "none",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "pick", "en": "Pick", "ar": "اختيار", "intent": "primary"},
            {"id": "tweak", "en": "Tweak", "ar": "تعديل", "intent": "secondary", "requiresNote": True},
        ],
    },
    {
        "id": "retro-ack",
        "en": "Close the retrospective",
        "ar": "إقرار المراجعة",
        "family": "rituals",
        "subjectKind": "episode",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": False,
        "blastRadius": False,
        "options": [
            {"id": "acknowledge", "en": "Acknowledge and archive", "ar": "إقرار وأرشفة", "intent": "primary"},
            {"id": "defer", "en": "Defer", "ar": "تأجيل", "intent": "secondary"},
        ],
    },
]


def extend_decision_types() -> int:
    doc = load("decision-types.json")
    known = {t["id"] for t in doc["types"]}
    added = 0
    for t in DECISION_TYPES:
        if t["id"] in known:
            continue
        doc["types"].append(t)
        added += 1
    if added:
        save("decision-types.json", doc)
    return added


# --------------------------------------------------------------------------- #
# 4. event-map.json — SSE → query-key invalidation
# --------------------------------------------------------------------------- #

EVENTS = [
    {
        "type": "order.issued",
        "en": "Work orders issued",
        "ar": "صدرت أوامر عمل",
        "invalidates": [
            ["episode", "{episode}", "orders"],
            ["episode", "{episode}", "findings"],
            ["episode", "{episode}", "activity"],
            ["runs"],
            ["today", "pulse"],
        ],
        "announce": "polite",
        "payload": ["order_id", "episode", "kind", "version", "cost_class"],
    },
    {
        "type": "version.proposed",
        "en": "New version proposed",
        "ar": "نسخة مقترحة",
        "invalidates": [
            ["episode", "{episode}", "versions"],
            ["episode", "{episode}", "draft"],
            ["episode", "{episode}", "activity"],
            ["today", "attention"],
        ],
        "announce": "assertive",
        "payload": ["doc_id", "version", "episode", "changed_beats", "changed_spans"],
    },
    {
        "type": "annotation.added",
        "en": "Annotation added",
        "ar": "أُضيفت ملاحظة هامشية",
        "invalidates": [
            ["docs", "{doc_id}", "annotations"],
            ["episode", "{episode}", "activity"],
        ],
        "announce": "polite",
        "payload": ["annotation_id", "doc_id", "version", "episode", "kind"],
    },
]

# Existing events whose invalidation sets must now also reach the workspace's keys.
EVENT_ADDITIONS = {
    "artifact.created": [
        ["episode", "{episode}", "versions"],
        ["episode", "{episode}", "draft"],
        ["docs", "{doc_id}"],
    ],
    "finding.updated": [
        ["episode", "{episode}", "draft"],
        ["episode", "{episode}", "cover"],
    ],
    "gate.verdict": [
        ["episode", "{episode}", "cover"],
    ],
}


def extend_event_map() -> int:
    doc = load("event-map.json")
    known = {e["type"] for e in doc["events"]}
    added = 0
    for e in EVENTS:
        if e["type"] in known:
            continue
        doc["events"].append(e)
        added += 1
    for etype, extra_keys in EVENT_ADDITIONS.items():
        for ev in doc["events"]:
            if ev["type"] != etype:
                continue
            for key in extra_keys:
                if key not in ev["invalidates"]:
                    ev["invalidates"].append(key)
                    added += 1
    if added:
        save("event-map.json", doc)
    return added


if __name__ == "__main__":
    print(f"vocabulary families  +{extend_vocabulary()}")
    print(f"read-model tables    +{extend_read_models()}")
    print(f"decision types       +{extend_decision_types()}")
    print(f"event-map entries    +{extend_event_map()}")
