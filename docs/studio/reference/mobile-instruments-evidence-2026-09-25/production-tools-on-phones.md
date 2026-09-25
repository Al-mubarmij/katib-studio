# Production tools on phones and tablets — evidence for Pass C

**Model:** claude-sonnet-5 (the model ID given by the system prompt: claude-sonnet-5)
**Date:** 2026-09-25

**Topic.** The production side of a video, podcast or ad campaign done on a phone or
tablet: what professional writing and production tools keep, change and drop on the
small screen. The studio's own surfaces this evidence is for: the packaging (title,
thumbnail, description with a preview of how it appears), shorts cut from the script,
takes (alternate versions of a passage), a pronunciation guide, a production board, a
running order, and the campaign's email sequence, landing page and ad variants.

**Questions**

1. Final Draft Mobile: what it keeps and drops from the desktop app (index cards, beat
   board, reports, revisions, alternates, collaboration), and how each kept tool looks
   on iPhone vs iPad.
2. Scrivener for iOS: what it keeps and drops from the desktop (corkboard on iPhone vs
   iPad, outliner, snapshots, compile, keywords, labels and status, project targets),
   and how the Inspector's metadata is edited on a phone.
3. YouTube Studio app: editing a video's title, description, thumbnail and other
   details on a phone; what the edit screen holds and in what order.
4. A production planning tool on a phone or tablet with first-party docs: StudioBinder,
   Celtx mobile, Scriptation, Frame.io mobile, Descript mobile. What each shows on the
   phone and what it leaves for the desktop, and what it says about that.
5. Email and landing-page tools on a phone: Mailchimp mobile app, Klaviyo mobile,
   Squarespace/Webflow/Framer mobile editing, Canva mobile.
6. Any product that says plainly, on its own help page, that a feature is available
   only on a computer, and how it tells a phone user that in the app (the words shown).

---

## Corpus glance (read before searching, per the rules)

- `docs/studio/research/packaging-metadata-editor-preview.md` — grounds PackagingView's
  fields-plus-live-preview LAYOUT via Yoast SEO's snippet preview (fields beside a
  live, updating preview of how the package reads to an audience). Notes a genuine gap:
  no confirmed sighting of a YouTube Studio live search-preview pane in its ordinary
  (non-A/B-test) Details editing flow — worth checking again for the phone app
  specifically (Q3 below).
- `docs/studio/research/pronunciation-guides.md` — confirms respelling+CAPS-for-stress
  (BBC/AP) as the trade form, and an inline-at-first-mention convention distinct from a
  standing list. Confirms "honest none found" for a pronunciation feature in Final
  Draft, Autocue, CuePrompter, PromptSmart, YouTube Studio (checked on desktop
  materials, not phone-specific — not directly answering this pass's mobile question,
  but rules out expecting a phone pronunciation surface in these products).
- `docs/studio/research/alternate-versions-and-takes-across-tools.md` — Final Draft's
  Alternate Dialogue (desktop) anatomy is fully transcribed: Previous/Next arrows left
  of the paragraph, "x of y" counter between them opening a menu, +/− at the right.
  Scrivener Snapshots (desktop): a dedicated Inspector tab, timestamp+optional-title
  rows, Compare/Roll Back. Neither entry addresses the MOBILE apps of either product —
  this pass's Q1/Q2 fill that gap directly.

---

**Note on method (added mid-pass):** the shared WebSearch budget for this whole
multi-agent session (200 calls, apparently pooled across all Pass C evidence agents
running concurrently) was exhausted after 6 calls from this agent. From that point on
this file's findings come from WebFetch (direct fetch, the `r.jina.ai` reader proxy for
JS-heavy or blocked pages, and DuckDuckGo's HTML results page as a search substitute)
and targeted URL guesses at each product's own first-party help domain. Noted per
finding below where the source method was WebFetch-only vs. WebSearch+WebFetch.

---

## Q1 — Final Draft Mobile (Final Draft Go)

**Sources:** finaldraft.com/products/final-draft-iphone-ipad/ (product page, fetched
2026-09-25), apps.apple.com/us/app/final-draft-go/id1614876398 (App Store listing,
fetched 2026-09-25), kb.finaldraft.com's "FD Go Mobile" section (fetched via
`r.jina.ai` proxy 2026-09-25 — direct fetch returned HTTP 403), and several individual
kb.finaldraft.com articles (via the same proxy).

**What Final Draft Go KEEPS from desktop Final Draft** (confirmed present, named on the
product page, App Store listing, or a kb article):
- Script writing/editing/reading, "Perfect Format" (industry-standard formatting),
  professional templates, Tab/Enter navigation.
- SmartType (character names, scene headings, transitions remembered and offered in a
  menu).
- ScriptNotes (add, color-code, label, edit).
- Character Highlighting.
- Revisions: "Revision Tools with draft modes and colored page tracking," a dedicated
  kb article "Marking and clearing revisions on iPhone" and "Revision Mode operation on
  iPhone" — Revision Mode and marking/clearing revisions are both present on the phone.
- Reports: "Cast Reports, Scene Reports, Location Reports, and more"; kb articles
  confirm "Creating customized script reports on iPhone" and "Emailing reports from
  iPhone" both exist — reporting is a KEPT tool, not dropped.
- Title Page editing (kb: "Editing title pages on iPhone"), Header/Footer editing (kb:
  "How do I edit the header in Final Draft Go? (iPhone)").
- Find and replace (iPhone-specific article exists).
- Spellcheck (both iPhone and iPad have their own articles).
- File sync via Dropbox/iCloud/Files app; scripts save automatically ("every 15
  seconds or so" per the getting-started article) with a manual save via the back
  arrow.
- Multi-language support (95+ languages per App Store listing), Bluetooth keyboard
  support, Grammarly integration, pinch-to-zoom, night mode, Universal Control (iPad
  driven from a Mac keyboard/trackpad).

**What Final Draft Go DROPS from desktop** (a genuine negative result, not a guess):
across the App Store listing, the finaldraft.com product page, and a full listing of
every article title in the kb.finaldraft.com "FD Go Mobile" section (30 articles,
fetched via proxy and enumerated in full), **none mentions the Beat Board, Index
Cards, Alternate Dialogue, or real-time collaboration** on the mobile app. The desktop
product page and blog describe the Beat Board and real-time collaboration as Final
Draft 13 desktop features specifically ("Final Draft 13 offers real-time
collaboration... collaborate simultaneously... on both the script and the Beat
Board" — finaldraft.com blog); nothing found says these ship on Go. One desktop-only
kb article obliquely corroborates the Beat Board being a desktop-collaboration
concept: "In a collaboration session, I can't access the Beat Board, index cards or
other views of the script" (kb.finaldraft.com) — this article is about desktop
collaboration sessions, not mobile, but it treats Beat Board/Index Cards as a unit
distinct from "the script" that a collaborator can lose access to, consistent with
them being a separate, heavier planning surface than the writing surface itself.
**Marked: probable drop, not found stated outright as a drop anywhere; the absence is
from a completeness check across the full mobile kb section + store listing + product
page, not a single sentence saying "not available on mobile."**

**How the kept tools differ, iPhone vs iPad** (from kb.finaldraft.com, both fetched via
proxy):
- Building a Scene Heading — **iPad**: a "Scene Heading icon" is touched to highlight
  it, which displays "the grid" (a visible grid of Scene Intro / Location / Time
  choices) that the writer touches through, OR types the first letters and taps Tab to
  accept SmartType's sketched-in text. Screens/taps: touch icon → grid appears → touch
  Intro → touch Location → touch Time (roughly 4 taps, one visible grid, no separate
  screen). **iPhone**: no icon-plus-grid step is described; the writer instead types
  directly ("Type the letter I if the first scene is an interior or E if it's an
  exterior") and SmartType's menu appears inline as they type — a narrower, keyboard-
  first flow with no separate touch-grid, consistent with the smaller screen not
  having room for a persistent grid control.
- Header/Footer editing — **iPhone**: touch a chevron at the bottom right → a menu
  appears → select "Header and Footer" → touch the header field (cursor + keyboard
  appear) → type; inserting a data field is a touch-and-hold on the field to open an
  "Insert" menu, then choose the field. Minimum 3 taps plus 2 screens (menu, then the
  Header/Footer editing window) for plain text; more for a data field. Not directly
  compared against iPad in the source (iPad-specific header article not reached this
  pass — see Not found).
- The kb section separately lists distinct "on iPhone" and "on iPad" articles for the
  same feature repeatedly (Text formatting, Spellcheck, Scene Heading, Getting
  Started) — Final Draft's own documentation treats iPhone and iPad as different
  enough surfaces to need separate written walkthroughs for the identical feature, a
  structural signal on its own (kb.finaldraft.com section listing, fetched via proxy
  2026-09-25).
- "In Final Draft Go, can I swipe to switch between elements?" — title alone confirms
  a swipe gesture exists for moving between script elements (e.g., Action to Character
  to Dialogue) on the touch surface; the article body was not fetched this pass (see
  Not found) so the exact gesture (which direction, one or two fingers) is unconfirmed.

---

## Q2 — Scrivener for iOS (Literature & Latte's own manual)

**Sources:** scrivener.tenderapp.com/help/kb/ios (Literature & Latte's own first-party
support site — "Tender App" is their help-desk platform, content is theirs; direct
fetch worked, no proxy needed), several individual kb articles there, the App Store
listing (apps.apple.com/app/scrivener/id972387337, fetched via redirect from the
itunes.apple.com link on literatureandlatte.com/store/scrivener), and one 2026-09-09
literatureandlatte.com/blog post. All fetched 2026-09-25.

**What Scrivener for iOS KEEPS from desktop, per the current (2026) App Store
description, in the order listed:**
Sections of any size, binder sidebar navigation, formatting with fonts/presets,
comments/footnotes/links/highlights, simple bullets and lists, inserting images,
pinch-zoom, typewriter scrolling, scriptwriting mode, live word/character counts,
**project targets** ("Set word and character count targets" — present, contrary to
this feature being absent from an older KB answer, see below), find and replace,
customizable keyboard row, writing out of order, synopses visible in the outline,
expand/collapse/drill-down in the outline, **corkboard** (iPad only, see below),
project-wide search, **labels and status** ("Track ideas using labels and status" —
present, not flagged iPad-only in the description), custom icons per section,
**compile** to a single document with different export formatting (Word, RTF, Final
Draft, PDF, plain text).

**What is iPad-only, stated explicitly by Apple's own App Store listing text (exact
wording quoted):**
- "View all sections as a single text using the 'Draft Navigator' (iPad only)" — this
  is Scrivener's Scrivenings-equivalent (viewing/editing several documents as one
  continuous text); on iOS it is renamed "Draft Navigator" and restricted to iPad.
- "Full-screen mode (iPad only)" — corroborated independently by the kb's Keyboard
  Shortcuts & Gestures article: "Full Screen | ⌃⌘F — Only available in landscape mode
  on iPads and large iPhones" (a second, finer-grained restriction: iPad in any
  orientation, but only LARGE iPhones and only in LANDSCAPE).
- "Rearrange sections as index cards on the corkboard (iPad only)" — corkboard is
  absent on iPhone entirely. Independently corroborated by
  literatureandlatte.com/scrivener/overview, which tags Corkboard as "iPad Only" in
  its own feature list, and by the (older, 2022) kb article "Will All Desktop Features
  Be Added to Scrivener for iOS?", which lists "to view the corkboard (on the iPad)"
  as an included feature — three independent first-party mentions, all agreeing
  corkboard is iPad-only, none mentioning it on iPhone at all.

**What Scrivener for iOS DROPS entirely** (both iPhone and iPad), per the kb article
"Will All Desktop Features Be Added to Scrivener for iOS?" (dated "Updated October 20,
2022" per the kb index — recent enough that its claims should still hold, and nothing
in the current, 2026-fetched App Store description contradicts it for these specific
items): exact quote — **"there are no current plans to bring features such as
Scrivenings, collections, keywords, snapshots or custom meta-data (to name but a few)
to the iOS version."** The same article states plainly why, in its own words: "feature
equivalence is impossible" given iOS's interface constraints versus desktop. Keywords
and Snapshots are NOT mentioned anywhere in the current App Store description either
(checked, absent) — corroborating the 2022 claim is still current for those two.
**Note: labels/status and project targets, which this same old article does not
mention either way, ARE now in the current App Store description — so the 2022
"no plans" list should be read as still-accurate only for the items it actually names
(Scrivenings, collections, keywords, snapshots, custom meta-data), not as a frozen
snapshot of the whole feature gap.**

**Lists and tables — a genuine technical drop, not a design choice, per the kb's own
words:** "You can only create lists that are one level deep. The creation of nested
lists is not supported on iOS." And: "You cannot create or insert tables in the iOS
version, and editing tables is limited to changing the text in each cell." (kb article
"Lists and Tables on iOS," updated May 16, 2025 — recent). No iPhone/iPad distinction
given; this applies to iOS as a whole, blamed on Apple's own text engine.

**Compile on a phone — KEPT on both iPhone and iPad, but reduced, per a first-party
2026-09-09 literatureandlatte.com blog post ("How to Customize Compile Formats in
Scrivener for iPad and iPhone," Kirk McElhearn):** exact quote — **"You can compile
your Scrivener projects on iPad and iPhone, and advanced options let you customize how
they are exported"** — so unlike corkboard/full-screen/Draft Navigator, compile is NOT
iPad-restricted. Both devices ship the same five default formats (Manuscript Courier,
Manuscript Times, Modern, Palatino Book, Script). The customization MECHANISM is what
changes versus desktop: desktop uses "the Compile Format Designer dialogue" (a GUI);
on iPad/iPhone, customizing a format means duplicating one and hand-editing raw YAML
text in an "Appearance Editor," with a "?" button opening reference documentation
inline. The post's own words: **"On iPad and iPhone, you are more limited in your
options, both for file formats and for customization options."** Steps, in order (kb
"Customising Compile Settings on iOS," corroborating): tap Compile → pick a format
under Output → tap Appearance → tap Edit → select a format → tap Duplicate → choose a
save location (device/project/Dropbox) → edit YAML text → test.

**Inspector metadata editing on a phone — not confirmed in detail.** No first-party
source reached this pass describes the exact touch mechanism (tap targets, sheet vs.
inline field) for editing a section's synopsis, label or status in the iOS Inspector.
The App Store description confirms labels/status/synopsis are all present and
editable somewhere on iOS ("Write a synopsis for any text section and see it in the
outline"; "Track ideas using labels and status") but not the UI shape. **Marked: not
found**, see Not-found list. (Several targeted Bing-proxy searches for this specific
detail returned an unrelated, apparently cached generic "Scrivener" result set
regardless of query wording — a tooling problem on this pass's part, not evidence that
nothing exists; see Method note below.)

---

## Q3 — YouTube Studio app (support.google.com/youtube)

**Sources:** support.google.com/youtube/answer/57407 (upload/edit video details) and
support.google.com/youtube/answer/72431 (custom thumbnails), both fetched 2026-09-25
with the `?co=GENIE.Platform%3DiOS&hl=en` / `?co=GENIE.Platform%3DAndroid&hl=en` URL
parameter — **a working technique found this pass**: support.google.com's tabbed
Computer/Android/iPhone&iPad instructions are each a separate server-rendered response
keyed by this `co=GENIE.Platform%3D...` query parameter, not client-side JS tab
switching, so a plain fetch of the parameterized URL returns that tab's exact text
without needing the reader proxy. Also: the YouTube Studio app's own App Store
listing, found via the iTunes Search API (`itunes.apple.com/search?term=youtube+studio
&entity=software`), fetched 2026-09-25.

**Editing a video's title, description and other details on a phone — the screen's own
field order, iPhone & iPad tab (support.google.com/youtube/answer/57407):**
1. **Thumbnail** — "The image viewers will see before clicking your video."
2. **Title** — "The title of your video" (100-character limit).
3. **Description** — "Info that shows below your video" (5,000-character limit).
4. **Visibility** — the privacy setting.
5. **Location** — "Enter the location where your video was filmed."
6. **Playlist** — add to an existing playlist or create one.
7. **Audience** — the required "made for kids" (COPPA) declaration.
8. **Age restriction** — for content "that may not be appropriate for all audiences."
A **"Show more"** tap reveals further fields beyond this point (exact further fields
not enumerated in the fetched text — see Not found). The Android tab lists the same
order (Title, Description, Visibility, Location, Playlist, Audience, Age restriction)
with the same "Show more" disclosure and the same 100/5,000-character limits — the
field ORDER is identical across iOS and Android, not just the same field set.

**No live preview pane was mentioned anywhere in this field list on either mobile
tab** — consistent with the corpus's own `packaging-metadata-editor-preview.md`
finding that a live search-preview pane in YouTube Studio's ordinary Details editing
flow was never confirmed (that entry flagged it as an open gap on desktop; this pass
adds a phone-specific data point in the same direction, still not a confirmed
negative — the fetched text is instructions, not a full screenshot, so a preview
element could exist without being described in words).

**Custom thumbnail editing on a phone — steps, YouTube Studio app, both iOS and
Android tabs, identically worded:**
1. Open the YouTube Studio app.
2. From the bottom menu, tap **Content**.
3. Select the video.
4. Tap **Edit**, then **Edit thumbnail**.
5. Select an auto-generated thumbnail, or tap **Custom thumbnail** to pick an image
   from the device.
6. Confirm the selection and tap **SELECT**.
7. Tap **SAVE**.
Seven taps/screens, identical step count and wording on iOS and Android — Google's own
help content treats the two mobile platforms as interchangeable for this flow (unlike
Final Draft and Scrivener above, which write separate iPhone/iPad articles because the
flows genuinely differ). A second, near-identical path exists through the ordinary
YouTube app itself (profile picture → Your videos → More → Edit → Edit thumbnail),
not just the dedicated Studio app.

**The YouTube Studio app's own App Store description** (iTunes Search API result,
`trackViewUrl`: apps.apple.com/us/app/youtube-studio/id888530356), in full, quoted:
"The official YouTube Studio app is the best way for you to understand and connect
with the people in your community using the device you always have with you." It
lists, in order: a "Channel Dashboard" for a quick performance overview, "detailed
Analytics" (with a separate Analytics tab for different content types), sorting and
filtering comments "to find the most important conversations," and — the line most
relevant here — **"Make changes to the look and feel of your channel, and manage
individual pieces of content by updating the information for individual videos,
shorts, and livestreams"** (this is the app's own description of exactly the
packaging-editing job Katib Studio's own surface does), and applying to the YouTube
Partner Program for monetization.

---

## Q4 — Production planning tools on a phone/tablet, first-party docs

**Method note:** the iTunes Search API (`itunes.apple.com/search?term=...
&entity=software`, a plain JSON endpoint, fetched via `curl` in Bash — not a browser
tool, just a data request) turned out to be a reliable way to confirm whether a native
app EXISTS at all, and to get the product's own App Store description verbatim. Used
for all five products below. All checked 2026-09-25.

### StudioBinder

**No native mobile app found.** Two independent iTunes Search API queries
(`term=studiobinder`, 10 results; a related query returned 6) returned **zero** results
named StudioBinder — only other, unrelated production apps (ShotDeck, CineFlo,
Scriptation, Final Draft Go, WriterDuet, Studiovity). StudioBinder's own homepage
(studiobinder.com, fetched directly) lists Login/Sign Up/Pricing links all pointing to
`app.studiobinder.com` — a web app domain, no app-store badge or download link
anywhere on the homepage. **This is a genuine, if indirect, finding: StudioBinder is a
responsive web app on phones, not a native app**, corroborated by its own shot-list
marketing page (studiobinder.com/shot-list-storyboard/), which describes phone use in
web-app terms: exact quote — **"Nothing builds momentum on set more than checking off
completed shots. Track your day's progress on your phone. See what's done, and what's
left to do."** This describes CHECKING OFF shots (a status-tracking, on-set-companion
use), not building or editing the shot list itself, on the phone — the page does not
claim shot-list AUTHORING or call-sheet/storyboard BUILDING happens on a phone, only
following/tracking an already-built one. The dedicated support center
(support.studiobinder.com) is a JS-rendered widget (returned only the placeholder text
"Hustle" to a plain fetch, and 422 through the reader proxy) — **not found**, could not
enumerate its mobile-specific articles this pass.

### Celtx

**No native mobile app found either.** iTunes Search API (`term=celtx`, 6 results) —
same negative result as StudioBinder: no app named Celtx, only unrelated screenwriting
apps. celtx.com's own homepage (fetched directly) makes no mention of a mobile app or
of mobile/tablet use versus desktop/web at all — **not found**, and this pass could not
reach a first-party Celtx page that discusses phone/tablet use specifically (see
Not found).

### Scriptation (iPad script annotation)

**Sources:** scriptation.com (product site, fetched directly) and the App Store
listing "Scriptation: PDF for Film & TV" (iTunes Search API,
apps.apple.com/us/app/scriptation-pdf-for-film-tv/id1094587086). Both first-party.
Scriptation is a genuine native app, explicitly **"iPad, iPhone, and Mac"** (the
product site's own wording) — the App Store description opens by calling it "the
Emmy®-winning script annotation app," with testimonials from Kathy Bates ("When I mark
up my script, I use Scriptation now") and Sophia Bush. Features, in the order the
product site lists them: **Annotation** (highlight text, type notes, add photos,
record sound), **Transfer** (auto-carries annotations into a new script revision),
**Tagging** (feeds Breakdown Summaries and Element Reports), **Layers** (separate notes
by production meeting/department), **Cloud Sync** (iCloud, Dropbox, OneDrive, Google
Drive), **Page Manager** (insert facing pages, set plans, photos, diagrams), **Playback**
(scripts read aloud in "natural voices" for rehearsal/line learning), **Auto Highlight**
(characters, dialogue, scene headings, action, instantly). The App Store description
adds Apple Pencil drawing annotations explicitly. **No feature on either source is
marked iPhone-only or iPad-only** — this is a genuine contrast with Final Draft Go and
Scrivener above: Scriptation markets itself as functionally identical across iPhone,
iPad and Mac, "emphasiz[ing] iPad throughout visuals" but naming no feature gate.

### Frame.io mobile (review)

**Source:** the Frame.io App Store listing, fetched via the iTunes Search API,
`apps.apple.com/us/app/frame-io/id1056295002`. First-party, full description read.
Opens: **"Supercharge your mobile workflow with the Frame.io experience on the smaller
screen... Built natively in Swift, the Frame.io iOS and iPadOS apps allow you to bring
the Frame.io experience with you anywhere."** Named, in the order the description
gives them:
- **Search** — "Search comes to the Frame.io iPhone and iPad apps for the first time"
  (phrased as a feature that ARRIVED on mobile after being desktop-only, though the
  desktop-only period itself is not dated in this text).
- **Metadata editing in the player** — "Group, tag, and sort assets by out-of-the-box
  and custom metadata. Edit those fields right in the player — like Status or Rating,
  when you need to quickly approve on-the-go" — a genuine on-phone EDIT of structured
  metadata, not just viewing.
- **Review gestures** — "Pinch-and-zoom videos and images up to 400%... Navigate
  quickly between assets by swiping left or right. Control your playback speed and
  resolution, and double-tap to skip backwards and forwards."
- **Commenting** — "Leave anchored comments, include links and attachments... draw
  annotations using the new full-screen experience."
- **Building a Share** — "Curate and send professional-looking shares from your
  iPhone or iPad. All the settings and controls are right there at your fingertips —
  title, description, appearance, visibility" — this is a metadata-plus-preview
  authoring flow on the phone, directly analogous to this studio's own Packaging
  surface.
- **View customization** — List/Grid, thumbnail size, aspect ratio, reorderable
  visible fields (Status, Rating), sortable by field.
- **File/folder management** — explicitly compared to desktop: **"Manage files and
  folders as easily as using Frame.io on your desktop. Rename, move, copy, export, and
  delete files and folders, modify files in bulk, or navigate through all your assets
  with full folder path support."** — Frame.io's own claim is FEATURE PARITY for file
  management specifically, a contrast with every other product in this file, which
  each name at least one thing mobile drops.
No feature in this description is called out as desktop-only or missing on mobile —
the description's own framing is additive ("for the first time," "now") rather than
subtractive.

### Descript mobile

**No native mobile app exists, and Descript says so itself, in exact words.**
help.descript.com's own system-requirements page (fetched directly, then re-fetched
for verbatim text) states: **"Descript is not officially supported on mobile browsers
or tablet devices like Chromebooks or iPads. You may be able to preview playback, but
editing and account features are not supported."** The recommended alternative,
verbatim: "use the Descript for Web or download the desktop app." A distinct,
third-party-named "AI Video Maker with Descript" app exists in the App Store (iTunes
Search API, publisher "RAVEN FLIGHT SERVICES, MB") but its publisher does not match
Descript's own company name — **not verified as Descript's own app, likely an
unrelated or unofficial product trading on the name; excluded from this evidence as
unconfirmed first-party**. Descript's help-center index (`help.descript.com/llms.txt`,
a plain article list Descript itself publishes) has exactly one entry mentioning
mobile at all — the system-requirements page above — confirming this is a real,
deliberate product decision stated once, not an oversight this pass failed to find
elsewhere.

---

## Q5 — Email and landing-page tools on a phone

All checked 2026-09-25.

### Mailchimp mobile app

**Source:** mailchimp.com/features/mailchimp-mobile/ (redirected from
mobile.mailchimpapp.com, first-party, fetched directly).

**A campaign CAN be written, edited and (implicitly) continued on the phone, and the
page frames this as a selling point, not a limitation:** exact quote — **"cross-device
compatibility allows you to start or edit a campaign from your mobile device and save
the progress in your Mailchimp account."** Features named, in the order given: contact
management/organization, a business-card scanner for adding contacts, email creation
and sending, "mobile landing page creation," campaign performance tracking, "resend to
non-openers," sales/audience-activity push notifications, abandoned-cart emails.
**No feature on this page is called out as web/desktop-only** — the page's own framing
is exclusively additive (what the app adds to a desktop-centric workflow), which is
itself a finding: unlike Squarespace (below), Mailchimp's own marketing page does not
volunteer a boundary. **Preview specifically is not mentioned either way — not found**
(see Not found).

### Klaviyo mobile

**No marketer-facing native app found — a genuine negative result.** The iTunes
Search API (`term=klaviyo`, 5 results) returned exactly one Klaviyo-published app,
**"Klaviyo - K:LDN"** (publisher: Klaviyo, Inc.) — its own App Store description says
what it actually is: **"Download Klaviyo's k:LDN app to access your ticket, register
for tracks, network with fellow attendees, and book demos."** This is Klaviyo's
CONFERENCE app (k:LDN is a named Klaviyo event), not a dashboard app for building or
editing email/SMS campaigns. No other Klaviyo app exists in the search results. This
pass could not reach a first-party Klaviyo help page stating outright "Klaviyo has no
mobile app" (repeated Bing-proxy searches for `help.klaviyo.com` + "mobile" returned
unrelated generic dictionary results for the word "help" rather than Klaviyo content —
a search-tooling failure, not confirmation either way) — **marked: probable absence
(no app found in an authoritative app-store index), not a first-party statement of
absence. See Not found.**

### Squarespace mobile app and mobile browser editing

**Source:** support.squarespace.com's own help articles, found via its search
endpoint (`support.squarespace.com/hc/en-us/search?query=...`) and fetched directly —
first-party, exact quotes below. Two DIFFERENT surfaces are documented separately,
which is itself worth noting: the Squarespace APP (native iOS/Android) and editing a
site in a MOBILE BROWSER are treated as distinct, each with its own article.

**The Squarespace app — what CAN be edited** (article "Edit your site with the
Squarespace app," exact wording): add a new blog post, add a new product to the
store, create a store discount, create an invoice, create Pay Links, start an
in-person sales transaction, upload images to the Asset Library, edit existing
blocks/sections/headers, edit line/text/image blocks in the mobile blog editor,
billing settings ("iOS only" — a genuine iOS/Android split within the app itself),
and Email Campaigns sender details/mailing lists/blast campaigns.

**The Squarespace app — what CANNOT be done, in the app's own words:** **"It's not
possible to add or rearrange blocks on pages in the app"** — existing blocks can be
EDITED on the phone, but the page's own structure/layout cannot be built or
reorganized there. Acuity Scheduling management is also excluded (routed to a
separate mobile admin app or a computer instead). Managing Email Campaigns
AUTOMATIONS (as opposed to one-off blast campaigns) is excluded. The article's own
closing guidance, quoted exactly: **"For actions that you can't make in the app, use
the full version of Squarespace on a computer."** — a plain, first-party "computer
required" phrasing (see Q6 below).

**Mobile BROWSER editing** (a separate article, "Editing your site on mobile
devices") exists and was found by URL but returned no fetchable body this pass either
directly or via the reader proxy (both attempts returned no article content) —
**marked: not found**, the article's title alone ("limitations of mobile editing")
was reported by the search index summary, not independently confirmed with a direct
quote.

### Webflow

**Source:** university.webflow.com's own course "Webflow for Content editors"
(`courses/edit-content-in-webflow`), fetched directly. States learners will "Edit
text, images, and links directly on the canvas or in the CMS" — no device
requirement, no phone/tablet mention either way found on this page or on
support.webflow.com (its search endpoint 404'd on every URL pattern tried this pass).
**Marked: not found** for an explicit first-party statement about mobile/phone
support for either the Designer (the visual site-building tool, canvas-based — a
canvas-based visual builder is inherently unlikely to target a phone screen, but this
is an inference, not a sourced claim) or the Editor (the lighter, content-only mode
named above). See Not found.

### Framer

**Source:** framer.com/downloads/ (first-party, fetched directly).
**No native mobile app; desktop positioned as the primary/best experience, in
Framer's own words:** the download page's heading is **"Download Framer for Mac and
Windows"** and its own subtext is **"Get the desktop app for the ultimate Framer
experience."** Only Mac and Windows are listed as downloadable platforms — no iOS,
Android, phone or tablet app is offered or mentioned. (Framer's canvas-based visual
editor is presumably still reachable through a mobile WEB browser at framer.com,
since the desktop "app" is understood industry-wide to be an Electron-style wrapper
around the same web editor, but this pass found no first-party page stating that
outright, so it is not asserted here — see Not found.)

### Canva mobile

**Source:** iTunes Search API description for the Canva app (fetched via `curl`,
first-party App Store copy), 2026-09-25. Canva's own marketing frames the mobile app
as close to full-featured, not a stripped companion: **"Canva is your all-in-one
creative platform for stunning graphic design, photo editing, and video creation...
Canva empowers everyone to design like a professional."** Named capabilities, in the
order given: AI video generation (Veo 3, "generates incredible videos with sound from
simple text prompts"), a full photo editor (background eraser, filters, lighting/
contrast, collage maker), a video editor (captions, slow motion, Beat Sync to music,
and explicitly **"optimize content for mobile viewing"** as a named feature of the
mobile app itself), presentations/slideshows built from templates, data
visualization, and interactive worksheets. **No feature in this description is
flagged as desktop-only** — Canva's own claim is broad capability parity on the
phone, a real contrast with Framer, Descript, Celtx, and StudioBinder above, all of
which either have no native app or explicitly wall off editing to desktop/web.

---

## Q6 — Products that say plainly a feature is computer-only, exact phrasings collected

Gathered from the sources above, all first-party, all exact quotes (not paraphrased),
with the product and where the words appear:

1. **YouTube (support.google.com/youtube/answer/72431, both the iOS and Android
   tabs, identical wording on each):** **"Custom Shorts thumbnails are currently only
   available to add in YouTube Studio on a computer."** — appears verbatim on both the
   iPhone & iPad tab and the Android tab of the same help page, so the same sentence
   is shown to both mobile platforms' users.
2. **Squarespace (support.squarespace.com, "Edit your site with the Squarespace
   app"):** **"For actions that you can't make in the app, use the full version of
   Squarespace on a computer."** — a generic catch-all phrasing (not naming every
   excluded action individually in the sentence itself), paired with a specific
   named example earlier in the same article: **"It's not possible to add or
   rearrange blocks on pages in the app."**
3. **Descript (help.descript.com, system requirements page):** **"Descript is not
   officially supported on mobile browsers or tablet devices like Chromebooks or
   iPads. You may be able to preview playback, but editing and account features are
   not supported."** — the strongest, most explicit of all phrasings found this pass:
   names the exact device CLASS (mobile browsers, tablets), names two specific tablet
   examples (Chromebooks, iPads), and separates what partially works (preview
   playback) from what doesn't (editing, account features).
4. **Framer (framer.com/downloads/):** not a prohibition sentence but a values-laden
   comparison — **"Get the desktop app for the ultimate Framer experience"** — desktop
   is named as the SUPERIOR experience rather than mobile being named as unsupported;
   a softer rhetorical form of the same message, worth keeping distinct from the
   other three, which state a hard boundary.
5. **Literature & Latte / Scrivener for iOS (scrivener.tenderapp.com kb, "Will All
   Desktop Features Be Added to Scrivener for iOS?"):** **"there are no current plans
   to bring features such as Scrivenings, collections, keywords, snapshots or custom
   meta-data (to name but a few) to the iOS version"** — phrased as a roadmap
   statement ("no current plans"), softer than "not available" but functionally the
   same message, and unusual among this list for being an FAQ ANSWER (a question the
   product anticipated users would ask) rather than inline UI copy or a feature
   article.

**Pattern across all five:** every one of these is prose in a help article, not a
disabled/greyed-out control WITH explanatory microcopy attached to it in the UI
itself — this pass found first-party WORDS saying a feature is computer-only in every
case, but in no case did it confirm (with a screenshot or a UI-string quote) what the
app itself displays AT THE POINT the phone user reaches for the missing feature (e.g.,
a disabled button's tooltip, an inline banner). That distinction — help-article prose
vs. in-app microcopy at the point of need — is itself worth flagging back to the
build pass this evidence feeds, since Katib Studio's own affordance for a
phone-unavailable feature would presumably be the in-app kind, which none of these
five sources actually shows.

---

## Not found

- **Final Draft Go — Beat Board / Index Cards / Alternate Dialogue / real-time
  collaboration on mobile.** No source states outright "not available on mobile."
  Absence is inferred from a completeness check (App Store description, product page,
  and all 30 titles in the kb.finaldraft.com "FD Go Mobile" section — none mentions
  any of these four). Searches tried: WebSearch (before budget ran out) for each term
  plus "Final Draft Go"; the full kb section listing itself as a completeness check.
- **Final Draft Go — iPad header/footer editing steps.** Only the iPhone version of
  this kb article was fetched; the iPad-specific one (if it differs) was not reached
  this pass.
- **Final Draft Go — the exact swipe gesture** for "In Final Draft Go, can I swipe to
  switch between elements?" The article's existence (title) is confirmed; its body
  text was not fetched.
- **Scrivener for iOS — the exact touch mechanism for editing Inspector metadata**
  (synopsis, label, status) on a phone: tap targets, whether a sheet/popover opens or
  the field is inline. Confirmed these ARE editable on iOS (App Store description);
  the UI shape is not confirmed. Searches tried: several Bing-proxy queries combining
  "Scrivener," "iOS," "Inspector," which returned an apparently cached, query-
  independent set of generic Scrivener results rather than being honored (see Method
  note) — a tooling failure on this pass's part.
- **A complete first-party Scrivener-for-iOS manual/PDF** (as opposed to the
  individual kb.tenderapp.com articles, which are thorough but scattered): not
  located. The kb section itself (14 articles, fully enumerated) may simply BE the
  whole of Literature & Latte's iOS documentation rather than a single manual
  existing elsewhere — not confirmed either way.
- **YouTube Studio app — the fields behind "Show more"** in the upload/edit-details
  flow (tags, language, license, category, comments/ratings settings, etc., by
  analogy with the desktop Details tab, but not directly confirmed for the phone
  screen specifically).
- **YouTube Studio app — whether a live search/results-style preview pane appears
  anywhere in the phone editing flow.** Not confirmed present; not confirmed absent
  either (the fetched text is instructions, which would not necessarily describe a
  passive UI element like a preview pane even if one exists). This matches the
  existing open gap already flagged in the corpus's own
  `packaging-metadata-editor-preview.md` for the DESKTOP flow.
- **StudioBinder's dedicated support center** (support.studiobinder.com): renders via
  JavaScript; a plain fetch returned only the placeholder text "Hustle," and the
  `r.jina.ai` reader proxy returned an HTTP 422 for it. Its mobile-specific articles,
  if any, were not enumerated.
- **Celtx — any first-party statement about mobile/tablet use at all.** celtx.com's
  homepage does not mention it; no native app exists in the iTunes Search API results
  (6 results for "celtx," none named Celtx); a dedicated Celtx help/support domain
  was not located this pass (searches for "celtx.com help mobile" via the Bing proxy
  did not surface one).
- **Klaviyo — a first-party statement that no mobile app exists**, as opposed to this
  pass's own inference from an app-store search returning only Klaviyo's conference
  app. Repeated Bing-proxy searches for `help.klaviyo.com` combined with "mobile"
  returned generic dictionary definitions of the word "help" instead of Klaviyo
  content — likely Bing over-indexing the common word "help" in the query; not
  retried with different phrasing due to time.
- **Squarespace — the body of "Editing your site on mobile devices"** (the mobile-
  BROWSER-specific article, distinct from the app article that WAS fetched). Its
  title and one-line index summary ("limitations of mobile editing... recommends
  using the Squarespace app") were found via the site's own search results; the
  article's own body did not return through either a direct fetch or the reader
  proxy (both calls returned no article content, only navigation chrome).
- **Webflow — any first-party statement about phone/mobile support** for either the
  Designer (visual canvas builder) or the Editor (content-only mode). Searches tried:
  three different Bing-proxy queries (each returned marketing/homepage results, no
  support article); support.webflow.com's own search endpoint 404'd on every URL
  pattern tried (`?query=...` with three different query strings); a specific
  University lesson ("Webflow for Content editors") was fetched and does not mention
  device requirements either way.
- **Framer — whether editing works in a mobile WEB browser** (as opposed to the
  native desktop app, which is confirmed Mac/Windows-only). Plausible by general
  knowledge of how such apps are built (a web app wrapped for desktop implies a web
  version exists) but not stated by any first-party page reached this pass — not
  asserted in the write-up above for exactly this reason.
- **Mailchimp mobile app — whether a campaign can be PREVIEWED on the phone**
  specifically (as the question asks). The page confirms starting/editing/saving a
  campaign on mobile; preview is not mentioned either way.

## Found along the way

- **A reliable technique for support.google.com's tabbed Computer/Android/iPhone&iPad
  help pages**: appending `?co=GENIE.Platform%3DiOS&hl=en` (or `Android`) to the URL
  returns that tab's content as plain server-rendered text, no JS execution or reader
  proxy needed — useful for any future pass that needs Google's own per-platform
  wording (this pass used it for YouTube; the same pattern likely applies across all
  of Google's consumer help properties, since they share the same Zendesk-like
  platform-tab system).
- **The iTunes Search API** (`itunes.apple.com/search?term=...&entity=software`, a
  plain JSON endpoint, fetchable via `curl`) is a fast, reliable, first-party way to
  (a) get a product's own App Store description verbatim without JS rendering
  issues, and (b) confirm whether a native app exists AT ALL for a product — a real
  negative result (StudioBinder, Celtx, and a marketer-facing Klaviyo app all came
  back with zero matching results) is as informative as a positive one for a pass
  about what's kept/dropped on a phone.
- **Of the five Q4 planning/review tools, two (StudioBinder, Celtx) have no native
  app whatsoever** (web-only), two (Scriptation, Frame.io) ship full native apps with
  no stated feature gate versus desktop, and one (Descript) explicitly refuses mobile
  browsers/tablets altogether. This is a wider spread than the question implied — not
  a uniform "planning tools are phone-first" story.
- **Final Draft's own documentation habit of writing separate iPhone and iPad
  articles for the identical feature** (Scene Heading, Text formatting, Spellcheck,
  Getting Started all have distinct "(iPhone)" and "(iPad)" kb articles) is itself a
  structural signal: the product's own writers judged the two screens different
  enough to need separate walkthroughs, independent of any specific feature gap.
- **Frame.io's App Store description is unusual among everything checked this pass
  for claiming explicit FEATURE PARITY with desktop** for file/folder management
  ("Manage files and folders as easily as using Frame.io on your desktop") — every
  other product in Q1/Q2/Q4/Q5 either has no app, refuses mobile outright, or is
  silent on the comparison; Frame.io is the one case that states equivalence
  positively rather than leaving it unstated.
- **A method caveat, for whoever reuses this evidence**: several Bing-proxy searches
  this pass returned what appeared to be a stale/cached, query-INDEPENDENT result set
  (the same 10 generic Scrivener links regardless of query wording; the same 10
  dictionary "help" definitions regardless of the Klaviyo query wording). This looks
  like the proxy or Bing serving a cached/fallback page rather than actually running
  the query in those specific cases — flagged so a future pass does not trust a
  Bing-proxy "no results" as a true negative without a second, differently-worded
  attempt.

---
