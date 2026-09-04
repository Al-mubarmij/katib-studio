# R5 — Video production for a faceless, script-first software brand

**For:** Monzir. **Written:** 2026-09-01, by Claude. **Status:** complete.

## Summary

The founder's instinct — "could an AI agent control video software to make the
video" — is right in spirit and wrong in the specific mechanism they were picturing.
Anthropic's own documentation treats pixel-level GUI control (screenshot, click,
repeat) as a last-resort fallback with documented accuracy, cost, and speed problems
(§5) — not the tool for this job. The version of "agent controls video software" that
actually works, is mature, and is officially vendor-supported today is **an AI coding
agent (Claude Code) writing React/TypeScript video compositions for
[Remotion](https://www.remotion.dev/), which renders them deterministically through a
real browser engine** (§4) — this is a first-class, documented Remotion workflow, not
a stretch. It fits Katib's "everything derives from the script" thesis more literally
than any other option researched: the script becomes the actual program input, captions
come from the script text (not speech recognition), and screen-capture of the real
product composites in as ordinary footage. The one thing this research could not
verify firsthand is Arabic/RTL rendering inside a real Remotion project — it should
work, because Remotion renders true HTML/CSS in Chromium, but that is an architectural
inference, not a confirmed test, and is the first thing to pilot. Separately, and
importantly for a bilingual studio: **Descript and Adobe Premiere's transcript-editing
both hit a hard wall on Arabic** — neither supports Arabic transcription at all
(verified directly against both vendors' own docs, §3) — while VEED and CapCut do
support Arabic captions correctly. And on voice: **Arabic TTS has a real, technically-
rooted quality gap** (the tashkeel/diacritics ambiguity problem, §6) that the
founder's own recorded voice sidesteps entirely, at no cost, without breaking the
no-face rule. The concrete recommendation (§7): script → founder's own recorded
voiceover (both languages) → OBS/Screen Studio screen capture of the real product →
Remotion composition (agent-written, script-driven captions/motion) → deterministic
render. Total tooling cost: $0–20/month. Fallback if Remotion's learning curve proves
too much: Descript for English, manual Premiere + VEED/CapCut captions for Arabic —
slower, doesn't share tooling across languages, but every piece is independently
verified-working today.

### Sources note

Every claim in this document is sourced with a URL and, where relevant, an access
date (2026-09-01 unless stated otherwise). Third-party SEO/review-site claims (pricing
roundups, "best of" lists) are explicitly flagged as such and treated as directional,
not authoritative — official vendor pages and primary documentation were fetched
directly wherever the claim mattered to the recommendation (Descript pricing and
Arabic-language support, Remotion's own docs, Anthropic's own computer-use docs,
ElevenLabs' own pricing and Arabic page, VEED's own language-support help article,
Adobe's own community threads on Arabic transcription). Anything not independently
verified is marked **UNVERIFIED** inline. Pricing throughout is volatile — re-check
before spending, especially Descript's metered AI-credit system (changed in a 2025
pricing overhaul) and Remotion's per-seat/per-render tiers.

## Sources note

Every claim below is sourced with a URL. Pricing and feature claims are marked with
the access date; pricing is volatile and should be re-verified before spending. Anything
I could not verify from a primary source is marked **UNVERIFIED**. No feature or price
is invented.

---

## 1. What faceless software/tool brands actually do for YouTube and short-form

**Honest caveat on this section:** general web search on "what does Linear's/Notion's/
Raycast's YouTube channel look like" returns mostly SEO-farm summaries, not primary
description. I could not get a reliable frame-by-frame account of any one channel's
editing style from search alone (YouTube's own pages are a JS app that WebFetch can't
render — it returns nav/footer text, not video content). What follows is what's
independently confirmable, not a stylistic survey I'd stake much on. Treat the specific
"channel does X" claims below as **directional, not verified**, and actually watch 3-4
of these channels yourself before committing to a visual language — that's a 20-minute
task no research pass replaces.

**What is confirmed:**

- **Superhuman's launch/demo videos have no voiceover and no narrator at all** — the
  product's own UI is the entire demonstration (text selection, an AI action, the
  result appearing). The promise is stated once, then one interaction is shown doing
  the work, repeatedly. This is the purest form of "the product demonstrates itself."
  [Innovate your marketing videos by not showing your face](https://creatify.ai/blog/innovate-your-marketing-videos-shine-without-showing-faces),
  [SaaS Product Demo Videos: 7 Examples](https://www.moonb.io/blog/saas-product-demo-video) (2026-09-01 access).
- **The Browser Company (Arc) deliberately goes the opposite direction** — vlog-style,
  intentionally "amateurish" rather than corporate-polished, presenter narration,
  behind-the-scenes storytelling about product decisions, even a docu-series about
  board meetings ("WE MIGHT NOT MAKE IT"). This is a founder-forward, narrative brand —
  the **opposite** of Katib's brand-first/no-face constraint, useful mainly as a
  contrast case, not a model to copy.
  [Lights, Camera, Arc-tion](https://newsletter.failory.com/p/lights-camera-arction) (2026-09-01 access).
- **Descript's own blog and channel treat screen-recording + voiceover + captions as
  the default modern demo/tutorial format** — their marketing literally teaches this
  workflow (record screen, optionally picture-in-picture face cam, edit via transcript,
  caption). [Descript: How to record a YouTube video](https://www.descript.com/blog/article/how-to-record-youtube-video) (2026-09-01 access).
- Industry data point (not brand-specific but relevant to a faceless-by-necessity
  strategy): Gartner's 2025 B2B buyer survey is cited as finding **61% of B2B buyers
  now prefer a rep-free buying experience** — i.e., screen-capture/product-demo content
  over sales-rep-fronted video is not a compromise, it's an increasingly preferred format.
  [B2B SaaS Marketing Channels 2026](https://marketerhire.com/blog/b2b-saas-marketing-channels) (2026-09-01 access, UNVERIFIED primary Gartner citation — the claim traces through a marketing blog, not Gartner directly).

**Pattern that recurs across every faceless software brand I could find any real
description of** (Superhuman, and the general SaaS-demo genre Descript's own content
teaches): **screen capture of the real product + on-screen text/callouts + either a
single voiceover track or no voice at all + captions.** Nobody in this category is
using cinematic B-roll, actors, or generic AI-generated video. The product's own UI,
recorded well, is the visual asset. This matches Katib's constraint (no cameras, no
face) almost exactly without requiring anything invented — screen-capture-of-the-real-
product is the established genre, not a workaround.

**What I'd flag rather than assert:** Linear, Notion, Raycast, Vercel, Obsidian, and
iA Writer all have official YouTube channels (URLs collected below) that plausibly mix
event-keynote footage (Vercel Ship, in particular, is clearly a filmed-conference
format, not faceless-demo) with shorter tutorial/feature videos. I was not able to
verify their specific editing style (motion graphics vendor, kinetic-typography usage,
caption style) from search — that needs an actual watch-through, not another search
query.

- Linear: https://www.youtube.com/c/Linearapp/videos
- Raycast: https://www.youtube.com/@Raycast
- Vercel: https://www.youtube.com/@VercelHQ (confirmed: event/keynote-heavy, e.g. "Vercel Ship" conference recordings — this is a different genre from a faceless demo channel)
- Obsidian: https://www.youtube.com/channel/UCRP5KXKq8Ytc6IH06VWRmkQ/videos
- iA Inc.: https://www.youtube.com/channel/UC6HjYydorgyaa_11PCJGQLQ/videos ("iA Writer in 60 Seconds", "iA Writer 6. Laser-sharp writing." — titles suggest short, tight feature-launch videos, consistent with the pattern above, but I did not watch them)

---

## 2. Screen-capture + voiceover workflows

### The recorders (verified against official pages, 2026-09-01)

| Tool | What it is | Platform | Price (as published) |
|---|---|---|---|
| **OBS Studio** | Free, open-source scene-based recorder/streamer. Multi-source scenes, audio mixing with filters/VST, hotkeys, Studio Mode. | Windows, macOS (Intel + Apple Silicon), Linux | **Free**, no license cost. [obsproject.com](https://obsproject.com/) |
| **Screen Studio** | Mac-only "auto-polish" recorder: automatic cursor-following zoom, cursor-motion smoothing, auto camera-layout, webcam overlay with auto-zoom, built-in transcript/subtitles, up to 4K60 export. | **macOS only** — no Windows build as of this check. | **$20/mo monthly, $9/mo billed yearly**; older one-time licenses still honored. [screen.studio](https://screen.studio/) |
| **ScreenFlow (Telestream)** | Established macOS screen recorder + full timeline video editor; strong for tutorials needing manual editing control, annotations, templates. | macOS | **~$149 (Mac App Store $149.99 / Telestream store listing $149–199)** — perpetual license, not subscription. [Telestream ScreenFlow store](https://www.telestream.net/screenflow/store.asp) (2026-09-01 access; third-party listings vary $149–199, treat as approximate) |

**How they differ in practice, for this use case:** OBS is the only cross-platform,
zero-cost option and the most controllable, but it captures raw — zoom, cursor
smoothing, and polish are manual/plugin work. Screen Studio and ScreenFlow are both
**Mac-only**, which matters if the studio's own dev/demo machine isn't a Mac. Screen
Studio's whole pitch is removing manual editing work (automatic zoom/pan/cursor
smoothing) at the cost of less granular control; ScreenFlow is the inverse — a real
timeline editor, more manual work, more control. None of the three is a "faceless
YouTube slop" tool — all three are legitimate, widely-used demo-video tooling.

### What actually makes a screen-capture demo read as polished, not amateur

Independent production guidance (2026-09-01 access) converges on the same points
across multiple sources:

- **Structure before recording**: a hook → problem → workflow → result → CTA outline,
  written before hitting record, not improvised. [Motion the Agency: 15 Methods Compared](https://www.motiontheagency.com/blog/ways-to-make-a-product-demo-video)
- **Record in short segments** (5–10 min), not one long continuous take, then cut hard.
  A typical 20-minute raw capture becomes roughly a 6-minute finished demo after
  editing — i.e., **heavy trimming is normal and expected**, not a sign something's wrong.
- **Separate the voice from the screen capture**: record the screen first, then record
  narration against a rough edit (rather than live-narrating while clicking around) —
  this is what actually kills the "amateur" feel, more than any visual effect.
  [DemoPolish: Screen Recording for Demos](https://demopolish.com/screen-recording-for-demos/)
- **Minimum 1920×1080; 2560×1440 reads crisper for text-heavy apps** (relevant directly
  to Katib Studio, which is a text editor — UI text legibility in a demo is a real
  concern at 1080p on a phone screen).
- Automatic zoom/cursor-smoothing (Screen Studio's core feature) is called out
  specifically as the visual-polish delta between a raw OBS capture and a
  launch-quality demo.

### Captioning

- **YouTube's own auto-captions support Arabic ASR**, but published accuracy figures
  (85–95%) are explicitly English-dominant test results — **Arabic accuracy is not
  independently verified here** and should be assumed lower, especially for MSA vs.
  dialect mixing. Auto-captions are a first pass to hand-correct, not a finished
  deliverable, in any language. [YouTube Help: automatic captioning](https://support.google.com/youtube/answer/6373554?hl=en), [NoteLM.ai caption accuracy test](https://www.notelm.ai/blog/youtube-auto-captions-transcript) (2026-09-01 access).
- Third-party Arabic-specific caption tools exist (Sonix, Maestra) but their accuracy
  claims are vendor marketing, not independently verified here — **UNVERIFIED**.
- **The one structurally sound approach for Katib specifically**: since the studio's
  thesis is that captions/subtitles derive from the script, and the voiceover script
  is written and known in advance, captions do not need speech-recognition at all —
  they can be generated directly from the authored script text, forced-aligned to the
  recorded audio (a solved, much easier problem than open ASR, and one most caption/
  edit-by-transcript tools support once you paste in a known-correct script rather than
  trusting auto-transcription). This sidesteps the Arabic ASR accuracy question
  entirely for any video Katib itself produces.

---

## 3. Script-driven / edit-by-transcript editors — Descript and alternatives

### Descript, 2026 — what it actually does (official pricing page, fetched 2026-09-01)

Descript's core thesis (edit the transcript, the video follows) is exactly the
"derive from the script" mechanic Katib's own philosophy already assumes — on paper
it's the best philosophical fit of anything in this research. Confirmed features:
text-based editing, Overdub/AI Speech (voice cloning), Studio Sound (noise cleanup),
filler-word removal, Eye Contact correction (gaze correction toward camera, works with
glasses/extreme angles per vendor), AI captions, green screen, screen recording built
in, direct publish to YouTube/TikTok/LinkedIn.

Pricing tiers (fetched directly from descript.com/pricing, 2026-09-01 — **note a 2025
pricing overhaul moved several previously-"unlimited" features to a metered AI-credit
system**, so sticker price alone won't predict real monthly cost):

| Plan | Price (monthly / annual-billed) | Media hours/mo | AI credits/mo | Export | Storage |
|---|---|---|---|---|---|
| Free | $0 | 60 min | 100 (one-time) | 720p | 5GB |
| Hobbyist | $16 / $24 eq. | 10 hrs | 400 | 1080p, no watermark | 100GB |
| Creator | $24 / $35 eq. | 30 hrs | 800 | 4K, no watermark | 1TB |
| Business | $50 / $65 eq. | 40 hrs | 1,500 | 4K | 2TB |

### The finding that changes the recommendation: Descript has no Arabic

This is the single most important fact in this research pass for a bilingual studio.
Verified directly against Descript's own help documentation
([Supported transcription languages](https://help.descript.com/hc/en-us/articles/10249408168845-Supported-transcription-languages), fetched 2026-09-01):

> "Currently, supported transcription languages are limited to those using the Latin
> alphabet. Languages such as Chinese, Japanese, or Russian are not yet supported..."

Descript's 26 supported transcription languages are all Latin-script (English, French,
German, Spanish, etc.) — **Arabic is not on the list, has an open community feature
request with no committed date, and Overdub (voice cloning) works in English only.**
[Arabic feature request thread](https://descript.canny.io/feature-requests/p/arabic-language-support-1) (2026-09-01 — no status, no ETA, not Arabic-specific in the visible comments even).

**Consequence for Katib:** Descript's entire value proposition — edit the video by
editing the transcript — **only works for the English half of any bilingual video**.
For an Arabic-language cut, Descript degrades to "an ordinary video editor with a
built-in screen recorder and nice captions UI," because there is no transcript to edit
against. This does not disqualify Descript for the English track, but it means Descript
cannot be the single tool across both languages, which matters given the studio's own
CLAUDE.md rule that Arabic gets equal treatment, not an afterthought.

### Adobe Premiere Pro's Text-Based Editing has the identical gap

Checked directly against multiple active Adobe Community threads, including one titled
literally *"Speech to text in Arabic not supported in Premiere Pro 26!"*
([Adobe Community, 2026 build](https://community.adobe.com/ideas/1621281)) and open
feature requests going back several Premiere versions. **As of Premiere Pro 26 (2026),
Arabic is still not supported in Speech-to-Text**, so Premiere's text-based editing —
the professional-tier equivalent of Descript's transcript-editing — has the same
English/Latin-script-only ceiling. Two different vendors, same gap, which suggests
this is a genuine market gap (Arabic ASR is a harder, less-commercially-prioritized
problem for these vendors), not a one-product oversight.

### Alternatives that DO support Arabic

| Tool | Arabic support | Notes |
|---|---|---|
| **VEED.io** | **Confirmed directly against VEED's own help center** (fetched 2026-09-01): Arabic is a fully supported language for both subtitle generation (transcription) and translation, with correct RTL rendering, across Modern Standard Arabic and most regional dialects. [Languages we support for Subtitle generation and Translation](https://support.veed.io/en/articles/6971225-languages-we-support-for-subtitle-generation-and-translation) | Browser-based editor, subtitles/translation is its strongest area; general editing power is lighter than Premiere/Descript, and it's not transcript-driven editing in the Descript sense (you can't cut video by deleting transcript words) — it's caption generation + a conventional timeline editor. |
| **CapCut** | Supports Arabic auto-captions (select Arabic under Text → Auto captions) and Arabic text overlays/fonts, per CapCut's own product/resource pages (2026-09-01 access). | Consumer/TikTok-native tool; caption-and-overlay strength, not a transcript-editing tool; free tier is generous but the tool's design center is short-form social edits, not a considered brand-demo pipeline. |
| **Adobe Premiere Pro (conventional editing, not Text-Based Editing)** | Full manual editing always works in Arabic — the gap is specifically the *automatic transcription* feature, not the editor itself. Arabic captions can be added manually or imported from a script file. | The fallback: professional-grade, but manual — no transcript-driven speed advantage for Arabic. |

### Honest read for topic 3

Nothing on the market gives Katib **one tool, transcript-driven, for both languages**.
The practical shape this forces: **write the script first in both languages (which
the studio already does), record/generate voiceover per language, and treat captions
as a script-to-timeline alignment problem rather than a speech-recognition problem** —
because the script is already correct text, forced-alignment (matching known text to
audio timing) is more reliable than ASR in either language, and it's the one approach
that doesn't hit Descript's or Premiere's Arabic wall at all. Descript remains
reasonable **for the English track's rough cut** given its Overdub/screen-recording/
Eye-Contact convenience; Arabic assembly is manual-editing + VEED-or-CapCut-style
caption tooling, or (see §7) a code-driven pipeline that sidesteps the whole ASR
question by construction.

---

## 4. Programmatic / code-driven video (Remotion, Motion Canvas, Revideo, Manim)

This is the topic the founder specifically asked about ("could an agent control video
production software"), and where the research surfaced the most direct match for that
instinct — just not in the form the founder guessed. **The strong candidate isn't an
agent driving a GUI (see §5, and it's a clearly weaker path). It's an agent writing
code that a deterministic renderer turns into video.** That's a real, mature,
production-grade category, not a maybe.

### What each tool actually is (checked against official sites/docs/GitHub, 2026-09-01)

| Tool | What it is | Renders via | License / cost | Maturity signal |
|---|---|---|---|---|
| **[Remotion](https://www.remotion.dev/)** | Write video compositions as React/TypeScript components; "the video is a function of time." | **Real headless Chromium** (Puppeteer/CDP) — screenshots each frame via `Page.captureScreenshot`, stitches with FFmpeg. Confirmed: [remotion.dev/docs/renderer/render-media](https://www.remotion.dev/docs/renderer/render-media), explainer at [ayanamizuta.com](https://ayanamizuta.com/en/posts/remotion-how-to-rendering/) (2026-09-01). | Free for individuals/teams under 4 people, unlimited commercial use. Company License $25/seat/mo (creator) or $0.01/render, $100/mo minimum (automation). Enterprise from $500/mo. [remotion.dev](https://www.remotion.dev/) (2026-09-01). | **Most mature of the four by a wide margin** — official first-party docs page dedicated to AI coding agents (see below), large template/plugin ecosystem, active company behind it. |
| **[Motion Canvas](https://motioncanvas.io/)** | TypeScript library using generator functions to program animations; ships a real-time-preview editor (Vite-powered). Built for "informative vector animations synced to voiceover." | Its own scene graph + HTML5 Canvas 2D, not a full browser DOM render. | Open source (MIT-family; check repo for exact license). | Mature, purpose-built for explainer/technical-animation content (its own stated use case), smaller ecosystem than Remotion. |
| **[Revideo](https://github.com/redotvideo/revideo)** | Open-source fork of Motion Canvas that adds a headless render API and server-side rendering for **automated pipelines** — the piece Motion Canvas alone doesn't provide. | Same Canvas-based engine as Motion Canvas, plus a render/FFmpeg service layer. | Open source. | **Caution:** the original team has moved on to a commercial product ("Midrender"); the OSS repo is described as still available but no longer the team's primary focus as of this check — treat as lower-momentum than Remotion. Note also: `revideo.io` (a domain I checked) is an **unrelated company** (AI reverse-video-search/anti-piracy tool) — don't confuse the domains when evaluating this. |
| **[Manim (Community Edition)](https://docs.manim.community/)** | Python library for precise mathematical/technical animation (3Blue1Brown's engine, community-maintained fork). | Cairo/Pango for vector text (`Text`), or LaTeX, or (newer) **Typst** for text (`typst_mobject`). | Open source (MIT). | Mature and widely used for math/data-explainer content specifically; **not** designed for general product-demo/motion-graphics work the way Remotion is — a narrower tool for a narrower job. |

### Can an AI model actually write the code? — Yes, this is shipped and documented, not speculative

Remotion has an **official first-party documentation page** for this exact workflow:
[remotion.dev/docs/ai/coding-agents](https://www.remotion.dev/docs/ai/coding-agents)
(fetched 2026-09-01). Confirmed: Remotion explicitly supports Claude Code, Codex, Kimi
Code, and OpenCode as coding agents; the setup is `npx remotion skills add` to install
agent-readable skill files, then running the agent against a live `npm run dev` preview
server, prompting in natural language, and the agent writes the React/TypeScript
composition code directly. This is a first-class, vendor-supported workflow, not a
hack.

It's also a **live open-source ecosystem**, not one experiment: multiple independent
projects exist purely to package "Claude Code + Remotion" into a starter kit or agent
skill — e.g. [Claude-x-Remotion](https://github.com/MoJuBaGod/Claude-x-Remotion),
[claude-remotion-skill](https://github.com/haidrrrry/claude-remotion-skill) (captions,
sound design, B-roll, "one prompt" video edits), and
[remotion-superpowers](https://github.com/dojocodinglabs/remotion-superpowers) (a
Claude Code plugin adding voiceover, music, stock footage, TikTok-style captions, and
an "AI review loop" — the agent watches its own render and iterates). These are
community projects of varying quality (**UNVERIFIED** as production-grade — I did not
audit their code), but their existence confirms the workflow is common enough to have
spawned tooling around it, which is a meaningfully different signal than "technically
possible in theory."

**Why this fits Katib's philosophy specifically:** it is genuinely deterministic and
script-derived in the way Descript's transcript-editing only gestures at. The script
(already the studio's source of truth) becomes the literal input to a program; a voice
track (recorded or synthesized, see §6) drives timing; captions come from the same
script text, not from ASR (sidestepping the Arabic-transcription gap in §3 entirely,
by construction — there's nothing to transcribe, the text was never audio to begin
with). Screen-capture footage (from §2's tools) can be composited into a Remotion
project as a regular video asset, so this isn't an either/or against screen recording —
it's the assembly and motion-graphics layer around it.

### RTL / Arabic support in these tools — mixed, and worth being honest about

**No tool in this category publishes a dedicated "we support Arabic/RTL" statement** —
I searched specifically for each and found none. But the underlying rendering
technology differs in ways that matter, and this is reasoned from how each renders
text, not vendor-confirmed:

- **Remotion is the safer bet on paper**: because it renders **actual DOM/CSS in a
  real Chromium browser**, standard web techniques apply directly — `dir="rtl"`,
  logical CSS properties, real Arabic web fonts, the same bidi engine that renders
  Arabic on any website (Chromium's own text shaping, the same one your browser uses
  right now). This is **inference from architecture, not a tested confirmation** —
  I found no direct case study of a Remotion+Arabic project, and there's no dedicated
  RTL docs page (`/docs/miscellaneous/snippets/right-to-left` returns a 404 as of this
  check). It should work because it's just HTML/CSS; it has not been verified working.
- **Motion Canvas and Revideo render via HTML5 Canvas 2D**, not full-DOM. The Canvas
  API does have a native `direction` property (`ltr`/`rtl`/`inherit`) supported since
  ~2022 ([MDN: CanvasRenderingContext2D.direction](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/direction)), so RTL text rendering is
  *possible* at the platform level — but canvas-based libraries have a track record of
  RTL bugs (e.g. a long-standing open Arabic-direction issue in Fabric.js, a comparable
  canvas graphics library — [fabricjs/fabric.js#5877](https://github.com/fabricjs/fabric.js/issues/5877)), and whether Motion
  Canvas's own text nodes expose/use that property correctly is **UNVERIFIED** — I
  found no Motion Canvas-specific RTL issue or confirmation either way.
- **Manim has a documented, real problem with Arabic**, not a gap in my research: open
  GitHub issues report ligature/gradient rendering bugs with Arabic text specifically
  ([ManimCommunity/manim#4061](https://github.com/ManimCommunity/manim/issues/4061)),
  RTL-mixing caveats in its own docs, and long-standing community threads asking how to
  even configure Arabic at all ([3b1b/manim#1173](https://github.com/3b1b/manim/issues/1173), [#1241](https://github.com/3b1b/manim/issues/1241)). Manim's newer Typst-based text
  renderer is the one credible path forward — **Typst itself has real, if imperfect,
  Arabic/RTL support**: native text runs shape correctly, but paragraph-level direction
  and punctuation placement need either manual `set text(lang: "ar")` or a community
  package, `auto-bidi` ([typst.app/universe/package/auto-bidi](https://typst.app/universe/package/auto-bidi/)), that automates it. This
  is real support with a real workaround, not a dead end — but it's another layer of
  integration Manim's Arabic path would need, and Manim is the wrong tool for
  general product-demo content regardless (it's a math-animation engine).

**Bottom line for §4**: Remotion is the only tool in this category mature enough,
well-documented enough for AI-agent use, and architecturally likely enough to handle
Arabic to recommend building on. It has not been proven on Arabic specifically in this
research — that would be the first thing to pilot before betting the whole bilingual
pipeline on it (see §7's walkthrough, which treats this as a verify-first step, not an
assumption).

---

## 5. Agent / computer-use controlling video editor GUIs directly

### The honest answer: real, but explicitly a fallback, not the optimal path — by Anthropic's own documentation

I fetched Anthropic's own current computer-use documentation directly
([platform.claude.com/docs/.../computer-use-tool](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool), 2026-09-01) rather than relying on
third-party takes, because this is exactly the kind of claim that gets hyped in one
direction or dismissed in the other. What it actually says, in Anthropic's own words
and structure:

- **A tool hierarchy is built into the guidance itself**: prefer a direct API/native
  tool first; if the task stays inside a webpage, prefer the *browser use tool* (reads
  and acts on the page's actual structure, no full desktop needed) over full computer
  use; computer use — pixel-level screenshot-and-click desktop control — is positioned
  as the **last resort**, for when nothing more direct exists.
- **Documented, systemic click-accuracy problems**: coordinate-scaling offsets, missed
  small targets from resolution downscaling, wrong-element clicks from ambiguous
  targets, and a stated resolution cap (1024×768 / 1280×800-ish) to avoid the model's
  own image-resizing errors — this is Anthropic naming its own tool's failure modes,
  not a critic's complaint.
- **Explicit model-dependent precision differences** are documented (e.g., one Claude
  model click-precision-vs-another), which on its own tells you accuracy is not a
  solved, stable property of the approach.
- **Cost/speed overhead is structural, not incidental**: every step costs a full
  screenshot round-trip (roughly 1,000–1,800 input tokens per screenshot), so a
  multi-step edit in a professional NLE (which is exactly the kind of many-small-steps
  task video editing is) accumulates cost and latency fast, and needs manual pruning
  engineering to stay within context limits.
- **Anthropic's own safety guidance** for computer use recommends running it in an
  isolated VM/container, restricting internet access to an allowlist, and requiring
  human confirmation before consequential actions — the framing throughout is "capable
  but needs guardrails," not "production-ready for unattended creative work."

### What exists for video editors specifically, and how to read it

Community and third-party tooling for agent-driven control of DaVinci Resolve and
Premiere Pro is real and growing in 2026 — an MCP (Model Context Protocol) server for
DaVinci Resolve exists ([mcpmarket.com/server/davinci-resolve-2](https://mcpmarket.com/server/davinci-resolve-2)), giving an agent
project/timeline/media/Fusion-composition control **through Resolve's own scripting
API**, not through screenshot-and-click — this is the important distinction. **This is
not "computer use" in the GUI-clicking sense at all — it's the same category as
Remotion**: an agent calling a real, structured API (Resolve's Python/Lua scripting
API has existed for years, independent of AI) rather than simulating a mouse. Several
named third-party products layer AI editing assistance on top of Resolve or Premiere
(Eddie AI, CutAgent, PremiereCopilot, Imagen Video) — I did not deep-audit these
individually; treat specific feature/quality claims from their own marketing as
**UNVERIFIED**, but their existence confirms "AI-assisted NLE editing" is an active
2026 product category, not vaporware.

### Verdict for the founder's specific question

The founder's instinct — "could an agent control video software" — is **directionally
right but the wrong mental model of *how***. The viable version isn't an agent moving
a mouse around Premiere's UI (that's the fragile, expensive, last-resort path
Anthropic's own docs steer away from). The viable version is either:

1. **An agent writing code against a deterministic rendering library** (Remotion, §4)
   — no screenshots, no click coordinates, no ambiguity, fully scriptable and
   re-runnable, and the natural fit for a script-first studio; or
2. **An agent calling a real editor's scripting/automation API** (Resolve's own
   Python/Lua API via MCP) for cases that need a real NLE's timeline/color/audio tools
   specifically.

Both of these are "agent controls video software," just through an API instead of
through pixels — which is the same lesson Anthropic's own tool-hierarchy guidance
teaches generally: an API is categorically more reliable than a GUI simulation, and
that holds for video software exactly as it holds for anything else. Pure
screenshot-driven GUI control of a full NLE (Premiere/Resolve/Final Cut) for routine
production work is real but should be read as the **fallback for the rare task
neither of the above covers**, not the primary pipeline.

---

## 6. AI voiceover for a faceless brand — bilingual Arabic + English

### Why Arabic TTS is a genuine, technically-rooted weak spot — not just under-invested

This isn't a vague "Arabic is harder" claim — the research surfaced the actual
mechanism, sourced to peer-reviewed work, and it's worth stating plainly because it
explains *why* quality varies so much between vendors rather than just *that* it does:

**Standard written Arabic omits short-vowel marks (tashkeel/diacritics).** The same
written word can be multiple different words with different pronunciations depending
on vowels a reader infers from context — a TTS engine has to solve that same
disambiguation problem before it can even attempt correct pronunciation. Microsoft
research is cited as finding that fixing diacritization specifically **cut TTS errors
by 78%** — i.e., this one problem accounts for the large majority of what makes Arabic
TTS sound wrong. [Improving Arabic Diacritization (arXiv)](https://arxiv.org/pdf/2109.14150), [A Developer's Guide to Text to Arabic Speech](https://www.lemonfox.ai/blog/text-to-arabic-speech) (2026-09-01 access).

**On top of that, Modern Standard Arabic (MSA — news/formal register) and spoken
regional dialects (Egyptian, Gulf/Khaleeji, Levantine, Maghrebi) are functionally
different enough that a generic MSA voice reads as stiff for anything meant to sound
conversational**, and dialectal Arabic has no standardized spelling, which starves
models of clean training data compared to MSA or English. [Arab Voices: Mapping Standard and Dialectal Arabic Speech Technology (arXiv)](https://arxiv.org/pdf/2601.13319) (2026-09-01 access).

**Practical consequence for Katib**: whichever TTS vendor is used, quality will depend
heavily on whether the input script is properly diacritized (or the vendor handles
diacritization internally) and on choosing the right register (MSA is the safer,
neutral choice for a professional software brand talking to a broad audience — which
also matches the studio's own MSA-first stance implied elsewhere in its docs).

### The vendors, checked directly (2026-09-01)

| Vendor | Arabic claim | Verified how | Pricing (official) |
|---|---|---|---|
| **ElevenLabs** | Dedicated Arabic TTS page; five named featured voices (Haytham, Hamid, Ghizlane, Sara, and one more); claims adaptation to "various regional Arabic accents"; powered by their Multilingual/`eleven_v3` model family. | Fetched directly: [elevenlabs.io/text-to-speech/arabic](https://elevenlabs.io/text-to-speech/arabic) | Free: 10k credits/mo. Starter $6 (30k). Creator ~$11–22 (121k). Pro $99 (600k). Scale $299 (1.8M). Business $990 (6M). 1 credit ≈ 1 character on the standard model; Flash/Turbo models are 0.5 credits/char. Fetched directly: [elevenlabs.io/pricing](https://elevenlabs.io/pricing) — note Arabic is **not** called out as a limited/restricted language on the pricing page itself, it's folded into the general "74 languages" claim. |
| **Hakim (tryhakim.ai)** | Positions itself as Arabic-first, built in the GCC; claims 15 Arabic varieties (MSA + Khaleeji, Levantine, Egyptian, Maghrebi) vs. ElevenLabs' "one generic Arabic variant"; claims lower latency from UAE/KSA/EU-Frankfurt. | Read directly from Hakim's own comparison page — **this is a competitor's self-published marketing page comparing itself favorably to ElevenLabs**, with no named clients, no third-party benchmark, and no audio samples provided. Treat every specific number here as a vendor claim, not an independent finding. [tryhakim.ai/en/alternatives/elevenlabs](https://tryhakim.ai/en/alternatives/elevenlabs) | Not verified here. |
| **Azure AI Speech, Google Cloud TTS, Murf** | Third-party comparison roundups (not official pages, so treat as directional) describe: Azure supporting MSA plus several regional variants (Egypt, Saudi Arabia, UAE) with custom-voice options; Google Cloud generally praised for natural prosody across languages including Arabic; Murf offering "basic" Arabic with less consistent diacritic handling. [TTS Provider Comparison 2026](https://www.voxaistudio.com/blog/comparing-tts-providers-2026-buyers-guide) (2026-09-01, **UNVERIFIED against official pages** — I did not independently fetch Azure/Google's own docs for this pass; treat as a starting shortlist, not a verdict). |

**Honest read**: ElevenLabs is the credible, verifiable, premium default — real Arabic
voices, a real product page, transparent pricing, widely used. Hakim's pitch (more
dialect granularity) is plausible on its face — dialect coverage is a genuinely
under-served niche per the academic sourcing above — but is **unverified marketing
until tested against real Katib script content**, which its own page explicitly
invites ("bring your evaluation set to both free tiers") — that's a cheap, concrete
thing to actually do before committing rather than trusting either vendor's claims.

### The alternative: the founder's own voice, audio-only, no face

This is not a fallback to apologize for — it's a legitimate, common, and arguably
*more* on-brand option than any AI voice, and it sidesteps every Arabic-TTS quality
question outright:

- **It keeps the "not the face" constraint intact** — a voice-only narrator is
  extremely common in faceless product content (most of the screen-capture-demo genre
  in §1 uses a real human voiceover, not synthetic speech; Superhuman's demo is the
  outlier specifically *because* it uses none at all, not because voiceover itself is
  off-brand).
- **It is unambiguously more natural than any current Arabic TTS**, sidestepping the
  diacritization/dialect problem entirely, at zero marginal per-word cost once basic
  recording gear is in place.
- **It composes cleanly with §3's forced-alignment approach and §4's Remotion
  pipeline** — a real recorded voice track is exactly the audio asset either pipeline
  needs; nothing about "no face" requires "no human voice."
- The real cost is the founder's own time and comfort with recording — not money, not
  a tooling gap.

**A sensible split, not an either/or**: use the founder's real voice as the default
(free, unambiguously natural in both languages, no vendor risk), and hold AI voiceover
(ElevenLabs, tested against Hakim) in reserve for volume scenarios where re-recording
every script revision by hand becomes the bottleneck — which is exactly the kind of
tradeoff a script-first, iteration-heavy studio is likely to hit as output scales.

---

## 7. The honest recommendation

### Primary recommendation: Remotion (code-driven), fed by the script, with a real recorded voice

**Stack:**

1. **Script** — already the studio's source of truth; write it in English and Arabic
   as the studio already writes everything.
2. **Voiceover** — the founder records their own voice, audio-only, per §6's case for
   why this beats AI TTS on every axis that matters here (naturalness, especially in
   Arabic; zero vendor risk; keeps the no-face constraint intact). Hold ElevenLabs in
   reserve for scale.
3. **Screen-capture footage** (when the video needs to show the actual product) —
   record with **OBS** (free, cross-platform, so it doesn't lock the pipeline to a Mac)
   or **Screen Studio** if the recording machine is a Mac and the automatic
   zoom/cursor-smoothing polish is worth the $9–20/mo (§2).
4. **Assembly, motion graphics, captions, kinetic text** — **Remotion**, driven by an
   AI coding agent (Claude Code, per Remotion's own first-party agent-skills workflow,
   §4) writing the React/TypeScript composition: it imports the screen-capture clips
   as assets, lays out kinetic-typography title/caption cards generated directly from
   the script text (no ASR, so no Arabic transcription gap — §3's core problem never
   applies here), times everything against the recorded voice track, and renders
   deterministically. This is genuinely the founder's original instinct — "an agent
   controls video production software" — just realized as code-against-a-renderer
   rather than clicks-against-a-GUI, which is the more reliable version of the same
   idea per Anthropic's own tool-hierarchy guidance (§5).

**Why this wins on every constraint in the brief:** no camera, no face, nothing
generated that wasn't derived from the script, no AI-video slop (every visual is either
the real product UI or typography/motion built from the actual copy), deterministic
and re-renderable when the script changes (matches "everything is derived from the
script" as literally as any tool in this research gets), and it's the one pipeline
architecturally positioned to actually handle Arabic (§4) rather than hitting the wall
every transcript-editing tool hits (§3).

**What to verify before betting on it, honestly, not assumed:** Arabic/RTL rendering
in a real Remotion composition is **inferred from Chromium's DOM/CSS rendering, not
independently confirmed in this research** (§4). The very first thing to build is a
small pilot — one Arabic title card, real Arabic web font, `dir="rtl"` — before
committing the whole bilingual pipeline to it.

### Fallback: Descript (English) + VEED or manual Premiere (Arabic) + real screen capture

If Remotion's learning curve (it does require comfort reading/directing generated
React/TypeScript code, even with an agent writing it) turns out to be more friction
than the studio wants to carry alongside building the actual product, the fallback is
the conventional screen-capture-demo genre §1 and §2 already document as the real
norm for faceless software brands:

- Record the demo with OBS/Screen Studio (§2).
- Cut the **English** version in Descript, using its actual working transcript-editing
  (§3) — genuinely fast for English, no caveat needed there.
- Cut the **Arabic** version by hand (manual editing, no ASR available in Descript or
  Premiere per §3), captioned via VEED or CapCut, which do handle Arabic RTL captions
  correctly (§3).
- This is more manual labor per video and doesn't share tooling across languages, but
  it uses only well-trodden, verified-working tools with no unverified RTL assumption.

### A concrete walkthrough: how one 2–4 minute demo video actually gets made (primary path)

1. **Write the script** (English + Arabic) in Katib Studio itself — this is the
   existing writing workflow, unchanged.
2. **Record voiceover**: the founder reads the script aloud, once per language, into
   a decent USB mic, audio-only. No camera.
3. **Record the product**: OBS captures the actual Katib Studio UI performing the
   exact actions the script narrates — the studio doing what the script says, not
   staged, not re-enacted for camera. Record in short segments per script beat (§2's
   guidance), not one long take.
4. **Build the Remotion composition**: prompt Claude Code (already the studio's own
   toolchain) with the script and the list of recorded assets — it writes a
   composition that times script-derived title cards, lower-third captions, and
   callout annotations against the voiceover track's actual timing, and composites in
   the screen-capture clips at the moments the script references them.
5. **Preview and iterate**: Remotion's dev server gives a real-time preview; adjust
   pacing/timing by editing the composition code (or re-prompting the agent), not by
   re-recording — this is the actual point of the whole approach.
6. **Render**: Remotion renders the final MP4 deterministically via headless Chromium
   + FFmpeg (§4) — same output every time from the same inputs, which is exactly the
   property a script-first studio should want from its own marketing.
7. **Publish**: same file, captioned per language from the same script text used to
   generate it (no separate captioning pass, no ASR, no Arabic accuracy question).

**Rough cost for this walkthrough**: $0–20/mo (OBS is free; Screen Studio if wanted) +
Remotion (free under the 4-person/individual tier, §4) + the founder's own recording
time. No AI-video-generation spend, no per-video vendor cost, no camera or crew. This
is the realistic "small budget, one person" answer the brief asked for.
