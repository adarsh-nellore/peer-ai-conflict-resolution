# Stage 4 Plan — DS translation fan-out

Inventory (ds-inventory.json): 87 primitives across 6 categories.

Key primitives by category (the ones likely to land in the translations):
- **ui (46)**: Card, Banner, Alert, Badge, Pill, Tag, EmptyState, Toast, IconButton, Button, TextLink, Modal, Accordion, FormField, Input, Textarea, Stat, Tile, Tab, Tabs, Skeleton, Spinner, Caption, Hairline, Row, MetaText, MetaLabel, KeyChip, Dot, Glyph, Tooltip
- **layout (12)**: AppShell, Drawer, Stack, Cluster, LinkButton, LeftNav, TopNav, RightRail, PageContainer, SplitFrame, Popover, DocFrame
- **patterns (5)**: ActionBar, FilterBar, KeyValue, PageHeader, Prose
- **typography (2)**: Body, Heading
- **agent (18)**: ConfidenceBadge, AcceptRejectBar, AgentErrorCard, HallucinationFlag, ReasonedChip, CitationLink, SourceChip, MessageBubble, ThinkingIndicator, ToolCallCard, MultiStepFlow, PromptBar, ReasoningTrace, SuggestionPill, DiffView

Semantic colors detected: info, warning, danger, success (with `-soft` variants). Stage 4 agents use these directly instead of raw amber/red/green/blue.

Audit script: `scripts/audit-composition.mjs` — COVERS `src/app/` directly. So the existing audit gates the build; `stage4-primitive-check.mjs` is a secondary semantic gate.

## Fan-out (parallel batch, ~15 agents)

### Route pages (4)
1. `src/app/login/page.tsx` — Login flow
2. `src/app/submissions/[submissionId]/page.tsx` — Submission overview
3. `src/app/submissions/[submissionId]/sections/[sectionId]/page.tsx` — Section editor (cornerstone, but uses sub-components so single-agent is fine)
4. `src/app/submissions/[submissionId]/audit/page.tsx` — Audit log

(`src/app/page.tsx` is a 3-line redirect; main thread skips agent allocation.)

### Existing peer components (5)
5. `src/components/peer/CitationChip.tsx` — Uses CitationLink / SourceChip / ConfidenceBadge / Pill
6. `src/components/peer/PropagationReport.tsx` — Uses Card, Stack, ActionBar, AcceptRejectBar, DiffView (for F-13 disclosure)
7. `src/components/peer/SourcePreviewPanel.tsx` — Uses EmptyState (for F-11 nudge), Card, IconButton
8. `src/components/peer/SubmissionHealthBar.tsx` — Uses Cluster, MetaLabel, MetaText, IconButton
9. `src/components/peer/SourceMetadataPanel.tsx` — Uses Card, KeyValue (perfect fit for the label:value rows), Stack, Cluster

### Stage 3 new peer components (1)
10. `src/components/peer/AskStatsAction.tsx` — Uses Button, IconButton, Textarea, Stack, Cluster

### ConflictExplainerDrawer cornerstone-split (4 agents)
11. **Shell** — `src/components/peer/ConflictExplainerDrawer.tsx` — Uses Drawer, PageHeader, Cluster, ConfidenceBadge, ActionBar
12. **High-confidence content** — `src/components/peer/drawer/HighConfidenceContent.tsx` (NEW)
13. **Low-confidence content** — `src/components/peer/drawer/LowConfidenceContent.tsx` (NEW)
14. **Failed content** — `src/components/peer/drawer/FailedContent.tsx` (NEW)

Total: 14 agents in one parallel batch. Wall-clock = slowest agent (the drawer-shell or the audit page are likely heaviest).

## Hard rules every agent gets
- Read the DS primitive file (`src/components/{category}/<Name>.tsx`) BEFORE using it
- Use semantic color tokens (info/warning/danger/success + `-soft` variants) — DS has them
- Strip framer-motion if Stage 3 file imports it; replace with `anim-fade-in*` classes OR use the Drawer layout primitive's built-in motion
- Preserve `'use client'`, `<Suspense>` wrappers, all behavior + state + content
- LOC cap: single-agent files 300-500; sub-component files 150-300
- Cite which primitives you swapped in the return report

## Sub-step B (semantic check) after build
- `node ~/.claude/skills/dress-up/bin/stage4-primitive-check.mjs <out>` flags any Card-like divs, raw heading tags, etc. that slipped through.

## Sub-step C (functional smoke test) at user's discretion
- User opens http://localhost:3059, walks the 8 key flows, confirms motion + visual hierarchy preserved.
