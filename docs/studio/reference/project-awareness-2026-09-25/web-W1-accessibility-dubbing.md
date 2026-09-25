**Provenance:** claude-sonnet-5 · subagent · 2026-09-25

# W1 — Accessibility, description, captions, dubbing: web research

Status: complete. All six questions (Q1–Q6) answered below, each with a verdict.

---

## Q1 — Audio description and writing so it is not needed

**WCAG 2.2 SC 1.2.3 (Audio Description or Media Alternative, Prerecorded), Level A** — exact requirement:
> "An alternative for time-based media or audio description of the prerecorded video content is provided for synchronized media, except when the media is a media alternative for text and is clearly labeled as such."
Source: https://www.w3.org/WAI/WCAG22/Understanding/audio-description-or-media-alternative-prerecorded.html — first-party, read — 2026-09-25.

**SC 1.2.5 (Audio Description, Prerecorded), Level AA** — exact requirement:
> "Audio description is provided for all prerecorded video content in synchronized media."
Source: https://www.w3.org/WAI/WCAG22/Understanding/audio-description-prerecorded.html — first-party, read — 2026-09-25.

**SC 1.2.7 (Extended Audio Description, Prerecorded), the AAA extension** — exact requirement:
> "Where pauses in foreground audio are insufficient to allow audio descriptions to convey the sense of the video, extended audio description is provided for all prerecorded video content in synchronized media."
Source: https://www.w3.org/WAI/WCAG22/Understanding/extended-audio-description-prerecorded.html — first-party, read — 2026-09-25.

**Does "Understanding 1.2.5" say no separate description is needed when narration already carries the visual information? Yes — confirmed, quoted.**
The Understanding page for 1.2.5 states plainly:
> "For 1.2.3, 1.2.5, and 1.2.7, if all of the important information in the video track is already conveyed in the audio track, no additional audio description is necessary."
It repeats this in the Key Terms definition of "audio description":
> "Where all of the video information is already provided in existing audio, no additional audio description is necessary."
Source: https://www.w3.org/WAI/WCAG22/Understanding/audio-description-prerecorded.html — first-party, read — 2026-09-25. (SC 1.2.7's own criterion text carries no such carve-out itself; the exception lives in the shared "audio description" definition that 1.2.3/1.2.5/1.2.7 all reference.)

**Term the trade uses for writing narration so it describes the picture itself:**
- W3C WAI's own term is **"integrated description."** WAI's "Description of Visual Information" page (per search-result summary, not yet fetched first-party in full) explains: for presentations and instructional videos, "the best way to handle description is not to need it at all" — all the visual information the audience needs is woven into the main narration, called "integrated description." Label: **search summary only** (from a WebSearch snippet of https://www.w3.org/WAI/media/av/description/), partially corroborated by a first-party fetch of the same URL, which returned: "one video with one audio track" where "description is naturally woven into the script for the main speaker(s)," and "Description is not needed" for videos where no visual information is needed. Source: https://www.w3.org/WAI/media/av/description/ — first-party, read — 2026-09-25.
- Canada's broadcast trade (Accessible Media Inc. / AMI, with the Canadian Association of Broadcasters) uses **"Integrated Described Video" (IDV)**, formerly "Embedded Described Video (EDV)." Their "Integrated Described Video Best Practices" (v2.7, April 2016) defines it exactly this way:
  > "Integrated Described Video (IDV) is the next generation of DV. IDV is a method of producing television content for blind and partially sighted audiences from the ground up, whereby the identification of key visual elements is incorporated into the pre-production, production and post-production phases, so that traditional DV is not required after the program has been packaged."
  And: "Since a program with IDV does not require descriptive narration, there is no separate or secondary delivery format. A program produced with IDV is accessible to people who are blind and partially sighted, right out of the box."
  Source: https://www.ami.ca/sites/default/files/2019-06/Integrated-Described-Video-Best-Practices.pdf — first-party, read — 2026-09-25.
- **"Described video" (DV)** is confirmed as the term more commonly used in Canada (vs. "audio description" used in the US/UK): "The term AD is more commonly used in markets other than Canada including the United States and the United Kingdom... In Canada, however, AD has a separate definition from DV: AD uses a program host or announcer to provide a basic voice-over, reading text and describing graphics that appear on the screen." Source: same AMI PDF above — first-party, read — 2026-09-25.

**Phrases named as bad for a listener ("as you can see," "look at this," "here"): not found**, despite direct searches of DCMP's Description Key (three pages: "How to Describe," "Code of Conduct," full print version), the ACB Audio Description Project standards PDF, the Netflix Audio Description Style Guide v2.5, and the AMI Integrated Described Video Best Practices document. None of these first-party sources named these specific phrases. The closest DCMP guidance found was general narrative-voice instruction ("Use third-person narrative style to show neutrality and noninterference") and a search-summary-only claim (not independently verified against DCMP's own text) that DCMP says "Don't use the term 'we see.'" Tried: WebFetch of dcmp.org/learn/614 (Code of Conduct), dcmp.org/learn/617 (How to Describe), dcmp.org/descriptionkey/print (full key); WebFetch of adp.acb.org/docs/ADP_Standards.pdf; WebFetch of Netflix ADSG v2.5; multiple WebSearch queries combining "as you can see" / "look at this" / "we see" with audio description, DCMP, and ACB.

**Verdict: mixed.** The "write so description isn't needed" principle and its named term ("integrated description" at W3C, "Integrated Described Video" in Canada) are strongly confirmed with first-party quotes. The specific claim about named bad phrases ("as you can see" etc.) is not found in any first-party trade source checked.

---

## Q2 — The audio description script as a document

**Netflix Audio Description Style Guide, v2.5 (last updated 2023-04-27)** — https://partnerhelp.netflixstudios.com/hc/en-us/articles/215510667-Audio-Description-Style-Guide-v2-5 — first-party, read — 2026-09-25.

- **Timing to gaps in dialogue:** "Description over dialogue should be utilized only as a last resort, for example where the plot cannot unfold properly without a description being added... Do not describe over the main dialogue unless absolutely essential." Also: "Allow room for dialogue, sound effects, music and intentional silence. Plot-pertinent dialogue and songs should always take priority."
- **Present tense:** "Description should be informative and conversational, in present tense and third-person omniscient. Second-person plural can be used if relevant to the content style (She turns to the camera and winks at us), especially for children's programs."
- **Not describing what is heard:** not explicitly stated as a rule in the material fetched; the guide emphasizes visual description and dialogue-avoidance but no direct "don't describe audio" sentence was surfaced.
- **Reading speed / words per second:** no numeric figure specified. Only: "Speak clearly and at a rate that can be understood. Avoid speaking too fast or too slowly."
- **Naming on-screen text / reading lower thirds and titles aloud — confirmed, on-screen text and graphics must be read or described:**
  - On-screen text (§2.1): "Text may be rendered synchronously or asynchronously, verbatim or paraphrased." Presentation options include "explanation ('words appear'), change in the tone of voice in order to create a distinction between reading text and the actual description or different voice/s." Legal disclaimers: "Legal Disclaimers should be read as-is." For subtitles specifically: "The description should read the subtitles verbatim."
  - Titles/credits (§2.5): descriptions "should include any opening and closing credits with an adjusted tone when not too distracting," with priority given to "Creator, Writer, Director, Main Cast, Producer, Executive Producer, Director of Photography, Editor, Music & Sound by." Title cards: "Introduce the title of the content by stating 'title' before the name."

**DCMP Description Key** — "Description Key - How to Describe" (https://dcmp.org/learn/617-description-key---how-to-describe) and the full print version (https://dcmp.org/descriptionkey/print) — first-party, read — 2026-09-25.

- **On-screen text — confirmed, must be read if central to understanding:**
  > "If text on the screen is central to understanding, establish a pattern of on-screen words being read."
- **Gaps / pauses in dialogue:**
  > "Let pauses or quiet moments pass without a description when appropriate to support the mood. Do not try to fill every pause."
- **Present tense, active voice:**
  > "Deliver description in present tense, in active voice (e.g., 'Ted breaks the window,' is preferable to, 'The window was broken by Ted.')"
- **Reading speed / pace:**
  > "Speak clearly and at a rate that can be understood. Conform the rate of the description to the pace of the program."
- **Not describing what is heard:** not explicitly addressed in the sections fetched — no direct rule against describing auditory elements was found (though "Do not try to fill every pause" and prioritizing dialogue implies audio takes precedence).

**Does either say on-screen text and graphics must be read or described? Yes, both do**, quoted above: Netflix requires on-screen text be rendered "verbatim or paraphrased" and subtitles read "verbatim"; DCMP requires establishing "a pattern of on-screen words being read" when text is central to understanding.

**Verdict: supports.**

---

## Q3 — The deaf and sound-off viewer

**BBC Subtitle Guidelines** (moved from bbc.github.io/subtitle-guidelines to https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles/) — first-party, read — 2026-09-25.

*Sound effects (§17):*
> "As well as dialogue, all editorially significant sound effects must be subtitled. This does not mean that every single creak and gurgle must be covered - only those which are crucial for the viewer's understanding of the events on screen, or which may be needed to convey flavour or atmosphere..."
> "Sound-effect labels are not stage directions. They describe sounds, not actions" — example given: `GUNFIRE` not `THEY SHOOT EACH OTHER`.
> "A sound effect should be typed in white caps. It should sit on a separate line and be placed to the left of the screen - unless the sound source is obviously to the right..."
> Structure rule: "Sound-effect labels should be as brief as possible and should have the following structure: subject + active, finite verb" — e.g. `FLOORBOARDS CREAK`, not `CREAKING OF FLOORBOARDS`.

*Music and songs (§16):*
> "All music that is part of the action, or significant to the plot, must be indicated in some way. If it is part of the action... write the label in upper case" — e.g. `POP MUSIC ON RADIO`.
> "If the music is 'incidental music' (i.e. not part of the action) and well known or identifiable in some way, the label begins 'MUSIC:' followed by the name of the music" — e.g. `MUSIC: "God Save The Queen"`.
> "If the music is 'incidental music' but is an unknown piece, written purely to add atmosphere or dramatic effect, do not label it."
> "Song lyrics are almost always subtitled - whether they are part of the action or not. Every song subtitle starts with a white hash mark (#)..." and "Song lyrics should generally be verbatim, particularly in the case of well-known songs... which should never be edited."

**DCMP Captioning Key — "Captioning Sound Effects and Music"** — https://dcmp.org/learn/602-captioning-key---sound-effects-and-music — first-party, read — 2026-09-25.
> "A description of sound effects, in brackets, should include the source of the sound." Example format: `[dried leaves crunching]`.
> "A description (in brackets) should be used for instrumental/background music when it's essential to the understanding of the program." Also: "Nonessential background music should be captioned by placing a music icon (♪) in the upper right corner." And: "Do not caption background music with a duration under 5 seconds."
> "If music contains lyrics, caption the lyrics verbatim."

**Netflix Timed Text Style Guide (general/SDH):** attempted fetch of the English TTSG page returned 404 (article ID likely changed/moved); not independently re-verified today. The corpus already holds Netflix Arabic TTSG reading-speed figures and is not to be re-fetched per instructions, and no fresh first-party SDH sound-label quote was obtained beyond that. Label: **not found** (this specific sub-claim only — attempted https://partnerhelp.netflixstudios.com/hc/en-us/articles/217769998-English-Timed-Text-Style-Guide).

**Meta/Facebook "design for sound off":**
- First-party, confirmed but without a figure: Meta Business Help Center, "Add Captions to Your Video Ad on Facebook and Instagram" — https://www.facebook.com/business/help/1675722002698686 — first-party, read — 2026-09-25:
  > "You can add captions to your video ads to make it easier for people to watch with the sound off."
  This page contains no percentage/statistic for how much video is watched without sound.
- The widely repeated **"85% of Facebook video is watched without sound"** figure is **not a Meta-published figure** in any first-party page found. Its earliest traceable appearance is a trade-press report:
  > "As much as 85 percent of video views happen with the sound off, according to multiple publishers." — Digiday, "In a silent world, Facebook video needs to find its voice," 17 May 2016. https://digiday.com/media/silent-world-facebook-video/ — **secondary, read** — 2026-09-25. Digiday attributes the number to "multiple publishers" (it names LittleThings, Mic, PopSugar reporting their own figures), not to a Meta/Facebook study or spokesperson. No first-party Meta newsroom or business-help page repeating this exact "85%" figure was found.
- **YouTube Shorts / Instagram sound-off-specific first-party guidance: not found.** Search surfaced only third-party blog "best practices" posts and generic YouTube Help pages about enabling automatic captions (support.google.com/youtube/answer/6373554), none of which frame captioning as a sound-off design requirement the way Meta's page does.

**Verdict: mixed.** The captioning/sound-label mechanics (BBC, DCMP) are strongly confirmed first-party. The "design for sound-off" principle is confirmed first-party at Meta, but only as unquantified guidance — the specific "85%" watched-silently figure so often attached to it traces to 2016 trade press citing unnamed publishers, not to Meta itself; treat that figure as unverified against a first-party Meta source.

---

## Q4 — Forced narratives and textless elements

**Netflix Forced Narrative (FN) subtitles — confirmed, first-party.** "What is a Forced Narrative subtitle?" — https://partnerhelp.netflixstudios.com/hc/en-us/articles/224198488-What-is-a-Forced-Narrative-subtitle — first-party, read — 2026-09-25:
> "A Forced Narrative (FN) subtitle is a text overlay that clarifies communications or alternate languages meant to be understood by the viewer."
> "They can also be used to clarify dialogue, texted graphics or location/person IDs that are not otherwise covered in the dubbed/localized audio."
This confirms FN subtitles are the mechanism that translates on-screen text/graphics not otherwise covered in the localized audio. Netflix also requires FN events to be duplicated into the full subtitle/SDH files: on Netflix's playback UI, FN only displays when full subtitles/CC are off, so "Netflix requires that all Forced Narrative events are also included in each full Subtitle and SDH/CC file" (per WebSearch summary of the same Partner Help Center corpus — **search summary only**, not independently re-verified word-for-word against the live page in this pass; the corpus note already documents "Forced Narratives named once" in the As-Recorded Dubbing Script SOW).

**Netflix "textless" delivery requirement — not independently first-party verified this pass (page is partner-authenticated).** Both the Partner Help Center article ("Textless Elements Creation and Delivery Guidelines") and its redirect target (https://studiopartner.netflix.net/studio/textless-delivery-guidelines) sit behind Netflix's partner login — WebFetch and a live browser navigation both returned only a bare "Knowledge Hub" shell with no article text. A WebSearch snippet (search summary only, unverified) describing this same corpus states: "A textless file is used to allow localization, publicity, marketing or other work to proceed, and must exclude any main title, locators, graphics or other on-screen text," and that "textless inserts must be provided cut-to-cut." Label: **search summary only**.

**Equivalent requirement at another distributor — confirmed, first-party: Amazon Prime Video's "semi-textless" video master.** https://videocentral.amazon.com/support/delivery-experience/delivery-overview/global-packaging-requirements — first-party, read — 2026-09-25:
> "Global packaging requires component asset packages to be delivered with a semi-textless video file that can be localized with discrete subtitles and audio dubbing."
> "Prime Video defines semi-textless as a video master without burned-in subtitles, regardless of the language. Original language creative text and/or location-establishing text may be included to preserve creative intent."
And the purpose — one master serving many markets — is stated: once packaged, the title "can easily be supplemented with localized assets (such as subs and dubs) if the title is licensed for additional markets."

A second, unverified (WebSearch-summary-only, Amazon Studios Production Portal — attempted first-party fetch returned HTTP 403, login-gated) data point: "A Textless Element Reel is required for each movie/episode... A textless element needs to be provided for every instance of text over picture, graphics elements with text, and animated text... textless versions are required when 30% or more of the program is texted."

**Verdict on the premise ("every burned-in word must exist per language"): mixed/supports with a caveat.** The mechanism is real and confirmed at two major distributors (Netflix's Forced Narrative track for translating on-screen text/graphics; Amazon's semi-textless master enabling per-territory subtitle/dub localization of any burned-in text). But the strongest first-party textless-specific documents (Netflix's own textless guidelines) sit behind a partner login and could not be independently quoted this pass — that part rests on a secondary/search-summary source, not a verbatim first-party read.

---

## Q5 — W3C DAPT (Dubbing and Audio description Profiles of TTML2)

**What it is and its status/date — confirmed, first-party.**
- W3C Editor's Draft (https://w3c.github.io/dapt/) — first-party, read — 2026-09-25:
  > "This specification defines DAPT, a TTML-based file format for the exchange of timed text content in transcription and translation workflows used in the production of dubbing scripts, audio description, translation subtitles and hard of hearing subtitles."
  Maturity indicator found on the same page: "For this specification to exit the CR stage, at least 2 independent implementations of every feature defined in this specification but not already present in [TTML2] need to be documented in the implementation report" — i.e. the spec is at **Candidate Recommendation (CR)** stage.
- W3C's own /TR/ published version (https://www.w3.org/TR/dapt/) — first-party, read — 2026-09-25: status is a **"W3C Candidate Recommendation Draft," dated 26 June 2026**, published by the Timed Text Working Group on the Recommendation track. (A WebSearch summary, unverified independently, additionally reported a Candidate Recommendation Snapshot dated 18 December 2025 with a feedback deadline of 15 January 2026, and W3C news of a "W3C invites implementations" call — consistent with a spec that has moved through multiple CR snapshots toward Recommendation; treat the December/January dates as **search summary only**.)

**Scope sentence — confirmed, quoted, covers both dubbing scripts and audio description scripts:**
> "This specification defines a text-based profile of the Timed Text Markup Language version 2.0 [TTML2] intended to support dubbing and audio description workflows worldwide."
Source: https://w3c.github.io/dapt/ — first-party, read — 2026-09-25. The /TR/ Abstract makes the same point in different words: "These workflows support the production of dubbing scripts, audio description content, translation subtitles, and hard of hearing subtitles (also referred to as closed captions)." Source: https://www.w3.org/TR/dapt/ — first-party, read — 2026-09-25.

**What a DAPT "script" holds — confirmed, first-party, matches the question's list (script events, character, on-screen text, original/translated text, timing):**
- "A Script Event object represents dialogue, on screen text or audio descriptions."
- "A character in the programme can be described using a Character object."
- Text content: "Zero or more Text objects, each being either Original or Translation."
- Timing: "Begin, End and Duration properties that together define the Script Event's time interval."
- On-screen positioning: "An optional On Screen property, which is an annotation indicating the position [of on-screen text]."
Source: https://w3c.github.io/dapt/ — first-party, read — 2026-09-25.

**Verdict (Q5): supports.**

---

## Q6 — Dubbing and voice-over timing of a translated line

**Isochrony, lip-sync, and the third synchrony — confirmed, academic first-party source, with a correction to the premise's third term.**
Spiteri Miggiani, G. (2023). "Quality in translation and adaptation for dubbing: Applied research in a professional setting." *The Journal of Specialised Translation*, 40, 297–321. https://www.jostrans.org/article/download/7124/6379 — **first-party (peer-reviewed academic journal), read** — 2026-09-25:
> "Lip synchronisation is a technical demand that refers to matching the target language dialogue to the lip movements on screen. This includes timing, speech tempo, pauses and lip articulatory movements. Academic terminology labels these as phonetic synch (matching bilabial consonants, labiodental consonants, and lip-rounded vowels), isochrony (matching dialogue line duration and pauses) (Chaume 2012) and rhythmic synchrony (matching mouth flap movements) (Spiteri Miggiani 2021a)."
This directly names **isochrony** as the trade/academic term for matching translated-line duration and pauses to the original, and **phonetic synchrony** (lip-sync) as matching mouth-shape articulation.

**Correction to the premise: "kinetic synchrony" is not the term for duration/lip-flap matching.** A separate check of Chaume's original (2004/2012) three-way typology of dubbing synchronies (via WebSearch of academic sources, e.g. skase.sk/ijoc.org summaries — **search summary only**, not independently fetched first-party in full) shows the classic third category is **kinetic (or "kinesic") synchrony**, defined as matching the translation to the on-screen actors' *body movements/gestures*, not to mouth-flap timing or line duration:
> "Kinetic synchrony is synchronization with body movements... kinesic synchrony is 'the synchronisation of the translation with the actors' body movements.'"
The Spiteri Miggiani (2023) paper above uses "rhythmic synchrony" (not "kinetic synchrony") for the mouth-flap-matching concept. So: isochrony = duration/pause matching; phonetic/lip synchrony = mouth-shape matching; kinetic/kinesic synchrony = body-gesture matching (a fourth, separate concern, not a synonym for duration-matching). Treat the question's bundling of "kinetic synchrony" in with duration-matching as **not supported** by the sources checked.

**Rythmo band (bande rythmo) — confirmed, academic first-party (French-language journal) plus a secondary/trade corroboration.**
Interview in *Décadrages* (Swiss academic film-studies journal, openedition.org), "La traduction audiovisuelle : contraintes (et) pratiques" — https://journals.openedition.org/decadrages/695?lang=fr — **first-party (academic journal), read** — 2026-09-25. Exact French text:
> "la bande rythmo [...] (à savoir la lecture par les comédiens des dialogues traduits et calligraphiés sur une bande transparente défilant synchroniquement avec l'image)"
(Translation for reference, not a quote: the actors read translated dialogue hand-lettered on a transparent band that scrolls in sync with the picture.) The article also states the band scrolled "dans l'auditorium du studio de doublage et qui était lue par les comédiens" (through the dubbing studio's auditorium, read by the actors), and situates the technique as developed in France c. 1933, largely unused outside francophone dubbing.
A trade/vendor source (voxdub.com, a French dubbing-technology vendor — **secondary, read** — 2026-09-25) corroborates the mechanism in English: the band is "a strip of text that scrolls along the bottom of the screen, beneath the picture," read by the actor "at the precise moment it passes a vertical reference line," with its own visual language — "stretched text indicating a sustained, drawn-out sound, compressed text for fast delivery, and dedicated symbols for laughs, breaths, reactions, closed mouth, voice-over."

**UN-style voice-over — confirmed only via secondary/trade sources; no first-party (UN, EBU, or academic) source located.**
Kettle Media Concepts (dubbing/localization vendor) — https://www.kettlemediaconcepts.com/post/understanding-the-differences-voice-over-dubbing-and-un-style-dubbing — **secondary, read** — 2026-09-25:
> "It involves lowering the volume of the original speaker's audio and overlaying the translation. This method allows the viewer to hear the original language for a few seconds before the translation takes over."
A second trade source (JBI Localization, via WebSearch summary only, not independently fetched) adds that the technique is "named after its frequent use in United Nations broadcasts," with the original left audible at low level and the translation "laid over with a slight delay" — label **search summary only** for that specific attribution. No first-party UN, EBU, or peer-reviewed academic source naming and defining "UN-style" voice-over was found in this pass.

**W3C Internationalization — "Text size in translation" — confirmed, first-party, with Arabic mentioned.**
https://www.w3.org/International/articles/article-text-size.en.html — first-party, read — 2026-09-25:
> "When text is translated from one language to another, the length of the source and translated text is likely to be different."
On Arabic specifically, the article does **not** give an expansion percentage for Arabic (its percentage table is English→European languages only), but it does flag two Arabic-specific typographic concerns:
> "It can be hard to abbreviate without losing meaning" because "Arabic 'words' tend to be constructed from very compact, pattern-based roots with prefixes, suffixes and small internal changes."
> "There are numerous scripts which require much more height than Latin text, including Arabic (especially in Nastaliq fonts), Chinese, Devanagari (used for Hindi), Japanese, Korean, Tibetan, etc."

**Verdict (Q6): mixed.** Isochrony, phonetic/lip synchrony, and the rythmo band are all confirmed with first-party academic quotes. The W3C i18n text-expansion article and its Arabic-specific notes are confirmed first-party. Two sub-claims are weaker: "kinetic synchrony" is not, per the academic sources checked, the trade's term for duration-matching (it names body-gesture matching instead — a correction to the premise); and "UN-style" voice-over, while a real and consistently-described trade practice, was only found described in secondary/vendor sources, not a first-party or academic one.

---

## Summary of verdicts

- Q1 (audio description / integrated description): mixed
- Q2 (AD script requirements, Netflix + DCMP): supports
- Q3 (SDH sound labels + sound-off design): mixed
- Q4 (Forced Narratives / textless): mixed / supports with caveat
- Q5 (W3C DAPT): supports
- Q6 (dubbing/voice-over synchrony terms, rythmo band, text expansion): mixed

All six questions answered; no question left without a verdict. Status: **complete.**
