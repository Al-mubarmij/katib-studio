# A web page while it is written: its first screen, and the ways a reader comes to it

**Provenance:** Opus 5.6 · subagent · 2026-12-25

**Index summary:** grounds C2's design (`../reference/web-page-design-2026-12-25.md`). Google and Meta read first-hand: no length for a title or a description, the page's own heading when there is no title, the domain alone on a phone, WhatsApp's published lines. What Yoast and Ghost draw, from their source. Adobe XD's line at the first screen. The way a browser shows an Arabic address. The trade's page templates. Checked 2026-12-25.

What the corpus already held is not repeated: the landing page's parts and the lack of lengths ([landing-page-copy-conventions.md](landing-page-copy-conventions.md)), Yoast's preview as a layout ([packaging-metadata-editor-preview.md](packaging-metadata-editor-preview.md)), the fold ([the-fold-and-scroll-cues.md](the-fold-and-scroll-cues.md)), the copy deck ([copywriting-deliverables-and-tools.md](copywriting-deliverables-and-tools.md)), and the wireframe step (F4 and F29 in [copywriting-discovery-the-copywriters-day.md](copywriting-discovery-the-copywriters-day.md)).

Tiers: **read** means the page or source file itself was read on 2026-12-25. **Search text** means only the search engine's own extract of the page was seen.

## 1. The search result

This closes the gap `landing-page-copy-conventions.md` §5 names first: both Google pages were read.

- **No length for a title.** Google: "there's no limit on how long a `<title>` element can be", and the title link "is truncated in Google Search results as needed, typically to fit the device width." Read, page dated 2025-12-10: https://developers.google.com/search/docs/appearance/title-link
- **Where the title comes from.** The same page lists nine sources: the `<title>`, the main visual title on the page, heading elements such as `<h1>`, `og:title`, other large text, other text on the page, anchor text on it, links to it, and `WebSite` data. So a page with no title written still has a result, and its own headline is one of the lines Google may draw. The page also asks for "the same language and writing system" in the title as in the page. Read.
- **No length for a description.** "There's no limit on how long a meta description can be, but the snippet is truncated in Google Search results as needed, typically to fit the device width." "Google primarily uses the content on the page to automatically determine the appropriate snippet." The description is used "sometimes", when it describes the page better. Read, page dated 2026-04-20: https://developers.google.com/search/docs/appearance/snippet
- **The parts of a result, in Google's words.** Favicon, site name, visible URL (domain and breadcrumb), title link, snippet. Read, page dated 2026-02-04: https://developers.google.com/search/docs/appearance/visual-elements-gallery
- **On a phone the address is not shown.** Since 23 January 2025 the visible URL in mobile results is the domain alone, in every language and region; a desktop result keeps the domain and the breadcrumb. Read: https://developers.google.com/search/blog/2025/01/simplifying-breadcrumbs
- **Yoast's frame**, from its source: a desktop result 600px wide, a phone's 400px, the title at most two lines; the desktop title is cut by the browser, not by a count. A press on the title, the description or the address in the preview reports which one was pressed (`onMouseUp`), and the editor moves to that field. Read: https://github.com/Yoast/wordpress-seo/blob/trunk/packages/search-metadata-previews/src/snippet-preview/SnippetPreview.js
- **Ghost's frame**, from its source: with no meta title it draws the post's own title, with no meta description the excerpt. Search, X card and Facebook card are three tabs of one "Meta data" pane. It recommends 60 and 145 characters, and its own comment says "neither one is a limit". Read: https://github.com/TryGhost/Ghost/blob/main/clients/admin/src/editor/settings/meta-data-fields.ts

## 2. The link shared in a message

- **WhatsApp publishes its lines.** The title is given "without any branding" and drawn "in bold and in at most 2 lines". Title, description and address "should not be empty", or the link may show no preview. The description is smaller and "limited to 1 or 2 lines and 80 characters will suffice". The image is 300px or wider, at most four times as wide as it is tall. "Not guaranteed to work". This is the one published figure this pass found for any line outside the page. Read: https://developers.facebook.com/docs/whatsapp/link-previews
- **Facebook:** `og:title` is "The title of your article without any branding such as your site name"; `og:description` is "usually between 2 and 4 sentences". Read: https://developers.facebook.com/docs/sharing/webmasters/
- **Apple Messages** shows the title and the domain, and the image when there is one; titles "short and specific enough to distinguish different pages on the same website", never the site's name in them. Read: https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages
- **Open Graph itself** states no length; `og:description` is "A one to two sentence description". A picture carries `og:image:alt`, "A description of what is in the image (not a caption)". Read: https://ogp.me/
- **LinkedIn** states an image of 1200 by 627 and no text length. Read: https://www.linkedin.com/help/linkedin/answer/a521928
- **Search title and shared title start as one.** Webflow has a checkbox under each Open Graph field that takes the SEO title and description, and falls back to them when the fields are empty. Search text: https://help.webflow.com/hc/en-us/articles/33961370297107

So the search title and the shared title can rightly differ: a search title often ends with the site's name, and Facebook, WhatsApp and Apple all ask for the shared one without it.

## 3. The first screen

- **A line where the first screen ends is a shipped control.** Adobe XD draws a dotted line across a taller artboard at the height of the original screen, and the setting beside it is "Viewport Height". Search text (Adobe's help refuses automated reads): https://helpx.adobe.com/xd/help/create-scrollable-artboards.html . A Figma forum request of 2026-09-16 asks for the same line and credits XD, "so stakeholders can instantly see what sits above the fold directly on the canvas". Read: https://forum.figma.com/suggest-a-feature-11/viewport-fold-line-indicator-for-stretched-device-frames-58057
- **No landing page builder was found that documents such a line.** Unbounce, Leadpages, Instapage, Landingi and Framer were searched. What they document is a switch between desktop, tablet and phone. An absence in the search, not proof.
- **Why the first screen matters, in the destination's own words.** Google Ads: "It's a good idea to put important information towards the top of the page. This way, it'll be immediately visible to customers when they arrive on the page". Read: https://support.google.com/google-ads/answer/6238826
- **How tall it is.** Playwright's registry records an iPhone 13 in Safari as 390 by 664 of a 390 by 844 screen, an iPhone 11 as 414 by 715 of 414 by 896, and a desktop Chrome window as 1280 by 720. Read in the installed package.
- **What sizes readers have.** Statcounter, November 2026: phones in Saudi Arabia 414×896 (25.87%), 360×800 (8.04%); Egypt 360×800 (18.63%), 414×896 (9.24%); worldwide 414×896 (12.29%), 360×800 (9.19%), 390×844 (5%). Desktops worldwide 1920×1080 (32.21%), 1536×864 (8.89%). Read: https://gs.statcounter.com/screen-resolution-stats/mobile/saudi-arabia
- **A published type size for a plain web page.** GOV.UK Frontend's scale: the page heading 32/35 on a phone and 48/50 on a desk, a section heading 27/30 and 36/40, body 19/25 at both. A neutral page drawn at these sizes has no invented number in it. Read: https://github.com/alphagov/govuk-frontend/blob/main/packages/govuk-frontend/src/govuk/settings/_typography-responsive.scss

## 4. The page and what sent the reader to it

- **Google Ads states the rule.** "When someone clicks on your ad, they expect to land on a page that's relevant to what they saw in your ad. If they don't immediately find what they expect, they're more likely to leave." "Your landing page should also mirror the call-to-action in your ad text." Read: https://support.google.com/google-ads/answer/6238826
- **The trade calls it message match:** how well the page's headline answers the words that were clicked. Search text: https://www.monash.edu/business/marketing/marketing-dictionary/m/message-match
- **No tool was found that draws the two together,** the ad above the page it leads to, while the page is being written. The search was one query, so this is an absence in that search only.

## 5. An Arabic address

- **It is shown left to right.** The URL standard, §4.8.3: "Browsers should render bidirectional text as if it were in a left-to-right embedding", with percent-encoded parts decoded for reading. Read: https://url.spec.whatwg.org/#url-rendering-i18n
- **Google asks for the reader's own language in it** ("Use words in your audience's language in the URL (and, if applicable, transliterated words)"), for hyphens between words, and for a link's `href` to be percent-encoded. Its example of the encoded form is Arabic. Read, page dated 2026-10-21: https://developers.google.com/search/docs/crawling-indexing/url-structure
- **Copied, it turns into codes.** Yoast shows an Arabic Wikipedia address that "looks good" in the address bar and becomes a long run of codes when pasted; its answer is a short Arabic slug, or a Latin one. Read (2018-03-30): https://yoast.com/ask-yoast-slug-for-arabic-urls/ . A WPML user reports the same in WhatsApp. Search text: https://wpml.org/forums/topic/translation-slug-questions
- Whether each current browser still copies the encoded form was not tested.

## 6. What the trade writes for a page

- **A working copywriter's template** (The Literary Co., 2023) opens every page with "Page Title: Keyword | Business Name" and "Meta Description", then the hero (headline, H1, call to action), then block by block. Each call to action names the page it leads to before its words: "Call to action: SERVICES PAGE / On-brand call to action". Read: https://docs.google.com/document/d/1vQ893xWMrnuQBm0VYRElLlzBmSga9Tk9IUkYxrGvOMM/
- **An agency content brief** has the same lines as fields: new URL, Open Graph title and description, meta title and description, a page outline of headings, a button with its URL, a picture with its alt text. Read: https://docs.google.com/document/d/1rtniiEkN_WWWIXvDLIL4xXSdS5vjR6fet-mKYaNfOQs/
- **Drawing the words in a plain frame is an editing step.** Chris Silvestri, a copywriter, writes in a document, then moves the words into a wireframe: "once your copy is inside wireframes, you'll clearly see which pieces are too long or which don't flow well." He makes the phone version too, "insanely valuable for designers". Read: https://balsamiq.com/blog/wireframing-website-copy-how/
- **Order is decided at a phone's width.** A priority guide "contains content and elements for a mobile screen, sorted by hierarchy from top to bottom and without layout specifications", and only real content. Read: https://alistapart.com/article/priority-guides-a-content-first-alternative-to-wireframes/
- **The headings read as a list.** WordPress's document outline lists each heading with its level and names four faults: empty, wrong level, more than one H1, and an H1 the theme may already use. Read: https://github.com/WordPress/gutenberg/blob/trunk/packages/editor/src/components/document-outline/index.tsx . W3C: the main heading is rank 1, and skipping a rank "should be avoided where possible". Read: https://www.w3.org/WAI/tutorials/page-structure/headings/

## 7. The five-second test (the check M9 asked for)

It is a test on other people. The page is shown for five seconds, taken away, and the person says what they remember: "What was this page about?", "Who do you think this is designed for?". Lyssna adds: "Don't tell participants what questions you'll ask". A writer who knows the page cannot be the participant. Read: https://www.lyssna.com/guides/five-second-testing/ ; Nielsen Norman Group has a video on the same method, not watched.

## 8. Not reached

A live Google result page in either language; Adobe's, Webflow's, Shopify's and Unbounce's own help pages (each refuses automated reads); X's page on its cards (the address now opens a general documentation index). iA Writer's preview page was read and says it shows how the words "will render as a web page or PDF"; that it scrolls with the editor is search text only.
