# Teleprompter on a phone or tablet — app controls, second-device control, rigs, and the web platform

**Model:** claude-sonnet-5 (exact model ID `claude-sonnet-5`)
**Date:** 2026-09-25

## The questions

1. For each prompter app, from its own help pages, manual or App Store listing: the controls on a
   touch screen (start and pause, how speed is set and changed while running, dragging the text to
   move back or forward, jumping to a point, font size, line spacing, margins/width, colours, a cue
   or eye-line marker, a countdown, mirror horizontally and vertically, rotation/landscape lock,
   keeping the screen awake), what the screen shows while running, and how the script gets into the
   app. Apps: Teleprompter Premium (Joe Allen), PromptSmart Pro (manual scroll mode), BIGVU, Elgato
   Prompter (hardware + phone/tablet app, and Elgato's own Camera Hub prompter), Parrot Teleprompter
   (Padcaster), Teleprompter Pro / Glide Gear, PrompterPeople, Teleprompter.com, and the web-based
   prompters (Speakflow, CuePrompter, and any other browser prompter with a remote).
2. Control from a second device: which apps let one phone, tablet, Apple Watch or computer control
   the prompter on another device, how they pair (same Wi-Fi, a code, a link, Bluetooth), and what
   the remote screen shows. Also Bluetooth remotes and keyboards: which keys the apps map, and which
   named remotes they support.
3. Rigs: what the apps say about mounting a phone or tablet in a beam-splitter rig (mirroring), a
   phone as the prompter on a tripod beside the camera, and a tablet as the prompter for a separate
   camera.
4. The web platform, for a prompter in a browser on iPhone, iPad and Android: the Screen Wake Lock
   API, the Fullscreen API on iPhone Safari vs iPad Safari, the Screen Orientation API lock() on iOS
   and Android, `display: fullscreen`/`standalone` in a web app manifest on iOS, and keyboard events
   arriving from a Bluetooth remote or keyboard in a web page.

Scope note (owner's rule, from the task): the studio will build nothing that listens to the reader
— no voice tracking, no speech recognition. Where an app has voice-follow, this file notes that it
exists and is excluded, and records its manual (non-listening) mode instead.

## Reused from corpus (not re-fetched)

Per the task's instruction, these three corpus entries were read in full before any web search and
their relevant findings are reused rather than re-fetched:
- [`teleprompter-apps-and-view-controls.md`](../../../../../../../Users/monzirbashir/Downloads/deewan-local/docs/studio/research/teleprompter-apps-and-view-controls.md)
- [`shot-type-depiction-and-prompter-font-size.md`](../../../../../../../Users/monzirbashir/Downloads/deewan-local/docs/studio/research/shot-type-depiction-and-prompter-font-size.md)
- the prompter parts of [`arabic-read-aloud-and-handoff.md`](../../../../../../../Users/monzirbashir/Downloads/deewan-local/docs/studio/research/arabic-read-aloud-and-handoff.md)

See "Reused from corpus" subsections under each question below for what each contributes.

---

## Question 1 — per-app touch controls, what the screen shows, and how the script gets in

### Reused from corpus (not re-fetched)

`teleprompter-apps-and-view-controls.md` (2026-08-23, extended 08-27) already ground, per real
app, in the apps' own words: Elgato Prompter's Text Mode panel (font family, font size, H+V
margin, line spacing, text/background colour, opacity, auto-scroll, scroll speed, auto-loop, a
pointer/reading indicator with style/colour/position); PromptSmart Pro (font size, colour, scroll
speed, VoiceTrack voice-follow — excluded here as listening — mirror mode for beam-splitter, timer
on/off, single-or-multi-line highlight, cue points); BIGVU (checked only for "mirror," which there
means "Mirror Front Camera," i.e. flips the live selfie-camera preview, not the script text — a
different feature from text-mirror, and BIGVU has no text-flip control in what that pass
surfaced); Parrot Teleprompter (mirror "if you're using optional teleprompter hardware such as the
Padcaster Parrot Teleprompter"); Teleprompter Pro's full published settings guide (font, size
−/+, line spacing −/+, background colour, margins, mirroring vertical+horizontal, scroll modes
Continuous/Paging, timed scrolling, tap-to-scroll, dragging-stops-scrolling, countdown up to 30s,
Cue Indicator line-or-arrow, Show Clocks elapsed+remaining, Hide Controls While Scrolling, cue
points); CuePrompter (font size; text+background colour; speed via up/down arrows; prompter
width+height; Mirror normal/mirrored horizontal AND vertical; text alignment centre/left; margins);
Teleprompter.com (four scroll modes — voice-follow, manual speed, timed, WPM; readable fonts; line
spacing; OpenDyslexic font; bionic reading; hide-controls-while-scrolling, reappearing on
pause/tap; vertical+horizontal mirroring; countdown timer before scroll); Teleprompt+3 (a Reading
Guide in three styles — arrow-only, shading-only, arrow+shading — cue points/markers with jump
next/prev while prompting, countdown before start, a timer showing
Estimated/Actual/Elapsed/Remaining); Autocue broadcast (speed via wired/wireless hand or foot
control, mouse, or keyboard). The unanimous finding across all four apps that ship a text-mirror
control (Elgato, PromptSmart, Parrot, Teleprompter Pro): mirror exists **solely** to compensate for
a physical beam-splitter/glass rig, never as a generic display preference. `shot-type-...md`
additionally grounds font size: Teleprompter.com uses a slider, Teleprompter Pro a +/− stepper,
PitchHub S/M/L presets plus a free slider (never presets alone); numeric min/max is essentially
unpublished everywhere.

### PromptSmart (promptsmart.com/help.html), fetched 2026-09-25

Direct fetch succeeded. Quoting/paraphrasing the help center's own words:

- **Manual scroll (non-listening) mode.** VoiceTrack (voice-follow) is PromptSmart's signature
  feature and is out of scope per the owner's no-listening rule. Its own words for the manual
  alternative: users access **"Scroll text"** in Script Settings to change default scrolling
  behaviour away from voice-follow.
- **Speed while running (Studio Edition).** *"Create Speaker Profile > Toggle Pre-Set Speed Button
  > Move Slider for faster/slower pace"* — a slider, adjustable without VoiceTrack active.
- **Jump to a point (Studio Edition).** Cue points: *"Mark up your content with Cue Points"*, then
  keyboard hotkeys **TAB = Next Cue Point**, **Del = Previous Cue Point**.
- **Font size.** Both mobile and desktop support adjustable size; Studio Edition **"supports font
  sizes up to 180 point"**; on mobile, adjusted via Script Settings (gear icon).
- **Line spacing.** For importing, the help center recommends **"0 pt line spacing and using
  single spaced formatting (with line breaks added in using the 'Enter' key)"** — advice about
  preparing the source text, not a live in-app slider.
- **Margins.** Narrowed via Script Settings *"to keep the speaker's eyes trained in the middle of
  the screen, which helps to mitigate eye-tracking"* — margins framed explicitly as an eye-line
  aid, not decoration.
- **Colours.** Per-word highlight: *"Select word(s) > Add style"* applies custom colour to
  individual words — a script-authoring feature, not a global theme colour.
- **Cue / eye-line marker (Studio Edition).** *"Add or remove three line reading guide or small
  indicator arrow"* via Menu > Presentation Settings — two named styles, a three-line guide or a
  small arrow.
- **Mirror (Studio Edition).** *"Supports mirroring vertically (display underneath reflective
  surface) and mirroring horizontally (display next to reflective surface)"* — both axes are tied
  explicitly to a physical reflective rig's geometry, not offered as a plain flip.
- **Countdown.** Not found in what was surfaced.
- **Rotation/landscape lock.** Not found.
- **Keep screen awake.** Not stated for the main prompter display itself; the help center does say
  of the **remote** device: *"The remote control display will remain awake unless you manually
  sleep it"* and recommends keeping displays active during a shoot.
- **How the script gets in.** Multiple paths: drag-and-drop into the Files window, copy/paste,
  cloud import (TXT, DOCX, RTF, GDOC, PDF), email attachment, and native iOS file sharing.
- **Remote control from a second device.** *"Scrolling from afar using another device running the
  PromptSmart Remote Control app"* over WiFi or a mobile hotspot.
- **Bluetooth/keyboard.** *"Android remote and Pro app connect via bluetooth"*; mapped keys:
  **up/down = move one line, page-up/page-down = move entire screen, home = back to top, end = go
  to the end of a segment.**

### PromptSmart Pro Remote Control (App Store listing, apps.apple.com/us/app/promptsmart-pro-remote-control/id1106907036), fetched 2026-09-25

- **What it does**, quoted: *"lets you control the scrolling of your content with a simple tap of
  your finger to move it forward or backward, start/stop your presentations, and return to the
  beginning via a WIFI connection or mobile hotspot."* So the remote's own screen carries: forward
  tap, backward tap, start/stop, and a "return to beginning" control.
- **Pairing.** WiFi or mobile hotspot, no code shown in the listing; the App Store text notes
  *"Two iOS devices with a history of connection will learn each other and connect more easily
  afterwards"* — i.e. repeat pairings are supposed to get faster, implying some persisted
  device-recognition rather than a fresh code each time.
- **What the remote screen shows.** It **mirrors** the prompter display: *"mirror the screen of
  your prompter display so that the content of the teleprompter display can be viewed and
  re-positioned from a distance."* The listing does not itemise individual on-screen buttons
  (play/pause icon, a speed dial, etc.) beyond the tap-forward/tap-backward/start-stop/return
  description above.
- **Reliability caveat (secondary, user reviews, not the vendor):** multiple reviews describe
  connectivity and latency problems in real use — worth recording as a known weak point of
  WiFi-based two-device pairing, not a vendor claim.

### Elgato Prompter — hardware + Camera Hub + phone/tablet, fetched 2026-09-25

Direct fetch of `help.elgato.com` pages returned 403 both directly and through the corpus's own
`r.jina.ai` proxy fallback (matches the prior corpus pass's own note that Elgato's help pages
403). Findings below are from what those two fetches DID surface (the proxy returned partial
content, itself first-party since it is Elgato's own page text, just incompletely rendered),
Elgato's own marketplace and product pages, and JoeAllenPro's own support article (first-party for
the JoeAllenPro/Teleprompter Premium side of the integration).

- **Camera Hub is the primary controller, and it runs on Mac/PC, not on the phone.** From
  Elgato's Marketplace product page: *"Camera Hub is the free software that controls Prompter and
  runs on PC and Mac, with no subscription and no third-party mobile app required."* Camera Hub has
  three areas: **Text mode** (load scripts, format text, chapters, scroll speed), **Chat mode**
  (Twitch chat display), and **Camera controls** (white balance, exposure, framing for an Elgato
  webcam, Cam Link, **or iPhone camera**). So an iPhone can be the recording **camera** feeding
  Camera Hub, a different role from being the prompter display.
  Source: [Camera Hub — Elgato Marketplace](https://marketplace.elgato.com/product/camera-hub-c2dc2cc4-a75b-43e8-be87-6ba81cdfc325).
- **"How to connect a Smartphone" (help.elgato.com, partial fetch, 403 on full)** is about
  mounting a phone as the RECORDING CAMERA in the Prompter's L-bracket rig, not about driving the
  Prompter screen from the phone: *"Seat the universal shroud backplate into the back of
  Prompter"*, *"Attach the L bracket using the provided thumbscrew"*, and a note that a **¼"
  Smartphone Mount is sold separately** to clamp a phone into that bracket, alongside webcams and
  other cameras. This is rig/mounting evidence for Q3, not a display-control page.
- **The Prompter's own screen CAN be driven directly by an iPhone or iPad, bypassing Camera Hub
  and a Mac/PC** — found via JoeAllenPro's own support article for Teleprompter Premium (see next
  entry) and corroborated by the search-engine summary of an AppleInsider review (the review page
  itself returned 403 on direct fetch, so treat the summary as secondary/unverified against the
  primary text): **"External Display Mode"** on iPhone/iPad, versus **"Duplicate Window mode"** on
  Mac. This means the app-side control surface for Elgato Prompter's own screen, when driven by a
  phone/tablet instead of a PC, is whatever the connected app (e.g. Teleprompter Premium) itself
  offers — see that app's entry below — the hardware unit has no independent touchscreen UI of its
  own described in what was found.
- **No Bluetooth remote ships with the unit; Stream Deck is the named remote-control path**, and
  it is a computer accessory, not a phone/tablet/watch: *"there isn't a Bluetooth remote control
  included with the device"*; *"Prompter can be controlled via Stream Deck"*, and the Camera Hub
  Stream Deck plugin gives *"direct control over Prompter without opening Camera Hub or touching
  your mouse."* A separate Windows-only plugin (**Mover and Resizer by Barraider**) lets Stream
  Deck *"shift any focused window to Prompter via a single button press."* Not found: any FAQ
  entry on mirror mode, keeping the screen awake, or a phone/watch/computer remote for the
  hardware unit itself.
- **Elgato's own marketing page** (elgato.com/us/en/explorer/products/teleprompter/...) was not
  separately fetched this pass beyond the marketplace and FAQ pages above; treat the Camera
  Hub/Stream Deck picture as the load-bearing one.

### Teleprompter Premium (Joe Allen / JoeAllenPro), fetched 2026-09-25

- **Elgato integration, quoted from JoeAllenPro's own support article**: *"Teleprompter Premium is
  fully compatible with Elgato Prompter, allowing you to use our professional Teleprompter
  software with Elgato Prompter."* Connection is over USB‑C (iPhone Lightning needs an adapter
  cable to the HDMI signal); operating mode is **"External Display Mode"** on iPad/iPhone versus
  **"Duplicate Window mode"** on Mac. The article gives no further configuration detail beyond
  connecting the cable.
- **Controls (search-aggregated from App Store/AppGrooves summaries, moderate confidence, not a
  direct first-party fetch of the app's own in-app help):** text size and colour customisable;
  **−/+ buttons** to adjust text size while reading; **Mirror text horizontally** in Settings,
  described as flipping the script "so it reads correctly in a teleprompter's reflective glass" —
  consistent with the corpus's unanimous "mirror = beam-splitter compensation" finding; a
  **countdown timer** before scrolling starts, "with the option to drag the slider upwards to
  enable a countdown up to 30 seconds"; customisable background colour; adjustable side margins;
  **continuous or paging** scroll modes.
- Not found this pass, first-party: dragging text to scrub, jump-to-point, line spacing, cue/
  eye-line marker, rotation/landscape lock, keep-screen-awake, second-device remote, Bluetooth
  keyboard mapping. (These may exist; the search-aggregated summary did not surface them and the
  app's own help pages were not reached directly.)

### Parrot Teleprompter (Padcaster), fetched 2026-09-25 (direct fetch of padcaster.com succeeded)

Quoted directly from Padcaster's own product page:

- **Speed, size, colour**: *"Control the scroll speed, size and color of your text."*
- **Speed range**: *"100 different speed options."*
- **Font size range**: *"Adjust the font size at any time with 100 different options."*
- **Margins**: *"Control the margins to fit your screen size."*
- **Mirror**: *"Turn mirror mode on or off"* — framed, per the page, for use *"if you're using
  optional teleprompter hardware such as the Padcaster Parrot Teleprompter"* (a beam-splitter rig),
  matching the corpus's unanimous finding.
- **Bluetooth remote**: *"a Bluetooth remote control that is compatible with the Padcaster Parrot
  App, so you can pause, play, fast forward and rewind while you speak"* — four mapped functions
  on a physical Bluetooth remote: pause, play, fast-forward, rewind.
- **Rig**: the **Padcaster Parrot Pro Teleprompter Kit** *"mounts to almost any size camera lens"*
  and *"holds your phone so that when you're reading text from the Parrot Teleprompter, you are
  looking directly at your camera lens"* — a phone-as-prompter-beside-the-lens rig (see Q3).
- Not found on this page: start/pause as a distinct control from the Bluetooth remote's play/pause
  (presumably also on-screen, not itemised), dragging text, jump-to-point, line spacing, cue/
  eye-line marker, countdown, vertical mirror (only "mirror mode" toggle, axis not specified),
  rotation lock, keep-awake, second-device (non-Bluetooth-remote) control.

### Teleprompter Pro (guide.teleprompterpro.com/teleprompter/settings/ and /remote-control/), fetched 2026-09-25

Direct fetch of the settings page succeeded (first-party published user guide); exact labelled
controls:

- Text: **Font**, **Size** (`–`/`+`), **Line Spacing** (`–`/`+`), **Margins** (slider).
- Display: **Background** colour (with preset saving), **Cue Indicator** (line or arrow), **Show
  Clocks** (elapsed/remaining toggle), **Mirroring** (vertical and horizontal flip, separately),
  **Persist While Editing** (keeps mirrored text mirrored during edits).
- Scrolling: **Tap to Scroll**, **Hide Controls While Scrolling**, **Dragging Stops Scrolling**
  (i.e. touch-dragging the text pauses the auto-scroll — the closest first-party statement found
  of "dragging the text" as a control, framed as an interrupt, not a scrub-forward/back control),
  **Timed Scrolling** (set a target duration), **Scroll Mode** (Continuous or Paging), **Countdown
  timer** (slider, up to 30s).
- Advanced: **Remote Control** (its own setup menu — see below), **Live Updates** (cloud sync
  across devices), **External Display Mode** (drive a connected external screen, e.g. Elgato
  Prompter's glass, directly from iPhone/iPad), **Video recording**, **Auto Captions**.
- Rotation/landscape lock and keep-screen-awake were **not found** as named settings on this page.

### GlideGear AI Teleprompter Pro (glidegear.net + App Store), fetched 2026-09-25, search-aggregated

- **Bluetooth remote**: *"supports controlling everything remotely with a Bluetooth remote or
  controller"*; play/pause, start/stop recording, scroll up/down, speed up/slow down, font size,
  jump to beginning or end — **9 customisable functions** total per the vendor's own count. Pairs
  "with no extra apps or adapters required."
- **Second-device (WiFi) control, and a distinctive two-way "Master/Receiver" model**: *"A second
  device can be linked via WiFi through the app, allowing for dual-device control of the
  teleprompter"*; *"both Master and Receiver devices can be used to control the teleprompter on the
  other devices in your session, including making script edits."* This is a richer second-device
  model than the other apps found — not just a one-way remote, but either paired device can drive
  the other, including live script edits, not only playback.
- **Free remote via subscription**: US customers subscribing to the app can redeem a coupon for a
  physical Bluetooth remote (glidegear.net/pages/remote-control).
- Font size, start recording, scroll and speed are all named as remote-controllable; other
  controls (mirror, margins, line spacing, countdown, cue marker) not itemised in what was
  surfaced this pass — the app listing focuses on AI features (auto-scroll-by-voice, script
  generation) more than the manual control surface.

### PrompterPeople (prompterpeople.com), fetched 2026-09-25, search-aggregated

PrompterPeople is primarily a hardware vendor (rigs, glass, remotes); its software surface:

- **TeleScroll / TeleScroll Pro / TeleScroll Remote.** TeleScroll Pro (Windows/macOS) *"turns your
  second display into a separate prompter screen, while your main screen remains the full control
  center for the prompter operator"* — i.e. the classic operator-screen / talent-screen split,
  computer-side. **TeleScroll Remote is described as "a free download to control TeleScroll on
  both desktop and smartphone/tablet for iOS"** — a phone/tablet acting as the remote for a
  desktop-run prompter.
- **Flex / Flex Plus (iPad and tablet teleprompter hardware).** Ships with **a Bluetooth wireless
  keyboard remote**, and the product line is described as **"self-contained prompting with no need
  to connect to a laptop"** — i.e. the iPad itself is both the display and, via the Bluetooth
  keyboard, directly controllable, no second device required for the base case.
  Also see **Prompter Pal** (iPad Pro / Surface Pro rig) as a second named PrompterPeople product
  in the same family.
- **Remotes (prompterpeople.com/remotes/).** The vendor's own remotes page was not fetched in
  full detail this pass; the search summary names **foot pedals, Bluetooth wireless remote
  keyboards, and wired/wireless remote controls** as the product family. Not itemised: exact key
  mappings.
- Not found this pass: a first-party page itemising PrompterPeople's on-screen touch controls
  (font size, mirror, margins, etc.) — PrompterPeople's own marketing leans on hardware, and the
  app-level control surface was not directly reached; flagged for a follow-up fetch if this
  vendor turns out load-bearing.

### Teleprompter.com — fuller pass, fetched 2026-09-25 (direct fetch of several FAQ pages succeeded)

- **Font size**: on iOS/macOS/Android, tap the script, then the **"aA" icon** bottom-right opens a
  **font size slider bar**; on the web app, a **"Tt" icon with a slider bar** does the same,
  reachable both while preparing the script and while recording. (Matches the corpus's prior
  finding — a slider, not steps.)
- **Bluetooth remotes, named**: Teleprompter.com's own FAQ names two it has directly tested —
  quoted: *"we recommend the Satechi R1 Bluetooth Presentation Remote"* and the **Logitech R500s
  Laser Presentation Remote**, *"we have tested these remotes with our app, and they work
  perfectly."* General compatibility: *"Any presentation remote that supports Bluetooth 5.0
  connectivity should work with our app"*, but **"2.4GHz remotes will not work on iOS devices due
  to compatibility issues."** Once connected (via the phone's own Settings ▸ Bluetooth, standard
  OS pairing, no special code), **each remote button is user-customisable** to: start/stop
  playback or recording, scroll forward/backward, increase/decrease speed.
- **Apple Watch as a second-device remote — confirmed, first-party, with real detail.** Quoted:
  *"If you have an Apple Watch, the remote on the watch should work automatically. All you need to
  do is open a script on your phone and open the Teleprompter app on your Apple Watch."* It is
  scoped to controlling the Watch's own paired phone only: *"currently only available if you are
  trying to remotely control your own device."* No pairing code — automatic, because the two
  devices are already Watch-paired. **What the Watch screen shows/does**: start/stop playback,
  scroll backward and forward, jump to the script's beginning, and modify playback speed, with
  **"the digital crown for more precise speed adjustments"** — a hardware-dial speed control
  distinct from every touchscreen app's tap/slider speed controls found elsewhere in this pass.
- **Other named remotes (FAQ topic index, titles only, pages not all individually fetched)**: game
  controllers (Xbox/PS4/PS5) over Bluetooth or USB‑OTG on Android; foot pedals, **AirTurn Duo 500
  and Quad 500** named; **"Disable Automatic Camera Tracking (Center Stage)"** — a topic about
  iPad's own Center Stage camera auto-framing interacting with the app, not a prompter control
  itself, kept here as a found-along-the-way iPad-specific interaction.
- **Sync scrolling and recording**: script only starts scrolling once recording begins (already
  noted in the first pass on this app).
- **Cross-reference note (uncertain, flagged):** an earlier fetch of `cueprompter.com` this pass
  returned text claiming CuePrompter has a "premium tier" called Teleprompter.com with "remote
  control from your iPhone or Apple Watch." CuePrompter and Teleprompter.com read, from their own
  separate sites, as distinct products (matching the corpus's separate treatment of them), so this
  may be the fetch tool conflating an on-page cross-promotion/ad with CuePrompter's own product.
  **Recorded as could-not-verify** which company actually said it; the Apple Watch claim itself is
  independently confirmed above, directly from teleprompter.com's own FAQ, regardless of that
  conflation.

### Web-based prompters

**Speakflow** (speakflow.com), fetched 2026-09-25, direct fetch, marketing-page depth only:

- **Scroll modes**: *"Scroll using your voice or manually. You're in control"* — manual mode
  exists alongside voice-follow (voice-follow excluded here per the owner's no-listening rule).
- **Second-device "Remote" feature — confirmed, and it names phone-controls-tablet by name.**
  Quoted: *"Sync your script across devices with Remote"*, and, most specifically: **"Scroll your
  tablet from your phone...or your phone from your computer. You're in control with Remote."**
  This is the clearest first-party statement found in this whole pass of the exact rig the task
  asked about — one device (phone) as the remote, a second (tablet) as the on-set prompter — named
  as a shipped feature, not inferred.
  No detail on pairing method (code/Wi-Fi/link) or the remote screen's exact buttons was
  surfaced from the marketing page; the product's own `/docs` was linked but not fetched this
  pass (WebSearch budget was exhausted before a follow-up could be queued; flagged below).
- Not found on the marketing page: start/pause as distinct from voice-follow, font size, margins,
  colours, mirror, countdown, cue marker, rotation lock, keep-awake — likely exist in-app but the
  public marketing page does not itemise them.

**CuePrompter** (cueprompter.com), fetched 2026-09-25, direct fetch:

- **Device reach, quoted**: *"Works on any device"* including *"phone, tablet, laptop, or
  desktop"* through *"any modern browser"* — no install, matching the corpus's prior finding of a
  pure-browser tool.
- **Script in**: *"paste your script and go"* — text paste, no file import described.
- **Controls (reused/consistent with the corpus's own prior direct check)**: scroll speed
  (matched to speaking pace), Mirror mode (*"flip the text for use with physical teleprompter
  glass and beam splitter setups"* — consistent with the unanimous beam-splitter-only framing),
  colour themes named as **white-on-black, black-on-white, or yellow-on-black**, font sizing via
  Big/Small controls, prompter width (Narrow/Wide/Max) and height (High/Low), and a Mirror/Normal
  text-alignment toggle.
- **Remote/second-device**: **not found** as a CuePrompter-native feature — the fetch's mention of
  "remote control from your iPhone or Apple Watch" attached to a different named product (see the
  flagged cross-reference note under Teleprompter.com above); treat CuePrompter itself as **no
  second-device remote** until directly re-verified.
- CuePrompter is the clearest **precedent for "a prompter that is just a web page, works on a
  phone's own browser with no install, and the script is pasted in"** — the nearest single
  precedent to what a browser-based studio prompter lens already is.

**Other browser prompters with a remote — not found this pass.** The task asked for "any other
browser prompter you find with a remote." WebSearch's session budget was exhausted (200/200 calls
used session-wide, mid-pass — see "Not found") before a broader sweep beyond Speakflow and
CuePrompter could run. `telepromptermirror.com` surfaces in the existing corpus
(`teleprompter-apps-and-view-controls.md`) as a keyboard-driven prompter-software list page, not
itself a remote-controlled web prompter; not re-checked for a remote feature this pass.

---

## Question 2 — control from a second device (synthesis)

Findings are reported per-app above; this section pulls them into one table plus the Bluetooth
keyboard-mapping picture.

### Reused from corpus

`teleprompter-apps-and-view-controls.md`'s wide pass names the real convention for keyboard
control across apps: **Space = play/pause, arrows = speed (and font size), Esc = rewind/back to
top, R = reset, Cmd1–9 = jump to segment**, reverse arrow to scroll backward; **Speakflow** (there,
web-search-aggregated) ships a speed slider plus **number keys 1–9 and +/−**. Autocue (broadcast)
takes speed from *"wired/wireless hand or foot control, mouse, or keyboard."* Second-device
remote, foot pedal, clicker and gamepad were explicitly marked **out of scope** for the studio's
already-decided reading-experience subset (hardware, ADR 0083) — this pass's brief is to document
the landscape regardless, for the owner's separate phone/tablet-hardware question.

### Second-device pairing and remote-screen contents, by app (this pass, direct)

| App | Pairing | What the remote screen/device shows |
|---|---|---|
| **PromptSmart Pro Remote Control** | Wi-Fi or mobile hotspot; no code shown in the listing; repeat pairings between the same two iOS devices are said to get faster/easier | Mirrors the prompter display; tap-forward, tap-backward, start/stop, return-to-beginning |
| **GlideGear AI Teleprompter Pro** | Wi-Fi, app-to-app; a symmetric **Master/Receiver** model | Either paired device can control the other — playback AND live script edits, not just transport |
| **Speakflow "Remote"** | Not stated (no pairing mechanic surfaced) | Scrolls a tablet from a phone, or a phone from a computer — cross-device sync scroll, named explicitly |
| **Teleprompter.com + Apple Watch** | Automatic — because the Watch is already OS-paired to its own iPhone; scoped to *"your own device"* only, no cross-user pairing | Start/stop, scroll back/forward, jump to start, speed — **plus the digital crown as a physical speed dial**, the one non-touchscreen speed control found in this whole pass |
| **Teleprompter.com + Bluetooth remote** | Standard iOS Settings ▸ Bluetooth pairing, no app-specific code; **Bluetooth 5.0 required, 2.4GHz remotes explicitly do not work on iOS** | Each physical button is user-mapped to start/stop, scroll forward/back, or speed up/down |
| **PromptSmart (base app)** | Bluetooth, for the Android remote and the Pro app | Keyboard-style mapping: up/down = one line, page-up/down = full screen, home = top, end = end of segment |
| **PrompterPeople TeleScroll Remote** | Not detailed (search-aggregated only) | Described as controlling TeleScroll "on both desktop and smartphone/tablet for iOS" — a phone/tablet as the remote for a desktop-run prompter |
| **PrompterPeople Flex/Flex Plus** | Bluetooth (a bundled wireless keyboard) | Not a second **screen** — a physical keyboard remote paired directly to the self-contained iPad rig |
| **Parrot Teleprompter (Padcaster)** | Bluetooth, a dedicated remote compatible with the app | Four mapped functions: pause, play, fast-forward, rewind |
| **GlideGear Bluetooth remote** | Bluetooth, "no extra apps or adapters required" | 9 customisable functions: play/pause, start/stop recording, scroll up/down, speed up/slow down, font size, jump to beginning/end |
| **Elgato Prompter** | No Bluetooth remote ships; **Stream Deck** (a USB/software computer accessory) is the named remote path | Per-button actions via the Camera Hub Stream Deck plugin; not a phone/tablet/watch remote at all |

### Named Bluetooth remotes/keyboards across this pass

**Satechi R1 Bluetooth Presentation Remote** and **Logitech R500s Laser Presentation Remote**
(both directly named and vendor-tested by Teleprompter.com); **AirTurn Duo 500 / Quad 500** foot
pedals (Teleprompter.com); a bundled, unnamed Bluetooth wireless keyboard remote (PrompterPeople
Flex/Flex Plus); a bundled, unnamed Bluetooth remote compatible with the app (Padcaster Parrot);
Elgato's own Stream Deck (not Bluetooth — USB/software, computer-only). The task's example names
(Satechi, Elgato, a foot pedal) are each independently attested: **Satechi** directly by
Teleprompter.com, **Elgato** via Stream Deck (not a remote in the Bluetooth-clicker sense — a
software/hardware control-panel product), and **a foot pedal** via AirTurn, named twice
(Teleprompter.com's FAQ index, and the general teleprompter-hardware landscape).

### The two distinct mechanisms behind "a Bluetooth remote" (web-platform framing, feeds Q4)

Two structurally different things are being called "a Bluetooth remote" across this evidence, and
they reach a web page through different channels — this matters for what a **browser-based**
studio prompter can and cannot pick up:

1. **HID keyboard-emulating clickers** (presentation remotes like Satechi/Logitech, most foot
   pedals, PrompterPeople's bundled keyboard remote). These pair as an ordinary Bluetooth
   keyboard at the OS level and fire standard `keydown`/`keyup` `KeyboardEvent`s indistinguishable
   from a physical wired keyboard — this is the mechanism the corpus's own keyboard-mapping
   finding (Space/arrows/Esc/R/Cmd1‑9) rests on, and it works in a plain web page with no special
   API, confirmed structurally by how these remotes are described as pairing (standard OS
   Bluetooth settings, then "customise each button") rather than through any app-specific
   protocol.
2. **Platform media-transport keys** (lock-screen/notification play-pause-next controls, some
   headset/remote hardware keys) — MDN's own Media Session API page, quoted: these are *"Hardware
   keys found on keyboards, headsets, and remote controls"* and *"software keys found in
   notification areas and lock screens,"* routed through `navigator.mediaSession.setActionHandler`
   action names (`"play"`, `"pause"`, `"nexttrack"`, etc.), **not** through ordinary
   `KeyboardEvent` — a web page only receives these if it has registered a Media Session (which
   normally requires an active `<audio>`/`<video>` element). **Not found this pass**: which class
   any specific named remote (e.g. Satechi R1) actually belongs to — the vendor pages describe
   user-customisable buttons but not which OS-level channel they use; the safer working
   assumption for a web prompter, absent a specific test, is class 1 (ordinary keyboard events),
   since that is how every named clicker/remote in this pass is described as pairing (standard
   Bluetooth keyboard settings), and per-app keyboard mapping (corpus, Speakflow's own numbered
   keys) already treats them as ordinary key input.

---

## Question 3 — rigs: beam-splitter, phone-on-tripod, tablet-for-separate-camera

### Reused from corpus

The unanimous four-app finding already on record: mirror mode exists **solely** to compensate for
a physical beam-splitter/glass rig (Elgato, PromptSmart, Parrot, Teleprompter Pro all say so in
their own words) — a rig-hardware feature, not a taste preference. The studio's own prior decision
(`TeleprompterLens.tsx:34-36`, ADR 0036, the writer-facing Help page) already declines to draw a
mirror control for exactly this reason: the studio cannot know what hardware, if any, is attached.

### Beam-splitter rigs — how a phone or tablet mounts into one

- **Elgato Prompter**: the hardware unit has its **own physical glass and its own screen**; a
  phone mounts into its **L-bracket** as the **recording camera** (behind the glass), via a
  separately-sold **¼" Smartphone Mount**, not as the prompter display — the prompter's screen is
  driven by Camera Hub (Mac/PC) or directly by an iPhone/iPad in **External Display Mode**. So
  "phone in an Elgato rig" splits into two different roles depending on which part of the rig it
  plays: display-driver (via cable, External Display Mode) or on-glass camera (via the mount).
- **Padcaster Parrot Pro Teleprompter Kit**: the classic single-phone beam-splitter shape — it
  *"mounts to almost any size camera lens"* and *"holds your phone so that when you're reading
  text from the Parrot Teleprompter, you are looking directly at your camera lens"* — here the
  phone **is** the prompter screen, reflected in the glass, with the camera lens (a separate
  camera, not the phone's own) positioned behind/through the glass. Mirror mode in the app exists
  for exactly this kit, per Padcaster's own page.
- **PrompterPeople Flex/Flex Plus and Prompter Pal**: iPad/tablet-class rigs, described as
  **"self-contained prompting with no need to connect to a laptop"** — the tablet is both the
  prompter glass's display source and, via the bundled Bluetooth keyboard, directly controllable
  without a second device.
- **CuePrompter / Teleprompter Pro / Teleprompter.com / PromptSmart**: all ship a software mirror
  toggle (horizontal and, where offered, vertical) for use with **third-party, unbranded**
  beam-splitter glass the reader supplies themselves — none of these vendors sell their own glass,
  so their mirror control is rig-agnostic software support for whatever glass the reader owns.

### Phone as the prompter on a tripod beside the camera (no glass, no rig)

- **Teleprompter.com's own settings guide** (already fetched): *"Users maintain eye contact with
  the device positioned near the camera lens"* — the plain, glass-free setup: the phone (running
  the prompter) sits on its own small tripod or clamp immediately beside/above the actual camera,
  and the presenter reads while looking just off-lens at the phone. No special rig hardware beyond
  a tripod/mount is implied by this sentence.
- This is also the assumed set-up for every app's own basic recording flow (BIGVU, Parrot,
  PromptSmart) when no beam-splitter hardware is named: the phone's own front camera (or a
  separate camera positioned similarly) records while the phone itself shows the scrolling text.

### Tablet as the prompter for a separate camera

- **PrompterPeople TeleScroll Pro**: *"turns your second display into a separate prompter
  screen, while your main screen remains the full control center for the prompter operator"* — a
  computer-driven version of the same idea (operator screen vs. talent/prompter screen), the
  precedent shape for "one device is the reader-facing prompter, a different device/screen is
  where control happens," which the app-based second-device remotes (PromptSmart Remote,
  GlideGear, Speakflow Remote, Teleprompter.com+Watch) all reproduce on phones/tablets instead of
  a computer's dual monitors.
- **Elgato's "External Display Mode"** is the same shape again: an iPad or iPhone drives the
  Elgato Prompter hardware's own screen as an external display, i.e. the phone/tablet is the
  control/source device and the Prompter's glass-mounted screen is what the talent actually reads
  — the roles are split across two physical screens even though only one app (Teleprompter
  Premium, or Camera Hub) is "running" the show.
- **Not found**: any app's own documentation describing, in so many words, "mount a tablet beside
  a second, separate camera as its own prompter, independent of any beam-splitter" as a named,
  recommended configuration — every rig-specific instruction found ties the tablet/phone either to
  a beam-splitter kit (Elgato, Parrot) or to being the camera-adjacent device itself (Teleprompter
  .com's tripod-beside-camera sentence). This exact phrasing ("tablet for a separate camera") may
  simply be treated by every vendor as the same case as "phone on a tripod beside the camera,"
  just with a bigger screen — no vendor draws a line between the two.

---

## Question 4 — the web platform, for a prompter in a browser on iPhone, iPad and Android

All findings in this section are read directly from MDN's own browser-compat-data (BCD) — fetched
as raw JSON via `raw.githubusercontent.com/mdn/browser-compat-data` (the same data MDN's compat
tables render from; WebFetch's HTML rendering of the live MDN pages could not surface the compat
tables themselves, which load client-side, so the raw BCD source files were fetched directly with
`curl` instead — quoted exactly, with the `notes` fields verbatim) — plus Apple's own archived
WebKit documentation and one WebKit.org release-notes post. Dates checked: 2026-09-25.

### Screen Wake Lock API

Source: `api/WakeLock.json`, MDN BCD, fetched 2026-09-25
(`mdn_url: https://developer.mozilla.org/docs/Web/API/WakeLock`).

- **Safari desktop**: `version_added: "16.4"`.
- **Safari iOS — two states, exact BCD entries**:
  - `{"version_added": "16.4", "version_removed": "18.4", "partial_implementation": true, "notes": "Does not work in standalone Home Screen Web Apps. See bug 254545."}`
  - `{"version_added": "18.4"}` (full support from Safari iOS 18.4 on).
  - **Plain reading: from iOS 16.4 to 18.3, Wake Lock exists in Safari's own browser tab but is
    explicitly broken in a home-screen-installed (standalone) web app — exactly the shell a studio
    PWA would run in on a phone. Only from iOS 18.4 onward does it work in that installed shell
    too.** This is the single most load-bearing fact in this section for a prompter meant to be
    added to the home screen and kept awake during a read.
  - The bug is a public WebKit bug: `webkit.org/b/254545`, cited by MDN itself (not independently
    re-fetched this pass; recorded as MDN's own citation, first-party enough since it is MDN's own
    compat note, not a third party's guess).
- **Chrome for Android / WebView Android**: mirror Chrome desktop, `version_added: "84"`.
- **Firefox / Firefox for Android**: `version_added: "126"`.
- Cross-checked against `caniuse.com/wake-lock` (search-engine-rendered summary, secondary):
  agrees Safari iOS support "began with 16.4" but did not itself surface the standalone-web-app
  caveat — the BCD `notes` field is the only source that surfaced that caveat this pass.
- General API behaviour (from the earlier WebFetch of the MDN prose, secondary confidence since
  the compat table itself wasn't visible to that fetch but the prose was): requires a **secure
  context (HTTPS)**; only a **visible/active document** can acquire or hold a lock — a lock is
  automatically released when the tab/app is backgrounded, and the documented pattern is to
  **re-acquire the lock on the `visibilitychange` event** when the page becomes visible again;
  governed by a `screen-wake-lock` Permissions-Policy directive, default `self`.

### Fullscreen API — `Element.requestFullscreen()`

Source: `api/Element.json`, MDN BCD, fetched 2026-09-25
(`mdn_url: https://developer.mozilla.org/docs/Web/API/Element/requestFullscreen`).

- **Safari desktop**: `version_added: "16.4"` (unprefixed); an older `-webkit-` prefixed version
  from Safari 5.1.
- **Safari iOS — exact BCD entry, quoted verbatim**:
  ```
  {
    "version_added": "16.4",
    "partial_implementation": true,
    "notes": [
      "Only available on iPad, not on iPhone.",
      "Shows an overlay button which can not be disabled. Swiping down exits fullscreen mode, making it unsuitable for some use cases like games."
    ]
  }
  ```
  Plus an older `-webkit-` prefixed entry from Safari iOS 12 carrying the same "iPad, not iPhone"
  restriction. **This directly confirms the task's own suspicion: the standards-track Fullscreen
  API on iOS Safari works on iPad but is unavailable on iPhone at all**, not merely restricted —
  `partial_implementation` here means "supported on this platform-in-general but with the iPad-
  only carve-out," not "half-working on both." Where it IS available (iPad), Safari shows its own
  **non-dismissable overlay button**, and a **swipe-down gesture exits fullscreen** — both
  relevant to any full-bleed reading-mode UI the studio might draw under real fullscreen on iPad.
- **`requestFullscreen({navigationUI, screen, keyboardLock})` options object**: `keyboardLock` and
  `navigationUI` options are both `version_added: false` on Safari iOS (unsupported), even where
  base fullscreen works (iPad) — so no keyboard-lock-while-fullscreen behaviour is available there
  either way.
- **webview_ios (an iOS in-app WKWebView, as opposed to Safari itself)**:
  `requestFullscreen` overall: `version_added: false` — **fully unsupported**, on iPhone or iPad,
  inside any iOS app that embeds web content via WKWebView (e.g. an in-app browser). Only Safari
  itself (and apps using `SFSafariViewController`, not covered by this entry) gets iPad-only
  support.
- **Chrome for Android / Firefox for Android**: mirror desktop, both fully supported (no iPhone-
  style carve-out — this restriction is Safari/iOS-specific, not a general mobile-browser
  limitation).
- **What actually works on iPhone Safari for fullscreen, found separately**: BCD's `api` tree has
  no tracked entry for the older, non-standard `HTMLMediaElement.webkitEnterFullscreen()` (the
  `<video>`-only native fullscreen iPhone Safari has supported for years) — checked directly in
  `api/HTMLVideoElement.json` and `api/HTMLMediaElement.json`, neither file contains a fullscreen-
  named member, so **BCD does not track this WebKit-only API and its version history could not be
  confirmed from this source**. Recorded as **could-not-verify from BCD**, not as "does not
  exist" — the general, secondary/pre-existing knowledge that iPhone Safari allows a `<video>`
  element to go fullscreen natively while blocking `Element.requestFullscreen()` for arbitrary
  elements is consistent with BCD's "only available on iPad, not on iPhone" note for the general
  API, but the video-specific mechanism itself needs a source beyond BCD to confirm precisely —
  flagged under Not Found.

### Screen Orientation API — reading orientation vs. `lock()`

Source: `api/ScreenOrientation.json`, MDN BCD, fetched 2026-09-25.

- **Reading orientation (the `ScreenOrientation` interface itself, `.angle`, `.type`, the
  `change` event)**: Safari desktop `version_added: "16.4"`; Safari iOS **mirrors** that (i.e.
  supported from iOS 16.4) — reading the current orientation and getting notified when it changes
  works in iOS Safari.
- **`ScreenOrientation.lock()` — exact BCD entry, quoted verbatim**:
  ```
  "safari": { "version_added": false },
  "safari_ios": "mirror"
  ```
  **`lock()` is unsupported in Safari on iOS (and on macOS) entirely — not partial, not
  version-gated, flatly `false`.** A prompter running as a web page in iOS Safari (or a home-
  screen PWA built on it) cannot programmatically lock the screen to landscape; the only lever
  left is the OS-level physical rotation-lock switch/Control Center toggle, which the page cannot
  set or query in a useful way.
- **Chrome desktop — a related, easy-to-miss trap**: `lock()` on Chrome desktop carries
  `"partial_implementation": true, "notes": "Always throws NotSupportedError"` — i.e. even Chrome
  itself refuses `lock()` outside of Android; the API is meaningfully Android-only across the
  whole industry, not just an iOS gap.
- **Chrome for Android**: `version_added: "38"`, no partial-implementation note — full support.
- **Firefox for Android**: current `version_added: "144"` (a 2025-era version number consistent
  with roughly monthly Firefox releases reaching the 140s by September 2026); two earlier,
  removed, partial-implementation eras are recorded in BCD (a `43`–`79` era, and a `79`–`144` era
  that "returns `NS_ERROR_UNEXPECTED`") — Firefox Android's `lock()` history is genuinely messy,
  but the CURRENT version does support it without caveats.
- **The manifest's own `orientation` member** (a declarative alternative to calling `lock()` from
  script) is likewise `version_added: false` for Safari and Safari iOS
  (`manifests/webapp/orientation.json`, fetched 2026-09-25) — so there is no declarative escape
  hatch either; orientation locking is simply not available to a web page on iOS by any route
  found.

### Web app manifest `display` member, and `apple-mobile-web-app-capable`

Source: `manifests/webapp/display.json`, MDN BCD, fetched 2026-09-25.

- **`display: "standalone"`**: Safari desktop `version_added: "17"`; **Safari iOS `version_added:
  "11.3"`** — supported, and supported much earlier on iOS than on macOS Safari.
- **`display: "fullscreen"`**: Safari desktop `version_added: false`; Safari iOS mirrors that —
  **flatly unsupported**. A manifest asking for `"display": "fullscreen"` is simply not honoured
  on any Safari, iOS included; iOS has no manifest-driven route to a true, chrome-free fullscreen
  home-screen app.
- **`display: "browser"` / `"minimal-ui"`**: `"browser"` is supported on Safari iOS since 11.3
  (same as standalone); `"minimal-ui"` is `version_added: false` on Safari/Safari iOS.
- **The older, non-standard, iOS-specific route — Apple's own archived documentation**
  ("Configuring Web Applications," `developer.apple.com/library/archive/...`, fetched 2026-09-25,
  first-party Apple, though an archived page — the current, non-archived replacement page
  returned 404 this pass), quoted verbatim:
  - *"Set the `apple-mobile-web-app-capable` meta tag to `yes` to turn on standalone mode."*
  - *"When you use this standalone mode, Safari is not used to display the web content —
    specifically, there is no browser URL text field at the top of the screen or button bar at
    the bottom of the screen. **Only a status bar appears at the top of the screen.**"* — i.e.
    even Apple's own "standalone" mode, old meta-tag or new manifest member alike, is never truly
    edge-to-edge: a status bar row always remains, consistent with the manifest BCD data showing
    `"fullscreen"` itself is simply not implemented.
  - `apple-mobile-web-app-status-bar-style` can recolour/minimise that remaining status bar (e.g.
    `content="black"` for a black bar), the closest iOS gets to "more fullscreen."
  - `window.navigator.standalone` is a **readable boolean** a page can check to detect it is
    already running in this installed, chrome-free mode.
  - The archived page **states no iPhone-vs-iPad difference** for any of this — unlike the
    Fullscreen API and orientation-lock findings above, standalone-mode behaviour reads as the
    same on both iOS device classes in Apple's own text.
  - The current (non-archived) MDN reference page for this same meta tag returned a 404 this pass
    (its URL slug appears to have moved under MDN's 2024/2025 PWA-docs reorganisation); not
    re-located within this pass's remaining budget — flagged under Not Found.
- **WebKit's own Safari 16.4 release notes** (webkit.org/blog/13878, fetched 2026-09-25) list
  Screen Wake Lock, Screen Orientation and the User Activation API together as features **"of
  particular interest to web app developers focusing on Home Screen web apps"** — WebKit's own
  framing corroborates that this whole cluster of APIs was shipped as a coordinated push
  specifically for installed home-screen PWAs, not general browsing — but the post itself does not
  discuss the Fullscreen API or the manifest's `orientation` member, so it does not resolve the
  iPhone/iPad Fullscreen carve-out or the orientation-lock gap; those come from BCD alone.

### Keyboard events from a Bluetooth remote or keyboard, in a web page

- **Ordinary Bluetooth HID keyboards/clickers fire standard `KeyboardEvent`s.** MDN's own
  `KeyboardEvent` page (fetched 2026-09-25) does not itself state a Bluetooth-vs-wired distinction
  (not found, explicitly), but its own caveat is telling by omission: *"Keyboard events may not be
  fired if the user is using an alternate means of entering text, such as a handwriting system on
  a tablet or graphics tablet"* — the exception list names alternate INPUT METHODS (handwriting,
  stylus), not alternate keyboard TRANSPORTS; a Bluetooth keyboard is, to the OS and thus to the
  page, simply another keyboard. This is consistent with how every remote/clicker in this pass is
  described as pairing (standard OS Bluetooth-keyboard settings, then "customise each button" to a
  key) and with the corpus's own confirmed keyboard-mapping convention (Space/arrows/Esc/R).
- **Platform media-transport keys are a separate channel, and do NOT arrive as `KeyboardEvent`s.**
  MDN's Media Session API page (fetched 2026-09-25), quoted: action handlers let a page *"access
  platform media keys"* — *"Hardware keys found on keyboards, headsets, and remote controls"* and
  *"Software keys found in notification areas and lock screens of mobile devices"* — routed via
  `navigator.mediaSession.setActionHandler("play"|"pause"|"nexttrack"|...)`, explicitly **not**
  through `keydown`/`keyup`. A web page only receives these if it registers a Media Session,
  which in practice requires an active `<audio>`/`<video>` element — a teleprompter with no media
  element would not receive lock-screen or headset transport-button presses through this channel
  at all, only through channel 1 (ordinary keyboard events) if the specific remote happens to be a
  keyboard-emulating one rather than a media-key one.
- **Not found, this pass**: a first-party statement of which channel (HID keyboard vs. media-
  transport key) any SPECIFIC named remote in this evidence (Satechi R1, Logitech R500s, the
  PrompterPeople/Parrot/GlideGear bundled remotes) actually uses at the OS level. Every vendor
  description is consistent with channel 1 (plain keyboard pairing, per-button "customise to a
  key" language), which is the working assumption recorded in Q2 above, but none of the vendor
  pages state the underlying HID protocol explicitly.

---

## Voice-follow — named where it exists, and excluded per the owner's rule

Per the task's scope note, the studio will build nothing that listens to the reader. Recording,
for completeness, every voice-follow feature this pass surfaced, by name, and its manual
alternative (already detailed above under each app):

- **PromptSmart Pro/Studio — VoiceTrack.** The app's signature feature; listens to speech and
  scrolls at the speaker's live pace, pausing when the speaker pauses. **Excluded.** Manual
  alternative: "Scroll text" mode in Script Settings, plus the Studio Edition preset-speed slider.
- **Teleprompter.com — voice-follow, one of four named scroll modes** (the others: manual speed,
  timed, WPM). **Excluded**; manual speed and WPM modes are the non-listening alternatives.
- **BIGVU** — not found offering voice-follow in what this pass surfaced (its speed control reads
  as a plain adjustable rate); not a finding either way, just not seen.
- **CuePrompter's own page** attributes "voice-activated scrolling" to a separate premium product
  in its on-page text (the same passage flagged as could-not-verify under Teleprompter.com above)
  rather than to CuePrompter itself; CuePrompter's own base features are manual-speed only.
- **GlideGear** markets itself as an "AI Teleprompter" (script generation, presumably also
  auto-pacing features) — its voice/AI-follow mechanics were not itemised in what this pass
  surfaced; its Bluetooth-remote and manual scroll-speed controls are confirmed manual paths
  regardless.
- **RTL Teleprompter** (found under Arabic research, reused from corpus below) does not advertise
  voice-follow at all — its own App Store description lists only the ordinary manual set (speed,
  font size, spacing, alignment, touch/auto-scroll, mirror).

## Reused from corpus — the prompter parts of `arabic-read-aloud-and-handoff.md`

Read in full per the task's instruction; the load-bearing points for THIS pass's phone/tablet
question:

- **The market leader excludes Arabic by name.** Autocue's own QMaster 1.3 User Guide, quoted
  there: *"QMaster does not support Complex Languages, such as Arabic."* Autoscript, Telescript,
  Bodet and CuePrompter publish nothing on RTL support either way — a documentation vacuum across
  four vendors, not one thin site.
- **Every teleprompter convention this whole research thread has gathered — the font-size bands,
  words-per-line, mirror, reading position, focus/dim, lead-in padding — came from products that
  either exclude Arabic or never mention it.** Quoted directly from that entry: *"those are
  English numbers and were never Arabic numbers."* This bears directly on the phone/tablet
  controls catalogued in Q1 of this file: none of them were checked, by their own vendors, against
  Arabic or RTL text at all.
- **RTL Teleprompter** (App Store id6754408466, developer Recep Yusuf Tetik, v2.6, 2025-11-04),
  localised into Arabic among ten languages, lists an entirely ORDINARY control set in its own
  description — *"adjustable scroll speed, customisable font size and spacing, text positioning
  and alignment control, touch-to-scroll or auto-scroll, exposure compensation, dark or
  transparent background, orientation lock,"* and *"Beam Splitter Mode — Mirror text
  horizontally"* — i.e. it names **orientation lock** as a control (a NATIVE app, not a web page,
  so it is not bound by the Screen Orientation `lock()` limitations found in Q4 above) and reuses
  the same beam-splitter framing for mirror as every other app in this file. Its description names
  no Arabic-specific behaviour beyond the app's own name — the corpus's own read is that this is a
  market signal (RTL prompting is underserved enough to be a whole app's identity), not a source
  of new Arabic-specific controls.
- **No published source, in the corpus's own search, states whether any Arabic broadcast prompter
  shows or strips diacritics** — recorded there as a genuine, searched-both-languages gap, kept
  here as context for the studio's own prompter content (not this pass's own finding).

## Not found

- **A full first-party fetch of Teleprompter Premium's (Joe Allen) own in-app help pages.** Only
  App Store/AppGrooves search-aggregated summaries and JoeAllenPro's own Elgato-integration
  support article were reached; the app's own dedicated help/manual pages were not located or
  fetched directly. Missing, specifically: dragging text to scrub, jump-to-point, line spacing,
  cue/eye-line marker, rotation/landscape lock, keep-screen-awake, second-device remote, Bluetooth
  keyboard mapping for this app.
- **PrompterPeople's own page itemising its apps' touch controls** (font size, mirror, margins,
  etc.) — PrompterPeople's marketing is hardware-first; the app-level control surface (TeleScroll,
  TeleScroll Voice) was not directly reached, only named.
- **Any other browser-based prompter with a remote, beyond Speakflow and CuePrompter.** The
  session's WebSearch budget was exhausted mid-pass ("this session has used its web search budget
  (200 of 200 WebSearch calls)"), which cut off a planned broader sweep for more web-based
  prompters. Everything found after that point came from direct `WebFetch`/`curl` of URLs already
  known or guessed from prior results, not fresh search — a real, stated limitation on Q1's "any
  other browser prompter you find" instruction.
- **Elgato Prompter's own FAQ and "connect a smartphone" pages, in full.** Both 403'd on direct
  fetch and via the `r.jina.ai` proxy (matching the existing corpus's own note that Elgato's help
  pages 403); only partial content came through. Not confirmed from Elgato's own pages: whether
  the Prompter hardware's screen can be kept awake indefinitely, any rotation-lock behaviour, and
  the FAQ's full remote-control section (only the Stream Deck material surfaced).
  Elgato's main marketing page (`elgato.com/.../teleprompter/...`) was not separately fetched.
- **Which OS-level HID channel (keyboard-emulating vs. media-transport-key) any specific named
  Bluetooth remote (Satechi R1, Logitech R500s, PrompterPeople's bundled remote, Parrot's bundled
  remote, GlideGear's bundled remote) actually uses.** Recorded as a working assumption (channel
  1, ordinary keyboard events) in Q2/Q4, not a confirmed fact.
- **The precise mechanics of `HTMLMediaElement.webkitEnterFullscreen()`** (the non-standard,
  `<video>`-only native fullscreen iPhone Safari has long supported even though
  `Element.requestFullscreen()` is iPad-only) — not tracked in MDN's own browser-compat-data
  (`api/HTMLVideoElement.json`, `api/HTMLMediaElement.json` were checked directly and contain no
  fullscreen-named entries), so its version history could not be sourced from BCD. General
  pre-existing knowledge is consistent with it existing, but that is not a source found THIS pass.
- **The current (non-archived) MDN reference page for the `apple-mobile-web-app-capable` meta
  tag.** Returned 404 (`/en-US/docs/Web/HTML/Reference/Elements/meta/name/apple-mobile-web-app-capable`
  and the pre-reorganisation `/en-US/docs/Web/HTML/Element/meta/name/apple-mobile-web-app-capable`
  both 404'd). Apple's own ARCHIVED documentation was used instead and is quoted in full in Q4;
  MDN's current phrasing of the same fact was not independently cross-checked.
- **Whether the `standalone` display mode genuinely differs between iPhone and iPad** beyond what
  Apple's archived page states (it states no difference) — not independently re-verified against
  a second source.
- **Autocue's own mobile/phone-tablet prompter offering**, if any — Autocue is named in the
  corpus as broadcast hardware with keyboard/foot-pedal/hand-control speed input; whether Autocue
  has any phone/tablet-class product at all was not checked this pass (out of the apps list the
  task named, so not pursued, but flagged since "the web platform" section's framing of
  professional-vs-consumer prompters could use it as a contrast).
- **CuePrompter's mirrored/attributed "premium tier... remote control from your iPhone or Apple
  Watch" text** — could not confirm whether this is CuePrompter's own on-page cross-promotion
  content or a fetch-tool conflation with Teleprompter.com's separate, independently-confirmed
  Apple Watch feature. Recorded as could-not-verify; the Apple Watch feature itself IS confirmed,
  just not confidently attributed to CuePrompter as a brand.

## Found along the way

- **Teleprompter.com's Apple Watch remote uses the Digital Crown as a physical speed dial** — the
  only hardware rotary speed control found anywhere in this pass, distinct from every touchscreen
  app's tap/slider/stepper speed control.
- **GlideGear's "Master/Receiver" second-device model** is richer than every other app's
  second-device remote found: either paired device can control the other, including live script
  edits, not just playback — worth keeping as the outlier precedent if the studio ever wants
  two-way (not just one-way remote-to-prompter) control.
- **iOS blocks 2.4GHz Bluetooth presentation remotes outright** (Teleprompter.com's own FAQ:
  "2.4GHz remotes will not work on iOS devices due to compatibility issues... Bluetooth 5.0
  connectivity should work") — a real, named platform constraint for anyone recommending hardware
  to a reader, independent of anything the studio itself builds.
- **`window.navigator.standalone`** (Apple's own archived doc) is a readable boolean a web page
  can check to detect it is already running as an installed, chrome-free (status-bar-only) app —
  directly useful for any studio logic that wants to behave differently (e.g. skip a "keep this
  tab open" warning) when already installed.
- **WebKit shipped Wake Lock, Screen Orientation and User Activation together in Safari 16.4**,
  explicitly framed by WebKit itself as a bundle "of particular interest to web app developers
  focusing on Home Screen web apps" — useful context that Apple already sees "installed web app
  behaves like a native app" as one coherent problem, even though (per this pass's own findings)
  Wake Lock did not actually work correctly in that installed shell until iOS 18.4, three Safari
  major versions later.
- **Elgato's iPhone-as-camera role inside Camera Hub** (white balance/exposure/framing controls
  for "an Elgato webcam, Cam Link, or iPhone camera") is a second, entirely separate way a phone
  participates in a prompter rig beyond being the display — worth remembering if the studio's own
  phone-instruments work ever touches "use this phone as the camera" framing, even though that is
  out of scope for a pre-production writing studio.
