# Ad-Variant Matrix acceptance record

Reader: the ADR 0200 reviewer, before taking its draft PR out of draft.

Verified with executable tests: project creation seeds Google, Microsoft and Meta;
Arabic editing, pin undo/redo, explicit save/reopen, asset removal/recovery and native
field labelling work through the real session provider. The six interaction tests
include assembly of all three copy packets and a downloadable archive. Eleven core
tests cover minimum seeds, maximum assets, distinct preview assignments, invalid pins,
local count boundaries, dynamic-copy caveats, archive/version recovery, fresh copy
identities and escaped handoff without private working notes.

These are DOM and core tests. They do not establish real-browser rendering, native
keyboard/IME behaviour, colours, hit targets or mobile usability. Browser use was
denied because the administrative security-policy check is unavailable. No bypass
was attempted. Before visual acceptance: open a fresh browser tab, create the type,
write English and Arabic, pin/unpin, add/remove, undo/redo, save/reopen, download the
handoff, then check both themes and narrow screens. Library is a separate PR.

Source limits: local graphemes do not certify platform Unicode counts. Search frames
are illustrative. Meta remains draft-only for placement limits and rendering.
