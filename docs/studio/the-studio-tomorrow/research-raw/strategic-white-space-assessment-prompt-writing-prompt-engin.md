I have enough authoritative evidence across all four sub-audiences plus the critical honesty points. Here is the assessment.

---

# Strategic White Space Assessment: Prompt Writing / Prompt Engineering

**Bottom line up front:** This is a **REJECT** cluster for Katib Studio. Its defining loop — author a prompt, *run it against a model*, evaluate the output, iterate — is the exact thing the product refuses to do near-term (ADR 0004 / Charter: no AI generation, scoring, or matching). The only slice that is model-free enough to fit (c, the prompt as a written artifact) is small, already served by local-first tools, not creator-video-centric, and gains nothing from EN/AR. Two structural facts make it worse than a normal "already-served" verdict: (1) the whole discipline is **visibly consolidating and arguably declining as a standalone skill** right now, and (2) the strongest tools are **free and first-party from the model vendors themselves**. Details per sub-audience below.

---

## Cross-cutting context (matters for every sub-audience)

**The category is consolidating hard in 2025–2026 — a sign of a maturing, crowded, well-capitalized field, not open white space.** In roughly twelve months: Anthropic acqui-hired the **Humanloop** team (Aug 2025; product shut down Sept 8, 2025); OpenAI acquired **Promptfoo** (Mar 2026); **Helicone** was acquired by Mintlify (Mar 2026, maintenance mode); and **Vellum** pivoted away to a consumer assistant (May 2026). ([PromptLayer field guide, 2026](https://www.promptlayer.com/blog/best-prompt-management-tools-2026-field-guide/)) A single small studio entering here is entering a shakeout, not a gap.

**"Prompt engineering" as a standalone thing is under real doubt.** Reporting cites a ~**40% drop in "prompt engineer" job titles from 2024 to 2025**, the skill "fragmenting" into broader context/AI-workflow roles, and models crossing a threshold (late-2024→early-2025) where "clever prompts deliver diminishing returns." ([SolidAITech, Apr 2026](https://www.solidaitech.com/2026/04/prompt-engineer-job-dead-ai-careers.html); [Medium/"Context Engineering", 2026](https://rustcodeweb.medium.com/prompt-engineering-is-dead-why-context-engineering-is-the-only-skill-that-matters-in-2026-cdb1fe0b349b)) Market-sizing reports still show growth (below), but the *authoring* activity this product could serve is the part most eroded by better models. Building a writing tool around a skill that models are actively absorbing is poor timing.

---

## (a) Enterprise / developer prompt engineers

**1. Market.** Real and growing as an *engineering* discipline. Fortune Business Insights values the prompt-engineering market at **$505M (2025) → $6.7B by 2034, 33.27% CAGR** ([Fortune Business Insights](https://www.fortunebusinessinsights.com/prompt-engineering-market-109382)); Grand View Research covers it similarly ([GVR](https://www.grandviewresearch.com/industry-analysis/prompt-engineering-market-report)). But this spend is for *eval, versioning, observability, and orchestration* — not writing.

**2. "Special software" question — comprehensively served, at two layers.**
- **Model-vendor playgrounds (free, first-party):** Anthropic Console / Workbench with a built-in **prompt generator and improver** (uses Claude to draft and refine prompts), OpenAI Playground, Google AI Studio. ([TechCrunch, Jul 2024](https://techcrunch.com/2024/07/09/anthropics-claude-adds-a-prompt-playground-to-quickly-improve-your-ai-apps); [FutureAGI, 2026](https://futureagi.com/blog/best-llm-prompt-playground-tools-2026/))
- **Prompt-management + eval/observability:** LangSmith, PromptLayer ("prompt CMS" with release labels + eval loop), Langfuse (open-source, self-host), Maxim AI, Braintrust, Latitude, Agenta. ([PromptLayer, 2026](https://blog.promptlayer.com/the-7-best-prompt-management-tools-in-2026-tested-and-compared/); [Maxim AI, 2026](https://www.getmaxim.ai/articles/top-5-ai-prompt-management-tools-of-2026/))

The writing stage is not a gap here — it is fused to testing/versioning on purpose, because that's the value.

**3. Fit — direct collision.** This audience's core need is precisely what Katib refuses: run prompts, score outputs, regression-test, observe in production. A pre-production, hand-off-before-the-artifact, no-execution writing tool is structurally useless to them. EN/AR is irrelevant (prompts are largely written in English even for Arabic tasks — see (c)/Arabic note).

**VERDICT: Out-of-scope.** The entire job is model-in-the-loop engineering; a no-AI writing studio cannot serve it and shouldn't try.

---

## (b) Creators writing generative-media prompts (Midjourney / Sora / Runway)

**1. Market.** Large creative audience — Midjourney alone is cited at **21M+ users**, and "most creators struggle with prompts." ([Guru, 2026](https://www.getguru.com/reference/ai-prompt-generator)) Video-prompt craft (Sora 2, Veo 3, Runway Gen-4.5, Kling) is a hot, fast-moving niche. ([SurePrompts hub, 2026](https://sureprompts.com/blog/ai-video-prompts-complete-guide))

**2. "Special software" question — saturated with free tools.** Dozens of dedicated, mostly-free Midjourney prompt builders/generators: **IMI Prompt** (web/iOS/Android), **PromptFolder** Midjourney Helper, **Word.Studio** Prompt Crafter, **Feedough** (no-login). ([Guru](https://www.getguru.com/reference/ai-prompt-generator); [Feedough](https://www.feedough.com/midjourney-prompt-generator/)) Video has its own guide-and-tool ecosystem. These are parameter-aware (aspect ratio, chaos, seed, camera moves) — knowledge a generic writing studio doesn't encode.

**3. Fit — plausible on paper, wrong in practice.** This is the *most tempting* slice because the prompt is "just text" and could be written model-free. But: (i) the whole point is the *generated image/video*, i.e. the finished media Katib deliberately stops before — a prompt with no render loop is half a tool; (ii) value lives in platform-specific parameters and instant preview, neither of which a format-agnostic manuscript studio provides; (iii) it's tool-churn territory that dates fast. EN/AR gives no edge — image/video prompts are overwhelmingly written in English. A creator here wants the render, which is exactly Katib's forbidden zone.

**VERDICT: Weak fit / already-served.** Tempting because it's "pure text," but the writer's real goal is the rendered artifact — the thing the studio refuses — and free specialized builders already own it.

---

## (c) Reusable prompt templates / libraries / marketplaces (the "prompt as written artifact")

**1. Market.** This is the *only* slice where a prompt is genuinely a standalone written deliverable. **PromptBase** is the largest marketplace: **~310,000 listings**, sellers keep 80%. ([SoftHubTools review, 2026](https://softhubtools.com/promptbase-review-2026-buy-sell-make-money-ai-prompts/); [Grey Journal, 2026](https://greyjournal.net/hustle/how-to-sell-ai-prompts-2026/)) But earnings are thin and contested — "top-40 sellers ~$200–400/mo after fees" per one source, and a widening view is that *skills, not prompts, earn* ([Agensi, 2026](https://www.agensi.io/learn/sell-ai-prompts-online-2026)). The much-cited "$2.5B prompt marketplace" figure bundles the entire tooling economy, not prompt sales — treat it as marketing, not a TAM. ([Digiko](https://digiko.io/ai-money/selling-ai-prompts-is-a-25b-market-read-what-sellers-keep))

**2. "Special software" question — the pure-writing gap is already filled.** Two distinct existing categories:
- **Marketplaces/libraries:** PromptBase and peers (distribution/sale, not authoring).
- **Local-first prompt *editors* that DO exactly the "write a prompt as an artifact, no model inside" thing:** **Hermes Markdown** — explicitly "a free, local-first prompt engineering editor… draft, test, refine… runs entirely in browser local storage, no account/cloud, works offline," with 35+ templates and token estimation ([ScriptByAI](https://www.scriptbyai.com/prompt-editor-hermes-markdown/)); and **Markdown Studio** (mdstudio.app) — offline, prompt tags, token counting ([mdstudio.app](https://mdstudio.app/)). This is the closest thing to "Katib for prompts," and it already exists, local-first, for free.

**3. Fit — the only conceivable fit, and still not compelling.** A prompt template *is* words + structure, model-free, and could live in a sections manuscript with export — genuinely compatible with the honest/pre-production stance. But: (i) the exact niche (local-first, offline, template-driven prompt authoring) is already occupied; (ii) prompts are short, single-block artifacts — they don't need a sections/format/runtime/teleprompter manuscript engine, so almost none of Katib's differentiators apply; (iii) it's off-charter — Katib's audience is video creators making scripts, not prompt sellers; (iv) EN/AR barely helps, since even Arabic-task prompts are frequently written in English (mixed-language prompting improved Arabic essay grading by up to ~49% vs. Arabic-only) ([arXiv AraHealthQA context](https://arxiv.org/html/2509.11365)). A format-aware, RTL-first, runtime-deriving studio brings almost nothing this artifact needs.

**VERDICT: Weak fit, and already-served.** The one model-free slice that philosophically fits is a small, low-value niche already covered by free local-first editors, and it uses none of the studio's actual strengths.

---

## (d) Everyday knowledge-worker prompting (better ChatGPT / Claude prompts)

**1. Market.** Huge population, low willingness to pay for a *separate* tool. **AIPRM** (curated prompt templates inside ChatGPT & Claude) reports **2M+ users**, free tier plus $9–$699 paid tiers. ([AIPRM](https://www.aiprm.com/products/aiprm-for-chatgpt/); [Upwork explainer](https://www.upwork.com/resources/aiprm))

**2. "Special software" question — served, and increasingly redundant.** AIPRM and countless template packs cover it, but the strongest force is the assistants themselves getting better at understanding intent (the "diminishing returns on clever prompts" finding above), plus in-product prompt-improve buttons. The market is being absorbed by the chat apps.

**3. Fit — none.** These users write prompts *inside the chat window* and want the answer immediately — the model-in-the-loop is the entire experience. A separate, offline, no-model writing studio adds friction with no payoff. Off-charter and off-loop.

**VERDICT: Out-of-scope.** Wrong surface (they live in the chatbox), wrong loop (they want the model's reply), and being absorbed by the assistants anyway.

---

## Summary table

| Sub-audience | Market signal | Already served by | Fit with Katib's no-AI, pre-production nature | Verdict |
|---|---|---|---|---|
| (a) Enterprise/dev prompt engineers | Real, growing ($6.7B by 2034) but eval/ops spend | Vendor playgrounds + LangSmith/PromptLayer/Langfuse/Maxim | Direct collision — needs run/score/observe | **Out-of-scope** |
| (b) Generative-media prompt creators | Large (Midjourney 21M+), fast-churning | IMI Prompt, PromptFolder, Word.Studio, Sora/Runway guides | Wants the render — the forbidden artifact | **Weak fit / already-served** |
| (c) Prompt templates / library artifact | Modest, contested earnings; PromptBase 310k listings | PromptBase (sell) + Hermes Markdown / Markdown Studio (author, local-first) | Only model-free slice, but niche already filled; uses ~none of Katib's strengths | **Weak fit / already-served** |
| (d) Everyday knowledge-worker prompting | Huge, low WTP, shrinking need | AIPRM (2M+), assistants' own improve features | Wrong surface + wrong loop | **Out-of-scope** |

## What to reject, and whether any slice is worth attention

**Reject all four.** (a) and (d) are cleanly out-of-scope — both are inseparable from running the model. (b) is the tempting trap: it *looks* like "just writing" but the writer's actual goal is the generated media Katib deliberately stops before, and free specialized builders already own the niche. (c) is the only slice that is honestly model-free and philosophically compatible — a prompt template is words + structure + export — but it is a small, low-margin niche, **already occupied by free local-first prompt editors (Hermes Markdown, Markdown Studio)**, off-charter (video creators, not prompt sellers), and it exercises essentially none of Katib's differentiators (sections, format-awareness, runtime/teleprompter, RTL). EN/AR provides no meaningful edge anywhere in this cluster, since prompts — even for Arabic tasks — are commonly authored in English.

**No slice here is worth the studio's attention.** The cluster's center of gravity is the AI-execution loop the product refuses; the one compatible corner is tiny, already served, and unaligned with both the audience and the tool's strengths. This is a confident "keep out," not a "revisit later."

---

**Incidental findings kept along the way (citable, not the question asked):**
- Tool consolidation timeline (Humanloop→Anthropic; Promptfoo→OpenAI; Helicone→Mintlify; Vellum→consumer) is a useful competitive-landscape signal for any *adjacent* AI-tooling scan. ([PromptLayer field guide](https://www.promptlayer.com/blog/best-prompt-management-tools-2026-field-guide/))
- Anthropic Console's built-in **prompt generator/improver** is a live example of "AI writes the prompt for you" — relevant if Katib ever weighs an optional, pull-only, far-later craft assist. ([TechCrunch](https://techcrunch.com/2024/07/09/anthropics-claude-adds-a-prompt-playground-to-quickly-improve-your-ai-apps))
- **Local-first + offline + no-account** is now a marketed selling point in the prompt-editor niche (Hermes Markdown, Markden) — external corroboration that Katib's local-first stance reads as a virtue to a privacy-minded slice of writers, even if this particular cluster isn't the place to capture them. ([ScriptByAI](https://www.scriptbyai.com/prompt-editor-hermes-markdown/))
- Arabic prompting is a live *research* area (an 87M-prompt Arabic dataset; mixed-language prompting outperforms Arabic-only), but shows **no consumer prompt-writing product demand** — it's academic/enterprise NLP, not a creator tool market. ([arXiv 2408.05882](https://arxiv.org/abs/2408.05882))

Note: I did not write any files, per the brief — this structured text is the deliverable. No corpus entry was written because the brief explicitly scoped this as web research outside the corpus and asked for returned text only; if you want this preserved in `docs/studio/research/`, say so and I'll add it in the commit with the work it informs.
