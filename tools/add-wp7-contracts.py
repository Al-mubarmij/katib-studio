#!/usr/bin/env python3
"""One-shot contract extension for WP7 — Bible & Settings (spec 11, 04 §8–§9, 15 §WP7).

Run once; idempotent (re-running is a no-op). Adds:
  * contracts/vocabulary.json    — the enum families the twelve assets and the config forms need
  * contracts/read-models.json   — the tables behind the asset pages, the bundles and the settings forms
  * contracts/decision-types.json— the curation verbs the asset pages resolve to
  * contracts/event-map.json     — the events that invalidate their query keys

Kept as a script rather than a hand-edit so the additions are reviewable as a
diff of intent, and so the ordering inside each file stays deterministic.

Five notes on choices this file makes where spec 11 under-determines
-------------------------------------------------------------------
1. **`config_fields` is one generic table, not one table per config file.**
   Spec 04 §9 says *every* config file renders as "a form with field-level docs,
   current-vs-default badges, and a change history tab" — one sentence covering
   gates.yaml, schedule.yaml, routing.yaml, recommendation.yaml and the show
   manifest alike. Modelling that as five parallel tables would make the shared
   behaviour five implementations of the same thing, and the acceptance ("config
   forms show default-vs-current and render change history") would then be five
   separate proofs. One `config_fields` row per field, with `default_value` and
   `current_value` beside each other, makes the badge a property of the data
   rather than of each page. Logged as D-0WP7A.

2. **`human_only` is a column, and the API reads it as an authority escalation.**
   Spec 11 §6.2 marks whole *fields* human-only (avoidance entries, the taboo
   lexicon section, entity sensitivity); spec 04 §8 puts Editor below Owner for
   exactly those. Rather than mint one owner-authority decision type per field —
   which would fork `config-change` and orphan its history — `human_only` on the
   row escalates the required authority to `owner` at submit time, generalising
   the `_touches_people_or_authority` rule that already exists in
   `busclient/decisions.py`. This is what makes WP7 acceptance 2 ("human-only
   fields unreachable by Editor at API level") a property of the store rather
   than of each endpoint. Logged as D-0WP7B.

3. **The cascade classes are the blast-radius classes, reused verbatim.**
   `stays-valid | marked-stale | rerun-advised | invalidated` already exist as
   the `class` values `read_models/blast_radius.py::_group` emits (spec 04 §6).
   Spec 04 §9's "fields carrying cascade classes show Blast Radius" is the same
   axis seen from the config side, so `cascadeClass` names those four tokens
   instead of inventing a parallel set. Logged as D-0WP7C.

4. **`bible_downstream_flags` is a stored table, not a computed join.**
   WP7 acceptance 1 asks that three specific acts "produce correct journal
   records **and downstream flags**". A flag derived at read time would be a
   restatement of the decision, not evidence that the cascade ran; and it could
   not record a flag that was later cleared. One row per (decision → affected
   artifact) makes the cascade inspectable after the fact, which is what the
   acceptance is actually asking to see. Logged as D-0WP7D.

5. **`ritualState` covers both the stack and its items.** Spec 11 §7 wants
   stacks that are "finishable and defer cleanly"; a stack and a step have the
   same three states (pending / done / deferred) and 16 §4.4 asks for one enum
   module per family, so two families here would be a fork of one. Logged as
   D-0WP7E.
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
    # ---- The Bible: how an asset may be edited (11 §6.2) ------------------ #
    "editClass": {
        "specRef": "11 §6.2",
        "description": "Stated at the top of every asset page: who may change this, and how.",
        "ordered": True,
        "values": [
            {"id": "auto", "en": "Maintained automatically", "ar": "يُحدَّث تلقائيًا", "rank": 0},
            {"id": "propose-confirm", "en": "Suggested, you confirm", "ar": "يُقترح، وتؤكّد أنت", "rank": 1},
            {"id": "human-only", "en": "Human-only", "ar": "بشري فقط", "rank": 2},
        ],
    },
    "proposalState": {
        "specRef": "11 §6.2",
        "description": "Where a suggested change sits in its confirm cycle.",
        "values": [
            {"id": "open", "en": "Waiting on you", "ar": "بانتظارك"},
            {"id": "accepted", "en": "Accepted", "ar": "مقبول"},
            {"id": "accepted-edited", "en": "Accepted after edit", "ar": "مقبول بعد تعديل"},
            {"id": "rejected", "en": "Rejected", "ar": "مرفوض"},
            {"id": "superseded", "en": "Superseded", "ar": "محلّ بغيره"},
        ],
    },
    "proposalKind": {
        "specRef": "11 §6.2",
        "description": "What shape of delta a proposal carries, so the lane can render it without a schema guess.",
        "values": [
            {"id": "marker-add", "en": "New voice marker", "ar": "علامة صوت جديدة"},
            {"id": "marker-strike", "en": "Strike a voice marker", "ar": "شطب علامة صوت"},
            {"id": "negative-signature", "en": "Negative signature", "ar": "التوقيع السالب"},
            {"id": "lexicon-entry", "en": "Lexicon entry", "ar": "مدخل معجمي"},
            {"id": "persona-trait", "en": "Persona trait", "ar": "سمة شخصية جمهور"},
            {"id": "prior-weight", "en": "Craft weight", "ar": "وزن صنعة"},
            {"id": "rule-add", "en": "New taste rule", "ar": "قاعدة ذوق جديدة"},
            {"id": "rule-expire", "en": "Rule not reinforced", "ar": "قاعدة لم تُعزَّز"},
            {"id": "dna-note", "en": "Episode DNA note", "ar": "ملاحظة بصمة حلقة"},
        ],
    },
    # ---- B2 Voice Fingerprint (11 §6.2) ----------------------------------- #
    "fingerprintLayer": {
        "specRef": "11 §6.2",
        "description": "The six layers of the voice fingerprint, plus the negative signature that is defined by absence.",
        "ordered": True,
        "values": [
            {"id": "lexical", "en": "Lexical markers", "ar": "علامات معجمية", "rank": 0},
            {"id": "syntax", "en": "Syntax", "ar": "التركيب", "rank": 1},
            {"id": "rhetoric", "en": "Rhetoric", "ar": "البلاغة", "rank": 2},
            {"id": "address", "en": "Address", "ar": "المخاطبة", "rank": 3},
            {"id": "code-switch", "en": "Code-switching", "ar": "التناوب اللغوي", "rank": 4},
            {"id": "delivery", "en": "Delivery", "ar": "الأداء", "rank": 5},
            {"id": "negative", "en": "Negative signature", "ar": "التوقيع السالب", "rank": 6},
        ],
    },
    # ---- B4 Dialect Lexicon (11 §6.2) ------------------------------------- #
    "lexiconSection": {
        "specRef": "11 §6.2",
        "description": "The seven sections of the dialect lexicon.",
        "ordered": True,
        "values": [
            {"id": "core", "en": "Core", "ar": "الأساس", "rank": 0},
            {"id": "intrusions", "en": "Intrusions", "ar": "الدخيل", "rank": 1},
            {"id": "syntax", "en": "Syntax", "ar": "التركيب", "rank": 2},
            {"id": "amthal", "en": "Proverbs", "ar": "الأمثال", "rank": 3},
            {"id": "orthography", "en": "Orthography", "ar": "الإملاء", "rank": 4},
            {"id": "allowances", "en": "Allowances", "ar": "الرُّخَص", "rank": 5},
            {"id": "taboo", "en": "Taboo-restricted", "ar": "المحظور", "rank": 6},
        ],
    },
    # ---- B8 Avoidance Register (11 §6.2) ---------------------------------- #
    "avoidanceClass": {
        "specRef": "11 §6.2",
        "description": "How a territory is avoided. Never a severity — this is a handling instruction.",
        "ordered": True,
        "values": [
            {"id": "hard-avoid", "en": "Hard avoid", "ar": "تجنّب تام", "rank": 0},
            {"id": "handle-with-care", "en": "Handle with care", "ar": "تناوُل بحذر", "rank": 1},
            {"id": "requires-format", "en": "Requires a format", "ar": "يتطلّب قالبًا", "rank": 2},
        ],
    },
    "avoidanceState": {
        "specRef": "11 §6.2",
        "description": "Whether a territory is closed, opened by a two-key ceremony, or due for review.",
        "values": [
            {"id": "closed", "en": "Closed", "ar": "مغلقة"},
            {"id": "open", "en": "Opened", "ar": "مفتوحة"},
            {"id": "review-due", "en": "Review due", "ar": "مراجعة مستحقّة"},
        ],
    },
    # ---- B7 Audience Model (11 §5) ---------------------------------------- #
    "personaKind": {
        "specRef": "11 §5",
        "description": "A clustered persona is a model of real viewers; a red-team archetype is a fixed adversarial lens.",
        "values": [
            {"id": "clustered", "en": "From clusters", "ar": "من التجمّعات"},
            {"id": "red-team", "en": "Red-team archetype", "ar": "نموذج مواجهة"},
        ],
    },
    # ---- B10 / B11 half-life (11 §6.2) ------------------------------------ #
    "ruleState": {
        "specRef": "11 §6.2",
        "description": "Half-life state of a craft weight or taste rule. Inactive means unreinforced, not wrong.",
        "ordered": True,
        "values": [
            {"id": "active", "en": "Active", "ar": "سارية", "rank": 0},
            {"id": "decaying", "en": "Decaying", "ar": "تضعف", "rank": 1},
            {"id": "inactive", "en": "Inactive", "ar": "خاملة", "rank": 2},
        ],
    },
    # ---- B1 Episode DNA (11 §6.2) ----------------------------------------- #
    "dnaDimension": {
        "specRef": "11 §6.2",
        "description": "The six dimensions a per-episode DNA card records.",
        "ordered": True,
        "values": [
            {"id": "structure", "en": "Structure", "ar": "البناء", "rank": 0},
            {"id": "comedy-mix", "en": "Comedy mix", "ar": "مزيج الكوميديا", "rank": 1},
            {"id": "voice", "en": "Voice", "ar": "الصوت", "rank": 2},
            {"id": "research-use", "en": "Research used", "ar": "توظيف البحث", "rank": 3},
            {"id": "delivery", "en": "Delivery", "ar": "الأداء", "rank": 4},
            {"id": "audience-refs", "en": "Audience references", "ar": "إشارات الجمهور", "rank": 5},
        ],
    },
    # ---- Bundles (11 §6.3) ------------------------------------------------- #
    "bundleState": {
        "specRef": "11 §6.3",
        "description": "A quarterly bundle is drafted, released, or frozen as the baseline drift is measured against.",
        "values": [
            {"id": "draft", "en": "Draft", "ar": "مسوّدة"},
            {"id": "released", "en": "Released", "ar": "صادرة"},
            {"id": "baseline", "en": "Frozen baseline", "ar": "خط أساس مجمَّد"},
        ],
    },
    # ---- Ritual stacks (11 §7) -------------------------------------------- #
    "ritualCadence": {
        "specRef": "11 §7",
        "description": "How often a curation stack comes round.",
        "ordered": True,
        "values": [
            {"id": "weekly", "en": "Weekly", "ar": "أسبوعي", "rank": 0},
            {"id": "monthly", "en": "Monthly", "ar": "شهري", "rank": 1},
            {"id": "quarterly", "en": "Quarterly", "ar": "فصلي", "rank": 2},
        ],
    },
    "ritualState": {
        "specRef": "11 §7",
        "description": "State of a ritual stack and of each step inside it. Deferring is a finish, not a failure.",
        "values": [
            {"id": "pending", "en": "Not done yet", "ar": "لم يُنجز بعد"},
            {"id": "done", "en": "Done", "ar": "تم"},
            {"id": "deferred", "en": "Deferred", "ar": "مؤجَّل"},
        ],
    },
    # ---- Settings (04 §9, 03 §9) ------------------------------------------ #
    "configFile": {
        "specRef": "03 §9",
        "description": "The settings surfaces, each backed by one config file or registry.",
        "ordered": True,
        "values": [
            {"id": "gates", "en": "Gates", "ar": "البوابات", "route": "/settings/gates", "path": "gates.yaml", "rank": 0},
            {"id": "routing", "en": "Routing & residency", "ar": "التوجيه والإقامة", "route": "/settings/routing", "path": "routing.yaml", "rank": 1},
            {"id": "schedule", "en": "Schedule", "ar": "الجدولة", "route": "/settings/schedule", "path": "schedule.yaml", "rank": 2},
            {"id": "feeds", "en": "Feeds", "ar": "المصادر الإخبارية", "route": "/settings/feeds", "path": "feeds.yaml", "rank": 3},
            {"id": "recommendation", "en": "Recommendation", "ar": "الترشيح", "route": "/settings/recommendation", "path": "recommendation.yaml", "rank": 4},
            {"id": "people", "en": "People", "ar": "الأشخاص", "route": "/settings/people", "path": "people.yaml", "rank": 5},
            {"id": "notifications", "en": "Notifications", "ar": "التنبيهات", "route": "/settings/notifications", "path": "notifications.yaml", "rank": 6},
            {"id": "show", "en": "Show profile", "ar": "ملف البرنامج", "route": "/settings/show", "path": "profile/manifest.yaml", "rank": 7},
            {"id": "appearance", "en": "Appearance", "ar": "المظهر", "route": "/settings/appearance", "path": "appearance.yaml", "rank": 8},
            {"id": "connections", "en": "Connections", "ar": "الوصلات", "route": "/settings/connections", "path": "adapters.yaml", "rank": 9},
        ],
    },
    "configFieldKind": {
        "specRef": "04 §9",
        "description": "The control a config field renders as. Drives the form, not the storage.",
        "values": [
            {"id": "integer", "en": "Whole number", "ar": "عدد صحيح"},
            {"id": "decimal", "en": "Decimal", "ar": "عدد عشري"},
            {"id": "boolean", "en": "On or off", "ar": "تشغيل أو إيقاف"},
            {"id": "enum", "en": "One of a set", "ar": "اختيار من مجموعة"},
            {"id": "duration", "en": "Duration", "ar": "مدة"},
            {"id": "time", "en": "Time of day", "ar": "وقت من اليوم"},
            {"id": "text", "en": "Text", "ar": "نص"},
        ],
    },
    "cascadeClass": {
        "specRef": "04 §6",
        "description": "What a change does to what already exists downstream. The same four classes the blast-radius preview groups by.",
        "ordered": True,
        "values": [
            {"id": "stays-valid", "en": "Stays valid", "ar": "يبقى صالحًا", "rank": 0},
            {"id": "marked-stale", "en": "Marked stale", "ar": "يُعلَّم قديمًا", "rank": 1},
            {"id": "rerun-advised", "en": "Rerun advised", "ar": "يُنصح بإعادة التشغيل", "rank": 2},
            {"id": "invalidated", "en": "Invalidated", "ar": "يسقط ويُعاد", "rank": 3},
        ],
    },
    "connectionKind": {
        "specRef": "03 §9",
        "description": "How an external service is attached.",
        "values": [
            {"id": "oauth", "en": "OAuth", "ar": "تفويض OAuth"},
            {"id": "api-key", "en": "API key", "ar": "مفتاح واجهة"},
            {"id": "bot-link", "en": "Bot link", "ar": "ربط بوت"},
            {"id": "adapter", "en": "Adapter", "ar": "موائم"},
        ],
    },
    "connectionState": {
        "specRef": "03 §9",
        "description": "Health of an external connection, including the window before an OAuth grant lapses.",
        "ordered": True,
        "values": [
            {"id": "connected", "en": "Connected", "ar": "متّصل", "rank": 0},
            {"id": "expiring", "en": "Expiring soon", "ar": "يوشك على الانتهاء", "rank": 1},
            {"id": "expired", "en": "Expired", "ar": "منتهٍ", "rank": 2},
            {"id": "revoked", "en": "Revoked", "ar": "مسحوب", "rank": 3},
            {"id": "not-connected", "en": "Not connected", "ar": "غير متّصل", "rank": 4},
        ],
    },
    "notifyChannel": {
        "specRef": "03 §9",
        "description": "Where a notification is delivered. Email is the fallback, never the primary.",
        "ordered": True,
        "values": [
            {"id": "web-push", "en": "Web push", "ar": "إشعار الويب", "rank": 0},
            {"id": "telegram", "en": "Telegram", "ar": "تيليغرام", "rank": 1},
            {"id": "email", "en": "Email fallback", "ar": "بريد احتياطي", "rank": 2},
        ],
    },
}


# --------------------------------------------------------------------------- #
# 2. read-models.json — new tables
# --------------------------------------------------------------------------- #

TABLES = {
    # ---- The Bible overview and the shared asset-page pattern (11 §6.1–6.2) #
    "bible_assets": {
        "description": "One row per compounding asset B1–B12. The overview tiles and every asset page header read from here; `edit_class` is what the page states at the top (11 §6.2) and what the API enforces.",
        "columns": {
            "asset_id": "TEXT PRIMARY KEY — vocabulary.bibleAsset",
            "version": "TEXT NOT NULL — semver, or a bundle id for bundle-versioned assets",
            "health": "TEXT NOT NULL — vocabulary.health",
            "health_note_ar": "TEXT — the plain-language footnote, e.g. 'thin — needs analytics exports'",
            "health_note_en": "TEXT",
            "edit_class": "TEXT NOT NULL — vocabulary.editClass",
            "precedence_rank": "INTEGER NOT NULL — the constitution order rendered as the overview banner: avoidance > protected lexicon > fingerprint > preferences > craft weights (11 §6.1)",
            "open_proposals": "INTEGER NOT NULL DEFAULT 0",
            "last_confirmed_at": "TEXT",
            "last_confirmed_by": "TEXT — human:<user>",
            "consumers_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of {ar, en}: what reads this asset, so editing feels consequential",
            "route": "TEXT NOT NULL",
            "alias_of": "TEXT — set when the asset's home is elsewhere and /bible only links to it (03 §7)",
            "entry_count": "INTEGER",
            "measure_ref": "TEXT — <asset_id>#freshness",
        },
        "indexes": ["health", "edit_class"],
    },
    "bible_proposals": {
        "description": "The proposals lane on every asset page: a machine-suggested delta with its evidence, each one a confirm decision (11 §6.2).",
        "columns": {
            "proposal_id": "TEXT PRIMARY KEY — bpr-<hash8>",
            "asset_id": "TEXT NOT NULL — vocabulary.bibleAsset",
            "kind": "TEXT NOT NULL — vocabulary.proposalKind",
            "state": "TEXT NOT NULL — vocabulary.proposalState",
            "decision_type": "TEXT NOT NULL — bible-proposal | fingerprint-delta",
            "summary_ar": "TEXT NOT NULL",
            "summary_en": "TEXT",
            "from_value": "TEXT — NULL when the delta adds rather than changes",
            "to_value": "TEXT",
            "evidence_count": "INTEGER NOT NULL DEFAULT 0 — 11 §8.3 requires >= 3 exemplar receipts on a fingerprint delta",
            "confidence": "TEXT — vocabulary.confidenceBand",
            "measure_ref": "TEXT — <proposal_id>#confidence",
            "raised_by_pass": "TEXT — FAM-NN",
            "raised_by_run": "TEXT",
            "raised_at": "TEXT NOT NULL",
            "decision_id": "TEXT",
            "resolved_at": "TEXT",
            "resolved_by": "TEXT",
            "target_ref": "TEXT — the row this delta would change, when it changes one",
        },
        "indexes": ["asset_id", "state", "raised_at"],
    },
    "bible_proposal_evidence": {
        "description": "The receipts under a proposal. A fingerprint delta that cannot show its exemplars is not reviewable, so the lane counts these rather than asserting a number (11 §8.3).",
        "columns": {
            "evidence_id": "TEXT PRIMARY KEY — bpe-<hash8>",
            "proposal_id": "TEXT NOT NULL",
            "ep": "TEXT",
            "segment_ref": "TEXT — doc_id@vN#sNNN",
            "excerpt_ar": "TEXT NOT NULL",
            "observed_at": "TEXT",
        },
        "indexes": ["proposal_id"],
    },
    "bible_versions": {
        "description": "Version history per asset — the History block every asset page carries (11 §6.2).",
        "columns": {
            "version_id": "TEXT PRIMARY KEY — bvr-<hash8>",
            "asset_id": "TEXT NOT NULL",
            "version": "TEXT NOT NULL",
            "changed_at": "TEXT NOT NULL",
            "actor": "TEXT NOT NULL",
            "summary_ar": "TEXT NOT NULL",
            "summary_en": "TEXT",
            "decision_id": "TEXT",
            "bundle_id": "TEXT",
        },
        "indexes": ["asset_id", "changed_at", "bundle_id"],
    },
    "bible_downstream_flags": {
        "description": "What a confirmed Bible or config change marked downstream. WP7 acceptance 1 asks that a fingerprint confirm, an avoidance open and a gates threshold change each produce 'correct journal records and downstream flags' — this is the flag half, stored so the cascade stays inspectable after the fact (D-0WP7D).",
        "columns": {
            "flag_id": "TEXT PRIMARY KEY — bdf-<hash8>",
            "source_kind": "TEXT NOT NULL — proposal | avoidance | config",
            "source_ref": "TEXT NOT NULL — proposal_id, avoidance entry_id, or config field_id",
            "decision_id": "TEXT NOT NULL",
            "target_ref": "TEXT NOT NULL — the affected artifact",
            "target_kind": "TEXT NOT NULL",
            "cascade_class": "TEXT NOT NULL — vocabulary.cascadeClass",
            "note_ar": "TEXT",
            "note_en": "TEXT",
            "raised_at": "TEXT NOT NULL",
            "cleared_at": "TEXT — set when the downstream artifact was re-run or re-gated",
        },
        "indexes": ["source_ref", "decision_id", "target_ref", "cascade_class"],
    },
    # ---- B2 Voice Fingerprint (11 §6.2) ----------------------------------- #
    "fingerprint_markers": {
        "description": "The layers of B2, one row per marker, plus the negative-signature rows ('what he never does') that carry the strike affordance.",
        "columns": {
            "marker_id": "TEXT PRIMARY KEY — fpm-<hash8>",
            "layer": "TEXT NOT NULL — vocabulary.fingerprintLayer",
            "text_ar": "TEXT NOT NULL",
            "gloss_en": "TEXT",
            "rate_per_1k": "REAL — occurrences per 1000 words; NULL where the layer is not rate-shaped",
            "percentile": "INTEGER — syntax layers are percentiles against the baseline corpus",
            "n": "INTEGER NOT NULL — the sample the rate was measured over; a trend without N is not renderable (12 §11)",
            "window_start": "TEXT NOT NULL",
            "window_end": "TEXT NOT NULL",
            "exemplar_count": "INTEGER NOT NULL DEFAULT 0",
            "confidence": "TEXT — vocabulary.confidenceBand",
            "measure_ref": "TEXT — <marker_id>#confidence",
            "struck": "INTEGER NOT NULL DEFAULT 0 — striking a negative-signature row is 'that IS me' evidence and routes to the confirm cycle",
            "struck_at": "TEXT",
            "struck_decision": "TEXT",
        },
        "indexes": ["layer", "struck"],
    },
    "fingerprint_exemplars": {
        "description": "The exemplar bank behind each marker — every claimed trait is quotable back to a line that shows it.",
        "columns": {
            "exemplar_id": "TEXT PRIMARY KEY — fpx-<hash8>",
            "marker_id": "TEXT NOT NULL",
            "ep": "TEXT",
            "segment_ref": "TEXT",
            "text_ar": "TEXT NOT NULL",
            "observed_at": "TEXT",
        },
        "indexes": ["marker_id", "ep"],
    },
    # ---- B4 Dialect Lexicon (11 §6.2) ------------------------------------- #
    "lexicon_entries": {
        "description": "B4's seven sections. `corpus_count` vs `ai_draft_count` is the drift story in numbers (11 §6.2); the taboo section is Owner-only visible-but-locked, which `locked` + `human_only` encode.",
        "columns": {
            "entry_id": "TEXT PRIMARY KEY — lex-<hash8>",
            "section": "TEXT NOT NULL — vocabulary.lexiconSection",
            "term_ar": "TEXT NOT NULL",
            "gloss_en": "TEXT",
            "note_ar": "TEXT",
            "corpus_count": "INTEGER NOT NULL DEFAULT 0 — occurrences in the human corpus",
            "ai_draft_count": "INTEGER NOT NULL DEFAULT 0 — occurrences in AI drafts; the intrusion table compares the two",
            "allowance_context_ar": "TEXT — when an allowance applies, the context rule that licenses it",
            "locked": "INTEGER NOT NULL DEFAULT 0 — rendered, never editable in place",
            "human_only": "INTEGER NOT NULL DEFAULT 0 — escalates the required authority to owner at submit time (D-0WP7B)",
            "protected": "INTEGER NOT NULL DEFAULT 0 — protected lexicon outranks the fingerprint in the precedence order",
            "curated_by": "TEXT",
            "curated_at": "TEXT",
        },
        "indexes": ["section", "human_only", "protected"],
    },
    # ---- B8 Avoidance Register (11 §6.2) ---------------------------------- #
    "avoidance_entries": {
        "description": "B8. Adding or removing is human-only; opening a previously avoided territory is a two-key ceremony and shows up in the journal and the next quarterly review (11 §8.4).",
        "columns": {
            "entry_id": "TEXT PRIMARY KEY — avd-<hash8>",
            "territory_ar": "TEXT NOT NULL",
            "territory_en": "TEXT",
            "avoidance_class": "TEXT NOT NULL — vocabulary.avoidanceClass",
            "state": "TEXT NOT NULL — vocabulary.avoidanceState",
            "reason_ar": "TEXT NOT NULL",
            "reason_en": "TEXT",
            "decided_by": "TEXT NOT NULL",
            "decided_at": "TEXT NOT NULL",
            "review_by": "TEXT",
            "coverage_node": "TEXT — the B6 node this territory shades, when there is one",
            "opened_at": "TEXT",
            "opened_by": "TEXT",
            "opened_second_signer": "TEXT",
            "open_decision_id": "TEXT",
            "human_only": "INTEGER NOT NULL DEFAULT 1",
        },
        "indexes": ["state", "avoidance_class", "review_by"],
    },
    # ---- B7 Audience Model (11 §5) ---------------------------------------- #
    "personas": {
        "description": "B7 persona cards. A persona is a model, so the evidence block (clusters, N, window) is always visible; the fixed red-team archetypes render as system personas — visible, non-editable, with their rationale.",
        "columns": {
            "persona_id": "TEXT PRIMARY KEY — per-<slug>",
            "name_ar": "TEXT NOT NULL",
            "name_en": "TEXT",
            "kind": "TEXT NOT NULL — vocabulary.personaKind",
            "traits_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of {ar, en}",
            "rationale_ar": "TEXT",
            "rationale_en": "TEXT",
            "cluster_count": "INTEGER",
            "n": "INTEGER",
            "window_start": "TEXT",
            "window_end": "TEXT",
            "confidence": "TEXT — vocabulary.confidenceBand",
            "measure_ref": "TEXT — <persona_id>#confidence",
            "adversarial_twin": "TEXT — the red-team persona AUD-08 pairs this one against",
            "editable": "INTEGER NOT NULL DEFAULT 1 — 0 for the fixed archetypes",
            "confirmed_by": "TEXT",
            "confirmed_at": "TEXT",
            "retired_at": "TEXT",
        },
        "indexes": ["kind", "editable"],
    },
    # ---- B10 Craft Priors / B11 Preference Rules (11 §6.2) ----------------- #
    "craft_priors": {
        "description": "B10 weights with N, confidence and window on every row. `thin` is on until analytics exports land, and the page says so rather than rendering a weight as if it were earned.",
        "columns": {
            "prior_id": "TEXT PRIMARY KEY — cpr-<hash8>",
            "dimension": "TEXT NOT NULL — vocabulary.performanceDimension",
            "statement_ar": "TEXT NOT NULL",
            "statement_en": "TEXT",
            "weight": "REAL NOT NULL",
            "n": "INTEGER NOT NULL",
            "window_start": "TEXT NOT NULL",
            "window_end": "TEXT NOT NULL",
            "confidence": "TEXT — vocabulary.confidenceBand",
            "measure_ref": "TEXT — <prior_id>#score",
            "state": "TEXT NOT NULL — vocabulary.ruleState",
            "thin": "INTEGER NOT NULL DEFAULT 0 — needs analytics exports (10 §7)",
            "evidence_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of refs",
        },
        "indexes": ["dimension", "state", "thin"],
    },
    "preference_rules": {
        "description": "B11 taste rules with their half-life. An unreinforced rule renders faded and inactive — 'not reinforced in 26 weeks' — never deleted (11 §6.2).",
        "columns": {
            "rule_id": "TEXT PRIMARY KEY — prf-<hash8>",
            "statement_ar": "TEXT NOT NULL",
            "statement_en": "TEXT",
            "evidence_count": "INTEGER NOT NULL DEFAULT 0",
            "evidence_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of refs",
            "half_life_weeks": "INTEGER NOT NULL",
            "last_reinforced_at": "TEXT",
            "weeks_since_reinforced": "INTEGER",
            "state": "TEXT NOT NULL — vocabulary.ruleState",
            "confidence": "TEXT — vocabulary.confidenceBand",
            "measure_ref": "TEXT — <rule_id>#confidence",
            "created_at": "TEXT NOT NULL",
        },
        "indexes": ["state", "last_reinforced_at"],
    },
    # ---- B1 Episode DNA (11 §6.2) ----------------------------------------- #
    "dna_records": {
        "description": "Per-episode DNA cards, one row per dimension, so the cross-episode compare view is a pivot rather than a second table.",
        "columns": {
            "dna_id": "TEXT PRIMARY KEY — dna-<hash8>",
            "ep": "TEXT NOT NULL",
            "dimension": "TEXT NOT NULL — vocabulary.dnaDimension",
            "value_text_ar": "TEXT NOT NULL",
            "value_text_en": "TEXT",
            "value_num": "REAL",
            "unit_ar": "TEXT",
            "unit_en": "TEXT",
            "measure_ref": "TEXT — <ep>#dna-<dimension>",
            "run_id": "TEXT",
            "recorded_at": "TEXT NOT NULL",
        },
        "indexes": ["ep", "dimension"],
    },
    # ---- Bundles & baselines (11 §6.3) ------------------------------------ #
    "bible_bundles": {
        "description": "Quarterly bundle releases and the frozen bible-v1 baseline — 'the pre-AI language reference — drift is measured against this, forever' (11 §6.3).",
        "columns": {
            "bundle_id": "TEXT PRIMARY KEY — 2026.Q3, or bible-v1 for the baseline",
            "label_ar": "TEXT NOT NULL",
            "label_en": "TEXT",
            "state": "TEXT NOT NULL — vocabulary.bundleState",
            "released_at": "TEXT",
            "prior_bundle_id": "TEXT — what this bundle diffs against",
            "baseline": "INTEGER NOT NULL DEFAULT 0",
            "role_ar": "TEXT — why this bundle is pinned, in product copy",
            "role_en": "TEXT",
            "style_guide_ref": "TEXT — the PRT-04 render",
            "note_ar": "TEXT",
            "note_en": "TEXT",
        },
        "indexes": ["state", "released_at"],
    },
    "bible_bundle_items": {
        "description": "The per-asset diff rows a bundle carries: 'B2 3.1->3.2: +2 markers, 1 struck; B4: +14 entries' (11 §6.3).",
        "columns": {
            "item_id": "TEXT PRIMARY KEY — bbi-<hash8>",
            "bundle_id": "TEXT NOT NULL",
            "asset_id": "TEXT NOT NULL",
            "from_version": "TEXT",
            "to_version": "TEXT NOT NULL",
            "added": "INTEGER NOT NULL DEFAULT 0",
            "struck": "INTEGER NOT NULL DEFAULT 0",
            "changed": "INTEGER NOT NULL DEFAULT 0",
            "summary_ar": "TEXT NOT NULL",
            "summary_en": "TEXT",
        },
        "indexes": ["bundle_id", "asset_id"],
    },
    # ---- Ritual stacks (11 §7) -------------------------------------------- #
    "ritual_stacks": {
        "description": "Curation queues surfaced as finishable stacks with a time budget, never as unbounded chores. WP7 acceptance 4: the quarterly stack completes in one session and defers cleanly.",
        "columns": {
            "stack_id": "TEXT PRIMARY KEY — rst-<hash8>",
            "cadence": "TEXT NOT NULL — vocabulary.ritualCadence",
            "title_ar": "TEXT NOT NULL",
            "title_en": "TEXT",
            "state": "TEXT NOT NULL — vocabulary.ritualState",
            "due_at": "TEXT NOT NULL",
            "opened_at": "TEXT",
            "completed_at": "TEXT",
            "deferred_to": "TEXT — a deferred stack names when it comes back, so deferral is not a silent drop",
            "budget_minutes": "INTEGER NOT NULL",
            "item_count": "INTEGER NOT NULL DEFAULT 0",
            "done_count": "INTEGER NOT NULL DEFAULT 0",
            "deferred_count": "INTEGER NOT NULL DEFAULT 0",
            "decision_id": "TEXT",
        },
        "indexes": ["cadence", "state", "due_at"],
    },
    "ritual_stack_items": {
        "description": "One step of a stack. Each names its target and its own budget, so progress through the session is real rather than a spinner.",
        "columns": {
            "item_id": "TEXT PRIMARY KEY — rsi-<hash8>",
            "stack_id": "TEXT NOT NULL",
            "seq": "INTEGER NOT NULL",
            "title_ar": "TEXT NOT NULL",
            "title_en": "TEXT",
            "asset_id": "TEXT — the B-asset this step curates, when it is one",
            "target_ref": "TEXT",
            "href": "TEXT — the deep link the step opens",
            "state": "TEXT NOT NULL — vocabulary.ritualState",
            "budget_minutes": "INTEGER NOT NULL DEFAULT 1",
            "done_at": "TEXT",
            "deferred_at": "TEXT",
            "decision_id": "TEXT",
        },
        "indexes": ["stack_id", "state"],
    },
    # ---- Settings as objects (04 §9) -------------------------------------- #
    "config_files": {
        "description": "One row per settings surface. The raw file stays available read-only behind an advanced disclosure — transparency without hand-editing (04 §9).",
        "columns": {
            "config_id": "TEXT PRIMARY KEY — vocabulary.configFile",
            "path": "TEXT NOT NULL — the file this form renders",
            "title_ar": "TEXT NOT NULL",
            "title_en": "TEXT",
            "description_ar": "TEXT NOT NULL",
            "description_en": "TEXT",
            "route": "TEXT NOT NULL",
            "red_line": "INTEGER NOT NULL DEFAULT 0 — the surface carries at least one red-line field",
            "raw_text": "TEXT — the file as stored, for the read-only advanced view",
            "last_changed_at": "TEXT",
            "last_changed_by": "TEXT",
        },
        "indexes": ["red_line"],
    },
    "config_fields": {
        "description": "Every config field with its plain-language explanation, its default beside its current value, and its cascade class. One generic table for every config file (D-0WP7A) — 04 §9's badge is then a property of the data, not of each page.",
        "columns": {
            "field_id": "TEXT PRIMARY KEY — cfg-<hash8>",
            "config_id": "TEXT NOT NULL — vocabulary.configFile",
            "path": "TEXT NOT NULL — dotted key inside the file, e.g. repetition.cooldown_episodes",
            "section_ar": "TEXT NOT NULL",
            "section_en": "TEXT",
            "seq": "INTEGER NOT NULL",
            "label_ar": "TEXT NOT NULL",
            "label_en": "TEXT",
            "help_ar": "TEXT NOT NULL — every field carries a plain-language explanation (03 §9)",
            "help_en": "TEXT",
            "kind": "TEXT NOT NULL — vocabulary.configFieldKind",
            "default_value": "TEXT NOT NULL",
            "current_value": "TEXT NOT NULL",
            "min_value": "TEXT",
            "max_value": "TEXT",
            "unit_ar": "TEXT",
            "unit_en": "TEXT",
            "enum_family": "TEXT — a vocabulary family id when kind = enum",
            "cascade_class": "TEXT NOT NULL — vocabulary.cascadeClass",
            "red_line": "INTEGER NOT NULL DEFAULT 0 — changing this generates a retained audit report",
            "human_only": "INTEGER NOT NULL DEFAULT 0 — escalates the required authority to owner at submit time (D-0WP7B)",
            "authority": "TEXT NOT NULL — symbolic authority required to change it",
            "changed_count": "INTEGER NOT NULL DEFAULT 0",
        },
        "indexes": ["config_id", "red_line", "human_only", "cascade_class"],
    },
    "config_changes": {
        "description": "The change-history tab behind every config form (04 §9). One row per applied change, carrying the decision it resolved to and the audit report a red-line change retains.",
        "columns": {
            "change_id": "TEXT PRIMARY KEY — cch-<hash8>",
            "field_id": "TEXT NOT NULL",
            "config_id": "TEXT NOT NULL",
            "from_value": "TEXT NOT NULL",
            "to_value": "TEXT NOT NULL",
            "actor": "TEXT NOT NULL",
            "changed_at": "TEXT NOT NULL",
            "decision_id": "TEXT",
            "note": "TEXT",
            "cascade_class": "TEXT NOT NULL — vocabulary.cascadeClass",
            "audit_report_ref": "TEXT — set for red-line changes; NULL otherwise",
        },
        "indexes": ["field_id", "config_id", "changed_at"],
    },
    "routing_lanes": {
        "description": "Worker lanes with their clearance and tier default (03 §9). A clearance change is the red-line case: it moves where content may be dispatched.",
        "columns": {
            "lane_id": "TEXT PRIMARY KEY — lan-<hash8>",
            "name_ar": "TEXT NOT NULL",
            "name_en": "TEXT",
            "worker": "TEXT NOT NULL",
            "clearance": "TEXT NOT NULL — vocabulary.tier: the highest residency this lane may carry",
            "default_tier": "TEXT NOT NULL — vocabulary.tier",
            "red_line": "INTEGER NOT NULL DEFAULT 0",
            "note_ar": "TEXT",
            "note_en": "TEXT",
            "state": "TEXT NOT NULL — vocabulary.providerState",
        },
        "indexes": ["clearance", "state"],
    },
    "notification_rules": {
        "description": "Per-user channel routing by severity, with quiet hours (03 §9). Quiet hours are a delay, never a drop — the rule says which severity overrides them.",
        "columns": {
            "rule_id": "TEXT PRIMARY KEY — ntf-<hash8>",
            "username": "TEXT NOT NULL",
            "channel": "TEXT NOT NULL — vocabulary.notifyChannel",
            "severity": "TEXT NOT NULL — vocabulary.severity: the floor this channel carries",
            "enabled": "INTEGER NOT NULL DEFAULT 1",
            "quiet_hours_start": "TEXT",
            "quiet_hours_end": "TEXT",
            "quiet_override": "INTEGER NOT NULL DEFAULT 0 — 1 means this severity wakes you anyway",
            "last_delivered_at": "TEXT",
            "note_ar": "TEXT",
        },
        "indexes": ["username", "channel"],
    },
    "connections": {
        "description": "External connections with masked credentials and OAuth state (03 §9). The key is never rendered in full and never returned by the API.",
        "columns": {
            "connection_id": "TEXT PRIMARY KEY — con-<hash8>",
            "kind": "TEXT NOT NULL — vocabulary.connectionKind",
            "name_ar": "TEXT NOT NULL",
            "name_en": "TEXT",
            "state": "TEXT NOT NULL — vocabulary.connectionState",
            "masked_key": "TEXT — last four characters only, stored already masked",
            "scope_ar": "TEXT — what this grant permits, in plain language",
            "scope_en": "TEXT",
            "granted_at": "TEXT",
            "expires_at": "TEXT",
            "last_probe_at": "TEXT",
            "last_ok_at": "TEXT",
            "consequence_ar": "TEXT — what stops working while this is down",
            "consequence_en": "TEXT",
        },
        "indexes": ["kind", "state"],
    },
    "show_profile": {
        "description": "The show manifest as key/value rows (03 §9). Multi-show stays dormant: these are the facts no UI element may hardcode (02 §8).",
        "columns": {
            "key": "TEXT PRIMARY KEY",
            "section_ar": "TEXT NOT NULL",
            "section_en": "TEXT",
            "label_ar": "TEXT NOT NULL",
            "label_en": "TEXT",
            "value_ar": "TEXT NOT NULL",
            "value_en": "TEXT",
            "editable": "INTEGER NOT NULL DEFAULT 0",
            "seq": "INTEGER NOT NULL",
        },
        "indexes": ["seq"],
    },
}

TABLE_COLUMN_ADDITIONS: dict[str, dict] = {}


# --------------------------------------------------------------------------- #
# 3. decision-types.json — the curation verbs WP7 adds
# --------------------------------------------------------------------------- #
#
# `bible-proposal`, `fingerprint-delta`, `avoidance-open`, `ritual-stack`,
# `config-change` and `residency-change` already exist from WP3 and are reused
# unchanged — WP7 builds the surfaces that raise them, which is why this list is
# short. Forking any of them would orphan the history already in the journal.

DECISION_TYPES = [
    {
        "id": "avoidance-entry",
        "en": "Change the avoidance register",
        "ar": "تعديل سجل التجنّب",
        "family": "rituals",
        "subjectKind": "bible-entry",
        "authority": "owner",
        "ceremony": "reason",
        "reversible": True,
        "blastRadius": True,
        "humanOnly": True,
        "scope": "Adding or removing a territory. Opening one that is already closed is a separate two-key act.",
        "scopeAr": "إضافة منطقة أو إزالتها. أمّا فتح منطقة مغلقة فإجراء بمفتاحين منفصل.",
        "options": [
            {"id": "add", "en": "Add territory", "ar": "إضافة منطقة", "intent": "primary"},
            {"id": "remove", "en": "Remove territory", "ar": "إزالة منطقة", "intent": "destructive"},
            {"id": "reclassify", "en": "Change its class", "ar": "تغيير تصنيفها", "intent": "secondary"},
        ],
    },
    {
        "id": "lexicon-curate",
        "en": "Curate a lexicon entry",
        "ar": "تنقيح مدخل معجمي",
        "family": "library",
        "subjectKind": "bible-entry",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "keep", "en": "Keep", "ar": "إبقاء", "intent": "primary"},
            {"id": "protect", "en": "Protect", "ar": "حماية", "intent": "secondary"},
            {"id": "allow", "en": "Record an allowance", "ar": "تسجيل رخصة", "intent": "secondary"},
            {"id": "strike", "en": "Strike", "ar": "شطب", "intent": "destructive", "requiresNote": True},
        ],
    },
    {
        "id": "persona-confirm",
        "en": "Confirm an audience persona",
        "ar": "تأكيد شخصية جمهور",
        "family": "library",
        "subjectKind": "bible-entry",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "confirm", "en": "Confirm", "ar": "تأكيد", "intent": "primary"},
            {"id": "edit", "en": "Edit then confirm", "ar": "تعديل ثم تأكيد", "intent": "secondary"},
            {"id": "retire", "en": "Retire", "ar": "إحالة للتقاعد", "intent": "destructive", "requiresNote": True},
        ],
    },
    {
        "id": "bundle-release",
        "en": "Release a quarterly bundle",
        "ar": "إصدار حزمة فصلية",
        "family": "rituals",
        "subjectKind": "bible-entry",
        "authority": "config",
        "ceremony": "confirm",
        "reversible": False,
        "blastRadius": True,
        "scope": "Freezes the asset versions this bundle names. Prior bundles stay readable.",
        "scopeAr": "يجمّد نسخ الأصول التي تسمّيها الحزمة. الحزم السابقة تبقى قابلة للقراءة.",
        "options": [
            {"id": "release", "en": "Release", "ar": "إصدار", "intent": "primary"},
            {"id": "hold", "en": "Hold", "ar": "إمهال", "intent": "quiet"},
        ],
    },
    {
        "id": "connection-change",
        "en": "Change a connection",
        "ar": "تعديل وصلة",
        "family": "system",
        "subjectKind": "config",
        "authority": "owner",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": True,
        "options": [
            {"id": "reconnect", "en": "Reconnect", "ar": "إعادة الوصل", "intent": "primary"},
            {"id": "revoke", "en": "Revoke", "ar": "سحب", "intent": "destructive", "requiresNote": True},
            {"id": "probe", "en": "Probe now", "ar": "فحص الآن", "intent": "secondary"},
        ],
    },
    {
        "id": "notification-change",
        "en": "Change your notifications",
        "ar": "تعديل تنبيهاتك",
        "family": "system",
        "subjectKind": "config",
        "authority": "curate",
        "ceremony": "none",
        "reversible": True,
        "blastRadius": False,
        "scope": "Your own channels only. Routing for other people is set in People.",
        "scopeAr": "قنواتك أنت فقط. توجيه تنبيهات الآخرين يُضبط في صفحة الأشخاص.",
        "options": [
            {"id": "save", "en": "Save", "ar": "حفظ", "intent": "primary"},
            {"id": "reset", "en": "Back to defaults", "ar": "العودة للمبدئي", "intent": "quiet"},
        ],
    },
]


# --------------------------------------------------------------------------- #
# 4. event-map.json
# --------------------------------------------------------------------------- #
#
# Unlike WP6's seven, these four land ENABLED: `fixtures/build_bible.py` and
# `fixtures/build_settings.py` emit all four in the same commit that adds them,
# so `fixtures/checks.py::assert_min_counts(20)` has real emissions to count
# rather than a floor satisfied by seeding against empty tables.
EMIT_EVENTS = True

EVENTS = [
    {
        "type": "bible.changed",
        "en": "Bible asset changed",
        "ar": "تغيّر أصل في المرجع",
        "invalidates": [["bible"], ["bible", "asset"]],
        "announce": "polite",
        "payload": ["asset", "version", "actor", "decision_id"],
    },
    {
        "type": "avoidance.changed",
        "en": "Avoidance register changed",
        "ar": "تغيّر سجل التجنّب",
        "invalidates": [["bible", "avoidance"], ["bible"]],
        "announce": "assertive",
        "payload": ["entry_id", "state", "actor", "decision_id"],
    },
    {
        "type": "ritual.changed",
        "en": "Ritual stack changed",
        "ar": "تغيّر حزمة طقس",
        "invalidates": [["rituals"], ["decisions"]],
        "announce": "polite",
        "payload": ["stack_id", "cadence", "state", "remaining"],
    },
    {
        "type": "connection.changed",
        "en": "Connection state changed",
        "ar": "تغيّرت حالة وصلة",
        "invalidates": [["settings", "connections"], ["status"]],
        "announce": "polite",
        "payload": ["connection_id", "from_state", "to_state", "actor"],
    },
]


SPEC_REFS = ("11 §5–§8", "04 §8–§9", "03 §7", "03 §9")


def main() -> int:
    changed: list[str] = []

    # 1. vocabulary
    vocab = load("vocabulary.json")
    added = [k for k in VOCAB_FAMILIES if k not in vocab["families"]]
    for family_id, family in VOCAB_FAMILIES.items():
        vocab["families"].setdefault(family_id, family)
    if added:
        for ref in SPEC_REFS:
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
    if new_tables or new_columns:
        for ref in SPEC_REFS:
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
        dt["types"].extend(fresh)
        for ref in SPEC_REFS:
            if ref not in dt["specRefs"]:
                dt["specRefs"].append(ref)
        save("decision-types.json", dt)
        changed.append(f"decision-types.json: +{len(fresh)} types")

    # 4. event map
    em = load("event-map.json")
    known_events = {e["type"] for e in em["events"]}
    fresh_events = [e for e in EVENTS if e["type"] not in known_events] if EMIT_EVENTS else []
    if not EMIT_EVENTS:
        changed.append(
            f"event-map.json: {len(EVENTS)} events HELD BACK — see EMIT_EVENTS above; "
            "they land with the builders that emit them"
        )
    if fresh_events:
        em["events"].extend(fresh_events)
        for ref in SPEC_REFS:
            if ref not in em["specRefs"]:
                em["specRefs"].append(ref)
        save("event-map.json", em)
        changed.append(f"event-map.json: +{len(fresh_events)} events")

    if not changed:
        print("WP7 contracts already applied — nothing to do.")
        return 0
    for line in changed:
        print(f"  {line}")
    print("\nWP7 contract extension applied. Regenerate the derived artifacts:")
    print("  node tools/build-vocabulary-ts.mjs")
    print("  node tools/build-locales.mjs")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
