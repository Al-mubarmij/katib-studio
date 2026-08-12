# Surface brief 002 — Reel markers + Clips (with playback)

_Per R-P1. Roadmap Phase 3 headline (ADR 0007: "shorts from a long"); ADR 0008 pair: a marker you can't play back is half the feature — marker + ordered read-through ship together._

**Pro analog:** Premiere **markers panel** / FCP **keyword ranges + browser**: mark a moment in the piece; a panel lists all marks; play the marked material in order.

**Home (ADR 0013):** the mark lives on the section (block-level comes with the PM editor); the list is the **Navigator ▸ Clips** tab (4th tab — budget ≤4, now full); the ordered read-through is a **lens** (View ▸ Lenses ▸ Reels — reads ONLY marked sections in order, skim-style page). Timeline "Reels" lane joins when lanes exist.

**Interaction grammar:** Inspector gains a "Reel" row on the selected section (a plain toggle: "Mark for reel" / "Marked — remove"); section hover-tools show a small mark chip when marked; Clips tab lists marked sections (title · first line · word count), click jumps, order = document order (custom ordering later, with lanes); View ▸ Lenses ▸ Reels shows the marked sequence as one continuous read with section titles, plus total runtime of the marked material (honest count, same tempo math as the status bar).

**Primitives reused:** section hover-tools row; Navigator TabStrip; SkimView layout for the Reels lens; runtime math from core; command registry (`edit.toggleReel`, `view.lens.reels`).

**Complement:** playback/read-through ships in the same commit (this brief). AI reel-candidate suggestions are a separate later surface (Findings category).

**Visible labels:** "Mark for reel", "Clips", "Reels" lens. Internal never rendered: anchor, marker-id.

**Zero-state:** nothing marked → Clips tab shows "Nothing marked for reels yet — mark a moment from the Inspector."; no chips, no lens residue.
