# What a confirmed state looks like: scope confirmation and acceptance blocks

**Provenance:** Opus 4.8 · subagent · 2026-09-11

One targeted check for C0 instrument 1 (ADR 0226). The grounding
(`reference/c0-grounding-2026-09-11.md` §1) found that the read-back's form is not in the
corpus: `research/copywriting-discovery-client-side-edges-and-unbuilt.md` F7 records the
practice and says plainly that no copywriting tool ships it. So the question here is
narrow and it is about FORM, not about whether to build the thing: **in a tool that does
ship a client-confirmable page, what does the confirmed state show, and where does the
control sit?**

Two nearest neighbours, one from each side: a proposal tool, and a client portal.

## The question

When a client agrees to a written statement inside a tool:

1. What words mark the agreed state?
2. Does the state carry a date, and whose name?
3. Where does the control that produces it sit?
4. What happens to the mark when the text is edited afterwards?

## Sources

All checked 2026-09-11.

- **PandaDoc, the vendor's own help centre.** "Manually change document status"
  (https://support.pandadoc.com/en/articles/9714842-manually-change-document-status) and
  "Review Audit trail for sent documents"
  (https://support.pandadoc.com/en/articles/9714819-review-audit-trail-for-sent-documents).
  First-party, fetched directly. Confidence: first-party seen.
- **HoneyBook, the vendor's own help centre.** "How clients interact with contracts in a
  smart file"
  (https://help.honeybook.com/en/articles/9773326-how-clients-interact-with-contracts-in-a-smart-file)
  and "When to notify clients of file changes"
  (https://help.honeybook.com/en/articles/6252653-when-to-notify-clients-of-file-changes).
  First-party, fetched directly. Confidence: first-party seen.
- **Proposify** was the first choice for the proposal half and could not be read: both
  `support.proposify.com` and `legacy-support.proposify.com` answered HTTP 403 to a fetch.
  A search summary of its own pages says a signature is applied by a **Sign & Accept**
  button and lands "in the document along with a date stamp", which agrees with HoneyBook;
  it is recorded here as search-summary only, and nothing below rests on it.
- **Dubsado** was read for the portal half first
  (https://help.dubsado.com/en/articles/467082-send-a-contract,
  https://help.dubsado.com/en/articles/14237930-action-items-and-suggestions) and its
  articles name the control (**Approve**) but describe no confirmed state at all, so
  HoneyBook is the portal source used.

## What they show

**PandaDoc.** The agreed state is ONE WORD, and it is a status on the document, not a
sentence beside the text. The statuses a person may set by hand are **Completed**,
**Expired**, **Declined** and **Paid**; the wider set the system sets includes approved,
rejected and declined. The status is read in the document list and in the document's own
header. The WHO and the WHEN are not beside the status: they live in a separate **Audit
trail**, a step-by-step history of every action with timestamps and user identity, reached
from `File ▸ Document ▸ Audit trail` or an `Audit trail` control at the top right, and
exportable as CSV.

**HoneyBook.** The agreed state sits IN the document, where the agreement was made. The
client clicks the signature line and presses **Sign**, and in the help centre's own words
the contract "will update in real time to show their signature and date signed". So the
mark is the signature plus the date, in place, and the date is part of the mark rather
than a record kept somewhere else.

**When the text changes afterwards, HoneyBook does not silently drop the mark.** Editing a
signed contract requires the client to be notified: "Client must be notified of and
approve changes" and "Client must resign contract", and on opening the file the client
sees a banner to review and approve the changes and is then prompted to re-sign. The old
signature is not wiped on the writer's keystroke; it is superseded by a new one.

## Verdict, honestly

**The two disagree on where the who-and-when lives, and the plainer one is HoneyBook's:
the date sits beside the confirmed words, in the document.** PandaDoc's split — a
one-word status here, the identity and the timestamp behind a menu — is what a tool needs
when many people act on one document over weeks. A single writer recording that one client
agreed to one paragraph has no such history to keep, and a mark that says when, where the
words are, answers the whole question in one line.

**On the wording, neither transcribes directly.** PandaDoc's "Completed" is about a
document's lifecycle, and HoneyBook's "Sign" is a signature, which this is not: nobody
signs anything here and the studio sends nothing. What both share is that the state is
said as a plain past-tense word plus its date, and that is what carries over.

**The one place the studio departs, said plainly.** HoneyBook keeps the old mark and asks
the client for a new one. That takes a send and a client on the other end, and the studio
has neither (ADR 0222 §3b — every project type ends at its hand-off). With nobody to
prompt, the honest local behaviour is the opposite one: when the words change, the mark
stops standing, because it was given for the words that were there. ADR 0226 records that
as a departure from the precedent rather than as a transcription of it.

**What this check does NOT show.** Neither vendor's help centre gives the exact rendered
string or the date format of the confirmed state, and neither could be opened as a running
product without an account. So the wording below is the studio's own, built on the SHAPE
both sources agree on (a past-tense word, its date, beside the thing agreed) and not on a
quoted label.

## Found along the way

- **PandaDoc's audit trail records the message text sent with the document**, not only the
  events. Worth knowing if the studio ever grows a real send: the trade's expectation of
  an audit trail includes what was said, not just what happened.
- **Dubsado's "Approve" is an internal control, not a client one.** Its Approve button
  approves the studio's own pending workflow actions before they fire. A tool can carry
  the word "approve" prominently and mean the operator, not the client, which is a
  reminder to read who presses a control before borrowing its word.
- **HoneyBook gates on the signature**: where an invoice follows a contract in one file,
  the client cannot reach the invoice until the contract is signed. That is the gating
  posture the studio's Brief explicitly refuses (ADR 0026, `BriefView.tsx`'s head), and it
  is worth recording that the precedent for a confirmable page usually DOES gate. The
  studio takes the form and leaves the gate.
- **Proposify and, by its own description, GoProposal treat acceptance as configurable**:
  whether the accept/decline control shows at all is a setting per document. Nothing the
  studio needs now, and a reminder that in the trade "accepted" is a spectrum from a
  typed name to a countersigned e-signature.
