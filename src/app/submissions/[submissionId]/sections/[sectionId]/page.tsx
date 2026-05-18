'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, FileText, Check, ArrowLeft } from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { CitationChip } from '@/components/peer/CitationChip';
import { ConflictExplainerDrawer } from '@/components/peer/ConflictExplainerDrawer';
import { SubmissionHealthBar } from '@/components/peer/SubmissionHealthBar';
import { SourcePreviewPanel } from '@/components/peer/SourcePreviewPanel';
import { Heading } from '@/components/typography/Heading';
import { Body } from '@/components/typography/Body';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';
import { Caption } from '@/components/ui/Caption';
export default function SectionEditor() {
  const { submissionId, sectionId } = useParams<{ submissionId: string; sectionId: string }>();
  const router = useRouter();
  const { submission, sections, getSectionConflictCounts, setFocusedChipId } =
  useAppContext();
  const [panelCollapsed, setPanelCollapsed] = useState(false);
  const currentSection = sections.find((s) => s.id === sectionId);
  // Clear focused chip when navigating between sections
  useEffect(() => {
    setFocusedChipId(null);
  }, [sectionId, setFocusedChipId]);
  if (!currentSection)
    return (
      <div className="p-6">
        <Body tone="muted">Section not found</Body>
      </div>
    );
  const { unresolved } = getSectionConflictCounts(currentSection.id);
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
        </Cluster>

        <Button
          variant="primary"
          size="md"
          disabled={!canSubmit}
          leadingIcon={canSubmit ? <Check className="w-4 h-4" /> : undefined}
          title={
            canSubmit
              ? 'Submit this section for review'
              : 'Resolve all conflicts before submitting for review'
          }>
          Submit for Review
        </Button>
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
                    ${isActive ? 'bg-info-soft text-info border-r-2 border-info' : 'text-muted hover:bg-soft hover:text-ink'}`}>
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
                    The primary objective of the SYNORA-301 study was to evaluate
                    the efficacy of the investigational product compared to
                    placebo. In the intent-to-treat (ITT) population, the primary
                    efficacy endpoint of Overall Response Rate (ORR) was met,
                    demonstrating a statistically significant improvement. The ORR
                    in the treatment group was
                    <CitationChip
                      chipId="chip-efficacy-or"
                      sectionId="sec-5.3.1" />
                    compared to 21.4% in the placebo group (p &lt; 0.001).
                  </Body>
                  <Body size="body" measured={false}>
                    Secondary endpoints also supported the primary findings. The
                    median Progression-Free Survival (PFS) was
                    <CitationChip
                      chipId="chip-efficacy-pfs"
                      sectionId="sec-5.3.1" />
                    in the treatment arm, representing a clinically meaningful
                    delay in disease progression.
                  </Body>
                  <Body size="body" measured={false}>
                    Subgroup analyses were consistent with the primary ITT results
                    across all pre-specified demographic and baseline disease
                    characteristics.
                    <CitationChip
                      chipId="chip-clean-1"
                      sectionId="sec-5.3.1"
                      defaultLabel="CSR-INT-2024" />
                  </Body>
                </Stack>
              )}

              {currentSection.id === 'sec-5.3.2' && (
                <Stack gap="comfortable">
                  <Body size="body" measured={false}>
                    The safety profile of the investigational product was
                    consistent with previous early-phase studies.
                    Treatment-emergent adverse events (TEAEs) of Grade 3 or higher
                    were reported in
                    <CitationChip chipId="chip-safety-ae" sectionId="sec-5.3.2" />
                    of patients in the treatment arm.
                  </Body>
                  <Body size="body" measured={false}>
                    The most common adverse events were nausea, fatigue, and
                    neutropenia. No new safety signals were identified during the
                    extended follow-up period.
                  </Body>
                  <Body size="body" measured={false}>
                    An updated AE rate from the 120-day follow-up cohort is
                    recorded as
                    <CitationChip
                      chipId="chip-pfs-updated"
                      sectionId="sec-5.3.2" />
                    pending re-review.
                  </Body>
                </Stack>
              )}

              {currentSection.id === 'sec-2.7.3' && (
                <Stack gap="comfortable">
                  <Body size="body" measured={false}>
                    This section summarizes the clinical efficacy across the
                    development program. The pivotal Phase 3 study (SYNORA-301)
                    demonstrated robust efficacy with an ORR of
                    <CitationChip
                      chipId="chip-efficacy-or"
                      sectionId="sec-2.7.3" />
                    .
                  </Body>
                  <Body size="body" measured={false}>
                    These results establish a favorable benefit-risk profile for
                    the proposed indication.
                  </Body>
                </Stack>
              )}

              {currentSection.id === 'sec-2.5' && (
                <Stack gap="comfortable">
                  <Body size="body" measured={false}>
                    This Clinical Overview integrates findings across the
                    SYNORA-301 development program. The benefit-risk profile is
                    supported by robust efficacy outcomes and a manageable safety
                    profile.
                    <CitationChip
                      chipId="chip-overview-1"
                      sectionId="sec-2.5"
                      defaultLabel="CSR-FINAL-2024" />
                  </Body>
                  <Body size="body" measured={false}>
                    Further detail on individual efficacy endpoints and safety
                    signals is provided in Modules 5.3.1 and 5.3.2 respectively.
                  </Body>
                  <Body size="body" measured={false}>
                    The integrated efficacy summary references an enrolment count
                    of
                    <CitationChip
                      chipId="chip-overview-failed"
                      sectionId="sec-2.5" />
                    drawn from an external submission document.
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