#!/usr/bin/env python3
"""One-shot contract extension for WP6 — Audience & Planning (spec 10, 15 §WP6).

Run once; idempotent (re-running is a no-op). Adds:
  * contracts/vocabulary.json    — the enum families the audience and planning surfaces need
  * contracts/read-models.json   — the tables behind the explorer, the lanes and the pool
  * contracts/decision-types.json— the choice verbs (pick/bank/decline/deeper, admit, promote)
  * contracts/event-map.json     — the events that invalidate their query keys

Kept as a script rather than a hand-edit so the additions are reviewable as a
diff of intent, and so the ordering inside each file stays deterministic.

Three notes on choices this file makes where spec 10 under-determines
---------------------------------------------------------------------
1. **The TOS factor letters.** Spec 10 §8.2 names the factor rows only by
   initial — "D/G/T/P/F/S/V rows each with value, confidence, weight". The same
   sentence names the provenance each row must carry: "demand refs → actual
   comments; signal refs → signals; coverage refs → map nodes". Those three fix
   D (demand), T (timeliness, via signals) and G (gap, via the coverage map);
   the remaining four are expanded consistently with the rest of the pack —
   P proof, F fit, S surprise, V value. Risk is deliberately NOT a letter: §8.2
   says "risk as modifier row", so it stays a modifier with its own grade.
   Logged as D-0WP6A.

2. **`declineReason` is one family, not two.** §5 declines a *request*; §8.1
   declines a *candidate*. Both pick "a reason class showing its standing-down
   clock", and §10.5 requires two "too-risky" declines to compound into an
   avoidance proposal — which only works if the two surfaces write the same
   token. One family, `standingDownDays` on each value. Logged as D-0WP6B.

3. **`canon-admission` is reused, not forked.** It already exists from WP3 with
   admit/decline/needs-verification. Spec 10 §6 wants admission *tiered*
   (verified/unverified). The tier rides as a decision param rather than
   becoming two new options, because 16 §7 forbids forking frozen vocabulary
   and the option set is the frozen part. Logged as D-0WP6C.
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
    # ---- Audience: the mined lanes (10 §4) -------------------------------- #
    "minerLane": {
        "description": "The four miners whose dated reports the audience library holds — one lane each, never a single undifferentiated feed.",
        "specRef": "10 §4",
        "values": [
            {"id": "themes", "ar": "المحاور", "en": "Themes"},
            {"id": "reactions", "ar": "ردود الفعل", "en": "Reactions"},
            {"id": "confusion", "ar": "مواضع الالتباس", "en": "Confusion"},
            {"id": "quotes", "ar": "الاقتباسات ولغة الجمهور", "en": "Quotes & fan language"},
        ],
    },
    "confusionType": {
        "description": "What kind of misunderstanding an AUD-03 item is. Typed, because a concept that did not land and a joke read as sincere need different fixes.",
        "specRef": "10 §4",
        "values": [
            {"id": "concept", "ar": "مفهوم لم يصل", "en": "Concept"},
            {"id": "context", "ar": "سياق ناقص", "en": "Context"},
            {"id": "intent-misread", "ar": "سوء قراءة للنية", "en": "Intent misread"},
        ],
    },
    "reactionPole": {
        "description": "The poles an AUD-02 classification sorts into. Never rendered as a bare gauge — the band, the N and the calibration note travel with it (10 §4).",
        "specRef": "10 §4",
        "values": [
            {"id": "praise", "ar": "إشادة", "en": "Praise", "token": "status.pass"},
            {"id": "criticism", "ar": "نقد", "en": "Criticism", "token": "status.warn"},
            {"id": "neutral", "ar": "محايد", "en": "Neutral", "token": "status.neutral"},
        ],
    },
    "predictionOutcome": {
        "description": "How a pre-publish misread prediction (AUD-08) fared against what the audience actually said. `missed` is the one that feeds panel calibration (10 §4, §10.3).",
        "specRef": "10 §4",
        "values": [
            {"id": "called", "ar": "توقُّع أصاب", "en": "Called", "token": "status.pass"},
            {"id": "missed", "ar": "التباس لم يُتوقَّع", "en": "Missed", "token": "status.warn"},
            {"id": "false-alarm", "ar": "توقُّع لم يقع", "en": "False alarm", "token": "status.info"},
        ],
    },
    "analyticsState": {
        "description": "Whether owner analytics are reachable. Drives the retention panel and the performance page: never fake, never blank (10 §2, §7).",
        "specRef": "10 §2",
        "values": [
            {"id": "connected", "ar": "متصل", "en": "Connected", "token": "status.pass"},
            {"id": "exports-gated", "ar": "بانتظار تصدير", "en": "Waiting on exports", "token": "status.warn"},
            {"id": "absent", "ar": "غير متاح", "en": "Not available", "token": "status.neutral"},
        ],
    },
    # ---- Audience: comments, videos, requests, canon (10 §2, §3, §5, §6) --- #
    "commentFlag": {
        "description": "Type flags a mined comment can carry. A comment may carry several; they are filters, not a state machine.",
        "specRef": "10 §3",
        "values": [
            {"id": "question", "ar": "سؤال", "en": "Question"},
            {"id": "correction-candidate", "ar": "تصحيح محتمل", "en": "Correction candidate"},
            {"id": "request", "ar": "طلب", "en": "Request"},
            {"id": "quote-back", "ar": "اقتباس مُعاد", "en": "Quote-back"},
        ],
    },
    "tasteMark": {
        "description": "The star/strike telemetry a human leaves on a comment. A record of taste, never a score the machine may act on alone.",
        "specRef": "10 §3",
        "values": [
            {"id": "starred", "ar": "مميّز", "en": "Starred", "token": "accent.nile"},
            {"id": "struck", "ar": "مشطوب", "en": "Struck", "token": "status.neutral"},
        ],
    },
    "videoFlag": {
        "description": "Conditions on a video that change how its numbers read. Both suppress or truncate comment harvest, so both are stated rather than left to be inferred from a gap.",
        "specRef": "10 §2",
        "values": [
            {"id": "re-upload", "ar": "إعادة رفع", "en": "Re-upload", "token": "status.warn"},
            {"id": "comments-disabled", "ar": "التعليقات مغلقة", "en": "Comments disabled", "token": "status.hold"},
        ],
    },
    "changePointKind": {
        "description": "What a vertical rule on a stats series marks. Spec 12 §11 makes change-point rules mandatory on every trend; this is the closed set of things one may mark.",
        "specRef": "10 §2, 12 §11",
        "values": [
            {"id": "publish", "ar": "النشر", "en": "Published", "token": "accent.nile"},
            {"id": "correction", "ar": "تصحيح مُعلن", "en": "Correction posted", "token": "status.block"},
            {"id": "short", "ar": "مقطع قصير", "en": "Short released", "token": "status.info"},
            {"id": "packaging-change", "ar": "تغيير التغليف", "en": "Packaging changed", "token": "status.warn"},
        ],
    },
    "packagingKind": {
        "description": "Which packaging slot a considered variant belongs to (10 §2 — packaging archaeology for AUD-06).",
        "specRef": "10 §2",
        "values": [
            {"id": "title", "ar": "عنوان", "en": "Title"},
            {"id": "thumbnail", "ar": "صورة مصغّرة", "en": "Thumbnail"},
        ],
    },
    "requestStatus": {
        "description": "Where an audience ask stands (AUD-04). `declined` always carries a reason class, because a demand refused without a stated reason returns as the same demand next cycle.",
        "specRef": "10 §5",
        "values": [
            {"id": "open", "ar": "مفتوح", "en": "Open", "token": "status.info"},
            {"id": "answered", "ar": "أُجيب", "en": "Answered", "token": "status.pass"},
            {"id": "declined", "ar": "مرفوض", "en": "Declined", "token": "status.neutral"},
            {"id": "merged", "ar": "مدموج", "en": "Merged", "token": "status.neutral"},
        ],
    },
    "declineReason": {
        "description": "Why a request or a candidate was turned down, and for how long that answer stands. One family for both surfaces so a repeated class compounds — two `too-risky` declines raise an avoidance proposal (10 §10.5).",
        "specRef": "10 §5, §8.1, §10.5",
        "values": [
            {"id": "covered-recently", "ar": "غُطّي قريبًا", "en": "Covered recently", "standingDownDays": 180},
            {"id": "thin-sources", "ar": "مصادر ضعيفة", "en": "Sources too thin", "standingDownDays": 90},
            {"id": "off-voice", "ar": "خارج الصوت", "en": "Off-voice", "standingDownDays": 365},
            {"id": "too-risky", "ar": "مخاطرة عالية", "en": "Too risky", "standingDownDays": 365, "compounds": True},
            {"id": "not-now", "ar": "ليس الآن", "en": "Not now", "standingDownDays": 30},
            {"id": "unsuitable", "ar": "غير صالح للبرنامج", "en": "Unsuitable", "standingDownDays": 0},
        ],
    },
    "canonState": {
        "description": "The AUD-07 pipeline from a flagged comment to a citable canon entry. Admission is always human (10 §6).",
        "specRef": "10 §6",
        "ordered": True,
        "values": [
            {"id": "pending", "ar": "بانتظار الحسم", "en": "Pending", "token": "status.info", "rank": 0},
            {"id": "admitted", "ar": "مُدخَل", "en": "Admitted", "token": "status.pass", "rank": 1},
            {"id": "rejected", "ar": "مرفوض", "en": "Rejected", "token": "status.neutral", "rank": 2},
            {"id": "revoked", "ar": "مسحوب", "en": "Revoked", "token": "status.block", "rank": 3},
        ],
    },
    "canonFlagReason": {
        "description": "Why a comment was nominated for canon. Decides which verification brief the queue drafts.",
        "specRef": "10 §6",
        "values": [
            {"id": "correction", "ar": "تصحيح", "en": "Correction"},
            {"id": "testimony", "ar": "شهادة", "en": "Testimony"},
            {"id": "context", "ar": "سياق إضافي", "en": "Added context"},
        ],
    },
    "canonTier": {
        "description": "How far an admitted audience contribution may be leaned on. `unverified` entries are citable AS audience testimony and nothing more.",
        "specRef": "10 §6",
        "ordered": True,
        "values": [
            {"id": "verified", "ar": "متحقَّق منه", "en": "Verified", "token": "status.pass", "rank": 1},
            {"id": "unverified", "ar": "غير متحقَّق منه", "en": "Unverified", "token": "status.warn", "rank": 0},
        ],
    },
    "creditState": {
        "description": "Whether the reply crediting an admitted correction has actually been posted. A human posts it; the machine only tracks that it is owed (10 §6).",
        "specRef": "10 §6",
        "values": [
            {"id": "pending", "ar": "بانتظار النشر", "en": "Pending", "token": "status.warn"},
            {"id": "done", "ar": "نُشر", "en": "Posted", "token": "status.pass"},
            {"id": "not-owed", "ar": "غير مطلوب", "en": "Not owed", "token": "status.neutral"},
        ],
    },
    # ---- Performance (10 §7) ---------------------------------------------- #
    "performanceDimension": {
        "description": "The axes AUD-06 reports outcomes along. Cells carry weights, never rules — 'always/never' is a schema violation, not a copy choice (10 §7).",
        "specRef": "10 §7",
        "values": [
            {"id": "topic-family", "ar": "عائلة الموضوع", "en": "Topic family"},
            {"id": "format", "ar": "الشكل", "en": "Format"},
            {"id": "hook-type", "ar": "نوع المفتتح", "en": "Hook type"},
            {"id": "packaging-pattern", "ar": "نمط التغليف", "en": "Packaging pattern"},
        ],
    },
    "effectDirection": {
        "description": "Which way a performance cell leans. Direction plus N plus confidence plus window — a direction on its own is not a finding.",
        "specRef": "10 §7",
        "values": [
            {"id": "up", "ar": "أعلى", "en": "Higher", "token": "status.pass"},
            {"id": "down", "ar": "أدنى", "en": "Lower", "token": "status.block"},
            {"id": "flat", "ar": "بلا فرق واضح", "en": "No clear difference", "token": "status.neutral"},
        ],
    },
    # ---- Planning (10 §8) -------------------------------------------------- #
    "candidateState": {
        "description": "Where a topic candidate sits in the cycle. `decayed` is reached by time rather than by a decision — a candidate nobody picked slides out of the pool on its own.",
        "specRef": "10 §8.2",
        "ordered": True,
        "values": [
            {"id": "pool", "ar": "في المجمع", "en": "In the pool", "token": "status.neutral", "rank": 0},
            {"id": "shortlisted", "ar": "في القائمة المختصرة", "en": "Shortlisted", "token": "accent.nile", "rank": 1},
            {"id": "commissioned", "ar": "أُسنِد", "en": "Commissioned", "token": "status.pass", "rank": 2},
            {"id": "covered", "ar": "غُطّي", "en": "Covered", "token": "status.pass", "rank": 3},
            {"id": "banked", "ar": "مُدَّخر", "en": "Banked", "token": "status.hold", "rank": 4},
            {"id": "declined", "ar": "مرفوض", "en": "Declined", "token": "status.neutral", "rank": 5},
            {"id": "decayed", "ar": "خامد", "en": "Decayed", "token": "status.neutral", "rank": 6},
        ],
    },
    "candidateType": {
        "description": "How a candidate relates to what the show has already aired.",
        "specRef": "10 §8.1",
        "values": [
            {"id": "fresh", "ar": "جديد", "en": "Fresh"},
            {"id": "sequel", "ar": "تكملة", "en": "Sequel"},
            {"id": "revisit", "ar": "إعادة نظر", "en": "Revisit"},
        ],
    },
    "horizon": {
        "description": "When a candidate is meant to run. `peg` is the only horizon with arithmetic behind it: surface-at and commit-by are computed from the peg date and shown (10 §8.1, 03 §6).",
        "specRef": "10 §8.1",
        "values": [
            {"id": "now", "ar": "الآن", "en": "Now", "token": "accent.nile"},
            {"id": "peg", "ar": "موعد مرتبط", "en": "Date peg", "token": "status.warn"},
            {"id": "wave", "ar": "موجة", "en": "Wave", "token": "status.info"},
            {"id": "standing", "ar": "قائم دائمًا", "en": "Standing", "token": "status.neutral"},
        ],
    },
    "pegState": {
        "description": "Where a date-pegged candidate sits against its own clock. `commit-window` is what the last-calls strip on /planning shows.",
        "specRef": "10 §8.1",
        "ordered": True,
        "values": [
            {"id": "watching", "ar": "مراقبة", "en": "Watching", "token": "status.neutral", "rank": 0},
            {"id": "commit-window", "ar": "نافذة الحسم", "en": "Commit window", "token": "status.warn", "rank": 1},
            {"id": "committed", "ar": "محسوم", "en": "Committed", "token": "status.pass", "rank": 2},
            {"id": "passed", "ar": "فات", "en": "Passed", "token": "status.block", "rank": 3},
        ],
    },
    "tosFactor": {
        "description": "The seven weighted rows of the Topic Opportunity Score. Each row carries value, confidence, weight (version-stamped) and provenance links. The score is a structured argument, not a prediction (10 §8.2).",
        "specRef": "10 §8.2",
        "ordered": True,
        "values": [
            {"id": "D", "ar": "الطلب", "en": "Demand", "rank": 0,
             "provenanceKind": "comment",
             "note_ar": "طلبات الجمهور والتعليقات التي تسندها.", "note_en": "Audience requests and the comments behind them."},
            {"id": "G", "ar": "الفجوة", "en": "Gap", "rank": 1,
             "provenanceKind": "coverage-node",
             "note_ar": "ما لم يغطِّه البرنامج بعد، من خريطة التغطية.", "note_en": "What the show has not covered yet, from the coverage map."},
            {"id": "T", "ar": "التوقيت", "en": "Timeliness", "rank": 2,
             "provenanceKind": "signal",
             "note_ar": "ما يجعل الموضوع الآن لا لاحقًا، من نافذة الإشارات.", "note_en": "What makes it now rather than later, from the signal window."},
            {"id": "P", "ar": "الإثبات", "en": "Proof", "rank": 3,
             "provenanceKind": "source",
             "note_ar": "عمق المصادر المتاحة قبل بدء البحث.", "note_en": "How deep the available sourcing is before research starts."},
            {"id": "F", "ar": "الملاءمة", "en": "Fit", "rank": 4,
             "provenanceKind": "bible",
             "note_ar": "قرب الموضوع من صوت البرنامج وشكله.", "note_en": "How close the topic sits to the show's voice and format."},
            {"id": "S", "ar": "المفاجأة", "en": "Surprise", "rank": 5,
             "provenanceKind": "claim",
             "note_ar": "ما في الموضوع مما لا يعرفه المشاهد سلفًا.", "note_en": "What the topic holds that the viewer does not already assume."},
            {"id": "V", "ar": "البقاء", "en": "Value", "rank": 6,
             "provenanceKind": "episode",
             "note_ar": "هل تُشاهَد الحلقة بعد سنة.", "note_en": "Whether the episode still earns views in a year."},
        ],
    },
    "riskGrade": {
        "description": "The risk modifier on a candidate's score — a modifier row, never a letter factor (10 §8.2). Shared with `episodes.risk_grade`, which shipped in WP0 as an inline enum.",
        "specRef": "10 §8.2, 02 §2.3",
        "ordered": True,
        "values": [
            {"id": "low", "ar": "منخفضة", "en": "Low", "token": "status.pass", "rank": 0},
            {"id": "medium", "ar": "متوسطة", "en": "Medium", "token": "status.warn", "rank": 1},
            {"id": "high", "ar": "عالية", "en": "High", "token": "status.block", "rank": 2},
        ],
    },
    "miniBriefSection": {
        "description": "The eight fixed sections of a shortlist mini-brief. Fixed, so a candidate cannot argue for itself by choosing which questions to answer (10 §8.1).",
        "specRef": "10 §8.1",
        "ordered": True,
        "values": [
            {"id": "premise", "ar": "الفكرة", "en": "Premise", "rank": 0},
            {"id": "why-now", "ar": "لماذا الآن", "en": "Why now", "rank": 1},
            {"id": "demand", "ar": "شواهد الطلب", "en": "Demand evidence", "rank": 2},
            {"id": "gap", "ar": "الفجوة في التغطية", "en": "Coverage gap", "rank": 3},
            {"id": "angle", "ar": "الزاوية المقترحة", "en": "Proposed angle", "rank": 4},
            {"id": "sourcing", "ar": "حال المصادر", "en": "Sourcing state", "rank": 5},
            {"id": "risks", "ar": "المخاطر", "en": "Risks", "rank": 6},
            {"id": "format", "ar": "ملاحظة الشكل", "en": "Format note", "rank": 7},
        ],
    },
    "coverageClass": {
        "description": "How a node of the coverage map stands. `avoided` links to its Avoidance Register entry and the map shows nothing about why beyond that register's own text (10 §8.3).",
        "specRef": "10 §8.3",
        "values": [
            {"id": "covered", "ar": "مُغطّى", "en": "Covered", "token": "status.pass", "pattern": "solid"},
            {"id": "thin", "ar": "تغطية رقيقة", "en": "Thin", "token": "status.warn", "pattern": "hatch"},
            {"id": "uncovered", "ar": "غير مُغطّى", "en": "Uncovered", "token": "status.neutral", "pattern": "dots"},
            {"id": "avoided", "ar": "متُجنَّب", "en": "Avoided", "token": "status.block", "pattern": "cross"},
            {"id": "unsuitable", "ar": "غير صالح", "en": "Unsuitable", "token": "status.hold", "pattern": "diagonal"},
        ],
    },
    "feedState": {
        "description": "Health of one ING-06 feed. A dead feed is a hole in the signal window, and the window says so rather than looking merely quiet (10 §8.4).",
        "specRef": "10 §8.4",
        "values": [
            {"id": "live", "ar": "حيّة", "en": "Live", "token": "status.pass"},
            {"id": "slow", "ar": "بطيئة", "en": "Slow", "token": "status.warn"},
            {"id": "dead", "ar": "متوقّفة", "en": "Dead", "token": "status.block"},
        ],
    },
    "signalState": {
        "description": "Where one hot-window signal stands. Promotion is a flow, not a flag: signals are not citable, and promoting one fetches and archives a real source first (10 §8.4).",
        "specRef": "10 §8.4",
        "values": [
            {"id": "new", "ar": "جديدة", "en": "New", "token": "status.info"},
            {"id": "promoted", "ar": "رُقّيت", "en": "Promoted", "token": "status.pass"},
            {"id": "dismissed", "ar": "مصروفة", "en": "Dismissed", "token": "status.neutral"},
            {"id": "expired", "ar": "خرجت من النافذة", "en": "Out of window", "token": "status.neutral"},
        ],
    },
    "pipelineSource": {
        "description": "The pollers whose freshness the audience surfaces render inline. Their own provenance — the data's data (10 §1).",
        "specRef": "10 §1",
        "values": [
            {"id": "comments", "ar": "حصاد التعليقات", "en": "Comment harvest"},
            {"id": "video-stats", "ar": "إحصاءات الفيديو", "en": "Video stats"},
            {"id": "signals", "ar": "نافذة الإشارات", "en": "Signal window"},
        ],
    },
}


# --------------------------------------------------------------------------- #
# 2. read-models.json — new tables
# --------------------------------------------------------------------------- #

TABLES = {
    # ---- Audience: channel, videos, packaging (10 §1, §2) ----------------- #
    "channel_stats": {
        "description": "Daily channel-level history. The overview's subscriber/view trend reads this; like every series in the pack it carries its own gap marks rather than interpolating (10 §1).",
        "columns": {
            "day": "TEXT PRIMARY KEY — YYYY-MM-DD",
            "subscribers": "INTEGER",
            "views_total": "INTEGER",
            "videos_count": "INTEGER",
            "comments_total": "INTEGER",
            "is_gap": "INTEGER NOT NULL DEFAULT 0 — 1 when no snapshot was captured; the day is unrecoverable and the chart says so",
        },
        "indexes": [],
    },
    "video_change_points": {
        "description": "The vertical rules on a video's stats series. Spec 12 §11 makes change-point annotation mandatory on every trend, so the marks are stored rather than inferred at render time.",
        "columns": {
            "point_id": "TEXT PRIMARY KEY — cp-<hash8>",
            "video_id": "TEXT NOT NULL",
            "day": "TEXT NOT NULL — YYYY-MM-DD, the day the rule sits on",
            "kind": "TEXT NOT NULL — vocabulary.changePointKind",
            "label_ar": "TEXT NOT NULL",
            "label_en": "TEXT NOT NULL",
            "ref": "TEXT — the object that caused it: a decision, a correction record, a video",
        },
        "indexes": ["video_id", "day"],
    },
    "packaging_variants": {
        "description": "The titles and thumbnails actually considered, and which one shipped. Packaging archaeology for AUD-06: without the rejected variants the chosen one carries no information (10 §2).",
        "columns": {
            "variant_id": "TEXT PRIMARY KEY — pkv-<hash8>",
            "video_id": "TEXT NOT NULL",
            "ep": "TEXT",
            "kind": "TEXT NOT NULL — vocabulary.packagingKind",
            "text_ar": "TEXT NOT NULL — the title text, or the thumbnail's description",
            "chosen": "INTEGER NOT NULL DEFAULT 0",
            "honesty_verdict": "TEXT — vocabulary.honestyVerdict, as graded pre-publish",
            "decision_id": "TEXT — the packaging-pick decision that chose between these",
            "pattern": "TEXT — the packaging pattern this variant instantiates; joins performance_cells",
        },
        "indexes": ["video_id", "ep"],
    },
    "pipeline_freshness": {
        "description": "Poller health as data. The overview renders quota bar and next run inline rather than in a separate ops page, because a harvest that stopped is the first thing that explains a flat comment count (10 §1).",
        "columns": {
            "source": "TEXT PRIMARY KEY — vocabulary.pipelineSource",
            "last_run_at": "TEXT",
            "next_run_at": "TEXT",
            "state": "TEXT NOT NULL — vocabulary.providerState",
            "quota_used": "INTEGER",
            "quota_limit": "INTEGER",
            "lag_hours": "REAL — hours since the last successful run; drives the harvest-lag warning",
            "note_ar": "TEXT",
            "note_en": "TEXT",
        },
        "indexes": [],
    },
    # ---- Audience: the mined lanes (10 §4) -------------------------------- #
    "miner_reports": {
        "description": "One dated report per miner run. The lane library lists these; each opens as a readable page whose footer carries produced-by, window, N and calibration state (10 §4).",
        "columns": {
            "report_id": "TEXT PRIMARY KEY — mrp-<hash8>",
            "lane": "TEXT NOT NULL — vocabulary.minerLane",
            "ep": "TEXT — the episode this report is about; NULL for cross-episode longitudinal reports",
            "video_id": "TEXT",
            "title_ar": "TEXT NOT NULL",
            "window_start": "TEXT NOT NULL — reports state their window; a trend without one is unreadable (12 §11)",
            "window_end": "TEXT NOT NULL",
            "n_classified": "INTEGER NOT NULL — the honest N, always adjacent to any percentage (10 §9)",
            "n_total": "INTEGER NOT NULL — how many comments were in scope, classified or not",
            "confidence": "REAL — 0..1 stored; the UI renders the BAND",
            "calibration_note_ar": "TEXT — the plain-language footnote, e.g. the sarcasm-aware model's calibration floor",
            "calibration_note_en": "TEXT",
            "model_calibration_state": "TEXT — vocabulary.health: live / stale / thin",
            "produced_by_run": "TEXT",
            "produced_at": "TEXT NOT NULL",
        },
        "indexes": ["lane", "ep", "produced_at"],
    },
    "miner_items": {
        "description": "The rows inside one report: a theme cluster, a reaction pole, a confusion item, a quoted-back line. One table because every lane's item carries the same spine — a label, an N, evidence comments and a confidence.",
        "columns": {
            "item_id": "TEXT PRIMARY KEY — mit-<hash8>",
            "report_id": "TEXT NOT NULL",
            "lane": "TEXT NOT NULL — vocabulary.minerLane, denormalised so a lane query needs no join",
            "idx": "INTEGER NOT NULL — display order within the report",
            "label_ar": "TEXT NOT NULL",
            "size_n": "INTEGER NOT NULL — how many comments sit in this item; the N beside every share",
            "share": "REAL — 0..1 of the report's n_classified; rendered only ever next to its N",
            "trend_delta": "REAL — change against the prior episode's report; NULL when there is no prior",
            "pole": "TEXT — vocabulary.reactionPole, for the reactions lane",
            "confusion_type": "TEXT — vocabulary.confusionType, for the confusion lane",
            "seg_ref": "TEXT — the script line quoted back, for the quotes lane",
            "entry_id": "TEXT — registry_entries.entry_id when the quoted line is a registered catchphrase",
            "confidence": "REAL — 0..1 stored",
            "exemplar_comment_ids_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of comment_ids; the explorer resolves them, and unquotable ones render struck rather than being dropped from the count",
        },
        "indexes": ["report_id", "lane", "entry_id"],
    },
    "miner_predictions": {
        "description": "AUD-08's pre-publish misread predictions joined to what actually happened. The `missed` rows are the ones that feed panel calibration (S3) — the point of the join is to make the misses visible, not to score the hits (10 §4, §10.3).",
        "columns": {
            "prediction_id": "TEXT PRIMARY KEY — prd-<hash8>",
            "ep": "TEXT NOT NULL",
            "predicted_ar": "TEXT NOT NULL — the misread the panel called before publish",
            "confusion_type": "TEXT NOT NULL — vocabulary.confusionType",
            "outcome": "TEXT NOT NULL — vocabulary.predictionOutcome",
            "matched_item_id": "TEXT — miner_items.item_id; NULL for a false alarm, set for called; a `missed` row is created FROM an item with no prediction",
            "predicted_at": "TEXT NOT NULL",
            "resolved_at": "TEXT",
            "panel_run": "TEXT — the AUD-08 run that made the call",
        },
        "indexes": ["ep", "outcome"],
    },
    # ---- Audience: requests and canon (10 §5, §6) ------------------------- #
    "audience_requests": {
        "description": "The demand backlog (AUD-04 → B7). Planning's demand source: candidate_factors rows for factor D point their provenance at these rows' evidence comments (10 §5).",
        "columns": {
            "request_id": "TEXT PRIMARY KEY — req-<hash8>",
            "ask_ar": "TEXT NOT NULL — the ask, in the audience's own words, normalised only for whitespace",
            "evidence_count": "INTEGER NOT NULL DEFAULT 0 — how many comments carry this ask",
            "first_seen": "TEXT NOT NULL",
            "last_seen": "TEXT NOT NULL",
            "status": "TEXT NOT NULL — vocabulary.requestStatus",
            "answered_ep": "TEXT — set when status=answered",
            "decline_reason": "TEXT — vocabulary.declineReason; required when status=declined",
            "merged_into": "TEXT — audience_requests.request_id; set when status=merged",
            "decided_by": "TEXT — users.username",
            "decided_at": "TEXT",
            "decision_id": "TEXT",
            "updated_at": "TEXT NOT NULL",
        },
        "indexes": ["status", "last_seen"],
    },
    "request_evidence": {
        "description": "Which comments evidence which ask. This is the join that makes 'demand refs → actual comments' (10 §8.2) a link rather than a claim.",
        "columns": {
            "request_id": "TEXT NOT NULL",
            "comment_id": "TEXT NOT NULL",
            "seen_at": "TEXT NOT NULL",
        },
        "indexes": ["request_id", "comment_id"],
    },
    "canon_candidates": {
        "description": "The AUD-07 queue: a comment proposed as part of the show's knowledge, with the verification brief drafted for it. Admission is always human — nothing here auto-promotes (10 §6).",
        "columns": {
            "candidate_id": "TEXT PRIMARY KEY — cnc-<hash8>",
            "comment_id": "TEXT NOT NULL",
            "flag_reason": "TEXT NOT NULL — vocabulary.canonFlagReason",
            "claim_id": "TEXT — the claim this correction/testimony touches",
            "ep": "TEXT",
            "brief_ar": "TEXT NOT NULL — the drafted evidence check the human reads before deciding",
            "tier_proposal": "TEXT NOT NULL — vocabulary.canonTier; a proposal, never the outcome",
            "state": "TEXT NOT NULL — vocabulary.canonState",
            "nominated_at": "TEXT NOT NULL",
            "nominated_by": "TEXT",
            "decided_at": "TEXT",
            "decided_by": "TEXT",
            "decision_id": "TEXT",
        },
        "indexes": ["state", "comment_id", "claim_id"],
    },
    "canon_entries": {
        "description": "Admitted audience contributions. An entry here is citable — which is why the admission card says so in those words, and why revocation flags dependent citations (10 §6).",
        "columns": {
            "entry_id": "TEXT PRIMARY KEY — cne-<hash8>",
            "candidate_id": "TEXT NOT NULL",
            "comment_id": "TEXT NOT NULL",
            "tier": "TEXT NOT NULL — vocabulary.canonTier",
            "statement_ar": "TEXT NOT NULL — what was admitted, restated by the human who admitted it",
            "admitted_at": "TEXT NOT NULL",
            "admitted_by": "TEXT NOT NULL",
            "credit_state": "TEXT NOT NULL — vocabulary.creditState",
            "credit_posted_at": "TEXT",
            "revoked_at": "TEXT",
            "revoke_reason_ar": "TEXT",
            "dependent_citations": "INTEGER NOT NULL DEFAULT 0 — how many claim citations would be orphaned by a revoke; the blast radius shows these",
        },
        "indexes": ["tier", "credit_state", "comment_id"],
    },
    "canon_claims": {
        "description": "Which claims an admitted entry touches. The claim page reads this to render its audience-sourced source (10 §10.1).",
        "columns": {
            "entry_id": "TEXT NOT NULL",
            "claim_id": "TEXT NOT NULL",
            "relation": "TEXT NOT NULL — vocabulary.supportRelation",
        },
        "indexes": ["entry_id", "claim_id"],
    },
    # ---- Performance (10 §7) ---------------------------------------------- #
    "performance_cells": {
        "description": "AUD-06's matrix. Every cell states effect direction, N, confidence and window together — and links the episodes behind it, so no cell is a rule that cannot be audited (10 §7).",
        "columns": {
            "cell_id": "TEXT PRIMARY KEY — pfc-<hash8>",
            "dimension": "TEXT NOT NULL — vocabulary.performanceDimension",
            "bucket_ar": "TEXT NOT NULL — the row label within the dimension",
            "bucket_en": "TEXT NOT NULL",
            "metric": "TEXT NOT NULL — the stored outcome metric this cell reports on",
            "effect_direction": "TEXT NOT NULL — vocabulary.effectDirection",
            "effect_value": "REAL — the stored effect; the UI narrates it and never recomputes (M7)",
            "n_episodes": "INTEGER NOT NULL — the honest N; under 10 the cell renders as directional (10 §9)",
            "confidence": "REAL",
            "window_start": "TEXT NOT NULL",
            "window_end": "TEXT NOT NULL",
            "calibration_flag": "TEXT — vocabulary.calibrationFlag",
            "weight": "REAL — the weight this cell contributes to B10; weights, never rules (10 §7)",
            "weights_version": "TEXT",
        },
        "indexes": ["dimension", "metric"],
    },
    "performance_cell_episodes": {
        "description": "The episodes behind one cell. 'Every cell → the episodes behind it' (10 §7) is this table.",
        "columns": {
            "cell_id": "TEXT NOT NULL",
            "ep": "TEXT NOT NULL",
            "contribution": "REAL",
        },
        "indexes": ["cell_id", "ep"],
    },
    # ---- Planning: candidates, factors, briefs (10 §8.1, §8.2) ------------ #
    "candidates": {
        "description": "The topic pool. A candidate is a structured argument for airing something — the score is its summary, not its meaning (10 §8.2).",
        "columns": {
            "cand_id": "TEXT PRIMARY KEY — awk-t#### (spec 02 §2, frozen)",
            "title_ar": "TEXT NOT NULL — the working title",
            "state": "TEXT NOT NULL — vocabulary.candidateState",
            "type": "TEXT NOT NULL — vocabulary.candidateType",
            "horizon": "TEXT NOT NULL — vocabulary.horizon",
            "tos_score": "REAL NOT NULL — the weighted sum of candidate_factors; stored, never computed client-side (M7)",
            "tos_confidence": "REAL — 0..1 stored; the UI renders the BAND",
            "risk_grade": "TEXT NOT NULL — vocabulary.riskGrade; a modifier, not a factor",
            "risk_rationale_ar": "TEXT NOT NULL — a risk grade without a rationale is an unexplained warning",
            "why_now_ar": "TEXT NOT NULL — the one-line why-now on the shortlist card",
            "origin": "TEXT NOT NULL — vocabulary.origin: human topics are first-class (10 §8.1)",
            "cycle": "TEXT NOT NULL — the planning cycle this row's score belongs to",
            "shortlist_rank": "INTEGER — 1..5 when shortlisted, else NULL",
            "peg_date": "TEXT — the date the peg is anchored to",
            "surface_at": "TEXT — when the peg starts showing; arithmetic visible on /planning/pegs",
            "commit_by": "TEXT — the last day a pick still makes the peg",
            "peg_state": "TEXT — vocabulary.pegState",
            "ep": "TEXT — set when commissioned: the episode this became",
            "decline_reason": "TEXT — vocabulary.declineReason",
            "decline_count_too_risky": "INTEGER NOT NULL DEFAULT 0 — two compounds into an avoidance proposal (10 §10.5)",
            "enrichment_state": "TEXT — vocabulary.fetchState, when a `deeper` order is outstanding",
            "created_at": "TEXT NOT NULL",
            "updated_at": "TEXT NOT NULL",
            "produced_by_run": "TEXT",
        },
        "indexes": ["state", "horizon", "cycle", "shortlist_rank"],
    },
    "candidate_factors": {
        "description": "The TOS factor table: one row per letter per candidate, each with value, confidence, a version-stamped weight and provenance links. This is the page that makes the score an argument (10 §8.2).",
        "columns": {
            "cand_id": "TEXT NOT NULL",
            "factor": "TEXT NOT NULL — vocabulary.tosFactor",
            "value": "REAL NOT NULL — 0..1 stored",
            "confidence": "REAL — 0..1 stored",
            "weight": "REAL NOT NULL",
            "weights_version": "TEXT NOT NULL — the version chip links to settings",
            "rationale_ar": "TEXT NOT NULL",
            "refs_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of object refs: comments for D, coverage nodes for G, signals for T",
        },
        "indexes": ["cand_id", "factor"],
    },
    "candidate_score_history": {
        "description": "Score history per candidate — the sparkline on the pool table and the last-cycle delta (10 §8.2).",
        "columns": {
            "cand_id": "TEXT NOT NULL",
            "idx": "INTEGER NOT NULL",
            "at": "TEXT NOT NULL",
            "cycle": "TEXT NOT NULL",
            "score": "REAL NOT NULL",
        },
        "indexes": ["cand_id"],
    },
    "mini_brief_sections": {
        "description": "The eight fixed sections of a shortlist candidate's mini-brief, rendered through the same reader as any other longform artifact (10 §8.1).",
        "columns": {
            "cand_id": "TEXT NOT NULL",
            "section": "TEXT NOT NULL — vocabulary.miniBriefSection",
            "idx": "INTEGER NOT NULL",
            "body_ar": "TEXT NOT NULL",
            "refs_json": "TEXT NOT NULL DEFAULT '[]' — evidence chips inside the section",
        },
        "indexes": ["cand_id"],
    },
    # ---- Planning: coverage, signals (10 §8.3, §8.4) ---------------------- #
    "coverage_nodes": {
        "description": "B6's map: domain × era nodes with a class each. The map never shows why a node is avoided beyond the Avoidance Register's own text — `avoided_ref` is a link, not a summary (10 §8.3).",
        "columns": {
            "node_id": "TEXT PRIMARY KEY — cvn-<hash8>",
            "domain_ar": "TEXT NOT NULL",
            "domain_en": "TEXT NOT NULL",
            "era_ar": "TEXT NOT NULL",
            "era_en": "TEXT NOT NULL",
            "class": "TEXT NOT NULL — vocabulary.coverageClass",
            "weight": "INTEGER NOT NULL DEFAULT 1 — the treemap's area; a stored size, not a computed one",
            "avoided_ref": "TEXT — the Avoidance Register entry, when class=avoided",
            "note_ar": "TEXT",
            "updated_at": "TEXT NOT NULL",
        },
        "indexes": ["class", "domain_en"],
    },
    "coverage_node_episodes": {
        "description": "Which episodes covered a node, how deeply and from what angle. Node click → these rows (10 §8.3).",
        "columns": {
            "node_id": "TEXT NOT NULL",
            "ep": "TEXT NOT NULL",
            "depth": "TEXT NOT NULL — vocabulary.coverageClass restricted to covered/thin: how deeply this episode went",
            "angle_ar": "TEXT NOT NULL",
            "covered_at": "TEXT NOT NULL",
        },
        "indexes": ["node_id", "ep"],
    },
    "feeds": {
        "description": "The ING-06 feed list with health. A dead feed is a hole in the window, and the window must say so (10 §8.4).",
        "columns": {
            "feed_id": "TEXT PRIMARY KEY — fed-<hash8>",
            "name_ar": "TEXT NOT NULL",
            "name_en": "TEXT NOT NULL",
            "url": "TEXT NOT NULL",
            "state": "TEXT NOT NULL — vocabulary.feedState",
            "last_ok_at": "TEXT",
            "items_24h": "INTEGER NOT NULL DEFAULT 0",
            "note_ar": "TEXT",
        },
        "indexes": ["state"],
    },
    "signals": {
        "description": "The hot window. Signals are NOT citable: promoting one fetches and archives a real source first, and the flow renders that law rather than asserting it (10 §8.4).",
        "columns": {
            "signal_id": "TEXT PRIMARY KEY — sig-<hash8>",
            "feed_id": "TEXT NOT NULL",
            "title_ar": "TEXT NOT NULL",
            "source_ar": "TEXT NOT NULL",
            "url": "TEXT NOT NULL",
            "seen_at": "TEXT NOT NULL",
            "age_hours": "REAL NOT NULL",
            "topics_json": "TEXT NOT NULL DEFAULT '[]' — JSON array of topic guesses; guesses, and labelled as such",
            "state": "TEXT NOT NULL — vocabulary.signalState",
            "promoted_cand_id": "TEXT — candidates.cand_id, set when state=promoted",
            "snapshot_id": "TEXT — the archived capture the promotion produced; NULL until then, which is the point",
        },
        "indexes": ["feed_id", "state", "seen_at"],
    },
}

TABLE_COLUMN_ADDITIONS = {
    "videos": {
        "flags_json": "TEXT — JSON array of vocabulary.videoFlag",
        "burst_72h": "INTEGER NOT NULL DEFAULT 0 — 1 while the video is inside its first 72 hours",
        "views_72h": "INTEGER — views at the 72h mark; the latest-episode reaction card compares this against the channel norm band",
        "norm_band_low": "INTEGER — the channel's stored norm band for this video's first 72h",
        "norm_band_high": "INTEGER",
        "last_harvest_at": "TEXT",
    },
    "comments": {
        "parent_id": "TEXT — comments.comment_id; NULL for a top-level comment",
        "thread_depth": "INTEGER NOT NULL DEFAULT 0",
        "flags_json": "TEXT — JSON array of vocabulary.commentFlag",
        "cluster_id": "TEXT — miner_items.item_id, the AUD-01 cluster this comment landed in",
        "taste_mark": "TEXT — vocabulary.tasteMark",
        "hidden": "INTEGER NOT NULL DEFAULT 0 — hidden from quotable surfaces by a human; counts are unaffected",
        "lang": "TEXT — the detected comment language",
    },
    "episodes": {
        "cand_id": "TEXT — candidates.cand_id, when the episode was commissioned from the shortlist (10 §10.4)",
    },
}


# --------------------------------------------------------------------------- #
# 3. decision-types.json — the choice verbs
# --------------------------------------------------------------------------- #

DECISION_TYPES = [
    # ---- Comment Explorer row actions (10 §3) ----------------------------- #
    {
        "id": "comment-taste",
        "en": "Mark a comment",
        "ar": "وسم تعليق",
        "family": "library",
        "subjectKind": "comment",
        "authority": "curate",
        "ceremony": "none",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "star", "en": "Star", "ar": "تمييز", "intent": "primary"},
            {"id": "strike", "en": "Strike", "ar": "شطب", "intent": "secondary"},
            {"id": "clear", "en": "Clear the mark", "ar": "إزالة الوسم", "intent": "quiet"},
        ],
    },
    {
        "id": "comment-hide",
        "en": "Hide a comment from quotable surfaces",
        "ar": "إخفاء تعليق من أسطح الاقتباس",
        "family": "library",
        "subjectKind": "comment",
        "authority": "curate",
        "ceremony": "reason",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "hide", "en": "Hide from quoting", "ar": "إخفاء من الاقتباس", "intent": "primary"},
            {"id": "unhide", "en": "Allow quoting again", "ar": "إعادة السماح بالاقتباس", "intent": "secondary"},
        ],
    },
    {
        "id": "theme-rerun",
        "en": "Request a theme re-run",
        "ar": "طلب إعادة استخراج المحاور",
        "family": "library",
        "subjectKind": "report",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "rerun", "en": "Re-run the miner", "ar": "إعادة التشغيل", "intent": "primary"},
            {"id": "cancel", "en": "Leave it", "ar": "الإبقاء", "intent": "quiet"},
        ],
    },
    {
        "id": "video-episode-link",
        "en": "Link a video to an episode",
        "ar": "ربط فيديو بحلقة",
        "family": "library",
        "subjectKind": "video",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": True,
        "options": [
            {"id": "link", "en": "Link the episode", "ar": "ربط الحلقة", "intent": "primary"},
            {"id": "cancel", "en": "Leave unmapped", "ar": "تركه بلا ربط", "intent": "quiet"},
        ],
    },
    # ---- Requests (10 §5) -------------------------------------------------- #
    {
        "id": "request-answer",
        "en": "Mark a request answered",
        "ar": "تعليم طلب بأنه أُجيب",
        "family": "production",
        "subjectKind": "request",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "answered", "en": "Mark answered", "ar": "تعليمه مُجابًا", "intent": "primary"},
        ],
    },
    {
        "id": "request-decline",
        "en": "Decline a request",
        "ar": "رفض طلب",
        "family": "production",
        "subjectKind": "request",
        "authority": "curate",
        "ceremony": "reason",
        "reversible": True,
        "blastRadius": False,
        "reasonClasses": "declineReason",
        "options": [
            {"id": "decline", "en": "Decline", "ar": "رفض", "intent": "primary"},
        ],
    },
    {
        "id": "request-merge",
        "en": "Merge duplicate requests",
        "ar": "دمج طلبات مكرّرة",
        "family": "production",
        "subjectKind": "request",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": True,
        "options": [
            {"id": "merge", "en": "Merge", "ar": "دمج", "intent": "primary"},
            {"id": "cancel", "en": "Keep separate", "ar": "إبقاؤها منفصلة", "intent": "quiet"},
        ],
    },
    # ---- Canon (10 §6) ----------------------------------------------------- #
    {
        "id": "canon-revoke",
        "en": "Revoke a canon entry",
        "ar": "سحب مدخل من السجل",
        "family": "library",
        "subjectKind": "canon-entry",
        "authority": "curate",
        "ceremony": "reason",
        "reversible": False,
        "blastRadius": True,
        "options": [
            {"id": "revoke", "en": "Revoke", "ar": "سحب", "intent": "danger"},
            {"id": "cancel", "en": "Keep it", "ar": "الإبقاء", "intent": "quiet"},
        ],
    },
    {
        "id": "canon-credit",
        "en": "Mark the credit reply posted",
        "ar": "تعليم رد الشكر بأنه نُشر",
        "family": "library",
        "subjectKind": "canon-entry",
        "authority": "curate",
        "ceremony": "none",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "posted", "en": "Posted", "ar": "نُشر", "intent": "primary"},
        ],
    },
    # ---- Planning choice verbs (10 §8.1) ----------------------------------- #
    {
        "id": "candidate-pick",
        "en": "Commission a candidate",
        "ar": "إسناد موضوع",
        "family": "production",
        "subjectKind": "candidate",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": False,
        "blastRadius": True,
        "options": [
            {"id": "pick", "en": "Pick it", "ar": "اختياره", "intent": "primary"},
            {"id": "cancel", "en": "Not yet", "ar": "ليس بعد", "intent": "quiet"},
        ],
    },
    {
        "id": "candidate-bank",
        "en": "Bank a candidate",
        "ar": "ادّخار موضوع",
        "family": "production",
        "subjectKind": "candidate",
        "authority": "curate",
        "ceremony": "none",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "bank", "en": "Bank it", "ar": "ادّخاره", "intent": "primary"},
        ],
    },
    {
        "id": "candidate-decline",
        "en": "Decline a candidate",
        "ar": "رفض موضوع",
        "family": "production",
        "subjectKind": "candidate",
        "authority": "curate",
        "ceremony": "reason",
        "reversible": True,
        "blastRadius": False,
        "reasonClasses": "declineReason",
        "options": [
            {"id": "decline", "en": "Decline", "ar": "رفض", "intent": "primary"},
        ],
    },
    {
        "id": "candidate-deeper",
        "en": "Order enrichment on a candidate",
        "ar": "طلب تعميق البحث في موضوع",
        "family": "production",
        "subjectKind": "candidate",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "deeper", "en": "Go deeper", "ar": "التعميق", "intent": "primary"},
            {"id": "cancel", "en": "Leave it", "ar": "الإبقاء", "intent": "quiet"},
        ],
    },
    {
        "id": "topic-score",
        "en": "Score a topic",
        "ar": "تسجيل فكرة",
        "family": "production",
        "subjectKind": "candidate",
        "authority": "curate",
        "ceremony": "none",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "add-to-pool", "en": "Add to the pool", "ar": "الإضافة إلى المجمع", "intent": "primary"},
            {"id": "discard", "en": "Discard the scoring", "ar": "إهمال التسجيل", "intent": "quiet"},
        ],
    },
    # ---- Signals (10 §8.4) ------------------------------------------------- #
    {
        "id": "signal-promote",
        "en": "Promote a signal to a candidate",
        "ar": "ترقية إشارة إلى موضوع",
        "family": "production",
        "subjectKind": "signal",
        "authority": "curate",
        "ceremony": "confirm",
        "reversible": True,
        "blastRadius": False,
        "options": [
            {"id": "promote", "en": "Fetch, archive and promote", "ar": "الجلب والأرشفة والترقية", "intent": "primary"},
            {"id": "dismiss", "en": "Dismiss", "ar": "صرفها", "intent": "secondary"},
        ],
    },
    # ---- The compounding decline (10 §10.5) -------------------------------- #
    {
        "id": "avoidance-candidate",
        "en": "Propose a territory for the Avoidance Register",
        "ar": "اقتراح إدراج مجال في سجل التجنّب",
        "family": "library",
        "subjectKind": "candidate",
        "authority": "owner",
        "ceremony": "reason",
        "reversible": True,
        "blastRadius": False,
        "raisedBy": "two `too-risky` declines on the same candidate (10 §10.5)",
        "options": [
            {"id": "propose", "en": "Send to the register", "ar": "إحالته إلى السجل", "intent": "primary"},
            {"id": "not-a-territory", "en": "Not a territory — just this topic", "ar": "ليس مجالًا — هذا الموضوع وحده", "intent": "secondary"},
        ],
    },
]


# --------------------------------------------------------------------------- #
# 4. event-map.json — the events that invalidate audience/planning query keys
# --------------------------------------------------------------------------- #
#
# HELD BACK until the fixture builders that emit them exist. `fixtures/checks.py`
# asserts every type in event-map.json occurs at least 20 times in the journal —
# a floor that exists precisely to stop an event being declared with nothing
# emitting it. These seven have no emitter yet (the audience/planning builders
# are the next slice), and seeding 20 `candidate.changed` events against an empty
# `candidates` table would satisfy the assert by lying to it.
#
# Flip EMIT_EVENTS to True in the same commit that lands build_planning.py and
# the audience builder extensions, and re-run this script.
EMIT_EVENTS = False

EVENTS = [
    {
        "type": "insight.produced",
        "en": "A miner produced a report",
        "ar": "أنتج مستخرِج تقريرًا",
        "invalidates": [["audience", "insights"], ["audience", "overview"], ["episode", "{episode}", "audience"]],
        "announce": "polite",
        "payload": ["report_id", "lane", "episode", "n_classified"],
    },
    {
        "type": "request.changed",
        "en": "A request changed",
        "ar": "تغيّر طلب",
        "invalidates": [["audience", "requests"], ["planning"], ["planning", "pool"]],
        "announce": "polite",
        "payload": ["request_id", "status", "actor"],
    },
    {
        "type": "canon.changed",
        "en": "A canon entry changed",
        "ar": "تغيّر مدخل في سجل الجمهور",
        "invalidates": [["audience", "canon"], ["claims"], ["audience", "overview"]],
        "announce": "polite",
        "payload": ["entry_id", "state", "tier", "actor"],
    },
    {
        "type": "candidate.changed",
        "en": "A candidate changed",
        "ar": "تغيّر موضوع مرشّح",
        "invalidates": [["planning"], ["planning", "pool"], ["planning", "{cand_id}"], ["decisions"]],
        "announce": "polite",
        "payload": ["cand_id", "state", "actor"],
    },
    {
        "type": "signal.refreshed",
        "en": "The signal window refreshed",
        "ar": "تحدّثت نافذة الإشارات",
        "invalidates": [["planning", "signals"], ["planning"]],
        "announce": "polite",
        "payload": ["fresh_as_of", "signals_in_window", "dead_feeds"],
    },
    {
        "type": "video.updated",
        "en": "Video stats updated",
        "ar": "تحدّثت إحصاءات فيديو",
        "invalidates": [["audience", "videos"], ["audience", "videos", "{video_id}"], ["audience", "overview"]],
        "announce": "polite",
        "payload": ["video_id", "day", "views", "is_gap"],
    },
    {
        "type": "coverage.changed",
        "en": "The coverage map changed",
        "ar": "تغيّرت خريطة التغطية",
        "invalidates": [["planning", "coverage"], ["planning", "pool"]],
        "announce": "polite",
        "payload": ["node_id", "class", "actor"],
    },
]


# --------------------------------------------------------------------------- #
# apply
# --------------------------------------------------------------------------- #

SPEC_REFS = ("10 §1–§9", "10 §8", "10 §10")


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
    # `episodes.risk_grade` shipped in WP0 as an inline enum documented only in a
    # column comment. WP6 needs the same three grades on `candidates`, so the
    # family becomes real and both columns point at it (16 §4.4: one enum module
    # per family). The values are unchanged, so nothing is renamed.
    rm["tables"]["episodes"]["columns"]["risk_grade"] = "TEXT — vocabulary.riskGrade"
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
        # The spec refs land WITH the events, not ahead of them — a contract that
        # cites a spec section it does not yet implement reads as coverage it isn't.
        for ref in SPEC_REFS:
            if ref not in em["specRefs"]:
                em["specRefs"].append(ref)
        save("event-map.json", em)
        changed.append(f"event-map.json: +{len(fresh_events)} events")

    if not changed:
        print("WP6 contracts already applied — nothing to do.")
        return 0
    for line in changed:
        print(f"  {line}")
    print("\nWP6 contract extension applied. Regenerate the derived artifacts:")
    print("  node tools/build-vocabulary-ts.mjs")
    print("  node tools/build-locales.mjs")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
