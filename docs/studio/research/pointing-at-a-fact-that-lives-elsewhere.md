# Pointing at a fact that lives somewhere else

**Provenance:** the model that wrote this entry was not recorded — it predates the provenance rule (ADR 0159, 2026-09-03).

**Index summary (moved from INDEX.md on 2026-09-03):** when the thing a writer wants is not on the surface they are looking at: **three vendors say the pointer must be actionable and none says pointing alone is enough** — Apple's HIG ("provide a button that opens that location automatically"), Microsoft's prescribed link text *and* URI, and VS Code's rule that a setting referencing another setting *must* use the linkable `#id#` form. The label is the DESTINATION'S NAME, never the path or "Learn more"; container first, then the row; and Android's answer to wanting a fact in two places — **one authoritative screen, several entry points, never two controls**, the missing half of ADR 0013's "one fact has one home". `>` spaced and unbolded is the only separator with a published rule (three vendors); **`▸` and `»` have none**. Direction words are a real Google-versus-Microsoft split, settled here by Arabic mirroring. The big negative result: **nobody publishes what the destination should do on arrival**, and no design system ships a "controlled elsewhere" component. Checked 2026-08-20; **as shipped** (F6 step 8, ADR 0050 §6b) — what the rules produced and three recorded divergences, in the entry's dated "As shipped" section.

_Checked 2026-08-20. Reuse this before searching the web; add to it — with a new date — when something here is re-verified or extended._

_The question: when the fact or setting a writer is hunting for does **not** live on the surface they are looking at, how do shipped professional tools tell them where it does live — and do they merely **point** ("that lives in Preferences ▸ Editing"), or do they **take** them there (a link that navigates, and reveals the row)?_

_Two sub-questions ride along, because they decide what the sentence actually looks like: what **separator** goes between the levels of a UI path, and does the sentence name the **container** (pane, tab, section) as well as the row?_

_The short answer is unusually clean: **three vendors independently say the pointer must be actionable, and not one of them says pointing alone is enough.** What none of them says is what the destination should do when the user arrives._

## How do you write "it lives over there"? The two published style rules

**Verdict: CONFIRMED, and Microsoft and Google agree on the mechanics almost exactly — the separator is the plain right angle bracket `>`, spaced, unbolded, and it is only allowed when the path is simple.**

**Microsoft** publishes the rule twice, once as advice and once as a table row. The advice: **"Consider abbreviating simple sequences by using right angle brackets. Include a space before and after each bracket, and don't make the brackets bold."** — example, `Select **Accounts** > **Other accounts** > **Add an account**.` The table row is stricter and is the more useful half, because it names the condition: the `>` is for **"Separating sequential steps. Use this approach only when there's a clear and obvious path through the UI and the selection method is the same for each step. For example, don't mix things that require opening, selecting, and choosing."** ([Microsoft Writing Style Guide — Writing step-by-step instructions](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/writing-step-by-step-instructions), updated 2026-03; [Microsoft Writing Style Guide — Describing interactions with the UI](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/describing-interactions-with-ui), updated 2026-02.)

**Google** gives the same separator and adds the markup: **"Put a nonbreaking space (`&nbsp;`) before each angle bracket. Don't bold each menu name separately; instead, enclose the entire sequence in a single bold tag… Wrap the angle bracket with a span tag and add an `aria-label` attribute with _and then_ text (for example, `<span aria-label="and then">></span>`)"** ([Google developer documentation style guide — UI elements and interaction](https://developers.google.com/style/ui-elements)).

**So `▸` and `»` have no published backing at all.** Neither vendor offers an alternative glyph; both name the ASCII greater-than sign specifically. This studio's records use `▸` in prose (`File ▸ Hand off`) and that is a house convention with no source behind it — fine for internal documents, but **if a path ever appears in the studio's own UI, `>` is the only separator with a rule behind it**, and it needs Google's `aria-label` treatment or Microsoft's warning applies.

**Microsoft's accessibility warning on the whole device is worth quoting in full, because it is a caution and not an endorsement:** "Screen readers might skip over brackets and read instructions such as **Menu** > **Go To** > **Folders** as *Menu Go To Folders,* which might confuse customers. Check with an accessibility expert before you use this approach." ([Microsoft, above](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/writing-step-by-step-instructions).) Google's `aria-label="and then"` is the concrete fix for exactly this, so the two pages are complementary rather than in conflict: use the bracket, but give the screen reader real words.

## Does the sentence name the container, and in what order?

**Verdict: CONFIRMED — location first, then the act; and yes, name the container. Both vendors say it, and Microsoft states it as a rule.**

Microsoft: **"Make sure that customers know where the action should take place before you describe the action."** — examples, "For **Alignment**, select **Left**." and "On the **Design** tab, select **Header Row**." And on procedures generally: **"If there's a chance of confusion, provide an introductory step that tells customers where to perform the action (for example, application, tool, or location in the UI)."** ([Microsoft — Writing step-by-step instructions](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/writing-step-by-step-instructions).)

Google nests the containers explicitly in its own example — "In the **Create metric** pane, do the following: In the **Metric type** section, select **Counter**" — and defines the vocabulary it is using: "A _section_ is a labeled grouping of options and controls, usually within a window, pane, or panel" ([Google — UI elements and interaction](https://developers.google.com/style/ui-elements)).

**For this studio:** a pointer sentence should read *container first, row last* — "In the Inspector's Keywords lane, …" — not "…, which is in the Inspector". This is the same shape as the greyed-reason sentences already in `commandFacts.ts`.

## The one place the two vendors disagree: direction words

**Verdict: MIXED, and it is a real disagreement, not a wording difference.**

- **Google forbids it outright**: **"Don't use directional language to orient the reader, such as _above_, _below_, or _right-hand side_. Phrases like those don't work well for accessibility or for localization"** ([Google — UI elements and interaction](https://developers.google.com/style/ui-elements); the same rule is repeated in [Google — Write accessible documentation](https://developers.google.com/style/accessibility)).
- **Microsoft permits it, conditionally**, in the very act of banning a different word: "Don't use *navigation pane* or *navigation menu* unless the term appears in the UI. **Use *left pane* or *left menu* instead if the use of a direction is appropriate**" ([Microsoft Writing Style Guide — navigate, navigation](https://learn.microsoft.com/en-us/style-guide/a-z-word-list-term-collections/n/navigate), updated 2026-04).

**For this studio the disagreement resolves itself**, and in Google's favour, for a reason neither page gives: **this product mirrors for Arabic** (already recorded in [`rtl-and-localization.md`](rtl-and-localization.md)). "The left pane" is false half the time. Name the pane — *Navigator*, *Inspector*, *Shelf* — never its side. That also happens to be Microsoft's preferred branch, since these panes *do* have names that appear in the UI, which is the condition its rule turns on.

## Microsoft's word for the act itself

**Verdict: CONFIRMED — the verb is "go to", and "navigate" is on the avoid list.**

"In most situations, avoid using *navigate* (verb) and *navigation* (noun or adjective) because they're formal words that might not localize well. Use simpler words instead." The replacement table gives ***go to*** for "Going directly to a webpage or website" and for "Going to a folder or file… if the action is direct", and in the interactions table **Go to** covers "Going to a tab or another particular place in the UI" ([Microsoft — navigate, navigation](https://learn.microsoft.com/en-us/style-guide/a-z-word-list-term-collections/n/navigate); [Microsoft — Describing interactions with the UI](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/describing-interactions-with-ui)). The word-list entry adds: **never abbreviate it to "nav"** — "it's slang".

## Does the pointer merely point, or does it take you there? — VS Code

**Verdict: CONFIRMED, and it is the strongest single answer in this pass — VS Code makes a cross-reference between settings a LINK, by rule, and gives the settings editor a URL so any pointer anywhere can navigate.**

Three separate mechanisms, all shipped:

1. **A setting that mentions another setting must link to it.** VS Code's internal authoring rules for setting descriptions are unambiguous: **"All references to other settings must be written in the following special format, which is rewritten into a link by the settings editor: `#editor.detectIndentation#`"** ([microsoft/vscode wiki — Setting Descriptions](https://github.com/microsoft/vscode/wiki/Setting-Descriptions)). It is a *must*, not a suggestion, and the point of the syntax is that the author cannot accidentally write inert prose — the name of the other setting becomes a working link automatically. Same page: "Settings should have a markdown-style link to documentation when relevant docs exist", and the honest limit, "Avoid using links in `enumDescriptions`, because they will not be clickable."
2. **Every setting has an addressable URL.** **"A settings URL enables you to navigate directly to a specific setting in the Settings editor from the browser. The URL is in the format `vscode://settings/<settingName>`"** — e.g. `vscode://settings/workbench.colorTheme` ([VS Code docs — User and workspace settings](https://code.visualstudio.com/docs/configure/settings)).
3. **The product hands you that URL.** "The gear icon alongside the setting opens a context menu with options to reset a setting to its default value, and to copy the setting ID, copy a JSON name-value pair, **or copy the settings URL**" ([VS Code docs, above](https://code.visualstudio.com/docs/configure/settings)). So the deep link is not an internal implementation detail — it is a user-facing affordance for *telling someone else where a setting lives*, and the way you tell them is by giving them something that navigates.

There is also a **search-filter** form for the same job: **"`@id`: find a setting based on the setting ID. For example, `@id:workbench.activityBar.visible`"** ([VS Code docs, above](https://code.visualstudio.com/docs/configure/settings)) — a pointer expressed as a query the settings editor already understands.

**Honest limit on the "reveal" half of the question.** The docs state that the URL *navigates directly to* the setting, but **no sentence in VS Code's published documentation says the arrived-at row is highlighted, flashed, or otherwise marked**. The only highlight the docs do describe is unrelated to deep links: "You can identify settings that you modified by the colored bar on the left of the setting, similar to modified lines in the editor" ([VS Code docs, above](https://code.visualstudio.com/docs/configure/settings)). Treat "the target row is visibly revealed" as **unsourced** — the sourced claim is only that the link scrolls/filters you to it.

**Also not found:** despite looking, no published VS Code documentation was located for the settings-editor strings "This setting is managed by…", "Modified elsewhere", or "Also modified in". Those may exist in the product, but they are **not documented**, and this entry does not claim them.

## Apple: the one published rule that answers the question outright

**Verdict: CONFIRMED, and it is the single most quotable line in this pass — Apple says that if you write the path in prose, you must ALSO ship the control that goes there.**

> **"If your app includes text that directs users to Settings, such as 'Go to Settings > MyApp > Privacy > Location Services,' provide a button that opens that location automatically."**
>
> — [iOS Human Interface Guidelines — Settings](https://codershigh.github.io/guidelines/ios/human-interface-guidelines/interaction/settings/index.html)

Two things about that sentence are worth not skimming past:

1. **It is not "instead of". It is "as well as".** The prose path stays — the writer still gets told *where* the thing lives, which is what makes it findable next time and findable by someone reading over their shoulder. The button is added so that the *this time* case costs one click instead of a hunt. This is the answer to "point or take": **both, in the same sentence.**
2. **Apple's own example uses `>` with spaces** — the same separator Microsoft and Google specify above, in a HIG example rather than a style guide. Three vendors, one glyph.

The surrounding HIG guidance is the reason the rule exists, and it is the same argument in cost terms: the system Settings app "is a central location for making configuration changes throughout the system, **but people must leave your app to get there. It's far more convenient to adjust settings directly within your app**"; "Your app's main screen is a good place for options that are essential or that change frequently. Secondary screens are better for options that change only occasionally"; and "Add only the most rarely changed options to the system-provided settings apps" ([iOS HIG — Settings, above](https://codershigh.github.io/guidelines/ios/human-interface-guidelines/interaction/settings/index.html); the same guidance is on the current [Apple HIG — Settings](https://developer.apple.com/design/human-interface-guidelines/patterns/settings) page, whose body renders client-side and could not be fetched — an honest limit on the citation, the same one this corpus already records for the navigation-bars page).

**Apple ships the mechanism, and calls it a deep link.** `UIApplication.openSettingsURLString` is documented as **"The URL string you use to deep link to your app's custom settings in the Settings app"**, with the discussion "Create a URL from this value and pass it to the `open(_:options:completionHandler:)` method to launch the Settings app and display your app's custom settings, if it has any" ([Apple Developer — `openSettingsURLString`](https://developer.apple.com/documentation/uikit/uiapplication/opensettingsurlstring)). So the HIG's "provide a button" is backed by a first-party API — the guidance is not aspirational.

**On the Mac the same deep link exists as a URL scheme, but it is not Apple-documented.** `x-apple.systempreferences:` opens System Settings at a named pane, and an **anchor** after `?` opens a specific section — the widely-cited example being `x-apple.systempreferences:com.apple.preference.security?Privacy_Camera` for Privacy & Security ▸ Camera. The pane identifiers for the sidebar live in `Sidebar.plist` inside System Settings.app. **Verdict: MIXED — the mechanism is real and in wide use, but every source found for it is community-maintained, not Apple** ([jaywcjlove — SystemSettings-URLs-macOS](https://github.com/jaywcjlove/SystemSettings-URLs-macOS); [rmcdongit — Apple System Preferences URL Schemes gist](https://gist.github.com/rmcdongit/f66ff91e0dad78d4d6346a75ded4b751); [MacMost — Mac System Settings Links](https://macmost.com/mac-settings-links); [Apple Developer Forums — SystemPreferences URL Scheme](https://developer.apple.com/forums/thread/761193)). Anyone relying on it should know it is undocumented and has broken across releases.

## Is a pointer that only points actually a problem? The usability case

**Verdict: CONFIRMED as a cost, but there is NO published study saying "wayfinding text is insufficient; the pointer must navigate". The argument has to be assembled, and this entry says so plainly.**

The nearest thing to a measurement is Nielsen Norman Group's **interaction cost**: "Interaction cost is the sum of efforts — mental and physical — that users must deploy in interacting with a digital product in order to reach their goals", and the list of what counts includes exactly the two things a point-only pointer imposes — **"Looking around in order to find relevant information"** and **"Memory load — the information that users must remember in order to complete their task"** — alongside reading, scrolling, comprehending, clicking, typing, waiting and **"Attention switches"**. The rule: "Usable sites minimize the interaction cost required to attain a variety of user goals" ([NN/g — Interaction Cost: Definition](https://www.nngroup.com/articles/interaction-cost-definition/)).

That is the honest form of the argument. A pointer sentence with no control converts one click into *remember this path → switch attention → look around → comprehend a second surface* — four of NN/g's nine named costs — for a saving of nothing. But NN/g does not write the specific rule; Apple does, in the HIG line quoted above.

**A second NN/g finding constrains what such a control should say**, and it cuts against a bare "Go there" affordance: **"link text should explicitly state that it leads to an action"**, and the practical reason — most users "read only the link text, and often read only the link text's first few words", so start with a word that says what happens ([NN/g — Command Links](https://www.nngroup.com/articles/command-links/)). NN/g's division of labour is worth recording because it is directly relevant: **"use links when users move between pages"**, while buttons handle commands that change state; command links are for **secondary** commands, because "users will scan the screen for a button when they're looking for the 'serious' or main commands". So a *go to where this lives* affordance is a **navigation** act, which by NN/g's own rule is link-shaped, not button-shaped — and Apple's HIG says "button". **Verdict on the control's SHAPE: MIXED, genuinely unresolved between the two sources.** What both agree on is that the label must name the destination.

## Microsoft: the same rule, and the only vendor that writes the link text for you

**Verdict: CONFIRMED — Microsoft not only says to link, it prescribes the exact label and the exact deep-link URI for one case.**

The case is a real one and worth reading closely, because it is the shape of pointer this studio keeps needing. An app that offers Light / Dark / Use system setting should, Microsoft says: **"add a hyperlink to the Colors page of Windows Settings where users can access and modify the current default app mode. Use the string \"Windows color settings\" for the hyperlink text and `ms-settings:colors` for the URI."** ([Microsoft Learn — Guidelines for app settings](https://learn.microsoft.com/en-us/windows/apps/design/app-settings/guidelines-for-app-settings), updated 2026-04.)

Three details in that one instruction:

- **The link text is the DESTINATION'S NAME, not a path and not an instruction.** "Windows color settings" — not "Go to Settings > Personalization > Colors", not "Click here", not "Learn more". The reader gets told what place they will arrive at.
- **The pointer is inline, in the same place as the setting it relates to.** It is not a footnote, not a help topic, not a tooltip.
- **It navigates.** The URI is given alongside the label, in the same sentence of guidance.

**The same page splits link from button exactly as NN/g does**: "**Hyperlinks**: To take the user to another page within the app or to an external website" versus "**Buttons**: To let users initiate an immediate action" ([Microsoft, above](https://learn.microsoft.com/en-us/windows/apps/design/app-settings/guidelines-for-app-settings)). That is two vendors against Apple's "button" wording, and it is enough to call the shape question: **a "the fact lives over there" affordance is navigation, so it is link-shaped.** Apple's HIG says button because its example is an iOS alert, where a button is the only affordance available.

**Microsoft publishes the deep-link table Apple does not.** The `ms-settings:` URI scheme is fully documented, page by page, and the guidance is explicit that pointing this way is the recommended behaviour, not merely a possibility: **"Launching to Settings is an important part of writing a privacy-aware app. If your app can't access a sensitive resource, we recommend providing the user a convenient link to the privacy settings for that resource."** ([Microsoft Learn — Launch Windows Settings](https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings), updated 2026-07.) The same page's sample code is the pattern in miniature — a sentence with the destination word itself as the link:

> "This app is not able to access the microphone. Go to **Settings** to check the microphone privacy settings." — where **Settings** is a `Hyperlink` with `NavigateUri="ms-settings:privacy-microphone"` ([Microsoft, above](https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings)).

Note what that sample does **not** do: it does not spell out the path to the microphone page in prose. It names the place in one word and makes that word the door. The path notation from the style guide is for *documentation*; a live pointer in the product names the destination and navigates.

**Two more rules on that settings-guidelines page that bear directly on this studio's own laws:**

- **"Display the same settings regardless of the app context. If some settings aren't relevant in a certain context, disable the `SettingsCard` by setting `IsEnabled` to `false`."** — settings do not move or vanish with context; they grey. This is the same law as ADR 0047, published by a third party.
- **"Add a descriptive message if one of the controls is disabled. Use the `Description` property of `SettingsCard` to explain why the setting is unavailable."** — and the greyed reason lives in the row's own description, not a tooltip. Also ADR 0047, independently arrived at. (The wording "unavailable" rather than "greyed" is Microsoft's own style rule, already recorded in [`disabled-controls.md`](disabled-controls.md).)

## If a fact is wanted in two places, do you copy it or point at it?

**Verdict: CONFIRMED, and Android's settings guidelines are the only source found that answers this head-on — POINT. One authoritative screen, several entry points, never two copies of the control.**

The Android Settings Design Guidelines are unusual in accepting the premise rather than dodging it: **"In some cases, it may be helpful to duplicate an individual setting on two different screens. Different situations can trigger users to change a setting, so including the setting in multiple places will help users find this item."** And then the mechanism, which is the actual rule: **"For duplicate settings, create a separate screen for the setting and have entry points from different places."** Their worked example is "Default notification sound", reachable from both the Notification screen and the Sound screen — as a linked destination from each, not as two controls ([Android Open Source Project — Settings design guidelines](https://source.android.com/docs/core/settings/settings-guidelines)).

The same page notes that settings search results carry **"the title, subtext (if available), and the breadcrumb location of the setting"** — i.e. even the search result tells you *where it lives*, not only what it is. A pointer names a place.

**For this studio:** this is the published backing for the workspace law ADR 0013 already asserts — *one fact has one home*. What Android adds is the missing half: **one home does not mean one door.** A fact may be reachable from several surfaces as long as every one of those is a link to the single place that owns it. That is the difference between a second entry point and a second source of truth, and it is the distinction to cite whenever someone proposes showing a value "here too, for convenience".

## When the surface has nothing because the fact lives elsewhere: the empty-state rule

**Verdict: CONFIRMED — an empty state that only explains is a dead end; the published rule is that it must carry the way onward.**

Carbon states it as a general rule: **"As a general rule, don't lead the user into a dead end. If there are useful next steps, include them."** And concretely: **"If there is an actionable next step, include a direct link in your message copy or a primary action button to make that action fast."** Plus the tone rule that keeps such a message from becoming a paragraph — **"Be specific about what will be available in the space when data is there. Keep words to a minimum so they are fast to read and act upon."** ([Carbon Design System — Empty states](https://v10.carbondesignsystem.com/patterns/empty-states-pattern/); the current [Carbon — Empty states](https://carbondesignsystem.com/patterns/empty-states-pattern/) page carries the same pattern but could not be fetched whole in this pass.)

Note that Carbon offers **either** an inline link in the copy **or** a primary action button — the same two shapes Microsoft and NN/g split between navigation and command, and Carbon does not force the choice.

## Does the destination REVEAL the row you were pointed at?

**Verdict: NO SOURCE FOUND, in either direction. This is the part of the question nobody has published.**

Every vendor above documents the *navigation* half — the URI, the button, the link — and **none of them documents what the destination surface should do on arrival.** Specifically, this pass found no published statement that the target row should be scrolled into view, focused, highlighted, flashed, or otherwise distinguished from its neighbours:

- **VS Code** says a settings URL lets you "navigate directly to a specific setting" and nothing about the row's appearance on arrival; the only highlight its docs describe is the unrelated modified-setting bar in the gutter ([VS Code docs](https://code.visualstudio.com/docs/configure/settings)).
- **Apple** documents `openSettingsURLString` as a "deep link" with no statement about the arrived-at row ([Apple Developer](https://developer.apple.com/documentation/uikit/uiapplication/opensettingsurlstring)).
- **Microsoft's** `ms-settings:` reference is a table of page URIs; a handful take a query parameter to reach a *sub-page* (`ms-settings:appsfeatures-app?<PFN>`, `ms-settings:sound-properties?endpointId=…`), but nothing addresses within-page revelation ([Microsoft Learn — Launch Windows Settings](https://learn.microsoft.com/en-us/windows/apps/develop/launch/launch-settings)).
- **Chromium's** settings README describes highlighting only in the context of **search**: plugins "are also expected to have highlighted the UI as needed to indicate search hits" ([chromium/chrome/browser/resources/settings](https://github.com/chromium/chromium/tree/main/chrome/browser/resources/settings)). That is the closest published thing to "reveal the target row", and it belongs to a different feature.
- **No design system** found in this pass — Carbon, Atlassian, Primer, Material — publishes a component or pattern for "this value is controlled somewhere else", nor for what the receiving surface owes the arriving user.

**So: build the arrival behaviour if it helps, but do not cite anyone for it.** The honest statement is that the industry has standardised the *link* and left the *landing* undefined. Chromium's search-highlight is the only prior art, and it is prior art for search.

## What this adds up to

Ordered by how well each is sourced:

1. **Point AND take, in the same place.** Apple states it outright — prose that names the path must be accompanied by a control that goes there ([iOS HIG](https://codershigh.github.io/guidelines/ios/human-interface-guidelines/interaction/settings/index.html)); Microsoft ships the same thing as a worked example with the exact label and URI; VS Code makes it mandatory between settings. **Three vendors, no dissent.** A pointer that only points is the one shape nobody defends.
2. **The label is the destination's name.** "Windows color settings" (Microsoft's prescribed string), "← Library" (this studio's own back control, per [`sub-surfaces-and-the-way-back.md`](sub-surfaces-and-the-way-back.md)), and NN/g's rule that people read only the first few words of link text. Not "Learn more", not the path, not the verb alone.
3. **Container first, then the row.** Microsoft: "Make sure that customers know where the action should take place before you describe the action."
4. **Name the pane, never its side.** Google forbids directional language for accessibility and localization; a mirrored Arabic UI makes it false outright.
5. **`>` with spaces, unbolded, and only for a simple same-verb path** — the only separator with any published rule behind it, from three vendors. `▸` and `»` have none. Give it an `aria-label` of "and then" if it ever appears in the product.
6. **One home, several doors.** Android's rule: duplicate the *entry point*, never the control.
7. **Nothing is published about what the destination should do on arrival.** Decide it, but do not claim a source.

## What has NO published source

Collected here so a future session does not go looking again, and so nothing below gets cited as if it were sourced.

- **What the destination does on arrival.** No vendor, in any of the sources read, says whether the pointed-at row should be scrolled to, focused, highlighted or flashed. Chromium's search-highlight is the only adjacent prior art and it belongs to search, not to deep links. (Full detail in the section above.)
- **`▸` and `»` as UI-path separators.** Three vendors specify `>`; none offers an alternative glyph or discusses one. This studio's `▸` in prose is a house habit with nothing behind it.
- **A "controlled elsewhere" component in any design system.** Carbon, Atlassian, Primer and Material were searched. Nothing.
- **VS Code's settings-editor strings** — "This setting is managed by…", "Modified elsewhere", "Also modified in". They may exist in the product; they are not in the published documentation, and this entry does not claim them.
- **Whether the pointer should be a link or a button.** Genuinely split: Microsoft and NN/g both say link-for-navigation, Apple's HIG says "provide a button". No source adjudicates. The label rule is agreed even where the shape is not.
- **How long a pointer sentence may be, or where in a row it belongs.** Carbon says "keep words to a minimum"; nobody gives a length, a position, or a rule about tooltip-versus-inline for this specific case.

## Found along the way

- **Microsoft's greyed-control rules for a settings page are ADR 0047, written by someone else**: "Display the same settings regardless of the app context. If some settings aren't relevant in a certain context, disable the `SettingsCard`…", and "Add a descriptive message if one of the controls is disabled. Use the `Description` property of `SettingsCard` to explain why the setting is unavailable" ([Microsoft Learn — Guidelines for app settings](https://learn.microsoft.com/en-us/windows/apps/design/app-settings/guidelines-for-app-settings)). Two things worth keeping: the reason lives in the **row's own description**, not a tooltip — which is a stronger position than the tooltip-on-disabled disagreement recorded in [`disabled-controls.md`](disabled-controls.md) — and greying is explicitly the answer to *context*, not just to *state*.
- **Microsoft caps a settings page at "four or five" settings** and prescribes "descriptive, one-word labels for settings headers. For example, name the setting 'Accounts' instead of 'Account settings'" ([Microsoft, above](https://learn.microsoft.com/en-us/windows/apps/design/app-settings/guidelines-for-app-settings)). The one-word rule is a clean external check on this studio's own reserved-word table (ADR 0039): a label that needs a qualifier is usually a label that has not been decided.
- **"Navigate" is on Microsoft's avoid list, and "nav" is called slang** ([Microsoft Writing Style Guide — navigate, navigation](https://learn.microsoft.com/en-us/style-guide/a-z-word-list-term-collections/n/navigate)). Worth knowing before any writer-facing string in this studio says "navigate to". The published replacement is **"go to"**. Internal code names (`NavigatorDock`) are unaffected — this is a rule about prose the writer reads.
- **NN/g's link-versus-button split is cleaner than the folklore**: "use links when users move between pages", buttons for commands that change state, and command links only for **secondary** commands, "since users will scan the screen for a button when they're looking for the 'serious' or main commands" ([NN/g — Command Links](https://www.nngroup.com/articles/command-links/)). The transferable bit for this studio is the last clause: making something a link is also a statement that it is *not* the main thing on the surface.
- **The full interaction-cost list is worth having somewhere citable** — reading, scrolling, "looking around in order to find relevant information", comprehending, clicking without mistakes, typing, page loads and waiting, attention switches, and memory load ([NN/g — Interaction Cost: Definition](https://www.nngroup.com/articles/interaction-cost-definition/)). It is the general-purpose vocabulary for arguing that a change removes work, and this corpus has now used it twice.
- **Microsoft's step-writing rule that a `>` path is only allowed "when there's a clear and obvious path through the UI and the selection method is the same for each step"** ([Microsoft — Describing interactions with the UI](https://learn.microsoft.com/en-us/style-guide/procedures-instructions/describing-interactions-with-ui)) is the one most often broken in this project's own records, which cheerfully write paths that mix opening a menu, selecting a tab and typing in a field. Harmless in an ADR; not to be copied into a writer-facing string.
- **Google's angle-bracket markup recipe is unusually specific** — nonbreaking space before each bracket, one bold span around the whole sequence rather than per-name bolding, and `<span aria-label="and then">` on the bracket ([Google — UI elements and interaction](https://developers.google.com/style/ui-elements)). If a path ever renders in this studio's UI, that is the accessible form, and it directly answers Microsoft's own warning that screen readers may read "Menu > Go To > Folders" as "Menu Go To Folders".
- **VS Code's setting-description rules are a small style guide worth reading whole** ([microsoft/vscode wiki — Setting Descriptions](https://github.com/microsoft/vscode/wiki/Setting-Descriptions)): references to other settings *must* use the linkable `#id#` form; "Settings should have a markdown-style link to documentation when relevant docs exist"; and the trap — "Avoid using links in `enumDescriptions`, because they will not be clickable." That last one is the general lesson: **a pointer rendered somewhere links do not work is worse than no pointer**, because it looks like an offer.
- **The `x-apple.systempreferences:` scheme is entirely community-documented** ([jaywcjlove — SystemSettings-URLs-macOS](https://github.com/jaywcjlove/SystemSettings-URLs-macOS); [rmcdongit gist](https://gist.github.com/rmcdongit/f66ff91e0dad78d4d6346a75ded4b751); [MacMost](https://macmost.com/mac-settings-links)), including the anchor form `…com.apple.preference.security?Privacy_Camera` and the fact that the sidebar's identifiers live in `Sidebar.plist` inside System Settings.app. Contrast with Microsoft, which publishes its entire `ms-settings:` table. Recorded so nobody assumes the Mac scheme is supported: it is not, and it has broken across releases.
- **Apple's own reason for keeping settings in the app is a cost argument, not a taste one**: the system Settings app "is a central location… **but people must leave your app to get there. It's far more convenient to adjust settings directly within your app**" ([iOS HIG — Settings](https://codershigh.github.io/guidelines/ios/human-interface-guidelines/interaction/settings/index.html)). The transferable form for a studio with docks rather than a Settings app: **the further a fact lives from the surface that needs it, the stronger the case for a control that closes the distance** — which is the same sentence read from the other end.
- **Negative result, recorded on purpose: no design system publishes a "controlled elsewhere" component.** Carbon, Atlassian and Primer were searched for a pattern covering a field or row whose value is governed by another screen (the "This setting is managed by your organization" shape). Nothing was found. The nearest published things are Carbon's empty-state rule quoted above and Microsoft's disabled-with-a-description rule — which together are probably the honest answer, but neither is written for this case.


## As shipped — F6 step 8 (ADR 0050 §6b), 2026-08-20

The first decision this entry informed, recorded here so the next reader sees what the
rules above actually produced and where this studio knowingly went its own way.

**The case.** The runtime target — how long the video should run — lives in the
Inspector's Document card and had been there since Phase 4. The production run recorded a
writer hunting for it across two sittings: the Brief first, then Packaging, then giving up
(C-051; Preferences was tried too and also failed). ADR 0013 says one fact has one home, so
the fact did not move and was not copied. Both hunted surfaces got a pointer.

**Followed, and what it changed:**

- **Point AND take** (rule 1). Each pointer is a sentence naming the home *plus* a real
  `<button>` that opens the Properties dock on Inspector and puts the keyboard in the
  field. The studio already had the mechanism twice over — the canvas role marker
  (`editSectionRole`) and the Arabic pace caution's "Set your own pace" (ADR 0042 §2) —
  so this is a third use of a shipped shape, not a new one. Android's **one home, several
  doors** (rule 6) is the licence: two entry points, one control.
- **Container first, then the row** (rule 3): "Properties ▸ Inspector, under Document",
  and the row's own name is the control's label.
- **No direction words** (rule 4). Nothing says "the right-hand panel", which would be
  false in Arabic anyway.
- **The Inspector row was renamed** "Target" → "Runtime target", label-only. Microsoft's
  one-word-label rule (in *Found along the way*) cuts the other way here and is the
  minority: "Target" alone could mean a word count, an audience or a deadline, and Help
  and Preferences had *already* been calling it "a runtime target" in prose for two
  phases. The qualifier is what makes the two pointers and the row read as one thing.

**Diverged, deliberately, and why:**

- **The label is a verb phrase, not the bare destination name** (against rule 2). The
  control reads "Show the runtime target" rather than "Runtime target". Microsoft's rule
  is the only prescriptive source and it is written for a hyperlink inside a sentence;
  this studio's own shipped sibling for exactly this shape — same `.ed-link` control, same
  reveal-and-focus, same kind of sentence — is "Set your own pace", and one product
  reading two ways is worse than one external rule unfollowed. The destination's name is
  still inside the label, so rule 2's actual purpose (the first words say where you land)
  holds.
- **`▸`, not `>`** (against rule 5). Not a fresh choice: `▸` is already the studio's
  shipped separator in Preferences ("Properties ▸ History"), in Help, in greyed reasons
  ("File ▸ New project") and in the command palette's own computed menu paths. Switching
  glyph is a studio-wide change to every one of those strings, which is not a pointer's
  decision to take. **Recorded as owed, with the sourced fix attached:** if the separator
  is ever revisited, `>` spaced and unbolded is the only form with published backing, and
  Google's `<span aria-label="and then">` is the accessible rendering — this studio ships
  none of that today, on any surface.
- **The destination reveals and focuses the row** — which rule 7 says nobody publishes.
  Stated as this studio's own extension rather than a convention: the row is the last of
  the last card in a panel that scrolls, roughly 1300px down at 720p, which is the whole
  of the defect. Opening the dock without moving to the row would have re-created the hunt
  one container in.
- **A `<button>`, not an `<a>`** (the entry's own unresolved split). It matches the four
  `.ed-link` controls already shipped, and there is no URL to go to — the studio is one
  page.

