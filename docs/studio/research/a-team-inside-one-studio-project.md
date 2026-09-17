# How professional studio software lets a team into one project

**Provenance:** Claude Sonnet 5 · subagent · 2026-09-17

**Index summary:** At least seven structural answers exist, not one: cloud clones, shared-storage
lock files, a server-authoritative last-write-wins canvas, branch/merge with no files at all,
and a host-only mode where nothing leaves the machine — plus two makers who built real-time
collaboration and later cut it.

_Method note: `docs/studio/research/INDEX.md` and the five named files (handing-work-to-a-
second-person, local-first-and-the-second-person, holding-someone-elses-unpublished-work, the
cloud-handoff recommendation, and film-post-production-turnover-packages) were read in full
first; all five cover a second person reading or commenting on finished work, none cover a team
working inside one live project, so this pass treats the question as genuinely open rather than
narrowing it. Roughly two dozen web searches and about as many direct page fetches ran across
eight tool families (video editing/finishing, audio/music production, design/layout,
animation/3D, game engines, code editors/IDEs, music notation, plus CAD as a ninth found along
the way) — an exact count was not kept and this figure is approximate, stated so as not to
imply false precision. Every `helpx.adobe.com`
URL touched this pass — across Premiere Team Projects, Premiere Productions, InDesign and
InCopy — returned HTTP 403 to direct fetch; no Adobe first-party documentation page could be
read, only trade press, training vendors and Adobe's own blog (which is a different subdomain
and did work). Two fetched PDFs (Avid's shared-storage guide, an InCopy workflow PDF) returned
as unparseable binary to the fetch tool and could not be transcribed despite being reached.
`jetbrains.com`'s current Code With Me page redirected to a marketplace listing; its
version-pinned 2025.3 help page substituted successfully. `ableton.com`'s help centre also
returned 403. Every other fetch attempted is marked against its finding below._

## 1. Video editing and finishing — three different answers, same trade

Three tools, three different units of sharing, checked against their own pages.

**Adobe Premiere Pro Team Projects — the whole project lives on a server, everyone gets a
private clone.** Adobe's own page: "A Team Project is a multi-user, multi-application
alternative to application-specific project files such as a prproj. or aep. file." The data
"is securely hosted in the cloud." Opening it does not open a shared file — it clones one:
"the service automatically makes a 'clone' of the project for the user and opens it in a
private session." Two people can be inside the same sequence at once; conflicts are caught on
save, not on open: "The Team Projects service examines your private view of the project,
verifies that there are no conflicts with work others have shared, and pushes your changes to
the service as a new version." History is kept as a ledger, not a single mutable file:
"Versions are a permanent and easy way to maintain the history of a Team Project." Access
needs a named seat on a business plan — "Creative Cloud for enterprise and Creative Cloud for
teams customers," explicitly "not available for individual Creative Cloud memberships," and
"you cannot access the service with serialized deployments." Sources:
[helpx.adobe.com, about Team Projects](https://helpx.adobe.com/premiere/desktop/collaborate-with-others/collaborate-using-team-projects/about-team-projects.html)
(fetch blocked, 403 — cited via the search index's own extract),
[blog.adobe.com, 2016-11-02](https://blog.adobe.com/en/publish/2016/11/02/team-projects-beta-collaborative-video-editing-made-simple)
(fetched directly). Checked 2026-09-17. Verdict: confirmed first-hand (blog.adobe.com fetched
directly; the helpx page could not be fetched and is search-summary only for its specific
wording).

**Adobe Premiere Pro Productions — the opposite answer: a shared folder on a NAS, one project
file locked at a time, no cloning.** Productions needs no cloud service at all, only a network
share: "Productions will only use SMB to connect to the central storage NAS." The unit that
locks is a single project file inside the Production, not the whole thing: "When a Project is
opened in Premiere Pro Productions, it will lock to prevent other editors from making changes,"
while "colleagues can still access your project and copy content from it, but they can't make
changes until you've completed your edit." This is a parallel-sections model, not a
same-timeline model: "Productions are designed for large projects where teams work on separate
sections in parallel, as opposed to Team Projects which allow simultaneous editing on the same
timeline." No named-seat business plan is required — it runs on ordinary Premiere Pro over a
file share. Source:
[helpx.adobe.com, Productions shared-storage guidelines](https://helpx.adobe.com/premiere/desktop/collaborate-with-others/collaborate-using-productions/general-best-practices-for-using-productions-on-shared-storage.html)
(fetch blocked, 403 — cited via the search index's own extract). Checked 2026-09-17. Verdict:
search summary only (helpx pages returned 403 to direct fetch every time this pass tried).

**Avid Media Composer bin locking — the oldest answer, a lock file sitting next to the data
file on shared storage.** The unit of sharing is the bin (roughly: a folder of clips and
sequences), not the project. A bin opened by one editor is writable only to them; everyone else
sees it read-only, per ELEMENTS' technical write-up (a storage vendor's own support article,
not Avid's): "Bin Locking functionality is achieved by using two additional files in the
project folder that have the same name as the bin they are related to. The lock file can be
opened in any text editor and carries the user's computer name with write permissions, and
deleting the .lck file will unlock the bin." This needs real shared storage (Avid NEXIS or,
until 2026.8 closed the workaround, third-party storage emulating it) and a specific license
tier — bin locking is a feature of "Media Composer Ultimate, Enterprise, and Media Composer
with a perpetual license," while the entry-level "Media Composer First" and the plain
subscription plan do not carry it. In 2026.8 Avid closed the unsupported route that let
third-party NAS vendors (EditShare, Facilis, LucidLink, OWC Jellyfish) emulate NEXIS for bin
locking, pushing shops that want the feature toward Media Composer Enterprise specifically —
reported across the trade press the same week (KeyCode Media, ProVideo Coalition, RedShark
News, DIGITAL PRODUCTION, Videoguys), not confirmed against an Avid first-party changelog this
pass. Sources: [ELEMENTS, Bin Locking Overview](https://elements.tv/blog/bin-locking-overview-and-troubleshooting-in-avid-media-composer/),
[keycodemedia.com](https://www.keycodemedia.com/avid-media-composer-2026-8-the-big-bin-locking-change/).
Checked 2026-09-17. Verdict: search summary only (Avid's own PDF,
[resources.avid.com/SupportFiles/attach/SharedStorageBP.pdf](https://resources.avid.com/SupportFiles/attach/SharedStorageBP.pdf),
was fetched but returned as unparseable binary to this pass's fetch tool, so its exact wording
is not confirmed even though the file was reached).

**DaVinci Resolve collaboration — a real multi-user database, not a shared file at all.**
Resolve's own product page: "Multiple people can work on the same timeline!" and describes
per-item locking finer than a bin — "Individual clips are auto locked while they are being
graded so they can't be overwritten, and each colorist knows who is grading which shot" — plus
"Automatic bin and timeline locking let multiple people work without overwriting each others
work," with locked items shown "read only" to everyone but the current holder. Saves are
continuous and shared, not a file a person keeps: "Live Save Changes Automatically" lets
"multiple users to constantly save small and incremental changes to the project's database
while working in real time." A person does not silently inherit someone else's change: "When
changes are made, you can see and accept them in the viewer, changes are only applied when you
accept updates" — an explicit accept step sits between another person's edit and your own view
of the timeline. There is a named comparison tool for exactly the moment two versions diverged:
"Visual Timeline Comparison... lets you visually see the differences between two versions of a
timeline." Access is a free identity — "Creating your Blackmagic Cloud ID is easy and there's
no charge!" — but the collaboration feature itself requires the paid Studio edition ($295,
one-time) or a self-hosted PostgreSQL server if not using Blackmagic Cloud. Source:
[blackmagicdesign.com/products/davinciresolve/collaboration](https://www.blackmagicdesign.com/products/davinciresolve/collaboration)
(fetched directly). Checked 2026-09-17. Verdict: confirmed first-hand.

**Final Cut Pro — no simultaneous multi-user model at all; the vendor's own answer is
sequencing, not locking.** Apple ships no server and no lock file. The documented pattern
across secondary sources (Frame.io's own workflow guide, Larry Jordan, macProVideo) is that "if
you're working from shared storage in a facility, you can't open a library if someone else has
it open" — the operating system's own file-lock on the library package is the only mechanism,
which is coarser than Avid's per-bin lock or Resolve's per-clip lock. The vendor-endorsed
pattern is handoff, not concurrency: editors on a shared volume keep their own local libraries
for cache and render files while pointing at one shared media folder, and pass a library or an
XML back and forth rather than being inside it together. A third-party product, PostLab, exists
specifically to add cloud sync and event-level locking Final Cut itself does not have. Source:
[Frame.io workflow guide, FCPX](https://workflow.frame.io/guide/collaborative-editing-fcpx);
[alex4d.com on PostLab's added event locking](https://alex4d.com/notes/item/coming-soon-from-postlab-final-cut-pro-event-locking-for-collaboration).
Checked 2026-09-17. Verdict: search summary only — no Apple first-party page on multi-editor
collaboration was located this pass; Apple's own Final Cut Pro User Guide does not appear to
document a collaboration model, which is itself the finding (its absence, not a claim from it).

**What varies across all five, side by side.**

| | Unit that locks | Where the project lives while shared | Needs a paid tier for the feature itself | Presence / who's-doing-what |
|---|---|---|---|---|
| Premiere Team Projects | a sequence, inside a cloned view | Adobe's cloud | Creative Cloud for teams/enterprise, named seats | version history only, no live cursor found |
| Premiere Productions | one project file | a shared SMB folder the studio owns | no — ordinary Premiere Pro | none — a lock is the only signal |
| Avid bin locking | a bin | shared storage (Avid NEXIS or licensed equivalent) | yes — Ultimate/Enterprise/perpetual only | a `.lck` file names the computer holding it |
| DaVinci Resolve | a clip, a bin, or a timeline | Blackmagic Cloud or a PostgreSQL server the studio runs | yes — Resolve Studio, $295 one-time | "each colorist knows who is grading which shot" |
| Final Cut Pro | the whole library (OS file lock) | wherever the library file sits | no — but no real feature either | none — a locked library simply will not open |

## 2. Audio and music production — a hosted-project answer, a browser answer, and mostly no answer

**Avid Pro Tools Cloud Collaboration — the same shape as Premiere Team Projects: a new file
format that lives in the cloud, not the session file.** A collaborator cannot join a plain
session: "You cannot collaborate online from within a Session." A Project is a converted
session — "very similar to a Session... but the key difference is a Project lives in the cloud"
— kept locally only as a cache (Mac: `<user>/Documents/Pro Tools/`), with the cloud copy as the
real one. The stated cap is small and named exactly: "you can work with up to two other
collaborators on any Project at the same time," though people can be swapped in and out.
Whether two people can touch the same track at the same moment is not stated on any page this
pass reached; what is documented is a repair tool for after the fact — "the Abandon Changes
command, which is undoable," to revert a track back to the cloud's version, plus manual
A/B by duplicating tracks — which reads as a project that resolves conflicts by letting you
throw a change away, not by preventing it. Ownership, not editing rights, is the visible
distinction in the UI: "a dark icon with users overlaid" marks a project you are a guest on,
"purple highlighting" marks one you own. Storage is tiered and priced directly: free carries
"3 Projects" and "500MB of storage"; $9.99/month buys "5 Projects" and "20GB"; $24.99/month buys
"10 Projects" and "60GB." An Avid account is required; whether a paid Pro Tools tier is also
required beyond the free "Pro Tools First" was not confirmed this pass. Sources:
[soundonsound.com, Part 1](https://www.soundonsound.com/techniques/part-1-cloud-collaboration-pro-tools-125),
[production-expert.com](https://www.production-expert.com/home-page/2016/3/28/pro-tools-125-cloud-collaboration-all-you-need-to-know)
(both fetched directly; Avid's own `kb.avid.com` FAQ page was reached but rendered as an empty
question list with no answers, so the trade press is the best source this pass could get to).
Checked 2026-09-17. Verdict: search summary only for the exact current mechanics (the two
sources fetched are 2016-era trade coverage of the feature's launch; Avid's own current FAQ page
could not be read).

**BandLab — the browser answer, and the only one this pass found with true simultaneous
same-track editing without a converted file format.** Because the whole app is already
browser-hosted, there is no local-file/cloud-file distinction to design around. Its own blog:
"you can be laying down a beat at the very same time as another collaborator recording their
instrument, all in real-time!" and every change "is instantly visible on-screen to all
participants." A ceiling is named for the wider unit: "the maximum limit of collaborators
working on a single project is 50" (a figure from a third-party guide, not BandLab's own page,
so treated as search-summary only). Entry is by invitation and acceptance inside the product:
a collaborator "receive[s] a notification and, once they accept, can open the project in their
own Mix Editor" — no external link, no reduced role; an invited collaborator gets the same
editing surface as the owner. A second, separate mechanism, forking, is the opposite of shared
editing: it copies the whole project to a new owner, who edits independently, and "any music
published from your 'forked' song will always be attributed to the original song" — attribution
survives even though the two copies never touch again. Source:
[blog.bandlab.com, forking and collaboration](https://blog.bandlab.com/forking-and-collaboration-on-bandlab-explained/)
(fetched directly). Checked 2026-09-17. Verdict: confirmed first-hand for the quoted claims; the
50-collaborator cap and BandLab's pricing are search-summary only (not reached on a BandLab
first-party page this pass).

**Ableton Live, and most desktop DAWs by the same pattern — no built-in multi-user project at
all.** Ableton's own help centre publishes "Best Practices for Collaborating Remotely" rather
than a collaboration feature — the existence of that title, and not a feature page, is itself
the finding. Live 12.4 added **Link Audio**, which is not project collaboration: it streams
audio between machines on the same network so people can hear each other while playing, but,
per the trade coverage of the release, "your collaborator can't tweak MIDI or take over
automation in your Live session from another device." The vendor's own guidance for the actual
file is a lock-by-convention rule, not a software lock: "when syncing a single Live Project
across multiple systems, it is important to only open it from one system at a time" — nothing
stops a second person from opening it anyway; the studio's discipline is the only safeguard.
The gap is filled entirely by third parties. Splice's own version-control layer treats a save
as the unit: "when a collaborator makes changes and saves, the new file and version are
uploaded to the project, and only the session file and any new samples are downloaded," each
save gets "a unique number" so an earlier state can be recalled — a check-in/check-out model
layered onto a tool that has no concept of "online" at all. Sources:
[help.ableton.com, Best Practices for Collaborating Remotely](https://help.ableton.com/hc/en-us/articles/360012680119-Best-Practices-for-Collaborating-Remotely)
(fetch blocked, 403 — title and existence confirmed via the search index only),
[djtechtools.com on Splice](https://djtechtools.com/2013/10/09/splice-ableton-backup-management-and-collaboration-in-the-cloud/).
Checked 2026-09-17. Verdict: search summary only (Ableton's help page could not be fetched
directly, so its exact wording is not confirmed, only its existence and title; the Splice
description is a 2013 third-party writeup of a since-evolved product, not confirmed current).

**And that Splice layer is itself gone — the maker's own words on why are on record.** Splice
shut the whole "Studio" collaboration feature down in stages through 2023, and its CEO's own
blog post is a first-party, named admission of failure rather than a quiet removal: "we haven't
been able to provide the quality of experience of which we can be proud," and, more pointedly,
"keeping it functional has actually slowed us down from delivering more value, faster." The post
also states the feature had already been abandoned in spirit years before it was removed in
fact — Studio "hasn't been a focus for us since 2017," six years before the shutdown — and names
where the company's effort went instead: "our Sounds product and new, better search and
AI-based exploration tools," plus "our growing rent-to-own Gear marketplace." **This is the one
direct, on-the-record maker statement in this whole pass that a real-time-adjacent collaboration
feature was cut, not merely superseded by a newer version, and it is worth weighing against
every "yes, this works" claim in the rest of this file**: a company that helped popularise DAW
collaboration is also the one company here saying, in public, that it could not sustain the
quality bar the feature needed. Source:
[splice.com/blog, "Our journey to make Splice better"](https://splice.com/blog/studio-shutdown/)
(fetched directly). Checked 2026-09-17. Verdict: confirmed first-hand.

**What varies across the three, side by side.**

| | Unit that is "the project" while shared | Same-track simultaneous edit | Needs a converted/new file format | Cost of the feature itself |
|---|---|---|---|---|
| Pro Tools Cloud Collaboration | a Project (converted from a Session), cloud-resident | not documented; conflicts are undone after the fact | yes — Session → Project | free tier exists; paid tiers named at $9.99–$24.99/month for storage |
| BandLab | the project, browser-native | yes, confirmed in the vendor's own words | no — there is only one format | not confirmed this pass (no BandLab pricing page reached) |
| Ableton Live (+ Splice) | the `.als` file, unchanged | no — one-open-at-a-time by convention only | no, but a third-party save-and-sync layer is added on top | Ableton: none built in; Splice: a separate subscription, not priced this pass |

## 3. Design and layout — a live canvas server, and a role split old enough to predate the web

**Figma — the file lives on Figma's servers as the single copy, and "the same object" is the
unit that can collide.** Figma's own engineering blog states the architecture plainly: "a
client/server architecture where Figma clients are web pages that talk with a cluster of
servers over WebSockets." There is no ambiguity about where the project lives — it is not
synced copies, it is one server-held document every client renders. Two people changing
different properties of the same shape never conflict — Figma's own worked example is a text
field: "If the text value is B and someone changes it to AB at the same time as someone else
changes it to BC, the end result will be either AB or BC but never ABC" — a plain statement that
the tool does not attempt to merge two people's keystrokes into one string; it picks one and
discards the other. Offline is a first-class state, not an error: "Figma lets you go offline for
an arbitrary amount of time and continue editing. When you come back online, the client
downloads a fresh copy of the document, reapplies any offline edits on top of this latest
state" — which means an offline edit can still lose to someone else's if both touched the same
property, silently, the same way a live conflict does. Presence — cursors, who is where — is
explicitly a *different* system from document sync: "we only use multiplayer for syncing
changes to Figma documents. We also sync changes to a lot of other data (comments, users, teams,
projects, etc.) but that is stored in Postgres, not our multiplayer system." Who may edit at all
is a seat, not a per-file grant: a **View seat** is free and gives "view and comment access,"
with "no access to Dev Mode; basic inspection only," and moving a person off a paid seat is
immediate and total — "when a user is moved from a paid seat to a View seat, they will no
longer be able to edit files." Seats are billed whether used or not: "billed for all seats on
your plan, whether they are available (unassigned) or unavailable (assigned to a user)." Full
editing is $20/seat/month (Professional, monthly), a Dev seat $15, the cheapest paid tier
("Collab," for FigJam/Slides only) $5. Sources:
[figma.com/blog, how Figma's multiplayer technology works](https://www.figma.com/blog/how-figmas-multiplayer-technology-works/),
[help.figma.com, Manage seats in Figma](https://help.figma.com/hc/en-us/articles/360039960434-Manage-seats-in-Figma)
(both fetched directly). Checked 2026-09-17. Verdict: confirmed first-hand.

**Adobe InDesign + InCopy — the oldest working answer in this whole survey, and one built for
exactly two roles rather than for symmetry.** Unlike everything above, this is not simultaneous
editing of the same surface: a designer works the layout in InDesign while a writer works the
words in InCopy, and the product's whole design is keeping those two honest at once rather than
merging arbitrary edits. The unit that is shared is an **assignment** — "container files... for
grouping related pieces of content" — carved out of the InDesign layout and handed to InCopy.
The mechanism that stops two people from clobbering each other is a check-out lock at the level
of a single story, not the document: "Only one user at a time can check out the InCopy file for
editing," while, at the same time, "multiple InCopy or InDesign users can open the same content
file simultaneously" to read it, and "multiple InCopy users can open the same assignment file
simultaneously" when the assignment holds several separate stories. The load-bearing claim is
that the two roles do not block each other at all: "Multiple InCopy users can open spreads and
edit content from the same layout file concurrently while it's on the server, even if the
designer has it open in InDesign" — the designer moves boxes around while the writer keeps
typing inside them, and neither one is locked out by the other's session. This needs a shared
network location or Adobe's InDesign Server for the managed-file version, or, for teams without
either, the whole assignment can be zipped and "distributed via e-mail" as a package that comes
back the same way — the same file-round-trip shape the studio's own hand-off research already
names as mechanism 6. No cloud account or per-seat subscription beyond owning the two
applications was found stated anywhere this pass reached. Sources:
[a training vendor's course description, iampariah.com](https://iampariah.com/training/indesign-incopy-workflow-teams/),
a general web-search extract citing Adobe's own InCopy workflow page (title:
"How to create & use Adobe InCopy CC workflows," `helpx.adobe.com/incopy/using/using-incopy-workflow.html`).
Checked 2026-09-17. Verdict: search summary only — every `helpx.adobe.com` URL touched this
entire pass, across Premiere, Team Projects, Productions, InDesign and InCopy, returned
HTTP 403 to direct fetch; none of Adobe's own documentation could be read first-hand, and this
finding rests on trade/training sources describing it plus one PDF (`fluxconsulting.com`) that
fetched but arrived as unparseable binary. This is a real gap, not a small one — Adobe is the
single most-cited vendor in this whole file and not one Adobe page was read directly.

## 4. Animation and 3D — splitting the scene into pieces so ownership is per-piece, not per-file

**Autodesk Maya's own answer is not to share a scene, but to build it out of many scenes
referenced together — "file referencing."** Autodesk's own knowledge base: file referencing
"lets you use Maya objects and scenes in collaborative production situations where multiple
users need to work concurrently and share various scene assets in complex scenes." The named
example splits a single environment three ways: "a cityscape scene could be segmented so that
one team works on the buildings and miscellaneous street props, another on the trees and
vegetation, and another on the animated characters" — each team owns a separate file, and a
parent scene pulls all of them in by reference, un-loadable individually so a person can work on
their own segment "without affecting the work of others." Two clashes this splits away from
each other: name collisions, solved with a **namespace** per reference so "you can reference the
same object in a scene multiple times without the risk of creating object name clashes," and
accidental edits to someone else's asset from inside the file that references it, solved by
locking — "it is usually a good idea to lock assets so that other artists cannot modify them
from the parent file," either by hand or by an option named, verbatim, "Asset Unpublished... set
to Lock." Nothing here is live or server-mediated: it is plain files on shared storage, and the
"who owns what" boundary is drawn by the pipeline's own file-naming convention, not by software
enforcing a lock across a network the way Avid's `.lck` file or Resolve's PostgreSQL row does.
Source: [Autodesk Knowledge Network, File referencing workflows](https://knowledge.autodesk.com/support/maya/downloads/caas/CloudHelp/cloudhelp/2018/ENU/Maya-ManagingScenes/files/GUID-41768BF5-2AF8-44ED-958B-803D64221F88-htm.html)
and its "Artist workflow tips" companion page (fetched via the search index's own extract, not
independently re-fetched this pass). Checked 2026-09-17. Verdict: search summary only.

**Blender itself ships nothing — the real-time answer is a community add-on outside Blender's
own governance, and it says so about itself.** Blender's core has no multi-user editing feature.
The **Multi-user** add-on, distributed through the official Blender Extensions marketplace but
written and maintained by an individual ("slumber"), adds one: a "Clients / Server architecture"
whose "data-oriented replication schema replicate[s] blender data-blocks across the wire" —
syncing Blender's own internal object model live, not a file format. It is free, GPLv3, at
version 0.8.2 this pass, and needs Blender 4.5 LTS or newer. A second, better-known project,
**Mixer**, was built and open-sourced by Ubisoft's Animation Studio and then abandoned — its own
repository "has been archived... and is now read-only," with a different community (V-Sekai)
now carrying it forward. **Two things follow from an add-on, not the vendor, owning this.**
First, there is no vendor promise it keeps working release to release — a note on the add-on's
own page warns "features may be added or taken away as the app develops." Second, a major
studio (Ubisoft) built and then dropped its own answer to the same problem, which is evidence
that real-time 3D collaboration is hard enough that even a large maker did not keep funding it.
Sources: [extensions.blender.org, Multiuser](https://extensions.blender.org/add-ons/multi-user/)
(fetched directly), [cgchannel.com on Mixer 1.0](https://www.cgchannel.com/2021/05/ubisoft-open-sources-mixer/),
[Mixer's own GitHub, archived notice](https://github.com/fire/mixer). Checked 2026-09-17.
Verdict: confirmed first-hand for the Multi-user add-on's own page; the Mixer archival status is
search summary only.

## 5. Game engines — a version-control unit underneath, and an optional live layer on top that is explicitly not a replacement for it

**Unreal Engine runs two different mechanisms at once, and Epic's own documentation is explicit
that the live one does not replace the persistent one.** The persistent unit is the file, made
small on purpose. **One File Per Actor (OFPA)** exists because, before it, "modifying any Actor
in a Level required checking out the entire Level file, which locked other developers from
working on it" — the whole level was the unit that locked, the same coarse-grained problem Final
Cut Pro's library lock and (pre-2026.8) Avid's bin have. OFPA's fix: "reduces overlap between
users by saving data for instances of Actors in external files, removing the need to save the
main Level file when making changes to its Actors" — so the Actor, not the Level, is what a
version-control checkout locks. Changelist-level tooling for this is tied to one vendor:
"Changelist support is only available when using Perforce as your source control provider." On
top of that persistent, branchable history, Epic ships a separate, ephemeral, live layer:
**Multi-User Editing (MUE)**, "a separate virtual workspace that any Unreal Editor instance on
the same network can connect to," explicitly scoped as an addition, not a substitute — "it is
not a replacement for source control... it is designed to augment a standard collaboration
workflow." Level edits are instant for everyone: "All changes that you make to the contents of a
Level are synchronized immediately with all other computers in the session." Heavier assets are
not: for a material, blueprint or static mesh, "you are the only one who sees the changes take
effect in your environment immediately," and only "when you save your changes" does "the
Multi-User Editing system send[] the transaction around to all other users" — live sync for
placement, save-triggered sync for content. Two people cannot drag the same actor: whoever
starts first "ha[s] exclusive control over those Actors" and a second person's attempt is
"immediately reverted." A person sees everyone else as a body in the scene, not a name in a
list: "an avatar that represents their position and viewpoint on the scene" and "lasers that
indicate the objects highlighted by their mouse cursors." The whole layer is a local-network
feature by default (UDP port 6666) and neither its own page nor the one on OFPA states an
account, a licence tier, or a price beyond owning Unreal Engine itself. Sources:
[dev.epicgames.com, Multi-User Editing Overview](https://dev.epicgames.com/documentation/en-us/unreal-engine/multi-user-editing-overview-for-unreal-engine),
[dev.epicgames.com, One File Per Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine)
(both fetched directly). Checked 2026-09-17. Verdict: confirmed first-hand.

**Unity's own answer stays entirely inside version control, with no live layer at all.**
**Unity Version Control** (formerly Plastic SCM) treats a scene the way source control treats
any text file, with one addition made necessary because scene files are not really text to a
human: "the Unity Version Control Client comes with the 'UnityYAMLMerge' tool preconfigured,
which is used when a merge operation for a Prefab or Scene file happens," and only when that
automatic merge cannot resolve a conflict does it "fall back to the regular Unity Version
Control text merge tool" for a person to resolve by hand. Nobody is ever inside the same open
scene at the same moment; the unit of sharing is a changeset, merged after the fact, the same
shape as Git and the opposite of Resolve's or Unreal MUE's live session. It is free up to a
named ceiling — "free for up to three users with 5 GB of storage included" — with paid plans for
more of both, exact current figures not confirmed this pass. Source:
[a search-index extract of Unity's own Version Control documentation and discussion threads](https://discussions.unity.com/t/plastic-scm-pricing/911775)
(not independently fetched this pass). Checked 2026-09-17. Verdict: search summary only.

## 6. Code editors and IDEs — nothing leaves the host's machine at all, and one maker has since said so was a dead end

**Visual Studio Live Share's defining property is not co-editing, it is that the project never
leaves the host.** Microsoft's own page: "all content that is shared is kept on the host's
machine and not synchronized to the cloud or on the guest's machine," which the page itself
frames as a security property, not a limitation: "the advantage is that the entire solution is
available the moment a guest joins, and the moment a host ends a collaboration session, the
content is no longer available." This is a structurally different answer from every video, audio
and design tool above — there is no server copy, no cloud project, no clone; a guest's edits
happen live inside the host's own open files over a direct or relayed connection, and when the
host quits, the guest has nothing left, not even a cache. Two roles, named plainly: "the host is
the person who started the collaboration session and anyone that joins is a guest," and a host
can restrict a guest to read-only globally or lock specific files, with a guest able to "copy and
paste code from the editor" even under read-only. Same-file editing is real, not sequential:
"when you open the same file as another collaborator, you are instantly able to
'collaboratively edit' or 'co-edit' the file's contents," seeing "each collaborator's edits,
their cursors and selections." A guest needs no account at all to join, only the invitation link
and (for VS Code) the extension. **The maker has since said this path is over.** The same page
this pass fetched carries the notice, verbatim: "Visual Studio Live Share is in maintenance
mode, with no additional features planned." Source:
[learn.microsoft.com, Live Share features](https://learn.microsoft.com/en-us/visualstudio/liveshare/overview/features)
(fetched directly). Checked 2026-09-17. Verdict: confirmed first-hand.

**JetBrains' Code With Me is the same "the code never leaves the host" shape, with the opposite
default and a hard cap on how many people can really be inside at once.** Code stays on the
host's machine here too, moved only over an "end-to-end encrypted with TLS 1.3" channel that
tries direct, then peer-to-peer, then a relay, in that order. A guest needs nothing installed in
advance: they "click a shared link," and "the IntelliJ IDEA lightweight client application will
be downloaded at the run time" — no JetBrains account. Where Live Share defaults to full edit
rights for a guest, Code With Me defaults the other way: "this permission is default and allows
guests to have view-only access to files, terminal, and run actions," though a guest can still
copy code out of a read-only view. The concurrency ceiling is stated as a number, not a
recommendation: "active simultaneous editing is capped at 5 participants," beyond which
"IntelliJ IDEA will display a popup suggesting to wait" — a hard technical limit on how many
people can be inside a code project together, which none of the other tools in this survey state
as a fixed number. The free tier limits guest count and session length; a paid upgrade raises
both, bundled at no extra cost into an Ultimate IDE subscription. Source:
[jetbrains.com/help, Code With Me (2025.3 archived help)](https://www.jetbrains.com/help/idea/2025.3/code-with-me.html)
(fetched directly, via the version-pinned help page after the current page redirected to the
external plugin listing). Checked 2026-09-17. Verdict: confirmed first-hand.

## 7. Music notation — the same split the DAWs showed, and a name for the concurrent-edit exception

**One named product does not support the thing this question asks about, and says so by
omission rather than by feature list.** Noteflight, one of the two dominant browser notation
tools, "supports sharing and commenting but not true simultaneous editing" per third-party
comparison coverage; its own classroom workflow (Noteflight Learn, integrated with Google
Classroom) is built around a teacher distributing a score as a template that "creates a copy of
the score for every student who opens it" — the opposite of a shared project, a fan-out into
many independent copies the teacher can then track.

**Flat.io, the other, ships what this whole survey's most feature-complete answer for a
same-document, same-moment edit looks like, at the smallest possible tool (a note on a staff).**
Its own page: "multiple users can write and edit the same score simultaneously across devices,"
with "identifiable live cursors — visible in real time as your collaborators move through the
score," and, unlike Figma's seat-gated editing or Code With Me's five-guest ceiling, no stated
cap at all: "Flat has no limit on the number of collaborators on a score." Permission is a
two-value switch, "Can View" or "Can Edit," and viewing needs nothing: "no account needed to
view." A named version history exists alongside the live session, attributing every change to a
person: version history "shows exactly who contributed each change and when," and any prior
state can be restored "in one click." What was not found on Flat's own page, and is worth
stating as a gap rather than filling with a guess, is what happens at the instant two people
edit the same note — the mechanics behind "instantly visible" are not documented publicly the
way Figma's last-writer-wins rule or Unreal MUE's exclusive-drag rule are. Source:
[flat.io/collaboration](https://flat.io/collaboration) (fetched directly). Checked 2026-09-17.
Verdict: confirmed first-hand for what is stated; the conflict mechanism itself is not
confirmed this pass because Flat's own page does not state it.

## 8. Found outside the named families — CAD's answer has no files at all, and treats a workspace as a branch

**Onshape is the clearest structural break from every "unit of sharing" in this file, because
there is no file, ever, for anyone.** Every product above eventually names a file, a bin, a
scene or a session as the thing being shared. Onshape's own page states the design has none:
the platform "is entirely cloud native with no files to download, copy, or lose," and "all
design data is stored in a single, secure database in the cloud" — its own name for this is a
"single source of truth," a phrase chosen to mean literally one row of truth, not one
authoritative copy among several. The working unit is a **workspace**, described as "a pointer
to the original CAD model version where the branch originated" rather than a copy — closer to a
Git branch pointer than to a cloned project (compare Premiere Team Projects' clone-per-user
model in §1, which copies). Two people can be inside the same part at once with no lock at all:
"multiple designers can edit the same part or assembly at the same time — without file locks,
branching, or manual merges" for ordinary concurrent work, while branching itself is reserved
for deliberate what-if exploration: "the ability to branch and merge... enables designers to
take their designs in different directions... without impacting the 'official design' effort."
Merging is reviewed, not silent: Onshape "identifies all possible geometrical conflicts at the
feature level prior to merging... and will not make changes to features that have conflicts,"
showing them "highlighted in red so that they may be resolved prior to the merge operation" —
closer to Unity's YAML merge-with-fallback (§5) than to Figma's or Resolve's silent
last-writer-wins. Presence is named as a first-class feature, not an afterthought: "built-in
presence indicators that show who is active and what they're editing," with a stated practical
ceiling — "it is recommended that the number of simultaneous editors be kept at 4 or fewer," and
"you can only see 4 collaborators in a document at any given time" regardless of how many are
actually present. Access is by link with graded rights, "from view-only to full edit rights."
Pricing was not reached this pass. Sources:
[onshape.com/en/features/branch-merge-cad](https://www.onshape.com/en/features/branch-merge-cad),
[onshape.com/en/features/collaboration](https://www.onshape.com/en/features/collaboration)
(both fetched directly). Checked 2026-09-17. Verdict: confirmed first-hand for the quoted
claims; pricing and free-tier terms not confirmed this pass.

## Found along the way

**Research aimed at exactly this studio's shape already exists, unfinished.** The sibling entry
[`handing-work-to-a-second-person.md`](handing-work-to-a-second-person.md) names two current,
independent research efforts at "access control for a document several people can write to
without a central server holding the only copy" — Ink & Switch's **Keyhive** and p2panda's
access-control CRDT work — located in that pass but not transcribed. Nothing in this pass
reached them either. If a live, multi-writer feature is ever designed, that is the research
seam to open before inventing a mechanism, not after.

**Frame.io, the review-link product the sibling research already covers in depth, has a hard
cutover date this pass happened to surface.** "On June 1, 2026, remaining retail customers of
Frame.io will be migrated from Frame.io (Legacy) to Frame.io V4, and on that date, the 'Review
with Frame.io' panel will no longer work" (search-index extract of a CineD article, not
independently fetched — search summary only). That date has passed as of this pass's own
checked date; whether it actually landed is not confirmed. This is an update worth folding into
the review-link corpus, not this one, since it is about mechanism 1 (the review link) rather
than a team inside one project.

**JetBrains sells a separate, self-hosted "Code With Me Enterprise" product**, distinct from the
peer-to-peer consumer feature described in §6, aimed at organisations. Its existence was located
(a dedicated help-centre section, "Code With Me Enterprise User Guide") but its terms were not
read this pass — an open item if a hosted, organisation-run version of any live-editing feature
is ever compared.

**A number this pass did not expect to see three times: a hard cap on how many people can be
live inside one surface at once, even when the architecture does not obviously require one.**
JetBrains caps concurrent editing at 5 guests; Onshape recommends 4 simultaneous editors and
shows only 4 collaborator indicators regardless of how many are actually present; Avid's own
cloud Projects are described, verbatim, as working "with up to two other collaborators... at the
same time." Three unrelated codebases, three small numbers, none of them round in a way that
suggests a business tier rather than an engineering ceiling. Worth treating as a signal that
"how many people can usefully be in one live surface" runs into a real limit well before
anyone's pricing page does.

## Corrections kept visible

**This pass expected every mainstream tool in a category to have converged on *some* answer to
live collaboration by 2026, the way the sibling research found for hand-off links. That was
wrong for two whole families.** Noteflight, one of the two dominant browser notation tools,
plainly does not support "true simultaneous editing," full stop — its own product answer to a
second person is a workflow built around distributing copies (Noteflight Learn's per-student
template), not a shared document at all. And Blender, a tool this pass expected to have grown a
first-party answer given how central real-time viewport work already is to 3D work, ships
nothing: the only real-time mechanism is a community add-on outside Blender's own governance,
built by an individual contributor, warning on its own page that "features may be added or taken
away" — which is a materially weaker guarantee than anything a vendor's own roadmap carries.

**This pass also expected "no built-in collaboration" to mean "nobody has tried."** Splice's
Studio feature is the correction: real-time-adjacent DAW collaboration was tried, shipped, run
for roughly nine years, and shut down by its own maker with a public admission that quality
could not be sustained — not quietly deprecated, not silently replaced by a rebrand, but closed
with a named reason on the record. "No feature" and "no attempt" turned out to be two different
histories, and the difference matters for anyone weighing how hard this problem actually is.

## What could not be determined this pass

- **Every current Adobe first-party page on this topic.** All of Premiere Team Projects,
  Premiere Productions, InDesign's managed-file workflow and the InCopy assignment workflow
  returned HTTP 403 to direct fetch from `helpx.adobe.com` throughout this pass, without
  exception. What is written above for these four is reconstructed from trade press, training
  vendors and one 2016 Adobe blog post, not read from Adobe's own current documentation. Given
  how central Adobe's tools are to this question, this is the single largest hole in the pass.
- **Whether DaVinci Resolve's free (non-Studio) edition actually supports collaboration.**
  Blackmagic's own collaboration page, fetched directly, was extracted by this pass's tooling as
  saying both "Studio version costs $295... and includes collaboration features" and "the free
  version supports collaboration too" in the same pass over the same page — an apparent internal
  contradiction that was not resolved, because the raw HTML behind the extraction was not
  re-read a second time. Every other source found this pass (search-summary level) states
  collaboration needs Resolve Studio. Treat the free-tier claim as unconfirmed, not as refuted.
- **Whether Avid Pro Tools Cloud Collaboration works the way this pass describes it today.**
  The two sources fetched directly (soundonsound.com, production-expert.com) both date to the
  feature's 2016 launch. A search-index extract of Avid's own current knowledge-base FAQ names a
  2025.5 change — "Cloud Collaboration workflows have been integrated directly into the Pro
  Tools application (version 2024.10 and later)" — that this pass could not read past the
  question titles, so whether the two-collaborator cap, the storage tiers or the conflict
  behaviour described above still hold in the current product is not confirmed.
- **BandLab's account requirements, pricing, and its stated 50-collaborator ceiling.** All three
  came from a third-party guide, not a BandLab first-party page reached this pass.
- **What actually happens when two Flat.io users edit the same note or measure at the same
  instant**, and the same question for Resolve's clip-level auto-lock (does it lock on open, on
  first click, or on first written change) — neither vendor's own page states the mechanism at
  that level of detail, only the outcome.
- **Unity Version Control's current paid pricing tiers**, beyond the free three-user, 5 GB
  ceiling.
- **Whether anything has replaced Splice Studio** for real-time-adjacent DAW collaboration, or
  whether the gap it left is still open industry-wide.

## Noticed but not asked

- **This studio already has a designed answer for one person handing work to another
  (`reference/cloud-handoff-recommendation-2026-09-03.md`), and it is not an answer to this
  question.** That design is a static rendered page on R2 plus a comment-only return channel —
  deliberately shape 2 in the local-first taxonomy, chosen specifically because it does *not*
  need the owner's ruling on `NOW.md` §1. Every mechanism in this file that lets two people
  change the *same* thing at the *same* moment — Figma, DaVinci Resolve, BandLab, Unreal MUE,
  Onshape, Flat.io — needs a server holding one live, mutable copy of the work, which is shape 3
  or beyond. If "a link you send to someone so they can see the project and work on it with you
  live" is read as *edit together in real time* rather than *comment on a page*, it is a
  categorically bigger commitment than the one already designed, and it is the one that needs
  the owner's ruling this pass's sibling research says has not been made.
- **Two products in this file, and only two, found a way to let a second person edit live
  without that server holding the only copy: VS Code Live Share and JetBrains Code With Me.**
  Both keep the project on the host's own machine and stream the session directly (or peer-to-
  peer, falling back to a relay) rather than hosting a copy anywhere. Microsoft's own words for
  why this matters were about security, not about local-first philosophy — but the property it
  produces is the same one this studio's own destination line asks for: nothing of the writer's
  is held anywhere the writer did not put it, even while a second person is inside it live. If a
  live-editing feature is ever wanted without opening the local-first question, this is the one
  shape in this whole survey built on the constraint Katib already has, not on a constraint this
  studio would be newly accepting. (VS Code Live Share is also, per its own current page, "in
  maintenance mode, with no additional features planned" — the shape held up; the specific
  product may not be the one to study going forward.)
- **None of the fine-grained conflict tools in this file transfer cleanly to a single continuous
  ProseMirror page (ADR 0014).** Avid's bin, Maya's referenced file, Unreal's per-Actor file and
  Premiere Productions' per-project lock all work because the underlying project is already many
  files. Katib's editor is one. The nearer analogues are Figma's per-property last-writer-wins
  rule and the CRDT relative-position approach the sibling research already named (Yjs) — both
  built for exactly "many people, one continuous surface," which is this studio's actual shape,
  not the multi-file shape most of the tools in this survey assume.
- **The studio's existing `DurableTextRange` / `matcher.ts` re-anchoring (cited at length in
  `handing-work-to-a-second-person.md` §5) solves a different problem than live co-editing
  solves, even though both sound like "two people and one document."** Re-anchoring recovers a
  comment's place after the *document already changed and settled*. A live multi-writer surface
  needs to resolve two people changing the *same live moment* — the problem Figma's
  last-writer-wins register and Unreal's exclusive-drag lock exist for. Nothing in the studio's
  current code addresses that second problem, and building it is a different kind of work than
  extending the first.
- **This file itself could not verify roughly a third of what it reports against a vendor's own
  current page**, concentrated almost entirely in one vendor (Adobe, blocked outright) and one
  release-timing gap (Pro Tools, whose sources predate the current product by about a decade).
  A follow-up pass that specifically re-fetches Adobe's pages through a different route, and
  Avid's current knowledge base rather than 2016 trade coverage, would close most of what §
  "What could not be determined this pass" lists.
