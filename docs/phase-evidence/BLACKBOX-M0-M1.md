# Black-box test — M0 + M1, as the owner

I am the owner. I know my show, my files, and nothing about the code. I judge
only what I can see and click. Anything that surprises me, lies to me, or
loses my work is a failure — I write it down and keep going.

**Starting state:** nothing installed (`var/` does not exist), API and web
running:

```bash
lsof -nP -iTCP:8787 -sTCP:LISTEN -t | xargs kill; lsof -nP -iTCP:5173 -sTCP:LISTEN -t | xargs kill; rm -rf var
bash api/run.sh
npm run dev
```

Open http://localhost:5173. If I land in a broken-looking shell instead of a
welcome page, I sign out / clear cookies for localhost first (a session
cookie from an older install can linger — known, documented).

---

## Part 1 — First run (M0, ~10 min)

1. **The front door.** I should see a sign-in page that tells me this Deewan
   isn't set up yet, with a button to begin setup. No demo data, no fake
   numbers anywhere.
2. **The wizard.** Begin setup → I enter my account (username + my name in
   Arabic and English) → my show (name in Arabic; the slug and id prefix
   derive themselves but I can edit them) → done. It signs me in by itself.
3. **Honestly empty.** I land on Today: "Nothing needs you", no episode in
   flight, zero runs, no provider warnings, no invented status. The status
   dot says healthy. Settings → Show shows my show's name. The Activity page
   shows exactly one event: the instance was set up.
4. **Break it.** In a second tab I go to `/setup` again — it must tell me
   it's already set up and point me to sign-in, not let me bootstrap twice.
   I sign out, hit `/today` directly — bounced to sign-in; signing in lands
   me back on Today, not in a loop.

**Pass = my show exists, the product is honestly empty, and nothing I didn't
create is shown anywhere.**

---

## Part 2 — The past archive comes in (M1, ~30 min)

My material: the season-1 folder — every episode has a research file and a
script file, named the way *I* name things («حتمية الحرب ١٠١.docx»,
«دقلو مسودن.docx», «الحلقة 35 .docx»…).

### 2.1 Drop the files

5. Intake → Upload. I drag the whole season-1 folder in. Hashing and
   preflight run; I press start. The batch receipt shows every file with
   what happened to it — parsed, word count, first line. **Nothing files
   itself**: the receipt and the Bench both say all of them wait for me.
   That is what I want — the machine suggests, I decide.

### 2.2 The Pairing Bench — role + episode together

6. Intake → Pairing Bench. Every file is a card: filename, word count, and a
   **role toggle** already set to the machine's guess — Research or Script.
   Spot-check the guesses: «…مسودن» files should say Script, «…١٠١» and
   «…مراجع» files should say Research. A wrong guess costs me one tap on
   the toggle — I flip at least one on purpose and confirm it that way.
7. **First episode.** No episodes exist yet, so the rail offers me "New
   episode" (it must be there even with an empty list). I pick a script
   card, hit New episode — the title is prefilled from the filename; I trim
   it (drop «مسودن») and confirm. The episode appears on the rail with two
   slots: research | script, script filled.
8. **Suggestions wake up.** Now I select the counterpart file
   («…١٠١» / «…مراجع» of the same episode). It must show that episode as a
   candidate — by title similarity, with evidence I can open and read. I
   confirm role + episode in one act. I repeat this loop for the rest: the
   counterpart of every episode I create should be suggested to me
   (files with only a title, like «دقلو مسودن», included). A file that
   matches nothing (e.g. «الجنيه ١٠١») just sits there without alarm
   styling until I pair it by hand — that is my manual lane, not an error.
9. **Undo.** I pair one file onto the wrong episode on purpose, press Undo —
   the pairing reverses, and the history shows a pair *and* an unpair, not
   a vanished mistake.

### 2.3 Episodes with two documents

10. Episodes page. My episodes are there, **season 1**, each showing its
    stage: `scripted` where a script is paired, `in development` where I
    only have research. A research-only episode must look NORMAL — a plain
    stage chip, no warning, no nag about missing script or video.
11. I open one episode → its files: research + script, both clickable.
12. **Reader.** I open both. My actual text renders, line by line, with a
    version lane. On the Reader there's "Correct role · episode" — I use it
    on one document to flip its role, and watch the episode's stage follow
    (script removed → back to in development). Then I put it back.

### 2.4 Search in my own words

13. Search «انسان» — bare alif, no hamza. It must find «إنسان»/«الإنسانية»
    inside my real documents and claims, not just titles. I try a
    tashkeel-carrying spelling too. If exact search misses hamza variants,
    that's a fail.

### 2.5 Spine corrections

14. **Edit.** On an episode page: Edit → change the title, set the season →
    save. The change shows everywhere (list, rail, search) and the decision
    is in the episode's trail.
15. **Archive a duplicate.** I create a junk duplicate episode, then archive
    it: it leaves the Episodes list and the Bench rail, but its page still
    opens by id, and the Archived filter finds it. **Restore** brings it
    back — to the stage it was in when I archived it. Archive it again;
    nothing was ever deleted.

### 2.6 Break it on purpose

16. **Corrupt file.** I rename a .txt of garbage to `تالف.docx` and drop it
    in. It must land in Quarantine with a reason I can read («الملف ليس ملف
    Word سليم…») — never a crash, never silently dropped.
17. **The same file twice.** I re-offer a file I already imported. Preflight
    must flag it as a duplicate and point at the existing document — no
    second copy enters the corpus.
18. **Unmatched → manual.** Already proven in 2.2 — the no-candidate file
    waited for me without error styling and paired by hand.

### 2.7 The only copy

19. `npm run backup` → it prints a tar path and "OK". That tar now holds my
    entire archive (store + journal + uploads). I keep it somewhere safe.

**Pass = all of season 1 is inside, every episode carries its two documents,
every machine guess was mine to confirm or correct, every correction is
recorded and reversible, search speaks my Arabic, and I hold a backup.**

---

## What I do NOT expect yet (so their absence is not a failure)

- No API keys, no model features, no jobs/progress bars (M2).
- No YouTube data, no analytics (M3+). No composer/drafting (M5).
- Fancy stage rail still lists old production stages after my three — noted,
  cosmetic, later slices.
