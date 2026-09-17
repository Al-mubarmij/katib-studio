# Holding someone else's unpublished work — what breaks, and what it obliges

**Provenance:** Claude Opus 5 · subagent · 2026-09-03

**Index summary (moved from `INDEX.md` 2026-09-04, ADR 0154's one-line-per-entry rule; text unchanged):** And the duties, with the inversion that orders them: **the Dubai maker's home jurisdiction is the least demanding regime that reaches the product** — the UAE federal PDPL states no numeric breach clock, publishes no fine schedule and requires no registration, its Executive Regulations appearing still unissued — while GDPR Art. 3(2)(a) reaches it *"irrespective of whether a payment of the data subject is required"* and supplies the 72 hours, the log-even-unreported duty, and a records duty the under-250 derogation does not relieve. Corrects a wrong-by-transfer "72 hours" claim already in this repo. Checked 2026-09-03

**Index summary (moved from INDEX.md on 2026-09-06, ADR 0154's one-line-per-entry rule; text unchanged):** the failure modes of link-sharing are a small closed set (Dropbox's own 2014 `Referer` write-up; prerelease films posted by **insiders** on Vimeo and public for weeks; the DOJ's 1,000-manuscript impersonation case, which attacked the hand-off itself; links that expire or are broken by the platform; orphaned comments; and the review *rounds*, not the file, being what vanishes when a service dies).

**Index summary:** what changes for a small software maker the moment a tool stops keeping work
on one machine and starts holding it for a second person to open. Two halves. **What breaks:**
the failure modes of link-sharing are a small, closed, documented set — URLs travel (Dropbox's
own 2014 referer write-up), the people you shared with are the leak (prerelease films posted by
insiders on Vimeo, public for weeks), unpublished work is a named target for a prosecuted class
of attacker (the DOJ's 1,000-manuscript impersonation case), links stop working and the
recipient is the one who finds out, comments come unstuck, and what people mourn when a service
dies is not the file but the rounds. **What it obliges:** for a Dubai-based maker with European
users the binding constraints come from Europe and from the hosting contract, not from the home
jurisdiction — the UAE federal PDPL states no numeric breach clock, publishes no fine schedule
and requires no registration, while GDPR Art. 3(2)(a) reaches the product *"irrespective of
whether a payment of the data subject is required"*. Not legal advice; a record of what the
primary sources state. Checked 2026-09-03.

_Method note: research ran as a subagent pass with primary pages fetched by the main session.
Article numbers and quoted text below come from the instruments themselves or from a verbatim
mirror, flagged where a mirror rather than the Official Journal was the source. Anything that
could not be verified live is marked **not confirmed this pass**; no article number, deadline or
fine amount is quoted from memory. Two corrections to the pass's own assumptions are kept
visible in §5._

## 1. What actually goes wrong, sorted by mechanism

### A. An unguessable URL is not a secret, because URLs travel

The founding case is Dropbox's own incident write-up, **"Web vulnerability affecting shared
links"** ([blog.dropbox.com](https://blog.dropbox.com/topics/product/web-vulnerability-affecting-shared-links),
5 May 2014). A user shares a link to a document; the document contains a hyperlink to a
third-party site; the recipient clicks it; the browser's `Referer` header carries the shared
link's own URL to that third party, whose logs now hold a working, unauthenticated key to the
private file — *"the referer header discloses the original shared link to the third-party
website"*. Dropbox disabled existing shared links to the affected file types (PDF, Word) while
patching.

Two things make this the most transferable finding for a studio planning to hand off a script by
link:

1. **A share link inside a document that itself contains outbound links is a leak channel by
   default.** A hand-off packet full of reference URLs — exactly what a Materials pane produces
   — is the worst case.
2. Search-engine indexing is a **second, independent** path to the same outcome.

**Honest note:** no evidence was found tying Dropbox's 2014 flaw to a specific leak of a specific
unreleased work. The link between "share links leak" and "unreleased work leaks" rests on the two
facts side by side, not on one documented chain. Say it that way.

### B. The people you shared with are the leak

TorrentFreak, **"'Leaked' Prerelease Films Were Shared on Vimeo by Industry Insiders"** (25 August
2025, updated 26 August;
[torrentfreak.com](https://torrentfreak.com/leaked-prerelease-films-were-shared-on-vimeo-by-industry-insiders/)):
*"Screener copies of films that leaked online recently were not the result of a sophisticated
hack. Industry insiders posted them on Vimeo."* The files stayed *"publicly accessible for weeks
or months"*; an Italian post house posted multiple versions of one title between June and
October 2024 and deleted its account after the report.

**The design consequence, stated plainly: for unreleased work the control the trade converged on
is per-recipient traceability, not link secrecy.** You cannot stop the recipient, so you make the
copy traceable to them. That is a different feature from an expiring link, and Croogloo's
per-recipient watermarking is its script-trade form.

### C. Unpublished work is a named target for a prosecuted attack class

US DOJ, SDNY: **"Italian Citizen Pleads Guilty [to] Multi-Year Manuscript Theft and Impersonation
Scheme"** ([justice.gov](https://www.justice.gov/usao-sdny/pr/italian-citizen-pleads-guilty-multi-year-manuscript-theft-and-impersonation-scheme)).
*"BERNARDINI obtained more than a thousand manuscripts through fraud."* The method was fake email
accounts on more than 160 typo-squatted domains, *"crafted to be confusingly similar to the real
entities"*, impersonating literary agents, editors and publishing staff, plus a fake
literary-scouting page that phished about twenty sets of credentials. August 2016 to a January
2022 arrest.

**The attack was social, not technical, and it targeted the hand-off itself** — the email that
says "here is the manuscript". A studio whose hand-off is "click this link" is building the
surface that scheme exploited.

### D. The link stops working, and the recipient is the one who finds out

Two sub-cases, usually confused.

- **Expiry by design.** WeTransfer's free transfers expire three days from creation by default;
  TechCrunch (21 August 2024) reported extension controls arriving precisely because expiry was a
  standing complaint — free accounts can extend to seven days, paid to a year. The article's own
  framing of the complaint: *"if you don't download the files the moment you get the link or
  email, you can easily forget to do so before the link expires"*
  ([techcrunch.com](https://techcrunch.com/2024/08/21/wetransfers-expiry-dates-havent-gone-away-but-you-can-at-least-extend-them)).
- **Expiry by unilateral platform change.** Google Drive's 2021 security update appended a
  `resourcekey` to certain shared-file URLs and broke links already in circulation, well enough
  documented that universities issued staff warnings. It broke software too
  (`tidyverse/googledrive` issue #371). Located, not transcribed this pass.

**The finding underneath both: a link handed to a client is a promise with a shelf life the
maker controls and the recipient cannot see.** Every product that shipped link-sharing eventually
shipped a way to extend, revoke or restore it — so those controls are not a premium feature, they
are the repair for a defect the primitive has.

### E. The recipient cannot open it because you asked them to become a user

The evidence here is market-revealed rather than anecdotal: a whole product category exists whose
positioning is the *absence* of recipient sign-up — Simple Commenter, Reviso, Aligno ("Client
Approval & Sign-Off Tool, No Client Login"), BugSmash. When four products independently sell on
"your client will not have to make an account", the friction is real, and it is the receiving
end's complaint, not the sender's.

### F. Comments come unstuck from the text they were about

Recurring threads across Google's own Editors community (*"Comments disappearing on Google
Docs"*, *"Comments disappeared"*, *"Why do comments disappear?"*) and Adobe's, plus a secondary
literature devoted entirely to *recovering* resolved comments — which only exists because
resolving is a one-way door in practice. The general problem has a name in the standards world:
W3C bug 19082, *"Lost comments aren't rebased correctly"*.

**The mechanism is anchoring, and it is solved.** W3C's `TextQuoteSelector`, Hypothesis'
three-selector fuzzy reattachment and Yjs relative positions all address it — see
[`handing-work-to-a-second-person.md`](handing-work-to-a-second-person.md) §5. Products that get
it wrong chose not to solve it. **The received comment is the case where getting it wrong is
most expensive, because the person who wrote it is not in the room to notice.**

### G. The review history is what vanishes, not the file

- **Adobe Story CC.** Adobe exited the scriptwriting software business and published an
  end-of-service page; its community thread *"I can't download my Scripts on Adobe Story?!
  HELP!!"* is users discovering, after the window, that their scripts were not retrievable.
  Dates located but **not confirmed this pass**. This is the closest possible analogue to the
  product under consideration: a hosted tool holding writers' unpublished scripts, run by one of
  the largest software companies in the world, shut down.
- **Adobe CS Review**, a separate review-and-approval service, also discontinued.
- **Frame.io V4.** Frame.io's own developer forum carries *"Forced migration to FrameIO v4 will
  break my entire company's pipeline!"*. A forced migration is the same event as a shutdown from
  the customer's side.
- **Availability, not only shutdown.** Frame.io's status history carries an archived incident
  *"Review Links unavailable"* — the failure that matters, because the link you gave the client
  is the thing that is down.

**Across all of these, what users mourn is rarely the file — they have the file. It is the
rounds: which version the client approved, what they said, and when. That state lives only in the
vendor's database and has no export.**

## 2. The duties — and the inversion that orders them

**The maker's home jurisdiction is the least demanding of the three regimes that reach it.**

### 2.1 UAE Federal Decree-Law No. 45 of 2021 (the federal PDPL)

Primary source: the official UAE legislation portal, `uaelegislation.gov.ae` (fetched
2026-09-03; the English there is the government's own translation and the Arabic governs).
Effective 2 January 2022 (Art. 31).

| Article | What it requires | Why it bites |
|---|---|---|
| **Art. 2(2)** | Excludes, among others, *"free zone companies with special legislation"* | **The single most load-bearing structural fact for a Dubai maker: whether the federal law or a free-zone regime applies turns on where the company is licensed.** A DIFC or ADGM company is carved out and lives under the free zone's own statute. |
| **Art. 7** | Technical and organisational measures; **maintain a processing record** (7(4) sets its contents); pseudonymisation; appoint qualified processors | **No size threshold**, unlike GDPR Art. 30(5). A one-person company owes the register. |
| **Art. 8** | Processor duties, including **erase data after expiry** of the purpose | Applies directly if the studio ever processes for a business customer. |
| **Art. 9** | Notify the Bureau **"at the time it becomes aware"**; data-subject timeframe set by the Executive Regulations | **No 72-hour clock in the UAE text.** |
| **Arts. 13–18** | Rights: information, **portability in a machine-readable format**, correction and erasure, restriction, objection | Deletion and export are product features, not policy sentences. |
| **Art. 20** | Measures **including *"Encryption of Personal Data and the application of Pseudonymisation"***, a **data-recovery capability**, and **testing the effectiveness** of the measures | The UAE text names encryption in the article body, a stronger drafting than GDPR Art. 32, which lists it as an example. Backups and restore-testing are a legal obligation here. |
| **Arts. 22–23** | Cross-border transfer: adequacy, or a **contract incorporating the decree's protections** | **A global CDN is a cross-border transfer.** The contractual route means a real DPA with the host. |
| **Art. 26** | The Council of Ministers sets administrative penalties | **No fine amounts appear in the decree-law.** Any figure must come from a Cabinet Decision; none located this pass. |
| **Art. 29** | Grace period of *"no more than six (6) months"* from issuance of the Executive Regulations | **The compliance clock starts at the Regulations, not at the law.** |

**The unresolved fact that governs all of it:** as at this pass the Executive Regulations appear
still unissued. The UAE Government's own `u.ae` "Data protection laws" page says only that the
PDPL *"came into force on 2 January 2022"* and does not mention Executive Regulations at all,
describing the Data Office in the future tense (*"The UAE Data Office **will act** as the federal
data regulator"*). DLA Piper's UAE page, last stamped 27 January 2025, states *"as of 6 January
2025, those have not yet been published"* and adds *"There are no data protection registration
requirements in the PDPL"* — a law-firm summary, flagged as such. **Confidence: medium-high, and
argued partly from absence.** Check the UAE Official Gazette before relying on it.

**Practical consequence if it holds:** substantive duties, but no numeric breach clock, no
published fine schedule, no registration, and a grace period that has not begun to run.

### 2.2 DIFC and ADGM

Because Art. 2(2) carves out free zones with their own law, **the choice of licensing
jurisdiction is itself a data-protection decision.** DIFC Data Protection Law, **DIFC Law No. 5
of 2020**: Art. 6 applies it to entities incorporated in the DIFC regardless of where processing
occurs; Art. 10's six lawful bases mirror GDPR Art. 6; Art. 15 requires written records; Art. 16(2)
requires a DPO for *"High Risk Processing Activities on a systematic or regular basis"*; Arts. 26–27
govern transfers out; Arts. 32–39 carry the data-subject rights; **Art. 41 requires breach
notification to the Commissioner *"as soon as practicable"*** and Art. 42 the same to data
subjects on high risk. Fine amounts are in Schedule 2 and were **not legible in the excerpt
fetched**.

**ADGM's Data Protection Regulations 2021 were not fetched this pass; their articles are not
confirmed and must not be cited from memory.**

**The drafting difference worth carrying: DIFC says "as soon as practicable" where the GDPR says
72 hours. Neither UAE instrument states a numeric clock.**

### 2.3 The GDPR — the regime that actually binds

**Art. 3(2)**, verbatim (gdpr-info.eu, a verbatim mirror rather than the Official Journal, checked
2026-09-03): the Regulation applies to processing of data of subjects *"who are in the Union by a
controller or processor not established in the Union, where the processing activities are related
to: (a) the offering of goods or services, **irrespective of whether a payment of the data subject
is required**, to such data subjects in the Union"*. **A free tier counts.** (EUR-Lex's own HTML
truncates before the numbered articles; one cross-check did succeed — Recital 85's 72-hour and
"unlikely to result in a risk" language corroborates the Art. 33 mirror below.)

| Article | The duty, verbatim where quoted |
|---|---|
| **27(1)–(2)** | Designate a representative in the Union, unless processing is **occasional** AND not large-scale special-category AND *"unlikely to result in a risk to the rights and freedoms of natural persons"*. **The limbs are cumulative, and a running subscription service is not "occasional"** — so a representative is likely owed. |
| **28(1)** | *"the controller shall use only processors providing sufficient guarantees to implement appropriate technical and organisational measures…"* |
| **28(3)(a)–(h)** | The mandatory processor-contract contents: *"processes the personal data only on documented instructions from the controller"* · confidentiality commitments · *"takes all measures required pursuant to Article 32"* · conditions for engaging another processor · assistance with data-subject rights · assistance with Arts. 32–36 · *"at the choice of the controller, deletes or returns all the personal data"* · *"makes available… all information necessary to demonstrate compliance"*. **Art. 28 runs in both directions at once**: you demand these terms from your host, and a business customer demands them from you. |
| **30(5)** | *"The obligations… shall not apply to an enterprise or an organisation employing fewer than 250 persons unless the processing it carries out is likely to result in a risk…, **the processing is not occasional**, or the processing includes special categories of data…"*. The three exceptions are disjunctive. **A standing hand-off service is by definition not occasional, so the small-maker relief does not apply.** |
| **33(1)** | *"…without undue delay and, where feasible, **not later than 72 hours after having become aware of it**, notify the personal data breach to the supervisory authority…"* |
| **33(2)** | *"The processor shall notify the controller without undue delay after becoming aware of a personal data breach."* |
| **33(5)** | Document **every** breach, including ones not reported — facts, effects, remedial action. The commonest small-team omission. |
| **83(4)** | Lower tier: *"administrative fines up to 10 000 000 EUR, or… up to 2 % of the total worldwide annual turnover"*, covering Arts. 8, 11, 25–39, 41(4), 42–43 — i.e. **security and breach**. |
| **83(5)** | Higher tier: *"up to 20 000 000 EUR, or… up to 4 %"*, covering Arts. 5–7, 9, 12–22, 44–49 and Chapter IX — i.e. **transparency, data-subject rights and transfers**. |

### 2.4 The ordering that falls out

**The practical ordering of effort is (1) the hosting contract, (2) the GDPR, (3) the UAE
PDPL** — the reverse of the intuitive order. The hosting contract imposes operative,
immediately enforceable obligations regardless of either statute; the GDPR supplies the tightest
clock, the widest reach and the only published fine schedule; the home jurisdiction is, today,
the least demanding of the three.

## 3. What changes, in one table

| Direction of change | Concretely |
|---|---|
| You acquire a breach clock | Build the runbook to the GDPR's 72 hours, because it is the tightest clock that applies. |
| You acquire a duty to log breaches you decide **not** to report | GDPR Art. 33(5). |
| You acquire a processing register, with no size relief | Art. 30(5)'s under-250 derogation fails on "not occasional"; UAE Art. 7(4) has no threshold at all. |
| Your privacy policy stops being decoration | GDPR Art. 13 sets its mandatory contents. |
| Encryption stops being optional | UAE Art. 20 names it in the article body and adds a recovery capability and testing. |
| Deleting becomes a feature | Art. 28(3)(g) delete-or-return; UAE Art. 8 erase-after-purpose; UAE Art. 15 erasure right. |
| The CDN becomes a legal object | UAE Arts. 22–23 and GDPR Chapter V; in practice, a real DPA with the host. |
| You are a processor for some customers and a controller for others, at the same time | Art. 28 in both directions. |
| You become a target of a documented attack class | The DOJ manuscript case, §1C. |
| You take on a duty to a person who is not your user | The rights-holder whose unreleased work a *recipient* leaks has no contract with you. Flagged as reasoning, not law. |

## 4. What could not be determined this pass

Whether the UAE Executive Regulations have issued (argued partly from absence). DIFC Schedule 2's
fine amounts. ADGM's regulations at all. GDPR Art. 13's and Art. 32's full text, Recital 23's
"offering" factors, and EDPB Guidelines 3/2018 on territorial scope. The DSA Art. 19 micro- and
small-enterprise exclusion, which looks like the real small-maker relief. EU VAT via the
non-Union OSS and the Consumer Rights Directive's 14-day withdrawal right. And the largest gap:
**what comparable small products actually publish** — their real privacy policies, DPAs,
sub-processor lists and retention statements.

## 5. Corrections kept visible

1. **This repository already contains a wrong-by-transfer claim.**
   `reference/deployment-and-potential-assessment-2026-08-23.md` says "GDPR and Saudi PDPL both
   give you 72 hours." That is accurate about Saudi Arabia and **must not be carried to the UAE
   or the DIFC**, neither of which states a numeric clock.
2. **Cloudflare's "section 2.8"** — the old restriction on serving non-HTML content — **no longer
   exists**; Cloudflare's own post announcing the change is titled "Goodbye, section 2.8". Do not
   repeat the restriction from memory.

**This is not legal advice.** It records what the primary sources state, with the confidence of
each reading marked.

## 6. Addendum, 2026-09-17: two Cloudflare facts, read when the owner turned on the paid plan

_Fable 5.1 · main session · 2026-09-17. Both pages fetched directly; both confirmed first-hand._

1. **The processor agreement needs no signature on a self-serve plan.** Cloudflare's Data
   Processing Addendum, "Version 6.4, effective April 3, 2026", opens: "This Data Processing
   Addendum, including the appendices (the 'DPA'), forms part of the Main Agreement", and the
   Main Agreement includes the Self-Serve Subscription Agreement
   ([cloudflare.com/cloudflare-customer-dpa](https://www.cloudflare.com/cloudflare-customer-dpa/)).
   So §2.4's first item, the hosting contract, is in place the moment the account exists. What
   Art. 28(3) asks the studio to check in it is unchanged, and was not re-read here.
2. **R2 is its own subscription, even at no cost.** Cloudflare's own start page: "Go to the
   Cloudflare Dashboard. Select Storage & databases > R2 > Overview. Complete the checkout flow
   to add an R2 subscription to your account", with "R2 is free to get started with included
   free monthly usage"
   ([developers.cloudflare.com/r2/get-started](https://developers.cloudflare.com/r2/get-started/)).
   The Workers Paid plan does not switch it on. Whether the checkout asks for a payment method
   at the free tier is not stated on that page.
