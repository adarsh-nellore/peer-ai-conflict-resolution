# Phase 1 Scope — prd-app-builder

This file is the Stage 3 input contract. Each item carries a finding ID
(`[F-N]` or `[D-N]`) matching `phase1-analysis.md`. Tier 1 items are
defaulted-in by the user; Tier 2 items were explicitly opted-in.
Stage 3 agents implement from this file alone.

## Routes to modify

### /submissions/[submissionId]/sections/[sectionId] (cornerstone)

- target file: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/app/submissions/[submissionId]/sections/[sectionId]/page.tsx`
- changes:
  - **[F-17 + F-18]** Section navigator badges + CitationChip amber label (Tier 2 — minimum-viable)
    - what to add: change the amber-state CitationChip text from `'2 Sources'` to `'Conflict'`. In the left section navigator, the unresolved-count pill currently renders just the number — add a short `Unresolved` microcopy label OR add an `aria-label="Unresolved conflicts: {n}"` plus a tiny "unresolved" suffix in the pill at the active route.
    - mock-data needed: none
    - where it goes:
      - Chip text: `src/components/peer/CitationChip.tsx` line ~60-62 ternary that returns `'2 Sources'` for the amber state. Replace the literal with `'Conflict'`.
      - Navigator badge: `src/app/submissions/[submissionId]/sections/[sectionId]/page.tsx` line ~94-97 (the `min-w-[20px] h-5 px-1 rounded-full bg-amber-100 text-amber-700` pill). Either add a sibling `<span className="text-[10px] text-amber-700">Unresolved</span>` next to the count, OR thicken the existing pill to render `{counts.unresolved} unresolved` when active. Pick the less disruptive of the two.

### /submissions/[submissionId]/audit

- target file: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/app/submissions/[submissionId]/audit/page.tsx`
- changes:
  - **[F-4]** Audit log filter strip + summary KPI tiles (Tier 1 — full detail)
    - what to add:
      1. A row of 3 KPI tiles above the existing table. Tiles: `UNRESOLVED` (count of conflicts where `state` is `detected` or `reviewed`), `RESOLVED` (count where `state === 'resolved'`), `DISMISSED` (count where `state === 'dismissed'`). Counts are computed from `conflicts` (the full submission's conflict array from AppContext) — NOT from `resolutions` (which is per-decision and may not match 1:1).
      2. A filter strip below the KPI tiles. 7 filter chips, single-active-at-a-time client state:
         - `ALL OUTCOMES` (default active)
         - `RESOLVED`
         - `DISMISSED`
         - `DATASET_VERSION`
         - `TIMEPOINT`
         - `METHODOLOGY`
         - `UNCLASSIFIABLE`
      3. The existing `<table>` rows must filter by the active chip. For outcome chips, filter `resolutions` by `res.dismissed === true/false`. For conflict_type chips, look up `conflicts.find(c => c.id === res.conflictRecordId)?.conflictType` and match.
      4. Local state via `useState<'all' | 'resolved' | 'dismissed' | ConflictType>('all')` for the active filter chip.
    - mock-data needed: seeded `resolutions` array so the table renders something on first load (currently starts empty). Add 4-5 seeded ResolutionLog entries with mixed outcomes — see Mock-data additions below.
    - where it goes: insert above the existing `<div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">` table wrapper (line ~54). New top-of-`<main>` structure: `KPITileRow → FilterStrip → existing table (now filtered)`.
  - **[F-15 (partial)]** No action required for `AuditLogTable`/`AuditLogRow` component extraction (Tier 2; this is structural cleanup that can land later — leaving inline rendering is fine for the prototype).

### Section editor + drawer overlay

- target file: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/components/peer/ConflictExplainerDrawer.tsx`
- changes:
  - **[F-1]** Low-confidence drawer variant + AskStatsAction (Tier 1 — full detail)
    - what to add:
      1. Branch on `conflict.confidence === 'low'` (in addition to the existing minimal copy branch at lines ~163-170). When low:
         - Hide the "Recommended" badge on either source card (currently the badge renders if `conflict.recommendedSourceId === src.id`; for low confidence `recommendedSourceId` is null, so badges already won't render — verify and document).
         - Replace the recommendation rationale section with an explicit "Classification unavailable" callout: short paragraph explaining the agent could not confidently classify, no recommended source.
         - Render a new `SourceMetadataPanel` showing raw `SourceDocument` fields side-by-side for both sources: `lock_status`, `analysis_timepoint`, `analysis_date`, `version`. This gives Priya the raw signals to reason from when the classifier can't.
         - Render the new `AskStatsAction` button with prefilled text: `"Can you confirm which source is authoritative for {valueA}/{valueB} in {section.title}?"`. The button is a no-op in the prototype (just opens an alert or logs to console), but it must be visible and clickable.
      2. Keep the existing Resolve/Dismiss tabs available below the new sections — Priya can still manually pick a source even when the classifier abstained.
      3. For `confidence === 'failed'` (hard failure — see F-2 below), the same low-conf scaffolding applies PLUS the resolution controls are disabled with a "Source not indexed — manual verification required" banner.
    - mock-data needed: `cr-2` already has `confidence: 'low'` — usable as-is. Optionally: extend with a second low-confidence record to demonstrate AskStats from a different angle.
    - where it goes: lines ~155-235 in `ConflictExplainerDrawer.tsx` (the source-cards + recommendation + scope section). Wrap the existing recommendation block in an `if (conflict.confidence === 'high')` branch; add the new low-confidence rendering as the `else` branch.
  - **[F-5]** Apply-to-all preview before confirm (Tier 1 — full detail)
    - what to add:
      1. When `applyToAll === true` and the toggle is visible (currently `conflict.affectedSectionIds.length > 1`), render a small list below the toggle naming each affected section by title.
      2. Each section is rendered as a row: section title + a status pill ("Draft", "In review", "Approved"). Sections that will be BLOCKED from auto-propagation (status `in_review` or `approved`) get a small "blocked — confirm per section" amber badge.
      3. The list updates live as `applyToAll` toggles on/off.
    - mock-data needed: existing `mockSections` already has 4 sections including 1 in `in_review` (`sec-2.7.3`). `cr-1` already affects 2 sections including the in-review one — perfect demo path.
    - where it goes: inside the `applyToAll` block at lines ~297-313 in `ConflictExplainerDrawer.tsx`. Replace the current `<span>Apply to all <strong>{count}</strong> affected sections</span>` with a `<div>` that contains: the original checkbox + label, then a `<ul>` of named sections with status pills.
  - **[F-9]** Audit toast / log preview after destructive actions (Tier 2 — minimum-viable)
    - what to add: after `resolveConflict`, `dismissConflict`, or `confirmPropagationToBlocked` fires successfully, show a brief inline confirmation in the drawer (top of the body, just below the header chrome): "Resolution recorded — Source: {selectedSource.title} at {formatTime(new Date())}". Self-dismisses after 3s OR persists in-place until the user closes the drawer. No new toast library required — inline div is fine.
    - mock-data needed: none
    - where it goes: new local `useState` in `ConflictExplainerDrawer.tsx` for the most-recent confirmation message; render it conditionally near the top of the drawer body. Set on the `onResolve`/`onDismiss` handlers post-success.

- target file: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/components/peer/CitationChip.tsx`
- changes:
  - **[F-2 + F-3]** Stale + hard-failure chip states (Tier 1 — full detail; see also Edge-case states section below for the corresponding drawer branches)
    - what to add:
      1. New chip state branch when the linked conflict's `state === 'stale'`. Visual treatment: amber-bordered chip with a `History` icon from `lucide-react`, label `Re-flagged`. Title attribute: `Source updated after resolution. Re-review.`
      2. New chip state branch when the linked conflict's `confidence === 'failed'` (the source was not indexed and the conflict couldn't be evaluated). Visual treatment: red-bordered chip with an `AlertOctagon` icon, label `Not indexed`. Title attribute: `Source not indexed — manual verification required.`
      3. Both branches read the linked conflict (same path the existing `isDetected` / `isResolved` / `isDismissed` branches use).
    - mock-data needed: 2 new ConflictRecord seeds — see Mock-data additions below (`cr-stale`, `cr-failed`).
    - where it goes: extend the conditional cascade at lines ~33-50 in `CitationChip.tsx`. Add two new boolean computations (`isStale`, `isFailed`) and two new className branches in the same chain as `isDetected` / `isResolved` / `isDismissed`. Both new states should NOT trigger `setActiveConflictId(conflict.id)` on click in the same way the existing flow does — for `failed`, the drawer should still open but in disabled-resolution mode (see F-2 portion of F-1 above).

- target file: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/components/peer/SourcePreviewPanel.tsx`
- changes:
  - **[F-11]** Source rail / drawer sync (Tier 2 — minimum-viable)
    - what to add: when `activeConflictId` is set (drawer is open), do NOT render the source preview content for that same chip in the left rail; render a small "Conflict drawer open →" hint that nudges the writer to the drawer. Keeps the panel useful when no drawer is open and avoids the duplicated-surface friction observed in Flow 2/4 of the walkthrough.
    - mock-data needed: none
    - where it goes: read `activeConflictId` from the store at the top of `SourcePreviewPanel`. Add an early-return branch when `activeConflictId` matches the focused chip's conflict.

- target file: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/components/peer/SubmissionHealthBar.tsx`
- changes:
  - **[F-16]** Health bar counts clickable (Tier 2 — minimum-viable)
    - what to add: make the "{N} unresolved conflicts" cluster a `<button>`. On click, find the first amber CitationChip in the document (`document.querySelector('button[title^="Conflict detected"]')`) and call `.scrollIntoView({behavior: 'smooth', block: 'center'})` on it. The dismissed count stays static (informational).
    - mock-data needed: none
    - where it goes: wrap the unresolved-count `<div>` at lines ~14-22 in `SubmissionHealthBar.tsx` as a `<button>` with the scroll handler.

- target file: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/components/peer/PropagationReport.tsx`
- changes:
  - **[F-13]** Diff preview before blocked-section apply (Tier 2 — minimum-viable)
    - what to add: each blocked-section row gains a small "Show change" disclosure button. On expand, render a 2-line diff: `Will change: {valueA} → {valueB}` (pull from the parent `ConflictRecord`). Collapse-by-default.
    - mock-data needed: none — `cr-1`'s `valueA: '42.1%'` / `valueB: '44.3%'` already provides the diff.
    - where it goes: blocked-row rendering at lines ~98-130 in `PropagationReport.tsx`. Add a `useState` for which blocked row is expanded (single-row toggle).

## Routes to add (new)

None. PRD §19 enumerates 4 routes; MP ships all 4.

## New components to create

### AskStatsAction

- target file: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/components/peer/AskStatsAction.tsx`
- props:
  ```ts
  interface AskStatsActionProps {
    prefillText: string;
    onSend?: (text: string) => void;
  }
  ```
- behavior: A button labelled "Ask stats team" with a `MessageSquare` icon from `lucide-react`. On click, opens a small inline disclosure (or just a `prompt()` for the prototype) showing the pre-filled question text. The user can submit (calls `onSend` if provided; otherwise no-op + console.log). Visual treatment: secondary button styling, muted but visible. Sized to fit inside the drawer's main content column. Self-contained — no store reads required; the parent (`ConflictExplainerDrawer`) computes the prefill text using `valueA`, `valueB`, and the active section title.
- pattern reference: `src/components/peer/ConflictExplainerDrawer.tsx:343-362` (footer button pattern). Mimic the existing Cancel + Confirm button styling: gray secondary `bg-white border border-gray-300 text-gray-700 hover:bg-gray-50` for the disclosure-toggle state, blue primary `bg-blue-600 text-white hover:bg-blue-700` for the active/send state. Use lucide icon prefix (`<MessageSquare className="w-4 h-4" />`) the same way the reference uses `<Check className="w-4 h-4" />`. Padding `px-4 py-2`, text `text-sm font-medium`, rounded `rounded-md`.
- consumed by: `ConflictExplainerDrawer.tsx` (low-confidence branch only)

### SourceMetadataPanel

- target file: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/components/peer/SourceMetadataPanel.tsx`
- props:
  ```ts
  interface SourceMetadataPanelProps {
    sourceA: SourceDocument;
    sourceB: SourceDocument;
  }
  ```
- behavior: Two-column layout (one column per source). Each column shows raw `SourceDocument` fields as `label: value` rows: `Lock status` (`interim` or `final_locked`), `Analysis timepoint` (e.g., "Q2 Interim Analysis"), `Analysis date` (formatted), `Version` (e.g., "v1.2"), `Indexed at` (formatted, or "Not indexed" if null). Used in the low-confidence drawer branch so Priya has raw signal when the classifier abstains. No interactivity. Read `SourceDocument` type from `@/lib/types`.
- pattern reference: `src/components/peer/ConflictExplainerDrawer.tsx:182-235` (source-card pattern). Mimic the card wrapper styling (`border rounded-lg p-4`), the inner layout (lock-status pill at top-right, title text, version + analysis-timepoint subtext, optional content section). Apply a delta: render TWO of these cards side-by-side in a CSS grid (`grid grid-cols-2 gap-3`) instead of stacked vertically. Keep the existing lock-status pill styling verbatim (`bg-green-50 text-green-700` for final_locked, `bg-amber-50 text-amber-700` for interim). Use the same `text-sm` and `text-xs` typography scale.
- consumed by: `ConflictExplainerDrawer.tsx` (low-confidence branch only)

## Mock-data additions

- file: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/lib/mock-data.ts`
- entity: `cr-stale` — a ConflictRecord that was resolved but the underlying source got updated; chip should re-flag amber with a `Re-flagged` label
  - minimal shape:
    ```ts
    {
      id: 'cr-stale-pfs',
      sectionId: 'sec-5.3.2',
      chipId: 'chip-pfs-updated',
      sourceAId: 'src-final-locked-2024',
      sourceBId: 'src-safety-update',
      valueA: '8.4 months',
      valueB: '8.7 months',
      conflictType: 'timepoint',
      confidence: 'high',
      recommendedSourceId: 'src-safety-update',
      recommendationRationale: 'Source updated after resolution. Re-review the latest analysis.',
      affectedSectionIds: ['sec-5.3.2'],
      state: 'stale',
    }
    ```
- entity: `cr-failed` — a ConflictRecord where the source is not indexed; classification cannot run
  - minimal shape:
    ```ts
    {
      id: 'cr-failed-ae',
      sectionId: 'sec-2.5',
      chipId: 'chip-overview-1', // intentionally overlaps an existing chip so it renders inline; alternative: add a new chip in the section editor body
      sourceAId: 'src-not-indexed-external',
      sourceBId: 'src-final-locked-2024',
      valueA: 'N=412',
      valueB: 'N=486',
      conflictType: 'unclassifiable',
      confidence: 'failed',
      recommendedSourceId: null,
      recommendationRationale: null,
      affectedSectionIds: ['sec-2.5'],
      state: 'detected',
    }
    ```
- entity: `src-not-indexed-external` — a SourceDocument not in the document index
  - minimal shape:
    ```ts
    {
      id: 'src-not-indexed-external',
      title: 'External Submission (uploaded but unindexed)',
      version: 'v1.0',
      lockStatus: 'final_locked',
      analysisTimepoint: 'External — not in index',
      analysisDate: '2024-08-01T00:00:00Z',
      indexedAt: null,
    }
    ```
- entity: SEEDED `mockResolutions` — so the audit log table renders content on first load (currently starts empty)
  - minimal shape (add as a new exported const, then read it from store initialState):
    ```ts
    export const seededResolutions: ResolutionLog[] = [
      {
        id: 'rl-seed-1',
        conflictRecordId: 'cr-seed-historical',
        writerId: 'usr-priya-001',
        selectedSourceId: 'src-final-locked-2024',
        rationale: 'Final locked dataset supersedes interim.',
        applyToAll: true,
        propagatedSectionIds: ['sec-5.3.1'],
        blockedSectionIds: ['sec-2.7.3'],
        dismissed: false,
        dismissReason: null,
        createdAt: '2026-05-15T14:30:00Z',
      },
      {
        id: 'rl-seed-2',
        conflictRecordId: 'cr-seed-rounding',
        writerId: 'usr-priya-001',
        selectedSourceId: null,
        rationale: null,
        applyToAll: false,
        propagatedSectionIds: [],
        blockedSectionIds: [],
        dismissed: true,
        dismissReason: 'Rounding difference only (42.1% vs 42.13%). House style is 1-decimal.',
        createdAt: '2026-05-16T09:12:00Z',
      },
      // 2 more entries demonstrating timepoint + methodology conflict types
    ];
    ```
  - then update `store.tsx` line ~53 to initialize `resolutions` from `seededResolutions` instead of `[]`. Also seed corresponding `ConflictRecord` entries for the referenced `conflictRecordId`s so the audit table can join them.

- types.ts updates (additive):
  - Add `indexedAt: string | null` field to `SourceDocument` interface in `src/lib/types.ts`.
  - Add `blockedSectionIds: string[]` field to `ResolutionLog` interface — see D-3 below.

## Drift items to reconcile

- **[D-3]** PRD §15 ResolutionLog requires `blocked_section_ids: json` (default `[]`). MP `ResolutionLog` type omits it; blocked sections live only in the transient `PropagationReport` UI state. Chosen direction: **conform-to-PRD**. Add `blockedSectionIds: string[]` to the `ResolutionLog` interface in `src/lib/types.ts`; update `store.tsx`'s `resolveConflict` and `confirmPropagationToBlocked` functions to populate the field at log-write time (`store.tsx:120-131` and `store.tsx:175-187`).
  - target file 1: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/lib/types.ts` — add `blockedSectionIds: string[]` field to `ResolutionLog` (after `propagatedSectionIds`).
  - target file 2: `/Users/adarshnellore/Documents/prd-app-builder-dressup-2026-05-17/src/lib/store.tsx` — in `resolveConflict` `writeResolutionLog` call, set `blockedSectionIds: blocked.map((b) => b.sectionId)`. In `confirmPropagationToBlocked` write a similar field (likely empty `[]` since this log entry is the per-section confirmation, not the original).

## Edge-case states to wire

The Tier 1 F-2/F-3 work covers the temporal (stale) and error (hard-failure) edge-case categories from PRD §21. The other 4 categories (empty / stress / permission / data) are NOT in scope for this Phase 1 pass — empty and permission states are already partially present in MP, and stress/data variants are not brief-blocking. Defer to a later iteration if needed.

- route: `/submissions/[submissionId]/sections/[sectionId]`
- state: temporal (`stale`)
- trigger: chip's linked `ConflictRecord.state === 'stale'` (covered by the `cr-stale-pfs` mock entry above).
- what renders: amber-bordered CitationChip with `History` icon + `Re-flagged` label. Drawer for a stale chip shows a "Source updated after resolution" banner at the top + a "Re-review" CTA in the resolution controls area.

- route: `/submissions/[submissionId]/sections/[sectionId]`
- state: error (`failed` confidence — source not indexed)
- trigger: chip's linked `ConflictRecord.confidence === 'failed'` (covered by `cr-failed-ae`).
- what renders: red-bordered CitationChip with `AlertOctagon` icon + `Not indexed` label. Drawer for a failed-confidence chip shows the "Classification unavailable — source not indexed" banner; the Resolve tab's source-select radio cards are disabled with explanatory copy; the Dismiss tab remains functional.

## Assumptions (defaulted, no user input)

- D-1 (Zustand vs React Context) → kept-MP. Surface area is small; mock-data prototype doesn't need Zustand's perf characteristics. Logging as a known divergence from PRD §20.
- D-2 (snake_case vs camelCase field naming) → kept-MP. TypeScript convention dominates; the schema mapping is unambiguous if a backend ever maps these.
- D-4 (Submission status enum drops `approved`) → kept-MP. Submissions don't get approved as units; sections do. Logging as a deliberate simplification.
- D-5 (`ndaNumber` field on Submission) → kept-MP. MP-additive scaffolding; doesn't conflict with PRD §15.
- D-6 (CitationChip state enum collapses `unscanned` + `clean`) → kept-MP. The prototype simulates a post-scan world; modeling `unscanned` adds runtime state without user-visible value.
- F-19 (drawer header lowercase classification tag) → skipped (Tier 3 polish; Stage 4 DS translation may absorb).
- F-20 (PFS conflict header asserts methodology difference body doesn't show) → skipped (Tier 3; would require new mock-data with visibly different methodology fields, which is a different conflict scenario than the brief calls for).
- F-2/F-3 deferred drawer-side changes (the disabled-resolution branch for `failed`): rolled into F-1's drawer changes since they share the conditional structure. Implementation notes for that branch live in F-1's "what to add" section.
