# Phase 1 Analysis — prd-app-builder

## Sources
- Agent A spec audit: spec-audit.md (177 LOC, ran in ~177s)
- Agent B persona walkthrough: walkthrough-friction.md (69 LOC, 7 screenshots, ran in ~206s)
- Both ran in parallel; Stage 2 Beat 2.2 wall-clock = 206s (slower agent).

## Merged findings

| ID | Source | Finding | PRD § | Tier |
|----|--------|---------|-------|------|
| **F-1** | both | Low-confidence drawer has no path forward for Priya: no AskStatsAction, no raw SourceDocument metadata side-by-side, recommendation refusal not explicit. Forces a writer into stats adjudication she does not own. (A: brief-scan row 6 "no" + component-inventory row 11 + agent-state coverage drawer section; B: Flow 4 has 5 items including [dead-end UI] + cross-flow pattern 4) | §5 user outcome 3, §12 confidence row 2, §14 (AskStatsAction), §17 ConflictClassifier low-confidence fallback | 1 |
| **F-2** | A | Hard-failure `confidence: 'failed'` (source not indexed) has no UI branch in chip OR drawer. B couldn't observe because no mock data triggers it — A flagged it structurally. | §12 confidence row 3, §17 ConflictDetector + ConflictClassifier hard-failure rows | 1 |
| **F-3** | A | `state: 'stale'` (resolved-then-source-updated) has no UI branch on chip and no mock-data fixture. Enum exists in `types.ts`. Undermines defensibility ("zero conflicts discovered for the first time by external reviewers"). | §5 product outcome 1, §12 state model last row, §16 "Resolved → Stale" transition | 1 |
| **F-4** | both | Audit log lacks filter strip (ALL / RESOLVED / DISMISSED / DATASET_VERSION / TIMEPOINT / METHODOLOGY / UNCLASSIFIABLE) AND summary KPI tiles (UNRESOLVED / RESOLVED / DISMISSED totals). (A: brief-scan row 5 partial + component-inventory row 9 partial; B: Flow 7 friction implicit — page useful only as a list, not a compliance filter surface) | §14 AuditLogTable `filters: FilterObject` prop, lofi concept #6, §5 RA Lead user outcomes | 1 |
| **F-5** | B | Apply-to-all toggle does not name the affected sections before Confirm; "1 section is in review" warns of a downstream step but doesn't say which. (Flow 3 friction + cross-flow pattern 5) | §17 ResolutionPropagator side effects, §13 Feature 3 risk mitigation | 1 |
| **F-6** | both | `SourceComparisonPanel` not extracted as discrete component with true side-by-side layout + highlighted differing token. MP inlines source cards as a vertical stack. (A: component-inventory row 3; B: Flow 2 "values shown but differing token not highlighted") | §14 (SourceComparisonPanel), lofi concept #2 (side-by-side with highlight) | 2 |
| **F-7** | B | Recommendation rationale paragraph is visually disconnected from the "Recommended" badge — badge on Source B, rationale below Apply-to-all row. (Flow 3) | §13 Feature 2 (classification + recommendation should be paired) | 2 |
| **F-8** | B | Dismiss-with-reason: no inline required asterisk, no disabled-button tooltip, no category dropdown. All dismissals collapse to free text → RA Lead can't filter by reason. (Flow 5, 3 items) | §8 design principle "Dismissal is allowed, but not silent.", §12 state model row 6 | 2 |
| **F-9** | A | No confirmation toast / audit-line preview after destructive actions (resolve, dismiss, confirm-and-apply on blocked). Defensibility trail is generated server-side but never surfaced. (B cross-flow pattern 3 confirms) | §5 user outcome "submits a section she can defend", §17 ResolutionPropagator side effects | 2 |
| **F-10** | A | Mock-data gaps prevent demoing several PRD-named states: no `conflictType: 'unclassifiable'`, no seeded `state: 'dismissed'`/`state: 'reviewed'`/`state: 'stale'`, no not-indexed SourceDocument, no `approved`/`submitted` DraftSection. | §12 state model, §15 schema enums, §18 mock-data examples | 2 |
| **F-11** | B | Left "Source Preview" rail and right ConflictExplainerDrawer duplicate the "show source content" job and desync across interactions (Flow 2: both populate with ORR; Flow 4: left still shows ORR after PFS chip click). (Cross-flow pattern 2) | §10 inline elements + overlays (separation of concerns) | 2 |
| **F-12** | B | Propagation report counts (Propagated 0, 2 sections, 1 blocked) don't reconcile. Priya can't tell whether the current section was counted, propagated, or excluded. (Flow 6) | §17 ResolutionPropagator PropagationReport output | 2 |
| **F-13** | B | No diff preview before "Confirm & apply" on a blocked (in_review) section. Priya is asked to modify a reviewed section without seeing the change. (Flow 6) | §8 design principle "Propagation is blocked at reviewed sections"; safety adjacent | 2 |
| **F-14** | B | No writer-scoped self-audit view. Priya, who just confirmed a propagation with regulatory consequence, has no surface to defend her own work. Audit gate is binary RA-Lead-only. (Flow 7 cross-flow) | §12 permission model, §10 secondary surface | 2 |
| **F-15** | A | Components inlined rather than extracted per PRD §14 inventory: SectionConflictBadge, ConflictClassificationBadge, ResolutionControls, AuditLogRow, AuditLogTable (no filters prop). Architectural cleanup; not brief-breaking. | §14 component inventory | 2 |
| **F-16** | B | Submission Health bar counts ("4 unresolved / 0 dismissed") are non-clickable. No jump-to-next-unresolved-conflict affordance. (Flow 1) | §10 SubmissionHealthBar ambient indicator | 2 |
| **F-17** | B | Left "Sections" navigator badges show "2", "1", "1" with no label/legend explaining whether count is unresolved, total, or comments. (Flow 1) | §10 SectionConflictBadge ambient indicator | 2 |
| **F-18** | B | CitationChip text "2 Sources" reads as a citation count, not a conflict indicator. Only the hover title reveals the state. (Flow 1) | §14 CitationChip; §8 "Conflict at the point of reading" | 2 |
| **F-19** | B | Drawer header classification reads "dataset version" in lowercase as a tag, with no surrounding explanation. (Flow 2) | §14 ConflictClassificationBadge | 3 |
| **F-20** | B | PFS conflict header reads "Different Analysis Methods" but both quoted values are visually nearly identical ("8.4 months" / "8.4 months (8.42)"). Header asserts a difference the body doesn't demonstrate. (Flow 4) | §13 Feature 2 | 3 |
| **D-1** | A | PRD §20 specifies Zustand for state; MP uses React Context (`src/lib/store.tsx`). | §20 tech stack | drift |
| **D-2** | A | Field naming: PRD §15 uses snake_case (`classification_confidence`, `affected_section_ids`); MP types use camelCase (`confidence`, `affectedSectionIds`). | §15 data schema | drift |
| **D-3** | A | `ResolutionLog.blocked_section_ids` required by PRD §15; MP `ResolutionLog` type omits it. Blocked sections live only in transient `PropagationReport` UI state. | §15 ResolutionLog | drift |
| **D-4** | A | `Submission.status` enum: PRD implies `approved`; MP drops it (`'draft' \| 'in_review' \| 'submitted'`). | §15 entity | drift |
| **D-5** | A | MP `Submission` has `ndaNumber` field not in PRD §15. | §15 entity | drift |
| **D-6** | A | CitationChip state enum: PRD §15 has 7 values (incl. `unscanned` / `clean`); MP collapses `unscanned` + `clean` into "no conflict" green chip. | §15 CitationChip | drift |

## Tiering rules used

- **Tier 1** = brief-breaking (item blocks the PRD's persona success criteria) OR critical friction (dead-end UI, broken role gate, no path forward).
- **Tier 2** = clear improvement (PRD section addressed shallowly, usability friction observed but not blocking).
- **Tier 3** = polish, not in PRD, not blocking. Default skip.

## Recommendation summary

**Tier 1 (default-do, 5 items):**
- **F-1** Low-confidence drawer + AskStatsAction (high impact; brief explicitly calls out, lofi has dedicated concept, both agents flagged independently)
- **F-2** Hard-failure source-not-indexed UI + mock fixture
- **F-3** Stale chip state UI + mock fixture
- **F-4** Audit log filter strip + summary KPI tiles
- **F-5** Apply-to-all preview of affected section names before confirm

**Tier 2 (opt-in, 13 items):** F-6 through F-18 — usability + defensibility improvements; clear value but not brief-blocking. Recommended subset for this exercise (likely opt-in candidates): **F-9 (audit toast/preview), F-13 (diff before confirm-blocked), F-17 (nav badge label), F-18 (chip text "Conflict" not "Sources")**. The rest can defer.

**Tier 3 (skip, 2 items):** F-19, F-20 (visual polish that Stage 4 may absorb).

**Drift (6 items):** D-1 through D-6. Default direction = keep MP's version. Only D-3 (missing `blockedSectionIds`) is functionally significant; the rest are naming/library choices that don't change behavior.
