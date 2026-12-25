# The episode page and the feed files, as a writer meets them

_Provenance: Opus 5.6 · subagent · 2026-12-26. For ADR 0238 P-4 (roadmap row L8), checked against the code at `0650edfa` and branch `p3c` (`eeb89d30`). It follows `podcast-first-release-2026-12-25.md`. T and H are the groundings of 2026-09-25 on tools and on the hand-off. Pattern records: [episode page and credits](patterns/episode-page.md), [chapters](patterns/chapters.md), [soundbites](patterns/soundbite.md), and the second half of the [journey](patterns/journeys/a-podcast-episode.md). Pictures: `podcast-episode-page-2026-12-26/`, by number below. Sources are in part h._

## The answer

After the recording an episode has three more pages under its Deliverables: **Chapters**, **Episode page** and **Soundbites**.

The chapter times come from the finished audio file. The editor's marker list is read in, or the writer types a time and the others move with it. Until then each time is an estimate marked ≈, and no file for a host or a player carries one.

The episode page is mostly written when it is first opened. The chapters, the guest, the links, the sponsors, the credits and the words every page carries come from what the show already holds. The writer adds the opening paragraph. They copy the page into their host, or hand it over with the chapter files.

Nothing here reads the audio, uploads or publishes. Nothing needs a change to the shared-project server.

## a. After the recording, in order

| The job | Who | Where |
|---|---|---|
| Give the editor the plan | producer | Hand off: the script and the run of show (P-3c); the edit script is P-5's |
| Cut the episode | editor | outside the studio |
| Take out what the editor took out | producer | Cut, in the run of show |
| Put the chapter times right | producer, or the editor in a shared project | Chapters |
| Write the opening and check the rest | host, producer | Episode page |
| Credit who worked on it | producer | the Credits part of the page |
| Choose the passages to share | host, producer | Soundbites |
| Set number, season and explicit | producer | the episode's facts |
| Let the guest or a sponsor read the page | producer | Send a page… |
| Upload | producer | the host's site, from the page or the folder |
| Mark it published | producer | Episodes |

## b. The journeys

**1. The times, from the editor's list.** Deliverables ▸ Chapters. Every part of the episode is a row: a tick, a time, its title, how long it runs (`02`). Breaks and sponsor reads begin unticked, and an unticked part has no time. The times say ≈ because they are the planned lengths added up, without a break's ads, since a host puts those in later. The writer presses **Times from the cut…** and pastes the list or chooses the file. Each line is shown beside the chapter it fits (`03`). "Marker 04" fits nothing, so it says Not used and never reaches a listener. A wrong match is changed in its menu. **Use these times**, and the ≈ signs go (`04`).

**2. The times, by hand.** The writer plays the finished file in any player, stops where a chapter starts and types that time in its row. Every row still marked ≈ moves at once: between two typed times the rest keep their planned proportions, and after the last one they shift by the same amount. The finished length, typed once in the line above, is the far end. In a long episode, one time in the middle and the length bring the others near (`05`), so checking each is a short listen. Return on a row keeps its estimate as it is. **Keep these times** keeps them all.

**3. Something was put in front.** A cold open was added, or an ad was built into the file. On the first chapter that moved: **Shift this and later…**, 0:35, Later. Earlier takes it back.

**4. The page.** Deliverables ▸ Episode page opens an ordinary page with the caret in its first part (`01`, `06`, `09`). Below it stand the filled parts, on a darker ground, each naming where it comes from. That name is the way there. Selecting one lists what is in it in the Inspector, with ticks. The writer drags the parts into order, renames a heading, or cuts a part they never use. If the wording of a filled part is wrong for this episode, **Turn into text** makes it ordinary writing. It stops filling itself, and Undo brings it back. The Inspector counts the page as each platform does. **Copy page** puts it on the clipboard, formatted and plain.

**5. The credits.** The producer writes the regular people once on the Episode template: a name and a role each. Every episode's page says them. When someone different edited episode 6, changing the list there gives episode 6 its own (`06`), and **Use the show's** returns it. The guest is never typed; choosing them on the episode was enough.

**6. A soundbite.** The writer selects words on the episode's page and chooses Insert ▸ Soundbite, or presses Soundbite in the view and pastes what was said, since a talk part has no words in the script. They give it a title, a start and a length from the finished file, and the line that says what to do next (`07`).

**7. Handing it over.** Hand off ▸ **Host platform pack** ticks the page, the chapters and the feed tags (`08`). **Make the folder**. An item with nothing in it yet is greyed with its reason: "Chapters need their times from the cut."

**8. Going back.** A published episode is found to be 20 seconds off. The producer shifts from the first wrong chapter, copies the page again and pastes it. The episode's number and credits stayed as they were on the day it was marked Published.

## c. The instruments

| Instrument | Copied from | What the studio adds | Desk | Phone |
|---|---|---|---|---|
| Chapters | Buzzsprout's and Captivate's chapter list; Descript's "Copy chapters" | the rows are the episode's own parts, so none is typed twice | a view under Deliverables | a list; a row opens its facts (`10`) |
| Times from the cut | Transistor and Podigee read a pasted list; Subtitle Edit's point sync and "Adjust all times" | a list is matched to the parts; a typed time moves the planned lengths | a dialog; the row's field | a full-height sheet |
| Episode page | Transistor's `{{chapters}}`, `{{people}}`; Captivate's dynamic and static blocks; Word's unlinked field | the filled words are on the page as they will read, in place of a code in braces | the ordinary page | the ordinary page (`09`) |
| Credits | Transistor's People; the feed's own rule that an episode's list replaces the show's | names already in Names and terms; the credit line in Arabic or English | a card in the Inspector | Properties |
| Soundbites | the Podcasting 2.0 soundbite; the studio's pinned questions | words marked in the script stay with it as it changes | a view under Deliverables | a list; a row opens its facts |
| Numbers | Apple's episode tags | the season's name, typed once for the show | the episode's facts; the season menu in Episodes | Properties |

**Shared with the video, and the podcast's own.** Shared: the time arithmetic (`derivedChapters`, `partLength`), the platform counts in characters or bytes, the canvas, Deliverables, Send a page, and packs as ticks over the folder. The podcast's own: times from a cut, parts that fill themselves, credits, soundbites and feed tags. Of Packaging it takes nothing on screen. That screen holds fields for one platform's upload form, with chapters renamed there. A podcast page goes to many players, and its chapters are the parts' titles; to rename a chapter, rename the part.

**In Arabic.** The page runs right to left. Times keep Western digits and their own direction. The seven starting headings are words found in Arabic feeds (part h): «فصول الحلقة», «روابط الحلقة», «شكرًا لشركائنا في الحلقة», «فريق الإنتاج», «الضيف». The opening and the standing words carry no heading in either language. Credits use the noun form Sowt writes, «تقديم دانة كرم», «التصميم الصوتي رامي عزيز», which needs no change for a man, a woman or several people. The role list in an Arabic show offers the ten words found in feeds; any other role is typed. Counts in bytes matter more here, since an Arabic letter is two.

**Who sees what in a shared project.** An editor does everything above. A commenter reads all three pages and comments on the page's own words; a remark on a filled line goes on the page it comes from. A viewer reads. For both, the acts are greyed as elsewhere, and Copy still works. The page is made the first time an editor opens it. Until then a viewer finds the row greyed: "No episode page yet." Two people can write the page and set times at once; each time and tick is its own value, so the later of two on the same row wins and no other row is touched. The credits are one list, so there the later change to the list wins.

## d. The files

One new folder, `04-episode-page`, and `05-promotion`. The working notes become `06-working-notes`. Names of files made for upload stay in Latin letters in an Arabic show.

| File | Who reads it | Meets |
|---|---|---|
| `page.html` | Apple, Spotify and hosts that take formatting | Apple's and Spotify's shared tags: `p`, `ul`, `ol`, `li`, `a`; `https` links (H §2, §3) |
| `page.txt` | YouTube, and plain boxes | no tags, no `<` or `>` |
| `chapters.txt` | Transistor, Podigee, YouTube, a person | `HH:MM:SS Title`, one a line, first at zero |
| `chapters.json` | Buzzsprout's editor; players, once hosted | Podcasting 2.0 chapters 1.2 |
| `chapters.psc` | Podlove Publisher | Podlove Simple Chapters 1.1 |
| `feed-tags.xml` | whoever runs the show's own feed | Apple's tags, `podcast:season`, `podcast:person`, `podcast:soundbite`, `psc:chapters` |
| `soundbites.txt` | whoever makes the clips and posts | plain text |

`page.html`, its chapters before the times are right and after:

```html
<p>The oven her grandfather built</p>
<p>01:12 The oven her grandfather built</p>
```

`chapters.txt` and `chapters.json`:

```
00:00:00 Intro
00:01:12 The oven her grandfather built
```
```json
{"version":"1.2.0","title":"The bakery that never closed","podcastName":"Bread and Salt",
 "chapters":[{"startTime":0,"title":"Intro"},{"startTime":72,"title":"The oven her grandfather built"}]}
```

`feed-tags.xml` is one `<item>` with its namespaces declared, so it opens and checks as XML:

```xml
<itunes:season>2</itunes:season><itunes:episode>6</itunes:episode>
<itunes:episodeType>full</itunes:episodeType><itunes:explicit>false</itunes:explicit>
<podcast:season name="People who feed a city">2</podcast:season>
<podcast:person role="Host">Dana Karam</podcast:person>
<podcast:person role="Guest">Layla Haddad</podcast:person>
<podcast:soundbite startTime="1574" duration="34">The dough decides</podcast:soundbite>
```

It has no `podcast:chapters` line, because that needs the web address where the host puts the JSON. A role the credit standard does not have, such as إعداد, is on the page and left out of the tags, since a person with no role is read as a host. The trailer or bonus type and an episode with no number are written as they are.

`soundbites.txt`:

```
The dough decides
26:14, 0:34
"The dough decides when we sleep. My grandfather said that to me when I was nine…"
Hear the rest wherever you listen.
```

**The packs.** Host platform: Episode page, Chapters, Feed tags. Promotion: Soundbites, Episode page. Translator: Script, Episode page, Chapters, Names and terms. No file carries a `dir` attribute.

### What platforms do with chapter times

| | Takes | Rules it states | Ads added later |
|---|---|---|---|
| Apple | lines in the description, the feed's JSON, or the file's own markers | first at 00:00:00; 3 or more; 2 minutes or more each; 6 an hour at most; titles to 45 characters | not said |
| Spotify | lines in the description; Podlove in the feed | first at 00:00; 3 or more; aim under 40 characters; plain text | not said |
| YouTube | lines in the description | first at 00:00; 3 or more; 10 seconds or more; from a feed, later edits are not taken | none allowed in the file |
| Buzzsprout | a list or a JSON file | — | — |
| Transistor | one line a chapter, or the file's own markers | starts with the time | moves the times |
| Omny | the file's own markers | — | moves the file's markers and cannot move the feed's |
| RSS.com | — | — | moves nothing |

So the times must be those of the file that is uploaded, and the studio's files never add an ad's length. Whether a later ad moves them is the host's part, and hosts differ. Help says so. The screen does not.

The rules are counts, not gates. Most real episodes break one: seven chapters in 46 minutes is over Apple's six an hour. The Inspector states it and stops nothing.

## e. What is kept

Every field is optional and sits on a record that exists. No new collection, page node or mark, so the shared-project protocol does not move and no server is deployed.

| Field | Where | Why it cannot be worked out |
|---|---|---|
| `cutAt`, seconds | the part | it is in the audio, which the studio does not have |
| `chapter`, yes or no | the part, only where it differs from its role's own | the writer's choice |
| `cutSeconds` | the episode | as `cutAt`; Episodes' Length then shows the true one |
| `explicit` | the episode, only when yes | a judgment |
| `credits`, a list of id, name, role | the template; an episode only where it differs, and on being marked Published | who did the work |
| `bite:<id>`: title, start, length, words, what to do next | the part, a property each, as `asked:<id>` is | chosen |
| `pageOf` | the page, naming its episode, as `fromIdea` names an idea | which page is whose |
| `fills: 'text'` | a part of the page turned into text | chosen |
| `shown:<id>`, yes or no | a filled part, only where it differs | chosen |
| `seasonNames` | the project's `metadata` | the show's own words |

**The page is a document of its own**, of a new Format, `format.podcast-page`, belonging to its episode. That gives it the canvas, comments, versions, two people writing, Arabic and the phone without new machinery. The other two ways were weighed. A never-spoken part inside the episode would have to be skipped by the clock, the prompter, the run of show and every export. A plain field has no comments and no second writer. Its title is read from the episode and never kept twice. It is deleted, copied and carried in a `.ktb` with its episode, and it is not listed among Episodes. Its id is made from the episode's, so two people opening it at the same moment make one page.

A version of the page keeps the writer's words and choices. A filled part shows today's chapters in an old version too, as Word's fields do; a page that must be frozen is the one sent or handed off.

**An old copy of the studio** leaves all of this on the server untouched and shows none of it. It takes the page for a video script, as it does any Format it has not met (`registry.ts:71`), so its words are safe and its tools are wrong until the copy updates. In a `.ktb` it opens and saves again, it drops a part's new fields from versions and cuts (`ktb.ts:768`), as happened with every podcast field before. While an old copy edits words that hold a soundbite, the soundbite does not move with them.

**Two corrections to the September design.** It put a role on each name in Names and terms; `lexicon.ts` drops any field it does not know, so an older copy would erase it, and a person's role changes by episode. And it kept chapters inside a packaging profile; the podcast needs none.

**Size.** The start-up numbers do not grow: the pack's data, both views and the file makers load with a podcast, as P-3's do. The estimate is 14 to 18 kB for the podcast's own part and 1 kB of its CSS; the builder measures each unit.

## f. The build

Five commits, each complete on the day it lands, each with its log line and pattern record.

1. **P-4a, Chapters.** The view, the ticks, the estimates, the finished length, the list read in, Shift, Copy, the three chapter files. _That day:_ correct chapters pasted into any host. _Checks:_ the reader on real exports of Audacity, Descript, Audition and Premiere, a plain list, `HH:MM:SS;FF`, Arabic titles and Arabic digits; estimates between, before and after typed times; a part with no length and nothing after it shows no time; the files refuse an ≈.
2. **P-4b, the page.** The Format, its place under Deliverables, the opening, Chapters, Guest, Links, Sponsors, the template's new part For the listener, the ticks, Turn into text, the counts, Copy page, Send a page…, the page's two files. _That day:_ the show notes are written and pasted. _Checks:_ Undo across Turn into text; two people opening it first; delete, duplicate and `.ktb` with its episode; the search, the word count and the Library do not count it as an episode; copied text pasted into Gmail and a plain box.
3. **P-4c, credits and numbers.** The list on the template and an episode, the Credits part, Explicit, season names. _That day:_ no credit is typed twice. _Checks:_ the show's list changed after an episode is Published; two sound designers in Arabic; a typed role.
4. **P-4d, soundbites.** From marked words and from pasted ones; the view; the file; the promotion pack. _Checks:_ marked words edited, cut and restored; a part deleted.
5. **P-4e, the feed tags and the packs.** `feed-tags.xml`, the host platform and translator packs, Help, and the whole journey walked in both languages, at desk and phone, as editor, commenter and viewer. _Checks:_ the XML parsed; the JSON against the published format.

P-4a comes first because every later file repeats its times, and because it is useful alone.

## g. What waits on the owner

Nothing. Left out, with where each goes:

- **Playing the audio, or reading the markers inside an MP3.** It needs the finished work, which the studio does not take (HANDOFF, constraint 6). The editor's list carries the same times.
- **The second-language episode.** The translator pack goes out in P-4e. A page and chapters that come back belong to the pair of episodes, on ADR 0238's later list.
- **Links and pictures on a chapter, and the transcript.** On the same list.
- **The show's own description, its artwork, and where the feed lives.** Written once, at launch, on the host's site; a line for P-7.
- **A display number (`podcast:episode display`).** The number already says it.
- **AI titles, summaries and clips.** Never (the owner's rule).

## h. Sources

Read on 2026-12-26 at the product's own page unless marked.

- Apple, chapters: podcasters.apple.com/support/5482-using-chapters-on-apple-podcasts
- Spotify, chapters: support.spotify.com/us/creators/article/creating-and-managing-chapters
- YouTube, podcasts from a feed: support.google.com/youtube/answer/13525207; its chapter rules are in `packagingProfiles.ts`
- Buzzsprout: buzzsprout.com/help/61-chapter-markers
- Transistor: support.transistor.fm, "How do I add MP3 chapters…" and "How do I use the placeholder tags…"; transistor.fm/changelog/mp3-chapters-notes and /changelog/people
- Captivate: help.captivate.fm, "Dynamic Show Notes Builder" and "Podcast Chapters FAQs"; adding a chapter, from search text
- Omny: help.tritondigital.com/docs/adding-chapter-markers-to-your-podcast
- RSS.com: help.rss.com, solutions article 44002648096
- Podigee: help.podigee.com/article/272-importing-chapter-marks-from-a-text-file
- Podlove Publisher imports `.psc`, mp4chaps and Audacity labels, not JSON: docs.podlove.org/podlove-publisher/faq/chapter-marks, from search text
- Descript: help.descript.com, "Markers and chapters"
- Audacity labels (start, end, name, by tabs): manual.audacityteam.org/man/importing_and_exporting_labels.html
- Audition's and Premiere's marker files: from users' posts; Adobe's page refused the reader. Hindenburg's and REAPER's were not found. The reader therefore takes any line with a time and a name
- Subtitle Edit, "Point sync" and "Adjust all times": github.com/SubtitleEdit/subtitleedit, docs/features
- Podcasting 2.0: github.com/Podcastindex-org/podcast-namespace, docs/tags (person, soundbite, season), docs/examples/chapters, taxonomy.json
- Arabic, from the public feeds. Fnjan (364 items): «روابط الحلقة» 15, «شكرًا لشركائنا في الحلقة» 1; chapters still published as Podlove. Sowt's «عيب» (215): «فصول الحلقة» 1, «فريق الإنتاج», «إعداد», «كتابة», «تقديم», «إنتاج», «تحرير», «البحث», «التصميم الصوتي», «الهندسة الصوتية», «الإشراف التحريري», «النشر»; Kerning Cultures' «بزنس المحتوى»: «البحث وتدقيق الحقائق». «الضيف»: H §8
