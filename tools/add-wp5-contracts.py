#!/usr/bin/env python3
"""One-shot contract extension for WP5 — Library & Registries (spec 07, 09, 11, 15 §WP5).

Run once; idempotent (re-running is a no-op). Adds:
  * contracts/vocabulary.json    — the enum families the library and the registries need
  * contracts/read-models.json   — the tables the explorer reads
  * contracts/decision-types.json— the curation decisions the registries write
  * contracts/event-map.json     — the events that invalidate their query keys

Kept as a script rather than a hand-edit so the additions are reviewable as a
diff of intent, and so the ordering inside each file stays deterministic.

Note on two families that already existed as free-text columns
--------------------------------------------------------------
`registry_entries.kind` and `.state` shipped in WP0 as inline enums documented
only in a column comment (`joke|bit|motif|catchphrase|callback`,
`fresh|used|resting|retired`). Spec 11 §3.1 names a different, larger set —
joke / running-gag / metaphor-family / coinage / format-bit, and fresh / active
/ resting / retired / **protected**. The spec set wins (16 §7 forbids renaming
*frozen* vocabulary; these were never frozen), so this script promotes both to
real families using spec 11's values, and the fixture builder regenerates
against them. Logged as D-0xx in docs/DEVIATIONS.md.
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
    "libraryCollection": {
        "description": "The Library's collections — one tile each on the front page, one table each behind it.",
        "specRef": "07 §1",
        "values": [
            {"id": "scripts", "ar": "النصوص", "en": "Scripts"},
            {"id": "sources", "ar": "حزم المصادر", "en": "Source packets"},
            {"id": "transcripts", "ar": "التفريغات", "en": "Transcripts"},
            {"id": "claims", "ar": "الادّعاءات", "en": "Claims"},
            {"id": "entities", "ar": "الكيانات", "en": "Entities"},
            {"id": "timeline", "ar": "الخط الزمني", "en": "Timeline"},
            {"id": "registry", "ar": "النكات والموتيفات", "en": "Jokes & Motifs"},
            {"id": "snapshots", "ar": "اللقطات المؤرشفة", "en": "Snapshots"},
            {"id": "floor", "ar": "غرفة المونتاج", "en": "Cutting-room Floor"},
            {"id": "comments", "ar": "التعليقات", "en": "Comments"},
        ],
    },
    "datePrecision": {
        "description": "How exactly a timeline event's date is known. Precision is stated, never rounded away.",
        "specRef": "11 §2",
        "ordered": True,
        "values": [
            {"id": "exact", "ar": "يوم محدّد", "en": "Exact day", "rank": 0},
            {"id": "month", "ar": "شهر", "en": "Month", "rank": 1},
            {"id": "year", "ar": "سنة", "en": "Year", "rank": 2},
            {"id": "circa", "ar": "نحو", "en": "Circa", "rank": 3},
            {"id": "disputed", "ar": "متنازَع عليه", "en": "Disputed", "rank": 4},
        ],
    },
    "registryKind": {
        "description": "Entry types in the Jokes & Motifs registry (B3).",
        "specRef": "11 §3.1",
        "values": [
            {"id": "joke", "ar": "نكتة", "en": "Joke"},
            {"id": "running-gag", "ar": "إفيه متكرّر", "en": "Running gag"},
            {"id": "metaphor-family", "ar": "عائلة استعارات", "en": "Metaphor family"},
            {"id": "coinage", "ar": "سكّة لفظية", "en": "Coinage"},
            {"id": "format-bit", "ar": "لازمة شكلية", "en": "Format bit"},
        ],
    },
    "registryState": {
        "description": "The registry entry state machine. `resting` carries a cooldown countdown; `protected` carries a shield and a reason.",
        "specRef": "11 §3.1",
        "ordered": True,
        "values": [
            {"id": "fresh", "ar": "جديد", "en": "Fresh", "token": "status.info", "rank": 0},
            {"id": "active", "ar": "مُستعمَل", "en": "Active", "token": "status.pass", "rank": 1},
            {"id": "resting", "ar": "مُستريح", "en": "Resting", "token": "status.hold", "rank": 2},
            {"id": "retired", "ar": "متقاعد", "en": "Retired", "token": "status.neutral", "rank": 3},
            {"id": "protected", "ar": "محمي", "en": "Protected", "token": "accent.nile", "rank": 4},
        ],
    },
    "audienceSignal": {
        "description": "How strongly the audience quotes an entry back. A model of reception, never a verdict on quality.",
        "specRef": "11 §3.1",
        "ordered": True,
        "values": [
            {"id": "strong", "ar": "قوي", "en": "Strong", "rank": 3},
            {"id": "mixed", "ar": "متفاوت", "en": "Mixed", "rank": 2},
            {"id": "weak", "ar": "ضعيف", "en": "Weak", "rank": 1},
            {"id": "none", "ar": "لا إشارة", "en": "No signal", "rank": 0},
        ],
    },
    "entityKind": {
        "description": "Entity types in the canon (B12).",
        "specRef": "11 §1.1",
        "values": [
            {"id": "person", "ar": "شخص", "en": "Person"},
            {"id": "place", "ar": "مكان", "en": "Place"},
            {"id": "org", "ar": "جهة", "en": "Organisation"},
            {"id": "event", "ar": "حدث", "en": "Event"},
            {"id": "concept", "ar": "مفهوم", "en": "Concept"},
            {"id": "work", "ar": "عمل", "en": "Work"},
        ],
    },
    "sensitivity": {
        "description": "Human-set handling sensitivity on an entity. Never machine-assigned; always carries a reason.",
        "specRef": "11 §1.1",
        "ordered": True,
        "values": [
            {"id": "none", "ar": "بلا حساسية", "en": "None", "token": "status.neutral", "rank": 0},
            {"id": "low", "ar": "حساسية منخفضة", "en": "Low", "token": "status.info", "rank": 1},
            {"id": "medium", "ar": "حساسية متوسطة", "en": "Medium", "token": "status.warn", "rank": 2},
            {"id": "high", "ar": "حساسية عالية", "en": "High", "token": "status.block", "rank": 3},
        ],
    },
    "curationState": {
        "description": "Whether a human has curated this record. `uncurated` is a banner, not a hidden flag.",
        "specRef": "11 §1.1",
        "values": [
            {"id": "curated", "ar": "مُنقَّح", "en": "Curated", "token": "status.pass"},
            {"id": "uncurated", "ar": "غير مُنقَّح", "en": "Uncurated", "token": "status.warn"},
        ],
    },
    "passageUse": {
        "description": "What the script did with a source passage, per RES/alignment. `ignored` is what powers the unused-material filter.",
        "specRef": "07 §3",
        "values": [
            {"id": "used", "ar": "مُستعمَل", "en": "Used", "token": "status.pass"},
            {"id": "transformed", "ar": "مُعاد صياغته", "en": "Transformed", "token": "status.info"},
            {"id": "ignored", "ar": "غير مستعمَل", "en": "Unused", "token": "status.neutral"},
        ],
    },
    "whyCut": {
        "description": "Why a line left the script. Recorded at the cut, not reconstructed afterwards.",
        "specRef": "07 §5",
        "values": [
            {"id": "time", "ar": "الوقت", "en": "Runtime"},
            {"id": "fit", "ar": "عدم الملاءمة", "en": "Fit"},
            {"id": "risk", "ar": "مخاطرة", "en": "Risk"},
            {"id": "quality", "ar": "جودة", "en": "Quality"},
        ],
    },
    "floorState": {
        "description": "The cutting-room floor's lifecycle. Quality-quarantined items stay visible as anti-examples.",
        "specRef": "07 §5",
        "values": [
            {"id": "available", "ar": "متاح", "en": "Available", "token": "status.info"},
            {"id": "resurfaced", "ar": "أُعيد استعماله", "en": "Resurfaced", "token": "status.pass"},
            {"id": "discarded", "ar": "مُستبعَد", "en": "Discarded", "token": "status.neutral"},
            {"id": "quarantined", "ar": "محجوز كمثال مضاد", "en": "Kept as anti-example", "token": "status.hold"},
        ],
    },
    "divergenceKind": {
        "description": "How the delivered line diverged from the scripted one (COR-03).",
        "specRef": "07 §3",
        "values": [
            {"id": "ad-lib", "ar": "ارتجال", "en": "Ad-lib"},
            {"id": "cut", "ar": "حذف", "en": "Cut"},
            {"id": "reorder", "ar": "إعادة ترتيب", "en": "Reorder"},
            {"id": "rephrase", "ar": "إعادة صياغة", "en": "Rephrase"},
        ],
    },
    "mergePairState": {
        "description": "A merge-bench pair's state. `not-the-same` suppresses future pairing of exactly these two.",
        "specRef": "11 §1.3",
        "values": [
            {"id": "pending", "ar": "بانتظار الحكم", "en": "Pending"},
            {"id": "merged", "ar": "مدموج", "en": "Merged"},
            {"id": "not-the-same", "ar": "ليسا نفس الكيان", "en": "Not the same"},
        ],
    },
    "relationState": {
        "description": "Edges between entities are machine-proposed and human-confirmable — never auto-adopted.",
        "specRef": "11 §1.2",
        "values": [
            {"id": "proposed", "ar": "مقترحة", "en": "Proposed", "token": "status.info"},
            {"id": "confirmed", "ar": "مؤكَّدة", "en": "Confirmed", "token": "status.pass"},
            {"id": "rejected", "ar": "مرفوضة", "en": "Rejected", "token": "status.neutral"},
        ],
    },
    "askScope": {
        "description": "Retrieval scope for Ask mode — mirrors the retrieval API's scopes exactly.",
        "specRef": "07 §8",
        "values": [
            {"id": "corpus", "ar": "الأرشيف كله", "en": "Whole corpus"},
            {"id": "episode", "ar": "هذه الحلقة", "en": "This episode"},
            {"id": "comments", "ar": "التعليقات", "en": "Comments"},
            {"id": "signals", "ar": "الإشارات", "en": "Signals"},
        ],
    },
    "exportFormat": {
        "description": "Export formats offered on every table.",
        "specRef": "07 §2",
        "values": [
            {"id": "csv", "ar": "CSV", "en": "CSV"},
            {"id": "markdown", "ar": "Markdown", "en": "Markdown"},
        ],
    },
    "captureState": {
        "description": "A snapshot's capture state. `retrying` is distinct from `failed` — one is still working, the other is a repair queue item.",
        "specRef": "07 §4",
        "values": [
            {"id": "ok", "ar": "ملتقَطة", "en": "Captured", "token": "status.pass"},
            {"id": "pending", "ar": "قيد الالتقاط", "en": "Pending", "token": "status.info"},
            {"id": "retrying", "ar": "إعادة محاولة", "en": "Retrying", "token": "status.warn"},
            {"id": "failed", "ar": "فشل الالتقاط", "en": "Capture failed", "token": "status.block"},
        ],
    },
    "mirrorState": {
        "description": "Whether an independent mirror (Wayback / archive.today) also holds this URL. A second receipt, not a substitute for ours.",
        "specRef": "07 §4",
        "values": [
            {"id": "present", "ar": "نسخة مرآة موجودة", "en": "Mirrored", "token": "status.pass"},
            {"id": "pending", "ar": "بانتظار المرآة", "en": "Mirror pending", "token": "status.info"},
            {"id": "missing", "ar": "لا نسخة مرآة", "en": "No mirror", "token": "status.neutral"},
        ],
    },
    "motifFreshness": {
        "description": "How worn an image family is across the corpus (LNG-08).",
        "specRef": "11 §4",
        "ordered": True,
        "values": [
            {"id": "fresh", "ar": "طازج", "en": "Fresh", "token": "status.pass", "rank": 0},
            {"id": "working", "ar": "قيد الاستعمال", "en": "In use", "token": "status.info", "rank": 1},
            {"id": "overused", "ar": "مُستهلَك", "en": "Overused", "token": "status.warn", "rank": 2},
        ],
    },
    "measureKind": {
        "description": "The kinds of computed value that MUST reach a resolving Why panel (invariant 16 §4.3). Anything rendered as one of these without provenance is a defect the crawl test fails on.",
        "specRef": "09 §4",
        "values": [
            {"id": "score", "ar": "درجة", "en": "Score"},
            {"id": "verdict", "ar": "حكم", "en": "Verdict"},
            {"id": "confidence", "ar": "ثقة", "en": "Confidence"},
            {"id": "recommendation", "ar": "توصية", "en": "Recommendation"},
            {"id": "pairing", "ar": "مطابقة", "en": "Pairing"},
            {"id": "factor", "ar": "عامل", "en": "Factor"},
        ],
    },
}


# --------------------------------------------------------------------------- #
# 2. read-models.json — new tables
# --------------------------------------------------------------------------- #

TABLES = {
    # ---- Entities (spec 11 §1) -------------------------------------------- #
    "entity_mentions": {
        "description": "Every mention of an entity in a document segment. The Mentions tab and the merge bench's 'mentions to re-point' blast radius both read this.",
        "columns": {
            "mention_id": "TEXT PRIMARY KEY — men-<hash8>",
            "slug": "TEXT NOT NULL — entities.slug",
            "seg_ref": "TEXT NOT NULL — <doc_id>@v<N>#s<NNN>",
            "doc_id": "TEXT NOT NULL",
            "ep": "TEXT — NULL for unpaired documents",
            "surface_ar": "TEXT NOT NULL — the literal string that matched, which may be an alias rather than the canonical name",
            "context_ar": "TEXT — the surrounding sentence, for quote-context expansion",
            "detected_by_run": "TEXT",
        },
        "indexes": ["slug", "ep", "doc_id"],
    },
    "entity_relations": {
        "description": "Edges between entities. Machine-proposed, human-confirmable — never auto-adopted (11 §1.2).",
        "columns": {
            "relation_id": "TEXT PRIMARY KEY — rel-<hash8>",
            "subject_slug": "TEXT NOT NULL",
            "relation_ar": "TEXT NOT NULL — the edge label in Arabic",
            "relation_en": "TEXT NOT NULL",
            "object_slug": "TEXT NOT NULL",
            "state": "TEXT NOT NULL — vocabulary.relationState",
            "evidence_ref": "TEXT — the seg_ref or claim the edge was read from",
            "confidence": "REAL — 0..1 stored; the UI renders the BAND",
            "detected_by_run": "TEXT",
        },
        "indexes": ["subject_slug", "object_slug", "state"],
    },
    "entity_dossier": {
        "description": "RES-10: what the show has already said about an entity, per episode. The contradiction strip compares the current draft against these rows.",
        "columns": {
            "dossier_id": "TEXT PRIMARY KEY",
            "slug": "TEXT NOT NULL",
            "ep": "TEXT NOT NULL",
            "stance_ar": "TEXT NOT NULL — the position the episode took, in one sentence",
            "summary_ar": "TEXT",
            "seg_refs_json": "TEXT — JSON array of the segment refs this reading is drawn from",
            "contradicts_ep": "TEXT — the episode this stance conflicts with, when one exists; drives the contradiction strip",
            "computed_at": "TEXT NOT NULL",
        },
        "indexes": ["slug", "ep"],
    },
    "entity_merge_candidates": {
        "description": "NLP-01 ambiguity pairs. One row is one merge bench (11 §1.3).",
        "columns": {
            "pair_id": "TEXT PRIMARY KEY",
            "slug_a": "TEXT NOT NULL",
            "slug_b": "TEXT NOT NULL",
            "similarity": "REAL NOT NULL — 0..1 stored; the UI renders the band plus the evidence sentence",
            "evidence_ar": "TEXT NOT NULL — why the system thinks these are the same, in words",
            "evidence_en": "TEXT NOT NULL",
            "state": "TEXT NOT NULL — vocabulary.mergePairState",
            "decided_by": "TEXT",
            "decided_at": "TEXT",
            "detected_by_run": "TEXT",
        },
        "indexes": ["state"],
    },
    # ---- Timeline (spec 11 §2) -------------------------------------------- #
    "timeline_events": {
        "description": "NLP-04 date extractions plus ledger event-date claims, merged into one chronology.",
        "columns": {
            "event_id": "TEXT PRIMARY KEY — tev-<hash8>",
            "date_value": "TEXT NOT NULL — ISO-8601, truncated to the precision (1964-10 for month precision)",
            "precision": "TEXT NOT NULL — vocabulary.datePrecision",
            "text_ar": "TEXT NOT NULL",
            "era_ar": "TEXT — the swimlane label for the era band view",
            "confidence": "REAL — 0..1 stored; the UI renders the BAND",
            "used_on_air": "INTEGER NOT NULL DEFAULT 0 — 1 when an aired episode used it; the 'in sources only' filter is its complement",
            "disputed": "INTEGER NOT NULL DEFAULT 0 — sources disagree; neither date is auto-chosen (11 §2)",
            "source_count": "INTEGER NOT NULL DEFAULT 0",
            "claim_ref": "TEXT — the ledger claim this event came from, when it did",
            "superseded_by": "TEXT — corrections supersede, never overwrite (11 §2)",
            "updated_at": "TEXT NOT NULL",
        },
        "indexes": ["date_value", "precision", "disputed"],
    },
    "timeline_event_sources": {
        "description": "The candidate sources behind one event, each with its raw date string and the normalisation trace («١٩٦٤ → 1964-10 · precision: month»).",
        "columns": {
            "event_id": "TEXT NOT NULL",
            "idx": "INTEGER NOT NULL",
            "source_ref": "TEXT NOT NULL",
            "snapshot_id": "TEXT — NULL means the receipt is MISSING (render the broken hop)",
            "raw_ar": "TEXT NOT NULL — the date exactly as the source wrote it",
            "normalized": "TEXT NOT NULL — what the normaliser made of it",
            "precision": "TEXT NOT NULL — vocabulary.datePrecision this source supports",
            "grade": "TEXT — vocabulary.sourceGrade",
        },
        "indexes": ["event_id"],
    },
    "timeline_event_entities": {
        "description": "Which entities an event touches. Powers the entity page's Timeline tab and the entity filter.",
        "columns": {
            "event_id": "TEXT NOT NULL",
            "slug": "TEXT NOT NULL",
        },
        "indexes": ["event_id", "slug"],
    },
    # ---- Jokes & Motifs registry (spec 11 §3–§4) --------------------------- #
    "registry_uses": {
        "description": "Every use of a registry entry, with the variant text as delivered. Every use is a receipt (11 §3.2).",
        "columns": {
            "use_id": "TEXT PRIMARY KEY",
            "entry_id": "TEXT NOT NULL",
            "ep": "TEXT NOT NULL",
            "version": "INTEGER",
            "seg_ref": "TEXT",
            "variant_ar": "TEXT NOT NULL — the text as it appeared in this use",
            "context_ar": "TEXT",
            "used_at": "TEXT NOT NULL",
            "quoted_back": "INTEGER NOT NULL DEFAULT 0 — audience comments quoting this use; the sparkline reads this column",
            "top_comment_id": "TEXT — the most-liked quote-back, for the highlighted quote",
        },
        "indexes": ["entry_id", "ep"],
    },
    "motif_fields": {
        "description": "LNG-08 image families — maps, borders, papers, receipts, archives, passports, empires, markets. Browse-first, not admin-first (11 §4).",
        "columns": {
            "field_id": "TEXT PRIMARY KEY",
            "name_ar": "TEXT NOT NULL",
            "name_en": "TEXT NOT NULL",
            "freshness": "TEXT NOT NULL — vocabulary.motifFreshness",
            "member_count": "INTEGER NOT NULL DEFAULT 0",
            "note_ar": "TEXT — the plain-language footnote the freshness chip needs",
            "updated_at": "TEXT NOT NULL",
        },
        "indexes": ["freshness"],
    },
    "motif_field_members": {
        "description": "Registry entries belonging to an image family.",
        "columns": {
            "field_id": "TEXT NOT NULL",
            "entry_id": "TEXT NOT NULL",
        },
        "indexes": ["field_id", "entry_id"],
    },
    # ---- Cutting-room floor (spec 07 §5) ---------------------------------- #
    "floor_items": {
        "description": "Lines cut from a script, kept with the reason and the version pair they fell between ('cut at v6 → v7').",
        "columns": {
            "floor_id": "TEXT PRIMARY KEY — flr-<hash8>",
            "text_ar": "TEXT NOT NULL",
            "kind": "TEXT NOT NULL — vocabulary.beatKind, the beat the line served",
            "ep": "TEXT NOT NULL",
            "cut_from_version": "INTEGER NOT NULL",
            "cut_to_version": "INTEGER NOT NULL",
            "why_cut": "TEXT NOT NULL — vocabulary.whyCut",
            "tags_json": "TEXT — JSON array of topic tags; powers 'resurfaceable for topic X'",
            "state": "TEXT NOT NULL — vocabulary.floorState",
            "resurfaced_into_ep": "TEXT",
            "created_at": "TEXT NOT NULL",
        },
        "indexes": ["ep", "state", "why_cut"],
    },
    # ---- Documents: packets and transcripts (spec 07 §3) ------------------- #
    "packet_passages": {
        "description": "Passages inside a source packet with their RES-01 grade and what the script did with each (used / transformed / ignored).",
        "columns": {
            "passage_id": "TEXT PRIMARY KEY",
            "doc_id": "TEXT NOT NULL — the source packet document",
            "idx": "INTEGER NOT NULL",
            "text_ar": "TEXT NOT NULL",
            "grade": "TEXT NOT NULL — vocabulary.sourceGrade",
            "use": "TEXT NOT NULL — vocabulary.passageUse",
            "used_in_seg_ref": "TEXT — the script segment that used it, when it was used",
            "alignment_note_ar": "TEXT — the alignment evidence behind the use verdict",
            "snapshot_id": "TEXT",
            "claim_ref": "TEXT",
        },
        "indexes": ["doc_id", "use"],
    },
    "utterances": {
        "description": "Transcript utterances: timestamps, per-utterance STT confidence, and divergence from the scripted line (COR-03).",
        "columns": {
            "seg_ref": "TEXT PRIMARY KEY",
            "doc_id": "TEXT NOT NULL",
            "version": "INTEGER NOT NULL",
            "idx": "INTEGER NOT NULL",
            "t_start_ms": "INTEGER NOT NULL — play-position deep links use this as the YouTube t= value",
            "t_end_ms": "INTEGER",
            "confidence": "REAL — 0..1 stored; low-confidence utterances render visibly lighter with the exact value in the tooltip",
            "speaker": "TEXT",
            "divergence": "TEXT — vocabulary.divergenceKind, NULL when the delivery matched the script",
            "script_seg_ref": "TEXT — the scripted line this diverged from; drives the 'show script line' flip",
        },
        "indexes": ["doc_id", "divergence"],
    },
    # ---- Shared explorer machinery (spec 07 §2) --------------------------- #
    "saved_views": {
        "description": "Per-user and shared saved views. The filter state also lives in the URL, so a view is a name for a link — never a private blob (07 §2).",
        "columns": {
            "view_id": "TEXT PRIMARY KEY",
            "owner": "TEXT NOT NULL — users.username",
            "collection": "TEXT NOT NULL — vocabulary.libraryCollection",
            "name_ar": "TEXT NOT NULL",
            "name_en": "TEXT NOT NULL",
            "filters_json": "TEXT NOT NULL — JSON object of field:value pairs, the same shape the URL encodes",
            "shared": "INTEGER NOT NULL DEFAULT 0",
            "is_problem_view": "INTEGER NOT NULL DEFAULT 0 — the health hooks behind the Library tiles' sub-counts",
            "created_at": "TEXT NOT NULL",
        },
        "indexes": ["owner", "collection"],
    },
    # ---- Provenance: the Why panel (spec 09 §4, invariant 16 §4.3) -------- #
    "provenance": {
        "description": "One row per computed value the UI renders. Invariant 16 §4.3: any score/verdict/confidence/recommendation MUST reach a resolving Why panel, and this table is what makes that resolvable rather than aspirational. `measure_ref` grammar: <object-ref>#<measure>, e.g. awk-clm-00007#confidence, awk-e004@v6#GATE-FACT.",
        "columns": {
            "measure_ref": "TEXT PRIMARY KEY",
            "measure_kind": "TEXT NOT NULL — vocabulary.measureKind",
            "subject_ref": "TEXT NOT NULL — the object the measure is about",
            "value_text": "TEXT — the rendered value as a string, so the panel can restate what it is explaining",
            "value_num": "REAL",
            "produced_by_pass": "TEXT — FAM-NN pass id",
            "pass_version": "INTEGER",
            "worker": "TEXT — model or device that ran it",
            "prompt_version": "TEXT — prompt package version",
            "run_id": "TEXT",
            "inputs_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of {ref, version} the value was computed from",
            "bible_slices_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of {asset, name_ar, name_en, version, layer_ar, layer_en}",
            "evidence_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of refs the value cites",
            "degradations_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of {flag, note_ar, note_en} for anything that ran degraded, uncalibrated or low-confidence",
            "complete": "INTEGER NOT NULL DEFAULT 1 — 0 renders 'provenance incomplete — this is a defect' (09 §4)",
            "computed_at": "TEXT NOT NULL",
        },
        "indexes": ["subject_ref", "measure_kind"],
    },
    "provenance_history": {
        "description": "Prior values of the same measure on prior versions — the Why panel's mini-sparkline (09 §4).",
        "columns": {
            "measure_ref": "TEXT NOT NULL",
            "idx": "INTEGER NOT NULL",
            "at": "TEXT NOT NULL",
            "version": "INTEGER",
            "value_num": "REAL",
            "value_text": "TEXT",
        },
        "indexes": ["measure_ref"],
    },
    # ---- Ask mode (spec 07 §8) -------------------------------------------- #
    "ask_answers": {
        "description": "Retrieval answers for Ask mode. A miss is a first-class answer with neighbours, not an empty result (07 §8).",
        "columns": {
            "answer_id": "TEXT PRIMARY KEY",
            "question_ar": "TEXT NOT NULL",
            "question_en": "TEXT",
            "scope": "TEXT NOT NULL — vocabulary.askScope",
            "miss": "INTEGER NOT NULL DEFAULT 0 — 1 when the corpus does not cover this; the UI styles it neutrally and shows neighbours",
            "neighbors_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of refs for the nearest-related results",
            "coverage_source": "TEXT — set when the answer routes to Coverage Map data, so the UI can say «حسب خريطة التغطية»",
            "latency_ms": "INTEGER — measured retrieval latency, stored not invented",
            "computed_at": "TEXT NOT NULL",
        },
        "indexes": ["scope"],
    },
    "ask_answer_sentences": {
        "description": "One row per answer sentence. Every claim-bearing sentence carries citations — an uncited one is structurally impossible because the renderer refuses to emit it (07 §8).",
        "columns": {
            "answer_id": "TEXT NOT NULL",
            "idx": "INTEGER NOT NULL",
            "text_ar": "TEXT NOT NULL",
            "claim_bearing": "INTEGER NOT NULL DEFAULT 1",
            "citations_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of refs; MUST be non-empty when claim_bearing=1",
        },
        "indexes": ["answer_id"],
    },
}

# Columns added to tables that already exist.
TABLE_COLUMN_ADDITIONS = {
    "entities": {
        "curation_state": "TEXT NOT NULL DEFAULT 'uncurated' — vocabulary.curationState",
        "curated_by": "TEXT — users.username; the curated badge names who and when",
        "curated_at": "TEXT",
        "sensitivity_reason_ar": "TEXT — a sensitivity chip without a reason is an unexplained warning (11 §1.2)",
        "sensitivity_reason_en": "TEXT",
        "dossier_updated_at": "TEXT — when the dossier was last rebuilt from mentions",
        "episode_count": "INTEGER NOT NULL DEFAULT 0",
        "last_mentioned_at": "TEXT",
    },
    "registry_entries": {
        "title_ar": "TEXT — the short display title («أختام البيروقراطي»); text_ar stays the canonical body",
        "protected_by": "TEXT — users.username; protected entries show who protected and why (11 §3.2)",
        "protected_reason_ar": "TEXT",
        "cooldown_until_ep": "TEXT — the episode the rest ends at, for the resting countdown",
        "fit_tags_json": "TEXT — JSON array of fit tags",
        "first_detected_by_run": "TEXT",
    },
    "snapshots": {
        "sha256": "TEXT — content hash, part of the capture chain",
        "mirror_state": "TEXT — vocabulary.mirrorState",
        "mirror_url": "TEXT",
        "cited_by_count": "INTEGER NOT NULL DEFAULT 0",
        "capture_chain_json": "TEXT — JSON array of {at, agent, outcome} capture attempts",
    },
}


# --------------------------------------------------------------------------- #
# 3. decision-types.json — the curation decisions
# --------------------------------------------------------------------------- #

DECISION_TYPES = [
    {
        "id": "entity-split",
        "en": "Split an entity",
        "ar": "فصل كيان",
        "family": "library",
        "subjectKind": "entity",
        "authority": "curate",
        "ceremony": "reason",
        "reversible": True,
        "blastRadius": True,
        "options": [
            {"id": "split", "en": "Split", "ar": "فصل", "intent": "primary"},
            {"id": "cancel", "en": "Leave as one", "ar": "إبقاؤه واحدًا", "intent": "secondary"},
        ],
    },
    {
        "id": "entity-merge-reverse",
        "en": "Reverse a merge",
        "ar": "التراجع عن دمج",
        "family": "library",
        "subjectKind": "entity",
        "authority": "curate",
        "ceremony": "reason",
        "reversible": False,
        "blastRadius": True,
        "options": [
            {"id": "reverse", "en": "Reverse the merge", "ar": "التراجع عن الدمج", "intent": "primary"},
            {"id": "keep", "en": "Keep merged", "ar": "إبقاء الدمج", "intent": "secondary"},
        ],
    },
    {
        "id": "entity-not-the-same",
        "en": "Rule two entities distinct",
        "ar": "تقرير أنهما كيانان مختلفان",
        "family": "library",
        "subjectKind": "entity",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "not-the-same", "en": "Not the same", "ar": "ليسا نفس الكيان", "intent": "primary"},
        ],
    },
    {
        "id": "entity-sensitivity",
        "en": "Set entity sensitivity",
        "ar": "ضبط حساسية كيان",
        "family": "library",
        "subjectKind": "entity",
        "authority": "owner",
        "ceremony": "reason",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "none", "en": "None", "ar": "بلا حساسية", "intent": "secondary"},
            {"id": "low", "en": "Low", "ar": "منخفضة", "intent": "secondary"},
            {"id": "medium", "en": "Medium", "ar": "متوسطة", "intent": "primary"},
            {"id": "high", "en": "High", "ar": "عالية", "intent": "danger"},
        ],
    },
    {
        "id": "entity-alias",
        "en": "Change an entity's aliases",
        "ar": "تعديل أسماء كيان البديلة",
        "family": "library",
        "subjectKind": "entity",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "add", "en": "Add alias", "ar": "إضافة اسم بديل", "intent": "primary"},
            {"id": "remove", "en": "Remove alias", "ar": "إزالة اسم بديل", "intent": "secondary"},
        ],
    },
    {
        "id": "entity-relation-confirm",
        "en": "Confirm a proposed relation",
        "ar": "تأكيد علاقة مقترحة",
        "family": "library",
        "subjectKind": "entity",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "confirm", "en": "Confirm", "ar": "تأكيد", "intent": "primary"},
            {"id": "reject", "en": "Reject", "ar": "رفض", "intent": "secondary"},
        ],
    },
    {
        "id": "registry-state",
        "en": "Change a registry entry's state",
        "ar": "تغيير حالة مدخل في السجل",
        "family": "library",
        "subjectKind": "registry-entry",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "protect", "en": "Protect", "ar": "حماية", "intent": "primary"},
            {"id": "retire", "en": "Retire", "ar": "تقاعد", "intent": "danger"},
            {"id": "rest", "en": "Rest", "ar": "إراحة", "intent": "secondary"},
            {"id": "activate", "en": "Return to active", "ar": "إعادة للاستعمال", "intent": "secondary"},
        ],
    },
    {
        "id": "timeline-correct",
        "en": "Correct an event's date",
        "ar": "تصحيح تاريخ حدث",
        "family": "library",
        "subjectKind": "timeline-event",
        "authority": "curate",
        "ceremony": "reason",
        "reversible": False,
        "blastRadius": True,
        "options": [
            {"id": "correct", "en": "Correct with this source", "ar": "التصحيح بهذا المصدر", "intent": "primary"},
        ],
    },
    {
        "id": "timeline-merge",
        "en": "Merge duplicate events",
        "ar": "دمج حدثين مكرّرين",
        "family": "library",
        "subjectKind": "timeline-event",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": True,
        "options": [
            {"id": "merge", "en": "Merge", "ar": "دمج", "intent": "primary"},
            {"id": "keep", "en": "Keep separate", "ar": "إبقاؤهما منفصلين", "intent": "secondary"},
        ],
    },
    {
        "id": "floor-resurface",
        "en": "Resurface a cut line",
        "ar": "إعادة سطر محذوف",
        "family": "library",
        "subjectKind": "floor-item",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "joke-room", "en": "Send to the joke room", "ar": "إلى غرفة النكات", "intent": "primary"},
            {"id": "treatment-inputs", "en": "Send to treatment inputs", "ar": "إلى مدخلات المعالجات", "intent": "secondary"},
        ],
    },
    {
        "id": "floor-discard",
        "en": "Discard a cut line",
        "ar": "استبعاد سطر محذوف",
        "family": "library",
        "subjectKind": "floor-item",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "discard", "en": "Discard", "ar": "استبعاد", "intent": "primary"},
        ],
    },
    {
        "id": "snapshot-recapture",
        "en": "Re-capture a snapshot",
        "ar": "إعادة التقاط لقطة",
        "family": "library",
        "subjectKind": "snapshot",
        "authority": "ops",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "recapture", "en": "Re-capture", "ar": "إعادة الالتقاط", "intent": "primary"},
        ],
    },
    {
        "id": "claim-reverify",
        "en": "Re-verify a claim now",
        "ar": "إعادة تحقّق فورية",
        "family": "library",
        "subjectKind": "claim",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "reverify", "en": "Re-verify now", "ar": "أعد التحقّق الآن", "intent": "primary"},
        ],
    },
    {
        "id": "saved-view-save",
        "en": "Save a view",
        "ar": "حفظ عرض",
        "family": "library",
        "subjectKind": "saved-view",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "private", "en": "Save for me", "ar": "حفظ لي", "intent": "primary"},
            {"id": "shared", "en": "Save and share", "ar": "حفظ ومشاركة", "intent": "secondary"},
        ],
    },
]


# --------------------------------------------------------------------------- #
# 4. event-map.json — the events that invalidate library query keys
# --------------------------------------------------------------------------- #

EVENTS = [
    {
        "type": "registry.changed",
        "en": "Registry entry changed",
        "ar": "تغيّر مدخل في السجل",
        "invalidates": [["registry"], ["registry", "{entry_id}"], ["library", "counts"]],
        "announce": "polite",
        "payload": ["entry_id", "state", "actor"],
    },
    {
        "type": "timeline.changed",
        "en": "Timeline event changed",
        "ar": "تغيّر حدث في الخط الزمني",
        "invalidates": [["timeline"], ["timeline", "{event_id}"], ["library", "counts"]],
        "announce": "polite",
        "payload": ["event_id", "precision", "actor"],
    },
    {
        "type": "floor.changed",
        "en": "Cutting-room floor changed",
        "ar": "تغيّرت غرفة المونتاج",
        "invalidates": [["floor"], ["library", "counts"]],
        "announce": "polite",
        "payload": ["floor_id", "state", "actor"],
    },
    {
        "type": "snapshot.changed",
        "en": "Snapshot capture changed",
        "ar": "تغيّرت حالة لقطة مؤرشفة",
        "invalidates": [["snapshots"], ["snapshots", "{snapshot_id}"], ["library", "counts"]],
        "announce": "polite",
        "payload": ["snapshot_id", "capture_state", "attempts"],
    },
    {
        "type": "view.changed",
        "en": "Saved view changed",
        "ar": "تغيّر عرض محفوظ",
        "invalidates": [["saved-views"]],
        "announce": "polite",
        "payload": ["view_id", "collection", "owner"],
    },
]


# --------------------------------------------------------------------------- #
# apply
# --------------------------------------------------------------------------- #


def main() -> int:
    changed: list[str] = []

    # 1. vocabulary
    vocab = load("vocabulary.json")
    added = [k for k in VOCAB_FAMILIES if k not in vocab["families"]]
    for family_id, family in VOCAB_FAMILIES.items():
        vocab["families"].setdefault(family_id, family)
    if added:
        for ref in ("07 §1", "07 §8", "11 §1", "11 §2", "11 §3"):
            if ref not in vocab["specRefs"]:
                vocab["specRefs"].append(ref)
        save("vocabulary.json", vocab)
        changed.append(f"vocabulary.json: +{len(added)} families ({', '.join(added)})")

    # 2. read models
    rm = load("read-models.json")
    new_tables = [k for k in TABLES if k not in rm["tables"]]
    for table_id, table in TABLES.items():
        rm["tables"].setdefault(table_id, table)
    new_columns = 0
    for table_id, cols in TABLE_COLUMN_ADDITIONS.items():
        target = rm["tables"][table_id]["columns"]
        for col, decl in cols.items():
            if col not in target:
                target[col] = decl
                new_columns += 1
    # Promote the two columns that were inline enums into real family references.
    reg = rm["tables"]["registry_entries"]["columns"]
    reg["kind"] = "TEXT NOT NULL — vocabulary.registryKind"
    reg["state"] = "TEXT NOT NULL — vocabulary.registryState"
    reg["audience_signal"] = "TEXT — vocabulary.audienceSignal"
    ent = rm["tables"]["entities"]["columns"]
    ent["kind"] = "TEXT NOT NULL — vocabulary.entityKind"
    ent["sensitivity"] = "TEXT — vocabulary.sensitivity"
    snap = rm["tables"]["snapshots"]["columns"]
    snap["capture_state"] = "TEXT NOT NULL — vocabulary.captureState"
    if new_tables or new_columns:
        for ref in ("07 §1–§9", "09 §1–§4", "11 §1–§4"):
            if ref not in rm["specRefs"]:
                rm["specRefs"].append(ref)
        save("read-models.json", rm)
        changed.append(
            f"read-models.json: +{len(new_tables)} tables, +{new_columns} columns on existing tables"
        )

    # 3. decision types
    dt = load("decision-types.json")
    known = {t["id"] for t in dt["types"]}
    fresh = [t for t in DECISION_TYPES if t["id"] not in known]
    if fresh:
        # Every WP5 decision is library upkeep; the family already exists, so no
        # new family is introduced (a fifth family would be a taxonomy change, not
        # an addition).
        dt["types"].extend(fresh)
        save("decision-types.json", dt)
        changed.append(f"decision-types.json: +{len(fresh)} types")

    # 4. event map
    em = load("event-map.json")
    known_events = {e["type"] for e in em["events"]}
    fresh_events = [e for e in EVENTS if e["type"] not in known_events]
    if fresh_events:
        em["events"].extend(fresh_events)
        save("event-map.json", em)
        changed.append(f"event-map.json: +{len(fresh_events)} events")

    if not changed:
        print("contracts already carry WP5 — no change")
        return 0
    for line in changed:
        print(f"  {line}")
    print("\nNow run: npm run generate  (vocab TS + locales)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
