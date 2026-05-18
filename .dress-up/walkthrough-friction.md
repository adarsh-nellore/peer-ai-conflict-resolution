# Walkthrough Friction — prd-app-builder

## Persona
Priya is a Senior Regulatory Medical Writer at a mid-to-large pharma company (PRD §7). Her accountability is the accuracy and regulatory defensibility of every CSR section she submits. She is not responsible for statistical methodology, database locking, or source versioning. Her mornings are spent drafting CSR sections with AI assistance across three or four documents in a submission; afternoons are review-loop adjudication of comments from medical, stats, and regulatory stakeholders. She trusts AI drafts as a strong first pass but manually audits high-stakes numbers. Her failure mode is a conflicting value surfacing in agency review without a defensible answer for which source was authoritative.

## Flow 1 — Open the section editor
Route walked: /submissions/sub-oncology-nda-0812/sections/sec-5.3.1
Steps: 1
Friction:
- [unclear state] The left "Sections" navigator shows a numeric badge ("2", "1", "1") next to each section but no label, legend, or tooltip explains whether that count is unresolved conflicts, total conflicts, or comments. Priya cannot tell at a glance which sections are blocking her submission. (screens/flow-1-editor-landing-2026-05-18T04-57-28-071Z.png)
- [missing affordance] The bottom Submission Health bar shows "4 unresolved conflicts / 0 dismissed" but the counts are not clickable. There is no way to jump to the next unresolved conflict from this surface — Priya must visually hunt for amber chips in body text. (screens/flow-1-editor-landing-2026-05-18T04-57-28-071Z.png)
- [confusing label] The CitationChip in the draft reads "2 Sources" in amber. The word "Sources" reads like a citation count, not a conflict indicator; nothing in the chip text says the value is in dispute. Only the hover title "Conflict detected. Click to resolve." reveals the state. (screens/flow-1-editor-landing-2026-05-18T04-57-28-071Z.png)
- [unclear state] The left rail "Source Preview" panel says "No citation selected. Click any citation chip in the draft to preview its source here." This is a passive prompt; Priya has no indication that clicking the chip will instead open a full right-side drawer over the canvas. (screens/flow-1-editor-landing-2026-05-18T04-57-28-071Z.png)

## Flow 2 — Click amber chip → drawer
Route walked: /submissions/sub-oncology-nda-0812/sections/sec-5.3.1 (drawer over canvas)
Steps: 1 (click chip)
Friction:
- [unclear state] Clicking the ORR chip opens the right-side "Resolve Conflict" drawer AND populates the left "Source Preview" rail with the same two sources. Two surfaces now show the same source content with different framing; it is not obvious which one is canonical for resolving. (screens/flow-2-drawer-opened-orr-2026-05-18T04-57-55-329Z.png)
- [confusing label] The drawer header reads "dataset version" in lowercase as a classification tag with no surrounding explanation. For a writer scanning quickly the tag looks like a heading or a value, not an enum classification. (screens/flow-2-drawer-opened-orr-2026-05-18T04-57-55-329Z.png)
- [missing affordance] The two source quote cards inside the drawer show the conflicting values (42.1% vs 44.3%) but do not highlight the differing token. Priya has to read both quotes word-for-word to find the disagreement. (screens/flow-2-drawer-opened-orr-2026-05-18T04-57-55-329Z.png)

## Flow 3 — Resolve high-confidence
Route walked: /submissions/sub-oncology-nda-0812/sections/sec-5.3.1 (ORR drawer)
Steps: 2 (open drawer, click Confirm Resolution)
Friction:
- [unclear state] The "Recommended" badge sits on Source B but the rationale paragraph "The final locked dataset (DCO Dec 2024) supersedes the Q2 interim analysis…" appears below the Apply-to-all row, not next to the recommendation. The reason for the recommendation is visually disconnected from the recommendation itself. (screens/flow-2-drawer-opened-orr-2026-05-18T04-57-55-329Z.png)
- [missing affordance] The "Apply to all — 2 affected sections" toggle does not name which two sections will be affected before Priya confirms. The text "1 section is in review and will require explicit per-section confirmation" warns of a downstream step but does not say which section. (screens/flow-2-drawer-opened-orr-2026-05-18T04-57-55-329Z.png)
- [unclear state] After clicking "Confirm Resolution" the drawer replaces its body with a "Propagation Report". There is no transient confirmation toast, no audit-log entry preview, no "resolution recorded by Priya at HH:MM" stamp visible — Priya cannot tell if the action was logged for defensibility. (screens/flow-3-orr-confirmed-propagation-2026-05-18T04-58-09-862Z.png)

## Flow 4 — Resolve low-confidence (PFS, cr-2)
Route walked: /submissions/sub-oncology-nda-0812/sections/sec-5.3.1 (PFS drawer)
Steps: 1 (click PFS chip)
Friction: (this is the key flow — pay attention)
- [missing affordance] Confidence is "low" but the drawer offers no path other than the same Resolve/Dismiss tabs. There is no "Ask Stats" or "Escalate to biostatistics" action despite Priya's explicit non-accountability for statistical methodology. She is forced to either pick a source herself (outside her remit) or dismiss it. (screens/flow-4-pfs-low-confidence-drawer-2026-05-18T04-58-41-323Z.png)
- [missing affordance] Neither source carries a "Recommended" badge (correct for low confidence) but the drawer also does not surface raw SourceDocument metadata fields to help Priya reason about which is authoritative. The two cards show only the same fields as the high-confidence drawer — lock status and analysis label — with no extra signal that compensates for the missing recommendation. (screens/flow-4-pfs-low-confidence-drawer-2026-05-18T04-58-41-323Z.png)
- [confusing label] The conflict header reads "Different Analysis Methods" but both quoted values are "8.4 months" / "8.4 months (8.42)" — visually nearly identical. The header asserts a methodology difference the body does not demonstrate; Priya has no way to see WHERE the methods differ. (screens/flow-4-pfs-low-confidence-drawer-2026-05-18T04-58-41-323Z.png)
- [unclear state] The "Source Preview" left rail still shows the ORR sources from the previous interaction, not the PFS sources tied to the chip Priya just clicked. State across the two source surfaces is desynced. (screens/flow-4-pfs-low-confidence-drawer-2026-05-18T04-58-41-323Z.png)
- [dead-end UI] With no recommendation, no raw metadata, and no stats handoff, the low-confidence flow effectively forces Priya into a domain (methodology adjudication) she explicitly does not own. The "Resolution Rationale" textbox is empty and unguided. (screens/flow-4-pfs-low-confidence-drawer-2026-05-18T04-58-41-323Z.png)

## Flow 5 — Dismiss with reason
Route walked: /submissions/sub-oncology-nda-0812/sections/sec-5.3.1 (PFS drawer, Dismiss tab)
Steps: 2 (open drawer, click Dismiss tab)
Friction:
- [unclear state] The Dismiss tab shows a textarea with placeholder "e.g., Rounding difference only, no meaningful discrepancy..." and a disabled "Confirm Dismissal" button, but no inline label or required-asterisk on the textarea explains WHY the button is disabled. Priya has to infer that the reason is required. (screens/flow-5-dismiss-tab-empty-2026-05-18T04-58-56-780Z.png)
- [no error feedback] Hovering or attempting to click the disabled button produces no tooltip, helper text, or aria message explaining the disabled state. (screens/flow-5-dismiss-tab-empty-2026-05-18T04-58-56-780Z.png)
- [missing affordance] Dismissal has no required category dropdown (e.g., "rounding", "out-of-scope", "duplicate of another conflict"). All dismissals collapse into free-text rationale, which makes downstream RA-Lead audit filtering by reason impossible. (screens/flow-5-dismiss-tab-empty-2026-05-18T04-58-56-780Z.png)

## Flow 6 — Apply-to-all propagation
Route walked: /submissions/sub-oncology-nda-0812/sections/sec-5.3.1 (Propagation Report after ORR confirm)
Steps: 3 (open drawer, Confirm Resolution, Confirm & apply on blocked row)
Friction:
- [unclear state] The Propagated panel reads "0 — No additional sections required updating." but the previous drawer screen said "This value appears in 2 sections in this submission." The arithmetic (2 total, 1 blocked, 0 propagated, 1 implicit current) is not reconciled anywhere in the report. Priya cannot tell whether the current section was counted, propagated, or excluded. (screens/flow-3-orr-confirmed-propagation-2026-05-18T04-58-09-862Z.png)
- [missing affordance] The Blocked row shows section 2.7.3 with status "in review" and a single "Confirm & apply" button. There is no way to preview the diff (what value will change in 2.7.3, in which sentence) before confirming. Priya is asked to change a section already under stakeholder review without seeing the change. (screens/flow-3-orr-confirmed-propagation-2026-05-18T04-58-09-862Z.png)
- [no error feedback] After clicking "Confirm & apply" the row disappears with no confirmation message, no audit-log line, and no visual proof that the change landed in 2.7.3. (screens/flow-6-applyall-confirmed-2026-05-18T04-58-24-984Z.png)
- [missing affordance] There is no "Undo" or "Revert this propagation" affordance on the report after a blocked row is confirmed. A wrong click on "Confirm & apply" silently modifies a reviewed section. (screens/flow-6-applyall-confirmed-2026-05-18T04-58-24-984Z.png)

## Flow 7 — Audit log as wrong role
Route walked: /submissions/sub-oncology-nda-0812/audit
Friction:
- [missing affordance] The Access Denied page states "The Audit Log is restricted to Regulatory Affairs Leads for compliance purposes." but offers no way for Priya to request access, ping the RA Lead, or view a writer-scoped summary of her own resolutions. The return button is the only forward path. (screens/flow-7-audit-as-writer-2026-05-18T04-59-10-513Z.png)
- [dead-end UI] The role gate is binary. Priya, who just confirmed a propagation with regulatory consequence, has no view of her OWN resolution log to defend her own work. The audit surface is RA-Lead-only with no writer-scoped slice. (screens/flow-7-audit-as-writer-2026-05-18T04-59-10-513Z.png)

## Cross-flow patterns
- Numeric counts without scope labels appear in Flow 1 (left nav badges) and Flow 6 (Propagated "0", "2 sections", "1 section"). Counts are surfaced everywhere; the denominator and what they include are surfaced nowhere.
- The left "Source Preview" rail and the right drawer compete for the same job (showing source content) and desync across interactions — observed in Flow 2 (both populate with ORR) and Flow 4 (left still shows ORR after PFS chip click).
- Destructive or propagating actions (Flow 3 Confirm Resolution, Flow 6 Confirm & apply, Flow 5 Confirm Dismissal) all execute without an inline confirmation toast, audit-line preview, or undo affordance. The defensibility trail Priya needs is generated server-side but not surfaced to her in the UI.
- Low-confidence (Flow 4) and dismissal (Flow 5) flows both push Priya into manual adjudication without category structure or escalation paths. Both states quietly assume she will pick the right answer with no scaffolding, which contradicts her stated non-ownership of stats methodology.
- "Apply-to-all" semantics are opaque on both ends: pre-confirm (Flow 3) it does not name affected sections; post-confirm (Flow 6) it does not diff-preview or confirm landing in the blocked section.
