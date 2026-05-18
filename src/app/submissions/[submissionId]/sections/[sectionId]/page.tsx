'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, FileText, Check, ArrowLeft, AlertTriangle, ShieldCheck } from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { CitationChip } from '@/components/peer/CitationChip';
import { ConflictExplainerDrawer } from '@/components/peer/ConflictExplainerDrawer';
import { SubmissionHealthBar } from '@/components/peer/SubmissionHealthBar';
import { SourcePreviewPanel } from '@/components/peer/SourcePreviewPanel';
import { Heading } from '@/components/typography/Heading';
import { Body } from '@/components/typography/Body';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { Popover } from '@/components/layout/Popover';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Caption } from '@/components/ui/Caption';
import { TextLink } from '@/components/ui/TextLink';
export default function SectionEditor() {
  const { submissionId, sectionId } = useParams<{ submissionId: string; sectionId: string }>();
  const router = useRouter();
  const { submission, sections, conflicts, getSectionConflictCounts, setFocusedChipId } =
  useAppContext();
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const currentSection = sections.find((s) => s.id === sectionId);
  // Clear focused chip when navigating between sections
  useEffect(() => {
    setFocusedChipId(null);
  }, [sectionId, setFocusedChipId]);

  // Per-section blockers for the Submit popover. Only sections with >0 open
  // conflicts appear; "Jump to first" anchors on that conflict's chip.
  const blockerGroups = useMemo(() => sections.map((s) => {
    const open = conflicts.filter((c) => c.sectionId === s.id && (c.state === 'detected' || c.state === 'reviewed'));
    return { sectionId: s.id, title: s.title, count: open.length, firstChipId: open[0]?.chipId ?? null };
  }).filter((g) => g.count > 0), [sections, conflicts]);
  const totalUnresolved = blockerGroups.reduce((n, g) => n + g.count, 0);

  if (!currentSection)
    return (
      <div className="p-6">
        <Body tone="muted">Section not found</Body>
      </div>
    );
  const { unresolved, dismissed } = getSectionConflictCounts(currentSection.id);
  const canSubmit = unresolved === 0;

  const statusVariant: 'filled' | 'accent' | 'outlined' =
    currentSection.status === 'in_review'
      ? 'filled'
      : currentSection.status === 'approved'
        ? 'filled'
        : 'outlined';
  const statusClass =
    currentSection.status === 'in_review'
      ? 'bg-warning-soft text-warning border-warning/30 capitalize'
      : currentSection.status === 'approved'
        ? 'bg-success-soft text-success border-success/30 capitalize'
        : 'bg-info-soft text-info border-info/30 capitalize';

  return (
    <div className="h-screen flex flex-col bg-surface-soft overflow-hidden">
      {/* Top Status Bar */}
      <header className="h-14 bg-paper border-b border-hairline flex items-center justify-between px-4 shrink-0 z-10">
        <Cluster gap="cozy" align="center" wrap={false}>
          <button
            type="button"
            onClick={() => router.push(`/submissions/${submissionId}`)}
            className="text-muted hover:text-ink text-sm">
            <Cluster gap="tight" align="center" wrap={false}>
              <ArrowLeft className="w-4 h-4" />
              {submission.ndaNumber}
            </Cluster>
          </button>
          <ChevronRight className="w-4 h-4 text-faint" />
          <span className="font-medium text-ink text-sm">
            {currentSection.title}
          </span>
          <Pill variant={statusVariant} size="sm" asStatic className={`ml-2 ${statusClass}`}>
            {currentSection.status.replace('_', ' ')}
          </Pill>

          <span className="hidden md:inline-flex pl-3 ml-1 border-l border-hairline">
            <Cluster gap="cozy" align="center" wrap={false}>
              {unresolved === 0 ? (
                <ShieldCheck className="w-4 h-4 text-success" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-warning" />
              )}
              <Body size="small" tone="muted">
                {unresolved === 0 ? (
                  <>
                    <span className="text-success font-medium">Submission ready</span>
                    {dismissed > 0 ? ` · ${dismissed} dismissed` : ''}
                  </>
                ) : (
                  <>{unresolved} unresolved, {dismissed} dismissed</>
                )}
              </Body>
            </Cluster>
          </span>
        </Cluster>

        {canSubmit ? (
          <Button variant="primary" size="md" leadingIcon={<Check className="w-4 h-4" />} title="Submit this section for review">
            Submit for Review
          </Button>
        ) : (
          <Popover
            placement="bottom"
            triggerType="click"
            aria-label="Submission blockers"
            className="w-80 -translate-x-[calc(100%-2.5rem)]"
            trigger={
              <Button variant="primary" size="md" title="Resolve all conflicts before submitting for review">
                Submit for Review
              </Button>
            }>
            <Stack gap="comfortable">
              <Stack gap="tight">
                <Heading size="h4">Resolve these before submitting</Heading>
                <Body size="small" tone="muted">
                  {totalUnresolved} unresolved {totalUnresolved === 1 ? 'conflict' : 'conflicts'} across {blockerGroups.length} {blockerGroups.length === 1 ? 'section' : 'sections'}.
                </Body>
              </Stack>
              <Stack gap="tight">
                {blockerGroups.map((g) => (
                  <Cluster key={g.sectionId} gap="comfortable" justify="between" align="start" wrap={false} className="py-2 border-t border-hairline first:border-t-0">
                    <Stack gap="tight">
                      <Body size="small" className="font-medium text-ink">{g.title}</Body>
                      <Caption size="sm" tone="muted">{g.count} unresolved {g.count === 1 ? 'conflict' : 'conflicts'}</Caption>
                    </Stack>
                    <TextLink tone="coral" size="sm" trailingArrow onClick={() => {
                      if (g.firstChipId) setFocusedChipId(g.firstChipId);
                      router.push(`/submissions/${submissionId}/sections/${g.sectionId}`);
                    }}>
                      Jump to first
                    </TextLink>
                  </Cluster>
                ))}
              </Stack>
            </Stack>
          </Popover>
        )}
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Section Navigator */}
        <nav className="w-64 bg-surface border-r border-hairline flex flex-col shrink-0">
          <div className="px-4 h-11 flex items-center border-b border-hairline">
            <Caption size="sm" tone="muted" className="uppercase tracking-wider font-semibold">
              Sections
            </Caption>
          </div>
          <div className="flex-1 overflow-y-auto py-2">
            {sections.map((section) => {
              const counts = getSectionConflictCounts(section.id);
              const isActive = section.id === sectionId;
              return (
                <Link
                  key={section.id}
                  href={`/submissions/${submissionId}/sections/${section.id}`}
                  className={`w-full px-4 py-2.5 flex items-center justify-between text-sm transition-colors
                    ${isActive ? 'bg-info-soft text-info border-r-2 border-info' : 'text-muted hover:bg-soft hover:text-ink hover:shadow-sm'}`}>
                  <Cluster gap="cozy" align="center" wrap={false} className="truncate min-w-0">
                    <FileText
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-info' : 'text-faint'}`} />
                    <span className="truncate">{section.title}</span>
                  </Cluster>
                  <Cluster gap="tight" align="center" wrap={false} className="shrink-0">
                    {section.status === 'in_review' && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-warning"
                        title="In review" />
                    )}
                    {counts.unresolved > 0 && (
                      <>
                        <Pill
                          variant="filled"
                          size="sm"
                          asStatic
                          aria-label={`Unresolved conflicts: ${counts.unresolved}`}
                          className="bg-warning-soft text-warning border-warning/30 min-w-[20px] justify-center">
                          {counts.unresolved}
                        </Pill>
                        <span className="text-xs text-warning">unresolved</span>
                      </>
                    )}
                    {counts.unresolved === 0 && counts.dismissed > 0 && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-faint"
                        title={`${counts.dismissed} dismissed`} />
                    )}
                  </Cluster>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Main Drafting Canvas */}
        <main className="flex-1 overflow-y-auto bg-surface-soft p-8 flex justify-center relative">
          <div className="w-full max-w-3xl bg-paper shadow-sm border border-hairline rounded-lg min-h-[800px] p-12">
            <Stack gap="block">
              <Heading size="h2" className="mb-2">
                {currentSection.title}
              </Heading>

              {currentSection.id === 'sec-5.3.1' && (
                <Stack gap="comfortable">
                  <Body size="body" measured={false}>
                    The primary objective of SYNORA-301 was to evaluate the
                    efficacy of the investigational product against placebo in
                    the intent-to-treat (ITT) population. Randomization was
                    stratified by ECOG performance status (0 vs 1–2) and number
                    of prior systemic regimens (1 vs ≥2). All efficacy analyses
                    used the locked final database from the December 2024 data
                    cut-off (DCO).
                  </Body>
                  <Body size="body" measured={false}>
                    The primary endpoint of Overall Response Rate (ORR) per
                    RECIST v1.1 assessed by blinded independent central review
                    (BICR) was met with a statistically significant improvement
                    over placebo. ORR in the treatment arm was
                    <CitationChip
                      chipId="chip-efficacy-or"
                      sectionId="sec-5.3.1" />
                    versus 21.4% in the placebo arm (stratified Cochran-Mantel-Haenszel
                    p &lt; 0.001; 95% CI 39.2–48.6%). The complete response rate
                    was 6.3% versus 1.1%, and partial response was 37.5% versus
                    20.3%.
                  </Body>
                  <Body size="body" measured={false}>
                    Key secondary endpoints reinforced the primary signal.
                    Median Progression-Free Survival (PFS) by BICR was
                    <CitationChip
                      chipId="chip-efficacy-pfs"
                      sectionId="sec-5.3.1" />
                    in the treatment arm versus 4.6 months in placebo (HR 0.51;
                    95% CI 0.42–0.62; log-rank p &lt; 0.001). Median Duration of
                    Response (DoR) had not been reached at the DCO, with 68% of
                    responders remaining in response at 12 months.
                  </Body>
                  <Body size="body" measured={false}>
                    Pre-specified subgroup analyses were broadly consistent with
                    the ITT result.
                    <CitationChip
                      chipId="chip-clean-1"
                      sectionId="sec-5.3.1"
                      defaultLabel="CSR-INT-2024" />
                    Treatment effect was preserved in patients aged &gt;65 years,
                    in the ECOG 2 subgroup, and in patients who had received ≥2
                    prior lines of therapy, although the elderly subgroup
                    estimate carries a wider confidence interval owing to a
                    smaller event count.
                    <CitationChip
                      chipId="chip-subgroup-elderly"
                      sectionId="sec-5.3.1" />
                  </Body>
                  <Body size="body" measured={false}>
                    Sensitivity analyses applied alternative censoring rules
                    (per FDA 2018 PFS guidance) including censoring at the last
                    evaluable assessment prior to subsequent anti-cancer therapy
                    and censoring for ≥2 consecutive missed assessments. PFS
                    hazard ratios across sensitivity scenarios ranged from 0.49
                    to 0.55, supporting the robustness of the primary analysis.
                    A tipping-point analysis confirmed the result was not
                    sensitive to plausible patterns of informative censoring.
                  </Body>
                  <Body size="body" measured={false}>
                    Exploratory biomarker analyses suggested numerically larger
                    treatment effect in tumors with high target expression
                    (TPS ≥50%) compared with TPS &lt;50%, though the trial was
                    not powered to test this interaction and these results are
                    hypothesis-generating.
                  </Body>
                  <Body size="body" measured={false}>
                    Limitations of the efficacy analyses include the open-label
                    design at investigator sites (mitigated by BICR for the
                    primary endpoint), the relatively short median follow-up
                    for the secondary OS endpoint at this DCO, and the modest
                    sample sizes in some pre-specified subgroups. Additional
                    PK-cohort cross-references are
                    <CitationChip
                      chipId="chip-scan-pending-1"
                      sectionId="sec-5.3.1"
                      scanState="unscanned" />
                    [Source: undergoing scan — citation will activate once
                    indexing completes].
                  </Body>
                </Stack>
              )}

              {currentSection.id === 'sec-5.3.2' && (
                <Stack gap="comfortable">
                  <Body size="body" measured={false}>
                    The safety profile of the investigational product was
                    consistent with the mechanism of action and with prior
                    early-phase experience. The safety analysis set comprised
                    all randomized patients who received at least one dose of
                    study treatment. Adverse events were graded using NCI CTCAE
                    v5.0 and coded with MedDRA v25.1.
                  </Body>
                  <Body size="body" measured={false}>
                    Treatment-emergent adverse events (TEAEs) of Grade ≥3 were
                    reported in
                    <CitationChip chipId="chip-safety-ae" sectionId="sec-5.3.2" />
                    of patients in the treatment arm versus 41.7% in placebo.
                    The most common TEAEs (≥20% in either arm) by System Organ
                    Class were Gastrointestinal disorders (nausea 34%, diarrhea
                    22%), General disorders (fatigue 31%, asthenia 18%), and
                    Blood/lymphatic disorders (neutropenia 26%, anemia 19%).
                    Skin and subcutaneous disorders, including pruritus and
                    rash, were reported in 14% of treated patients.
                  </Body>
                  <Body size="body" measured={false}>
                    Serious adverse events (SAEs) occurred in 28.4% of the
                    treatment arm and 21.2% of the placebo arm. SAEs reported
                    in more than 2% of treated patients were febrile
                    neutropenia (3.7%), pneumonia (3.1%), and pulmonary embolism
                    (2.4%). Fatal events deemed related to study treatment by
                    the investigator were rare (0.6%) and were adjudicated by an
                    independent safety committee.
                  </Body>
                  <Body size="body" measured={false}>
                    Drug-related TEAEs (as judged by the investigator) accounted
                    for the majority of the imbalance between arms; background
                    AEs attributable to underlying disease or comorbidity were
                    comparable across arms. A blinded reviewer-adjudicated
                    causality assessment confirmed the investigator attribution
                    in 94% of Grade ≥3 events.
                  </Body>
                  <Body size="body" measured={false}>
                    An updated AE incidence rate from the 120-day extended
                    safety follow-up cohort is recorded as
                    <CitationChip
                      chipId="chip-pfs-updated"
                      sectionId="sec-5.3.2" />
                    pending re-review. The interim version of this figure was
                    superseded after a new analytic timepoint was released; the
                    re-flagged chip preserves the previous resolution for audit
                    while signaling that the underlying source has shifted.
                  </Body>
                  <Body size="body" measured={false}>
                    Discontinuations due to TEAEs occurred in 9.2% of the
                    treatment arm versus 5.8% of placebo. Dose reductions were
                    required in 18.3% and dose interruptions in 24.1% of treated
                    patients, most commonly for neutropenia or transaminase
                    elevation. No discontinuations were attributed to QT
                    prolongation; see Module 2.5 for the integrated cardiac
                    safety narrative.
                  </Body>
                </Stack>
              )}

              {currentSection.id === 'sec-2.7.3' && (
                <Stack gap="comfortable">
                  <Body size="body" measured={false}>
                    This section integrates the efficacy evidence supporting
                    the proposed indication. The development program comprised
                    one pivotal Phase 3 study (SYNORA-301) and two supportive
                    Phase 2 studies (SYNORA-201 and SYNORA-202), spanning a
                    pooled population of 1,184 patients with the target
                    histology. Efficacy across studies was assessed against a
                    consistent set of endpoints (ORR, PFS, DoR) using RECIST
                    v1.1 with central review.
                  </Body>
                  <Body size="body" measured={false}>
                    The pivotal SYNORA-301 study demonstrated robust efficacy
                    with an ORR of
                    <CitationChip
                      chipId="chip-efficacy-or"
                      sectionId="sec-2.7.3" />
                    versus placebo
                    <CitationChip
                      chipId="chip-summary-propag"
                      sectionId="sec-2.7.3" />
                    and a clinically meaningful PFS benefit (HR 0.51).
                    Supporting evidence from SYNORA-201 and SYNORA-202 returned
                    confirmed ORRs of 38.7% and 40.2% respectively in
                    single-arm contexts, which the FDA pre-NDA meeting minutes
                    accept as confirmatory of the Phase 3 result.
                  </Body>
                  <Body size="body" measured={false}>
                    Cross-study consistency is supported by similar response
                    magnitude, comparable PFS hazard ratios in the placebo-
                    controlled comparisons, and a common pattern of durable
                    responses. A pre-specified meta-analytic summary across the
                    three studies returned a pooled ORR of 41.6% (95% CI
                    38.4–44.9%) with low between-study heterogeneity (I² &lt;
                    25%), supporting the generalizability of the pivotal
                    finding.
                  </Body>
                  <Body size="body" measured={false}>
                    Taken together, these results establish a favorable
                    benefit-risk profile for the proposed indication. The
                    magnitude of efficacy (ORR ≈42%, PFS HR ≈0.51) compares
                    favorably with the current standard of care, and the
                    durability of response (median DoR not reached, with 68%
                    in response at 12 months) supports the proposed dosing
                    schedule.
                  </Body>
                  <Body size="body" measured={false}>
                    Subpopulation considerations: the treatment effect was
                    preserved in the protocol-defined elderly cohort
                    (age &gt;65), in the ECOG 2 subgroup, and in patients with
                    ≥2 prior lines of therapy, but the smaller event counts in
                    these strata yield wider confidence intervals. The proposed
                    labeling reflects these uncertainties with explicit cautions
                    for elderly and heavily pretreated patients. Pediatric data
                    are not yet available; an FDA pediatric study plan (iPSP) is
                    referenced in Module 1.9.
                  </Body>
                </Stack>
              )}

              {currentSection.id === 'sec-2.5' && (
                <Stack gap="comfortable">
                  <Body size="body" measured={false}>
                    This Clinical Overview integrates findings across the
                    SYNORA-301 development program and frames them against the
                    current standard-of-care landscape. The benefit-risk
                    profile is supported by robust efficacy outcomes (ORR ≈42%,
                    PFS HR 0.51) and a clinically manageable safety profile
                    consistent with the proposed mechanism of action.
                    <CitationChip
                      chipId="chip-overview-1"
                      sectionId="sec-2.5"
                      defaultLabel="CSR-FINAL-2024" />
                  </Body>
                  <Body size="body" measured={false}>
                    Further detail on individual efficacy endpoints and safety
                    signals is provided in Modules 5.3.1 and 5.3.2 respectively.
                    The integrated summary of clinical efficacy (Module 2.7.3)
                    and the summary of clinical safety (Module 2.7.4) cross-
                    reference the same locked final database; deltas introduced
                    by the 120-day extended safety follow-up are tracked in
                    Module 2.7.4 with explicit version annotations.
                  </Body>
                  <Body size="body" measured={false}>
                    Cardiac safety was prospectively evaluated. A dedicated QT
                    cohort assessed exposure-response on QTcF using high-quality
                    triplicate ECGs at matched timepoints. The integrated
                    analysis returned
                    <CitationChip
                      chipId="chip-overview-unclass"
                      sectionId="sec-2.5" />
                    with no patient exhibiting QTcF &gt;500 ms on study, and no
                    Torsades-type proarrhythmic events were reported. The
                    apparent inconsistency between the integrated QT summary
                    statement and the dedicated PK-cohort exposure-response
                    analysis is flagged for biostatistics review; both readings
                    are below the regulatory threshold of concern (10 ms upper
                    bound of the two-sided 90% CI) but the descriptive
                    characterization differs.
                  </Body>
                  <Body size="body" measured={false}>
                    The integrated efficacy summary references an enrolment
                    count of
                    <CitationChip
                      chipId="chip-overview-failed"
                      sectionId="sec-2.5" />
                    drawn from an external submission document. This citation
                    is currently unindexed and pending manual verification by
                    the medical writer.
                  </Body>
                  <Body size="body" measured={false}>
                    Regulatory positioning: the proposed indication aligns with
                    the FDA Breakthrough Therapy designation granted in March
                    2024 and with the EMA PRIME scientific advice received in
                    Q2 2024. The benefit-risk discussion that follows in this
                    overview addresses the specific points raised in the FDA
                    pre-NDA Type B meeting (minutes dated November 2024) and
                    the EMA scientific-advice minutes (CHMP/SAWP), including
                    elderly subgroup characterization, cardiac safety framing,
                    and the proposed post-marketing surveillance commitments.
                  </Body>
                </Stack>
              )}
            </Stack>
          </div>
        </main>

        {/* Right Source Preview Panel */}
        <SourcePreviewPanel
          collapsed={panelCollapsed}
          onToggle={() => setPanelCollapsed((v) => !v)}
          sectionId={currentSection.id} />
        
      </div>

      {/* Bottom Health Bar */}
      <SubmissionHealthBar />

      {/* Overlays */}
      <ConflictExplainerDrawer />
    </div>);

};