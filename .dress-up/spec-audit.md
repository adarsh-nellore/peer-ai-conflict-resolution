# Spec Audit — prd-app-builder

## Brief-fidelity scan

Sourced from PRD §1 (header), §3 (problem statement), §4 (product goal), §5 (success criteria), §7 (Priya).

| Core ask | PRD § | Status | Where in MP |
|---|---|---|---|
| Writer can answer "does this draft contain any citation conflicts before review?" | §4 Q1 | yes | Section navigator unresolved badge `src/app/submissions/[submissionId]/sections/[sectionId]/page.tsx:96-100`; SubmissionHealthBar `src/components/peer/SubmissionHealthBar.tsx:8-22` |
| Writer can answer "why do these two sources disagree — dataset version, timepoint, methodology?" | §4 Q2 | partial | `ConflictExplainerDrawer.tsx:16-27` maps the four classification labels and shows callout; but the high-confidence side-by-side passage panel from concept 2 (lo-fi `side-by-side` with highlighted conflicting value) is rendered as stacked radio cards, NOT a true side-by-side `SourceComparisonPanel` |
| Writer can answer "which source should I use and why" | §4 Q3 | partial | `ConflictExplainerDrawer.tsx:212-216` shows a "Recommended" badge on the radio card; rationale appears prefilled in the rationale textarea (line 292) rather than as a discrete agent-block recommendation surface (concept 2 calls for `agent-block` "RECOMMENDATION" with confidence pill — missing) |
| Writer can answer "if I fix here, how many other places are affected?" | §4 Q4 | yes | Scope strip `ConflictExplainerDrawer.tsx:240-264` shows affected section count + blocked preview |
| Writer can answer "what record exists showing I made a deliberate decision?" | §4 Q5 | yes (writer) / partial (RA Lead) | `audit/page.tsx` renders ResolutionLog rows; lo-fi concept 6 + brief require filter strip (ALL/RESOLVED/DISMISSED/DATASET_VERSION/TIMEPOINT/METHODOLOGY/UNCLASSIFIABLE) and summary KPI strip (UNRESOLVED/RESOLVED/DISMISSED) — both missing |
| Writer never needs to email stats team to understand interim vs. final | §5 user outcome 3, §17 ConflictClassifier low-confidence fallback | no | No `AskStatsAction` component anywhere in `src/components/peer/`; low-confidence drawer state does not exist as a variant. `cr-2` in mock-data has `confidence: 'low'` but the drawer renders the same UI regardless |
| Zero citation conflicts discovered for the first time by external reviewers | §5 product outcome 1 | partial | Section editor Submit button gates on `canSubmit = unresolved === 0` (`sections/[sectionId]/page.tsx:25, 50-57`); no stale-detection surfacing per §12 Stale row |
| Every resolution generates audit log entry with selection + rationale + timestamp | §5 product outcome 2 | yes | `store.tsx:120-131, 195-206` writes `ResolutionLog`; AuditLogTable renders it |
| Time to resolution <5 min for classified conflicts | §5 product outcome 3 | n/a (telemetry-only) | Not a UI assertion |
| Priya is the single primary persona; no biostat workflows | §7 | yes | Role switch on login allows writer/ra_lead only; biostat never instantiated |

"No" items first (Tier 1 candidates): low-confidence + AskStats fallback; audit filter strip + KPI tiles; explicit `SourceComparisonPanel` side-by-side and a discrete recommendation-with-rationale agent block.

## Surface inventory

PRD §10 (UI surface inventory) and §19 (routes).

| PRD surface | PRD § | Route required | MP ships | Notes |
|---|---|---|---|---|
| Section editor (cornerstone) | §10 row 1, §19 `/submissions/:submissionId/sections/:sectionId` | yes | yes | `src/app/submissions/[submissionId]/sections/[sectionId]/page.tsx` |
| Submission overview | §19 `/submissions/:submissionId` | yes | yes | `src/app/submissions/[submissionId]/page.tsx` |
| AuditLogView (secondary) | §10 last row, §19 `/submissions/:submissionId/audit` | yes | yes | `src/app/submissions/[submissionId]/audit/page.tsx`; role-gated to `ra_lead` per §12 permission model |
| Login | §19 `/login` | yes | yes | `src/app/login/page.tsx` |
| ConflictExplainerDrawer | §10 overlays | no (in-place) | yes | `ConflictExplainerDrawer.tsx` |
| CitationChip states inline | §10 inline elements | no (in-place) | yes | `CitationChip.tsx` |
| SectionConflictBadge | §10 ambient | no (in-place) | partial | Inline badge in left nav `sections/[sectionId]/page.tsx:96-106` but not extracted as a named component per §14 |
| SubmissionHealthBar | §10 ambient | no (in-place) | yes | `SubmissionHealthBar.tsx` |
| SourcePreviewPanel | §2 (existing editor right panel mentioned in background) | no | yes | `SourcePreviewPanel.tsx` — not a PRD-named conflict-flow component but inherited editor chrome |

No extra routes beyond PRD §19. The four PRD-declared routes all exist.

## Component inventory gaps

PRD §14 enumerates 11 components. Diff against `src/components/peer/`:

| Component | PRD § | In MP | Notes |
|---|---|---|---|
| CitationChip | §14 row 1 | yes | `CitationChip.tsx` |
| ConflictExplainerDrawer | §14 row 2 | yes | `ConflictExplainerDrawer.tsx` |
| SourceComparisonPanel | §14 row 3 | no — inlined | The two source cards are rendered inline in `ConflictExplainerDrawer.tsx:182-235` as a vertical stack of radio cards, not as a discrete `SourceComparisonPanel` rendering the two passages side-by-side. PRD §14 names it as a separate component "Inside ConflictExplainerDrawer". Lo-fi concept 2 reinforces the side-by-side treatment with highlighted conflicting value. |
| ConflictClassificationBadge | §14 row 4 | no — inlined | Classification pills appear inline at `ConflictExplainerDrawer.tsx:140-152` as raw `<span>` strips, not extracted as a `ConflictClassificationBadge` component. PRD §14 names it explicitly. |
| ResolutionControls | §14 row 5 | no — inlined | The select-source + rationale + apply-to-all + dismiss form is inlined into `ConflictExplainerDrawer.tsx:266-340`, not extracted as a `ResolutionControls` component. |
| PropagationReport | §14 row 6 | yes | `PropagationReport.tsx` |
| SectionConflictBadge | §14 row 7 | no — inlined | Badge rendered inline in section navigator `sections/[sectionId]/page.tsx:96-106`, not extracted. PRD §14 names it as a discrete badge component with `sectionId` + `unresolvedCount` props. |
| SubmissionHealthBar | §14 row 8 | yes | `SubmissionHealthBar.tsx` |
| AuditLogTable | §14 row 9 | partial | Rendered inline in `audit/page.tsx:62-145`, no `filters: FilterObject` prop, no `onFilterChange` action. PRD §14 names both. |
| AuditLogRow | §14 row 10 | no — inlined | Rendered inline as `<tr>` in `audit/page.tsx:87-141`, not extracted as a component with `resolutionLog` prop. |
| AskStatsAction | §14 row 11 | no — missing entirely | Not present anywhere in `src/`. PRD §14 names it as a button component for the low-confidence path inside ConflictExplainerDrawer, with `prefillText` prop and `onSend` action. PRD §17 ConflictClassifier "Fallback — low confidence" requires it. Lo-fi concept 4 features it prominently. |

Missing/uncomposed: SourceComparisonPanel, ConflictClassificationBadge, ResolutionControls, SectionConflictBadge, AuditLogRow (inlined; structurally absent as components). AuditLogTable (no filter prop). AskStatsAction (absent entirely).

## Agent state coverage

Per `~/.claude/skills/agent-states/SKILL.md` (13 named patterns) cross-referenced with PRD §17 (ConflictDetector / ConflictClassifier / ResolutionPropagator).

### Route `/submissions/[submissionId]/sections/[sectionId]` (section editor — ConflictDetector ambient surface, §17)

- Currently expresses: `suggestion_ready` via amber chip + "2 Sources" label at `CitationChip.tsx:43-64`
- Currently expresses: `accepted` via resolved (green check) chip state at `CitationChip.tsx:49, 58`
- Currently expresses: `rejected` via dismissed (gray) chip state at `CitationChip.tsx:50, 59`
- PRD requires also expressing: `idle` / "Unscanned" state per §12 state model row 1 (CitationChip: unscanned). Not represented in MP — `CitationChip.tsx:22-34` renders any chip with no associated conflict as `clean` (green), conflating `unscanned` and `clean` per §12 rows 1–2. Recommended pattern: dotted-border or shimmer chip variant for `unscanned` prior to scan completion.
- PRD requires also expressing: `hallucination_flagged` analog → §12 "Stale" row + §16 "Resolved → Stale" transition. Not represented; `ConflictState` enum in `types.ts:64-69` includes `'stale'` but no chip-state branch exists in `CitationChip.tsx`. Recommended pattern: amber-with-history-icon variant tied to the chip's underlying `state === 'stale'`.
- PRD requires also expressing: `error` analog → §17 ConflictDetector "Fallback — hard failure: Source not indexed" + §12 hard-failure row. Not represented in MP at chip level. Recommended pattern: red-bordered "Source not indexed" chip with manual-verify CTA.

### Route `/submissions/[submissionId]/sections/[sectionId]` (drawer — ConflictClassifier overlay, §17)

- Currently expresses: `suggestion_ready` for high-confidence classification at `ConflictExplainerDrawer.tsx:140-173, 212-216`
- Currently expresses: `awaiting_user` / `clarifying` via the dismissal-reason required textarea at `ConflictExplainerDrawer.tsx:325-336, 351-358`
- PRD requires also expressing: `low_confidence` per §12 confidence model row 2 + §17 ConflictClassifier "Fallback — low confidence". MP partly branches at `ConflictExplainerDrawer.tsx:166-169` ("Metadata is insufficient…") but does not (a) hide the recommendation, (b) surface raw SourceDocument metadata side-by-side, (c) render an AskStatsAction. Recommended pattern: distinct drawer variant when `conflict.confidence === 'low'` — kpi-strip flips to CONFIDENCE_LOW + UNCLASSIFIABLE, recommendation block replaced with explicit refusal, raw lock_status/analysis_timepoint/analysis_date shown for both sources, AskStatsAction button with prefilled question.
- PRD requires also expressing: `error` / hard-failure → §12 confidence model row 3 ("Source not indexed — manual verification required; block resolution") + §17 ConflictClassifier "Fallback — hard failure". Not represented; `'failed'` exists in `ConflictRecord.confidence` enum (`types.ts:85`) but no UI branch checks it.

### Route `/submissions/[submissionId]/sections/[sectionId]` (drawer post-confirm — ResolutionPropagator inline, §17)

- Currently expresses: `accepted` (propagated rows) at `PropagationReport.tsx:62-82`
- Currently expresses: `awaiting_user` (blocked rows requiring per-section confirm) at `PropagationReport.tsx:85-133`
- PRD requires also expressing: `error` per §17 ResolutionPropagator "Fallback — hard failure: If draft text update fails for any section, surface error with list of failed sections; do not partially apply; retry prompt". Not represented in `PropagationReport.tsx`.

### Route `/submissions/[submissionId]/audit`

- Currently expresses: `idle` (no AI surface — this is a static compliance log)
- PRD §10 + §14 AuditLogTable filter affordance not present — no `clarifying` state for narrowing the dataset.

## Edge case coverage

PRD §6 (non-goals), §12 (state model + confidence model + permission model), and §16 (state transition table) are the edge-case carriers — there is no dedicated §21 edge-case table in this PRD, so cells below cite the closest PRD anchor.

| Route | empty | error | stress | permission | data | temporal |
|---|---|---|---|---|---|---|
| `/login` | n/a | missing (no auth failure path; PRD §20 names Clerk) | n/a | present — only `mockUsers` allowed (`login/page.tsx:11-17`) | n/a | n/a |
| `/submissions/:id` | missing (no zero-sections state; PRD missing: explicit empty state row not in §16) | missing | missing | present — RA Lead button gated on `currentUser.role === 'ra_lead'` (`submissions/[submissionId]/page.tsx:65-72`), per §12 permission model | present — section status pills `submissions/[submissionId]/page.tsx:111-118` | missing — no last-updated / staleness indicator (§12 Stale row applies at chip level, not surfaced at submission overview) |
| `/submissions/:id/sections/:sid` | present — clean chip rendering at `CitationChip.tsx:22-34` covers "no conflict" empty per §12 Clean row; section-not-found at `sections/[sectionId]/page.tsx:23` returns text only, not a designed empty state | missing — §12 hard-failure row ("Source not indexed") has no UI branch; §17 ConflictDetector "Scan pending" retry not implemented | missing — no stress-test mock data; only 4 sections, 4 conflicts in `mock-data.ts:20-45, 85-150` | present — Submit gated on unresolved=0 (`sections/[sectionId]/page.tsx:25, 50-57`); per §16 last row "Propagation blocked" enforced in `store.tsx:88-103` and surfaced via `PropagationReport.tsx:85-133` | present — four chip states (clean / conflict / resolved / dismissed) all reachable via mock data and chip component | missing — §12 Stale row + §16 "Resolved → Stale" transition not exercised in UI; `'stale'` exists in enum (`types.ts:69`) and `CitationChip` state union (PRD §15 CitationChip row) but no chip branch checks for it |
| `/submissions/:id/sections/:sid` (drawer) | n/a (always opens with a selected conflict) | missing — `confidence === 'failed'` (§12 hard-failure row, §15 ConflictRecord.classification_confidence enum) has no branch in `ConflictExplainerDrawer.tsx` | missing — long rationale / many affected sections not exercised | present — apply-to-all checkbox honors `affectedSectionIds.length > 1` (`ConflictExplainerDrawer.tsx:297-313`) | partial — `confidence === 'low'` branches only on the callout copy (`ConflictExplainerDrawer.tsx:166-169`); does not hide recommendation or surface raw metadata or render AskStatsAction per §17 ConflictClassifier low-confidence fallback | missing — no "scan still pending" or "classification still running" loading state per §17 trigger (lazy on drawer open) |
| `/submissions/:id/audit` | present — `resolutions.length === 0` branch (`audit/page.tsx:57-60`) | missing | missing — no pagination on a long log | present — role gate at `audit/page.tsx:14-35` per §12 permission model | partial — outcome rendered (resolved vs dismissed) but no filter chips for conflict_type enum (§15 ConflictRecord.conflict_type) per lo-fi concept 6 | partial — timestamp column shown (`audit/page.tsx:89-91`); no date-range filter |

Bias note: missing cells that block Priya's success criteria (PRD §5):
- Stale chip state (temporal) on section editor — directly undermines §5 product outcome 1 ("zero conflicts discovered for the first time by external reviewers").
- Source-not-indexed hard-failure (error) on both section editor and drawer — §17 ConflictDetector + ConflictClassifier hard-failure rows; cannot be surfaced today.
- Low-confidence data branch in drawer — undermines §5 user outcome 3 ("never needs to email stats team").

## PRD-MP drift

**Drift 1 — state management library**
- PRD §20 says: `State management | Zustand | Local editor state (drawer open/close, chip states, propagation report); React Query for server state`
- MP shows: React Context, not Zustand; no React Query. `src/lib/store.tsx:50` `const AppContext = createContext<AppContextType | undefined>(undefined);`
- Possible reasons: (a) MP scaffolder defaulted to Context; (b) Zustand not justified for prototype with mock data
- Options: (1) keep Context — surface area is small and entirely client-mock; (2) port to Zustand to match PRD §20; (3) log as assumption "state lib downgraded to Context for prototype scope"

**Drift 2 — ConflictRecord field naming**
- PRD §15 ConflictRecord names: `classification_confidence`, `conflict_record_id` (in ResolutionLog), `recommendation_rationale`, `affected_section_ids`, `draft_section_id`, `citation_chip_id`, `source_a_id`, `source_b_id`, `value_a`, `value_b`
- MP shows: `confidence`, `conflictRecordId`, `recommendationRationale`, `affectedSectionIds`, `sectionId`, `chipId`, `sourceAId`, `sourceBId`, `valueA`, `valueB` (`src/lib/types.ts:76-90`)
- Possible reasons: (a) snake_case→camelCase convention shift normal for TS; (b) `confidence` is a real shortening of `classification_confidence`; (c) `draft_section_id` → `sectionId` drops the `draft_` qualifier
- Options: (1) keep — camelCase is idiomatic for TS frontends and the schema mapping is unambiguous; (2) conform exact PRD names if a backend mapping layer ever uses them verbatim; (3) log as naming convention assumption

**Drift 3 — ResolutionLog missing fields**
- PRD §15 ResolutionLog includes: `blocked_section_ids: json` (required, default `[]`)
- MP shows: `ResolutionLog` in `types.ts:92-103` has `propagatedSectionIds` but NO `blockedSectionIds`. The propagation logic in `store.tsx:60-145` computes blocked sections only in the transient `PropagationReport` object (`store.tsx:10-23`); they are never persisted to a ResolutionLog row.
- Possible reasons: (a) MP scaffolder dropped the field; (b) blocked sections are intentionally surfaced UI-only since they require per-section confirmation that writes its own log entry
- Options: (1) add `blockedSectionIds` to `ResolutionLog` type and persist; (2) keep current (each per-section confirm writes its own log entry per `store.tsx:176-187`, which is arguably a cleaner audit shape); (3) log as assumption

**Drift 4 — Submission status enum**
- PRD §15 DraftSection.status enum: `draft, in_review, approved, submitted`. PRD §15 Submission entity is not enumerated, but mock data §18 implies similar.
- MP shows: `Submission.status` in `types.ts:42-46` is `'draft' | 'in_review' | 'submitted'` (drops `approved`)
- Possible reasons: submissions don't get individually approved, only sections do
- Options: (1) keep; (2) align enums; (3) assumption

**Drift 5 — Submission entity name**
- PRD §15 SourceDocument has `submission_id` FK to a Submission entity but PRD does not enumerate `Submission` fields. PRD §18 mock uses `submission_id: "sub-oncology-nda-0812"` and references `title`.
- MP shows: `Submission` with `id`, `title`, `ndaNumber`, `status` — `ndaNumber` is MP-invented and not in PRD §15.
- Options: (1) keep; (2) drop; (3) note as additive scaffold beyond PRD.

**Drift 6 — Confidence enum widening**
- PRD §15 ConflictRecord.classification_confidence enum: `high, low, failed`
- MP shows: `confidence: 'high' | 'low' | 'failed'` (`types.ts:85`) — matches.
- No drift.

**Drift 7 — CitationChip state enum coverage**
- PRD §15 CitationChip.state enum: `unscanned, clean, conflict, reviewed, resolved, dismissed, stale` (seven values)
- MP shows: there is no standalone `CitationChip` entity in `types.ts`; the chip's rendered state derives from the linked `ConflictRecord.state` enum which is `'detected' | 'reviewed' | 'resolved' | 'dismissed' | 'stale'` (`types.ts:64-69`). MP collapses `unscanned` and `clean` into "no conflict" (renders the green chip in `CitationChip.tsx:22-34`).
- Possible reasons: scan is assumed complete in the prototype; `unscanned` is a runtime-only transient state not worth modeling for mock data
- Options: (1) keep — mock app simulates post-scan world; (2) add `unscanned`/`clean` to demonstrate the §16 first transition; (3) assumption

## Mock-data depth

PRD §15 (Data schema) + §18 (Mock data examples) coverage check vs `src/lib/mock-data.ts`:

| Entity / state / value | PRD § | In mock data | Gap |
|---|---|---|---|
| ConflictRecord — high-confidence dataset_version | §18 example 1 | yes | `cr-1` and `cr-1-mirror` (`mock-data.ts:88-120`) mirror the PRD example almost verbatim (42.1% vs 44.3%, same sources). |
| ConflictRecord — low-confidence | §12 confidence model row 2 | partial | `cr-2` (`mock-data.ts:121-135`) has `confidence: 'low'`, `recommendedSourceId: null`, `conflictType: 'methodology'`. Good shape, but the drawer does not render the low-confidence variant so it's data-only. |
| ConflictRecord — `confidence: 'failed'` (hard failure) | §12 confidence model row 3, §17 ConflictClassifier hard failure | missing | No instance with `confidence: 'failed'` in `mock-data.ts:85-150`. Cannot demonstrate the "Source not indexed — manual verification required" path. |
| ConflictRecord — dismissed | §18 example 2 | missing (post-action only) | No conflict starts in `'dismissed'` state in `mock-data.ts`; dismissal only happens via user action through `store.tsx:193-218`. PRD §18 explicitly includes a "ConflictRecord — dismissed with reason" example, implying a pre-existing dismissed record should be loadable. |
| ConflictRecord — state `'reviewed'` | §12 state model row 4, §16 transition row 5 | missing | Transient state created at `setActiveConflictId` time but no record persists in this state (the chip state is computed, not stored — `CitationChip.tsx:35-36` collapses `'detected'` and `'reviewed'` into `isDetected`). No mock record demonstrates `state: 'reviewed'`. |
| ConflictRecord — state `'stale'` | §12 state model last row, §16 "Resolved → Stale" transition | missing | `'stale'` is in the `ConflictState` enum (`types.ts:64-69`) but zero records in `mock-data.ts:85-150` use it. Cannot demonstrate the stale chip pattern. |
| Conflict type — `dataset_version` | §12 classification model row 1 | yes | `cr-1` |
| Conflict type — `timepoint` | §12 classification model row 2 | yes | `cr-3` (`mock-data.ts:144`) |
| Conflict type — `methodology` | §12 classification model row 3 | yes | `cr-2` (`mock-data.ts:129`) |
| Conflict type — `unclassifiable` | §12 classification model row 4 | missing | No record uses `conflictType: 'unclassifiable'`. The lo-fi concept 4 explicitly relies on UNCLASSIFIABLE for its kpi-strip; without a fixture, that drawer variant cannot be exercised. |
| SourceDocument — final_locked | §18 SourceDocument example | yes | `src-final-locked-2024` (`mock-data.ts:57-64`) |
| SourceDocument — interim | §15 lock_status enum | yes | `src-interim-q2-2024` (`mock-data.ts:49-56`) |
| SourceDocument — not-indexed (`indexed_at: null`) | §15 SourceDocument.indexed_at (nullable), §17 ConflictDetector hard failure | missing | All three sources in `mockSources` (`mock-data.ts:48-73`) have implicit indexing; `indexed_at` field is not modeled in the MP `SourceDocument` type (`types.ts:55-62`). No fixture for the "source not in index" path. |
| ResolutionLog — resolved with propagation | §18 example 3 | partial | Created at runtime via `store.tsx:120-131`; no seed fixture in `mock-data.ts` (resolutions array initializes empty in `store.tsx:54`). Means the audit log page starts at the empty-state branch by default. |
| ResolutionLog — dismissed | §18 example 4 | partial | Same as above — runtime-only. |
| DraftSection — status `'in_review'` | §15 DraftSection.status | yes | `sec-2.7.3` (`mock-data.ts:33-39`) — load-bearing for triggering the blocked-propagation report. |
| DraftSection — status `'approved'` | §15 DraftSection.status enum | missing | No `approved` section instance; cannot fully exercise §16 propagation-blocked row guard `Target section.status in (in_review, approved)`. |
| DraftSection — status `'submitted'` | §15 DraftSection.status enum | missing | No fixture. |
| DraftSection — `unresolved_conflict_count` / `dismissed_conflict_count` cached fields | §15 DraftSection schema | not modeled | MP DraftSection (`types.ts:48-53`) drops both cached counts; they're computed at read time via `getSectionConflictCounts` (`store.tsx:219-227`). Reasonable for a prototype; flag as data-shape simplification. |
| User — biostatistician role | §7 secondary persona, §12 permission model | missing | `mockUsers` (`mock-data.ts:8-10`) has writer + ra_lead only, not biostatistician. Single-primary-persona principle is upheld (Priya). |

Notable gaps: no `confidence: 'failed'`, no `conflictType: 'unclassifiable'`, no `state: 'stale'`, no `state: 'dismissed'` seeded record, no not-indexed SourceDocument, no `approved`/`submitted` DraftSection. These six gaps each map to a specific PRD §12/§15/§17 row and each blocks demonstrating an agent fallback or transition surface.
