# ADR numbers

This orphan branch is the Katib Studio ADR number ledger (ADR 0185). It carries no code and
never merges anywhere. One row per claimed number, in `ADR-NUMBERS.tsv`.

A thread claims a number with `pnpm run studio:adr-claim <slug>` from a working clone. The
claim is a push to this branch, so it is visible to every other thread the moment it is taken
— which is the one thing scanning for a free number could never do.
