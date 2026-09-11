# The writer's own wording rule — walkthrough (ADR 0227)

**Walked 2026-09-11 by the main session (Fable 5.1), in a fresh tab against the production
bundle (`vite preview` on port 4173, the gate's own build), through the Browser pane.** What
the screen showed is under each step it reached; the steps it did not reach say so. Walked on
the campaign the earlier instruments' walks made, not a new one: a project created before
this unit still reads the seed forward, which is what the ADR says.

Built on branch `c0-i5-rule`. What it covers: writing a wording rule in the Craft
drawer's constraint rack, seeing it fire in Findings in two documents of one job, and the
one rule the campaign type starts with.

## 1. The campaign starts under one rule

1. `File ▸ New project ▸ Campaign`. The project opens on its Message.
2. Open the Craft drawer, `Method`, then `Constraints`.
3. The fourth row is **Words you say instead**, with its summary ("The words this job does
   not use, the word it uses instead, and why. It holds in every document of the job.")
   and its credit underneath, naming Vale and ASD-STE100.
4. Its box is ticked, because the campaign type seeds one rule. Under it is one field
   group: the words (`guaranteed`, `always`, `proven`, `risk free`, `مضمون`, `دائما`,
   `الأفضل`, one a line), an empty **Say instead**, and **Why** reading "A certainty word
   needs a proof beside it." There is no date line yet: the studio wrote this rule, not
   the writer.
5. Open the same drawer in a new **Long video** project. The same four rows are there and
   the wording row's box is clear: the video type seeds nothing.

**Seen:** Properties ▸ Craft ▸ Method, scrolled to Constraints: the fourth row **Words you say
instead**, ticked, its summary and its credit naming Vale and ASD-STE100; one group with the
legend `Instead of "guaranteed"`, the words one a line (`guaranteed`, `always`, `proven`,
`risk free`, `مضمون`, `دائما`, `الأفضل`), an empty **Say instead**, **Why** reading `A certainty
word needs a proof beside it.`, `Delete "guaranteed"`, `Add a rule`, and the foot `One
constraint is on. Where the writing crosses one, it is listed in Findings under Constraints.`
Holds. The Long video half (step 5) was not opened in the browser; `theHouseRule.test.ts`
covers it.

## 2. A rule fires in Findings, in the writer's own words

1. In the campaign's Message, type: `Our result is guaranteed.`
2. Run the checks (`Tools ▸ Review`, or the Findings panel's own run).
3. Under **Constraints** there is one row: `"guaranteed" is here. A certainty word needs a
   proof beside it.` Press it and the page goes to the word.
4. Nothing is blocked, nothing is scored, and the sentence is the writer's own reason.

**Seen:** `Our result is guaranteed.` typed after the Pillar's line; Shelf ▸ Findings ▸ Run:
`1 to look at`, `Constraints 1`, the row `"guaranteed" is here. A certainty word needs a proof
beside it.` Holds. The jump from the row was not pressed.

## 3. Writing your own rule, and where it holds

1. In the rack, press **Add a rule**. A new group appears, legend "A new rule".
2. In its words field type `cheap`. In **Say instead** type `affordable`. In **Why** type
   `The price is the proof.` The legend becomes `Instead of "cheap"` and a **Changed**
   date appears in the group's foot, the day you changed it.
3. Type `It is cheap.` in the Message and run the checks: `"cheap" is here. You say
   "affordable". The price is the proof.`
4. `File ▸ Add document ▸ Add document from Message` (or any other asset of this job).
   Type `It is cheap.` there too and run the checks. The same row appears: the rule was
   written once, on the job.
5. Open a different project and type the same sentence. Nothing. The rule belongs to the
   job that wrote it.

**Seen:** `Add a rule` opened a group with the legend `A new rule`; `cheap`, `affordable` and
`The price is the proof.` filled in; the legend became `Instead of "cheap"` and the foot read
`Changed Sep 11`. `It is cheap.` typed into the Message; Run again: `2 to look at`,
`Constraints 2`, the row `"cheap" is here. You say "affordable". The price is the proof.`
Holds. Steps 4 and 5 (the same rule in a second document of the job, and silence in another
project) were not walked in the browser; both are unit tests on the branch.

## 4. Editing and deleting the seeded rule

1. Back in the campaign's rack, change the seeded rule's **Why** to your own line. Its
   **Changed** date appears.
2. Press **Delete "guaranteed"**. The group goes.
3. Close the drawer, reload the tab, and open the rack again. The seeded rule does not
   come back: once you have written anything of your own, the studio's seed is not
   consulted again.
4. Undo (⌘Z) takes the deletion back, the way it takes back a line of the brief.

**Not walked**; the tests cover the stored-empty-list rule and the reload.

## What to look at while you are there

- The rack in Arabic: every field is `dir="auto"`, so an Arabic word typed into the words
  field runs right to left and an English one beside it does not.
- Keyboard only: tab through the group, and check the **Changed** line is announced with
  the group rather than sitting in a tooltip.
- A rule with its words emptied should stay on screen and stop firing, rather than
  vanishing under the cursor.
