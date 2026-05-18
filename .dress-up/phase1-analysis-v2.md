# Phase 1 Analysis v2 — prd-app-builder

Re-synthesized from the existing agent outputs under the new category model (no tiers).

## Sources
- Agent A spec audit: `spec-audit.md` (177 LOC, ran in ~177s)
- Agent B persona walkthrough: `walkthrough-friction.md` (69 LOC, 7 screenshots, ran in ~206s)
- Brief notes: `/Users/adarshnellore/Documents/peer-ai-conflict-resolution/dress-up-brief.md`

## Merged findings (re-categorized)

| ID | Source | Category | Scope | Finding | PRD § | Implemented in original Stage 3? |
|----|--------|----------|-------|---------|-------|---|
| F-1 | both | PRD-cited | M | Low-conf drawer + AskStatsAction + SourceMetadataPanel | §17 ConflictClassifier | ✓ |
| F-2 | A | PRD-cited | M | Hard-failure (source not indexed) UI on chip + drawer | §12 conf row 3, §17 hard-failure | ✓ |
| F-3 | A | PRD-cited | M | Stale chip state + mock fixture | §12 state row 7, §16 transition | ✓ |
| F-4 | both | PRD-cited | M | Audit filter strip + KPI tiles | §14 AuditLogTable, lofi #6 | ✓ |
| F-10 | A | PRD-cited | S | Mock-data gaps (`unclassifiable`, dismissed/reviewed/stale seed, not-indexed source, approved/submitted DraftSection) | §12, §15, §18 | partial (seeded resolutions + new conflict records added; some states still missing) |
| F-15 | A | PRD-cited | M | PRD §14 components inlined rather than extracted (SourceComparisonPanel, ConflictClassificationBadge, ResolutionControls, SectionConflictBadge, AuditLogRow, AuditLogTable filters) | §14 inventory | partial (some extraction happened in Stage 4, but the PRD-named names aren't all there) |
| **F-14** | B | Structural | L | **No writer-scoped self-audit view.** Audit gate is binary RA-Lead-only — Priya has no surface to defend her own work. | §10 secondary, §12 permission | **NOT done** |
| **F-11** | B | Structural | M | **Source rail and drawer duplicate the show-source-content job.** Current Stage 3 added a "drawer open" nudge but didn't collapse the dedupe deeper (e.g., remove the rail entirely, or hand source-content to the drawer fully). | §10 inline vs overlays | partial (cosmetic dedupe done; deeper IA collapse not) |
| **F-6** | both | Structural | M | **SourceComparisonPanel as discrete component** with true side-by-side layout AND highlighted differing token between values. MP inlines source cards as vertical stack. | §14, lofi #2 | partial (Stage 4 used Card primitive for source cards; no discrete SourceComparisonPanel with highlight delta) |
| F-5 | B | Workflow | S | Apply-to-all toggle preview before confirm (named affected sections) | §17 ResolutionPropagator | ✓ |
| **F-8** | B | Workflow | S | **Dismissal reason categories** (dropdown + persistence). Enables RA-Lead audit filtering by reason class. | §8, §12 state row 6 | **NOT done** |
| F-9 | A | Workflow | S | Audit toast / inline confirmation after destructive actions | §5, §17 | ✓ |
| **F-12** | B | Workflow | S | **Propagation report count reconciliation.** "0 propagated, 2 sections, 1 blocked" math doesn't add up; Priya can't tell what counts. | §17 PropagationReport | **NOT done** |
| F-13 | B | Workflow | S | Diff preview disclosure before blocked-section apply | §8, safety-adjacent | ✓ |
| F-7 | B | Polish | S | Recommendation rationale visually disconnected from "Recommended" badge | §13 Feature 2 | NOT done |
| F-16 | B | Polish | S | Health bar unresolved count clickable; jump to next conflict | §10 SubmissionHealthBar | ✓ |
| F-17 | B | Polish | S | Section navigator badges labeled "unresolved" | §10 SectionConflictBadge | ✓ |
| F-18 | B | Polish | S | CitationChip text changed from "2 Sources" to "Conflict" | §14, §8 | ✓ |
| F-19 | B | Polish | S | Drawer header lowercase classification tag confusing | §14 ClassificationBadge | NOT done |
| F-20 | B | Polish | S | PFS conflict header asserts methodology difference body doesn't demonstrate | §13 | NOT done |
| D-1 | A | Drift | — | Zustand vs React Context | §20 | kept MP |
| D-2 | A | Drift | — | snake_case vs camelCase | §15 | kept MP |
| D-3 | A | Drift | — | ResolutionLog.blockedSectionIds missing | §15 | ✓ conformed |
| D-4 | A | Drift | — | Submission.status enum drops `approved` | §15 | kept MP |
| D-5 | A | Drift | — | MP-invented `ndaNumber` | §15 | kept MP |
| D-6 | A | Drift | — | CitationChip state enum collapse | §15 | kept MP |

## What changed in the re-categorization

Three findings moved out of generic "Tier 2 — 13 items" into their own first-class Structural category:
- **F-14** (writer-scoped self-audit view) — was "Tier 2 / defer," now **Structural / default-on**. This is a NEW ROUTE Priya doesn't have today.
- **F-11** (source rail / drawer IA collapse) — was implemented cosmetically; the deeper IA-level fix is still on the table.
- **F-6** (SourceComparisonPanel with highlighted differing value) — was "Tier 2 / defer," now **Structural / default-on**. This is a discrete component pattern PRD §14 explicitly names + lofi #2 sketched.

Two findings moved into a clearly-labeled Workflow category from "Tier 2 / defer":
- **F-8** (dismissal reason categories) — enables a downstream filter on the audit log.
- **F-12** (propagation count reconciliation) — cross-flow defensibility issue.

## Items still not implemented (candidates for incremental Stage 3)

By category, what wasn't built in the original Stage 3:

**Structural** (all 3 default-on under new rules):
- F-14 [L]: writer-scoped self-audit view (new route)
- F-11 [M]: deeper source rail / drawer dedupe (collapse rail's job into the drawer entirely OR formalize the role split)
- F-6 [M]: discrete SourceComparisonPanel with highlighted differing token

**Workflow** (2 default-on under new rules):
- F-8 [S]: dismissal reason categories dropdown + persistence
- F-12 [S]: propagation count reconciliation

**Polish** (all default-off):
- F-7 [S]: rationale-to-recommendation pairing fix
- F-19 [S]: drawer header classification tag clarity
- F-20 [S]: PFS conflict body that demonstrates the asserted methodology difference

**PRD-cited residuals**:
- F-10 [S]: missing mock-data states (some)
- F-15 [M]: PRD-named component extraction (still inlined)

## Default-on summary (what would land if user accepts defaults)

5 findings would be implemented incrementally:
- F-14 (L), F-11 deeper (M), F-6 (M) — Structural
- F-8 (S), F-12 (S) — Workflow

Plus the user can opt into Polish picks or PRD-cited residuals.

Estimated incremental wall-clock: ~5-7 min for Stage 3 + ~5 min for incremental Stage 4 = ~10-15 min.
