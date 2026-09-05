# Email sequence planning surfaces — what a sequence-as-a-whole, a message row, and the space between messages actually look like

**Provenance:** Sonnet 4.5 · subagent · 2026-09-05

## The question

When a writer plans a SEQUENCE of emails (a welcome series, a nurture series, a launch
series) in real software, what does the surface actually look like and what does it
actually hold? Specifically: what is shown for the sequence AS A WHOLE, what is shown
for each individual message in it, and what is shown BETWEEN two messages — the exact
wording real products use for the spacing between messages, and what units. This is a
DISCOVERY pass (open question, no candidate list handed in) — method: corpus-first,
real product UI/docs, cite with dates, report the whole landscape including what was not
asked about.

**Scope boundary, stated up front:** sending, scheduling against real dates/times,
automation branching on subscriber behaviour, deliverability, analytics, open rates, and
A/B measurement all exist as real feature categories in every tool checked below. They
are named here only to say plainly that they exist and are OUT OF SCOPE — Katib Studio
is a writing studio: it plans and writes before anything is sent, and never sends. No
attempt is made below to detail how sending/automation/measurement work.

## Corpus check (done first, per the research-once rule)

`docs/studio/research/newsletter-and-thread-tools.md` (checked 2026-08-28) already
covers **single-newsletter** composition, metadata (subject line, preview text/
preheader, From name/address, slug, social-preview image, SEO fields), and their
character-length norms (subject ~33–50 chars mobile-truncated; preview text ~40–130
chars) — sourced to Mailchimp's own Subject Line Helper, emailtooltester.com,
brand.ucla.edu, Salesforce/Indiana University's send guide, Litmus, Knak, Mailmodo,
Omnisend, and ActiveCampaign. That entry does not cover MULTI-message sequences — the
open question here — so it is reused rather than re-verified, and this entry does not
re-derive the subject/preheader figures; see that entry for the full sourcing. Nothing
else in the corpus addresses sequence-planning surfaces, so this pass proceeds to new
web research.

---

## The headline finding: two structurally different real surfaces exist

Every real product checked builds a sequence surface as one of two distinct shapes.
Neither is more "correct" than the other — they answer different jobs (a single
creator's linear drip vs. a marketing team's branching automation) — but for a WRITING
studio planning a linear series (welcome/nurture/launch), the first family is the closer
precedent.

**Family A — the linear list/rail** (Kit/ConvertKit's Sequences): the sequence is a
simple ordered LIST of emails, read top to bottom, no canvas, no branching. Each email
carries its own inline "days after the previous email" field. There is no separate
visual node for the gap — the wait lives as a FIELD on the message that follows it, not
as its own row.

**Family B — the flowchart canvas** (ActiveCampaign Automations, Klaviyo Flows,
Mailchimp Customer Journey Builder, HubSpot Workflows, MailerLite Automation, Beehiiv
Automations): the sequence is a vertical (sometimes branching) node graph. Each email is
its own CARD; the gap between two emails is its OWN separate card/node in the graph,
with its own distinct icon and label, sitting physically between the two email nodes it
connects. This family supports conditional branching, multi-channel steps (SMS, tags,
webhooks) and behaviour triggers — all explicitly out of this pass's scope — but the
part in scope, the plain gap-between-two-emails case, still renders as a distinct visual
node with its own name.

A third, less common shape — the **step-numbered outreach cadence** (Apollo.io,
Outreach, Salesloft) — is closer to Family B in mechanism (steps + delays + branching)
but names its units "Steps" rather than "emails," reflecting that a step can be a call
or a task, not only an email; found for completeness, detailed below, weighted lightly
since sales-cadence software is a more distant analogue than a marketing sequence tool.

---

## Family A in detail — Kit (formerly ConvertKit), Sequences

Sources: Kit's own Help Center article "Creating and sending a Sequence in Kit"
(help.kit.com, search-checked 2026-09-05, direct fetch blocked by this session's network
proxy — reported via WebSearch's aggregation of the page, not a direct read), a Kit
community thread on sequence timing (community.convertkit.com), and independent
walkthroughs (Paige Brunton's "ConvertKit 101," sarahhenson.co.uk's welcome-sequence
guide, restored316designs.com) that describe the same screen consistently, converging on
identical mechanics.

- **The sequence as a whole**: reached via **Automations → Sequences → New Sequence**,
  then a plain **name field** for the sequence itself. The main editing screen shows the
  ordered list of every email in the sequence down the right-hand side of the screen,
  which GROWS as emails are added — the list itself IS the whole-sequence view; there is
  no separate flowchart or map. A sequence carries a **Published/Draft** state per EMAIL
  (a toggle on the email, not one global sequence status — see below) and an **Activate**
  action for the sequence overall, distinct from any individual email's publish state.
- **Each individual email**: a row in that right-hand list, opened by clicking it, which
  shows the email's own subject line, its body content in a standard editor, and,
  load-bearing for this question, **a field for "the number of days between this email
  and the one before it."** A per-email **Published** toggle exists on the left-hand
  side of the email's own editing screen — an email in Draft inside an otherwise-active
  Sequence will NOT send, a real, confirmed failure mode Kit's own troubleshooting
  article exists specifically to explain.
- **What sits between two messages**: NOT a separate row or card — the gap is a FIELD
  living on the message that comes after it: "set the number of days between this email
  and the one before it," phrased in Kit's own help wording as "the number of hours or
  days to wait before sending an email after the subscriber joins the Email Sequence
  (for the first Sequence email) or after the previous Sequence email is sent (for
  subsequent Sequence emails)." **Units offered: hours or days** (not weeks, not
  minutes, per every source checked). **Only the FIRST email can be set to 0 delay**
  ("send immediately") — every subsequent email requires at least some delay, a real,
  confirmed constraint, not merely a default. A per-email option exists to **restrict
  sending to specific days of the week** (e.g., weekdays only), layered on top of the
  hours/days delay figure.
- **A real, load-bearing ambiguity Kit's own users hit and had to ask support about**: a
  community thread (community.convertkit.com, search-checked 2026-09-05) shows a user
  confused about whether a Sequence's own per-email delay and a separate Visual
  Automation's delay STACK (i.e., is a "1 day" Sequence delay plus a "1 day" upstream
  Automation delay actually a 2-day total wait) — evidence that even in a real, shipped
  product, a delay-as-a-field-on-the-next-item design can read as ambiguous to a writer
  when more than one delay mechanism composes together.
- **A second, separate surface for the SAME job**: Kit ships not one but effectively
  three ways to sequence emails — "Sequences" (the linear list above), "Visual
  Automations" (Family B's flowchart canvas, inside the same product), and "Rules"
  (simple if/then automations) — confirmed by the same community thread's own framing
  ("using rules, visual automation, or in the sequences menu"). This is itself a notable
  finding: one real product maintains BOTH a plain linear list and a flowchart canvas as
  parallel, coexisting surfaces for adjacent but not identical jobs, rather than picking
  one.

---

## Family B in detail — the flowchart canvas, across five products

### ActiveCampaign — Automations

Sources: ActiveCampaign's own Help Center ("How to schedule automated emails using
'Wait' and 'Jump To' actions," "How to add wait steps after emails in an automation,"
"Automation actions explained" — help.activecampaign.com, search-checked 2026-09-05,
direct fetch blocked, reported via WebSearch aggregation), plus ActiveCampaign's own
public guide "6 Ways to Automate a Perfect Welcome Sequence" and a third-party walkthrough
(slickbusiness.co).

- **Between two emails**: a dedicated **"Wait" action**, ActiveCampaign's own stated
  best practice being to add a Wait step after every Send-Email action so contacts have
  time to open and interact before the next message. Four distinct Wait TYPES exist:
  wait for a set period of time, wait until a specific day/time, wait until a condition
  is met, and wait until a custom date field matches — the plain time-delay case (in
  scope here) offers minutes/hours/days/weeks, with a stated **minimum wait of 5
  minutes**.
- **Named example timings** from ActiveCampaign's own guide: "conservative defaults of
  3–7 day waits for most recipes," with faster-paced use cases (their own SaaS-onboarding
  example) tightening the gap to 1–2 days — i.e., the PRODUCT'S OWN published guidance
  names a real range, not just a UI capability.

### Klaviyo — Flows

Sources: Klaviyo's own Help Center ("Getting started with flows," "How to add a time
delay to a flow," "Understanding the timing of a flow," "How to manage messages within a
flow" — help.klaviyo.com, search-checked 2026-09-05, direct fetch blocked, reported via
WebSearch aggregation), corroborated by a third-party explainer (Medium, "Understanding
of time delay in klaviyo flows").

- **The flow as a whole**: a canvas you build by dragging components (triggers, emails,
  SMS, time delays, conditional splits) from a side panel onto a graph.
- **Each individual email**: a **card** on the canvas; clicking it opens a sidebar where
  you edit the email's **name, subject line, and preview text** as three distinct
  fields on the card's own editing panel — directly matching this corpus's own
  newsletter findings (subject line and preview text as two separate, named fields), now
  confirmed again inside a MULTI-message sequence context, not just a single send.
- **Between two emails**: a **Time Delay** component, its own distinct node placed
  between two message cards. Klaviyo's own help text states the mechanical reason
  bluntly: **"If components are back-to-back, without any time delays, they will all
  occur simultaneously"** — i.e., the delay is not cosmetic pacing, it is the only thing
  that makes two messages arrive apart at all. Units: **minutes, hours, days, weeks,
  months** (months confirmed via a Klaviyo community thread's own wording, "Wait until
  ___ days/weeks/months," rather than a first-party help page). A stated worked example
  from Klaviyo's own docs: **"adding a 24 hour (or longer) delay between your first
  email and your second email in a welcome series flow will give someone enough time to
  receive and read the first email before receiving another"** — Klaviyo's own copy uses
  "welcome series" by name for this exact scenario. A real subtlety Klaviyo documents
  explicitly: choosing "Wait X Days" without a fixed time-of-day means each day is a
  literal 24-hour block per recipient (so everyone gets the same relative timing from
  when THEY entered), whereas adding a specific time-of-day switches the delay to count
  in calendar days instead — a real, named distinction between two different meanings of
  "day" in the same product.
- Klaviyo's own UI text places small **"hints" directly below each message card on the
  canvas** in addition to the delay node itself — a second, lighter-weight place timing
  information is surfaced, not only inside the dedicated delay node.

### Mailchimp — Customer Journey Builder

Sources: Mailchimp's own Help Center ("About Marketing Automation Flows"/"About
Customer Journeys," "Use Time Delay Rules," "Use Wait for Trigger Rules" —
mailchimp.com, search-checked 2026-09-05, direct fetch blocked, reported via WebSearch
aggregation).

- **Between two emails**: a **"Time delay"** rule — Mailchimp's own stated function:
  "prevents contacts from continuing down the flow path for a period of time that you
  choose," addable by dragging it from a side panel into the flow, or via a **plus (+)
  icon** inline in the flow itself, opening a **"Time Delay" pop-up** where the writer
  sets the length and clicks Save. Units confirmed: **hours to weeks**. A SEPARATE,
  distinctly named rule, **"Wait for Trigger,"** exists for pausing until an EVENT
  happens rather than a fixed duration — named for completeness; it is a
  behaviour-branching mechanism and squarely out of this pass's scope.
- **Named common delays** cited in Mailchimp's own material: **1 day, 3 days, or 7
  days** as the common choices between two emails.

### HubSpot — Workflows

Sources: HubSpot's own Knowledge Base ("Use delays in your workflows," "Delay a
workflow until a day or time" — knowledge.hubspot.com, search-checked 2026-09-05, direct
fetch blocked, reported via WebSearch aggregation), corroborated by a third-party
walkthrough (webdew.com) and HubSpot's own community forum threads confirming the same
labels.

- **Between two emails**: the exact button/action label is **"Delay for a set amount of
  time,"** configurable in **days, hours, and minutes** together (not a single unit
  picker — a writer can combine all three, e.g. "2 days, 4 hours"). A checkbox option,
  **"Use business days only,"** makes the count skip Saturdays and Sundays — a real,
  named option distinct from the plain duration figure. Two sibling delay types exist
  alongside it: **"Delay until a day or time"** (wait for a specific weekday/time rather
  than a duration) and **"Delay until event happens"** (behaviour-based, out of scope).

### MailerLite — Automation workflows

Source: MailerLite's own Help Center ("How To Create An Automation Workflow," "How To
Use Automation Steps (Rules and Actions)" — mailerlite.com, search-checked 2026-09-05,
direct fetch blocked, reported via WebSearch aggregation).

- Confirms the same shape again: a drag-and-drop canvas of **email, delay, action,
  webhook, condition, and A/B-test** step types, reorderable by drag-and-drop or
  cut-and-paste. The delay step is named plainly **"Delay"** in MailerLite's own UI, with
  a **"Specific date of the year"** delay variant named separately for calendar-anchored
  waits (out of scope here as a date-based mechanism, named for completeness).

### Beehiiv — Automations

Source: Beehiiv's own Help/Support pages ("Automations overview: Triggers, actions, and
builder features," "Using the Wait until action in a workflow" —
www.beehiiv.com/support, search-checked 2026-09-05, direct fetch blocked, reported via
WebSearch aggregation).

- Two DISTINCT delay actions, both real and separately named — a genuinely useful
  distinction this pass had not seen named as cleanly anywhere else: **"Time Delay"**
  (pause for a set span — minutes, hours, or days) versus **"Wait until"** (pause until
  a specific calendar day/time, "useful when you want automation steps to run at a
  predictable, intentional time rather than immediately or after a fixed delay"). A
  worked example of a pure content-drip sequence is named directly in Beehiiv's own
  material: "a content series... all new subscribers... receive a single pre-built
  email, in order, every day for 30 days" — i.e., Beehiiv's own docs treat "one email a
  day for N days" as a canonical worked example of the format, not an edge case. (Beehiiv
  gates this whole feature behind its paid "Scale" plan and above — named for
  completeness, a business-model fact rather than a UI one.)

---

## The step-numbered outreach cadence — a third, more distant family

Sources: Apollo.io's own documentation ("Create a Sequence," docs.apollo.io,
search-checked 2026-09-05) and secondary guides (unkoa.com, aiproductivity.ai) on
Apollo, Outreach, and Salesloft.

- These are B2B **sales**-cadence tools, not marketing/newsletter tools — named here for
  completeness since the open question asked broadly about "planning a sequence of
  emails," and this is a real, distinct genre that also plans multi-message email
  sequences. The unit is called a **"Step"**, not an "email," because a Step can be an
  Automatic Email, a Manual Email, a Phone Call, or an Action Item (Apollo's own
  documented step types) — reflecting that the sequence is multi-channel by design, only
  some of it email. This pass could not confirm the exact between-step delay LABEL or
  unit set directly (no first-party screenshot text was reachable this pass; one source
  notes reps who have used both Outreach and Salesloft report different builder
  ergonomics without detailing the delay control itself) — recorded as **unconfirmed**,
  not assumed, and weighted lightly since a cold-outreach cadence tool is a more distant
  analogue to a writer's welcome/nurture/launch series than the marketing tools above.

---

## A separate, non-software convention: "Day 0 / Day 3 / Day 7" in planning content

This is DIFFERENT from every software label above, and worth keeping distinct rather
than merging: when writers, agencies and template authors DESCRIBE or PLAN a sequence
(in blog posts, spreadsheets, or a doc BEFORE it is built in any sending tool), the
overwhelmingly common convention names each email by its **elapsed day count from the
start of the sequence** — "Day 0," "Day 3," "Day 7" — rather than by "days since the
previous email." Sources converging on this (search-checked 2026-09-05): ActiveCampaign's
own published "Welcome Email Series" guide, Helpmonks' "Email Sequences: Best Practices"
guide (Email 1 immediate/Day 0, Email 3 on day 3, Email 4 on day 7), and multiple
"welcome sequence timing" guides recommending a **3–5 email sequence spanning 7–14
days** as a named range. **This is a genuinely different unit convention from every
software product surveyed above**: no shipped tool's own UI field was found phrased as
"Day N" (absolute, from sequence start) — every shipped tool's actual FIELD is phrased
as a relative gap ("days after the previous email" / a Wait node's duration). "Day N" is
how people TALK ABOUT and PLAN a sequence in prose; "days after the previous" is how the
software they eventually build it in actually stores and renders the gap. A writing
studio sits exactly at the point where this gap matters: a writer thinking and planning
in "Day 0/3/7" terms is describing the same structure a sending tool would later store
as a chain of relative waits — both are real and legitimate, but they are not the same
label, and conflating them would misrepresent either convention.

Notion's own marketed "Welcome Series" template (notion.com/templates, search-checked
2026-09-05) and third-party Notion email-planning templates (Landmark Labs' "Drip
Campaign Timeline") independently confirm this same shape as a WRITING/PLANNING artifact
distinct from any sending tool: a **timeline view** of a drip campaign showing "when
each email will be sent," used to plan and track a sequence before or without a sending
tool being involved at all — the closest real precedent found to what a pre-send writing
studio's own sequence surface would need, since it is explicitly a planning artifact,
not an execution one. Confidence: moderate — these are commercial template
listings/blog descriptions of the template, not a directly-read screenshot of the
template's own interior (this session's WebFetch could not reach notion.com or
landmarklabs.co directly; reported via WebSearch's aggregation only).

## Subject lines and preheaders inside a SEQUENCE, specifically

The character-count conventions themselves (subject ~33–50 chars mobile-truncated;
preview text/preheader ~40–130 chars) are already fully sourced in this corpus's
`newsletter-and-thread-tools.md` (checked 2026-08-28, sourced to Mailchimp's own Subject
Line Helper, emailtooltester.com, brand.ucla.edu, Salesforce/Indiana University, Litmus,
Knak, Mailmodo, Omnisend, ActiveCampaign) and are NOT re-verified here — reused per the
research-once rule. What THIS pass adds, specific to a SEQUENCE (several messages, not
one): Klaviyo's own flow-builder message-card editing panel exposes **name, subject
line, and preview text as three separate fields per card** (confirmed above) — i.e.,
inside a real multi-message sequence tool, each individual message still carries its
OWN independent subject + preheader pair, not a shared or sequence-wide one. Nothing
found suggests a sequence-wide shared subject/preheader convention exists anywhere, and
no tool checked imposes a numbering or "part N of M" convention onto the SUBJECT LINE
the way a social thread's "1/n" numbering sits inside the post body (per this corpus's
own Thread findings, `newsletter-and-thread-tools.md`) — subject-line sequence-numbering
was searched for directly and not found as a shipped convention in any of the six
sequencing tools checked here.

## Found along the way

- **Two meanings of "day" inside one product, both real and both documented by the
  product itself**: Klaviyo's own distinction between a Wait-N-Days delay counted as a
  literal 24-hour block per recipient versus a Wait-N-Days-at-a-specific-time delay
  counted as a calendar day is a genuinely subtle, real, first-party-documented timing
  ambiguity — kept even though real scheduling is out of this pass's scope, because it
  shows the WORDING "3 days later" is not self-evidently one thing even in shipped
  software.
- **A delay-as-a-field-on-the-next-item design (Kit's Sequences) produces real,
  attested user confusion when more than one delay mechanism composes** — a Kit
  community thread asking whether two separate "1 day" delays (one in a Sequence, one in
  an upstream Visual Automation) stack to a 2-day total wait. A concrete, real failure
  mode of the "no separate wait row" approach, worth weighing against its own simplicity.
- **One real product (Kit) ships BOTH surface families at once**, as two parallel,
  coexisting features (linear Sequences and canvas-based Visual Automations) rather than
  picking one — evidence the two shapes are not simply "the old way and the new way" but
  genuinely serve different jobs even within a single tool's own scope.
- **Beehiiv separately names "Time Delay" (fixed span) and "Wait until" (fixed calendar
  moment) as two distinct actions** — a cleaner two-way split than most other tools
  checked bother to name explicitly in their own UI vocabulary.
- **Beehiiv's own documentation treats "one email per day for 30 days" as a canonical
  worked example** of what the format is FOR, not an edge case — a real, first-party
  framing of what a content-drip sequence looks like at its simplest.
- A sales-cadence tool (Apollo/Outreach/Salesloft) calls its unit a **"Step"**, not an
  "email," precisely because the unit can be a call or a task — a real, different
  vocabulary choice driven by a real, different (multi-channel) content model, named
  here even though it sits outside this pass's closer focus.
- **No tool checked was found to show a sequence-wide "total duration" or "N emails over
  M days" figure as a standing UI readout inside the builder itself** — that framing
  ("3–5 emails over 7–10 days") appears only in marketing copy, blog guides and template
  descriptions ABOUT a sequence, never as a computed, always-visible field inside any of
  the six builders checked. Recorded as an honest absence, not assumed present.
- **HubSpot's "Use business days only" checkbox** on its plain time-delay action is a
  real, named refinement on top of the raw duration figure, found in only one of the six
  tools checked this pass.

## Honest gaps

- **Every product's own help-center page and every third-party UI walkthrough in this
  pass was reported via WebSearch's own aggregation, never a direct fetch or a
  screenshot this session actually viewed.** This session's WebFetch tool returned
  `EGRESS_BLOCKED` for every domain tried without exception (help.kit.com,
  help.activecampaign.com, mailchimp.com, help.klaviyo.com, automationatlas.io,
  slickbusiness.co, and even en.wikipedia.org as a control) — the network proxy in this
  environment blocks essentially all direct web fetches, leaving WebSearch's own
  aggregated summaries as the only channel. Those summaries are consistent across
  independent queries and independent third-party corroboration (community threads,
  blog walkthroughs) for every load-bearing label reported above, which is why they are
  reported with confidence — but none of it is a first-hand read of a screenshot or raw
  HTML, and that limit is real and stated plainly here rather than smoothed over.
- **Apollo/Outreach/Salesloft's exact between-step delay label and unit set** could not
  be confirmed this pass (see above) — recorded unconfirmed, not guessed.
- **Mastodon's exact time-delay unit ceiling and whether any tool offers a true "months"
  unit as a first-class, first-party-documented option** (versus only appearing in a
  community member's own wording, as with Klaviyo's "months") was not independently
  confirmed against a first-party page for every tool.
- **Substack and Ghost were checked in the prior corpus entry for single-newsletter
  composition but not searched fresh this pass for a dedicated multi-email SEQUENCE
  feature** — Substack in particular is known to lack a native drip/automation feature
  as of the prior entry's own scope, but this was not independently re-confirmed this
  pass; flagged rather than asserted.
- **No tool's exact wording for a sequence-wide "total length" figure was found because
  none appears to exist as a UI element** (see Found Along The Way) — this is reported
  as an absence, but an absence proven only by not finding it across six tools, not by
  reading every settings screen of every tool directly.
- The Notion/template findings on "Day 0/3/7" planning artifacts are corroborated only
  by listing pages and blog descriptions, not a direct read of a purchased template's
  actual interior — recorded at moderate, not full, confidence.

## Verdict

**Confirmed, strongly and convergently, across six independent real products** (Kit/
ConvertKit, ActiveCampaign, Klaviyo, Mailchimp, HubSpot, MailerLite, plus Beehiiv as a
seventh): a plain gap-between-two-emails control is universal in every dedicated
sequencing surface checked, and it is never invented ad hoc — it is always one of a
small, named, closed set of real mechanisms (a per-email "days after previous" field, or
a distinct "Wait"/"Time Delay"/"Delay for a set amount of time" node), each with its own
first-party-documented exact wording and unit set (see the per-product sections above for
the citable exact strings). **Two structurally different real surface families exist**
(linear list vs. flowchart canvas), and at least one real product (Kit) ships both at
once for adjacent jobs, which is itself evidence neither shape is simply obsolete. **The
individual-message fields converge on subject line + preview text/preheader + body as
the per-email content**, matching this corpus's own prior newsletter findings exactly
even inside a multi-message context (Klaviyo's own per-card fields). **The "Day 0/3/7"
convention is real, common, and load-bearing for PLANNING content — but it is a
different label from every shipped tool's own relative-gap field**, and a build brief
should not conflate the two without saying so. The sales-cadence family ("Step") is
named as a real but more distant analogue. Sending, scheduling-against-real-dates,
behaviour branching, deliverability and analytics all exist as real, large feature
categories in every tool checked, and are reported here only to confirm they exist and
sit outside this pass's scope, per the brief.
