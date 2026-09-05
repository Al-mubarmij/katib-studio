# Asset specs — the designer-ready pixel sheet

**Written 2026-09-01.** Exact current (2026) dimensions and safe zones for all
five platforms, consolidated from `research/R3-tiktok-and-asset-specs.md` (Part 2)
and cross-checked against `R1`/`R2`. Where sources genuinely conflict, both figures
are shown and the authoritative one is named. Visual register (real interfaces,
serious/premium, packet-as-hero) is the archived brand file `04-BRAND.md` §6.

> **Verify-before-final flags (read first):**
> - **LinkedIn cover = 1,512×256 px** (LinkedIn's own Help page, fetched twice).
>   Many blogs still say 1584×396 or 4200×700 — those are higher-res over-spec, not
>   a different requirement. Design at 1512×256 (or the same ~6:1 ratio larger) and
>   confirm in LinkedIn's own Edit-Page dialog.
> - **Instagram grid thumbnails crop to 3:4** (since Jan 2025) — keep critical
>   content centred so it survives the grid tile.
> - **TikTok max upload length** has changed 4+ times — verify in-app before any
>   long asset.
> - **TikTok avatar pixels are officially unpublished** — the numbers below are
>   convention; any square image works.

---

## 1. Avatar / profile photo

| Platform | Upload | Displayed as |
|---|---|---|
| Instagram | **1080×1080** (stored 320×320) | Circle |
| Facebook (Page) | **320×320** min | Circle (170 desktop / 128 mobile) |
| LinkedIn (Page logo) | **400×400** (min 268×268) | Square tile |
| X | **400×400** (min 200×200), ≤2 MB | Circle |
| TikTok | **720×720–1000×1000** (spec unpublished) | Circle; optional <6 s profile video |

**One avatar file** at 1080×1080 of the square mark, centred, works everywhere
(it crops to a circle cleanly on four of five, and to a square tile on LinkedIn).

## 2. Cover / banner / header

| Platform | Size | Safe zone |
|---|---|---|
| **LinkedIn** (Page cover) | **1,512×256** (authoritative) | Keep content centred; avoid bottom-right; logo sits over bottom-left. |
| **X** (header) | **1500×500** (3:1) | Avatar covers lower-left ~220×220; Follow button lower-right ~200×100; keep content upper-middle, ~100 px top/bottom margin. |
| **Facebook** (Page cover) | **851×315** (Meta's own number; not 820×312), <100 KB sRGB JPG, min 400×150 | Profile pic overlaps bottom-left (~40 px mobile); keep content centred, clear of edges. |
| **Instagram** | — | No cover/banner field. |
| **TikTok** | — | No cover/banner field. |

## 3. Posts and video

| Platform | Feed image | Portrait video (Reels / Shorts-equiv.) | Carousel | Notes |
|---|---|---|---|---|
| **Instagram** | **1080×1350** (4:5, best) or 1080×1080 | **Reels 9:16, 1080×1920**; keep essentials in centre ~1080×1330 | Up to **20** slides in-app (10 via schedulers); first slide sets the ratio; design 1080×1350 | Grid tile crops 3:4. |
| **Facebook** | 1080×1350 (4:5) or 1080×1080; link-preview 1200×630 (different from a photo post) | **Reels 9:16, 1080×1920** (15–60 s best) | Similar to feed sizing | Feed video up to 240 min / 4 GB. |
| **LinkedIn** | 1200×627 (1.91:1) for link posts | Native video 1920×1080 or 1080×1920; organic up to 5 GB / 15 min desktop | **Document (PDF) carousel** up to 300 pages / 100 MB; design 1080×1080 or 1080×1350 | Carousels are now document posts, not a native carousel type. |
| **X** | **1200×675** (16:9) or 1:1 to avoid auto-crop; ≤5 MB | Native video, export 1080×1920 for vertical; free cap ~140 s / 512 MB *(verify)* | Up to 4 images (no swipe carousel) | Link cards render ~1200×628. |
| **TikTok** | Photo Mode 1080×1920 (9:16) | **9:16, 1080×1920** (1080p ceiling) | Photo Mode 4–35 images, 500 MB total | Up to 10 min in-app / ~60 min upload *(verify)*. |

## 4. The "produce once" list (what actually needs making)

1. **Avatar** — 1080×1080 square mark. → all five.
2. **LinkedIn cover** — 1512×256.
3. **X header** — 1500×500 (respect the avatar/button safe zones).
4. **Facebook cover** — 851×315.
5. **Intro carousel** — real screenshots, designed 1080×1350, 3–5 slides. → IG +
   LinkedIn (as a PDF document) + cross-post to FB.
6. **Product clips** — 9:16, 1080×1920 screen-capture. → IG Reels + TikTok + FB
   Reels (one export, three places). Add captions (`11` §3).

Everything is real product footage/screens. No mockups-as-product, no stock, no
illustration pretending the product is a cartoon (`04-BRAND.md` §6).
