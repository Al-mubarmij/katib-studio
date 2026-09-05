import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const read = (path) => readFileSync(resolve(root, path), 'utf8');
const fail = (message) => { throw new Error(`Feature register: ${message}`); };

const expected = {
  B: 'U039,U066,U015,U011,U008,U059,U010,U055,U061,U052,U050,U018,U026,U044,U068,U070,U088,U090,U094,U235,U239,U241,U245,U142,U143,U179,U192,U243,U248,U271,U272,U170,U173,U175,U176,U177,U122,U160,U246,U275,U184,U185,U186,U128,U229,U125,U264,U267,U189,U191,U166,U250,U251,U253,U257,U258,U260,U261,U262,U233'.split(','),
  D: 'U020,U023,U032,U033,U034,U035,U060,U073,U077,U078,U079,U082,U086,U089,U092,U095,U097,U098,U100,U102,U138,U236,U244,U134,U156,U216,U158,U174,U180,U120,U121,U273,U181,U205,U226,U228,U161,U234,U252,U254'.split(','),
};
const allowed = new Set(['shipped', 'next', 'sequenced', 'candidate', 'owner-decision', 'cut/out-of-scope']);
// ADR 0060 (the 2026-08-21 Feature Register sweep). The owner closed the sweep: every
// capability that needs AI is out of scope and archived, and a dismissed non-AI set (the
// decision brief's Groups 1–5, plus the two Group-6 rows the owner cut — screenplay checks
// FR-U033 and the too-similar-to-a-source note FR-U258) leaves the build horizon. FR-U267
// (the as-recorded transcript) also moves here: ADR 0053 removed its code weeks earlier, so
// its "shipped" had gone stale. These 34 rows carry `cut/out-of-scope`, each citing ADR 0060
// in its evidence; id|bucket|capability and the row order are unchanged, so the reviewed
// identity digest below is unchanged. The Bucket-D-stays-owner-decision and
// every-non-shipped-B-stays-candidate invariants are relaxed for exactly these ids.
// ADR 0077 (2026-08-23, A4 — Phase 5's first step) adds three more: FR-U166 and FR-U250
// were the two rows the 2026-08-21 sweep explicitly left untouched pending the owner's
// separate A4 decision; FR-U251 was `candidate` but its premise (a Material carries
// Rights) is now gone. `MaterialItem` no longer has `quotation`/`rights` at all — a
// genuine cut, not a bound narrowing.
// ADR 0080 (2026-08-23, Phase 5's remaining items) moves FR-U250 back OUT of this set —
// see `current.shipped` below. A4's own row named this ahead of time: the rights tracker
// (ROOM-019), "when built, is re-scoped from scratch rather than inheriting" the cut
// field. It has now been built (licenceSource/licenceNote/expiresOn), so the CAPABILITY
// — not the one field A4 cut — is shipped again. FR-U166 and FR-U251 are untouched and
// stay here.
const cut = new Set([
  // AI — out of scope (17 clearly-AI + 2 borderline the owner archived on 2026-08-21)
  'FR-U068', 'FR-U070', 'FR-U122', 'FR-U235', 'FR-U239', 'FR-U241', 'FR-U275', 'FR-U176', 'FR-U245',
  'FR-U079', 'FR-U086', 'FR-U098', 'FR-U120', 'FR-U134', 'FR-U138', 'FR-U174', 'FR-U236', 'FR-U244', 'FR-U273',
  // Non-AI dismissed set — brief Groups 1–5
  'FR-U142', 'FR-U073', 'FR-U077', 'FR-U078', 'FR-U102', 'FR-U158', 'FR-U082',
  'FR-U032', 'FR-U205', 'FR-U095', 'FR-U156', 'FR-U094',
  // Group 6 rows the owner cut, and the stale shipped row (code removed by ADR 0053)
  'FR-U033', 'FR-U258', 'FR-U267',
  // A4 (ADR 0077) — Direct quotation cut from Material, and rights-travel's premise gone
  'FR-U166', 'FR-U251',
  // ADR 0170 (2026-09-03) — FR-U250 returns here, on the owner's own report that the
  // Sourcing and Rights section is not needed. The six fields ADR 0080 re-scoped are
  // retired from the panel, the model and the `.ktb` writer; the writer's own words in
  // them are carried into the material's sources list rather than deleted. This is a
  // genuine capability cut, the second for this row, and it is not a reversal of ADR
  // 0080's reasoning — the capability simply stopped being wanted.
  'FR-U250',
]);
const current = {
  // ADR 0026 (Phase 4) is the first build phase to move recovered rows: five of the
  // capabilities it built are recovered ones in their own words. Each row's evidence
  // states its bound, so a bounded "shipped" cannot be read wider than what was built.
  // N4 (ADR 0031) adds FR-U008, bounded to the ONE read-only companion pane actually
  // built. FR-U166 shipped and its row's evidence widened (ADR 0032 wired the
  // recorded Direct quotation to a quote card's text), then A4 (ADR 0077, 2026-08-23)
  // cut the field outright and moved FR-U166/FR-U250 to `cut/out-of-scope` — see the
  // `cut` set above. FR-U250 later moved back here (ADR 0080) once the re-scoped
  // capability shipped; FR-U166 was not rebuilt and stays cut.
  // N6 (ADR 0034) adds the two rows that phase exists for: FR-U066, bounded to the five
  // Preferences categories actually built (Shortcuts SHOWS keys and does not rebind
  // them; Backups states facts and offers no control), and FR-U229, bounded to the
  // searchable in-app pages and the tutorial project actually built.
  // N7 (ADR 0036) adds the three rows that phase is due: FR-U264, bounded to ONE
  // per-section delivery mark from a pack vocabulary with its two surfaces; FR-U267,
  // which shipped bounded to two hand-pasted transcripts and was LATER cut by ADR 0060
  // (ADR 0053 removed the transcript code, so its "shipped" had gone stale); and FR-U059,
  // which LEAVES `sequenced` — the writer-facing report before the hand off, built on
  // the packet engine's own preflight and never a score.
  // ADR 0080 (2026-08-23, Phase 5's remaining items) added FR-U250 back, re-scoped into
  // three named fields; ADR 0170 (2026-09-03) cut it again on the owner's report and it
  // has moved to the `cut` set above.
  shipped: new Set([
    'FR-U039', 'FR-U170', 'FR-U177', 'FR-U128', 'FR-U261',
    'FR-U015', 'FR-U143', 'FR-U179',
    'FR-U008', 'FR-U066', 'FR-U229',
    'FR-U059', 'FR-U264',
  ]),
  next: new Set(),
  sequenced: new Set(['FR-U184', 'FR-U185']),
  'cut/out-of-scope': cut,
};
const reviewedIdentityDigest = 'af1d6c4395df7d9bf3e17aecc259bd8545e1ddbf94738a24c89c575072c094f4';

const register = read('docs/studio/FEATURE-REGISTER.md');
const body = register.match(/<!-- REGISTER-ROWS-START -->([\s\S]*?)<!-- REGISTER-ROWS-END -->/);
if (!body) fail('row markers are missing');
const rows = [...body[1].matchAll(/^\| (FR-U\d{3}) \| ([BD]) \| (.*?) \| ([a-z-]+(?:\/[a-z-]+)?) \| (.*?) \| (.*?) \|$/gm)]
  .map(([, id, bucket, capability, disposition, phase, evidence]) => ({ id, bucket, capability, disposition, phase, evidence }));
if (rows.length !== 100) fail(`expected 100 canonical rows, found ${rows.length}`);
const ids = rows.map((row) => row.id);
if (new Set(ids).size !== ids.length) fail('duplicate register ID');

const union = JSON.parse(read('docs/_archive/2026-08-12/studio-vision/feature-audit/union.json'));
if (!Array.isArray(union) || union.length !== 281) fail('archived union must contain exactly 281 rows');
const unionIds = union.map((row) => row.id);
if (new Set(unionIds).size !== unionIds.length) fail('archived union has duplicate IDs');
for (const id of ids) if (!unionIds.includes(id.slice(3))) fail(`${id} is absent from the archived union`);

for (const bucket of ['B', 'D']) {
  const actual = rows.filter((row) => row.bucket === bucket).map((row) => row.id.slice(3));
  if (actual.length !== expected[bucket].length) fail(`expected ${expected[bucket].length} Bucket ${bucket} rows, found ${actual.length}`);
  const missing = expected[bucket].filter((id) => !actual.includes(id));
  const unexpected = actual.filter((id) => !expected[bucket].includes(id));
  if (missing.length || unexpected.length) fail(`Bucket ${bucket} IDs differ; missing ${missing.join(',') || 'none'}; unexpected ${unexpected.join(',') || 'none'}`);
  if (actual.join(',') !== expected[bucket].join(',')) fail(`Bucket ${bucket} rows are not in the canonical source order`);
}

const identityDigest = createHash('sha256')
  .update(rows.map((row) => `${row.id}|${row.bucket}|${row.capability}`).join('\n'))
  .digest('hex');
if (identityDigest !== reviewedIdentityDigest) fail(`reviewed identity digest differs (${identityDigest})`);

for (const row of rows) {
  if (!row.capability.trim() || !row.phase.trim() || !row.evidence.trim()) fail(`${row.id} needs capability, phase, and evidence`);
  if (!allowed.has(row.disposition)) fail(`${row.id} has invalid disposition ${row.disposition}`);
  if (row.disposition === 'cut/out-of-scope' && !/ADR \d{4}/.test(row.evidence)) fail(`${row.id} cut/out-of-scope requires an ADR`);
  if (row.disposition === 'shipped' && !(/roadmap/.test(row.evidence) && /NOW/.test(row.evidence) && /automated acceptance/.test(row.evidence))) fail(`${row.id} shipped evidence must name roadmap, NOW, and automated acceptance`);
  if (['next', 'sequenced'].includes(row.disposition) && (!row.phase.startsWith('Next') || !row.evidence.includes('accepted sequence'))) fail(`${row.id} next/sequenced row needs Next phase and accepted-sequence evidence`);
  if (row.bucket === 'D' && row.disposition !== 'owner-decision' && !cut.has(row.id)) fail(`${row.id} Bucket D must remain owner-decision unless cut by ADR 0060`);
}
for (const [disposition, expectedIds] of Object.entries(current)) {
  const actualIds = new Set(rows.filter((row) => row.disposition === disposition).map((row) => row.id));
  if (actualIds.size !== expectedIds.size || [...expectedIds].some((id) => !actualIds.has(id))) fail(`${disposition} disposition set differs from the accepted current state`);
}
const expectedCandidates = rows.filter((row) => row.bucket === 'B').map((row) => row.id)
  .filter((id) => !current.shipped.has(id) && !current.next.has(id) && !current.sequenced.has(id) && !cut.has(id));
for (const id of expectedCandidates) if (rows.find((row) => row.id === id)?.disposition !== 'candidate') fail(`${id} must remain candidate`);

const roadmap = read('docs/studio/roadmap.md');
const roadmapReferences = new Set(roadmap.match(/FR-U\d{3}/g) ?? []);
for (const id of roadmapReferences) if (!ids.includes(id)) fail(`roadmap references unknown ${id}`);
for (const id of [...current.next, ...current.sequenced]) if (!roadmapReferences.has(id)) fail(`${id} is next/sequenced but absent from roadmap`);

const markdownRoutes = {
  'CLAUDE.md': /\]\(docs\/studio\/FEATURE-REGISTER\.md\)/,
  'docs/README.md': /\]\(studio\/FEATURE-REGISTER\.md\)/,
  'docs/studio/HANDOFF.md': /\]\(FEATURE-REGISTER\.md\)/,
  'docs/studio/NOW.md': /\]\(FEATURE-REGISTER\.md\)/,
  'docs/studio/roadmap.md': /\]\(FEATURE-REGISTER\.md\)/,
  'docs/studio/decisions/README.md': /\]\(\.\.\/FEATURE-REGISTER\.md\)/,
  'docs/studio/reference/feature-reconciliation-2026-08-12.md': /\]\(\.\.\/FEATURE-REGISTER\.md\)/,
};
for (const [path, pattern] of Object.entries(markdownRoutes)) if (!pattern.test(read(path))) fail(`${path} does not contain the required Feature Register link`);
const launcher = read('docs/studio/LAUNCHER-PROMPT.md');
if (!launcher.includes('docs/studio/FEATURE-REGISTER.md')) fail('launcher does not include the Feature Register path in its read order');
if (!/^# Launcher prompt — current Studio cold start$/m.test(launcher)) fail('launcher does not have the current cold-start title');
if (/\b[0-9a-f]{7,40}\b/i.test(launcher)) fail('launcher contains a fixed commit hash');
if (/Lifecycle Foundation Gate|Implement only the saved audit|seven recommended lifecycle defaults/.test(launcher)) fail('launcher retains lifecycle-only implementation authorization');
if (!/planning only, not standing implementation authorization/.test(launcher)) fail('launcher lacks the planning-not-authorization boundary');

console.log(`Feature register verified: ${rows.filter((row) => row.bucket === 'B').length} Bucket B + ${rows.filter((row) => row.bucket === 'D').length} Bucket D rows; reviewed identity digest ${identityDigest}.`);
