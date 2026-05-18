'use client';

import React, { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, ShieldAlert, CheckCircle, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { useAppContext } from '@/lib/store';
import { mockSources } from '@/lib/mock-data';
import type { ConflictType, ResolutionLog } from '@/lib/types';
import { PageContainer } from '@/components/layout/PageContainer';
import { Stack } from '@/components/layout/Stack';
import { Cluster } from '@/components/layout/Cluster';
import { PageHeader } from '@/components/patterns/PageHeader';
import { KeyValue } from '@/components/patterns/KeyValue';
import { Stat } from '@/components/ui/Stat';
import { Pill } from '@/components/ui/Pill';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { Body } from '@/components/typography/Body';
import { Heading } from '@/components/typography/Heading';
import { MetaText } from '@/components/ui/MetaText';
import { MetaLabel } from '@/components/ui/MetaLabel';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';

type FilterValue = 'all' | 'resolved' | 'dismissed' | ConflictType;

const TYPE_CHIPS: { value: ConflictType; label: string }[] = [
  { value: 'dataset_version', label: 'Dataset version' },
  { value: 'timepoint', label: 'Timepoint' },
  { value: 'methodology', label: 'Methodology' },
  { value: 'unclassifiable', label: 'Unclassifiable' },
];

const CONFLICT_TYPE_LABEL: Record<ConflictType, string> = {
  dataset_version: 'Dataset version',
  timepoint: 'Timepoint',
  methodology: 'Methodology',
  unclassifiable: 'Unclassifiable',
};

const DISMISS_CATEGORY_LABEL: Record<string, string> = {
  rounding: 'Rounding',
  out_of_scope: 'Out of scope',
  methodology_resolved_offline: 'Resolved offline',
  duplicate: 'Duplicate',
  other: 'Other',
};

const CONFIDENCE_LABEL: Record<string, string> = {
  high: 'High confidence',
  low: 'Low confidence',
  failed: 'Detection failed',
};

function formatRelativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  const diff = Math.max(0, Date.now() - then);
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'yesterday';
  if (d < 7) return `${d}d ago`;
  const w = Math.floor(d / 7);
  if (w < 5) return `${w}w ago`;
  return new Date(iso).toLocaleDateString();
}

export default function MyAuditLog() {
  const { submissionId } = useParams<{ submissionId: string }>();
  const router = useRouter();
  const { currentUser, submission, resolutions, conflicts, sections } = useAppContext();
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [defenseExpanded, setDefenseExpanded] = useState<boolean>(false);

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6">
        <EmptyState
          variant="paper"
          iconTint="coral"
          icon={<ShieldAlert className="w-6 h-6" />}
          title="Access Denied"
          body="Sign in to view your personal audit trail."
          action={
            <Button variant="primary" onClick={() => router.push(`/submissions/${submissionId}`)}>
              Return to Submission
            </Button>
          }
        />
      </div>
    );
  }

  const myResolutions = resolutions.filter((r) => r.writerId === currentUser.id);
  const myResolvedCount = myResolutions.filter((r) => !r.dismissed).length;
  const myDismissedCount = myResolutions.filter((r) => r.dismissed).length;
  const myPropagatedCount = myResolutions.filter((r) => r.applyToAll).length;

  const filteredResolutions = myResolutions.filter((res) => {
    if (activeFilter === 'all') return true;
    if (activeFilter === 'resolved') return res.dismissed === false;
    if (activeFilter === 'dismissed') return res.dismissed === true;
    const conflict = conflicts.find((c) => c.id === res.conflictRecordId);
    return conflict?.conflictType === activeFilter;
  });

  const recentActivity = [...myResolutions]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const defenseGroups = sections
    .map((section) => {
      const items = myResolutions.filter((r) => {
        const c = conflicts.find((x) => x.id === r.conflictRecordId);
        return c?.sectionId === section.id;
      });
      return {
        section,
        items,
        resolvedCount: items.filter((r) => !r.dismissed).length,
        dismissedCount: items.filter((r) => r.dismissed).length,
        propagatedCount: items.filter((r) => r.applyToAll).length,
      };
    })
    .filter((g) => g.items.length > 0);

  const firstName = currentUser.name.split(' ')[0];
  const possessiveTitle = `${firstName}'s resolutions`;

  const describeOutcome = (res: ResolutionLog): string => {
    if (res.dismissed) {
      if (res.dismissCategory) {
        return DISMISS_CATEGORY_LABEL[res.dismissCategory] || res.dismissReason || 'no reason';
      }
      return res.dismissReason || 'no reason given';
    }
    const source = res.selectedSourceId ? mockSources[res.selectedSourceId] : null;
    return source?.title || 'source pending';
  };

  const renderRow = (row: ResolutionLog, i: number) => {
    const conflict = conflicts.find((c) => c.id === row.conflictRecordId);
    const section = sections.find((s) => s.id === conflict?.sectionId);
    const source = row.selectedSourceId ? mockSources[row.selectedSourceId] : null;
    const sourceA = conflict ? mockSources[conflict.sourceAId] : null;
    const sourceB = conflict ? mockSources[conflict.sourceBId] : null;
    const isExpanded = expandedRowId === row.id;
    return (
      <div
        key={row.id}
        className={
          i % 2 === 1
            ? 'bg-stripe border-b border-hairline px-4 py-3'
            : 'border-b border-hairline px-4 py-3'
        }>
        <Stack gap="cozy">
          <Cluster gap="comfortable" align="center" justify="between">
            <Cluster gap="comfortable" align="center">
              <MetaText tone="faint">{new Date(row.createdAt).toLocaleString()}</MetaText>
              <span className="h-4 w-px bg-hairline-strong" aria-hidden="true" />
              <Body size="small" measured={false} className="font-medium">
                {section?.title || 'Unknown Section'}
              </Body>
            </Cluster>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setExpandedRowId(isExpanded ? null : row.id)}
              trailingIcon={
                isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />
              }>
              {isExpanded ? 'Hide detail' : 'View detail'}
            </Button>
          </Cluster>

          <Cluster gap="cozy" align="center">
            {row.dismissed ? (
              <Pill asStatic variant="filled" leadingIcon={<Info className="w-3.5 h-3.5" />}>
                Dismissed
              </Pill>
            ) : (
              <Pill
                asStatic
                variant="outlined"
                className="bg-success-soft border-green text-green"
                leadingIcon={<CheckCircle className="w-3.5 h-3.5" />}>
                Resolved
              </Pill>
            )}
            {conflict && (
              <Pill asStatic variant="outlined">
                {CONFLICT_TYPE_LABEL[conflict.conflictType]}
              </Pill>
            )}
            {conflict && (
              <Pill asStatic variant={conflict.confidence === 'high' ? 'outlined' : 'filled'}>
                {CONFIDENCE_LABEL[conflict.confidence]}
              </Pill>
            )}
            {row.dismissed && row.dismissCategory && (
              <Pill asStatic variant="filled">
                {DISMISS_CATEGORY_LABEL[row.dismissCategory] || row.dismissCategory}
              </Pill>
            )}
            {row.applyToAll && row.propagatedSectionIds.length > 0 && (
              <Pill asStatic variant="outlined">
                Propagated x{row.propagatedSectionIds.length}
              </Pill>
            )}
          </Cluster>

          {row.dismissed ? (
            <Stack gap="tight">
              <MetaText tone="faint">Reason for dismissal</MetaText>
              <Body size="small" measured={false} tone="ink">
                {row.dismissReason}
              </Body>
            </Stack>
          ) : (
            <Stack gap="tight">
              <Body size="small" measured={false} className="font-medium">
                {source?.title}
              </Body>
              {row.rationale && (
                <Body size="small" tone="muted" measured={false}>
                  &ldquo;{row.rationale}&rdquo;
                </Body>
              )}
            </Stack>
          )}

          {isExpanded && (
            <Stack gap="cozy" className="pt-2">
              <span className="h-px w-full bg-hairline" />
              <Stack gap="tight">
                <MetaLabel tone="muted">Full rationale</MetaLabel>
                <Body size="small" tone="ink" measured={false}>
                  {row.dismissed
                    ? row.dismissReason || 'No reason recorded.'
                    : row.rationale || 'No rationale recorded.'}
                </Body>
              </Stack>
              <Stack gap="tight">
                <MetaLabel tone="muted">Source titles</MetaLabel>
                <Body size="small" tone="ink" measured={false}>
                  A: {sourceA?.title || 'Unknown'} ({sourceA?.version || '—'})
                </Body>
                <Body size="small" tone="ink" measured={false}>
                  B: {sourceB?.title || 'Unknown'} ({sourceB?.version || '—'})
                </Body>
              </Stack>
              <Stack gap="tight">
                <MetaLabel tone="muted">Propagation</MetaLabel>
                <Body size="small" tone="ink" measured={false}>
                  {row.applyToAll
                    ? `Applied to ${row.propagatedSectionIds.length} other section(s).`
                    : 'Not propagated.'}
                  {row.blockedSectionIds.length > 0 &&
                    ` ${row.blockedSectionIds.length} section(s) blocked.`}
                </Body>
              </Stack>
            </Stack>
          )}
        </Stack>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <header className="bg-paper border-b border-hairline px-6 py-4">
        <Cluster gap="comfortable" align="center" wrap={false}>
          <IconButton
            variant="ghost"
            size="md"
            aria-label="Back to submission"
            onClick={() => router.push(`/submissions/${submissionId}`)}>
            <ArrowLeft className="w-5 h-5" />
          </IconButton>
          <Stack gap="tight">
            <Body size="body" measured={false} className="font-semibold">
              My Conflict Resolution Audit
            </Body>
            <MetaText tone="faint">
              {submission.title} ({submission.ndaNumber})
            </MetaText>
          </Stack>
        </Cluster>
      </header>

      <main className="flex-1 w-full">
        <PageContainer size="lg">
          <Stack gap="hero">
            <PageHeader
              kicker="MY AUDIT TRAIL"
              subtitle={`A personal record of every conflict ${firstName} has resolved, dismissed, or propagated.`}
              title={possessiveTitle}
            />

            <div className="grid grid-cols-3 gap-3">
              <Stat label="My Resolutions" value={myResolvedCount} />
              <Stat label="My Dismissals" value={myDismissedCount} />
              <Stat label="Propagated" value={myPropagatedCount} />
            </div>

            <Cluster gap="cozy" align="center">
              <Pill variant={activeFilter === 'all' ? 'accent' : 'filled'} onClick={() => setActiveFilter('all')}>
                ALL OUTCOMES
              </Pill>
              {([{ value: 'resolved' as const, label: 'Resolved' }, { value: 'dismissed' as const, label: 'Dismissed' }] as const).map((chip) => (
                <Pill
                  key={chip.value}
                  variant={activeFilter === chip.value ? 'accent' : 'filled'}
                  onClick={() => setActiveFilter(chip.value)}>
                  {chip.label}
                </Pill>
              ))}
              <span className="h-5 w-px bg-hairline-strong mx-1" aria-hidden="true" />
              {TYPE_CHIPS.map((chip) => (
                <Pill
                  key={chip.value}
                  variant={activeFilter === chip.value ? 'accent' : 'filled'}
                  onClick={() => setActiveFilter(chip.value)}>
                  {chip.label}
                </Pill>
              ))}
            </Cluster>

            {/* Defend my submission */}
            <Card variant="outline" padding="lg">
              <Stack gap="section">
                <Cluster justify="between" align="start">
                  <Stack gap="tight">
                    <Heading size="h4">Defend my submission</Heading>
                    <Body size="small" tone="muted" measured={false}>
                      Compliance-presentation-ready breakdown of every resolution and dismissal in this submission.
                    </Body>
                  </Stack>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setDefenseExpanded((v) => !v)}
                    trailingIcon={
                      defenseExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />
                    }>
                    {defenseExpanded ? 'Hide breakdown' : 'Show breakdown'}
                  </Button>
                </Cluster>

                {defenseExpanded && (
                  <>
                    {myResolutions.length === 0 ? (
                      <EmptyState
                        variant="bare"
                        title="No defenses needed"
                        body="No resolutions yet for this submission."
                      />
                    ) : (
                      <Stack gap="block">
                        {defenseGroups.map((group) => (
                          <Stack key={group.section.id} gap="cozy">
                            <MetaLabel tone="muted">{group.section.title}</MetaLabel>
                            <KeyValue
                              orientation="inline"
                              label="Outcomes"
                              value={`Resolved: ${group.resolvedCount} / Dismissed: ${group.dismissedCount} / Propagated: ${group.propagatedCount}`}
                            />
                            <Stack gap="tight">
                              {group.items.map((res) => {
                                const conflict = conflicts.find((c) => c.id === res.conflictRecordId);
                                const outcomeLabel = res.dismissed ? 'Dismissed' : 'Resolved';
                                return (
                                  <Body key={res.id} size="small" tone="ink" measured={false}>
                                    <span className="text-muted">{outcomeLabel}</span>
                                    {' — '}
                                    {describeOutcome(res)}
                                    {conflict && (
                                      <span className="text-faint">
                                        {' · '}
                                        {CONFLICT_TYPE_LABEL[conflict.conflictType]}
                                      </span>
                                    )}
                                  </Body>
                                );
                              })}
                            </Stack>
                          </Stack>
                        ))}
                      </Stack>
                    )}
                  </>
                )}
              </Stack>
            </Card>

            {/* Queue table + Recent activity (side-by-side on lg) */}
            <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
              <Card padding="none">
                {filteredResolutions.length === 0 ? (
                  <EmptyState
                    variant="bare"
                    title={myResolutions.length === 0 ? 'No resolutions yet' : 'No entries match the current filter'}
                    body={
                      myResolutions.length === 0
                        ? "You haven't resolved or dismissed any conflicts yet."
                        : 'Try a different outcome or conflict type.'
                    }
                  />
                ) : (
                  <Stack gap="tight">{filteredResolutions.map((row, i) => renderRow(row, i))}</Stack>
                )}
              </Card>

              <Card variant="outline" padding="md">
                <Stack gap="cozy">
                  <Heading size="h4">Recent activity</Heading>
                  {recentActivity.length === 0 ? (
                    <Body size="small" tone="muted" measured={false}>
                      No recent activity yet.
                    </Body>
                  ) : (
                    <Stack gap="comfortable">
                      {recentActivity.map((res) => {
                        const conflict = conflicts.find((c) => c.id === res.conflictRecordId);
                        const section = sections.find((s) => s.id === conflict?.sectionId);
                        const outcome = res.dismissed ? 'Dismissed' : 'Resolved';
                        return (
                          <Stack key={res.id} gap="tight">
                            <MetaText size="sm" tone="faint">
                              {formatRelativeTime(res.createdAt)}
                            </MetaText>
                            <Body size="small" tone="ink" measured={false}>
                              &ldquo;{outcome} in {section?.title || 'Unknown Section'}: {describeOutcome(res)}&rdquo;
                            </Body>
                          </Stack>
                        );
                      })}
                    </Stack>
                  )}
                </Stack>
              </Card>
            </div>
          </Stack>
        </PageContainer>
      </main>
    </div>
  );
}
