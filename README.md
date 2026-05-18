# Peer AI — Source Conflict Resolution

High-fidelity Next.js prototype of the conflict detection, explanation, and resolution layer for Peer AI's CSR document editor. Built for [Priya, Senior Regulatory Medical Writer](https://github.com/adarsh-nellore/peer-ai-conflict-resolution/blob/main/.dress-up/spec-audit.md) — a writer who needs to detect, classify, and resolve citation conflicts before submitting a section for stakeholder review.

## What this is

The prototype demonstrates:

- **Conflict-aware citation chips** inline in the draft canvas — clean, conflict (amber), resolved (green), dismissed (gray), stale (re-flagged amber), and source-not-indexed (red) states
- **ConflictExplainerDrawer** that opens on chip click — surfaces both source passages side-by-side via `SourceComparisonPanel` (with highlighted differing values), a confidence-aware classification strip, recommended source + rationale pairing, and a propagation preview that names affected sections before confirm
- **Low-confidence drawer variant** — when the classifier abstains, the drawer hides the recommendation, surfaces raw `SourceDocument` metadata via `SourceMetadataPanel`, and renders an `AskStatsAction` button with a pre-filled question to the biostatistics team
- **Hard-failure (source not indexed) variant** — disables resolution controls, surfaces an `Alert` banner, keeps dismissal available
- **Categorized dismissal flow** — required category dropdown (rounding / out-of-scope / methodology-resolved-offline / duplicate / other) plus free-text reason; enables downstream audit-log filtering
- **PropagationReport with reconciliation** — shows the math (current + propagated + blocked = total) so writers can defend the scope of an apply-to-all
- **Two audit surfaces** — `/audit` is the RA-Lead-scoped compliance review with filter strip + KPI tiles; `/my-audit` is the writer-scoped self-audit so Priya can see her own resolution log without role escalation
- **SubmissionHealthBar** with clickable jump-to-next-conflict

## Pipeline

Built with the [`/dress-up`](https://github.com/adarsh-nellore/claude-skills/tree/main/dress-up) skill — a 5-stage pipeline that ports a Magic Patterns prototype into a Next.js + peer-design-system codebase:

| Stage | Output |
|---|---|
| Stage 0 — Bootstrap | Cloned MP at `adarsh-nellore/PRD-App-Builder`, rsync'd peer-design-system clone as scaffold |
| Stage 1 — Routing port | Deterministic codemod ported MP routes/components into Next.js App Router (~11s) |
| Stage 2 — Analysis | Two parallel agents (spec audit + Playwright persona walkthrough) surfaced 20 findings; main thread categorized into PRD-cited / Structural / Workflow / Polish / Drift |
| Stage 3 — Scaffolding | 9 user-opted-in scope items implemented across 2 rounds of parallel agents |
| Stage 4 — DS translation | Every raw Tailwind utility class translated to peer-design-system primitives (Card, Stack, Cluster, Drawer, Heading, Body, etc.) |
| (Re-synthesis round) | After tier→category refactor, 8 additional structural/workflow findings surfaced and implemented incrementally |

The `.dress-up/` folder is the audit trail — spec audit, walkthrough friction log, screenshots, merged analysis, scope contract, and DS inventory all live there.

## Source materials

- **PRD**: code-ready PRD for Peer AI source conflict resolution (20 sections, single primary persona)
- **Lofi sketches**: `/Users/adarshnellore/Documents/peer-ai-conflict-resolution/sketch.html` (6 feature concepts)
- **MP source**: [`adarsh-nellore/PRD-App-Builder`](https://github.com/adarsh-nellore/PRD-App-Builder) (commit `c7805157`)
- **Design system**: [`adarsh-nellore/peer-design-system`](https://github.com/adarsh-nellore/peer-design-system) — 87 typed React primitives, OKLCH semantic color tokens, contract-enforced composition

## Stack

- Next.js 16.2 (App Router, Turbopack)
- React 19
- Tailwind v4 (`@theme` OKLCH tokens, no arbitrary utilities)
- TypeScript 5.7
- React Context for state (intentional drift from PRD's Zustand spec — see `.dress-up/spec-audit.md` D-1)
- `framer-motion` removed during Stage 4; DS `Drawer` primitive handles slide-in
- lucide-react for inline icons + DS `Glyph` for the established roster
- Build gate: `prebuild` hook runs `audit-composition.mjs` (fails on raw `<h1>`, `text-[Npx]`, `flex flex-col gap-N`, hex codes, external UI kit imports)

## Run

```bash
npm install
npm run dev   # http://localhost:3000 (or PORT=3059 npm run dev for the dev port used during build)
```

Default route is `/` which redirects to `/submissions/sub-oncology-nda-0812`. Priya Patel (writer) is the default logged-in user; switch to Sarah Jenkins (ra_lead) at `/login` to access the RA-Lead audit page.

## Routes

| Route | Purpose | Auth |
|---|---|---|
| `/login` | Role picker (Priya writer / Sarah ra_lead) | none |
| `/submissions/[submissionId]` | Submission overview — section list + conflict counts + audit nav | any |
| `/submissions/[submissionId]/sections/[sectionId]` | Section editor (cornerstone) — left navigator, draft canvas with inline chips, source preview rail, bottom health bar | any |
| `/submissions/[submissionId]/audit` | RA-Lead compliance audit — filter strip, KPI tiles, full ResolutionLog table | ra_lead |
| `/submissions/[submissionId]/my-audit` | Writer-scoped self-audit — personal KPIs + filtered table of own resolutions | any signed-in user |

## License

Not licensed for production use. Prototype for design exploration.
