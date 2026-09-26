# The phone layout plan: every screen, laid out before it is built (2026-09-26)

## Why this pass exists

The owner opened the live studio on an iPhone for the first time today and wrote, word for word:

> when i highlight text using the phone i get the browsers options not the studio options, is this how it's supposed to work or what is the intended thing for it? the section titles get stacked in the fucking worst way possible in phone view. is the floating reading time button is the most important thing here to be viewed is it the highest priority? is it the thing that the writer needs the most when writing or what can a floating button help the writer of the studio and augment them the most, and this fucking warning on the phone, is fucking annoything is just ai anxiety, and what the actual fuck is wrong with you, wtf is this shotlist page!!! and what the fuck is with the packaging, no single common sense with input and readability, it's not for mobile it's the same desktop web layout but shrunk because it's 'responsive' this is not a mobile version, it's a fucking joke, i'm not only complaining about what i mentioned, those are the ones i saw before i dropped my phone, so don't fucking patch, that doesn't mean the rest is fine they're all fucked up, no solution was thought, just fucking patching patching, i'll fucking destroy the phone if you don't tell your agents to fucking do their job well and plan the layout of the phone in advance everything it's fucking ux, it has to be usable wtf is this bullshit! you have web access you have all the code in the world you can see online you have all the articles needed you have the goal of the studio what else do you need

The owner's screenshot is `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/images/8.webp`. Look at it. From top to bottom, the page of a document on an iPhone shows:
- a backup warning of six lines that fills 370px;
- the phone's top bar, then the desk's formatting toolbar;
- a section heading whose role word, tag, chips, "+" and "×" leave the title a column 140px wide, one word per line, "chang/e" split;
- a floating "Reading ≈ 3 min" pill over the writing;
- Safari's own address and tool bars.
The writing gets under half the screen, before any keyboard.

**The root cause, which this pass exists to end.** The earlier phone passes (`reference/mobile-page-journey-2026-09-25.md`, its audit, Pass A, B and C, ADR 0247) grounded the controls and the journeys: the stack, the sheets, the menus, the bar above the keyboard. None of them laid out a screen. Every screen's content is still the desk's layout, shrunk by CSS until it fits. Nobody asked, screen by screen:
- what the writer needs most there, on a phone;
- what a real phone app shows for the same job;
- what each element costs in space.

You are that pass. It is not an audit and not a patch list. It is a layout plan a builder can build from without deciding anything.

## Read first

1. `CLAUDE.md` at the repository root, and ADR 0247 whole (the phone's frame is decided; your job is what goes inside each screen).
2. The owner's rules: the section "How the owner works" in `/private/tmp/claude-501/-Users-monzirbashir-Downloads-deewan-local/0857b7be-7b95-499a-b331-0e27622cc31d/scratchpad/wave-common.md`. They bind you as they bind builders.
3. `docs/studio/research/INDEX.md` before any web search. Keep and extend what is there, and write to disk as findings land (ADR 0159).
4. The existing phone records for your area in `docs/studio/reference/patterns/` and `patterns/journeys/`. They are evidence of controls and journeys. They are not a layout, and where they kept a desk layout on a phone, say so.

## How to see the screens

- Use headless Playwright scripts, WebKit with `devices['iPhone 13']` (390×844) and Chromium with `devices['Pixel 7']`, against the dev server already running at `http://<a-fresh-name>.localhost:5175/`. Give each run a fresh subdomain so its storage starts empty. Never start or stop a server; never use the Browser pane.
- The script pattern that works: `require('/Users/monzirbashir/Downloads/deewan-local/apps/studio/node_modules/@playwright/test')`, then `page.getByRole('button', { name: 'New project' }).tap()`. The library's "Open the tutorial project" gives a project full of real content: roles, tags, chips, materials, deliverables. Use it, plus a new Arabic project.
- Screenshot every screen and state in your area, in English and Arabic, and save them under your own folder in the scratchpad (named in your job). **Look at every screenshot yourself.** Measure from the screen with `getBoundingClientRect`, not from the CSS.
- Also measure each writing screen with the keyboard up. Emulate it by the method `mobile-page-journey-2026-09-25.md` Part 10 gives, and use a keyboard height from a source (say which).

## For every screen and state in your area, write

1. **Today:** the screenshot's file name. What is on screen, top to bottom, each element with its height in px. What the writer sees of their own work (lines of writing, fields, rows), with the keyboard down and up.
2. **The writer's job on this screen, on a phone, ranked:** what they come here to do, most important first. What they almost never do here on a phone.
3. **The precedent:** the mature phone app that does this same job, and exactly how its screen is laid out. Candidates:
   - writing: Pages, Google Docs, Word, Notes, Notion, Ulysses, iA Writer, Scrivener for iOS, Bear;
   - production: Final Draft Mobile, Celtx, StudioBinder, Frame.io, Descript;
   - forms and lists: Settings, Reminders, Things, Google Forms, Airtable and Notion databases on a phone;
   - tables: Numbers, Sheets, Airtable.

   Give sources: Apple's and Google's own guides and HIG / Material 3 pages, the apps' help pages, first-hand captures. One or two precedents per screen, not a survey. Where they differ, pick one and say why it fits the studio.
4. **The phone layout:** top to bottom, every element, what it is, its height, its text size (the phone type scale in `packages/ui/src/tokens/warraq.css`: Body 17, Subheadline 15, Title 3 20, Title 2 22, Title 1 28, Footnote 13, Caption 12). Include:
   - what moves into a sheet, into More, or into the bar on the keyboard;
   - what is removed from the phone, and where its job is reached instead (never half-drop);
   - what the keyboard does to the screen.

   Write it so a builder builds it without choosing anything. A small ASCII wireframe per screen is welcome.
5. **The gain:** before and after, what the writer sees of their work (lines, fields, rows) and the taps for the ranked jobs.
6. **Every desk element with no place in the phone layout:** named, with the reason and where its job lives on the phone.

Rules for the plan:
- Nothing floats over the writing unless a precedent floats it there.
- Nothing warns the writer unless a precedent warns for the same risk, in the same form.
- A table on a phone is laid out as the precedent lays out that kind of table (a list of rows that opens a record, a card per row, or a horizontally scrolled grid). Never the desk table shrunk.
- A form on a phone uses the platform's grouped rows and full-width fields, one field per line, labels above or leading. Never the desk's side-by-side columns.
- Arabic is an equal: every layout is written for right to left too.

## Deliver

- One file per area in the scratchpad (named in your job). Write it as you go, so a crash loses nothing.
- Screenshots in your folder.
- Research entries added to `docs/studio/research/INDEX.md` (one provenance line each), and research files under `docs/studio/research/` if a finding is long. The main session commits them.
- Do not change the app's code. Do not commit.
- Your report: the first line is the exact model name your system prompt gives you. Then the screens covered (a list), the three worst findings in your area in one line each, anything you found that belongs to no area, and the file path.

## CORRECTION FROM THE OWNER (overrides everything above where they differ)

> you bitch don't fucking patch plan this shit, plan how it should be regardless of how it's looking now don't fucking give me a heart attack, it's not about fixing it's about actually fucking desiging it for mobile it's not for mobile at all at the momoent

This is a design pass, not a fix pass. Design the studio on a phone as if no phone layout existed.
- **Do not start from today's screens.** Use the code only to list what the studio can do: its jobs, commands, data and project types. Never use it for how anything is laid out. Screenshots of today go at the end, in one short "what this replaces" note per screen, for the builder.
- **Start from the writer on a phone:** who picks up the phone to do what with this studio, in what order, how often. Then design the phone app that serves that, the way the best phone apps for the same jobs are designed.
- **Design the whole before the parts.** First the phone app's map: which screens exist on a phone, what each is for, how the writer moves between them, and what lives in sheets, menus and the bar on the keyboard. Then each screen. The desk's screens need not map one to one onto phone screens: merge, split or drop them as the phone design needs. ADR 0247's frame (the stack, the top bars, the sheets) stays only if it survives this design; if it does not, say so and design what replaces it.
- The order for each screen is now:
  1. the jobs, ranked;
  2. the precedent's design;
  3. the phone design, complete (layout, sizes, type, what the keyboard does, English and Arabic);
  4. what this replaces.
